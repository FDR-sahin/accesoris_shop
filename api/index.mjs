// backend/server/index.ts
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import os from "os";
import https from "https";
import { fileURLToPath } from "url";

// backend/server/config/db.ts
import mongoose from "mongoose";
import dns from "dns";
if (process.platform === "win32") {
  try {
    dns.setServers(["8.8.8.8", "8.8.4.4"]);
    if (dns.setDefaultResultOrder) {
      dns.setDefaultResultOrder("ipv4first");
    }
  } catch {
  }
}
var globalForMongoose = globalThis;
var cached = globalForMongoose.__auraMongoose || {
  conn: null,
  promise: null
};
globalForMongoose.__auraMongoose = cached;
async function connectDB(mongoUri) {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }
  const uri = mongoUri || process.env.MONGO_URI || "mongodb+srv://sahindev1067_db_user:0p9JstLEZhuO35jB@cluster0.fhwyslr.mongodb.net/accessories";
  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2e4
    }).then((conn) => {
      console.log(`[MongoDB] Connected successfully: ${conn.connection.host}`);
      cached.conn = conn;
      return conn;
    }).catch((err) => {
      cached.promise = null;
      console.error(`[MongoDB] Connection error: ${err.message}`);
      throw err;
    });
  }
  return cached.promise;
}

// backend/server/models/User.ts
import mongoose2, { Schema } from "mongoose";
import bcrypt from "bcryptjs";
var UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["super_admin", "manager", "cashier", "storekeeper"],
      default: "cashier"
    },
    avatar: { type: String },
    phone: { type: String }
  },
  { timestamps: true }
);
UserSchema.pre("save", async function() {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
UserSchema.methods.comparePassword = async function(candidate) {
  return bcrypt.compare(candidate, this.password);
};
var User = mongoose2.model("User", UserSchema);

// backend/server/models/Product.ts
import mongoose3, { Schema as Schema2 } from "mongoose";
var ProductSchema = new Schema2(
  {
    sku: { type: String, required: true, unique: true, index: true },
    barcode: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, index: true },
    category: { type: String, required: true, index: true },
    brand: { type: String, required: true, default: "In-House Brand" },
    description: { type: String, default: "" },
    costPrice: { type: Number, required: true, default: 0 },
    sellingPrice: { type: Number, required: true, default: 0 },
    currentStock: { type: Number, required: true, default: 0 },
    alertThreshold: { type: Number, default: 5 },
    material: { type: String, default: "" },
    warrantyPeriod: { type: String, default: "None" },
    image: { type: String, required: true },
    isActive: { type: "Boolean", default: true }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      }
    }
  }
);
var Product = mongoose3.model("Product", ProductSchema);

// backend/server/models/Customer.ts
import mongoose4, { Schema as Schema3 } from "mongoose";
import bcrypt2 from "bcryptjs";
var CustomerSchema = new Schema3(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true, index: true },
    email: { type: String, default: "" },
    password: { type: String, default: "" },
    address: { type: String, default: "" },
    totalSpent: { type: Number, default: 0 },
    currentDue: { type: Number, default: 0 },
    totalOrders: { type: Number, default: 0 },
    lastPurchaseDate: { type: String }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret.password;
        delete ret.__v;
        return ret;
      }
    }
  }
);
CustomerSchema.pre("save", async function() {
  if (!this.isModified("password") || !this.password) return;
  const salt = await bcrypt2.genSalt(10);
  this.password = await bcrypt2.hash(this.password, salt);
});
CustomerSchema.methods.comparePassword = async function(candidate) {
  if (!this.password) return false;
  return bcrypt2.compare(candidate, this.password);
};
var Customer = mongoose4.model("Customer", CustomerSchema);

// backend/server/models/Supplier.ts
import mongoose5, { Schema as Schema4 } from "mongoose";
var SupplierSchema = new Schema4(
  {
    name: { type: String, required: true },
    companyName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    totalPurchased: { type: Number, default: 0 },
    totalPaid: { type: Number, default: 0 },
    currentDue: { type: Number, default: 0 }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      }
    }
  }
);
var Supplier = mongoose5.model("Supplier", SupplierSchema);

// backend/server/models/Expense.ts
import mongoose6, { Schema as Schema5 } from "mongoose";
var ExpenseSchema = new Schema5(
  {
    voucherNumber: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, required: true },
    recordedBy: { type: String, required: true },
    notes: { type: String, default: "" }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      }
    }
  }
);
var Expense = mongoose6.model("Expense", ExpenseSchema);

