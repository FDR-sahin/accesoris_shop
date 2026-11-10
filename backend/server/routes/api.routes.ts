import { Router } from 'express';
import { authenticateToken, requireRoles } from '../middleware/auth.middleware';
import { CostingService } from '../services/costing.service';
import { MONGOOSE_SCHEMAS } from '../models/schemas';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    system: 'Accessories Shop Management System (ERP)',
    version: '2.4.0',
    timestamp: new Date().toISOString(),
    database: 'MongoDB Atlas Schema Compliant',
  });
});

// Schema documentation endpoint
router.get('/schemas', (req, res) => {
  res.json({
    success: true,
    schemas: MONGOOSE_SCHEMAS,
  });
});

// Costing simulation calculation endpoint
router.post('/costing/moving-average', (req, res) => {
  const { currentStock, currentCostPrice, incomingQuantity, incomingUnitPrice } = req.body;
  const newAverage = CostingService.calculateMovingAverageCost({
    currentStock: Number(currentStock) || 0,
    currentCostPrice: Number(currentCostPrice) || 0,
    incomingQuantity: Number(incomingQuantity) || 0,
    incomingUnitPrice: Number(incomingUnitPrice) || 0,
  });

  res.json({
    success: true,
    newAverageCost: newAverage,
    formula: '((currentStock * currentCost) + (incomingQty * incomingPrice)) / (currentStock + incomingQty)',
  });
});

export const apiRouter = router;
