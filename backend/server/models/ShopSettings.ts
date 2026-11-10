import mongoose, { Document, Schema } from 'mongoose';

export interface IShopSettings extends Document {
  shopName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  currency: string;
  vatPercentage: number;
  lowStockThreshold: number;
  receiptFooterNote: string;
  terms: string;
}

const ShopSettingsSchema = new Schema(
  {
    shopName: { type: String, default: 'AURA Luxe Accessories & Co.' },
    tagline: { type: String, default: 'Premium Leather, Timepieces, Sunglasses & Lifestyle Essentials' },
    phone: { type: String, default: '+880 1711-234567' },
    email: { type: String, default: 'contact@auraluxe-shop.com' },
    address: { type: String, default: 'Shop #402, Level 4, Jamuna Future Park, Kuril, Dhaka-1229' },
    currency: { type: String, default: '৳' },
    vatPercentage: { type: Number, default: 5 },
    lowStockThreshold: { type: Number, default: 5 },
    receiptFooterNote: { type: String, default: 'Thank you for shopping with AURA Luxe! Goods can be exchanged within 7 days with valid receipt.' },
    terms: { type: String, default: 'Exchange available within 7 days. No cash refund. Defective electronics/watches subject to brand warranty policy.' },
  },
  { 
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

export const ShopSettings = mongoose.model<IShopSettings>('ShopSettings', ShopSettingsSchema);

