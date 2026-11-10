import { Router } from 'express';
import { StockMovement } from '../models/StockMovement';
import { Product } from '../models/Product';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/inventory/movements
router.get('/movements', authenticateToken, async (_req, res) => {
  try {
    const movements = await StockMovement.find().sort({ createdAt: -1 });
    res.json({ success: true, movements });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/inventory/adjust
router.post('/adjust', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { productId, type, quantityDelta, reason } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const delta = Number(quantityDelta) || 0;
    const newStock = product.currentStock + delta;
    if (newStock < 0) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Current stock is ${product.currentStock}, cannot reduce by ${Math.abs(delta)}.`,
      });
    }

    product.currentStock = newStock;
    await product.save();

    const movement = await StockMovement.create({
      productId: product._id.toString(),
      productName: product.name,
      sku: product.sku,
      type: type || 'MANUAL_ADJUSTMENT',
      quantityDelta: delta,
      balanceAfter: newStock,
      referenceId: 'ADJ-' + Date.now().toString().slice(-6),
      unitCost: product.costPrice,
      reason: reason || 'Manual Stock Correction',
      performedBy: req.user?.name || 'Staff',
    });

    res.json({ success: true, product, movement });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export const inventoryRoutes = router;