// backend/server/models/ShopSettings.ts
import mongoose7, { Schema as Schema6 } from "mongoose";
var ShopSettingsSchema = new Schema6(
  {
    shopName: { type: String, default: "AURA Luxe Accessories & Co." },
    tagline: { type: String, default: "Premium Leather, Timepieces, Sunglasses & Lifestyle Essentials" },
    phone: { type: String, default: "+880 1711-234567" },
    email: { type: String, default: "contact@auraluxe-shop.com" },
    address: { type: String, default: "Shop #402, Level 4, Jamuna Future Park, Kuril, Dhaka-1229" },
    currency: { type: String, default: "\u09F3" },
    vatPercentage: { type: Number, default: 5 },
    lowStockThreshold: { type: Number, default: 5 },
    receiptFooterNote: { type: String, default: "Thank you for shopping with AURA Luxe! Goods can be exchanged within 7 days with valid receipt." },
    terms: { type: String, default: "Exchange available within 7 days. No cash refund. Defective electronics/watches subject to brand warranty policy." }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);
var ShopSettings = mongoose7.model("ShopSettings", ShopSettingsSchema);

// backend/server/data/seedData.ts
var INITIAL_SETTINGS = {
  shopName: "AURA Luxe Accessories & Co.",
  tagline: "Premium Leather, Timepieces, Sunglasses & Lifestyle Essentials",
  phone: "+880 1711-234567",
  email: "contact@auraluxe-shop.com",
  address: "Shop #402, Level 4, Jamuna Future Park, Kuril, Dhaka-1229",
  currency: "\u09F3",
  vatPercentage: 5,
  lowStockThreshold: 5,
  receiptFooterNote: "Thank you for shopping with AURA Luxe! Goods can be exchanged within 7 days with valid receipt.",
  terms: "Exchange available within 7 days. No cash refund. Defective electronics/watches subject to brand warranty policy."
};
var INITIAL_PRODUCTS = [
  {
    id: "prod-01",
    sku: "BAG-LBR-01",
    barcode: "890123450001",
    name: "Vintage Genuine Leather Briefcase",
    category: "Bags & Backpacks",
    brand: "Artisan Craft",
    description: 'Full-grain vegetable tanned leather messenger briefcase with padded 15.6" laptop compartment and brass hardware.',
    costPrice: 2800,
    sellingPrice: 4600,
    currentStock: 14,
    alertThreshold: 4,
    material: "Full-Grain Cowhide Leather",
    warrantyPeriod: "1 Year Brand Warranty",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80",
    isActive: true,
    createdAt: "2026-09-01T10:00:00Z",
    updatedAt: "2026-10-15T12:00:00Z"
  },
  {
    id: "prod-02",
    sku: "WLT-ITA-02",
    barcode: "890123450002",
    name: "Italian Slim Bifold Leather Wallet",
    category: "Wallets & Cardholders",
    brand: "AURA Atelier",
    description: "Ultra-thin handcrafted Italian Nappa leather bifold with 8 card slots and currency compartment.",
    costPrice: 650,
    sellingPrice: 1250,
    currentStock: 28,
    alertThreshold: 6,
    material: "Italian Nappa Leather",
    warrantyPeriod: "6 Months Stitching Warranty",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80",
    isActive: true,
    createdAt: "2026-09-05T10:00:00Z",
    updatedAt: "2026-10-20T14:30:00Z"
  },
  {
    id: "prod-03",
    sku: "BLT-REV-03",
    barcode: "890123450003",
    name: "Reversible Dual-Tone Formal Leather Belt",
    category: "Belts",
    brand: "Artisan Craft",
    description: "Solid brass twisting buckle mechanism with Black on one side and Deep Cognac Brown on reverse.",
    costPrice: 550,
    sellingPrice: 1100,
    currentStock: 22,
    alertThreshold: 5,
    material: "Top-Grain Buffalo Leather",
    warrantyPeriod: "1 Year Warranty",
    image: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=600&auto=format&fit=crop&q=80",
    isActive: true,
    createdAt: "2026-09-10T11:00:00Z",
    updatedAt: "2026-10-18T16:00:00Z"
  },
  {
    id: "prod-04",
    sku: "WCH-CHR-04",
    barcode: "890123450004",
    name: "Sapphire Automatic Chronograph Watch",
    category: "Watches",
    brand: "Chronos Heritage",
    description: "Exquisite automatic movement with sapphire crystal glass, 5 ATM water resistance, and leather deployment strap.",
    costPrice: 3800,
    sellingPrice: 6900,
    currentStock: 8,
    alertThreshold: 3,
    material: "316L Stainless Steel & Sapphire",
    warrantyPeriod: "2 Years Mechanism Warranty",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
    isActive: true,
    createdAt: "2026-09-12T14:00:00Z",
    updatedAt: "2026-10-22T09:15:00Z"
  },
  {
    id: "prod-05",
    sku: "SGL-POL-05",
    barcode: "890123450005",
    name: "Aviator Polarized UV400 Sunglasses",
    category: "Sunglasses",
    brand: "Solaris Optics",
    description: "Ultralight titanium frame with polarized gradient grey lenses providing 100% UV400 ray protection.",
    costPrice: 750,
    sellingPrice: 1650,
    currentStock: 18,
    alertThreshold: 5,
    material: "Titanium & Polycarbonate",
    warrantyPeriod: "6 Months Lens Warranty",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80",
    isActive: true,
    createdAt: "2026-09-15T15:00:00Z",
    updatedAt: "2026-10-21T10:00:00Z"
  },
  {
    id: "prod-06",
    sku: "JWL-CUF-06",
    barcode: "890123450006",
    name: "Minimalist Onyx Inlaid Silver Cufflinks",
    category: "Jewelry & Cufflinks",
    brand: "AURA Atelier",
    description: "Polished sterling silver tone base with natural black onyx stone inlay for formal banquets and black-tie suits.",
    costPrice: 420,
    sellingPrice: 950,
    currentStock: 16,
    alertThreshold: 4,
    material: "Rhodium Plated Brass & Onyx",
    warrantyPeriod: "None",
    image: "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=600&auto=format&fit=crop&q=80",
    isActive: true,
    createdAt: "2026-09-18T12:00:00Z",
    updatedAt: "2026-10-19T11:00:00Z"
  },
  {
    id: "prod-07",
    sku: "TCH-MAG-07",
    barcode: "890123450007",
    name: "MagSafe Leather Case for iPhone 15/16 Pro",
    category: "Tech & Mobile Accessories",
    brand: "GigaShield",
    description: "Premium European leather case with built-in neodymium magnetic ring for ultra-fast wireless charging.",
    costPrice: 420,
    sellingPrice: 990,
    currentStock: 32,
    alertThreshold: 8,
    material: "Genuine Leather & TPU Bumper",
    warrantyPeriod: "6 Months Warranty",
    image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80",
    isActive: true,
    createdAt: "2026-09-22T10:00:00Z",
    updatedAt: "2026-10-23T15:00:00Z"
  },
  {
    id: "prod-08",
    sku: "JWL-RNG-08",
    barcode: "890123450008",
    name: "Matte Brushed Black Titanium Band Ring",
    category: "Jewelry & Cufflinks",
    brand: "Vanguard Man",
    description: "Scratch-resistant comfort-fit titanium ring with bevelled edges. Hypoallergenic and lightweight.",
    costPrice: 320,
    sellingPrice: 780,
    currentStock: 3,
    // LOW STOCK ALERT
    alertThreshold: 5,
    material: "Pure Grade-2 Titanium",
    warrantyPeriod: "Lifetime Material Guarantee",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80",
    isActive: true,
    createdAt: "2026-09-25T11:00:00Z",
    updatedAt: "2026-10-24T09:00:00Z"
  },
  {
    id: "prod-09",
    sku: "WLT-CRB-09",
    barcode: "890123450009",
    name: "Carbon Fiber RFID Blocking Cardholder",
    category: "Wallets & Cardholders",
    brand: "GigaShield",
    description: "Quick-access pop-up card ejector with aircraft aluminum chassis and 3K carbon fiber skin.",
    costPrice: 390,
    sellingPrice: 890,
    currentStock: 2,
    // LOW STOCK ALERT
    alertThreshold: 6,
    material: "Real Carbon Fiber & Anodized Aluminum",
    warrantyPeriod: "1 Year Mechanism Warranty",
    image: "https://images.unsplash.com/photo-1559563458-527698bf5295?w=600&auto=format&fit=crop&q=80",
    isActive: true,
    createdAt: "2026-09-28T14:00:00Z",
    updatedAt: "2026-10-23T17:00:00Z"
  },
  {
    id: "prod-10",
    sku: "BAG-DUF-10",
    barcode: "890123450010",
    name: "Waterproof Weekender Travel Duffel Bag",
    category: "Bags & Backpacks",
    brand: "Vanguard Man",
    description: "High-density waxed canvas with leather trim, separate ventilated shoe compartment, and YKK zipper closures.",
    costPrice: 1950,
    sellingPrice: 3450,
    currentStock: 11,
    alertThreshold: 4,
    material: "Waxed Canvas & Vegetable Leather",
    warrantyPeriod: "1 Year Warranty",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80",
    isActive: true,
    createdAt: "2026-10-01T10:00:00Z",
    updatedAt: "2026-10-20T16:00:00Z"
  },
  {
    id: "prod-11",
    sku: "SGL-VNT-11",
    barcode: "890123450011",
    name: "Vintage Round Tortoise Shell Sunglasses",
    category: "Sunglasses",
    brand: "Solaris Optics",
    description: "Retro 1960s aesthetic with handcrafted acetate frame and amber polarized lenses with anti-reflective coating.",
    costPrice: 820,
    sellingPrice: 1750,
    currentStock: 15,
    alertThreshold: 4,
    material: "Italian Mazzucchelli Acetate",
    warrantyPeriod: "6 Months Lens Warranty",
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80",
    isActive: true,
    createdAt: "2026-10-05T12:00:00Z",
    updatedAt: "2026-10-22T14:00:00Z"
  },
  {
    id: "prod-12",
    sku: "ACC-WTC-12",
    barcode: "890123450012",
    name: "Velvet Watch Travel Roll & Display Case",
    category: "Other Accessories",
    brand: "Chronos Heritage",
    description: "Cushioned cylindrical 3-watch roll case lined with plush microfiber velvet and sturdy snap buttons.",
    costPrice: 650,
    sellingPrice: 1400,
    currentStock: 8,
    alertThreshold: 3,
    material: "Saffiano PU Leather & Velvet",
    warrantyPeriod: "6 Months Warranty",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&auto=format&fit=crop&q=80",
    isActive: true,
    createdAt: "2026-10-08T15:00:00Z",
    updatedAt: "2026-10-21T18:00:00Z"
  }
];
var INITIAL_SUPPLIERS = [
  {
    id: "sup-01",
    name: "Haji Nurul Huda",
    companyName: "Apex Leathercraft & Tannery Ltd.",
    phone: "+880 1711-889900",
    email: "sales@apexleathercraft.bd",
    address: "Plot #12, Hazaribagh Tannery Estate, Hemayetpur, Savar",
    totalPurchased: 185e3,
    totalPaid: 155e3,
    currentDue: 3e4,
    createdAt: "2026-08-15T10:00:00Z"
  },
  {
    id: "sup-02",
    name: "Mahbubur Rahman",
    companyName: "Metro Optics & Sunglass Imports",
    phone: "+880 1912-445566",
    email: "metrooptics.dhaka@gmail.com",
    address: "Shop 84, Stadium Market, Baitul Mukarram, Dhaka",
    totalPurchased: 98e3,
    totalPaid: 86e3,
    currentDue: 12e3,
    createdAt: "2026-08-20T11:00:00Z"
  },
  {
    id: "sup-03",
    name: "Kamrul Ahsan",
    companyName: "Swiss Craft Horology & Timepieces",
    phone: "+880 1815-112233",
    email: "info@swisscrafthorology.com",
    address: "Level 2, Eastern Plaza, Hatirpool, Dhaka",
    totalPurchased: 245e3,
    totalPaid: 245e3,
    currentDue: 0,
    createdAt: "2026-08-25T14:00:00Z"
  },
  {
    id: "sup-04",
    name: "Shakil Anwar",
    companyName: "GigaShield Tech Accessories Ltd.",
    phone: "+880 1618-998877",
    email: "wholesale@gigashield.com.bd",
    address: "Multiplan Center, New Elephant Road, Dhaka",
    totalPurchased: 76e3,
    totalPaid: 65e3,
    currentDue: 11e3,
    createdAt: "2026-09-01T09:00:00Z"
  }
];
var INITIAL_CUSTOMERS = [
  {
    id: "cust-01",
    name: "Tanvir Ahmed",
    phone: "01712-334455",
    email: "tanvir.engr@gmail.com",
    address: "House 14, Road 7, Sector 3, Uttara, Dhaka",
    totalSpent: 18400,
    currentDue: 2500,
    // Due balance
    totalOrders: 4,
    lastPurchaseDate: "2026-10-22T16:30:00Z",
    createdAt: "2026-09-10T11:00:00Z"
  },
  {
    id: "cust-02",
    name: "Nadia Rahman",
    phone: "01819-776655",
    email: "nadia.designs@yahoo.com",
    address: "Block C, Bashundhara R/A, Dhaka",
    totalSpent: 12900,
    currentDue: 0,
    totalOrders: 3,
    lastPurchaseDate: "2026-10-23T14:15:00Z",
    createdAt: "2026-09-15T12:00:00Z"
  },
  {
    id: "cust-03",
    name: "Farhan Karim",
    phone: "01911-223344",
    email: "farhan.k@outlook.com",
    address: "Dhanmondi 27, Dhaka",
    totalSpent: 8700,
    currentDue: 1200,
    // Due balance
    totalOrders: 2,
    lastPurchaseDate: "2026-10-20T17:45:00Z",
    createdAt: "2026-09-20T10:00:00Z"
  },
  {
    id: "cust-04",
    name: "Saima Chowdhury",
    phone: "01678-554433",
    email: "saima.chowdhury@bdmail.com",
    address: "Gulshan 2, Dhaka",
    totalSpent: 21500,
    currentDue: 0,
    totalOrders: 5,
    lastPurchaseDate: "2026-10-24T09:30:00Z",
    createdAt: "2026-09-05T15:00:00Z"
  }
];
var INITIAL_EXPENSES = [
  {
    id: "exp-01",
    voucherNumber: "VCH-2026-001",
    category: "Shop Rent",
    title: "October 2026 Shop Rent (Jamuna Future Park)",
    amount: 35e3,
    paymentMethod: "BANK_TRANSFER",
    recordedBy: "Rafiqul Islam (Owner)",
    notes: "Paid via Eastern Bank Account to Mall Authority",
    createdAt: "2026-10-01T10:00:00Z"
  },
  {
    id: "exp-02",
    voucherNumber: "VCH-2026-002",
    category: "Electricity & Utilities",
    title: "September Electricity & AC Service Charge",
    amount: 8500,
    paymentMethod: "BKASH",
    recordedBy: "Tamim Hasan (Manager)",
    notes: "Paid via bKash Merchant payment",
    createdAt: "2026-10-05T11:30:00Z"
  },
  {
    id: "exp-03",
    voucherNumber: "VCH-2026-003",
    category: "Packaging & Bags",
    title: "500 Pcs Luxury Matte Laminated Shopping Bags",
    amount: 6e3,
    paymentMethod: "CASH",
    recordedBy: "Tamim Hasan (Manager)",
    notes: "Printed gold foil logo bags from Arambagh press",
    createdAt: "2026-10-12T14:00:00Z"
  },
  {
    id: "exp-04",
    voucherNumber: "VCH-2026-004",
    category: "Staff Refreshment & Snacks",
    title: "Staff Afternoon Tea, Snacks & Drinking Water",
    amount: 1450,
    paymentMethod: "CASH",
    recordedBy: "Sumaya Akter (Cashier)",
    notes: "Weekly store pantry supplies",
    createdAt: "2026-10-18T16:00:00Z"
  }
];

// backend/server/services/seed.ts
var globalForSeed = globalThis;
async function seedDatabase() {
  if (globalForSeed.__auraSeedPromise) {
    return globalForSeed.__auraSeedPromise;
  }
  globalForSeed.__auraSeedPromise = runSeed().catch((err) => {
    globalForSeed.__auraSeedPromise = null;
    throw err;
  });
  return globalForSeed.__auraSeedPromise;
}
async function runSeed() {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log("[Seed] Seeding default administrative users...");
      const defaultUsers = [
        {
          name: "Rafiqul Islam (Owner)",
          email: "owner@auraluxe.com",
          password: "admin123",
          role: "super_admin",
          phone: "+880 1819-000001",
          avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
        },
        {
          name: "Tamim Hasan (Manager)",
          email: "manager@auraluxe.com",
          password: "manager123",
          role: "manager",
          phone: "+880 1712-000002",
          avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
        },
        {
          name: "Sumaya Akter (Cashier)",
          email: "cashier@auraluxe.com",
          password: "cashier123",
          role: "cashier",
          phone: "+880 1913-000003",
          avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80"
        },
        {
          name: "Kabir Hossain (Storekeeper)",
          email: "store@auraluxe.com",
          password: "store123",
          role: "storekeeper",
          phone: "+880 1614-000004",
          avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
        }
      ];
      for (const u of defaultUsers) {
        await User.create(u);
      }
      console.log("[Seed] Default admin users created successfully.");
    }
    const settingsCount = await ShopSettings.countDocuments();
    if (settingsCount === 0) {
      console.log("[Seed] Seeding shop settings...");
      await ShopSettings.create(INITIAL_SETTINGS);
      console.log("[Seed] Shop settings initialized.");
    }
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      console.log("[Seed] Seeding initial accessories catalog...");
      const cleanProducts = INITIAL_PRODUCTS.map((p) => {
        const { id, ...rest } = p;
        return rest;
      });
      await Product.insertMany(cleanProducts);
      console.log(`[Seed] Seeded ${cleanProducts.length} products.`);
    }
    const supplierCount = await Supplier.countDocuments();
    if (supplierCount === 0) {
      console.log("[Seed] Seeding initial suppliers...");
      const cleanSuppliers = INITIAL_SUPPLIERS.map((s) => {
        const { id, ...rest } = s;
        return rest;
      });
      await Supplier.insertMany(cleanSuppliers);
      console.log(`[Seed] Seeded ${cleanSuppliers.length} suppliers.`);
    }
    const customerCount = await Customer.countDocuments();
    if (customerCount === 0) {
      console.log("[Seed] Seeding initial customers...");
      const cleanCustomers = INITIAL_CUSTOMERS.map((c) => {
        const { id, ...rest } = c;
        return rest;
      });
      await Customer.insertMany(cleanCustomers);
      console.log(`[Seed] Seeded ${cleanCustomers.length} customers.`);
    }
    const expenseCount = await Expense.countDocuments();
    if (expenseCount === 0) {
      console.log("[Seed] Seeding initial expenses...");
      const cleanExpenses = INITIAL_EXPENSES.map((e) => {
        const { id, ...rest } = e;
        return rest;
      });
      await Expense.insertMany(cleanExpenses);
      console.log(`[Seed] Seeded ${cleanExpenses.length} expenses.`);
    }
  } catch (err) {
    console.error("[Seed] Error seeding database:", err.message);
  }
}

// backend/server/routes/auth.routes.ts
import { Router } from "express";
import jwt2 from "jsonwebtoken";

// backend/server/middleware/auth.ts
import jwt from "jsonwebtoken";
var getJwtSecret = () => process.env.JWT_SECRET || "aura_luxe_accessories_secret_key_2026";
var authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ success: false, message: "Authentication token required" });
    }
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found or session expired" });
    }
    req.user = user;
    next();
  } catch {
    return res.status(403).json({ success: false, message: "Invalid or expired token" });
  }
};

// backend/server/routes/auth.routes.ts
var router = Router();
var getJwtSecret2 = () => process.env.JWT_SECRET || "aura_luxe_accessories_secret_key_2026";
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    const token = jwt2.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      getJwtSecret2(),
      { expiresIn: "7d" }
    );
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router.get("/me", authenticateToken, (req, res) => {
  res.json({ success: true, user: req.user });
});
router.get("/users", authenticateToken, async (_req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
var authRoutes = router;

// backend/server/routes/product.routes.ts
import { Router as Router2 } from "express";

// backend/server/models/StockMovement.ts
import mongoose8, { Schema as Schema7 } from "mongoose";
var StockMovementSchema = new Schema7(
  {
    productId: { type: String, required: true, index: true },
    productName: { type: String, required: true },
    sku: { type: String, required: true },
    type: {
      type: String,
      required: true,
      enum: ["PURCHASE_RECEIVE", "POS_SALE", "CUSTOMER_RETURN", "SUPPLIER_RETURN", "DAMAGE_LOSS", "MANUAL_ADJUSTMENT"]
    },
    quantityDelta: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    referenceId: { type: String, required: true },
    unitCost: { type: Number },
    reason: { type: String, default: "" },
    performedBy: { type: String, required: true }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      }
    }
  }
);
var StockMovement = mongoose8.model("StockMovement", StockMovementSchema);

