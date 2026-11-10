import mongoose, { Document, Schema } from 'mongoose';

export interface IPurchaseItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPurchasePrice: number;
  total: number;
}

export interface IPurchase extends Document {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  items: IPurchaseItem[];
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  paymentMethod: string;
  receivedBy: string;
  status: 'RECEIVED' | 'PENDING' | 'CANCELLED';
  notes?: string;
  createdAt: string;
}

const PurchaseSchema = new Schema(
  {
    poNumber: { type: String, required: true, unique: true, index: true },
    supplierId: { type: String, required: true },
    supplierName: { type: String, required: true },
    items: [
      {
        productId: { type: String, required: true },
        productName: { type: String, required: true },
        sku: { type: String, required: true },
        quantity: { type: Number, required: true },
        unitPurchasePrice: { type: Number, required: true },
        total: { type: Number, required: true },
      },
    ],
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    dueAmount: { type: Number, default: 0 },
    paymentMethod: { type: String, default: 'BANK_TRANSFER' },
    receivedBy: { type: String, required: true },
    status: { type: String, default: 'RECEIVED' },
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

export const Purchase = mongoose.model<IPurchase>('Purchase', PurchaseSchema);

