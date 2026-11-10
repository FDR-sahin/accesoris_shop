import { 
  Product, 
  Supplier, 
  Customer, 
  Sale, 
  StockMovement, 
  Expense, 
  ShopSettings, 
  User, 
  RolePermissions 
} from '../../admin/src/types';

export const INITIAL_SETTINGS: ShopSettings = {
  shopName: 'AURA Luxe Accessories & Co.',
  tagline: 'Premium Leather, Timepieces, Sunglasses & Lifestyle Essentials',
  phone: '+880 1711-234567',
  email: 'contact@auraluxe-shop.com',
  address: 'Shop #402, Level 4, Jamuna Future Park, Kuril, Dhaka-1229',
  currency: '৳',
  vatPercentage: 5,
  lowStockThreshold: 5,
  receiptFooterNote: 'Thank you for shopping with AURA Luxe! Goods can be exchanged within 7 days with valid receipt.',
  terms: 'Exchange available within 7 days. No cash refund. Defective electronics/watches subject to brand warranty policy.'
};

export const INITIAL_USERS: User[] = [
  {
    id: 'user-01',
    name: 'Rafiqul Islam (Owner)',
    email: 'owner@auraluxe.com',
    role: 'super_admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    phone: '+880 1819-000001'
  },
  {
    id: 'user-02',
    name: 'Tamim Hasan (Manager)',
    email: 'manager@auraluxe.com',
    role: 'manager',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    phone: '+880 1712-000002'
  },
  {
    id: 'user-03',
    name: 'Sumaya Akter (Cashier)',
    email: 'cashier@auraluxe.com',
    role: 'cashier',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    phone: '+880 1913-000003'
  },
  {
    id: 'user-04',
    name: 'Kabir Hossain (Storekeeper)',
    email: 'store@auraluxe.com',
    role: 'storekeeper',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    phone: '+880 1614-000004'
  }
];

