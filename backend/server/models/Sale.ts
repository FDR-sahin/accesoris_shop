import mongoose, { Document, Schema } from 'mongoose';

export interface ISaleItemSnapshot {
  productId: string;
  sku: string;
  barcode: string;
  productName: string;
  category: string;
  quantity: number;
  unitCostPrice: number;
  unitSellingPrice: number;
  unitDiscount: number;
  totalPrice: number;
  totalCost: number;
}

export interface ISale extends Document {
  id: string;
  invoiceNumber: string;
  cashierId: string;
  cashierName: string;
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  orderStatus?: string;
  isOnlineOrder?: boolean;
  items: ISaleItemSnapshot[];
  subtotal: number;
  discountTotal: number;
  vatRate: number;
  vatAmount: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
  paymentMethod: string;
  notes?: string;
  createdAt: string;
}

const SaleSchema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    cashierId: { type: String, required: true },
    cashierName: { type: String, required: true },
    customerId: { type: String },
    customerName: { type: String, default: 'Walk-in Customer' },
    customerPhone: { type: String },
    customerAddress: { type: String, default: '' },
    orderStatus: { type: String, default: 'DELIVERED' },
    isOnlineOrder: { type: Boolean, default: false },
    items: [
      {
        productId: { type: String, required: true },
        sku: { type: String, required: true },
        barcode: { type: String, required: true },
        productName: { type: String, required: true },
        category: { type: String, required: true },
        quantity: { type: Number, required: true },
        unitCostPrice: { type: Number, required: true },
        unitSellingPrice: { type: Number, required: true },
        unitDiscount: { type: Number, default: 0 },
        totalPrice: { type: Number, required: true },
        totalCost: { type: Number, required: true },
      },
    ],
    subtotal: { type: Number, required: true },
    discountTotal: { type: Number, default: 0 },
    vatRate: { type: Number, default: 5 },
    vatAmount: { type: Number, default: 0 },
    grandTotal: { type: Number, required: true },
    paidAmount: { type: Number, required: true },
    dueAmount: { type: Number, default: 0 },
    paymentMethod: { type: String, required: true, default: 'CASH' },
    notes: { type: String, default: '' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      }
    }
  }
);

export const Sale = mongoose.model<ISale>('Sale', SaleSchema);