// backend/server/routes/product.routes.ts
var router2 = Router2();
router2.get("/", async (req, res) => {
  try {
    const { category, search, activeOnly } = req.query;
    const filter = {};
    if (activeOnly === "true") {
      filter.isActive = true;
    }
    if (category && category !== "All") {
      filter.category = category;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
        { barcode: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } }
      ];
    }
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
async function fetchExternalBarcodeSuggestion(barcode) {
  const endpoints = [
    `https://world.openbeautyfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`,
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`
  ];
  for (const url of endpoints) {
    try {
      const resp = await fetch(url, { signal: AbortSignal.timeout(2500) });
      if (!resp.ok) continue;
      const json = await resp.json();
      if (json && json.status === 1 && json.product) {
        const p = json.product;
        const name = (p.product_name || p.product_name_en || p.generic_name || "").trim();
        const brand = (p.brands || "").split(",")[0]?.trim() || "";
        const image = p.image_front_small_url || p.image_front_url || p.image_url || "";
        const catsText = `${p.categories || ""} ${name}`.toLowerCase();
        let suggestedCategory = "Grocery & Daily Needs";
        if (/soap|body wash|shower|bath|সাবান/.test(catsText)) {
          suggestedCategory = "Soap & Body Care";
        } else if (/face\s?wash|cleanser|facial|scrub|cream|lotion|moisturizer|skin/.test(catsText)) {
          suggestedCategory = "Facewash & Skincare";
        } else if (/lipstick|makeup|cosmetic|mascara|foundation|kajal|nail/.test(catsText)) {
          suggestedCategory = "Cosmetics & Beauty";
        } else if (/perfume|deodorant|body spray|attar|fragrance/.test(catsText)) {
          suggestedCategory = "Perfumes & Deodorants";
        } else if (url.includes("openbeautyfacts")) {
          suggestedCategory = "Cosmetics & Beauty";
        }
        if (name || brand || image) {
          return {
            foundOnline: true,
            suggestion: {
              barcode,
              name: brand && name && !name.toLowerCase().startsWith(brand.toLowerCase()) ? `${brand} ${name}` : name || brand,
              brand: brand || "Branded",
              image,
              category: suggestedCategory,
              material: p.quantity || ""
            }
          };
        }
      }
    } catch {
    }
  }
  return { foundOnline: false, suggestion: { barcode } };
}
router2.get("/lookup/:barcode", authenticateToken, async (req, res) => {
  try {
    const raw = (req.params.barcode || "").trim();
    if (!raw) {
      return res.status(400).json({ success: false, message: "Barcode is required" });
    }
    const stripped = raw.replace(/^0+/, "");
    const candidates = Array.from(new Set([raw, stripped, `0${raw}`].filter(Boolean)));
    const existing = await Product.findOne({
      $or: [
        { barcode: { $in: candidates } },
        { sku: { $regex: `^${raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" } }
      ]
    });
    if (existing) {
      return res.json({
        success: true,
        foundInShop: true,
        product: existing
      });
    }
    const external = await fetchExternalBarcodeSuggestion(raw);
    return res.json({
      success: true,
      foundInShop: false,
      foundOnline: external.foundOnline,
      suggestion: external.suggestion
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router2.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router2.post("/", authenticateToken, async (req, res) => {
  try {
    const data = req.body;
    const newSku = data.sku || `SKU-${Math.floor(1e3 + Math.random() * 9e3)}`;
    const newBarcode = data.barcode || `890${Math.floor(1e8 + Math.random() * 9e8)}`;
    const product = new Product({
      sku: newSku,
      barcode: newBarcode,
      name: data.name || "Untitled Accessory",
      category: data.category || "Other Accessories",
      brand: data.brand || "In-House Brand",
      description: data.description || "",
      costPrice: Number(data.costPrice) || 0,
      sellingPrice: Number(data.sellingPrice) || 0,
      currentStock: Number(data.currentStock) || 0,
      alertThreshold: Number(data.alertThreshold) || 5,
      material: data.material || "",
      warrantyPeriod: data.warrantyPeriod || "None",
      image: data.image || "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80",
      isActive: data.isActive !== void 0 ? data.isActive : true
    });
    const saved = await product.save();
    if (saved.currentStock > 0) {
      await StockMovement.create({
        productId: saved._id.toString(),
        productName: saved.name,
        sku: saved.sku,
        type: "MANUAL_ADJUSTMENT",
        quantityDelta: saved.currentStock,
        balanceAfter: saved.currentStock,
        referenceId: "OPENING-STOCK",
        unitCost: saved.costPrice,
        reason: "Initial Opening Stock entry",
        performedBy: req.user?.name || "Admin"
      });
    }
    res.status(201).json({ success: true, product: saved });
  } catch (err) {
    if (err?.code === 11e3) {
      const field = err?.keyPattern?.barcode ? "\u09AC\u09BE\u09B0\u0995\u09CB\u09A1" : err?.keyPattern?.sku ? "SKU \u0995\u09CB\u09A1" : "\u09A4\u09A5\u09CD\u09AF";
      return res.status(400).json({
        success: false,
        message: `\u098F\u0987 ${field} \u09A6\u09BF\u09DF\u09C7 \u0987\u09A4\u09BF\u09AE\u09A7\u09CD\u09AF\u09C7 \u098F\u0995\u099F\u09BF \u09AA\u09A3\u09CD\u09AF \u09B8\u09C7\u09AD \u0995\u09B0\u09BE \u0986\u099B\u09C7! \u0985\u09A8\u09C1\u0997\u09CD\u09B0\u09B9 \u0995\u09B0\u09C7 \u09A8\u09A4\u09C1\u09A8 \u09AC\u09BE\u09B0\u0995\u09CB\u09A1 \u09A6\u09BF\u09A8 \u0985\u09A5\u09AC\u09BE \u0986\u0997\u09C7\u09B0 \u09AA\u09A3\u09CD\u09AF\u099F\u09BF \u098F\u09A1\u09BF\u099F \u0995\u09B0\u09C1\u09A8\u0964`
      });
    }
    res.status(400).json({ success: false, message: err.message });
  }
});
router2.put("/:id", authenticateToken, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, product });
  } catch (err) {
    if (err?.code === 11e3) {
      const field = err?.keyPattern?.barcode ? "\u09AC\u09BE\u09B0\u0995\u09CB\u09A1" : err?.keyPattern?.sku ? "SKU \u0995\u09CB\u09A1" : "\u09A4\u09A5\u09CD\u09AF";
      return res.status(400).json({
        success: false,
        message: `\u098F\u0987 ${field} \u09A6\u09BF\u09DF\u09C7 \u0987\u09A4\u09BF\u09AE\u09A7\u09CD\u09AF\u09C7 \u098F\u0995\u099F\u09BF \u09AA\u09A3\u09CD\u09AF \u09B8\u09C7\u09AD \u0995\u09B0\u09BE \u0986\u099B\u09C7! \u0985\u09A8\u09C1\u0997\u09CD\u09B0\u09B9 \u0995\u09B0\u09C7 \u09A8\u09A4\u09C1\u09A8 \u09AC\u09BE\u09B0\u0995\u09CB\u09A1 \u09A6\u09BF\u09A8 \u0985\u09A5\u09AC\u09BE \u0986\u0997\u09C7\u09B0 \u09AA\u09A3\u09CD\u09AF\u099F\u09BF \u098F\u09A1\u09BF\u099F \u0995\u09B0\u09C1\u09A8\u0964`
      });
    }
    res.status(400).json({ success: false, message: err.message });
  }
});
router2.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, message: "Product deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
var productRoutes = router2;

// backend/server/routes/sale.routes.ts
import { Router as Router3 } from "express";

// backend/server/models/Sale.ts
import mongoose9, { Schema as Schema8 } from "mongoose";
var SaleSchema = new Schema8(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    cashierId: { type: String, required: true },
    cashierName: { type: String, required: true },
    customerId: { type: String },
    customerName: { type: String, default: "Walk-in Customer" },
    customerPhone: { type: String },
    customerAddress: { type: String, default: "" },
    orderStatus: { type: String, default: "DELIVERED" },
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
        totalCost: { type: Number, required: true }
      }
    ],
    subtotal: { type: Number, required: true },
    discountTotal: { type: Number, default: 0 },
    vatRate: { type: Number, default: 5 },
    vatAmount: { type: Number, default: 0 },
    grandTotal: { type: Number, required: true },
    paidAmount: { type: Number, required: true },
    dueAmount: { type: Number, default: 0 },
    paymentMethod: { type: String, required: true, default: "CASH" },
    notes: { type: String, default: "" }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      }
    }
  }
);
var Sale = mongoose9.model("Sale", SaleSchema);

// backend/server/routes/sale.routes.ts
var router3 = Router3();
router3.get("/", authenticateToken, async (_req, res) => {
  try {
    const sales = await Sale.find().sort({ createdAt: -1 });
    res.json({ success: true, sales });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router3.post("/checkout", authenticateToken, async (req, res) => {
  try {
    const {
      cartItems,
      customerName,
      customerPhone,
      customerId,
      paidAmount,
      paymentMethod,
      notes,
      orderDiscount = 0,
      vatRate: customVatRate
    } = req.body;
    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      return res.status(400).json({ success: false, message: "Cart is empty. Please add items to checkout." });
    }
    const settings = await ShopSettings.findOne() || { vatPercentage: 5 };
    const invoiceNumber = `INV-${(/* @__PURE__ */ new Date()).getFullYear()}-${Math.floor(1e3 + Math.random() * 9e3)}`;
    const cashierName = req.user?.name || "Cashier";
    const cashierId = req.user?._id?.toString() || "cashier-1";
    const productUpdates = [];
    for (const item of cartItems) {
      const prodId = item.product?.id || item.product?._id;
      const product = await Product.findById(prodId);
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Item "${item.product?.name}" no longer exists in inventory.`
        });
      }
      if (product.currentStock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Available: ${product.currentStock}, Requested: ${item.quantity}.`
        });
      }
      productUpdates.push({ product, item });
    }
    let subtotal = 0;
    let discountTotal = 0;
    const snapshots = [];
    for (const { product, item } of productUpdates) {
      const lineSubtotal = product.sellingPrice * item.quantity;
      const lineDiscount = (item.discount || 0) * item.quantity;
      const lineFinalPrice = lineSubtotal - lineDiscount;
      const lineTotalCost = product.costPrice * item.quantity;
      subtotal += lineSubtotal;
      discountTotal += lineDiscount;
      snapshots.push({
        productId: product._id.toString(),
        sku: product.sku,
        barcode: product.barcode,
        productName: product.name,
        category: product.category,
        quantity: item.quantity,
        unitCostPrice: product.costPrice,
        unitSellingPrice: product.sellingPrice,
        unitDiscount: item.discount || 0,
        totalPrice: lineFinalPrice,
        totalCost: lineTotalCost
      });
      product.currentStock -= item.quantity;
      await product.save();
      await StockMovement.create({
        productId: product._id.toString(),
        productName: product.name,
        sku: product.sku,
        type: "POS_SALE",
        quantityDelta: -item.quantity,
        balanceAfter: product.currentStock,
        referenceId: invoiceNumber,
        unitCost: product.costPrice,
        performedBy: cashierName
      });
    }
    discountTotal += Number(orderDiscount) || 0;
    const netBeforeVat = Math.max(0, subtotal - discountTotal);
    const vatRate = customVatRate !== void 0 ? Number(customVatRate) : settings.vatPercentage || 0;
    const vatAmount = Math.round(netBeforeVat * vatRate / 100);
    const grandTotal = netBeforeVat + vatAmount;
    const paid = Number(paidAmount) || 0;
    const dueAmount = Math.max(0, grandTotal - paid);
    let finalCustomerId = customerId;
    if (finalCustomerId) {
      const cust = await Customer.findById(finalCustomerId);
      if (cust) {
        cust.totalSpent += grandTotal;
        cust.totalOrders += 1;
        cust.currentDue += dueAmount;
        cust.lastPurchaseDate = (/* @__PURE__ */ new Date()).toISOString();
        await cust.save();
      }
    } else if (customerPhone && customerPhone.trim().length > 5) {
      let cust = await Customer.findOne({ phone: customerPhone.trim() });
      if (cust) {
        cust.totalSpent += grandTotal;
        cust.totalOrders += 1;
        cust.currentDue += dueAmount;
        cust.lastPurchaseDate = (/* @__PURE__ */ new Date()).toISOString();
        await cust.save();
        finalCustomerId = cust._id.toString();
      } else {
        const newCust = await Customer.create({
          name: customerName || "Walk-in Customer",
          phone: customerPhone.trim(),
          totalSpent: grandTotal,
          totalOrders: 1,
          currentDue: dueAmount,
          lastPurchaseDate: (/* @__PURE__ */ new Date()).toISOString()
        });
        finalCustomerId = newCust._id.toString();
      }
    }
    const sale = new Sale({
      invoiceNumber,
      cashierId,
      cashierName,
      customerId: finalCustomerId,
      customerName: customerName || "Walk-in Customer",
      customerPhone,
      items: snapshots,
      subtotal,
      discountTotal,
      vatRate,
      vatAmount,
      grandTotal,
      paidAmount: paid,
      dueAmount,
      paymentMethod: paymentMethod || "CASH",
      notes: notes || ""
    });
    const savedSale = await sale.save();
    res.status(201).json({ success: true, sale: savedSale });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
var saleRoutes = router3;

// backend/server/routes/purchase.routes.ts
import { Router as Router4 } from "express";

// backend/server/models/Purchase.ts
import mongoose10, { Schema as Schema9 } from "mongoose";
var PurchaseSchema = new Schema9(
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
        total: { type: Number, required: true }
      }
    ],
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    dueAmount: { type: Number, default: 0 },
    paymentMethod: { type: String, default: "BANK_TRANSFER" },
    receivedBy: { type: String, required: true },
    status: { type: String, default: "RECEIVED" },
    notes: { type: String, default: "" }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      }
    }
  }
);
var Purchase = mongoose10.model("Purchase", PurchaseSchema);

