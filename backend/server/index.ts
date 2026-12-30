import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import os from 'os';
import https from 'https';
import selfsigned from 'selfsigned';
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

dotenv.config();
if (import.meta.dirname) {
  dotenv.config({ path: path.resolve(import.meta.dirname, '../.env') });
  dotenv.config({ path: path.resolve(import.meta.dirname, '../../.env') });
}

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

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

// Local Network Info (for instant mobile phone connection)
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
    mobilePosUrl: `http://${localIp}:${PORT}`,
    mobileHttpsUrl: `https://${localIp}:${httpsPort}`,
  });
});

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'online',
    service: 'Accessories ERP & Store API',
    database: 'MongoDB Atlas',
    timestamp: new Date().toISOString(),
  });
});

// Serve Admin ERP Portal directly from Backend
const adminDistPath = path.resolve(import.meta.dirname, '../admin/dist');
if (fs.existsSync(adminDistPath)) {
  app.use(express.static(adminDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(adminDistPath, 'index.html'));
  });
}

export async function startServer() {
  try {
    await connectDB();
    await seedDatabase();
  } catch (err: any) {
    console.warn(`[MongoDB] Initial connection delayed (${err.message}). Retrying in 5s...`);
    setTimeout(async () => {
      try {
        await connectDB();
        await seedDatabase();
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
    pems = await (selfsigned.generate as any)(
      [
        { name: 'commonName', value: localIp },
        { name: 'organizationName', value: 'AURA Retail ERP' }
      ],
      { days: 365 }
    );
  } catch (sslErr: any) {
    console.warn('[HTTPS] Self-signed certificate generation skipped:', sslErr.message);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[API Server] Accessories Shop Backend running on port ${PORT}`);
    console.log(`[API Server] ➜ Local Admin:   http://localhost:${PORT}`);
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

// Auto-start if run directly
startServer().catch(err => {
  console.error('[API Server] Startup failed:', err);
});

export default app;
