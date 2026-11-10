import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Product, 
  Sale, 
  Purchase, 
  Supplier, 
  Customer, 
  Expense, 
  StockMovement, 
  ShopSettings, 
  User, 
  Role,
  CartItem,
  PaymentMethod,
  StockMovementType
} from '../types';
import { adminApi } from '../services/api';
import { useAuth } from './AuthContext';
import { INITIAL_SETTINGS } from '../data/mockData';

export type AdminTab = 
  | 'pos' 
  | 'orders'
  | 'dashboard' 
  | 'products' 
  | 'inventory' 
  | 'purchases' 
  | 'suppliers' 
  | 'customers' 
  | 'expenses' 
  | 'reports' 
  | 'audit' 
  | 'settings';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

interface AppContextType {
  activeAdminTab: AdminTab;
  setActiveAdminTab: (tab: AdminTab) => void;
  
  activeUser: User;
  switchUserRole: (role: Role) => void;
  hasPermission: (permission: string) => boolean;
  
  products: Product[];
  sales: Sale[];
  purchases: Purchase[];
  suppliers: Supplier[];
  customers: Customer[];
  expenses: Expense[];
  stockMovements: StockMovement[];
  settings: ShopSettings;
  onlineOrders: Sale[];
  lowStockList: Product[];
  
  refreshData: () => Promise<void>;
  updateSettings: (newSettings: Partial<ShopSettings>) => Promise<void>;
  updateOrderStatus: (orderId: string, status: string) => Promise<void>;
  saveProduct: (productData: Partial<Product>) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  adjustStock: (params: { productId: string; type: StockMovementType; quantityDelta: number; reason: string }) => Promise<void>;
  saveSupplier: (data: Partial<Supplier>) => Promise<Supplier>;
  recordSupplierPayment: (supplierId: string, amount: number, method: PaymentMethod, note?: string) => Promise<void>;
  createPurchase: (data: { supplierId: string; items: { productId: string; quantity: number; unitPurchasePrice: number }[]; paidAmount: number; paymentMethod: PaymentMethod; notes?: string; status?: 'ORDERED' | 'RECEIVED' }) => Promise<Purchase>;
  receivePurchaseOrder: (id: string) => Promise<Purchase>;
  updatePurchaseStatus: (id: string, status: 'ORDERED' | 'CONFIRMED' | 'CANCELLED', notes?: string) => Promise<Purchase>;
  sendPurchaseOrderEmail: (id: string) => Promise<{ success: boolean; message: string; configured?: boolean }>;
  saveCustomer: (data: Partial<Customer>) => Promise<Customer>;
  recordCustomerDuePayment: (customerId: string, amount: number, method: PaymentMethod) => Promise<void>;
  sendCustomerDueReminder: (customerId: string) => Promise<{ success: boolean; message: string; configured?: boolean }>;
  saveExpense: (data: { title: string; category: Expense['category']; amount: number; paymentMethod: PaymentMethod; notes?: string; createdAt?: string }) => Promise<void>;
  checkoutPOS: (params: { cartItems: CartItem[]; customerName: string; customerPhone?: string; customerId?: string; paidAmount: number; paymentMethod: PaymentMethod; notes?: string; orderDiscount?: number; vatRate?: number }) => Promise<Sale>;
  resetAllDemoData: () => void;
  
  metrics: {
    todayRevenue: number;
    todayGrossProfit: number;
    todayOrdersCount: number;
    totalLifetimeRevenue: number;
    totalGrossProfit: number;
    totalExpenses: number;
    totalNetProfit: number;
    totalInventoryItems: number;
    inventoryValuationAtCost: number;
    inventoryValuationAtRetail: number;
    lowStockProducts: Product[];
    totalCustomerReceivables: number;
    totalSupplierPayables: number;
  };
  
  formatMoney: (amount: number) => string;
  toasts: ToastMessage[];
  addToast: (type: ToastMessage['type'], title: string, message?: string) => void;
  removeToast: (id: string) => void;

