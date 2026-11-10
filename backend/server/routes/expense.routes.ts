import { Router } from 'express';
import { Expense } from '../models/Expense';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/expenses
router.get('/', authenticateToken, async (_req, res) => {
  try {
    const expenses = await Expense.find().sort({ createdAt: -1 });
    res.json({ success: true, expenses });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/expenses
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { title, category, amount, paymentMethod, notes, createdAt } = req.body;
    const voucherNumber = `VCH-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    const expense = await Expense.create({
      voucherNumber,
      title,
      category,
      amount: Number(amount) || 0,
      paymentMethod: paymentMethod || 'CASH',
      recordedBy: req.user?.name || 'Staff',
      notes: notes || '',
      createdAt: createdAt ? new Date(createdAt) : new Date(),
    });

    res.status(201).json({ success: true, expense });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

export const expenseRoutes = router;

