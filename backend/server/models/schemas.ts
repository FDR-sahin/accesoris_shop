/**
 * Backend Architecture & Mongoose Schema Contracts
 * Accessories Shop Management System (ERP)
 */

export interface MongooseSchemaDefinition {
  collectionName: string;
  description: string;
  fields: Record<string, { type: string; required?: boolean; unique?: boolean; default?: any; ref?: string; index?: boolean; enum?: string[] }>;
  indexes: { fields: Record<string, 1 | -1>; options?: Record<string, any> }[];
}

export const MONGOOSE_SCHEMAS: Record<string, MongooseSchemaDefinition> = {
  products: {
    collectionName: 'products',
    description: 'Master accessories catalog with stock, barcode, and moving average cost price.',
    fields: {
      name: { type: 'String', required: true, index: true },
      sku: { type: 'String', required: true, unique: true, index: true },
      barcode: { type: 'String', required: true, unique: true, index: true },
      category: { type: 'String', required: true, index: true },
      brand: { type: 'String', required: true, index: true },
      costPrice: { type: 'Number', required: true, default: 0 },
      sellingPrice: { type: 'Number', required: true, default: 0 },
      currentStock: { type: 'Number', required: true, default: 0 },
      alertThreshold: { type: 'Number', default: 5 },
      material: { type: 'String' },
      warrantyPeriod: { type: 'String' },
      image: { type: 'String' },
      isActive: { type: 'Boolean', default: true },
    },
    indexes: [
      { fields: { sku: 1 }, options: { unique: true } },
      { fields: { barcode: 1 }, options: { unique: true } },
      { fields: { category: 1, isActive: 1 } },
    ],
  },
  sales: {
    collectionName: 'sales',
    description: 'Historical POS invoices with immutable item snapshots and payment ledger.',
    fields: {
      invoiceNumber: { type: 'String', required: true, unique: true, index: true },
      cashierId: { type: 'ObjectId', ref: 'users', required: true },
      cashierName: { type: 'String', required: true },
      customerId: { type: 'ObjectId', ref: 'customers' },
      customerName: { type: 'String', default: 'Walk-in Customer' },
      customerPhone: { type: 'String' },
      items: { type: 'Array', required: true }, // Snapshots of { productId, sku, name, unitCostPrice, unitSellingPrice, qty, total }
      subtotal: { type: 'Number', required: true },
      discountTotal: { type: 'Number', default: 0 },
      vatRate: { type: 'Number', default: 5 },
      vatAmount: { type: 'Number', default: 0 },
      grandTotal: { type: 'Number', required: true },
      paidAmount: { type: 'Number', required: true },
      dueAmount: { type: 'Number', default: 0 },
      paymentMethod: { type: 'String', required: true, enum: ['CASH', 'CARD', 'BKASH', 'NAGAD', 'BANK_TRANSFER', 'CREDIT_DUE'] },
      notes: { type: 'String' },
    },
    indexes: [
      { fields: { invoiceNumber: 1 }, options: { unique: true } },
      { fields: { customerId: 1, createdAt: -1 } },
      { fields: { createdAt: -1 } },
    ],
  },
  stockMovements: {
    collectionName: 'stock_movements',
    description: 'Immutable double-entry stock audit ledger for all inward, outward, and damaged units.',
    fields: {
      productId: { type: 'ObjectId', ref: 'products', required: true, index: true },
      productName: { type: 'String', required: true },
      sku: { type: 'String', required: true },
      type: { type: 'String', required: true, enum: ['PURCHASE_RECEIVE', 'POS_SALE', 'CUSTOMER_RETURN', 'SUPPLIER_RETURN', 'DAMAGE_LOSS', 'MANUAL_ADJUSTMENT'] },
      quantityDelta: { type: 'Number', required: true },
      balanceAfter: { type: 'Number', required: true },
      referenceId: { type: 'String', required: true, index: true },
      unitCost: { type: 'Number' },
      reason: { type: 'String' },
      performedBy: { type: 'String', required: true },
    },
    indexes: [
      { fields: { productId: 1, createdAt: -1 } },
      { fields: { referenceId: 1 } },
      { fields: { type: 1, createdAt: -1 } },
    ],
  },
  purchases: {
    collectionName: 'purchases',
    description: 'Supplier shipment invoices with moving average costing audit and payable tracking.',
    fields: {
      poNumber: { type: 'String', required: true, unique: true, index: true },
      supplierId: { type: 'ObjectId', ref: 'suppliers', required: true },
      supplierName: { type: 'String', required: true },
      items: { type: 'Array', required: true },
      totalAmount: { type: 'Number', required: true },
      paidAmount: { type: 'Number', default: 0 },
      dueAmount: { type: 'Number', default: 0 },
      paymentMethod: { type: 'String', default: 'BANK_TRANSFER' },
      receivedBy: { type: 'String', required: true },
      status: { type: 'String', default: 'RECEIVED' },
    },
    indexes: [
      { fields: { poNumber: 1 }, options: { unique: true } },
      { fields: { supplierId: 1, createdAt: -1 } },
    ],
  },
  suppliers: {
    collectionName: 'suppliers',
    description: 'Vendor directory and accounts payable tracking.',
    fields: {
      companyName: { type: 'String', required: true },
      name: { type: 'String' },
      phone: { type: 'String', required: true },
      email: { type: 'String' },
      address: { type: 'String' },
      totalPurchased: { type: 'Number', default: 0 },
      totalPaid: { type: 'Number', default: 0 },
      currentDue: { type: 'Number', default: 0 },
    },
    indexes: [{ fields: { phone: 1 } }],
  },
  customers: {
    collectionName: 'customers',
    description: 'Customer profiles, lifetime shopping analytics, and trade credit dues.',
    fields: {
      name: { type: 'String', required: true },
      phone: { type: 'String', required: true, unique: true, index: true },
      email: { type: 'String' },
      address: { type: 'String' },
      totalSpent: { type: 'Number', default: 0 },
      currentDue: { type: 'Number', default: 0 },
      totalOrders: { type: 'Number', default: 0 },
      lastPurchaseDate: { type: 'Date' },
    },
    indexes: [{ fields: { phone: 1 }, options: { unique: true } }],
  },
  expenses: {
    collectionName: 'expenses',
    description: 'Shop operating overheads (rent, electricity, refreshments, packaging).',
    fields: {
      voucherNumber: { type: 'String', required: true, unique: true },
      category: { type: 'String', required: true },
      title: { type: 'String', required: true },
      amount: { type: 'Number', required: true },
      paymentMethod: { type: 'String', required: true },
      recordedBy: { type: 'String', required: true },
      notes: { type: 'String' },
    },
    indexes: [{ fields: { createdAt: -1 } }, { fields: { category: 1 } }],
  },
};