export const ROLE_DEFINITIONS: RolePermissions[] = [
  {
    role: 'super_admin',
    label: 'Super Admin (Owner)',
    description: 'Full unconstrained access to financial reports, staff roles, pricing, and system configurations.',
    permissions: [
      'pos:checkout', 'products:view', 'products:manage', 'purchases:view', 
      'purchases:create', 'inventory:adjust', 'suppliers:manage', 'customers:manage', 
      'expenses:manage', 'reports:view_financials', 'users:manage', 'settings:manage'
    ]
  },
  {
    role: 'manager',
    label: 'Store Manager',
    description: 'Manages inventory, purchases, supplier payments, cashier operations, and operational reports.',
    permissions: [
      'pos:checkout', 'products:view', 'products:manage', 'purchases:view', 
      'purchases:create', 'inventory:adjust', 'suppliers:manage', 'customers:manage', 
      'expenses:manage', 'reports:view_financials'
    ]
  },
  {
    role: 'cashier',
    label: 'Front Counter Cashier',
    description: 'Dedicated to fast POS checkouts, customer due collections, and daily shift cash registers.',
    permissions: [
      'pos:checkout', 'products:view', 'customers:manage'
    ]
  },
  {
    role: 'storekeeper',
    label: 'Inventory / Storekeeper',
    description: 'Responsible for receiving purchase shipments, tracking stock quantities, and physical stock counts.',
    permissions: [
      'products:view', 'purchases:view', 'purchases:create', 'inventory:adjust'
    ]
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-01',
    sku: 'BAG-LBR-01',
    barcode: '890123450001',
    name: 'Vintage Genuine Leather Briefcase',
    category: 'Bags & Backpacks',
    brand: 'Artisan Craft',
    description: 'Full-grain vegetable tanned leather messenger briefcase with padded 15.6" laptop compartment and brass hardware.',
    costPrice: 2800,
    sellingPrice: 4600,
    currentStock: 14,
    alertThreshold: 4,
    material: 'Full-Grain Cowhide Leather',
    warrantyPeriod: '1 Year Brand Warranty',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: '2026-09-01T10:00:00Z',
    updatedAt: '2026-10-15T12:00:00Z'
  },
  {
    id: 'prod-02',
    sku: 'WLT-ITA-02',
    barcode: '890123450002',
    name: 'Italian Slim Bifold Leather Wallet',
    category: 'Wallets & Cardholders',
    brand: 'AURA Atelier',
    description: 'Ultra-thin handcrafted Italian Nappa leather bifold with 8 card slots and currency compartment.',
    costPrice: 650,
    sellingPrice: 1250,
    currentStock: 28,
    alertThreshold: 6,
    material: 'Italian Nappa Leather',
    warrantyPeriod: '6 Months Stitching Warranty',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: '2026-09-05T10:00:00Z',
    updatedAt: '2026-10-20T14:30:00Z'
  },
  {
    id: 'prod-03',
    sku: 'BLT-REV-03',
    barcode: '890123450003',
    name: 'Reversible Dual-Tone Formal Leather Belt',
    category: 'Belts',
    brand: 'Artisan Craft',
    description: 'Solid brass twisting buckle mechanism with Black on one side and Deep Cognac Brown on reverse.',
    costPrice: 550,
    sellingPrice: 1100,
    currentStock: 22,
    alertThreshold: 5,
    material: 'Top-Grain Buffalo Leather',
    warrantyPeriod: '1 Year Warranty',
    image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: '2026-09-10T11:00:00Z',
    updatedAt: '2026-10-18T16:00:00Z'
  },
  {
    id: 'prod-04',
    sku: 'WCH-CHR-04',
    barcode: '890123450004',
    name: 'Sapphire Automatic Chronograph Watch',
    category: 'Watches',
    brand: 'Chronos Heritage',
    description: 'Exquisite automatic movement with sapphire crystal glass, 5 ATM water resistance, and leather deployment strap.',
    costPrice: 3800,
    sellingPrice: 6900,
    currentStock: 8,
    alertThreshold: 3,
    material: '316L Stainless Steel & Sapphire',
    warrantyPeriod: '2 Years Mechanism Warranty',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: '2026-09-12T14:00:00Z',
    updatedAt: '2026-10-22T09:15:00Z'
  },
  {
    id: 'prod-05',
    sku: 'SGL-POL-05',
    barcode: '890123450005',
    name: 'Aviator Polarized UV400 Sunglasses',
    category: 'Sunglasses',
    brand: 'Solaris Optics',
    description: 'Ultralight titanium frame with polarized gradient grey lenses providing 100% UV400 ray protection.',
    costPrice: 750,
    sellingPrice: 1650,
    currentStock: 18,
    alertThreshold: 5,
    material: 'Titanium & Polycarbonate',
    warrantyPeriod: '6 Months Lens Warranty',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: '2026-09-15T15:00:00Z',
    updatedAt: '2026-10-21T10:00:00Z'
  },
  {
    id: 'prod-06',
    sku: 'JWL-CUF-06',
    barcode: '890123450006',
    name: 'Minimalist Onyx Inlaid Silver Cufflinks',
    category: 'Jewelry & Cufflinks',
    brand: 'AURA Atelier',
    description: 'Polished sterling silver tone base with natural black onyx stone inlay for formal banquets and black-tie suits.',
    costPrice: 420,
    sellingPrice: 950,
    currentStock: 16,
    alertThreshold: 4,
    material: 'Rhodium Plated Brass & Onyx',
    warrantyPeriod: 'None',
    image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: '2026-09-18T12:00:00Z',
    updatedAt: '2026-10-19T11:00:00Z'
  },
  {
    id: 'prod-07',
    sku: 'TCH-MAG-07',
    barcode: '890123450007',
    name: 'MagSafe Leather Case for iPhone 15/16 Pro',
    category: 'Tech & Mobile Accessories',
    brand: 'GigaShield',
    description: 'Premium European leather case with built-in neodymium magnetic ring for ultra-fast wireless charging.',
    costPrice: 420,
    sellingPrice: 990,
    currentStock: 32,
    alertThreshold: 8,
    material: 'Genuine Leather & TPU Bumper',
    warrantyPeriod: '6 Months Warranty',
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: '2026-09-22T10:00:00Z',
    updatedAt: '2026-10-23T15:00:00Z'
  },
  {
    id: 'prod-08',
    sku: 'JWL-RNG-08',
    barcode: '890123450008',
    name: 'Matte Brushed Black Titanium Band Ring',
    category: 'Jewelry & Cufflinks',
    brand: 'Vanguard Man',
    description: 'Scratch-resistant comfort-fit titanium ring with bevelled edges. Hypoallergenic and lightweight.',
    costPrice: 320,
    sellingPrice: 780,
    currentStock: 3, // LOW STOCK ALERT
    alertThreshold: 5,
    material: 'Pure Grade-2 Titanium',
    warrantyPeriod: 'Lifetime Material Guarantee',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: '2026-09-25T11:00:00Z',
    updatedAt: '2026-10-24T09:00:00Z'
  },
  {
    id: 'prod-09',
    sku: 'WLT-CRB-09',
    barcode: '890123450009',
    name: 'Carbon Fiber RFID Blocking Cardholder',
    category: 'Wallets & Cardholders',
    brand: 'GigaShield',
    description: 'Quick-access pop-up card ejector with aircraft aluminum chassis and 3K carbon fiber skin.',
    costPrice: 390,
    sellingPrice: 890,
    currentStock: 2, // LOW STOCK ALERT
    alertThreshold: 6,
    material: 'Real Carbon Fiber & Anodized Aluminum',
    warrantyPeriod: '1 Year Mechanism Warranty',
    image: 'https://images.unsplash.com/photo-1559563458-527698bf5295?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: '2026-09-28T14:00:00Z',
    updatedAt: '2026-10-23T17:00:00Z'
  },
  {
    id: 'prod-10',
    sku: 'BAG-DUF-10',
    barcode: '890123450010',
    name: 'Waterproof Weekender Travel Duffel Bag',
    category: 'Bags & Backpacks',
    brand: 'Vanguard Man',
    description: 'High-density waxed canvas with leather trim, separate ventilated shoe compartment, and YKK zipper closures.',
    costPrice: 1950,
    sellingPrice: 3450,
    currentStock: 11,
    alertThreshold: 4,
    material: 'Waxed Canvas & Vegetable Leather',
    warrantyPeriod: '1 Year Warranty',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: '2026-10-01T10:00:00Z',
    updatedAt: '2026-10-20T16:00:00Z'
  },
  {
    id: 'prod-11',
    sku: 'SGL-VNT-11',
    barcode: '890123450011',
    name: 'Vintage Round Tortoise Shell Sunglasses',
    category: 'Sunglasses',
    brand: 'Solaris Optics',
    description: 'Retro 1960s aesthetic with handcrafted acetate frame and amber polarized lenses with anti-reflective coating.',
    costPrice: 820,
    sellingPrice: 1750,
    currentStock: 15,
    alertThreshold: 4,
    material: 'Italian Mazzucchelli Acetate',
    warrantyPeriod: '6 Months Lens Warranty',
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: '2026-10-05T12:00:00Z',
    updatedAt: '2026-10-22T14:00:00Z'
  },
  {
    id: 'prod-12',
    sku: 'ACC-WTC-12',
    barcode: '890123450012',
    name: 'Velvet Watch Travel Roll & Display Case',
    category: 'Other Accessories',
    brand: 'Chronos Heritage',
    description: 'Cushioned cylindrical 3-watch roll case lined with plush microfiber velvet and sturdy snap buttons.',
    costPrice: 650,
    sellingPrice: 1400,
    currentStock: 8,
    alertThreshold: 3,
    material: 'Saffiano PU Leather & Velvet',
    warrantyPeriod: '6 Months Warranty',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: '2026-10-08T15:00:00Z',
    updatedAt: '2026-10-21T18:00:00Z'
  }
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-01',
    name: 'Haji Nurul Huda',
    companyName: 'Apex Leathercraft & Tannery Ltd.',
    phone: '+880 1711-889900',
    email: 'sales@apexleathercraft.bd',
    address: 'Plot #12, Hazaribagh Tannery Estate, Hemayetpur, Savar',
    totalPurchased: 185000,
    totalPaid: 155000,
    currentDue: 30000,
    createdAt: '2026-08-15T10:00:00Z'
  },
  {
    id: 'sup-02',
    name: 'Mahbubur Rahman',
    companyName: 'Metro Optics & Sunglass Imports',
    phone: '+880 1912-445566',
    email: 'metrooptics.dhaka@gmail.com',
    address: 'Shop 84, Stadium Market, Baitul Mukarram, Dhaka',
    totalPurchased: 98000,
    totalPaid: 86000,
    currentDue: 12000,
    createdAt: '2026-08-20T11:00:00Z'
  },
  {
    id: 'sup-03',
    name: 'Kamrul Ahsan',
    companyName: 'Swiss Craft Horology & Timepieces',
    phone: '+880 1815-112233',
    email: 'info@swisscrafthorology.com',
    address: 'Level 2, Eastern Plaza, Hatirpool, Dhaka',
    totalPurchased: 245000,
    totalPaid: 245000,
    currentDue: 0,
    createdAt: '2026-08-25T14:00:00Z'
  },
  {
    id: 'sup-04',
    name: 'Shakil Anwar',
    companyName: 'GigaShield Tech Accessories Ltd.',
    phone: '+880 1618-998877',
    email: 'wholesale@gigashield.com.bd',
    address: 'Multiplan Center, New Elephant Road, Dhaka',
    totalPurchased: 76000,
    totalPaid: 65000,
    currentDue: 11000,
    createdAt: '2026-09-01T09:00:00Z'
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-01',
    name: 'Tanvir Ahmed',
    phone: '01712-334455',
    email: 'tanvir.engr@gmail.com',
    address: 'House 14, Road 7, Sector 3, Uttara, Dhaka',
    totalSpent: 18400,
    currentDue: 2500, // Due balance
    totalOrders: 4,
    lastPurchaseDate: '2026-10-22T16:30:00Z',
    createdAt: '2026-09-10T11:00:00Z'
  },
  {
    id: 'cust-02',
    name: 'Nadia Rahman',
    phone: '01819-776655',
    email: 'nadia.designs@yahoo.com',
    address: 'Block C, Bashundhara R/A, Dhaka',
    totalSpent: 12900,
    currentDue: 0,
    totalOrders: 3,
    lastPurchaseDate: '2026-10-23T14:15:00Z',
    createdAt: '2026-09-15T12:00:00Z'
  },
  {
    id: 'cust-03',
    name: 'Farhan Karim',
    phone: '01911-223344',
    email: 'farhan.k@outlook.com',
    address: 'Dhanmondi 27, Dhaka',
    totalSpent: 8700,
    currentDue: 1200, // Due balance
    totalOrders: 2,
    lastPurchaseDate: '2026-10-20T17:45:00Z',
    createdAt: '2026-09-20T10:00:00Z'
  },
  {
    id: 'cust-04',
    name: 'Saima Chowdhury',
    phone: '01678-554433',
    email: 'saima.chowdhury@bdmail.com',
    address: 'Gulshan 2, Dhaka',
    totalSpent: 21500,
    currentDue: 0,
    totalOrders: 5,
    lastPurchaseDate: '2026-10-24T09:30:00Z',
    createdAt: '2026-09-05T15:00:00Z'
  }
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp-01',
    voucherNumber: 'VCH-2026-001',
    category: 'Shop Rent',
    title: 'October 2026 Shop Rent (Jamuna Future Park)',
    amount: 35000,
    paymentMethod: 'BANK_TRANSFER',
    recordedBy: 'Rafiqul Islam (Owner)',
    notes: 'Paid via Eastern Bank Account to Mall Authority',
    createdAt: '2026-10-01T10:00:00Z'
  },
  {
    id: 'exp-02',
    voucherNumber: 'VCH-2026-002',
    category: 'Electricity & Utilities',
    title: 'September Electricity & AC Service Charge',
    amount: 8500,
    paymentMethod: 'BKASH',
    recordedBy: 'Tamim Hasan (Manager)',
    notes: 'Paid via bKash Merchant payment',
    createdAt: '2026-10-05T11:30:00Z'
  },
  {
    id: 'exp-03',
    voucherNumber: 'VCH-2026-003',
    category: 'Packaging & Bags',
    title: '500 Pcs Luxury Matte Laminated Shopping Bags',
    amount: 6000,
    paymentMethod: 'CASH',
    recordedBy: 'Tamim Hasan (Manager)',
    notes: 'Printed gold foil logo bags from Arambagh press',
    createdAt: '2026-10-12T14:00:00Z'
  },
  {
    id: 'exp-04',
    voucherNumber: 'VCH-2026-004',
    category: 'Staff Refreshment & Snacks',
    title: 'Staff Afternoon Tea, Snacks & Drinking Water',
    amount: 1450,
    paymentMethod: 'CASH',
    recordedBy: 'Sumaya Akter (Cashier)',
    notes: 'Weekly store pantry supplies',
    createdAt: '2026-10-18T16:00:00Z'
  }
];

