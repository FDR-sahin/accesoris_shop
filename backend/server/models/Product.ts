import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  brand: string;
  description?: string;
  costPrice: number;
  sellingPrice: number;
  currentStock: number;
  alertThreshold: number;
  material?: string;
  warrantyPeriod?: string;
  image: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const ProductSchema = new Schema(
  {
    sku: { type: String, required: true, unique: true, index: true },
    barcode: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, index: true },
    category: { type: String, required: true, index: true },
    brand: { type: String, required: true, default: 'In-House Brand' },
    description: { type: String, default: '' },
    costPrice: { type: Number, required: true, default: 0 },
    sellingPrice: { type: Number, required: true, default: 0 },
    currentStock: { type: Number, required: true, default: 0 },
    alertThreshold: { type: Number, default: 5 },
    material: { type: String, default: '' },
    warrantyPeriod: { type: String, default: 'None' },
    image: { type: String, required: true },
    isActive: { type: 'Boolean', default: true },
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

export const Product = mongoose.model<IProduct>('Product', ProductSchema);

