import { Router } from 'express';
import mongoose from 'mongoose';
import { Sale, ISaleItemSnapshot } from '../models/Sale';
import { Product } from '../models/Product';
import { Customer } from '../models/Customer';
import { StockMovement } from '../models/StockMovement';
import { ShopSettings } from '../models/ShopSettings';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/sales/track/:query (Public Order Tracking)
router.get('/track/:query', async (req, res) => {
  try {
    const q = req.params.query.trim();
    const orders = await Sale.find({
      $or: [
        { invoiceNumber: { $regex: `^${q}$`, $options: 'i' } },
        { customerPhone: q },
      ],
    }).sort({ createdAt: -1 });

    if (!orders || orders.length === 0) {
      return res.status(404).json({ success: false, message: 'No orders found matching this Order Number or Phone Number.' });
    }

    res.json({ success: true, orders });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/sales (Admin only)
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

// POST /api/sales/online-order (Public Store Customer Order)
router.post('/online-order', async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      customerAddress,
      cartItems,
      paymentMethod,
      notes,
    } = req.body;

    if (!customerName || !customerPhone || !customerAddress) {
      return res.status(400).json({ success: false, message: 'Customer name, phone, and address are required.' });
    }

    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty. Please select products to order.' });
    }

    const settings = (await ShopSettings.findOne()) || { vatPercentage: 5 };
    const invoiceNumber = `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const snapshots: ISaleItemSnapshot[] = [];
    let subtotal = 0;

    for (const item of cartItems) {
      const prodId = item.productId || item.product?.id || item.product?._id;
      const product = await Product.findById(prodId);
      if (!product) {
        return res.status(400).json({ success: false, message: 'Selected product is no longer available.' });
      }
      const qty = Number(item.quantity) || 1;
      if (product.currentStock < qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Only ${product.currentStock} units left.`,
        });
      }

      const lineTotal = product.sellingPrice * qty;
      const lineCost = product.costPrice * qty;
      subtotal += lineTotal;

      snapshots.push({
        productId: product._id.toString(),
        sku: product.sku,
        barcode: product.barcode,
        productName: product.name,
        category: product.category,
        quantity: qty,
        unitCostPrice: product.costPrice,
        unitSellingPrice: product.sellingPrice,
        unitDiscount: 0,
        totalPrice: lineTotal,
        totalCost: lineCost,
      });

      // Deduct stock
      product.currentStock -= qty;
      await product.save();

      // Log Stock Movement
      await StockMovement.create({
        productId: product._id.toString(),
        productName: product.name,
        sku: product.sku,
        type: 'POS_SALE',
        quantityDelta: -qty,
        balanceAfter: product.currentStock,
        referenceId: invoiceNumber,
        unitCost: product.costPrice,
        performedBy: 'Online Store Customer',
      });
    }

    const vatRate = settings.vatPercentage || 0;
    const vatAmount = Math.round((subtotal * vatRate) / 100);
    const grandTotal = subtotal + vatAmount;

    // Customer record
    let customerId: string | undefined;
    const customer = await Customer.findOne({ phone: customerPhone.trim() });
    if (customer) {
      customer.totalSpent += grandTotal;
      customer.totalOrders += 1;
      customer.address = customerAddress;
      customer.lastPurchaseDate = new Date().toISOString();
      await customer.save();
      customerId = customer._id.toString();
    } else {
      const newCust = await Customer.create({
        name: customerName.trim(),
        phone: customerPhone.trim(),
        address: customerAddress.trim(),
        totalSpent: grandTotal,
        totalOrders: 1,
        currentDue: 0,
        lastPurchaseDate: new Date().toISOString(),
      });
      customerId = newCust._id.toString();
    }

    const sale = new Sale({
      invoiceNumber,
      cashierId: 'online-store',
      cashierName: 'Online Storefront',
      customerId,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      orderStatus: 'PENDING',
      isOnlineOrder: true,
      items: snapshots,
      subtotal,
      discountTotal: 0,
      vatRate,
      vatAmount,
      grandTotal,
      paidAmount: 0,
      dueAmount: grandTotal,
      paymentMethod: paymentMethod || 'CASH_ON_DELIVERY',
      notes: notes || 'Online Customer Order',
    });

    const savedSale = await sale.save();
    res.status(201).json({ success: true, order: savedSale, orderNumber: invoiceNumber });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/sales/:id/status (Admin updates online order status)
router.patch('/:id/status', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required' });
    }

    const { id } = req.params;
    let sale = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      sale = await Sale.findById(id);
    }
    if (!sale) {
      sale = await Sale.findOne({
        $or: [
          { invoiceNumber: id },
          ...(mongoose.Types.ObjectId.isValid(id) ? [{ _id: id }] : [])
        ]
      });
    }

    if (!sale) {
      return res.status(404).json({ success: false, message: `Order '${id}' not found` });
    }

    const prevStatus = sale.orderStatus;
    sale.orderStatus = status;

    // If order is cancelled, return stock back to inventory
    if (status === 'CANCELLED' && prevStatus !== 'CANCELLED') {
      for (const item of sale.items) {
        if (item.productId && mongoose.Types.ObjectId.isValid(item.productId)) {
          const prod = await Product.findById(item.productId).catch(() => null);
          if (prod) {
            prod.currentStock += item.quantity;
            await prod.save();

            await StockMovement.create({
              productId: prod._id.toString(),
              productName: prod.name,
              sku: prod.sku,
              type: 'MANUAL_ADJUSTMENT',
              quantityDelta: item.quantity,
              balanceAfter: prod.currentStock,
              referenceId: sale.invoiceNumber,
              unitCost: prod.costPrice,
              reason: `Restocked due to order cancellation (${sale.invoiceNumber})`,
              performedBy: req.user?.name || 'Admin',
            });
          }
        }
      }
    }

    // If delivered on COD, mark paid
    if (status === 'DELIVERED' && sale.paidAmount < sale.grandTotal) {
      sale.paidAmount = sale.grandTotal;
      sale.dueAmount = 0;
    }

    await sale.save();
    res.json({ success: true, sale, message: `Order status updated to ${status}` });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export const saleRoutes = router;

