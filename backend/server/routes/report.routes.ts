import { Router } from 'express';
import { Sale } from '../models/Sale';
import { Product } from '../models/Product';
import { Expense } from '../models/Expense';
import { Customer } from '../models/Customer';
import { Supplier } from '../models/Supplier';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// GET /api/reports/dashboard
router.get('/dashboard', authenticateToken, async (_req, res) => {
  try {
    const [sales, products, expenses, customers, suppliers] = await Promise.all([
      Sale.find().lean(),
      Product.find().lean(),
      Expense.find().lean(),
      Customer.find().lean(),
      Supplier.find().lean(),
    ]);

    const isToday = (dateValue: any) => {
      if (!dateValue) return false;
      const d = new Date(dateValue);
      if (isNaN(d.getTime())) return false;
      const now = new Date();
      return (
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
      );
    };

    const todaySales = sales.filter((s: any) => isToday(s.createdAt));

    const todayRevenue = todaySales.reduce((sum: number, s: any) => sum + (Number(s.grandTotal) || 0), 0);
    const todayCOGS = todaySales.reduce((sum: number, s: any) => {
      const itemsCost = (s.items || []).reduce((c: number, item: any) => {
        return c + (Number(item.totalCost) || (Number(item.unitCostPrice) * Number(item.quantity)) || 0);
      }, 0);
      return sum + itemsCost;
    }, 0);
    const todayGrossProfit = Math.max(0, todayRevenue - todayCOGS);

    const totalLifetimeRevenue = sales.reduce((sum: number, s: any) => sum + (Number(s.grandTotal) || 0), 0);
    const totalLifetimeCOGS = sales.reduce((sum: number, s: any) => {
      return sum + (s.items || []).reduce((c: number, item: any) => {
        return c + (Number(item.totalCost) || (Number(item.unitCostPrice) * Number(item.quantity)) || 0);
      }, 0);
    }, 0);
    const totalGrossProfit = Math.max(0, totalLifetimeRevenue - totalLifetimeCOGS);

    const totalExpenses = expenses.reduce((sum: number, e: any) => sum + (e.amount || 0), 0);
    const totalNetProfit = totalGrossProfit - totalExpenses;

    const totalInventoryItems = products.reduce((sum: number, p: any) => sum + (p.currentStock || 0), 0);
    const inventoryValuationAtCost = products.reduce((sum: number, p: any) => sum + ((p.currentStock || 0) * (p.costPrice || 0)), 0);
    const inventoryValuationAtRetail = products.reduce((sum: number, p: any) => sum + ((p.currentStock || 0) * (p.sellingPrice || 0)), 0);

    const lowStockProducts = products.filter((p: any) => (p.currentStock || 0) <= (p.alertThreshold || 5));

    const totalCustomerReceivables = customers.reduce((sum: number, c: any) => sum + (c.currentDue || 0), 0);
    const totalSupplierPayables = suppliers.reduce((sum: number, s: any) => sum + (s.currentDue || 0), 0);

    res.json({
      success: true,
      metrics: {
        todayRevenue,
        todayGrossProfit,
        todayOrdersCount: todaySales.length,
        totalLifetimeRevenue,
        totalGrossProfit,
        totalExpenses,
        totalNetProfit,
        totalInventoryItems,
        inventoryValuationAtCost,
        inventoryValuationAtRetail,
        lowStockProducts,
        totalCustomerReceivables,
        totalSupplierPayables,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export const reportRoutes = router;