  lang: 'en' | 'bn';
  setLang: (lang: 'en' | 'bn') => void;
  currentView: 'admin';
  setCurrentView: (view: any) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, hasPermission } = useAuth();
  const [activeAdminTab, setActiveAdminTab] = useState<AdminTab>('pos');
  const [lang, setLang] = useState<'en' | 'bn'>('en');

  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [settings, setSettings] = useState<ShopSettings>(INITIAL_SETTINGS);

  const [metrics, setMetrics] = useState({
    todayRevenue: 0,
    todayGrossProfit: 0,
    todayOrdersCount: 0,
    totalLifetimeRevenue: 0,
    totalGrossProfit: 0,
    totalExpenses: 0,
    totalNetProfit: 0,
    totalInventoryItems: 0,
    inventoryValuationAtCost: 0,
    inventoryValuationAtRetail: 0,
    lowStockProducts: [] as Product[],
    totalCustomerReceivables: 0,
    totalSupplierPayables: 0,
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastMessage['type'], title: string, message?: string) => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const [
        prods,
        sls,
        pur,
        sups,
        custs,
        exps,
        movs,
        sets,
        mets,
      ] = await Promise.all([
        adminApi.getProducts().catch(() => []),
        adminApi.getSales().catch(() => []),
        adminApi.getPurchases().catch(() => []),
        adminApi.getSuppliers().catch(() => []),
        adminApi.getCustomers().catch(() => []),
        adminApi.getExpenses().catch(() => []),
        adminApi.getStockMovements().catch(() => []),
        adminApi.getSettings().catch(() => INITIAL_SETTINGS),
        adminApi.getDashboardMetrics().catch(() => null),
      ]);

      setProducts(prods);
      setSales(sls);
      setPurchases(pur);
      setSuppliers(sups);
      setCustomers(custs);
      setExpenses(exps);
      setStockMovements(movs);
      if (sets) setSettings(sets);

      // Compute live today metrics from fresh sales list
      const isToday = (dVal: any) => {
        if (!dVal) return false;
        const d = new Date(dVal);
        if (isNaN(d.getTime())) return false;
        const now = new Date();
        return (
          d.getFullYear() === now.getFullYear() &&
          d.getMonth() === now.getMonth() &&
          d.getDate() === now.getDate()
        );
      };

      const todaySales = sls.filter(s => isToday(s.createdAt));
      const todayRevenue = todaySales.reduce((sum, s) => sum + (Number(s.grandTotal) || 0), 0);
      const todayGrossProfit = todaySales.reduce((sum, s) => {
        const cost = (s.items || []).reduce((c, i) => c + (Number(i.totalCost) || (Number(i.unitCostPrice) * Number(i.quantity)) || 0), 0);
        return sum + Math.max(0, (Number(s.grandTotal) || 0) - cost);
      }, 0);

      const baseMetrics = mets || {
        todayRevenue,
        todayGrossProfit,
        todayOrdersCount: todaySales.length,
        totalLifetimeRevenue: sls.reduce((sum, s) => sum + (Number(s.grandTotal) || 0), 0),
        totalGrossProfit: 0,
        totalExpenses: exps.reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
        totalNetProfit: 0,
        totalInventoryItems: prods.reduce((sum, p) => sum + (Number(p.currentStock) || 0), 0),
        inventoryValuationAtCost: prods.reduce((sum, p) => sum + (Number(p.currentStock) * Number(p.costPrice || 0)), 0),
        inventoryValuationAtRetail: prods.reduce((sum, p) => sum + (Number(p.currentStock) * Number(p.sellingPrice || 0)), 0),
        lowStockProducts: prods.filter(p => Number(p.currentStock) <= (p.alertThreshold || 12)),
        totalCustomerReceivables: custs.reduce((sum, c) => sum + (Number(c.currentDue) || 0), 0),
        totalSupplierPayables: sups.reduce((sum, s) => sum + (Number(s.currentDue) || 0), 0),
      };

      baseMetrics.todayRevenue = todayRevenue;
      baseMetrics.todayOrdersCount = todaySales.length;
      baseMetrics.todayGrossProfit = todayGrossProfit;

      setMetrics(baseMetrics);
    } catch (err: any) {
      console.error('Data refresh error:', err);
    }
  }, []);

  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [user, refreshData]);

  const formatMoney = useCallback((amount: number) => {
    const formatted = Math.round(amount).toLocaleString('en-IN');
    return `${settings.currency || '৳'}${formatted}`;
  }, [settings.currency]);

  // Mutations
  const saveProduct = async (productData: Partial<Product>) => {
    const saved = await adminApi.saveProduct(productData);
    addToast('success', 'Product Saved', `${saved.name} updated in MongoDB inventory.`);
    await refreshData();
    return saved;
  };

  const onlineOrders = useMemo(() => {
    return sales.filter(s => s.isOnlineOrder || s.invoiceNumber?.startsWith('ORD-'));
  }, [sales]);

  const lowStockList = useMemo(() => {
    return products.filter(p => p.isActive && p.currentStock <= (p.alertThreshold || 12));
  }, [products]);

  const updateOrderStatus = async (orderId: string, status: string) => {
    await adminApi.updateOrderStatus(orderId, status);
    addToast('success', 'Order Status Updated', `Order status successfully changed to ${status}.`);
    await refreshData();
  };

  const deleteProduct = async (id: string) => {
    await adminApi.deleteProduct(id);
    addToast('info', 'Product Deleted', 'Product removed from MongoDB inventory.');
    await refreshData();
  };

  const adjustStock = async (params: { productId: string; type: StockMovementType; quantityDelta: number; reason: string }) => {
    await adminApi.adjustStock(params);
    addToast('success', 'Stock Adjusted', 'Stock movement recorded in audit ledger.');
    await refreshData();
  };

  const saveSupplier = async (data: Partial<Supplier>) => {
    const saved = await adminApi.saveSupplier(data);
    addToast('success', 'Supplier Saved', `${saved.companyName} directory saved to MongoDB.`);
    await refreshData();
    return saved;
  };

  const recordSupplierPayment = async (supplierId: string, amount: number, method: PaymentMethod, note?: string) => {
    await adminApi.recordSupplierPayment(supplierId, amount, method, note);
    addToast('success', 'Payment Recorded', `Recorded ${formatMoney(amount)} payable settlement.`);
    await refreshData();
  };

  const createPurchase = async (data: { supplierId: string; items: { productId: string; quantity: number; unitPurchasePrice: number }[]; paidAmount: number; paymentMethod: PaymentMethod; notes?: string; status?: 'ORDERED' | 'RECEIVED' }) => {
    const purchase = await adminApi.createPurchase(data);
    addToast('success', data.status === 'ORDERED' ? 'অর্ডার তৈরি হয়েছে' : 'Purchase Recorded', `চালান ${purchase.poNumber} সংরক্ষিত হয়েছে।`);
    await refreshData();
    return purchase;
  };

  const receivePurchaseOrder = async (id: string) => {
    const purchase = await adminApi.receivePurchaseOrder(id);
    addToast('success', 'মালামাল গৃহীত হয়েছে', `চালান ${purchase.poNumber} এর মালামাল স্টকে যোগ হয়েছে।`);
    await refreshData();
    return purchase;
  };

  const updatePurchaseStatus = async (id: string, status: 'ORDERED' | 'CONFIRMED' | 'CANCELLED', notes?: string) => {
    const purchase = await adminApi.updatePurchaseStatus(id, status, notes);
    const label = status === 'CONFIRMED' ? 'মহাজন কনফার্ম করেছে' : status === 'CANCELLED' ? 'অর্ডার বাতিল করা হয়েছে' : 'অর্ডারের স্ট্যাটাস আপডেট হয়েছে';
    addToast('info', label, `চালান ${purchase.poNumber} এর স্ট্যাটাস: ${status}`);
    await refreshData();
    return purchase;
  };

  const sendPurchaseOrderEmail = async (id: string) => {
    try {
      const res = await adminApi.sendPurchaseOrderEmail(id);
      if (res.success) {
        addToast('success', 'অর্ডার ইমেইল পাঠানো হয়েছে', res.message);
      } else {
        addToast('warning', 'ইমেইল পাঠানো যায়নি', res.message);
      }
      return res;
    } catch (err: any) {
      addToast('error', 'এরর', err.message || 'মহাজনকে ইমেইল পাঠানো যায়নি');
      return { success: false, message: err.message };
    }
  };

  const saveCustomer = async (data: Partial<Customer>) => {
    const saved = await adminApi.saveCustomer(data);
    addToast('success', 'Customer Saved', `${saved.name} saved to MongoDB.`);
    await refreshData();
    return saved;
  };

  const recordCustomerDuePayment = async (customerId: string, amount: number, method: PaymentMethod) => {
    await adminApi.recordCustomerDuePayment(customerId, amount, method);
    addToast('success', 'Due Payment Collected', `Collected ${formatMoney(amount)} from customer.`);
    await refreshData();
  };

  const sendCustomerDueReminder = async (customerId: string) => {
    try {
      const res = await adminApi.sendCustomerDueReminder(customerId);
      if (res.success) {
        addToast('success', 'বকেয়ার ইমেইল পাঠানো হয়েছে', res.message);
      } else {
        addToast('warning', 'ইমেইল পাঠানো যায়নি', res.message);
      }
      return res;
    } catch (err: any) {
      addToast('error', 'এরর', err.message || 'ইমেইল পাঠানো সম্ভব হয়নি');
      return { success: false, message: err.message };
    }
  };

  const saveExpense = async (data: { title: string; category: Expense['category']; amount: number; paymentMethod: PaymentMethod; notes?: string; createdAt?: string }) => {
    await adminApi.saveExpense(data);
    addToast('success', 'Expense Recorded', `${data.title} (${formatMoney(data.amount)}) saved.`);
    await refreshData();
  };

  const checkoutPOS = async (params: { cartItems: CartItem[]; customerName: string; customerPhone?: string; customerId?: string; paidAmount: number; paymentMethod: PaymentMethod; notes?: string; orderDiscount?: number; vatRate?: number }) => {
    const sale = await adminApi.checkoutPOS(params);
    addToast('success', 'Invoice Generated', `Invoice #${sale.invoiceNumber} completed.`);
    await refreshData();
    return sale;
  };

  const updateSettings = async (newSettings: Partial<ShopSettings>) => {
    const updated = await adminApi.updateSettings(newSettings);
    setSettings(updated);
    addToast('success', 'Settings Updated', 'Shop preferences saved to MongoDB.');
  };

  const resetAllDemoData = () => {
    addToast('info', 'Database Reset', 'Contact backend admin to reset MongoDB collections.');
  };

  const activeUser: User = user || {
    id: 'user-01',
    name: 'Rafiqul Islam (Owner)',
    email: 'owner@auraluxe.com',
    role: 'super_admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    phone: '+880 1819-000001',
  };

  const switchUserRole = (_newRole: Role) => {
    // Role is bound to actual logged-in user in MongoDB
  };

  return (
    <AppContext.Provider
      value={{
        activeAdminTab,
        setActiveAdminTab,
        activeUser,
        switchUserRole,
        hasPermission,
        products,
        sales,
        purchases,
        suppliers,
        customers,
        expenses,
        stockMovements,
        settings,
        onlineOrders,
        lowStockList,
        refreshData,
        updateSettings,
        updateOrderStatus,
        saveProduct,
        deleteProduct,
        adjustStock,
        saveSupplier,
        recordSupplierPayment,
        createPurchase,
        receivePurchaseOrder,
        updatePurchaseStatus,
        sendPurchaseOrderEmail,
        saveCustomer,
        recordCustomerDuePayment,
        sendCustomerDueReminder,
        saveExpense,
        checkoutPOS,
        resetAllDemoData,
        metrics,
        formatMoney,
        toasts,
        addToast,
        removeToast,
        lang,
        setLang,
        currentView: 'admin',
        setCurrentView: () => {},
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

