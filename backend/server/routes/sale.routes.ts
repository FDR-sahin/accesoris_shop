import { Router } from 'express';
import { Sale, ISaleItemSnapshot } from '../models/Sale';
import { Product } from '../models/Product';
import { Customer } from '../models/Customer';
import { StockMovement } from '../models/StockMovement';
import { ShopSettings } from '../models/ShopSettings';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/sales (Admin ERP Sales History)
router.get('/', authenticateToken, async (_req, res) => {
  try {
    const sales = await Sale.find().sort({ createdAt: -1 });
    res.json({ success: true, sales });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/sales/checkout (Admin POS Checkout)
router.post('/checkout', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const {
      cartItems,
      customerName,
      customerPhone,
      customerId,
      paidAmount,
      paymentMethod,
      notes,
      orderDiscount = 0,
      vatRate: customVatRate,
    } = req.body;

    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty. Please add items to checkout.' });
    }

    const settings = (await ShopSettings.findOne()) || { vatPercentage: 5 };
    const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const cashierName = req.user?.name || 'Cashier';
    const cashierId = req.user?._id?.toString() || 'cashier-1';

    // 1. Stock Pre-validation
    const productUpdates: { product: any; item: any }[] = [];
    for (const item of cartItems) {
      const prodId = item.product?.id || item.product?._id;
      const product = await Product.findById(prodId);
      if (!product) {
        return res.status(400).json({ 
          success: false, 
          message: `Item "${item.product?.name}" no longer exists in inventory.` 
        });
      }
      if (product.currentStock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Available: ${product.currentStock}, Requested: ${item.quantity}.`,
        });
      }
      productUpdates.push({ product, item });
    }

    // 2. Build Item Snapshots & Calculate Totals
    let subtotal = 0;
    let discountTotal = 0;
    const snapshots: ISaleItemSnapshot[] = [];

    for (const { product, item } of productUpdates) {
      const lineSubtotal = product.sellingPrice * item.quantity;
      const lineDiscount = (item.discount || 0) * item.quantity;
      const lineFinalPrice = lineSubtotal - lineDiscount;
      const lineTotalCost = product.costPrice * item.quantity;

      subtotal += lineSubtotal;
      discountTotal += lineDiscount;

      snapshots.push({
        productId: product._id.toString(),
        sku: product.sku,
        barcode: product.barcode,
        productName: product.name,
        category: product.category,
        quantity: item.quantity,
        unitCostPrice: product.costPrice,
        unitSellingPrice: product.sellingPrice,
        unitDiscount: item.discount || 0,
        totalPrice: lineFinalPrice,
        totalCost: lineTotalCost,
      });

      // Deduct stock
      product.currentStock -= item.quantity;
      await product.save();

      // Log Stock Movement
      await StockMovement.create({
        productId: product._id.toString(),
        productName: product.name,
        sku: product.sku,
        type: 'POS_SALE',
        quantityDelta: -item.quantity,
        balanceAfter: product.currentStock,
        referenceId: invoiceNumber,
        unitCost: product.costPrice,
        performedBy: cashierName,
      });
    }

    // 3. Totals & VAT
    discountTotal += Number(orderDiscount) || 0;
    const netBeforeVat = Math.max(0, subtotal - discountTotal);
    const vatRate = customVatRate !== undefined ? Number(customVatRate) : (settings.vatPercentage || 0);
    const vatAmount = Math.round((netBeforeVat * vatRate) / 100);
    const grandTotal = netBeforeVat + vatAmount;

    const paid = Number(paidAmount) || 0;
    const dueAmount = Math.max(0, grandTotal - paid);

    // 4. Customer update
    let finalCustomerId = customerId;
    if (finalCustomerId) {
      const cust = await Customer.findById(finalCustomerId);
      if (cust) {
        cust.totalSpent += grandTotal;
        cust.totalOrders += 1;
        cust.currentDue += dueAmount;
        cust.lastPurchaseDate = new Date().toISOString();
        await cust.save();
      }
    } else if (customerPhone && customerPhone.trim().length > 5) {
      let cust = await Customer.findOne({ phone: customerPhone.trim() });
      if (cust) {
        cust.totalSpent += grandTotal;
        cust.totalOrders += 1;
        cust.currentDue += dueAmount;
        cust.lastPurchaseDate = new Date().toISOString();
        await cust.save();
        finalCustomerId = cust._id.toString();
      } else {
        const newCust = await Customer.create({
          name: customerName || 'Walk-in Customer',
          phone: customerPhone.trim(),
          totalSpent: grandTotal,
          totalOrders: 1,
          currentDue: dueAmount,
          lastPurchaseDate: new Date().toISOString(),
        });
        finalCustomerId = newCust._id.toString();
      }
    }

    // 5. Create Sale
    const sale = new Sale({
      invoiceNumber,
      cashierId,
      cashierName,
      customerId: finalCustomerId,
      customerName: customerName || 'Walk-in Customer',
      customerPhone,
      items: snapshots,
      subtotal,
      discountTotal,
      vatRate,
      vatAmount,
      grandTotal,
      paidAmount: paid,
      dueAmount,
      paymentMethod: paymentMethod || 'CASH',
      notes: notes || '',
    });

    const savedSale = await sale.save();
    res.status(201).json({ success: true, sale: savedSale });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export const saleRoutes = router;
