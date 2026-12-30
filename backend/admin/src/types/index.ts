export type Role = 'super_admin' | 'manager' | 'cashier' | 'storekeeper';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  phone?: string;
}

export type Permission = 
  | 'pos:checkout'
  | 'products:view'
  | 'products:manage'
  | 'purchases:view'
  | 'purchases:create'
  | 'inventory:adjust'
  | 'suppliers:manage'
  | 'customers:manage'
  | 'expenses:manage'
  | 'reports:view_financials'
  | 'users:manage'
  | 'settings:manage';

export interface RolePermissions {
  role: Role;
  label: string;
  description: string;
  permissions: Permission[];
}

export type AccessoryCategory = 
  | 'Soap & Body Care'
  | 'Facewash & Skincare'
  | 'Cosmetics & Beauty'
  | 'Perfumes & Deodorants'
  | 'Grocery & Daily Needs'
  | 'Bags & Backpacks'
  | 'Wallets & Cardholders'
  | 'Belts'
  | 'Watches'
  | 'Sunglasses'
  | 'Jewelry & Cufflinks'
  | 'Tech & Mobile Accessories'
  | 'Other Accessories';

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: AccessoryCategory;
  brand: string;
  description?: string;
  costPrice: number;       // Weighted moving average cost
  sellingPrice: number;    // Regular retail selling price
  currentStock: number;    // Real-time on-hand quantity
  alertThreshold: number;  // Low stock warning limit
  material?: string;
  warrantyPeriod?: string; // e.g., '1 Year Warranty' or 'None'
  image: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  discount: number; // Flat discount per unit
  total: number;
}

export type PaymentMethod = 'CASH' | 'CARD' | 'BKASH' | 'NAGAD' | 'BANK_TRANSFER' | 'CREDIT_DUE';

export interface SaleItemSnapshot {
  productId: string;
  sku: string;
  barcode: string;
  productName: string;
  category: string;
  quantity: number;
  unitCostPrice: number;     // Historical cost at time of sale (for accurate COGS)
  unitSellingPrice: number;  // Price charged to customer
  unitDiscount: number;
  totalPrice: number;
  totalCost: number;         // quantity * unitCostPrice
}

export interface Sale {
  id: string;
  _id?: string;
  invoiceNumber: string;
  cashierId: string;
  cashierName: string;
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  orderStatus?: string;
  isOnlineOrder?: boolean;
  items: SaleItemSnapshot[];
  subtotal: number;
  discountTotal: number;
  vatRate: number;      // e.g. 5%
  vatAmount: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;    // grandTotal - paidAmount
  paymentMethod: PaymentMethod | string;
  notes?: string;
  createdAt: string;
}

export type StockMovementType = 
  | 'PURCHASE_RECEIVE'
  | 'POS_SALE'
  | 'CUSTOMER_RETURN'
  | 'SUPPLIER_RETURN'
  | 'DAMAGE_LOSS'
  | 'MANUAL_ADJUSTMENT';

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: StockMovementType;
  quantityDelta: number;     // + for increase, - for decrease
  balanceAfter: number;
  referenceId: string;       // Invoice # or PO #
  unitCost?: number;
  reason?: string;
  performedBy: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  companyName: string;
  phone: string;
  email?: string;
  address?: string;
  totalPurchased: number;
  totalPaid: number;
  currentDue: number;        // totalPurchased - totalPaid
  createdAt: string;
}

export interface PurchaseItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPurchasePrice: number;
  total: number;
}

export interface Purchase {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  items: PurchaseItem[];
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  paymentMethod: PaymentMethod;
  receivedBy: string;
  status: 'RECEIVED' | 'ORDERED' | 'CONFIRMED' | 'PENDING' | 'CANCELLED';
  notes?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  totalSpent: number;
  currentDue: number;
  totalOrders: number;
  lastPurchaseDate?: string;
  createdAt: string;
}

export interface PaymentTransaction {
  id: string;
  type: 'CUSTOMER_DUE_COLLECTION' | 'SUPPLIER_PAYMENT';
  partyId: string;           // Customer ID or Supplier ID
  partyName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  referenceNote?: string;
  collectedBy: string;
  createdAt: string;
}

export type ExpenseCategory = 
  | 'Shop Rent'
  | 'Electricity & Utilities'
  | 'Staff Salaries'
  | 'Staff Refreshment & Snacks'
  | 'Packaging & Bags'
  | 'Marketing & Promotion'
  | 'Maintenance & Repairs'
  | 'Miscellaneous';

export interface Expense {
  id: string;
  voucherNumber: string;
  category: ExpenseCategory;
  title: string;
  amount: number;
  paymentMethod: PaymentMethod;
  recordedBy: string;
  notes?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  module: string;
  details: string;
  performedBy: string;
  role: Role;
  createdAt: string;
}

export interface ShopSettings {
  shopName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  currency: string;          // '৳' | '$'
  vatPercentage: number;     // e.g. 5
  lowStockThreshold: number; // default 5
  receiptFooterNote: string;
  terms: string;
}
