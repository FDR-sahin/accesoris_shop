import mongoose, { Document, Schema } from 'mongoose';

export interface ISupplier extends Document {
  id: string;
  name: string;
  companyName: string;
  phone: string;
  email?: string;
  address?: string;
  totalPurchased: number;
  totalPaid: number;
  currentDue: number;
  createdAt: string;
}

const SupplierSchema = new Schema(
  {
    name: { type: String, required: true },
    companyName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    totalPurchased: { type: Number, default: 0 },
    totalPaid: { type: Number, default: 0 },
    currentDue: { type: Number, default: 0 },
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

export const Supplier = mongoose.model<ISupplier>('Supplier', SupplierSchema);

