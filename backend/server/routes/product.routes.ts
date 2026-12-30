import { Router } from 'express';
import { Product } from '../models/Product';
import { StockMovement } from '../models/StockMovement';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/products (Public & Admin)
router.get('/', async (req, res) => {
  try {
    const { category, search, activeOnly } = req.query;
    const filter: any = {};

    if (activeOnly === 'true') {
      filter.isActive = true;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { barcode: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Helper: fetch product suggestion from free OpenBeautyFacts / OpenFoodFacts APIs
async function fetchExternalBarcodeSuggestion(barcode: string) {
  const endpoints = [
    `https://world.openbeautyfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`,
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`,
  ];

  for (const url of endpoints) {
    try {
      const resp = await fetch(url, { signal: AbortSignal.timeout(2500) });
      if (!resp.ok) continue;
      const json: any = await resp.json();
      if (json && json.status === 1 && json.product) {
        const p = json.product;
        const name = (p.product_name || p.product_name_en || p.generic_name || '').trim();
        const brand = (p.brands || '').split(',')[0]?.trim() || '';
        const image = p.image_front_small_url || p.image_front_url || p.image_url || '';
        const catsText = `${p.categories || ''} ${name}`.toLowerCase();

        let suggestedCategory = 'Grocery & Daily Needs';
        if (/soap|body wash|shower|bath|সাবান/.test(catsText)) {
          suggestedCategory = 'Soap & Body Care';
        } else if (/face\s?wash|cleanser|facial|scrub|cream|lotion|moisturizer|skin/.test(catsText)) {
          suggestedCategory = 'Facewash & Skincare';
        } else if (/lipstick|makeup|cosmetic|mascara|foundation|kajal|nail/.test(catsText)) {
          suggestedCategory = 'Cosmetics & Beauty';
        } else if (/perfume|deodorant|body spray|attar|fragrance/.test(catsText)) {
          suggestedCategory = 'Perfumes & Deodorants';
        } else if (url.includes('openbeautyfacts')) {
          suggestedCategory = 'Cosmetics & Beauty';
        }

        if (name || brand || image) {
          return {
            foundOnline: true,
            suggestion: {
              barcode,
              name: brand && name && !name.toLowerCase().startsWith(brand.toLowerCase()) ? `${brand} ${name}` : (name || brand),
              brand: brand || 'Branded',
              image,
              category: suggestedCategory,
              material: p.quantity || '',
            },
          };
        }
      }
    } catch {
      // Ignore network timeout/error and continue
    }
  }

  return { foundOnline: false, suggestion: { barcode } };
}

// GET /api/products/lookup/:barcode (Admin barcode scan lookup)
router.get('/lookup/:barcode', authenticateToken, async (req, res) => {
  try {
    const raw = (req.params.barcode || '').trim();
    if (!raw) {
      return res.status(400).json({ success: false, message: 'Barcode is required' });
    }

    const stripped = raw.replace(/^0+/, '');
    const candidates = Array.from(new Set([raw, stripped, `0${raw}`].filter(Boolean)));

    const existing = await Product.findOne({
      $or: [
        { barcode: { $in: candidates } },
        { sku: { $regex: `^${raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } },
      ],
    });

    if (existing) {
      return res.json({
        success: true,
        foundInShop: true,
        product: existing,
      });
    }

    const external = await fetchExternalBarcodeSuggestion(raw);
    return res.json({
      success: true,
      foundInShop: false,
      foundOnline: external.foundOnline,
      suggestion: external.suggestion,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, product });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/products (Admin only)
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const data = req.body;
    const newSku = data.sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`;
    const newBarcode = data.barcode || `890${Math.floor(100000000 + Math.random() * 900000000)}`;

    const product = new Product({
      sku: newSku,
      barcode: newBarcode,
      name: data.name || 'Untitled Accessory',
      category: data.category || 'Other Accessories',
      brand: data.brand || 'In-House Brand',
      description: data.description || '',
      costPrice: Number(data.costPrice) || 0,
      sellingPrice: Number(data.sellingPrice) || 0,
      currentStock: Number(data.currentStock) || 0,
      alertThreshold: Number(data.alertThreshold) || 5,
      material: data.material || '',
      warrantyPeriod: data.warrantyPeriod || 'None',
      image: data.image || 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80',
      isActive: data.isActive !== undefined ? data.isActive : true,
    });

    const saved = await product.save();

    // Log opening stock
    if (saved.currentStock > 0) {
      await StockMovement.create({
        productId: saved._id.toString(),
        productName: saved.name,
        sku: saved.sku,
        type: 'MANUAL_ADJUSTMENT',
        quantityDelta: saved.currentStock,
        balanceAfter: saved.currentStock,
        referenceId: 'OPENING-STOCK',
        unitCost: saved.costPrice,
        reason: 'Initial Opening Stock entry',
        performedBy: req.user?.name || 'Admin',
      });
    }

    res.status(201).json({ success: true, product: saved });
  } catch (err: any) {
    if (err?.code === 11000) {
      const field = err?.keyPattern?.barcode ? 'বারকোড' : err?.keyPattern?.sku ? 'SKU কোড' : 'তথ্য';
      return res.status(400).json({
        success: false,
        message: `এই ${field} দিয়ে ইতিমধ্যে একটি পণ্য সেভ করা আছে! অনুগ্রহ করে নতুন বারকোড দিন অথবা আগের পণ্যটি এডিট করুন।`,
      });
    }
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/products/:id (Admin only)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, product });
  } catch (err: any) {
    if (err?.code === 11000) {
      const field = err?.keyPattern?.barcode ? 'বারকোড' : err?.keyPattern?.sku ? 'SKU কোড' : 'তথ্য';
      return res.status(400).json({
        success: false,
        message: `এই ${field} দিয়ে ইতিমধ্যে একটি পণ্য সেভ করা আছে! অনুগ্রহ করে নতুন বারকোড দিন অথবা আগের পণ্যটি এডিট করুন।`,
      });
    }
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/products/:id (Admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export const productRoutes = router;

