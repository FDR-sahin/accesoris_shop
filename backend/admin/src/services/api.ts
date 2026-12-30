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
  CartItem, 
  PaymentMethod,
  StockMovementType
} from '../types';

const API_BASE = import.meta.env?.VITE_API_URL || (typeof window !== 'undefined' ? `${window.location.origin}/api` : 'http://localhost:5000/api');

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('aura_admin_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        ...getAuthHeaders(),
        ...(options?.headers || {}),
      },
    });
  } catch {
    throw new Error('ব্যাকএন্ড সার্ভারের সাথে সংযোগ পাওয়া যাচ্ছে না। অনুগ্রহ করে টার্মিনালে সার্ভার চালু আছে কিনা দেখুন (npm run dev)।');
  }

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    throw new Error(`সার্ভার থেকে সঠিক উত্তর পাওয়া যায়নি (Status ${res.status})।`);
  }

  if (!res.ok || data.success === false) {
    throw new Error(data.message || `API request failed with status ${res.status}`);
  }
  return data;
}

export const adminApi = {
  // Auth
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const res = await request<{ success: boolean; token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('aura_admin_token', res.token);
    return res;
  },

  async getMe(): Promise<{ user: User }> {
    return request<{ success: boolean; user: User }>('/auth/me');
  },

  async getUsers(): Promise<User[]> {
    const res = await request<{ success: boolean; users: User[] }>('/auth/users');
    return res.users || [];
  },

  // Products
  async getProducts(): Promise<Product[]> {
    const res = await request<{ success: boolean; products: Product[] }>('/products');
    return res.products || [];
  },

  async lookupBarcode(barcode: string): Promise<{
    foundInShop: boolean;
    product?: Product;
    foundOnline?: boolean;
    suggestion?: {
      barcode: string;
      name?: string;
      brand?: string;
      image?: string;
      category?: string;
      material?: string;
    };
  }> {
    return request(`/products/lookup/${encodeURIComponent(barcode.trim())}`);
  },

  async saveProduct(productData: Partial<Product>): Promise<Product> {
    if (productData.id || (productData as any)._id) {
      const id = productData.id || (productData as any)._id;
      const res = await request<{ success: boolean; product: Product }>(`/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(productData),
      });
      return res.product;
    } else {
      const res = await request<{ success: boolean; product: Product }>('/products', {
        method: 'POST',
        body: JSON.stringify(productData),
      });
      return res.product;
    }
  },

  async deleteProduct(id: string): Promise<void> {
    await request(`/products/${id}`, { method: 'DELETE' });
  },

  // Stock Movement & Adjustment
  async getStockMovements(): Promise<StockMovement[]> {
    const res = await request<{ success: boolean; movements: StockMovement[] }>('/inventory/movements');
    return res.movements || [];
  },

  async adjustStock(params: {
    productId: string;
    type: StockMovementType;
    quantityDelta: number;
    reason: string;
  }): Promise<{ product: Product; movement: StockMovement }> {
    return request<{ success: boolean; product: Product; movement: StockMovement }>('/inventory/adjust', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  // Sales & POS Checkout
  async getSales(): Promise<Sale[]> {
    const res = await request<{ success: boolean; sales: Sale[] }>('/sales');
    return res.sales || [];
  },

  async updateOrderStatus(id: string, status: string): Promise<Sale> {
    const res = await request<{ success: boolean; sale: Sale }>(`/sales/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return res.sale;
  },

  async checkoutPOS(params: {
    cartItems: CartItem[];
    customerName: string;
    customerPhone?: string;
    customerId?: string;
    paidAmount: number;
    paymentMethod: PaymentMethod;
    notes?: string;
    orderDiscount?: number;
    vatRate?: number;
  }): Promise<Sale> {
    const res = await request<{ success: boolean; sale: Sale }>('/sales/checkout', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    return res.sale;
  },

  // Purchases
  async getPurchases(): Promise<Purchase[]> {
    const res = await request<{ success: boolean; purchases: Purchase[] }>('/purchases');
    return res.purchases || [];
  },

  async createPurchase(data: {
    supplierId: string;
    items: { productId: string; quantity: number; unitPurchasePrice: number }[];
    paidAmount: number;
    paymentMethod: PaymentMethod;
    notes?: string;
    status?: 'ORDERED' | 'RECEIVED';
  }): Promise<Purchase> {
    const res = await request<{ success: boolean; purchase: Purchase }>('/purchases', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.purchase;
  },

  async receivePurchaseOrder(id: string): Promise<Purchase> {
    const res = await request<{ success: boolean; purchase: Purchase; message: string }>(`/purchases/${id}/receive`, {
      method: 'PUT',
    });
    return res.purchase;
  },

  async updatePurchaseStatus(id: string, status: string, notes?: string): Promise<Purchase> {
    const res = await request<{ success: boolean; purchase: Purchase; message: string }>(`/purchases/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, notes }),
    });
    return res.purchase;
  },

  async sendPurchaseOrderEmail(id: string): Promise<{ success: boolean; message: string; configured?: boolean }> {
    return request<{ success: boolean; message: string; configured?: boolean }>(`/purchases/${id}/send-email`, {
      method: 'POST',
    });
  },

  // Suppliers
  async getSuppliers(): Promise<Supplier[]> {
    const res = await request<{ success: boolean; suppliers: Supplier[] }>('/suppliers');
    return res.suppliers || [];
  },

  async saveSupplier(data: Partial<Supplier>): Promise<Supplier> {
    const res = await request<{ success: boolean; supplier: Supplier }>('/suppliers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.supplier;
  },

  async recordSupplierPayment(
    supplierId: string, 
    amount: number, 
    method: PaymentMethod, 
    note?: string
  ): Promise<Supplier> {
    const res = await request<{ success: boolean; supplier: Supplier }>(`/suppliers/${supplierId}/payment`, {
      method: 'POST',
      body: JSON.stringify({ amount, method, note }),
    });
    return res.supplier;
  },

  // Customers
  async getCustomers(): Promise<Customer[]> {
    const res = await request<{ success: boolean; customers: Customer[] }>('/customers');
    return res.customers || [];
  },

  async saveCustomer(data: Partial<Customer>): Promise<Customer> {
    const res = await request<{ success: boolean; customer: Customer }>('/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.customer;
  },

  async recordCustomerDuePayment(
    customerId: string, 
    amount: number, 
    method: PaymentMethod
  ): Promise<Customer> {
    const res = await request<{ success: boolean; customer: Customer }>(`/customers/${customerId}/payment`, {
      method: 'POST',
      body: JSON.stringify({ amount, method }),
    });
    return res.customer;
  },

  async sendCustomerDueReminder(customerId: string): Promise<{ success: boolean; message: string; configured?: boolean }> {
    return request<{ success: boolean; message: string; configured?: boolean }>(`/customers/${customerId}/send-due-reminder`, {
      method: 'POST',
    });
  },

  // Expenses
  async getExpenses(): Promise<Expense[]> {
    const res = await request<{ success: boolean; expenses: Expense[] }>('/expenses');
    return res.expenses || [];
  },

  async saveExpense(data: {
    title: string;
    category: Expense['category'];
    amount: number;
    paymentMethod: PaymentMethod;
    notes?: string;
    createdAt?: string;
  }): Promise<Expense> {
    const res = await request<{ success: boolean; expense: Expense }>('/expenses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.expense;
  },

  // Reports & Dashboard KPIs
  async getDashboardMetrics() {
    const res = await request<{
      success: boolean;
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
    }>('/reports/dashboard');
    return res.metrics;
  },

  // Settings
  async getSettings(): Promise<ShopSettings> {
    const res = await request<{ success: boolean; settings: ShopSettings }>('/settings');
    return res.settings;
  },

  async updateSettings(settings: Partial<ShopSettings>): Promise<ShopSettings> {
    const res = await request<{ success: boolean; settings: ShopSettings }>('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
    return res.settings;
  },
};