// backend/server/services/email.service.ts
import nodemailer from "nodemailer";
function getTransporter() {
  const smtpEmail = process.env.SMTP_EMAIL || process.env.SMTP_USER;
  const smtpPassword = process.env.SMTP_PASSWORD || process.env.SMTP_PASS;
  if (!smtpEmail || !smtpPassword) {
    return null;
  }
  return {
    transporter: nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpEmail.trim(),
        pass: smtpPassword.replace(/\s+/g, "")
        // clean any whitespace from app password
      }
    }),
    smtpEmail: smtpEmail.trim()
  };
}
async function sendDueReminderEmail(params) {
  const { customerName, customerEmail, customerPhone, dueAmount } = params;
  const mailSetup = getTransporter();
  if (!mailSetup) {
    return {
      success: false,
      configured: false,
      message: "\u0987\u09AE\u09C7\u0987\u09B2 \u09B8\u09BE\u09B0\u09CD\u09AD\u09BF\u09B8 \u0995\u09A8\u09AB\u09BF\u0997\u09BE\u09B0 \u0995\u09B0\u09BE \u09A8\u09C7\u0987\u0964 backend/.env \u09AB\u09BE\u0987\u09B2\u09C7 SMTP_EMAIL \u098F\u09AC\u0982 SMTP_PASSWORD \u09A6\u09BF\u09A8\u0964"
    };
  }
  const { transporter, smtpEmail } = mailSetup;
  const settings = await ShopSettings.findOne().lean();
  const shopName = settings?.shopName || "Aura Luxe Accessories";
  const shopPhone = settings?.phone || "01700-000000";
  const shopAddress = settings?.address || "Dhaka, Bangladesh";
  const senderDisplayName = shopName;
  const plainText = [
    `\u0986\u09B8\u09B8\u09BE\u09B2\u09BE\u09AE\u09C1 \u0986\u09B2\u09BE\u0987\u0995\u09C1\u09AE ${customerName},`,
    "",
    `${shopName}-\u098F\u09B0 \u09B8\u09BE\u09A5\u09C7 \u0995\u09C7\u09A8\u09BE\u0995\u09BE\u099F\u09BE \u0995\u09B0\u09BE\u09B0 \u099C\u09A8\u09CD\u09AF \u09A7\u09A8\u09CD\u09AF\u09AC\u09BE\u09A6\u0964`,
    `\u0986\u09AE\u09BE\u09A6\u09C7\u09B0 \u09A8\u09BF\u09DF\u09AE\u09BF\u09A4 \u09B9\u09BF\u09B8\u09BE\u09AC \u0996\u09BE\u09A4\u09BE \u0985\u09A8\u09C1\u09AF\u09BE\u09DF\u09C0 \u0986\u09AA\u09A8\u09BE\u09B0 \u09AA\u09C2\u09B0\u09CD\u09AC\u09C7\u09B0 \u0995\u09C7\u09A8\u09BE\u0995\u09BE\u099F\u09BE\u09B0 \u09B9\u09BF\u09B8\u09BE\u09AC \u09AC\u09BF\u09AC\u09B0\u09A3\u09C0:`,
    "",
    `\u09AE\u09CB\u099F \u09AA\u09CD\u09B0\u09A6\u09C7\u09DF \u09AC\u0995\u09C7\u09DF\u09BE \u09AA\u09B0\u09BF\u09AE\u09BE\u09A3: \u09F3${dueAmount.toLocaleString("en-BD")}`,
    "",
    `\u09AA\u09B0\u09BF\u09B6\u09CB\u09A7\u09C7\u09B0 \u09AE\u09BE\u09A7\u09CD\u09AF\u09AE:`,
    `- \u09B8\u09B0\u09BE\u09B8\u09B0\u09BF \u09A6\u09CB\u0995\u09BE\u09A8\u09C7 \u098F\u09B8\u09C7 \u0995\u09CD\u09AF\u09BE\u09B6\u09C7 \u09AA\u09B0\u09BF\u09B6\u09CB\u09A7`,
    `- \u0985\u09A5\u09AC\u09BE \u09AC\u09BF\u0995\u09BE\u09B6 / \u09A8\u0997\u09A6 \u09A8\u09AE\u09CD\u09AC\u09B0: ${shopPhone}`,
    "",
    `\u09AF\u09A6\u09BF \u0987\u09A4\u09BF\u09AE\u09A7\u09CD\u09AF\u09C7 \u09AA\u09B0\u09BF\u09B6\u09CB\u09A7 \u0995\u09B0\u09C7 \u09A5\u09BE\u0995\u09C7\u09A8, \u09A4\u09AC\u09C7 \u09A6\u09DF\u09BE \u0995\u09B0\u09C7 \u098F\u0987 \u09AC\u09BE\u09B0\u09CD\u09A4\u09BE\u099F\u09BF \u0985\u0997\u09CD\u09B0\u09BE\u09B9\u09CD\u09AF \u0995\u09B0\u09C1\u09A8\u0964`,
    "",
    `\u09A7\u09A8\u09CD\u09AF\u09AC\u09BE\u09A6\u09BE\u09A8\u09CD\u09A4\u09C7,`,
    `${shopName}`,
    `\u09A0\u09BF\u0995\u09BE\u09A8\u09BE: ${shopAddress}`,
    `\u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997: ${shopPhone}`
  ].join("\n");
  const html = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>\u09B9\u09BF\u09B8\u09BE\u09AC \u09AC\u09BF\u09AC\u09B0\u09A3\u09C0 - ${shopName}</title>
</head>
<body style="margin: 0; padding: 20px; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #334155;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 520px; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05);" cellspacing="0" cellpadding="0">
          
          <!-- Header -->
          <tr>
            <td style="background-color: #0f172a; padding: 22px 20px; text-align: center; color: #ffffff;">
              <h1 style="margin: 0; font-size: 19px; font-weight: bold; letter-spacing: 0.5px;">${shopName}</h1>
              <p style="margin: 4px 0 0 0; font-size: 11px; color: #94a3b8;">${shopAddress} \u2022 \u09B9\u09C7\u09B2\u09CD\u09AA\u09B2\u09BE\u0987\u09A8: ${shopPhone}</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 26px 22px;">
              <h2 style="margin: 0 0 10px 0; font-size: 15px; color: #0f172a;">\u0986\u09B8\u09B8\u09BE\u09B2\u09BE\u09AE\u09C1 \u0986\u09B2\u09BE\u0987\u0995\u09C1\u09AE ${customerName},</h2>
              <p style="margin: 0 0 16px 0; font-size: 13px; line-height: 1.6; color: #475569;">
                \u0986\u09AE\u09BE\u09A6\u09C7\u09B0 \u09B6\u09AA \u09A5\u09C7\u0995\u09C7 \u09AA\u09A3\u09CD\u09AF \u0995\u09CD\u09B0\u09DF\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \u0986\u09AA\u09A8\u09BE\u0995\u09C7 \u09A7\u09A8\u09CD\u09AF\u09AC\u09BE\u09A6\u0964 \u0986\u09AA\u09A8\u09BE\u09B0 \u09B8\u09A6\u09DF \u0985\u09AC\u0997\u09A4\u09BF\u09B0 \u099C\u09A8\u09CD\u09AF \u09B9\u09BF\u09B8\u09BE\u09AC \u09AC\u09BF\u09AC\u09B0\u09A3\u09C0\u099F\u09BF \u09A8\u09BF\u099A\u09C7 \u0989\u09B2\u09CD\u09B2\u09C7\u0996 \u0995\u09B0\u09BE \u09B9\u09B2\u09CB:
              </p>

              <!-- Amount Box -->
              <table width="100%" style="background-color: #fff1f2; border: 1px solid #fecdd3; border-radius: 10px; margin: 16px 0;" cellspacing="0" cellpadding="14">
                <tr>
                  <td align="center">
                    <span style="font-size: 11px; font-weight: bold; text-transform: uppercase; color: #9f1239; display: block; margin-bottom: 4px;">\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 \u09AC\u0995\u09C7\u09DF\u09BE \u09AC\u09CD\u09AF\u09BE\u09B2\u09C7\u09A8\u09CD\u09B8</span>
                    <span style="font-size: 26px; font-weight: 800; color: #e11d48; font-family: monospace;">\u09F3${dueAmount.toLocaleString("en-BD")}</span>
                  </td>
                </tr>
              </table>

              <p style="margin: 14px 0 6px 0; font-size: 13px; line-height: 1.6; color: #475569;">
                \u0986\u09AA\u09A8\u09BE\u09B0 \u09B8\u09C1\u09AC\u09BF\u09A7\u09BE\u099C\u09A8\u0995 \u09B8\u09AE\u09DF\u09C7 \u09A6\u09CB\u0995\u09BE\u09A8\u09C7 \u098F\u09B8\u09C7 \u0995\u09CD\u09AF\u09BE\u09B6\u09C7 \u0985\u09A5\u09AC\u09BE \u0986\u09AE\u09BE\u09A6\u09C7\u09B0 \u09AC\u09BF\u0995\u09BE\u09B6 / \u09A8\u0997\u09A6 \u09A8\u09AE\u09CD\u09AC\u09B0\u09C7 (<strong>${shopPhone}</strong>) \u09AA\u09B0\u09BF\u09B6\u09CB\u09A7 \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964
              </p>
              <p style="margin: 0; font-size: 11px; color: #94a3b8; font-style: italic;">
                * \u0987\u09A4\u09BF\u09AE\u09A7\u09CD\u09AF\u09C7 \u09AA\u09B0\u09BF\u09B6\u09CB\u09A7 \u0995\u09B0\u09C7 \u09A5\u09BE\u0995\u09B2\u09C7 \u098F\u0987 \u09AC\u09BE\u09B0\u09CD\u09A4\u09BE\u099F\u09BF \u098F\u09DC\u09BF\u09DF\u09C7 \u099A\u09B2\u09C1\u09A8\u0964
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 14px 20px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b;">
              <strong>${shopName}</strong><br>
              \u09B9\u09C7\u09B2\u09CD\u09AA\u09B2\u09BE\u0987\u09A8: ${shopPhone} \u2022 \u09B8\u09B0\u09BE\u09B8\u09B0\u09BF \u0989\u09A4\u09CD\u09A4\u09B0 \u09A6\u09BF\u09A4\u09C7 \u098F\u0987 \u0987\u09AE\u09C7\u0987\u09B2\u09C7 \u09B0\u09BF\u09AA\u09CD\u09B2\u09BE\u0987 \u0995\u09B0\u09C1\u09A8
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  try {
    const info = await transporter.sendMail({
      from: `"${senderDisplayName}" <${smtpEmail}>`,
      to: customerEmail,
      replyTo: smtpEmail,
      subject: `\u09B9\u09BF\u09B8\u09BE\u09AC \u099A\u09BE\u09B2\u09BE\u09A8 \u0993 \u09AE\u09C7\u09AE\u09CB - ${shopName}`,
      text: plainText,
      html
    });
    return {
      success: true,
      configured: true,
      messageId: info.messageId,
      message: `${customerName} \u098F\u09B0 \u0987\u09AE\u09C7\u0987\u09B2\u09C7 (${customerEmail}) \u09B8\u09AB\u09B2\u09AD\u09BE\u09AC\u09C7 \u09B9\u09BF\u09B8\u09BE\u09AC \u09A8\u09CB\u099F\u09BF\u09B6 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09DF\u09C7\u099B\u09C7!`
    };
  } catch (err) {
    console.error("[Email Service] Error sending email:", err);
    return {
      success: false,
      configured: true,
      message: `\u0987\u09AE\u09C7\u0987\u09B2 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09AF\u09BE\u09DF\u09A8\u09BF: ${err.message}`
    };
  }
}
async function sendPurchaseOrderToSupplier(params) {
  const { supplierName, supplierEmail, poNumber, items, totalEstimatedAmount, deliveryNotes, responseUrl } = params;
  const mailSetup = getTransporter();
  if (!mailSetup) {
    return {
      success: false,
      configured: false,
      message: "\u0987\u09AE\u09C7\u0987\u09B2 \u09B8\u09BE\u09B0\u09CD\u09AD\u09BF\u09B8 \u0995\u09A8\u09AB\u09BF\u0997\u09BE\u09B0 \u0995\u09B0\u09BE \u09A8\u09C7\u0987\u0964 backend/.env \u09AB\u09BE\u0987\u09B2\u09C7 SMTP_EMAIL \u098F\u09AC\u0982 SMTP_PASSWORD \u09A6\u09BF\u09A8\u0964"
    };
  }
  const { transporter, smtpEmail } = mailSetup;
  const settings = await ShopSettings.findOne().lean();
  const shopName = settings?.shopName || "Aura Luxe Accessories";
  const shopPhone = settings?.phone || "01700-000000";
  const shopAddress = settings?.address || "Dhaka, Bangladesh";
  const senderDisplayName = shopName;
  const confirmStockUrl = responseUrl ? `${responseUrl}?action=CONFIRMED` : null;
  const outOfStockUrl = responseUrl ? `${responseUrl}?action=CANCELLED` : null;
  const itemsListText = items.map((it, idx) => `  ${idx + 1}. ${it.productName} - ${it.quantity} \u09AA\u09BF\u09B8`).join("\n");
  const itemsListHtml = items.map((it, idx) => `
    <tr>
      <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #0f172a;">${idx + 1}. <strong>${it.productName}</strong></td>
      <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: center; font-size: 13px; font-weight: bold; color: #2563eb;">${it.quantity} \u09AA\u09BF\u09B8</td>
    </tr>
  `).join("");
  const plainText = [
    `\u09AC\u09B0\u09BE\u09AC\u09B0,`,
    `${supplierName}`,
    "",
    `\u09AC\u09BF\u09B7\u09DF: \u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2 \u0995\u09CD\u09B0\u09DF\u09C7\u09B0 \u09A8\u09A4\u09C1\u09A8 \u099A\u09BE\u09B2\u09BE\u09A8 (Purchase Order: ${poNumber})`,
    "",
    `\u0986\u09B8\u09B8\u09BE\u09B2\u09BE\u09AE\u09C1 \u0986\u09B2\u09BE\u0987\u0995\u09C1\u09AE,`,
    `\u0986\u09AE\u09B0\u09BE ${shopName}-\u098F\u09B0 \u09AA\u0995\u09CD\u09B7 \u09A5\u09C7\u0995\u09C7 \u09A8\u09BF\u099A\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2\u0997\u09C1\u09B2\u09CB \u09B8\u09B0\u09AC\u09B0\u09BE\u09B9\u09C7\u09B0 \u09B0\u09BF\u0995\u09C1\u0987\u099C\u09BF\u09B6\u09A8 \u09AA\u09BE\u09A0\u09BE\u099A\u09CD\u099B\u09BF:`,
    "",
    `\u09AA\u09A3\u09CD\u09AF\u09C7\u09B0 \u09A4\u09BE\u09B2\u09BF\u0995\u09BE \u0993 \u09AA\u09B0\u09BF\u09AE\u09BE\u09A3:`,
    itemsListText,
    "",
    totalEstimatedAmount ? `\u09AE\u09CB\u099F \u0986\u09A8\u09C1\u09AE\u09BE\u09A8\u09BF\u0995 \u09AE\u09C2\u09B2\u09CD\u09AF: \u09F3${totalEstimatedAmount.toLocaleString("en-BD")}` : "",
    deliveryNotes ? `\u09AC\u09BF\u09B6\u09C7\u09B7 \u09A8\u09CB\u099F: ${deliveryNotes}` : "",
    "",
    confirmStockUrl ? `\u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2 \u09B0\u09C7\u09A1\u09BF \u0986\u099B\u09C7 \u0995\u09BF\u09A8\u09BE \u09E7-\u0995\u09CD\u09B2\u09BF\u0995\u09C7 \u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u0995\u09B0\u09A4\u09C7 \u09A8\u09BF\u099A\u09C7\u09B0 \u09B2\u09BF\u0982\u0995\u09C7 \u0995\u09CD\u09B2\u09BF\u0995 \u0995\u09B0\u09C1\u09A8:` : "",
    confirmStockUrl ? `\u2713 \u09B9\u09CD\u09AF\u09BE\u0981, \u09B8\u09CD\u099F\u0995 \u09B0\u09C7\u09A1\u09BF \u0986\u099B\u09C7: ${confirmStockUrl}` : "",
    outOfStockUrl ? `\u2717 \u09A6\u09C1\u0983\u0996\u09BF\u09A4, \u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8\u09C7 \u09B8\u09CD\u099F\u0995 \u09A8\u09C7\u0987: ${outOfStockUrl}` : "",
    "",
    `\u0985\u09A5\u09AC\u09BE \u09B8\u09B0\u09BE\u09B8\u09B0\u09BF \u098F\u0987 \u0987\u09AE\u09C7\u0987\u09B2\u09C7 'Reply' \u0995\u09B0\u09C1\u09A8 \u09AC\u09BE \u0986\u09AE\u09BE\u09A6\u09C7\u09B0 \u09AB\u09CB\u09A8/WhatsApp \u09A8\u09AE\u09CD\u09AC\u09B0\u09C7 (${shopPhone}) \u099C\u09BE\u09A8\u09BF\u09DF\u09C7 \u09A6\u09BF\u09A8\u0964`,
    "",
    `\u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF\u09B0 \u09A0\u09BF\u0995\u09BE\u09A8\u09BE: ${shopAddress}`,
    `\u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997: ${shopPhone}`,
    "",
    `\u09A7\u09A8\u09CD\u09AF\u09AC\u09BE\u09A6\u09BE\u09A8\u09CD\u09A4\u09C7,`,
    `${shopName}`
  ].filter((line) => line !== null).join("\n");
  const html = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>\u0995\u09CD\u09B0\u09DF\u09BE\u09A6\u09C7\u09B6 (PO) - ${poNumber}</title>
</head>
<body style="margin: 0; padding: 20px; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #334155;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 580px; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 14px rgba(0,0,0,0.06);" cellspacing="0" cellpadding="0">
          
          <!-- Header -->
          <tr>
            <td style="background-color: #0f172a; padding: 22px; color: #ffffff;">
              <table width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <h1 style="margin: 0; font-size: 19px; font-weight: bold;">${shopName}</h1>
                    <p style="margin: 4px 0 0 0; font-size: 11px; color: #94a3b8;">${shopAddress} \u2022 \u09B9\u09C7\u09B2\u09CD\u09AA\u09B2\u09BE\u0987\u09A8: ${shopPhone}</p>
                  </td>
                  <td align="right">
                    <span style="display: inline-block; padding: 4px 10px; background: #2563eb; color: #ffffff; font-weight: bold; font-size: 11px; border-radius: 6px; font-family: monospace;">
                      ${poNumber}
                    </span>
                    <p style="margin: 4px 0 0 0; font-size: 11px; color: #94a3b8;">\u09A4\u09BE\u09B0\u09BF\u0996: ${(/* @__PURE__ */ new Date()).toLocaleDateString("en-GB")}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 26px 22px;">
              <p style="margin: 0 0 4px 0; font-size: 11px; color: #64748b; font-weight: bold; text-transform: uppercase;">\u09B8\u09B0\u09AC\u09B0\u09BE\u09B9\u0995\u09BE\u09B0\u09C0 / \u09AE\u09B9\u09BE\u099C\u09A8:</p>
              <h2 style="margin: 0 0 14px 0; font-size: 16px; color: #0f172a;">${supplierName}</h2>
              <p style="margin: 0 0 18px 0; font-size: 13px; line-height: 1.6; color: #475569;">
                \u0986\u09B8\u09B8\u09BE\u09B2\u09BE\u09AE\u09C1 \u0986\u09B2\u09BE\u0987\u0995\u09C1\u09AE\u0964 \u0986\u09AE\u09BE\u09A6\u09C7\u09B0 \u09B6\u09AA\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \u09A8\u09BF\u099A\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2\u0997\u09C1\u09B2\u09CB \u09B8\u09B0\u09AC\u09B0\u09BE\u09B9\u09C7\u09B0 \u09B0\u09BF\u0995\u09C1\u0987\u099C\u09BF\u09B6\u09A8 \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 \u0995\u09B0\u09BE \u09B9\u09B2\u09CB:
              </p>

              <!-- Items Table -->
              <table width="100%" style="border-collapse: collapse; margin-bottom: 20px; border: 1px solid #e2e8f0; border-radius: 8px;" cellspacing="0" cellpadding="0">
                <thead>
                  <tr style="background-color: #f1f5f9; text-align: left;">
                    <th style="padding: 10px 12px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase;">\u09AA\u09A3\u09CD\u09AF\u09C7\u09B0 \u09A8\u09BE\u09AE</th>
                    <th style="padding: 10px 12px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; text-align: center;">\u09AA\u09B0\u09BF\u09AE\u09BE\u09A3</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsListHtml}
                </tbody>
              </table>

              <!-- 1-Click Interactive Buttons for Supplier -->
              ${confirmStockUrl ? `
              <table width="100%" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 20px; text-align: center;" cellspacing="0" cellpadding="18">
                <tr>
                  <td>
                    <strong style="font-size: 14px; color: #0f172a; display: block; margin-bottom: 12px;">
                      \u0986\u09AA\u09A8\u09BE\u09B0 \u0995\u09BE\u099B\u09C7 \u0995\u09BF \u098F\u0987 \u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2 \u09B0\u09C7\u09A1\u09BF \u0986\u099B\u09C7? \u09A8\u09BF\u099A\u09C7 \u099A\u09BE\u09AA \u09A6\u09BF\u09DF\u09C7 \u099C\u09BE\u09A8\u09BE\u09A8:
                    </strong>
                    
                    <table border="0" cellspacing="0" cellpadding="0" align="center" style="margin: 0 auto;">
                      <tr>
                        <td align="center" style="padding: 6px;">
                          <a href="${confirmStockUrl}" target="_blank" style="display: inline-block; padding: 12px 22px; background-color: #16a34a; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 13px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                            \u2713 \u09B9\u09CD\u09AF\u09BE\u0981, \u09B8\u09CD\u099F\u0995 \u09B0\u09C7\u09A1\u09BF \u0986\u099B\u09C7
                          </a>
                        </td>
                        <td align="center" style="padding: 6px;">
                          <a href="${outOfStockUrl}" target="_blank" style="display: inline-block; padding: 12px 20px; background-color: #e11d48; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 13px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                            \u2717 \u09A6\u09C1\u0983\u0996\u09BF\u09A4, \u09B8\u09CD\u099F\u0995 \u09A8\u09C7\u0987
                          </a>
                        </td>
                      </tr>
                    </table>

                    <p style="margin: 10px 0 0 0; font-size: 11px; color: #64748b;">
                      * \u098F\u0987 \u09AC\u09BE\u099F\u09A8\u09C7 \u099A\u09BE\u09AA \u09A6\u09BF\u09B2\u09C7 \u0986\u09AA\u09A8\u09BE\u09B0 \u09B8\u09AE\u09CD\u09AE\u09A4\u09BF \u09B8\u09B0\u09BE\u09B8\u09B0\u09BF \u09A6\u09CB\u0995\u09BE\u09A8\u09C7\u09B0 \u09B8\u09BF\u09B8\u09CD\u099F\u09C7\u09AE\u09C7 \u0986\u09AA\u09A1\u09C7\u099F \u09B9\u09AC\u09C7 (\u09A6\u09CB\u0995\u09BE\u09A8\u09C7 \u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB\u09B0 \u09AA\u09C2\u09B0\u09CD\u09AC\u09C7 \u0995\u09CB\u09A8\u09CB \u09B8\u09CD\u099F\u0995 \u09AF\u09C1\u0995\u09CD\u09A4 \u09B9\u09AC\u09C7 \u09A8\u09BE)\u0964
                    </p>
                  </td>
                </tr>
              </table>
              ` : ""}

              <!-- Direct Contact Box -->
              <div style="background-color: #f1f5f9; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px; font-size: 12px; color: #334155;">
                <p style="margin: 0 0 4px 0;"><strong>\u09B8\u09B0\u09BE\u09B8\u09B0\u09BF \u0989\u09A4\u09CD\u09A4\u09B0 \u09A6\u09BF\u09A4\u09C7:</strong> \u098F\u0987 \u0987\u09AE\u09C7\u0987\u09B2\u09C7 'Reply' \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09C7\u09A8 \u0985\u09A5\u09AC\u09BE \u0986\u09AE\u09BE\u09A6\u09C7\u09B0 \u09AB\u09CB\u09A8/WhatsApp-\u098F \u099C\u09BE\u09A8\u09BE\u09A4\u09C7 \u09AA\u09BE\u09B0\u09C7\u09A8\u0964</p>
                <p style="margin: 0;"><strong>\u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF \u09A0\u09BF\u0995\u09BE\u09A8\u09BE:</strong> ${shopAddress} \u2022 <strong>\u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997:</strong> ${shopPhone}</p>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 14px 20px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b;">
              \u098F\u0987 \u0987\u09AE\u09C7\u0987\u09B2\u099F\u09BF <strong>${shopName}</strong>-\u098F\u09B0 \u0985\u09AB\u09BF\u09B8\u09BF\u09AF\u09BC\u09BE\u09B2 \u0995\u09CD\u09B0\u09AF\u09BC\u09BE\u09A6\u09C7\u09B6 \u09B8\u09BF\u09B8\u09CD\u099F\u09C7\u09AE \u09A5\u09C7\u0995\u09C7 \u09AA\u09CD\u09B0\u09C7\u09B0\u09BF\u09A4\u0964
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  try {
    const info = await transporter.sendMail({
      from: `"${senderDisplayName}" <${smtpEmail}>`,
      to: supplierEmail,
      replyTo: smtpEmail,
      subject: `\u0995\u09CD\u09B0\u09AF\u09BC\u09BE\u09A6\u09C7\u09B6 \u09B0\u09BF\u0995\u09C1\u0987\u099C\u09BF\u09B6\u09A8 (${poNumber}) - ${shopName}`,
      text: plainText,
      html
    });
    return {
      success: true,
      configured: true,
      messageId: info.messageId,
      message: `${supplierName} \u098F\u09B0 \u0987\u09AE\u09C7\u0987\u09B2\u09C7 (${supplierEmail}) \u09B8\u09AB\u09B2\u09AD\u09BE\u09AC\u09C7 \u0995\u09CD\u09B0\u09DF\u09BE\u09A6\u09C7\u09B6 (PO) \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09DF\u09C7\u099B\u09C7!`
    };
  } catch (err) {
    console.error("[Email Service] Error sending purchase order email:", err);
    return {
      success: false,
      configured: true,
      message: `\u09AE\u09B9\u09BE\u099C\u09A8\u0995\u09C7 \u0987\u09AE\u09C7\u0987\u09B2 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09AF\u09BE\u09DF\u09A8\u09BF: ${err.message}`
    };
  }
}

