export type AccessoryCategory = 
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
  _id?: string;
  sku: string;
  barcode: string;
  name: string;
  category: AccessoryCategory;
  brand: string;
  description?: string;
  costPrice: number;
  sellingPrice: number;
  originalPrice?: number;
  currentStock: number;
  alertThreshold: number;
  material?: string;
  warrantyPeriod?: string;
  dimensions?: string;
  image: string;
  galleryImages?: string[];
  rating?: number;
  reviewsCount?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ShopSettings {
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

export type PageView = 
  | 'home' 
  | 'shop' 
  | 'premium' 
  | 'about' 
  | 'contact' 
  | 'product-detail' 
  | 'track-order' 
  | 'wishlist' 
  | 'profile';

export interface Review {
  id: string;
  name: string;
  avatar?: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
  productName: string;
}

export interface CustomerAccount {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  totalOrders: number;
  totalSpent: number;
}

export interface CustomerOrder {
  id: string;
  _id?: string;
  invoiceNumber: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    unitSellingPrice: number;
    totalPrice: number;
  }[];
  grandTotal: number;
  orderStatus: string;
  paymentMethod: string;
  customerAddress?: string;
  createdAt: string;
}