export const INITIAL_SALES: Sale[] = [
  {
    id: 'sale-01',
    invoiceNumber: 'INV-2026-1001',
    cashierId: 'user-03',
    cashierName: 'Sumaya Akter',
    customerId: 'cust-01',
    customerName: 'Tanvir Ahmed',
    customerPhone: '01712-334455',
    items: [
      {
        productId: 'prod-01',
        sku: 'BAG-LBR-01',
        barcode: '890123450001',
        productName: 'Vintage Genuine Leather Briefcase',
        category: 'Bags & Backpacks',
        quantity: 1,
        unitCostPrice: 2800,
        unitSellingPrice: 4600,
        unitDiscount: 200,
        totalPrice: 4400,
        totalCost: 2800
      },
      {
        productId: 'prod-02',
        sku: 'WLT-ITA-02',
        barcode: '890123450002',
        productName: 'Italian Slim Bifold Leather Wallet',
        category: 'Wallets & Cardholders',
        quantity: 1,
        unitCostPrice: 650,
        unitSellingPrice: 1250,
        unitDiscount: 50,
        totalPrice: 1200,
        totalCost: 650
      }
    ],
    subtotal: 5850,
    discountTotal: 250,
    vatRate: 5,
    vatAmount: 280,
    grandTotal: 5880,
    paidAmount: 3380,
    dueAmount: 2500, // Partial payment due
    paymentMethod: 'BKASH',
    notes: 'Regular customer. Remaining ৳2500 added to account ledger.',
    createdAt: '2026-10-22T16:30:00Z'
  },
  {
    id: 'sale-02',
    invoiceNumber: 'INV-2026-1002',
    cashierId: 'user-03',
    cashierName: 'Sumaya Akter',
    customerId: 'cust-02',
    customerName: 'Nadia Rahman',
    customerPhone: '01819-776655',
    items: [
      {
        productId: 'prod-05',
        sku: 'SGL-POL-05',
        barcode: '890123450005',
        productName: 'Aviator Polarized UV400 Sunglasses',
        category: 'Sunglasses',
        quantity: 1,
        unitCostPrice: 750,
        unitSellingPrice: 1650,
        unitDiscount: 0,
        totalPrice: 1650,
        totalCost: 750
      }
    ],
    subtotal: 1650,
    discountTotal: 0,
    vatRate: 5,
    vatAmount: 82.5,
    grandTotal: 1732,
    paidAmount: 1732,
    dueAmount: 0,
    paymentMethod: 'CARD',
    notes: 'City Bank Visa POS',
    createdAt: '2026-10-23T14:15:00Z'
  },
  {
    id: 'sale-03',
    invoiceNumber: 'INV-2026-1003',
    cashierId: 'user-03',
    cashierName: 'Sumaya Akter',
    customerId: 'cust-04',
    customerName: 'Saima Chowdhury',
    customerPhone: '01678-554433',
    items: [
      {
        productId: 'prod-04',
        sku: 'WCH-CHR-04',
        barcode: '890123450004',
        productName: 'Sapphire Automatic Chronograph Watch',
        category: 'Watches',
        quantity: 1,
        unitCostPrice: 3800,
        unitSellingPrice: 6900,
        unitDiscount: 400,
        totalPrice: 6500,
        totalCost: 3800
      }
    ],
    subtotal: 6900,
    discountTotal: 400,
    vatRate: 5,
    vatAmount: 325,
    grandTotal: 6825,
    paidAmount: 6825,
    dueAmount: 0,
    paymentMethod: 'CASH',
    notes: 'Cash invoice completed.',
    createdAt: '2026-10-24T09:30:00Z'
  }
];

