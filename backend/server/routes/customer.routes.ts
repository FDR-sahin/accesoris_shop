import { Router } from 'express';
import { Customer } from '../models/Customer';
import { authenticateToken } from '../middleware/auth';
import { sendDueReminderEmail } from '../services/email.service';

const router = Router();

// GET /api/customers (Admin ERP Customer Directory)
router.get('/', authenticateToken, async (_req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json({ success: true, customers });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/customers (Admin create/edit)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const data = req.body;
    if (data.id || data._id) {
      const id = data.id || data._id;
      const customer = await Customer.findByIdAndUpdate(id, data, { new: true });
      return res.json({ success: true, customer });
    }

    const newCust = await Customer.create(data);
    res.status(201).json({ success: true, customer: newCust });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// POST /api/customers/:id/payment (Admin due collection)
router.post('/:id/payment', authenticateToken, async (req, res) => {
  try {
    const { amount } = req.body;
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const payAmount = Number(amount) || 0;
    customer.currentDue = Math.max(0, customer.currentDue - payAmount);
    await customer.save();

    res.json({ success: true, customer });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/customers/:id/send-due-reminder (Send Email Due Reminder)
router.post('/:id/send-due-reminder', authenticateToken, async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'গ্রাহক পাওয়া যায়নি।' });
    }

    if (customer.currentDue <= 0) {
      return res.status(400).json({ success: false, message: 'এই গ্রাহকের কোনো বকেয়া বাকি নেই।' });
    }

    if (!customer.email) {
      return res.status(400).json({ success: false, message: 'এই গ্রাহকের কোনো ইমেইল এড্রেস সংরক্ষিত নেই। অনুগ্রহ করে এডিট করে ইমেইল যুক্ত করুন।' });
    }

    const result = await sendDueReminderEmail({
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      dueAmount: customer.currentDue,
    });

    res.json(result);
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export const customerRoutes = router;
