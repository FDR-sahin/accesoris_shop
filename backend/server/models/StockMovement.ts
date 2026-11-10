import mongoose, { Document, Schema } from 'mongoose';

export interface IStockMovement extends Document {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: string;
  quantityDelta: number;
  balanceAfter: number;
  referenceId: string;
  unitCost?: number;
  reason?: string;
  performedBy: string;
  createdAt: string;
}

const StockMovementSchema = new Schema(
  {
    productId: { type: String, required: true, index: true },
    productName: { type: String, required: true },
    sku: { type: String, required: true },
    type: { 
      type: String, 
      required: true,
      enum: ['PURCHASE_RECEIVE', 'POS_SALE', 'CUSTOMER_RETURN', 'SUPPLIER_RETURN', 'DAMAGE_LOSS', 'MANUAL_ADJUSTMENT'] 
    },
    quantityDelta: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    referenceId: { type: String, required: true },
    unitCost: { type: Number },
    reason: { type: String, default: '' },
    performedBy: { type: String, required: true },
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

export const StockMovement = mongoose.model<IStockMovement>('StockMovement', StockMovementSchema);