export const INITIAL_STOCK_MOVEMENTS: StockMovement[] = [
  {
    id: 'sm-01',
    productId: 'prod-01',
    productName: 'Vintage Genuine Leather Briefcase',
    sku: 'BAG-LBR-01',
    type: 'PURCHASE_RECEIVE',
    quantityDelta: 15,
    balanceAfter: 15,
    referenceId: 'PO-2026-001',
    unitCost: 2800,
    performedBy: 'Kabir Hossain',
    createdAt: '2026-09-01T10:00:00Z'
  },
  {
    id: 'sm-02',
    productId: 'prod-01',
    productName: 'Vintage Genuine Leather Briefcase',
    sku: 'BAG-LBR-01',
    type: 'POS_SALE',
    quantityDelta: -1,
    balanceAfter: 14,
    referenceId: 'INV-2026-1001',
    unitCost: 2800,
    performedBy: 'Sumaya Akter',
    createdAt: '2026-10-22T16:30:00Z'
  },
  {
    id: 'sm-03',
    productId: 'prod-02',
    productName: 'Italian Slim Bifold Leather Wallet',
    sku: 'WLT-ITA-02',
    type: 'PURCHASE_RECEIVE',
    quantityDelta: 30,
    balanceAfter: 30,
    referenceId: 'PO-2026-001',
    unitCost: 650,
    performedBy: 'Kabir Hossain',
    createdAt: '2026-09-05T10:00:00Z'
  },
  {
    id: 'sm-04',
    productId: 'prod-02',
    productName: 'Italian Slim Bifold Leather Wallet',
    sku: 'WLT-ITA-02',
    type: 'POS_SALE',
    quantityDelta: -1,
    balanceAfter: 29,
    referenceId: 'INV-2026-1001',
    unitCost: 650,
    performedBy: 'Sumaya Akter',
    createdAt: '2026-10-22T16:30:00Z'
  },
  {
    id: 'sm-05',
    productId: 'prod-02',
    productName: 'Italian Slim Bifold Leather Wallet',
    sku: 'WLT-ITA-02',
    type: 'DAMAGE_LOSS',
    quantityDelta: -1,
    balanceAfter: 28,
    referenceId: 'ADJ-2026-01',
    reason: 'Deep scratch on leather during showcase display',
    performedBy: 'Tamim Hasan',
    createdAt: '2026-10-23T11:00:00Z'
  },
  {
    id: 'sm-06',
    productId: 'prod-04',
    productName: 'Sapphire Automatic Chronograph Watch',
    sku: 'WCH-CHR-04',
    type: 'POS_SALE',
    quantityDelta: -1,
    balanceAfter: 8,
    referenceId: 'INV-2026-1003',
    unitCost: 3800,
    performedBy: 'Sumaya Akter',
    createdAt: '2026-10-24T09:30:00Z'
  }
];
