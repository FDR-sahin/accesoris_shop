import { Router } from 'express';
import { ShopSettings } from '../models/ShopSettings';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// GET /api/settings (Public & Admin)
router.get('/', async (_req, res) => {
  try {
    let settings = await ShopSettings.findOne();
    if (!settings) {
      settings = await ShopSettings.create({});
    }
    res.json({ success: true, settings });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/settings (Admin only)
router.put('/', authenticateToken, async (req, res) => {
  try {
    let settings = await ShopSettings.findOne();
    if (!settings) {
      settings = await ShopSettings.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }
    res.json({ success: true, settings });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

export const settingRoutes = router;