// backend/server/routes/purchase.routes.ts
var router4 = Router4();
router4.get("/", authenticateToken, async (_req, res) => {
  try {
    const purchases = await Purchase.find().sort({ createdAt: -1 });
    res.json({ success: true, purchases });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router4.post("/", authenticateToken, async (req, res) => {
  try {
    const { supplierId, items, paidAmount, paymentMethod, notes, status = "RECEIVED" } = req.body;
    const supplier = await Supplier.findById(supplierId);
    if (!supplier) {
      return res.status(404).json({ success: false, message: "\u09AE\u09B9\u09BE\u099C\u09A8 / \u09B8\u09B0\u09AC\u09B0\u09BE\u09B9\u0995\u09BE\u09B0\u09C0 \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF\u0964" });
    }
    const poNumber = `PO-2026-${Math.floor(1e3 + Math.random() * 9e3)}`;
    const receivedBy = req.user?.name || "Staff";
    let totalAmount = 0;
    const purchaseItems = [];
    const isDirectReceive = status === "RECEIVED";
    for (const item of items) {
      const prodId = item.productId || item.product?.id || item.product?._id;
      const product = await Product.findById(prodId);
      if (!product) {
        return res.status(404).json({ success: false, message: `\u09AA\u09A3\u09CD\u09AF ${prodId} \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF` });
      }
      const qty = Number(item.quantity) || 0;
      const price = Number(item.unitPurchasePrice) || 0;
      const lineTotal = qty * price;
      totalAmount += lineTotal;
      if (isDirectReceive) {
        const currentStock = product.currentStock;
        const currentCost = product.costPrice;
        const newTotalStock = currentStock + qty;
        const newAverageCost = newTotalStock > 0 ? Math.round((currentStock * currentCost + qty * price) / newTotalStock) : price;
        product.costPrice = newAverageCost;
        product.currentStock = newTotalStock;
        await product.save();
        await StockMovement.create({
          productId: product._id.toString(),
          productName: product.name,
          sku: product.sku,
          type: "PURCHASE_RECEIVE",
          quantityDelta: qty,
          balanceAfter: newTotalStock,
          referenceId: poNumber,
          unitCost: price,
          reason: `Received from ${supplier.companyName}`,
          performedBy: receivedBy
        });
      }
      purchaseItems.push({
        productId: product._id.toString(),
        productName: product.name,
        sku: product.sku,
        quantity: qty,
        unitPurchasePrice: price,
        total: lineTotal
      });
    }
    const paid = Number(paidAmount) || 0;
    const dueAmount = Math.max(0, totalAmount - paid);
    if (isDirectReceive) {
      supplier.totalPurchased += totalAmount;
      supplier.totalPaid += paid;
      supplier.currentDue += dueAmount;
      await supplier.save();
    }
    const purchase = new Purchase({
      poNumber,
      supplierId: supplier._id.toString(),
      supplierName: supplier.companyName,
      items: purchaseItems,
      totalAmount,
      paidAmount: paid,
      dueAmount,
      paymentMethod: paymentMethod || "BANK_TRANSFER",
      receivedBy,
      status: isDirectReceive ? "RECEIVED" : "ORDERED",
      notes: notes || ""
    });
    const saved = await purchase.save();
    res.status(201).json({ success: true, purchase: saved });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router4.put("/:id/receive", authenticateToken, async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return res.status(404).json({ success: false, message: "\u0995\u09CD\u09B0\u09DF \u099A\u09BE\u09B2\u09BE\u09A8 \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF\u0964" });
    }
    if (purchase.status === "RECEIVED") {
      return res.status(400).json({ success: false, message: "\u098F\u0987 \u099A\u09BE\u09B2\u09BE\u09A8\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2 \u0987\u09A4\u09BF\u09AE\u09A7\u09CD\u09AF\u09C7 \u09B0\u09BF\u09B8\u09BF\u09AD \u0995\u09B0\u09BE \u09B9\u09DF\u09C7\u099B\u09C7\u0964" });
    }
    const supplier = await Supplier.findById(purchase.supplierId);
    const receivedBy = req.user?.name || "Staff";
    for (const item of purchase.items) {
      const product = await Product.findById(item.productId);
      if (product) {
        const currentStock = product.currentStock;
        const currentCost = product.costPrice;
        const newTotalStock = currentStock + item.quantity;
        const newAverageCost = newTotalStock > 0 ? Math.round((currentStock * currentCost + item.quantity * item.unitPurchasePrice) / newTotalStock) : item.unitPurchasePrice;
        product.costPrice = newAverageCost;
        product.currentStock = newTotalStock;
        await product.save();
        await StockMovement.create({
          productId: product._id.toString(),
          productName: product.name,
          sku: product.sku,
          type: "PURCHASE_RECEIVE",
          quantityDelta: item.quantity,
          balanceAfter: newTotalStock,
          referenceId: purchase.poNumber,
          unitCost: item.unitPurchasePrice,
          reason: `Shipment received from ${purchase.supplierName}`,
          performedBy: receivedBy
        });
      }
    }
    if (supplier) {
      supplier.totalPurchased += purchase.totalAmount;
      supplier.totalPaid += purchase.paidAmount;
      supplier.currentDue += purchase.dueAmount;
      await supplier.save();
    }
    purchase.status = "RECEIVED";
    await purchase.save();
    res.json({ success: true, purchase, message: "\u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2 \u09B8\u09AB\u09B2\u09AD\u09BE\u09AC\u09C7 \u09AC\u09C1\u099D\u09C7 \u09A8\u09C7\u0993\u09DF\u09BE \u09B9\u09DF\u09C7\u099B\u09C7 \u098F\u09AC\u0982 \u09B8\u09CD\u099F\u0995 \u0986\u09AA\u09A1\u09C7\u099F \u09B9\u09DF\u09C7\u099B\u09C7\u0964" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router4.put("/:id/status", authenticateToken, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return res.status(404).json({ success: false, message: "\u0995\u09CD\u09B0\u09DF \u099A\u09BE\u09B2\u09BE\u09A8 \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF\u0964" });
    }
    if (purchase.status === "RECEIVED") {
      return res.status(400).json({ success: false, message: "\u09B0\u09BF\u09B8\u09BF\u09AD\u09A1 \u09B9\u0993\u09DF\u09BE \u099A\u09BE\u09B2\u09BE\u09A8\u09C7\u09B0 \u09B8\u09CD\u099F\u09CD\u09AF\u09BE\u099F\u09BE\u09B8 \u09AA\u09B0\u09BF\u09AC\u09B0\u09CD\u09A4\u09A8 \u0995\u09B0\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE (\u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2 \u0987\u09A4\u09BF\u09AE\u09A7\u09CD\u09AF\u09C7 \u09B8\u09CD\u099F\u0995\u09C7 \u09AF\u09C1\u0995\u09CD\u09A4 \u09B9\u09DF\u09C7\u099B\u09C7)\u0964" });
    }
    if (["ORDERED", "CONFIRMED", "CANCELLED"].includes(status)) {
      purchase.status = status;
      if (notes) {
        purchase.notes = (purchase.notes ? purchase.notes + " \u2022 " : "") + notes;
      }
      await purchase.save();
    }
    res.json({ success: true, purchase, message: "\u099A\u09BE\u09B2\u09BE\u09A8\u09C7\u09B0 \u09B8\u09CD\u099F\u09CD\u09AF\u09BE\u099F\u09BE\u09B8 \u09B8\u09AB\u09B2\u09AD\u09BE\u09AC\u09C7 \u0986\u09AA\u09A1\u09C7\u099F \u0995\u09B0\u09BE \u09B9\u09DF\u09C7\u099B\u09C7\u0964" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router4.post("/:id/send-email", authenticateToken, async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return res.status(404).json({ success: false, message: "\u099A\u09BE\u09B2\u09BE\u09A8 \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF\u0964" });
    }
    const supplier = await Supplier.findById(purchase.supplierId);
    if (!supplier || !supplier.email) {
      return res.status(400).json({ success: false, message: "\u098F\u0987 \u09AE\u09B9\u09BE\u099C\u09A8\u09C7\u09B0 \u0995\u09CB\u09A8\u09CB \u0987\u09AE\u09C7\u0987\u09B2 \u09B8\u0982\u09B0\u0995\u09CD\u09B7\u09BF\u09A4 \u09A8\u09C7\u0987\u0964" });
    }
    const host = req.get("host") || "localhost:5000";
    const protocol = req.protocol || "http";
    const responseUrl = `${protocol}://${host}/api/purchases/supplier-response/${purchase.poNumber}`;
    const result = await sendPurchaseOrderToSupplier({
      supplierName: supplier.companyName,
      supplierEmail: supplier.email,
      poNumber: purchase.poNumber,
      items: purchase.items.map((i) => ({
        productName: i.productName,
        quantity: i.quantity,
        unitPrice: i.unitPurchasePrice
      })),
      totalEstimatedAmount: purchase.totalAmount,
      deliveryNotes: purchase.notes,
      responseUrl
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router4.get("/supplier-response/:poNumber", async (req, res) => {
  try {
    const { poNumber } = req.params;
    const { action } = req.query;
    const purchase = await Purchase.findOne({ poNumber });
    if (!purchase) {
      return res.status(404).send("<h3>\u09A4\u09CD\u09B0\u09C1\u099F\u09BF: \u0995\u09CD\u09B0\u09DF\u09BE\u09A6\u09C7\u09B6 \u0996\u09C1\u0981\u099C\u09C7 \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF\u0964</h3>");
    }
    if (action === "CONFIRMED" || action === "CANCELLED") {
      purchase.status = action;
      if (action === "CONFIRMED") {
        purchase.notes = (purchase.notes ? purchase.notes + " \u2022 " : "") + `[\u09AE\u09B9\u09BE\u099C\u09A8\u09C7\u09B0 \u0989\u09A4\u09CD\u09A4\u09B0: \u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2 \u09B8\u09CD\u099F\u0995\u09C7 \u09AA\u09CD\u09B0\u09B8\u09CD\u09A4\u09C1\u09A4 \u0986\u099B\u09C7 - \u0995\u09A8\u09AB\u09BE\u09B0\u09CD\u09AE \u0995\u09B0\u09C7\u099B\u09C7\u09A8]`;
      } else {
        purchase.notes = (purchase.notes ? purchase.notes + " \u2022 " : "") + `[\u09AE\u09B9\u09BE\u099C\u09A8\u09C7\u09B0 \u0989\u09A4\u09CD\u09A4\u09B0: \u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8\u09C7 \u09AA\u09B0\u09CD\u09AF\u09BE\u09AA\u09CD\u09A4 \u09B8\u09CD\u099F\u0995 \u09A8\u09C7\u0987]`;
      }
      await purchase.save();
    }
    const itemsHtml = purchase.items.map((it, idx) => `
      <tr>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px;">${idx + 1}. <strong>${it.productName}</strong></td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: center; font-size: 13px; font-weight: bold; color: #2563eb;">${it.quantity} \u09AA\u09BF\u09B8</td>
      </tr>
    `).join("");
    const pageHtml = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>\u0995\u09CD\u09B0\u09DF\u09BE\u09A6\u09C7\u09B6 \u09B8\u09CD\u099F\u0995 \u09AF\u09BE\u099A\u09BE\u0987 - ${purchase.poNumber}</title>
</head>
<body style="margin: 0; padding: 20px; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 540px; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 20px rgba(0,0,0,0.06);" cellspacing="0" cellpadding="0">
          
          <tr style="background-color: #0f172a; color: #ffffff;">
            <td style="padding: 24px 20px; text-align: center;">
              <h1 style="margin: 0; font-size: 19px; font-weight: bold;">\u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2 \u09B8\u09CD\u099F\u0995 \u09AF\u09BE\u099A\u09BE\u0987\u0995\u09B0\u09A3 \u09AA\u09CB\u09B0\u09CD\u099F\u09BE\u09B2</h1>
              <p style="margin: 4px 0 0 0; font-size: 12px; color: #94a3b8;">\u0995\u09CD\u09B0\u09DF\u09BE\u09A6\u09C7\u09B6 \u09A8\u0982: ${purchase.poNumber}</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 28px 24px;">
              ${action === "CONFIRMED" ? `
                <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 20px;">
                  <span style="font-size: 32px; display: block; margin-bottom: 6px;">\u2713</span>
                  <h3 style="margin: 0 0 6px 0; color: #166534; font-size: 16px;">\u09A7\u09A8\u09CD\u09AF\u09AC\u09BE\u09A6! \u09B8\u09CD\u099F\u0995 \u0995\u09A8\u09AB\u09BE\u09B0\u09CD\u09AE\u09C7\u09B6\u09A8 \u0997\u09CD\u09B0\u09B9\u09A3 \u0995\u09B0\u09BE \u09B9\u09DF\u09C7\u099B\u09C7</h3>
                  <p style="margin: 0; font-size: 12px; color: #15803d;">\u09A6\u09CB\u0995\u09BE\u09A8\u09C7\u09B0 ERP \u09B8\u09BF\u09B8\u09CD\u099F\u09C7\u09AE\u09C7 \u0986\u09AA\u09A8\u09BE\u09B0 \u0995\u09A8\u09AB\u09BE\u09B0\u09CD\u09AE\u09C7\u09B6\u09A8 \u09AA\u09CC\u0981\u099B\u09C7 \u0997\u09C7\u099B\u09C7\u0964 \u0985\u09A8\u09C1\u0997\u09CD\u09B0\u09B9 \u0995\u09B0\u09C7 \u09AA\u09CD\u09B0\u09B8\u09CD\u09A4\u09C1\u09A4\u0995\u09C3\u09A4 \u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2 \u09A6\u09CB\u0995\u09BE\u09A8\u09C7 \u09AA\u09BE\u09A0\u09BF\u09DF\u09C7 \u09A6\u09BF\u09A8\u0964</p>
                </div>
              ` : action === "CANCELLED" ? `
                <div style="background-color: #fff1f2; border: 1px solid #fecdd3; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 20px;">
                  <span style="font-size: 32px; display: block; margin-bottom: 6px;">\u2717</span>
                  <h3 style="margin: 0 0 6px 0; color: #9f1239; font-size: 16px;">\u09B8\u09CD\u099F\u0995 \u09A8\u09C7\u0987 \u09AE\u09B0\u09CD\u09AE\u09C7 \u0985\u09AC\u09B9\u09BF\u09A4 \u0995\u09B0\u09BE \u09B9\u09DF\u09C7\u099B\u09C7</h3>
                  <p style="margin: 0; font-size: 12px; color: #be123c;">\u09A6\u09CB\u0995\u09BE\u09A8 \u0995\u09B0\u09CD\u09A4\u09C3\u09AA\u0995\u09CD\u09B7\u0995\u09C7 \u099C\u09BE\u09A8\u09BE\u09A8\u09CB \u09B9\u09DF\u09C7\u099B\u09C7 \u09AF\u09C7 \u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8\u09C7 \u098F\u0987 \u09AE\u09BE\u09B2\u09BE\u09AE\u09BE\u09B2\u09C7\u09B0 \u09B8\u09CD\u099F\u0995 \u0986\u09AA\u09A8\u09BE\u09B0 \u0995\u09BE\u099B\u09C7 \u09A8\u09C7\u0987\u0964</p>
                </div>
              ` : `
                <p style="margin: 0 0 16px 0; font-size: 13px; color: #475569; line-height: 1.6;">
                  \u09AE\u09B9\u09BE\u099C\u09A8 <strong>${purchase.supplierName}</strong>, \u0986\u09AA\u09A8\u09BE\u09B0 \u0995\u09BE\u099B\u09C7 \u09A8\u09BF\u099A\u09C7\u09B0 \u09AA\u09A3\u09CD\u09AF\u0997\u09C1\u09B2\u09CB\u09B0 \u0985\u09B0\u09CD\u09A1\u09BE\u09B0 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09DF\u09C7\u099B\u09C7\u0964 \u0985\u09A8\u09C1\u0997\u09CD\u09B0\u09B9 \u0995\u09B0\u09C7 \u09B8\u09CD\u099F\u0995 \u0986\u099B\u09C7 \u0995\u09BF\u09A8\u09BE \u09E7-\u0995\u09CD\u09B2\u09BF\u0995\u09C7 \u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u0995\u09B0\u09C1\u09A8:
                </p>

                <table width="100%" style="border-collapse: collapse; margin-bottom: 24px; border: 1px solid #e2e8f0; border-radius: 8px;" cellspacing="0" cellpadding="0">
                  <thead>
                    <tr style="background-color: #f8fafc; text-align: left;">
                      <th style="padding: 10px 12px; font-size: 11px; color: #64748b; text-transform: uppercase;">\u09AA\u09A3\u09CD\u09AF</th>
                      <th style="padding: 10px 12px; font-size: 11px; color: #64748b; text-transform: uppercase; text-align: center;">\u09AA\u09B0\u09BF\u09AE\u09BE\u09A3</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${itemsHtml}
                  </tbody>
                </table>

                <div style="text-align: center; margin: 20px 0;">
                  <a href="/api/purchases/supplier-response/${purchase.poNumber}?action=CONFIRMED" style="display: block; width: 100%; box-sizing: border-box; padding: 14px; background-color: #16a34a; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 14px; border-radius: 10px; margin-bottom: 10px;">
                    \u2713 \u09B9\u09CD\u09AF\u09BE\u0981, \u0986\u09AE\u09BE\u09A6\u09C7\u09B0 \u0995\u09BE\u099B\u09C7 \u09B0\u09C7\u09A1\u09BF \u09B8\u09CD\u099F\u0995 \u0986\u099B\u09C7 (Confirm Stock)
                  </a>
                  <a href="/api/purchases/supplier-response/${purchase.poNumber}?action=CANCELLED" style="display: block; width: 100%; box-sizing: border-box; padding: 12px; background-color: #e11d48; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 13px; border-radius: 10px;">
                    \u2717 \u09A6\u09C1\u0983\u0996\u09BF\u09A4, \u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8\u09C7 \u09AA\u09B0\u09CD\u09AF\u09BE\u09AA\u09CD\u09A4 \u09B8\u09CD\u099F\u0995 \u09A8\u09C7\u0987 (Out of Stock)
                  </a>
                </div>
              `}
            </td>
          </tr>

          <tr style="background-color: #f8fafc; text-align: center; border-top: 1px solid #e2e8f0;">
            <td style="padding: 14px 20px; font-size: 11px; color: #64748b;">
              Aura Luxe Accessories \u09B8\u09BE\u09AA\u09CD\u09B2\u09BE\u0987 \u099A\u09C7\u0987\u09A8 \u09AA\u09CB\u09B0\u09CD\u099F\u09BE\u09B2
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
    res.send(pageHtml);
  } catch (err) {
    res.status(500).send(`\u09B8\u09BE\u09B0\u09CD\u09AD\u09BE\u09B0 \u09A4\u09CD\u09B0\u09C1\u099F\u09BF: ${err.message}`);
  }
});
var purchaseRoutes = router4;

// backend/server/routes/inventory.routes.ts
import { Router as Router5 } from "express";
var router5 = Router5();
router5.get("/movements", authenticateToken, async (_req, res) => {
  try {
    const movements = await StockMovement.find().sort({ createdAt: -1 });
    res.json({ success: true, movements });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router5.post("/adjust", authenticateToken, async (req, res) => {
  try {
    const { productId, type, quantityDelta, reason } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    const delta = Number(quantityDelta) || 0;
    const newStock = product.currentStock + delta;
    if (newStock < 0) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Current stock is ${product.currentStock}, cannot reduce by ${Math.abs(delta)}.`
      });
    }
    product.currentStock = newStock;
    await product.save();
    const movement = await StockMovement.create({
      productId: product._id.toString(),
      productName: product.name,
      sku: product.sku,
      type: type || "MANUAL_ADJUSTMENT",
      quantityDelta: delta,
      balanceAfter: newStock,
      referenceId: "ADJ-" + Date.now().toString().slice(-6),
      unitCost: product.costPrice,
      reason: reason || "Manual Stock Correction",
      performedBy: req.user?.name || "Staff"
    });
    res.json({ success: true, product, movement });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
var inventoryRoutes = router5;

// backend/server/routes/customer.routes.ts
import { Router as Router6 } from "express";
var router6 = Router6();
router6.get("/", authenticateToken, async (_req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json({ success: true, customers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router6.post("/", authenticateToken, async (req, res) => {
  try {
    const data = req.body;
    if (data.id || data._id) {
      const id = data.id || data._id;
      const customer = await Customer.findByIdAndUpdate(id, data, { new: true });
      return res.json({ success: true, customer });
    }
    const newCust = await Customer.create(data);
    res.status(201).json({ success: true, customer: newCust });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});
router6.post("/:id/payment", authenticateToken, async (req, res) => {
  try {
    const { amount } = req.body;
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }
    const payAmount = Number(amount) || 0;
    customer.currentDue = Math.max(0, customer.currentDue - payAmount);
    await customer.save();
    res.json({ success: true, customer });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router6.post("/:id/send-due-reminder", authenticateToken, async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: "\u0997\u09CD\u09B0\u09BE\u09B9\u0995 \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF\u0964" });
    }
    if (customer.currentDue <= 0) {
      return res.status(400).json({ success: false, message: "\u098F\u0987 \u0997\u09CD\u09B0\u09BE\u09B9\u0995\u09C7\u09B0 \u0995\u09CB\u09A8\u09CB \u09AC\u0995\u09C7\u09DF\u09BE \u09AC\u09BE\u0995\u09BF \u09A8\u09C7\u0987\u0964" });
    }
    if (!customer.email) {
      return res.status(400).json({ success: false, message: "\u098F\u0987 \u0997\u09CD\u09B0\u09BE\u09B9\u0995\u09C7\u09B0 \u0995\u09CB\u09A8\u09CB \u0987\u09AE\u09C7\u0987\u09B2 \u098F\u09A1\u09CD\u09B0\u09C7\u09B8 \u09B8\u0982\u09B0\u0995\u09CD\u09B7\u09BF\u09A4 \u09A8\u09C7\u0987\u0964 \u0985\u09A8\u09C1\u0997\u09CD\u09B0\u09B9 \u0995\u09B0\u09C7 \u098F\u09A1\u09BF\u099F \u0995\u09B0\u09C7 \u0987\u09AE\u09C7\u0987\u09B2 \u09AF\u09C1\u0995\u09CD\u09A4 \u0995\u09B0\u09C1\u09A8\u0964" });
    }
    const result = await sendDueReminderEmail({
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      dueAmount: customer.currentDue
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
var customerRoutes = router6;

// backend/server/routes/supplier.routes.ts
import { Router as Router7 } from "express";
var router7 = Router7();
router7.get("/", authenticateToken, async (_req, res) => {
  try {
    const suppliers = await Supplier.find().sort({ createdAt: -1 });
    res.json({ success: true, suppliers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router7.post("/", authenticateToken, async (req, res) => {
  try {
    const data = req.body;
    if (data.id || data._id) {
      const id = data.id || data._id;
      const supplier = await Supplier.findByIdAndUpdate(id, data, { new: true });
      return res.json({ success: true, supplier });
    }
    const newSup = await Supplier.create(data);
    res.status(201).json({ success: true, supplier: newSup });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});
router7.post("/:id/payment", authenticateToken, async (req, res) => {
  try {
    const { amount, method, note } = req.body;
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) {
      return res.status(404).json({ success: false, message: "Supplier not found" });
    }
    const payAmount = Number(amount) || 0;
    supplier.totalPaid += payAmount;
    supplier.currentDue = Math.max(0, supplier.totalPurchased - supplier.totalPaid);
    await supplier.save();
    await Expense.create({
      voucherNumber: `VCH-${(/* @__PURE__ */ new Date()).getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      category: "Miscellaneous",
      title: `Supplier Due Settlement: ${supplier.companyName}`,
      amount: payAmount,
      paymentMethod: method || "CASH",
      recordedBy: req.user?.name || "Staff",
      notes: note || `Payment to supplier ${supplier.name}`
    });
    res.json({ success: true, supplier });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
var supplierRoutes = router7;

// backend/server/routes/expense.routes.ts
import { Router as Router8 } from "express";
var router8 = Router8();
router8.get("/", authenticateToken, async (_req, res) => {
  try {
    const expenses = await Expense.find().sort({ createdAt: -1 });
    res.json({ success: true, expenses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router8.post("/", authenticateToken, async (req, res) => {
  try {
    const { title, category, amount, paymentMethod, notes, createdAt } = req.body;
    const voucherNumber = `VCH-${(/* @__PURE__ */ new Date()).getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const expense = await Expense.create({
      voucherNumber,
      title,
      category,
      amount: Number(amount) || 0,
      paymentMethod: paymentMethod || "CASH",
      recordedBy: req.user?.name || "Staff",
      notes: notes || "",
      createdAt: createdAt ? new Date(createdAt) : /* @__PURE__ */ new Date()
    });
    res.status(201).json({ success: true, expense });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});
var expenseRoutes = router8;

// backend/server/routes/report.routes.ts
import { Router as Router9 } from "express";
var router9 = Router9();
router9.get("/dashboard", authenticateToken, async (_req, res) => {
  try {
    const [sales, products, expenses, customers, suppliers] = await Promise.all([
      Sale.find().lean(),
      Product.find().lean(),
      Expense.find().lean(),
      Customer.find().lean(),
      Supplier.find().lean()
    ]);
    const isToday = (dateValue) => {
      if (!dateValue) return false;
      const d = new Date(dateValue);
      if (isNaN(d.getTime())) return false;
      const now = /* @__PURE__ */ new Date();
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    };
    const todaySales = sales.filter((s) => isToday(s.createdAt));
    const todayRevenue = todaySales.reduce((sum, s) => sum + (Number(s.grandTotal) || 0), 0);
    const todayCOGS = todaySales.reduce((sum, s) => {
      const itemsCost = (s.items || []).reduce((c, item) => {
        return c + (Number(item.totalCost) || Number(item.unitCostPrice) * Number(item.quantity) || 0);
      }, 0);
      return sum + itemsCost;
    }, 0);
    const todayGrossProfit = Math.max(0, todayRevenue - todayCOGS);
    const totalLifetimeRevenue = sales.reduce((sum, s) => sum + (Number(s.grandTotal) || 0), 0);
    const totalLifetimeCOGS = sales.reduce((sum, s) => {
      return sum + (s.items || []).reduce((c, item) => {
        return c + (Number(item.totalCost) || Number(item.unitCostPrice) * Number(item.quantity) || 0);
      }, 0);
    }, 0);
    const totalGrossProfit = Math.max(0, totalLifetimeRevenue - totalLifetimeCOGS);
    const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalNetProfit = totalGrossProfit - totalExpenses;
    const totalInventoryItems = products.reduce((sum, p) => sum + (p.currentStock || 0), 0);
    const inventoryValuationAtCost = products.reduce((sum, p) => sum + (p.currentStock || 0) * (p.costPrice || 0), 0);
    const inventoryValuationAtRetail = products.reduce((sum, p) => sum + (p.currentStock || 0) * (p.sellingPrice || 0), 0);
    const lowStockProducts = products.filter((p) => (p.currentStock || 0) <= (p.alertThreshold || 5));
    const totalCustomerReceivables = customers.reduce((sum, c) => sum + (c.currentDue || 0), 0);
    const totalSupplierPayables = suppliers.reduce((sum, s) => sum + (s.currentDue || 0), 0);
    res.json({
      success: true,
      metrics: {
        todayRevenue,
        todayGrossProfit,
        todayOrdersCount: todaySales.length,
        totalLifetimeRevenue,
        totalGrossProfit,
        totalExpenses,
        totalNetProfit,
        totalInventoryItems,
        inventoryValuationAtCost,
        inventoryValuationAtRetail,
        lowStockProducts,
        totalCustomerReceivables,
        totalSupplierPayables
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
var reportRoutes = router9;

// backend/server/routes/setting.routes.ts
import { Router as Router10 } from "express";
var router10 = Router10();
router10.get("/", async (_req, res) => {
  try {
    let settings = await ShopSettings.findOne();
    if (!settings) {
      settings = await ShopSettings.create({});
    }
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router10.put("/", authenticateToken, async (req, res) => {
  try {
    let settings = await ShopSettings.findOne();
    if (!settings) {
      settings = await ShopSettings.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }
    res.json({ success: true, settings });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});
var settingRoutes = router10;

// backend/server/index.ts
var currentDir = (() => {
  try {
    if (typeof import.meta !== "undefined" && import.meta.url) {
      return path.dirname(fileURLToPath(import.meta.url));
    }
  } catch {
  }
  return process.cwd();
})();
dotenv.config();
dotenv.config({ path: path.resolve(currentDir, "../.env") });
dotenv.config({ path: path.resolve(currentDir, "../../.env") });
var app = express();
var PORT = Number(process.env.PORT) || 5e3;
var isVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
app.set("trust proxy", 1);
app.use(cors());
app.use(express.json());
app.use((req, _res, next) => {
  const rawPath = req.query?.__path;
  if (typeof rawPath === "string") {
    const cleanPath = rawPath.replace(/^\/+/, "");
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(req.query)) {
      if (k === "__path") continue;
      if (Array.isArray(v)) {
        v.forEach((item) => qs.append(k, String(item)));
      } else if (v !== void 0) {
        qs.append(k, String(v));
      }
    }
    const queryStr = qs.toString();
    req.url = `/api/${cleanPath}${queryStr ? `?${queryStr}` : ""}`;
  }
  next();
});
var readyPromise = null;
async function ensureBackendReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await connectDB();
      await seedDatabase();
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}
app.get("/api/health", async (_req, res) => {
  let dbStatus = "connecting";
  try {
    await ensureBackendReady();
    dbStatus = "MongoDB Atlas Connected";
  } catch (err) {
    dbStatus = `Disconnected (${err?.message || "error"})`;
  }
  res.json({
    status: "online",
    service: "AURA Luxe Accessories ERP API",
    database: dbStatus,
    environment: isVercel ? "vercel-serverless" : "local-node",
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.use("/api", async (_req, res, next) => {
  try {
    await ensureBackendReady();
    next();
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "\u09A1\u09BE\u099F\u09BE\u09AC\u09C7\u099C\u09C7\u09B0 \u09B8\u09BE\u09A5\u09C7 \u09B8\u0982\u09AF\u09CB\u0997 \u0995\u09B0\u09BE \u09AF\u09BE\u099A\u09CD\u099B\u09C7 \u09A8\u09BE\u0964 \u0985\u09A8\u09C1\u0997\u09CD\u09B0\u09B9 \u0995\u09B0\u09C7 MONGO_URI \u09AF\u09BE\u099A\u09BE\u0987 \u0995\u09B0\u09C1\u09A8\u0964",
      error: err?.message
    });
  }
});
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/settings", settingRoutes);
app.get("/api/network-info", (_req, res) => {
  const interfaces = os.networkInterfaces();
  let localIp = "localhost";
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === "IPv4" && !iface.internal) {
        localIp = iface.address;
        break;
      }
    }
  }
  const httpsPort = Number(process.env.HTTPS_PORT) || 5443;
  res.json({
    localIp,
    port: PORT,
    httpsPort,
    mobilePosUrl: isVercel ? "" : `http://${localIp}:${PORT}`,
    mobileHttpsUrl: isVercel ? "" : `https://${localIp}:${httpsPort}`
  });
});
if (!isVercel) {
  const rootDistPath = path.resolve(currentDir, "../../dist");
  const legacyAdminDistPath = path.resolve(currentDir, "../admin/dist");
  const adminDistPath = fs.existsSync(rootDistPath) ? rootDistPath : legacyAdminDistPath;
  if (fs.existsSync(adminDistPath)) {
    app.use(express.static(adminDistPath));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) {
        return next();
      }
      res.sendFile(path.join(adminDistPath, "index.html"));
    });
  }
}
async function startServer() {
  try {
    await ensureBackendReady();
  } catch (err) {
    console.warn(`[MongoDB] Initial connection delayed (${err.message}). Retrying in 5s...`);
    setTimeout(async () => {
      try {
        await ensureBackendReady();
      } catch (retryErr) {
        console.error("[MongoDB] Retry error:", retryErr.message);
      }
    }, 5e3);
  }
  const interfaces = os.networkInterfaces();
  let localIp = "localhost";
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === "IPv4" && !iface.internal) {
        localIp = iface.address;
        break;
      }
    }
  }
  const HTTPS_PORT = Number(process.env.HTTPS_PORT) || 5443;
  let pems = null;
  try {
    const { default: selfsigned } = await import("selfsigned");
    pems = await selfsigned.generate(
      [
        { name: "commonName", value: localIp },
        { name: "organizationName", value: "AURA Retail ERP" }
      ],
      { days: 365 }
    );
  } catch (sslErr) {
    console.warn("[HTTPS] Self-signed certificate generation skipped:", sslErr.message);
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[API Server] Accessories Shop ERP running on port ${PORT}`);
    console.log(`[API Server] \u279C Local ERP:     http://localhost:${PORT}`);
    console.log(`[API Server] \u279C Mobile Phone:  http://${localIp}:${PORT}`);
  });
  if (pems?.private && pems?.cert) {
    try {
      https.createServer({ key: pems.private, cert: pems.cert }, app).listen(HTTPS_PORT, "0.0.0.0", () => {
        console.log(`[API Server] \u279C Secure HTTPS (Direct Live Camera): https://${localIp}:${HTTPS_PORT}`);
        console.log(`[API Server] \u279C Local HTTPS: https://localhost:${HTTPS_PORT}`);
      });
    } catch (httpsErr) {
      console.warn("[HTTPS Server] Could not start HTTPS listener:", httpsErr.message);
    }
  }
}
if (!isVercel) {
  startServer().catch((err) => {
    console.error("[API Server] Startup failed:", err);
  });
}
var index_default = app;
export {
  index_default as default,
  startServer
};
