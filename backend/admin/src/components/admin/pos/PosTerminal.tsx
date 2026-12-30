import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import { CartItem, Product, PaymentMethod, AccessoryCategory, Sale } from '../../../types';
import { 
  Camera, 
  Search, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  CheckCircle2, 
  Receipt,
  Smartphone,
  Tag,
  Barcode,
  Info,
  Percent,
  Coins,
  CreditCard,
  X,
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { PosInvoiceModal } from './PosInvoiceModal';
import { CameraBarcodeScanner } from './CameraBarcodeScanner';
import { BarcodeTagModal } from '../products/BarcodeTagModal';
import { PhoneConnectModal } from './PhoneConnectModal';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { generateBarcodeSvg } from '../../../utils/barcode';
import { matchProductBarcode } from '../../../utils/barcodeDecoder';
import { adminApi } from '../../../services/api';

const SIMPLE_CATEGORIES: (AccessoryCategory | 'ALL')[] = [
  'ALL',
  'Soap & Body Care',
  'Facewash & Skincare',
  'Cosmetics & Beauty',
  'Perfumes & Deodorants',
  'Grocery & Daily Needs',
  'Sunglasses',
  'Bags & Backpacks',
  'Wallets & Cardholders',
  'Watches',
  'Belts',
  'Tech & Mobile Accessories',
  'Other Accessories',
];

export const PosTerminal: React.FC = () => {
  const { products, checkoutPOS, saveProduct, settings, formatMoney, lang, addToast, hasPermission } = useApp();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<AccessoryCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeGunInput, setBarcodeGunInput] = useState('');
  const barcodeGunRef = useRef<HTMLInputElement>(null);

  // Bill options
  const [discountType, setDiscountType] = useState<'flat' | 'percent'>('flat');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [vatRate, setVatRate] = useState<number>(0);
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [cashReceived, setCashReceived] = useState<number>(0);

  // Navigation
  const [mobileTab, setMobileTab] = useState<'items' | 'cart'>('items');

  // Modals
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);
  const [completedSaleExtra, setCompletedSaleExtra] = useState<{ cashReceived?: number; changeDue?: number } | undefined>(undefined);
  const [isCameraScannerOpen, setIsCameraScannerOpen] = useState(false);
  const [isPhoneConnectOpen, setIsPhoneConnectOpen] = useState(false);
  const [isBarcodeTagModalOpen, setIsBarcodeTagModalOpen] = useState(false);
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);

  // Quick-add unknown scanned product right at POS
  const [quickAddDraft, setQuickAddDraft] = useState<{
    barcode: string;
    name: string;
    brand: string;
    category: AccessoryCategory;
    costPrice: number;
    sellingPrice: number;
    currentStock: number;
    image: string;
    note?: string;
  } | null>(null);
  const [isQuickSaving, setIsQuickSaving] = useState(false);

  const canManageProducts = hasPermission('products:manage');

  const canViewCost = hasPermission('reports:view_financials');

  // Audio Beep
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1450, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } catch {}

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(80);
      } catch {}
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      if (!p.isActive) return false;
      if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.barcode.includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, selectedCategory, searchQuery]);

  const addToCart = (product: Product) => {
    if (product.currentStock <= 0) {
      addToast('error', 'স্টক শেষ', `"${product.name}" এর কোনো স্টক অবশিষ্ট নেই।`);
      return;
    }

    playBeep();

    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.currentStock) {
          addToast('warning', 'স্টক লিমিট', `স্টকে মাত্র ${product.currentStock} পিস আছে।`);
          return prev;
        }
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.unitPrice }
            : item
        );
      } else {
        return [
          ...prev,
          {
            product,
            quantity: 1,
            unitPrice: product.sellingPrice,
            discount: 0,
            total: product.sellingPrice,
          },
        ];
      }
    });

    addToast('success', 'কার্টে যোগ হয়েছে', `${product.name} (৳${product.sellingPrice})`);
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => {
      return prev
        .map(item => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            if (newQty > item.product.currentStock) {
              addToast('warning', 'স্টক লিমিট', `স্টকে মাত্র ${item.product.currentStock} পিস আছে।`);
              return item;
            }
            return {
              ...item,
              quantity: newQty,
              total: newQty * item.unitPrice,
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setCustomerPhone('');
    setDiscountValue(0);
    setCashReceived(0);
  };

  const openQuickAddWithBarcode = async (rawCode: string) => {
    const code = rawCode.trim();
    if (!code) return;

    const cleanTail = code.replace(/[^a-zA-Z0-9]/g, '').slice(-5) || Math.floor(1000 + Math.random() * 9000);
    setQuickAddDraft({
      barcode: code,
      name: '',
      brand: '',
      category: 'Soap & Body Care',
      costPrice: 0,
      sellingPrice: 0,
      currentStock: 12,
      image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80',
      note: 'অনলাইন ডাটাবেজ খোঁজা হচ্ছে...',
    });

    try {
      const res = await adminApi.lookupBarcode(code);
      if (res.foundInShop && res.product) {
        setQuickAddDraft(null);
        addToCart(res.product);
        return;
      }
      const s = res.suggestion;
      const validCat = SIMPLE_CATEGORIES.includes(s?.category as AccessoryCategory)
        ? (s?.category as AccessoryCategory)
        : 'Soap & Body Care';

      setQuickAddDraft(prev => prev ? {
        ...prev,
        name: s?.name || prev.name,
        brand: s?.brand || prev.brand,
        category: validCat,
        image: s?.image || prev.image,
        note: res.foundOnline && s?.name
          ? `🌐 অনলাইন থেকে পাওয়া গেছে: ${s.name} — দাম লিখে সেভ করুন!`
          : `📦 বারকোড (${code}) রেডি! শুধু নাম ও দাম লিখে সেভ করলেই কার্টে যোগ হবে।`,
      } : null);
    } catch {
      setQuickAddDraft(prev => prev ? {
        ...prev,
        note: `📦 বারকোড (${code}) রেডি! নাম, দাম ও স্টক লিখে সেভ করুন।`,
      } : null);
    }
  };

  const handleQuickAddSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAddDraft || !quickAddDraft.name.trim() || quickAddDraft.sellingPrice <= 0) {
      addToast('warning', 'তথ্য দিন', 'পণ্যের নাম এবং বিক্রয়মূল্য (MRP) অবশ্যই দিতে হবে।');
      return;
    }

    try {
      setIsQuickSaving(true);
      const cleanTail = quickAddDraft.barcode.replace(/[^a-zA-Z0-9]/g, '').slice(-5) || Math.floor(1000 + Math.random() * 9000);
      const saved = await saveProduct({
        sku: `PRD-${cleanTail}-${Math.floor(10 + Math.random() * 89)}`,
        barcode: quickAddDraft.barcode,
        name: quickAddDraft.name.trim(),
        brand: quickAddDraft.brand.trim() || 'Branded',
        category: quickAddDraft.category,
        costPrice: Number(quickAddDraft.costPrice) || 0,
        sellingPrice: Number(quickAddDraft.sellingPrice) || 0,
        currentStock: Math.max(1, Number(quickAddDraft.currentStock) || 1),
        alertThreshold: 5,
        image: quickAddDraft.image,
        isActive: true,
      });

      setQuickAddDraft(null);
      addToCart(saved);
    } catch (err: any) {
      addToast('error', 'সেভ হয়নি', err.message || 'পণ্যটি সেভ করা যায়নি।');
    } finally {
      setIsQuickSaving(false);
    }
  };

  // Barcode Gun KeyDown Handler
  const handleBarcodeGunKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const code = barcodeGunInput.trim();
      if (!code) return;

      const matched = matchProductBarcode(products, code);

      if (matched) {
        addToCart(matched);
        setBarcodeGunInput('');
      } else if (canManageProducts) {
        setBarcodeGunInput('');
        openQuickAddWithBarcode(code);
      } else {
        addToast('warning', 'পণ্য পাওয়া যায়নি', `"${code}" বারকোডের কোনো পণ্য পাওয়া যায়নি।`);
      }
    }
  };

  // Global Hardware Barcode Gun Listener
  // Automatically detects rapid keystrokes from USB/Wireless barcode scanners
  // anywhere on the screen, without requiring focus on any input field!
  useEffect(() => {
    let buffer = '';
    let lastKeyTime = Date.now();

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (quickAddDraft || inspectProduct) return;

      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      const isInput = tagName === 'input' || tagName === 'textarea' || tagName === 'select';
      const isBarcodeSpecific = target === barcodeGunRef.current;

      if (isInput && !isBarcodeSpecific) {
        return;
      }

      const now = Date.now();
      if (now - lastKeyTime > 80) {
        buffer = '';
      }
      lastKeyTime = now;

      if (e.key === 'Enter') {
        const cleanBuffer = buffer.trim();
        if (cleanBuffer.length >= 3) {
          e.preventDefault();
          const matched = matchProductBarcode(products, cleanBuffer);
          if (matched) {
            addToCart(matched);
            setBarcodeGunInput('');
          } else if (canManageProducts) {
            setBarcodeGunInput('');
            openQuickAddWithBarcode(cleanBuffer);
          } else {
            addToast('warning', 'পণ্য পাওয়া যায়নি', `"${cleanBuffer}" বারকোডের পণ্য পাওয়া যায়নি।`);
          }
          buffer = '';
        }
      } else if (e.key.length === 1) {
        buffer += e.key;
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [products, addToCart, addToast, canManageProducts, quickAddDraft, inspectProduct]);

  // Calculations
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.total, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (discountValue <= 0) return 0;
    if (discountType === 'percent') {
      return Math.round((subtotal * Math.min(100, discountValue)) / 100);
    }
    return Math.min(subtotal, discountValue);
  }, [subtotal, discountType, discountValue]);

  const netBeforeVat = Math.max(0, subtotal - discountAmount);
  const vatAmount = Math.round((netBeforeVat * vatRate) / 100);
  const grandTotal = netBeforeVat + vatAmount;

  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Cash Change calculation
  const changeDue = Math.max(0, cashReceived - grandTotal);
  const remainingDue = Math.max(0, grandTotal - cashReceived);

  // Auto sync cash received to grandTotal if not touched
  useEffect(() => {
    if (paymentMethod !== 'CASH') {
      setCashReceived(grandTotal);
    }
  }, [grandTotal, paymentMethod]);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      addToast('warning', 'কার্ট খালি', 'অনুগ্রহ করে প্রথমে পণ্য সিলেক্ট বা স্ক্যান করুন।');
      return;
    }

    try {
      const salePaidAmount = paymentMethod === 'CASH' && cashReceived > 0 
        ? Math.min(grandTotal, cashReceived) 
        : grandTotal;

      const sale = await checkoutPOS({
        cartItems: cart,
        customerName: customerPhone ? `কাস্টমার (${customerPhone})` : 'কাউন্টার ক্রেতা',
        customerPhone: customerPhone,
        paidAmount: salePaidAmount,
        paymentMethod: paymentMethod,
        notes: 'সুপারশপ কাউন্টার সেল',
        orderDiscount: discountAmount,
        vatRate: vatRate,
      });

      setCompletedSale(sale);
      setCompletedSaleExtra({
        cashReceived: paymentMethod === 'CASH' ? cashReceived : grandTotal,
        changeDue: paymentMethod === 'CASH' ? changeDue : 0,
      });

      clearCart();
      setMobileTab('items');
    } catch {}
  };

  return (
    <div className="h-full min-h-0 flex flex-col lg:flex-row overflow-hidden bg-slate-100">
      
      {/* মোবাইল ট্যাব সুইচার (< lg) */}
      <div className="lg:hidden shrink-0 flex items-center justify-between px-3 py-2 bg-white border-b border-slate-200 shadow-2xs">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMobileTab('items')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              mobileTab === 'items' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 bg-slate-100'
            }`}
          >
            ১. পণ্য ({filteredProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('cart')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              mobileTab === 'cart' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 bg-slate-100'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>২. বিল ও মেমো ({totalItemsCount})</span>
          </button>
        </div>

        <span className="font-mono font-black text-blue-600 text-sm">
          {formatMoney(grandTotal)}
        </span>
      </div>

      {/* বাম পাশ: পণ্য তালিকা ও স্ক্যানার সেকশন */}
      <div className={`flex-1 min-h-0 flex flex-col min-w-0 p-2.5 sm:p-4 lg:border-r border-slate-200 overflow-hidden ${
        mobileTab === 'items' ? 'flex' : 'hidden lg:flex'
      }`}>
        
        {/* সুপারশপ স্ক্যান ও অ্যাকশন বার */}
        <div className="grid grid-cols-12 gap-2 mb-2.5 shrink-0">
          
          {/* Camera Scanner Button (Top priority on mobile) */}
          <div className="col-span-8 sm:col-span-4 sm:order-2">
            <button
              type="button"
              onClick={() => setIsCameraScannerOpen(true)}
              className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 active:scale-98 transition-all cursor-pointer"
            >
              <Camera className="h-4 w-4" />
              <span>📷 ক্যামেরা দিয়ে স্ক্যান</span>
            </button>
          </div>

          {/* Sticker Print Modal Button */}
          <div className="col-span-4 sm:col-span-2 sm:order-3 flex">
            <button
              type="button"
              onClick={() => setIsBarcodeTagModalOpen(true)}
              className="w-full py-2.5 px-2 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-2xs"
              title="পণ্যের গায়ে লাগানোর বারকোড স্টিকার প্রিন্ট করুন"
            >
              <Tag className="h-3.5 w-3.5 text-slate-500" />
              <span>🏷️ স্টিকার</span>
            </button>
          </div>

          {/* Hardware Barcode Gun Input (Instant scan) */}
          <div className="col-span-12 sm:col-span-6 sm:order-1 relative">
            <Barcode className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              ref={barcodeGunRef}
              type="text"
              placeholder="বারকোড গান দিয়ে স্ক্যান বা কোড লিখুন (Enter)..."
              value={barcodeGunInput}
              onChange={e => setBarcodeGunInput(e.target.value)}
              onKeyDown={handleBarcodeGunKeyDown}
              className="w-full pl-10 pr-3 py-2 text-sm sm:text-xs font-mono font-bold rounded-2xl border-2 border-blue-500/30 bg-white text-slate-900 shadow-2xs focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        {/* সার্চ বক্স ও ক্যাটাগরি ফিল্টার */}
        <div className="bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-2xs mb-3 space-y-2">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="পণ্য খুঁজুন (নাম, SKU বা ক্যাটাগরি)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* ক্যাটাগরি পিলস */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            {SIMPLE_CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat === 'ALL' ? 'সব পণ্য' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* পণ্যের গ্রিড (ক্লিক করলেই সরাসরি কার্টে যোগ হবে) */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {filteredProducts.map(p => {
              const isOut = p.currentStock <= 0;
              return (
                <div
                  key={p.id}
                  className={`p-2.5 bg-white rounded-2xl border border-slate-200 shadow-2xs transition-all flex flex-col justify-between relative group ${
                    isOut
                      ? 'opacity-50 bg-slate-50'
                      : 'hover:border-blue-500 hover:shadow-md'
                  }`}
                >
                  {/* Info Icon Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInspectProduct(p);
                    }}
                    className="absolute top-3.5 right-3.5 z-10 p-1 rounded-full bg-white/90 text-slate-500 hover:text-blue-600 hover:bg-white shadow cursor-pointer"
                    title="পণ্যের বিস্তারিত তথ্য দেখুন"
                  >
                    <Info className="h-3.5 w-3.5" />
                  </button>

                  <div
                    onClick={() => !isOut && addToCart(p)}
                    className="cursor-pointer"
                  >
                    <div className="aspect-square w-full rounded-xl bg-slate-100 overflow-hidden mb-2 relative">
                      <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                      <span className={`absolute bottom-1 right-1 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                        isOut ? 'bg-rose-600 text-white' : 'bg-slate-900/80 text-white'
                      }`}>
                        {isOut ? 'স্টক নেই' : `স্টক: ${p.currentStock}`}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-900 truncate" title={p.name}>
                        {p.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {p.sku}
                      </p>
                      <p className="text-sm font-black text-blue-600 font-mono mt-0.5">
                        {formatMoney(p.sellingPrice)}
                      </p>
                    </div>
                  </div>

                  {/* 1-Click Add Button */}
                  <button
                    type="button"
                    onClick={() => !isOut && addToCart(p)}
                    disabled={isOut}
                    className="mt-2 w-full py-1.5 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-40"
                  >
                    <Plus className="h-3 w-3" />
                    <span>কার্টে নিন</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* মোবাইল বটম কার্ট বার */}
        {cart.length > 0 && (
          <div className="lg:hidden mt-2 pt-2 border-t border-slate-200">
            <button
              onClick={() => setMobileTab('cart')}
              className="w-full py-3 px-4 rounded-2xl bg-blue-600 text-white font-bold text-xs flex items-center justify-between shadow-lg cursor-pointer"
            >
              <span>কার্ট দেখুন ({totalItemsCount} পিস)</span>
              <span className="font-mono text-sm">{formatMoney(grandTotal)}</span>
            </button>
          </div>
        )}
      </div>

      {/* ডান পাশ: সুপারশপ ক্যাশ মেমো / বিলিং স্লিপ */}
      <div className={`w-full lg:w-[410px] flex-1 lg:flex-none min-h-0 bg-white border-t lg:border-t-0 flex flex-col justify-between shadow-xl overflow-y-auto lg:overflow-hidden ${
        mobileTab === 'cart' ? 'flex' : 'hidden lg:flex'
      }`}>
        
        {/* কার্ট হেডার */}
        <div className="p-3 sm:p-3.5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between shrink-0 sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-emerald-400" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider">
              ক্যাশ মেমো / ইনভয়েস ({totalItemsCount} পিস)
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileTab('items')}
              className="lg:hidden text-[11px] font-bold text-blue-300 hover:text-white cursor-pointer"
            >
              + আরও পণ্য
            </button>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-rose-300 hover:text-rose-100 underline cursor-pointer"
              >
                সব মুছুন
              </button>
            )}
          </div>
        </div>

        {/* কার্টের আইটেমসমূহ */}
        <div className="lg:flex-1 lg:overflow-y-auto p-3 space-y-2 shrink-0">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-10 lg:py-16 text-center">
              <ShoppingBag className="h-12 w-12 text-slate-200 mb-2" />
              <p className="text-xs font-bold text-slate-600">কার্ট ও স্লিপ খালি আছে</p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-[220px]">
                বারকোড স্ক্যান করুন বা যেকোনো পণ্যে চাপ দিয়ে কার্টে যুক্ত করুন।
              </p>
            </div>
          ) : (
            cart.map(item => (
              <div
                key={item.product.id}
                className="p-2.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2 shadow-2xs"
              >
                <div className="min-w-0 flex-1">
                  <h5 className="text-xs font-bold text-slate-900 truncate">
                    {item.product.name}
                  </h5>
                  <div className="flex items-center gap-2 text-[11px] mt-0.5">
                    <span className="font-mono text-blue-600 font-bold">
                      {formatMoney(item.unitPrice)}
                    </span>
                    <span className="text-slate-400 text-[10px]">
                      (স্টক: {item.product.currentStock})
                    </span>
                  </div>
                </div>

                {/* পরিমাণ পরিবর্তন (+ / -) */}
                <div className="flex items-center border border-slate-300 rounded-xl bg-white shadow-2xs">
                  <button
                    onClick={() => updateQuantity(item.product.id, -1)}
                    className="p-1 hover:bg-slate-100 text-slate-600 cursor-pointer rounded-l-xl"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="px-2 text-xs font-bold font-mono text-slate-900">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.product.id, 1)}
                    className="p-1 hover:bg-slate-100 text-slate-600 cursor-pointer rounded-r-xl"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <div className="text-right min-w-[65px]">
                  <span className="text-xs font-bold font-mono text-slate-900 block">
                    {formatMoney(item.total)}
                  </span>
                </div>

                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* সুপারশপ বিলিং, ডিসকাউন্ট ও ক্যাশ পেমেন্ট প্যানেল */}
        <div className="p-3 sm:p-3.5 border-t border-slate-200 bg-slate-50 space-y-2.5 shrink-0">
          
          {/* ডিসকাউন্ট ও ভ্যাট সেকশন */}
          <div className="grid grid-cols-2 gap-2">
            
            {/* ডিসকাউন্ট / ছাড় */}
            <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-slate-600 uppercase">ছাড় / Discount:</span>
                <div className="flex gap-1 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setDiscountType('flat')}
                    className={`px-1.5 py-0.5 rounded ${discountType === 'flat' ? 'bg-blue-600 text-white font-bold' : 'text-slate-500'}`}
                  >
                    ৳
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiscountType('percent')}
                    className={`px-1.5 py-0.5 rounded ${discountType === 'percent' ? 'bg-blue-600 text-white font-bold' : 'text-slate-500'}`}
                  >
                    %
                  </button>
                </div>
              </div>
              <input
                type="number"
                min="0"
                placeholder="০"
                value={discountValue || ''}
                onChange={e => setDiscountValue(Number(e.target.value) || 0)}
                className="w-full text-xs font-mono font-bold px-2 py-1 rounded-lg border border-slate-200 bg-slate-50"
              />
            </div>

            {/* ভ্যাট / VAT */}
            <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                ভ্যাট / VAT (%):
              </span>
              <div className="flex gap-1">
                {[0, 5, 7.5].map(v => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVatRate(v)}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold font-mono border transition-colors ${
                      vatRate === v
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {v}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* কাস্টমার ফোন নম্বর */}
          <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-500 whitespace-nowrap">ক্রেতার ফোন:</span>
            <input
              type="text"
              placeholder="017xxxxxxxx (ঐচ্ছিক)"
              value={customerPhone}
              onChange={e => setCustomerPhone(e.target.value)}
              className="flex-1 text-xs px-2 py-0.5 border-none focus:outline-none font-mono"
            />
          </div>

          {/* পেমেন্ট মাধ্যম নির্বাচন */}
          <div className="grid grid-cols-4 gap-1 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setPaymentMethod('CASH')}
              className={`py-1.5 rounded-xl border text-center transition-colors ${
                paymentMethod === 'CASH'
                  ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              💵 ক্যাশ
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('BKASH')}
              className={`py-1.5 rounded-xl border text-center transition-colors ${
                paymentMethod === 'BKASH'
                  ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              📱 বিকাশ
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('NAGAD')}
              className={`py-1.5 rounded-xl border text-center transition-colors ${
                paymentMethod === 'NAGAD'
                  ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              📱 নগদ
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('CARD')}
              className={`py-1.5 rounded-xl border text-center transition-colors ${
                paymentMethod === 'CARD'
                  ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              💳 কার্ড
            </button>
          </div>

          {/* বিল সামারি স্লিপ */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 space-y-1 text-xs font-mono">
            <div className="flex justify-between text-slate-500 text-[11px]">
              <span>সাবটোটাল (Subtotal):</span>
              <span>{formatMoney(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-rose-600 font-bold text-[11px]">
                <span>ছাড় / Discount:</span>
                <span>-{formatMoney(discountAmount)}</span>
              </div>
            )}
            {vatAmount > 0 && (
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>ভ্যাট / VAT ({vatRate}%):</span>
                <span>+{formatMoney(vatAmount)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-1.5 border-t border-slate-200 text-sm font-black text-slate-900">
              <span className="font-sans">সর্বমোট প্রদেয় বিল:</span>
              <span className="text-base text-blue-600 font-mono">{formatMoney(grandTotal)}</span>
            </div>

            {/* ক্যাশ ফেরত ক্যালকুলেটর (যদি ক্যাশ হয়) */}
            {paymentMethod === 'CASH' && (
              <div className="pt-2 border-t border-dashed border-slate-200 space-y-1.5 font-sans">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-600">ক্রেতা কত টাকা দিয়েছেন:</span>
                  <input
                    type="number"
                    min="0"
                    placeholder={String(grandTotal)}
                    value={cashReceived || ''}
                    onChange={e => setCashReceived(Number(e.target.value) || 0)}
                    className="w-28 text-right text-xs font-mono font-bold px-2 py-1 rounded-lg border border-slate-300 bg-white"
                  />
                </div>

                {/* Quick Cash Chips */}
                <div className="flex gap-1 overflow-x-auto text-[10px] font-mono font-bold">
                  <button
                    type="button"
                    onClick={() => setCashReceived(grandTotal)}
                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
                  >
                    হুবহু
                  </button>
                  {[100, 500, 1000, 2000].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setCashReceived(amt)}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
                    >
                      ৳{amt}
                    </button>
                  ))}
                </div>

                {/* Change Due Highlight */}
                {cashReceived >= grandTotal && cashReceived > 0 ? (
                  <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800">ক্রেতাকে ফেরত দিন (Change):</span>
                    <span className="text-sm font-black text-emerald-700 font-mono">{formatMoney(changeDue)}</span>
                  </div>
                ) : cashReceived < grandTotal && cashReceived > 0 ? (
                  <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-800">বাকি টাকা (Due):</span>
                    <span className="text-sm font-black text-amber-700 font-mono">{formatMoney(remainingDue)}</span>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {/* প্রধান বিক্রি বাটন */}
          <button
            type="button"
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className={`w-full py-3.5 px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-98 cursor-pointer ${
              cart.length === 0
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30'
            }`}
          >
            <Receipt className="h-5 w-5" />
            <span>✅ বিক্রি সম্পন্ন ও মেমো প্রিন্ট ({formatMoney(grandTotal)})</span>
          </button>
        </div>
      </div>

      {/* Product Details Quick View Modal */}
      {inspectProduct && (
        <Modal
          isOpen={!!inspectProduct}
          onClose={() => setInspectProduct(null)}
          title="পণ্যের বিস্তারিত বিবরণ"
          subtitle={inspectProduct.name}
          size="md"
          footer={
            <div className="flex justify-end gap-2 w-full">
              <Button variant="outline" size="sm" onClick={() => setInspectProduct(null)}>
                বন্ধ করুন
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={<Plus className="h-4 w-4" />}
                onClick={() => {
                  addToCart(inspectProduct);
                  setInspectProduct(null);
                }}
                disabled={inspectProduct.currentStock <= 0}
                className="bg-blue-600 hover:bg-blue-700"
              >
                কার্টে যোগ করুন ({formatMoney(inspectProduct.sellingPrice)})
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="aspect-video w-full rounded-2xl bg-slate-100 overflow-hidden border border-slate-200">
              <img src={inspectProduct.image} alt={inspectProduct.name} className="w-full h-full object-cover" />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold block uppercase">বিক্রয়মূল্য (MRP):</span>
                <span className="text-base font-black text-blue-600 font-mono mt-0.5 block">{formatMoney(inspectProduct.sellingPrice)}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold block uppercase">বর্তমান স্টক:</span>
                <span className={`text-base font-black font-mono mt-0.5 block ${inspectProduct.currentStock <= 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                  {inspectProduct.currentStock} পিস
                </span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">ক্যাটেগরি:</span>
                <span className="font-bold text-slate-800">{inspectProduct.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">SKU নম্বর:</span>
                <span className="font-mono font-bold text-slate-800">{inspectProduct.sku}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">বারকোড:</span>
                <span className="font-mono font-bold text-slate-800">{inspectProduct.barcode}</span>
              </div>
              {canViewCost && (
                <div className="flex justify-between">
                  <span className="text-slate-500">কেনা মূল্য (Cost):</span>
                  <span className="font-mono text-slate-700">{formatMoney(inspectProduct.costPrice)}</span>
                </div>
              )}
            </div>

            {/* Barcode Vector Preview */}
            <div className="text-center pt-2 border-t border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">আসল বারকোড:</span>
              <div 
                className="flex justify-center"
                dangerouslySetInnerHTML={{ __html: generateBarcodeSvg(inspectProduct.barcode, { width: 1.6, height: 36, displayValue: true, fontSize: 10 }) }}
              />
            </div>
          </div>
        </Modal>
      )}

      {/* ইনভয়েস ও রসিদ মডাল */}
      <PosInvoiceModal 
        sale={completedSale} 
        onClose={() => setCompletedSale(null)} 
        extra={completedSaleExtra}
      />

      {/* ক্যামেরা স্ক্যানার (ধারাবাহিক মোড) */}
      <CameraBarcodeScanner
        isOpen={isCameraScannerOpen}
        onClose={() => setIsCameraScannerOpen(false)}
        products={products}
        onProductScanned={addToCart}
        formatMoney={formatMoney}
        cartCount={totalItemsCount}
        cartTotal={grandTotal}
        cart={cart}
        onUpdateQuantity={updateQuantity}
        onQuickAddProduct={canManageProducts ? openQuickAddWithBarcode : undefined}
        onViewCart={() => {
          setIsCameraScannerOpen(false);
          setMobileTab('cart');
        }}
      />

      {/* Quick Add New Scanned Product Right Inside POS */}
      {quickAddDraft && (
        <Modal
          isOpen={true}
          onClose={() => setQuickAddDraft(null)}
          title="নতুন পণ্য দ্রুত সেভ ও কার্টে যোগ করুন"
          subtitle={`বারকোড: ${quickAddDraft.barcode}`}
          size="md"
          footer={
            <div className="flex justify-end gap-2 w-full">
              <Button variant="outline" size="sm" type="button" onClick={() => setQuickAddDraft(null)}>
                বাতিল
              </Button>
              <Button
                variant="success"
                size="sm"
                type="button"
                isLoading={isQuickSaving}
                onClick={handleQuickAddSave}
              >
                ✅ সেভ করুন ও বিলে যোগ করুন
              </Button>
            </div>
          }
        >
          <form onSubmit={handleQuickAddSave} className="space-y-3 text-xs">
            {quickAddDraft.note && (
              <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 font-semibold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600 shrink-0" />
                <span>{quickAddDraft.note}</span>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1">পণ্যের নাম (যেমন: Meril Soap / Facewash) *</label>
              <input
                type="text"
                required
                autoFocus
                value={quickAddDraft.name}
                onChange={e => setQuickAddDraft({ ...quickAddDraft, name: e.target.value })}
                placeholder="পণ্যের নাম লিখুন..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">ব্র্যান্ড / কোম্পানি</label>
                <input
                  type="text"
                  value={quickAddDraft.brand}
                  onChange={e => setQuickAddDraft({ ...quickAddDraft, brand: e.target.value })}
                  placeholder="যেমন: Meril / Lux"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">ক্যাটাগরি</label>
                <select
                  value={quickAddDraft.category}
                  onChange={e => setQuickAddDraft({ ...quickAddDraft, category: e.target.value as AccessoryCategory })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:border-blue-500 focus:outline-none"
                >
                  {SIMPLE_CATEGORIES.filter(c => c !== 'ALL').map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">কেনা দাম (৳)</label>
                <input
                  type="number"
                  min="0"
                  value={quickAddDraft.costPrice || ''}
                  onChange={e => setQuickAddDraft({ ...quickAddDraft, costPrice: Number(e.target.value) })}
                  placeholder="45"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-mono focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">বিক্রয় দাম (MRP ৳) *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={quickAddDraft.sellingPrice || ''}
                  onChange={e => setQuickAddDraft({ ...quickAddDraft, sellingPrice: Number(e.target.value) })}
                  placeholder="60"
                  className="w-full px-3 py-2 rounded-xl border border-blue-400 bg-blue-50/40 font-mono font-bold focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">স্টক (পিস)</label>
                <input
                  type="number"
                  min="1"
                  value={quickAddDraft.currentStock || ''}
                  onChange={e => setQuickAddDraft({ ...quickAddDraft, currentStock: Number(e.target.value) })}
                  placeholder="12"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-mono focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </form>
        </Modal>
      )}

      <PhoneConnectModal
        isOpen={isPhoneConnectOpen}
        onClose={() => setIsPhoneConnectOpen(false)}
      />

      <BarcodeTagModal
        isOpen={isBarcodeTagModalOpen}
        onClose={() => setIsBarcodeTagModalOpen(false)}
        products={products}
        settings={settings}
        formatMoney={formatMoney}
      />
    </div>
  );
};
