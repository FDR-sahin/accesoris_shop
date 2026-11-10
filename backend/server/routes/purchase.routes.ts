import { Router } from 'express';
import { Purchase, IPurchaseItem } from '../models/Purchase';
import { Product } from '../models/Product';
import { Supplier } from '../models/Supplier';
import { StockMovement } from '../models/StockMovement';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { sendPurchaseOrderToSupplier } from '../services/email.service';

const router = Router();

// GET /api/purchases
router.get('/', authenticateToken, async (_req, res) => {
  try {
    const purchases = await Purchase.find().sort({ createdAt: -1 });
    res.json({ success: true, purchases });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/purchases (Create Purchase Order or Inward Stock Receipt)
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { supplierId, items, paidAmount, paymentMethod, notes, status = 'RECEIVED' } = req.body;

    const supplier = await Supplier.findById(supplierId);
    if (!supplier) {
      return res.status(404).json({ success: false, message: 'মহাজন / সরবরাহকারী পাওয়া যায়নি।' });
    }

    const poNumber = `PO-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const receivedBy = req.user?.name || 'Staff';

    let totalAmount = 0;
    const purchaseItems: IPurchaseItem[] = [];

    const isDirectReceive = status === 'RECEIVED';

    for (const item of items) {
      const prodId = item.productId || item.product?.id || item.product?._id;
      const product = await Product.findById(prodId);
      if (!product) {
        return res.status(404).json({ success: false, message: `পণ্য ${prodId} পাওয়া যায়নি` });
      }

      const qty = Number(item.quantity) || 0;
      const price = Number(item.unitPurchasePrice) || 0;
      const lineTotal = qty * price;
      totalAmount += lineTotal;

      if (isDirectReceive) {
        // Moving Average Cost Calculation
        const currentStock = product.currentStock;
        const currentCost = product.costPrice;
        const newTotalStock = currentStock + qty;
        const newAverageCost = newTotalStock > 0
          ? Math.round(((currentStock * currentCost) + (qty * price)) / newTotalStock)
          : price;

        product.costPrice = newAverageCost;
        product.currentStock = newTotalStock;
        await product.save();

        // Log Stock Movement
        await StockMovement.create({
          productId: product._id.toString(),
          productName: product.name,
          sku: product.sku,
          type: 'PURCHASE_RECEIVE',
          quantityDelta: qty,
          balanceAfter: newTotalStock,
          referenceId: poNumber,
          unitCost: price,
          reason: `Received from ${supplier.companyName}`,
          performedBy: receivedBy,
        });
      }

      purchaseItems.push({
        productId: product._id.toString(),
        productName: product.name,
        sku: product.sku,
        quantity: qty,
        unitPurchasePrice: price,
        total: lineTotal,
      });
    }

    const paid = Number(paidAmount) || 0;
    const dueAmount = Math.max(0, totalAmount - paid);

    if (isDirectReceive) {
      // Update Supplier ledger
      supplier.totalPurchased += totalAmount;
      supplier.totalPaid += paid;
      supplier.currentDue += dueAmount;
      await supplier.save();
    }

    const purchase = new Purchase({
      poNumber,
      supplierId: supplier._id.toString(),
      supplierName: supplier.companyName,
      items: purchaseItems,
      totalAmount,
      paidAmount: paid,
      dueAmount,
      paymentMethod: paymentMethod || 'BANK_TRANSFER',
      receivedBy,
      status: isDirectReceive ? 'RECEIVED' : 'ORDERED',
      notes: notes || '',
    });

    const saved = await purchase.save();
    res.status(201).json({ success: true, purchase: saved });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/purchases/:id/receive (Receive Ordered Goods into Stock)
router.put('/:id/receive', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return res.status(404).json({ success: false, message: 'ক্রয় চালান পাওয়া যায়নি।' });
    }

    if (purchase.status === 'RECEIVED') {
      return res.status(400).json({ success: false, message: 'এই চালানের মালামাল ইতিমধ্যে রিসিভ করা হয়েছে।' });
    }

    const supplier = await Supplier.findById(purchase.supplierId);
    const receivedBy = req.user?.name || 'Staff';

    // Increment inventory stock and recalculate moving average
    for (const item of purchase.items) {
      const product = await Product.findById(item.productId);
      if (product) {
        const currentStock = product.currentStock;
        const currentCost = product.costPrice;
        const newTotalStock = currentStock + item.quantity;
        const newAverageCost = newTotalStock > 0
          ? Math.round(((currentStock * currentCost) + (item.quantity * item.unitPurchasePrice)) / newTotalStock)
          : item.unitPurchasePrice;

        product.costPrice = newAverageCost;
        product.currentStock = newTotalStock;
        await product.save();

        await StockMovement.create({
          productId: product._id.toString(),
          productName: product.name,
          sku: product.sku,
          type: 'PURCHASE_RECEIVE',
          quantityDelta: item.quantity,
          balanceAfter: newTotalStock,
          referenceId: purchase.poNumber,
          unitCost: item.unitPurchasePrice,
          reason: `Shipment received from ${purchase.supplierName}`,
          performedBy: receivedBy,
        });
      }
    }

    // Update supplier ledger
    if (supplier) {
      supplier.totalPurchased += purchase.totalAmount;
      supplier.totalPaid += purchase.paidAmount;
      supplier.currentDue += purchase.dueAmount;
      await supplier.save();
    }

    purchase.status = 'RECEIVED';
    await purchase.save();

    res.json({ success: true, purchase, message: 'মালামাল সফলভাবে বুঝে নেওয়া হয়েছে এবং স্টক আপডেট হয়েছে।' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/purchases/:id/status (Change PO Status without touching stock)
router.put('/:id/status', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { status, notes } = req.body;
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return res.status(404).json({ success: false, message: 'ক্রয় চালান পাওয়া যায়নি।' });
    }

    if (purchase.status === 'RECEIVED') {
      return res.status(400).json({ success: false, message: 'রিসিভড হওয়া চালানের স্ট্যাটাস পরিবর্তন করা যাবে না (মালামাল ইতিমধ্যে স্টকে যুক্ত হয়েছে)।' });
    }

    if (['ORDERED', 'CONFIRMED', 'CANCELLED'].includes(status)) {
      purchase.status = status;
      if (notes) {
        purchase.notes = (purchase.notes ? purchase.notes + ' • ' : '') + notes;
      }
      await purchase.save();
    }

    res.json({ success: true, purchase, message: 'চালানের স্ট্যাটাস সফলভাবে আপডেট করা হয়েছে।' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/purchases/:id/send-email (Send Purchase Order Requisition to Supplier Email)
router.post('/:id/send-email', authenticateToken, async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return res.status(404).json({ success: false, message: 'চালান পাওয়া যায়নি।' });
    }

    const supplier = await Supplier.findById(purchase.supplierId);
    if (!supplier || !supplier.email) {
      return res.status(400).json({ success: false, message: 'এই মহাজনের কোনো ইমেইল সংরক্ষিত নেই।' });
    }

    const host = req.get('host') || 'localhost:5000';
    const protocol = req.protocol || 'http';
    const responseUrl = `${protocol}://${host}/api/purchases/supplier-response/${purchase.poNumber}`;

    const result = await sendPurchaseOrderToSupplier({
      supplierName: supplier.companyName,
      supplierEmail: supplier.email,
      poNumber: purchase.poNumber,
      items: purchase.items.map(i => ({
        productName: i.productName,
        quantity: i.quantity,
        unitPrice: i.unitPurchasePrice,
      })),
      totalEstimatedAmount: purchase.totalAmount,
      deliveryNotes: purchase.notes,
      responseUrl,
    });

    res.json(result);
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/purchases/supplier-response/:poNumber (Public 1-Click Supplier Feedback Portal)
router.get('/supplier-response/:poNumber', async (req, res) => {
  try {
    const { poNumber } = req.params;
    const { action } = req.query;

    const purchase = await Purchase.findOne({ poNumber });
    if (!purchase) {
      return res.status(404).send('<h3>ত্রুটি: ক্রয়াদেশ খুঁজে পাওয়া যায়নি।</h3>');
    }

    if (action === 'CONFIRMED' || action === 'CANCELLED') {
      purchase.status = action as any;
      if (action === 'CONFIRMED') {
        purchase.notes = (purchase.notes ? purchase.notes + ' • ' : '') + `[মহাজনের উত্তর: মালামাল স্টকে প্রস্তুত আছে - কনফার্ম করেছেন]`;
      } else {
        purchase.notes = (purchase.notes ? purchase.notes + ' • ' : '') + `[মহাজনের উত্তর: বর্তমানে পর্যাপ্ত স্টক নেই]`;
      }
      await purchase.save();
    }

    const itemsHtml = purchase.items.map((it, idx) => `
      <tr>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px;">${idx + 1}. <strong>${it.productName}</strong></td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: center; font-size: 13px; font-weight: bold; color: #2563eb;">${it.quantity} পিস</td>
      </tr>
    `).join('');

    const pageHtml = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ক্রয়াদেশ স্টক যাচাই - ${purchase.poNumber}</title>
</head>
<body style="margin: 0; padding: 20px; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 540px; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 20px rgba(0,0,0,0.06);" cellspacing="0" cellpadding="0">
          
          <tr style="background-color: #0f172a; color: #ffffff;">
            <td style="padding: 24px 20px; text-align: center;">
              <h1 style="margin: 0; font-size: 19px; font-weight: bold;">মালামাল স্টক যাচাইকরণ পোর্টাল</h1>
              <p style="margin: 4px 0 0 0; font-size: 12px; color: #94a3b8;">ক্রয়াদেশ নং: ${purchase.poNumber}</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 28px 24px;">
              ${action === 'CONFIRMED' ? `
                <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 20px;">
                  <span style="font-size: 32px; display: block; margin-bottom: 6px;">✓</span>
                  <h3 style="margin: 0 0 6px 0; color: #166534; font-size: 16px;">ধন্যবাদ! স্টক কনফার্মেশন গ্রহণ করা হয়েছে</h3>
                  <p style="margin: 0; font-size: 12px; color: #15803d;">দোকানের ERP সিস্টেমে আপনার কনফার্মেশন পৌঁছে গেছে। অনুগ্রহ করে প্রস্তুতকৃত মালামাল দোকানে পাঠিয়ে দিন।</p>
                </div>
              ` : action === 'CANCELLED' ? `
                <div style="background-color: #fff1f2; border: 1px solid #fecdd3; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 20px;">
                  <span style="font-size: 32px; display: block; margin-bottom: 6px;">✗</span>
                  <h3 style="margin: 0 0 6px 0; color: #9f1239; font-size: 16px;">স্টক নেই মর্মে অবহিত করা হয়েছে</h3>
                  <p style="margin: 0; font-size: 12px; color: #be123c;">দোকান কর্তৃপক্ষকে জানানো হয়েছে যে বর্তমানে এই মালামালের স্টক আপনার কাছে নেই।</p>
                </div>
              ` : `
                <p style="margin: 0 0 16px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                  মহাজন <strong>${purchase.supplierName}</strong>, আপনার কাছে নিচের পণ্যগুলোর অর্ডার পাঠানো হয়েছে। অনুগ্রহ করে স্টক আছে কিনা ১-ক্লিকে নিশ্চিত করুন:
                </p>

                <table width="100%" style="border-collapse: collapse; margin-bottom: 24px; border: 1px solid #e2e8f0; border-radius: 8px;" cellspacing="0" cellpadding="0">
                  <thead>
                    <tr style="background-color: #f8fafc; text-align: left;">
                      <th style="padding: 10px 12px; font-size: 11px; color: #64748b; text-transform: uppercase;">পণ্য</th>
                      <th style="padding: 10px 12px; font-size: 11px; color: #64748b; text-transform: uppercase; text-align: center;">পরিমাণ</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${itemsHtml}
                  </tbody>
                </table>

                <div style="text-align: center; margin: 20px 0;">
                  <a href="/api/purchases/supplier-response/${purchase.poNumber}?action=CONFIRMED" style="display: block; width: 100%; box-sizing: border-box; padding: 14px; background-color: #16a34a; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 14px; border-radius: 10px; margin-bottom: 10px;">
                    ✓ হ্যাঁ, আমাদের কাছে রেডি স্টক আছে (Confirm Stock)
                  </a>
                  <a href="/api/purchases/supplier-response/${purchase.poNumber}?action=CANCELLED" style="display: block; width: 100%; box-sizing: border-box; padding: 12px; background-color: #e11d48; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 13px; border-radius: 10px;">
                    ✗ দুঃখিত, বর্তমানে পর্যাপ্ত স্টক নেই (Out of Stock)
                  </a>
                </div>
              `}
            </td>
          </tr>

          <tr style="background-color: #f8fafc; text-align: center; border-top: 1px solid #e2e8f0;">
            <td style="padding: 14px 20px; font-size: 11px; color: #64748b;">
              Aura Luxe Accessories সাপ্লাই চেইন পোর্টাল
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    res.send(pageHtml);
  } catch (err: any) {
    res.status(500).send(`সার্ভার ত্রুটি: ${err.message}`);
  }
});

export const purchaseRoutes = router;

