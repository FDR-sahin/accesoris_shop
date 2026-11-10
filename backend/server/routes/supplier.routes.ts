import { Router } from 'express';
import { Supplier } from '../models/Supplier';
import { Expense } from '../models/Expense';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/suppliers
router.get('/', authenticateToken, async (_req, res) => {
  try {
    const suppliers = await Supplier.find().sort({ createdAt: -1 });
    res.json({ success: true, suppliers });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/suppliers
router.post('/', authenticateToken, async (req, res) => {
  try {
    const data = req.body;
    if (data.id || data._id) {
      const id = data.id || data._id;
      const supplier = await Supplier.findByIdAndUpdate(id, data, { new: true });
      return res.json({ success: true, supplier });
    }

    const newSup = await Supplier.create(data);
    res.status(201).json({ success: true, supplier: newSup });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// POST /api/suppliers/:id/payment
router.post('/:id/payment', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { amount, method, note } = req.body;
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }

    const payAmount = Number(amount) || 0;
    supplier.totalPaid += payAmount;
    supplier.currentDue = Math.max(0, supplier.totalPurchased - supplier.totalPaid);
    await supplier.save();

    // Auto-record expense
    await Expense.create({
      voucherNumber: `VCH-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      category: 'Miscellaneous',
      title: `Supplier Due Settlement: ${supplier.companyName}`,
      amount: payAmount,
      paymentMethod: method || 'CASH',
      recordedBy: req.user?.name || 'Staff',
      notes: note || `Payment to supplier ${supplier.name}`,
    });

    res.json({ success: true, supplier });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export const supplierRoutes = router;

