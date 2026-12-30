import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Customer } from '../models/Customer';
import { Sale } from '../models/Sale';
import { authenticateToken } from '../middleware/auth';
import { sendDueReminderEmail } from '../services/email.service';

const router = Router();
const getJwtSecret = () => process.env.JWT_SECRET || 'aura_luxe_accessories_secret_key_2026';

// Customer Auth Middleware
export const authenticateCustomer = async (req: any, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, message: 'Customer login required' });
    }

    const decoded = jwt.verify(token, getJwtSecret()) as { id: string; phone: string };
    const customer = await Customer.findById(decoded.id);
    if (!customer) {
      return res.status(401).json({ success: false, message: 'Account not found or session expired' });
    }

    req.customer = customer;
    next();
  } catch {
    return res.status(403).json({ success: false, message: 'Invalid or expired customer token' });
  }
};

// POST /api/customers/register (Public Customer Signup)
router.post('/register', async (req, res) => {
  try {
    const { name, phone, email, password, address } = req.body;
    if (!name || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Name, phone number and password are required' });
    }

    const cleanPhone = phone.trim();
    let existing = await Customer.findOne({ phone: cleanPhone });
    if (existing && existing.password) {
      return res.status(400).json({ success: false, message: 'An account already exists with this phone number. Please log in.' });
    }

    let customer;
    if (existing && !existing.password) {
      // Existing walk-in / guest customer setting up password
      existing.name = name.trim();
      existing.email = (email || '').trim();
      existing.address = (address || '').trim();
      existing.password = password;
      customer = await existing.save();
    } else {
      customer = await Customer.create({
        name: name.trim(),
        phone: cleanPhone,
        email: (email || '').trim(),
        password,
        address: (address || '').trim(),
      });
    }

    const token = jwt.sign(
      { id: customer._id, phone: customer.phone, name: customer.name },
      getJwtSecret(),
      { expiresIn: '30d' }
    );

    res.status(201).json({
      success: true,
      token,
      customer: {
        id: customer._id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        totalOrders: customer.totalOrders,
        totalSpent: customer.totalSpent,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/customers/login (Public Customer Signin)
router.post('/login', async (req, res) => {
  try {
    const { phoneOrEmail, password } = req.body;
    if (!phoneOrEmail || !password) {
      return res.status(400).json({ success: false, message: 'Phone number or email, and password are required' });
    }

    const query = phoneOrEmail.trim();
    const customer = await Customer.findOne({
      $or: [{ phone: query }, { email: query.toLowerCase() }],
    });

    if (!customer || !customer.password) {
      return res.status(401).json({ success: false, message: 'Invalid phone/email or password.' });
    }

    const isMatch = await customer.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid phone/email or password.' });
    }

    const token = jwt.sign(
      { id: customer._id, phone: customer.phone, name: customer.name },
      getJwtSecret(),
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      customer: {
        id: customer._id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        totalOrders: customer.totalOrders,
        totalSpent: customer.totalSpent,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/customers/me (Authenticated Customer Profile)
router.get('/me', authenticateCustomer, (req: any, res) => {
  res.json({ success: true, customer: req.customer });
});

// GET /api/customers/my-orders (Customer Order History)
router.get('/my-orders', authenticateCustomer, async (req: any, res) => {
  try {
    const cust = req.customer;
    const orders = await Sale.find({
      $or: [
        { customerId: cust._id.toString() },
        { customerPhone: cust.phone },
      ],
    }).sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/customers/profile (Update Customer Profile)
router.put('/profile', authenticateCustomer, async (req: any, res) => {
  try {
    const cust = req.customer;
    const { name, email, address } = req.body;
    if (name) cust.name = name;
    if (email !== undefined) cust.email = email;
    if (address !== undefined) cust.address = address;
    await cust.save();

    res.json({ success: true, customer: cust });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- Admin Management Endpoints ---

// GET /api/customers (Admin only)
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

// POST /api/customers/:id/payment (Admin due payment)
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
