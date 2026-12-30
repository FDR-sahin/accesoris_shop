import mongoose, { Document, Schema } from 'mongoose';

export interface IExpense extends Document {
  id: string;
  voucherNumber: string;
  category: string;
  title: string;
  amount: number;
  paymentMethod: string;
  recordedBy: string;
  notes?: string;
  createdAt: Date | string;
}

const ExpenseSchema = new Schema(
  {
    voucherNumber: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, required: true },
    recordedBy: { type: String, required: true },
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

export const Expense = mongoose.model<IExpense>('Expense', ExpenseSchema);

