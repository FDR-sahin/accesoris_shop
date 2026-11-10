import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface ICustomer extends Document {
  id: string;
  name: string;
  phone: string;
  email?: string;
  password?: string;
  address?: string;
  totalSpent: number;
  currentDue: number;
  totalOrders: number;
  lastPurchaseDate?: string;
  createdAt: string;
  comparePassword(candidate: string): Promise<boolean>;
}

const CustomerSchema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true, index: true },
    email: { type: String, default: '' },
    password: { type: String, default: '' },
    address: { type: String, default: '' },
    totalSpent: { type: Number, default: 0 },
    currentDue: { type: Number, default: 0 },
    totalOrders: { type: Number, default: 0 },
    lastPurchaseDate: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        delete ret.password;
        delete ret.__v;
        return ret;
      }
    }
  }
);

CustomerSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

CustomerSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

export const Customer = mongoose.model<ICustomer>('Customer', CustomerSchema);
