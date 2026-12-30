import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import os from 'os';
import https from 'https';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db';
import { seedDatabase } from './services/seed';
import { authRoutes } from './routes/auth.routes';
import { productRoutes } from './routes/product.routes';
import { saleRoutes } from './routes/sale.routes';
import { purchaseRoutes } from './routes/purchase.routes';
import { inventoryRoutes } from './routes/inventory.routes';
import { customerRoutes } from './routes/customer.routes';
import { supplierRoutes } from './routes/supplier.routes';
import { expenseRoutes } from './routes/expense.routes';
import { reportRoutes } from './routes/report.routes';
import { settingRoutes } from './routes/setting.routes';

const currentDir = (() => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.url) {
      return path.dirname(fileURLToPath(import.meta.url));
    }
  } catch {}
  return process.cwd();
})();

dotenv.config();
dotenv.config({ path: path.resolve(currentDir, '../.env') });
dotenv.config({ path: path.resolve(currentDir, '../../.env') });

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const isVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);

app.set('trust proxy', 1);
app.use(cors());
app.use(express.json());

// Restore original /api/... URL when routed via Vercel rewrite (?__path=...)
app.use((req, _res, next) => {
  const rawPath = req.query?.__path;
  if (typeof rawPath === 'string') {
    const cleanPath = rawPath.replace(/^\/+/, '');
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(req.query)) {
      if (k === '__path') continue;
      if (Array.isArray(v)) {
        v.forEach((item) => qs.append(k, String(item)));
      } else if (v !== undefined) {
        qs.append(k, String(v));
      }
    }
    const queryStr = qs.toString();
    req.url = `/api/${cleanPath}${queryStr ? `?${queryStr}` : ''}`;
  }
  next();
});

// Ensure MongoDB is connected & seeded before handling API requests
let readyPromise: Promise<void> | null = null;
async function ensureBackendReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await connectDB();
      await seedDatabase();
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  let dbStatus = 'connecting';
  try {
    await ensureBackendReady();
    dbStatus = 'MongoDB Atlas Connected';
  } catch (err: any) {
    dbStatus = `Disconnected (${err?.message || 'error'})`;
  }
  res.json({
    status: 'online',
    service: 'AURA Luxe Accessories ERP API',
    database: dbStatus,
    environment: isVercel ? 'vercel-serverless' : 'local-node',
    timestamp: new Date().toISOString(),
  });
});

// Ensure DB connection for all other /api routes
app.use('/api', async (_req, res, next) => {
  try {
    await ensureBackendReady();
    next();
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: 'ডাটাবেজের সাথে সংযোগ করা যাচ্ছে না। অনুগ্রহ করে MONGO_URI যাচাই করুন।',
      error: err?.message,
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/settings', settingRoutes);

// Local Network Info (for instant mobile phone connection in local Wi-Fi)
app.get('/api/network-info', (_req, res) => {
  const interfaces = os.networkInterfaces();
  let localIp = 'localhost';
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        localIp = iface.address;
        break;
      }
    }
  }
  const httpsPort = Number(process.env.HTTPS_PORT) || 5443;
  res.json({
    localIp,
    port: PORT,
    httpsPort,
    mobilePosUrl: isVercel ? '' : `http://${localIp}:${PORT}`,
    mobileHttpsUrl: isVercel ? '' : `https://${localIp}:${httpsPort}`,
  });
});

// Serve built Admin ERP Portal locally (Vercel serves dist/ statically via CDN)
if (!isVercel) {
  const rootDistPath = path.resolve(currentDir, '../../dist');
  const legacyAdminDistPath = path.resolve(currentDir, '../admin/dist');
  const adminDistPath = fs.existsSync(rootDistPath) ? rootDistPath : legacyAdminDistPath;

  if (fs.existsSync(adminDistPath)) {
    app.use(express.static(adminDistPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      res.sendFile(path.join(adminDistPath, 'index.html'));
    });
  }
}

export async function startServer() {
  try {
    await ensureBackendReady();
  } catch (err: any) {
    console.warn(`[MongoDB] Initial connection delayed (${err.message}). Retrying in 5s...`);
    setTimeout(async () => {
      try {
        await ensureBackendReady();
      } catch (retryErr: any) {
        console.error('[MongoDB] Retry error:', retryErr.message);
      }
    }, 5000);
  }

  const interfaces = os.networkInterfaces();
  let localIp = 'localhost';
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        localIp = iface.address;
        break;
      }
    }
  }

  const HTTPS_PORT = Number(process.env.HTTPS_PORT) || 5443;
  let pems: any = null;
  try {
    const { default: selfsigned } = await import('selfsigned');
    pems = await (selfsigned.generate as any)(
      [
        { name: 'commonName', value: localIp },
        { name: 'organizationName', value: 'AURA Retail ERP' },
      ],
      { days: 365 }
    );
  } catch (sslErr: any) {
    console.warn('[HTTPS] Self-signed certificate generation skipped:', sslErr.message);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[API Server] Accessories Shop ERP running on port ${PORT}`);
    console.log(`[API Server] ➜ Local ERP:     http://localhost:${PORT}`);
    console.log(`[API Server] ➜ Mobile Phone:  http://${localIp}:${PORT}`);
  });

  if (pems?.private && pems?.cert) {
    try {
      https.createServer({ key: pems.private, cert: pems.cert }, app).listen(HTTPS_PORT, '0.0.0.0', () => {
        console.log(`[API Server] ➜ Secure HTTPS (Direct Live Camera): https://${localIp}:${HTTPS_PORT}`);
        console.log(`[API Server] ➜ Local HTTPS: https://localhost:${HTTPS_PORT}`);
      });
    } catch (httpsErr: any) {
      console.warn('[HTTPS Server] Could not start HTTPS listener:', httpsErr.message);
    }
  }
}

// Only start HTTP/HTTPS listeners when running locally (never in Vercel Serverless)
if (!isVercel) {
  startServer().catch((err) => {
    console.error('[API Server] Startup failed:', err);
  });
}

export default app;
