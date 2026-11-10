import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { Product, ShopSettings, CartItem, PageView, CustomerAccount, CustomerOrder } from '../types';
import { 
  fetchPublicProducts, 
  fetchShopSettings, 
  customerLogin as apiCustomerLogin, 
  customerRegister as apiCustomerRegister,
  customerGetMe,
  customerGetMyOrders,
  customerUpdateProfile as apiCustomerUpdateProfile
} from '../services/api';

interface StoreContextType {
  products: Product[];
  settings: ShopSettings;
  loading: boolean;
  refreshProducts: () => void;

  // Navigation
  currentView: PageView;
  setCurrentView: (view: PageView) => void;
  selectedProduct: Product | null;
  viewProductDetail: (product: Product) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Customer Authentication & Account
  customer: CustomerAccount | null;
  isCustomerLoggedIn: boolean;
  customerLogin: (phoneOrEmail: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  customerRegister: (params: { name: string; phone: string; email?: string; password: string; address?: string }) => Promise<{ success: boolean; message?: string }>;
  customerLogout: () => void;
  updateCustomerProfile: (params: { name?: string; email?: string; address?: string }) => Promise<{ success: boolean; message?: string }>;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  requireCustomerAuth: (onSuccessAction?: () => void) => boolean;

  // Customer Orders
  myOrders: CustomerOrder[];
  refreshMyOrders: () => Promise<void>;

  // Cart Management
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;

  // Checkout
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  checkoutItems: CartItem[];
  openCheckout: (items?: CartItem[]) => void;
  openDirectBuyNow: (product: Product, quantity?: number) => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Utilities
  lang: 'en' | 'bn';
  setLang: (lang: 'en' | 'bn') => void;
  formatMoney: (amount: number) => string;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<ShopSettings>({
    shopName: 'AURA Luxe Accessories & Co.',
    tagline: 'Premium Leather, Timepieces, Sunglasses & Lifestyle Essentials',
    phone: '+880 1711-234567',
    email: 'contact@auraluxe-shop.com',
    address: 'Shop #402, Level 4, Jamuna Future Park, Kuril, Dhaka-1229',
    currency: '৳',
    vatPercentage: 5,
    lowStockThreshold: 5,
    receiptFooterNote: 'Thank you for shopping with AURA Luxe!',
    terms: 'Exchange available within 7 days. No cash refund.',
  });
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<'en' | 'bn'>('en');

  // Customer Auth state
  const [customer, setCustomer] = useState<CustomerAccount | null>(() => {
    try {
      const saved = localStorage.getItem('aura_customer_account');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [myOrders, setMyOrders] = useState<CustomerOrder[]>([]);

  // Navigation state
  const [currentView, setCurrentView] = useState<PageView>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cart state
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('aura_cart_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Checkout state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);

  // Wishlist state
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('aura_wishlist_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Verify Customer session on load
  useEffect(() => {
    const token = localStorage.getItem('aura_customer_token');
    if (token) {
      customerGetMe().then((res) => {
        if (res.success && res.customer) {
          setCustomer(res.customer);
          localStorage.setItem('aura_customer_account', JSON.stringify(res.customer));
        } else {
          localStorage.removeItem('aura_customer_token');
          localStorage.removeItem('aura_customer_account');
          setCustomer(null);
        }
      });
    }
  }, []);

  // Save cart & wishlist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('aura_cart_items', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('aura_wishlist_items', JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  // Load products & settings from API
  const loadData = useCallback(async () => {
    setLoading(true);
    const [prods, sets] = await Promise.all([
      fetchPublicProducts(),
      fetchShopSettings(),
    ]);

    const enhancedProds = prods.map((p, idx) => {
      const prodId = p.id || (p as any)._id || `prod-${idx}`;
      const originalPrice = p.originalPrice || Math.round(p.sellingPrice * 1.25);
      const galleryImages = p.galleryImages && p.galleryImages.length > 0 ? p.galleryImages : [
        p.image,
        'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
      ];
      return {
        ...p,
        id: prodId,
        _id: prodId,
        originalPrice,
        galleryImages,
        rating: p.rating || Number((4.6 + (idx % 4) * 0.1).toFixed(1)),
        reviewsCount: p.reviewsCount || (42 + idx * 7),
        dimensions: p.dimensions || '12.5" W × 9.5" H × 3.2" D',
      };
    });

    setProducts(enhancedProds);
    setSettings(sets);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Currency Formatter
  const formatMoney = useCallback((amount: number) => {
    const formatted = Math.round(amount).toLocaleString('en-IN');
    return `${settings.currency || '৳'}${formatted}`;
  }, [settings.currency]);

  // Navigation helpers
  const viewProductDetail = useCallback((product: Product) => {
    setSelectedProduct(product);
    setCurrentView('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Customer Auth Methods
  const requireCustomerAuth = useCallback((onSuccessAction?: () => void): boolean => {
    if (customer) {
      return true;
    }
    if (onSuccessAction) {
      setPendingAction(() => onSuccessAction);
    }
    setIsAuthModalOpen(true);
    return false;
  }, [customer]);

  const customerLogin = async (phoneOrEmail: string, pass: string) => {
    const res = await apiCustomerLogin({ phoneOrEmail, password: pass });
    if (res.success && res.token && res.customer) {
      localStorage.setItem('aura_customer_token', res.token);
      localStorage.setItem('aura_customer_account', JSON.stringify(res.customer));
      setCustomer(res.customer);
      setIsAuthModalOpen(false);
      if (pendingAction) {
        pendingAction();
        setPendingAction(null);
      }
      return { success: true };
    }
    return { success: false, message: res.message || 'Login failed' };
  };

  const customerRegister = async (params: { name: string; phone: string; email?: string; password: string; address?: string }) => {
    const res = await apiCustomerRegister(params);
    if (res.success && res.token && res.customer) {
      localStorage.setItem('aura_customer_token', res.token);
      localStorage.setItem('aura_customer_account', JSON.stringify(res.customer));
      setCustomer(res.customer);
      setIsAuthModalOpen(false);
      if (pendingAction) {
        pendingAction();
        setPendingAction(null);
      }
      return { success: true };
    }
    return { success: false, message: res.message || 'Registration failed' };
  };

  const customerLogout = useCallback(() => {
    localStorage.removeItem('aura_customer_token');
    localStorage.removeItem('aura_customer_account');
    setCustomer(null);
    setMyOrders([]);
    if (currentView === 'profile') {
      setCurrentView('home');
    }
  }, [currentView]);

  const updateCustomerProfile = async (params: { name?: string; email?: string; address?: string }) => {
    const res = await apiCustomerUpdateProfile(params);
    if (res.success && res.customer) {
      setCustomer(res.customer);
      localStorage.setItem('aura_customer_account', JSON.stringify(res.customer));
      return { success: true };
    }
    return { success: false, message: res.message || 'Update failed' };
  };

  const refreshMyOrders = useCallback(async () => {
    if (!customer) return;
    const res = await customerGetMyOrders();
    if (res.success && res.orders) {
      setMyOrders(res.orders);
    }
  }, [customer]);

  useEffect(() => {
    if (customer) {
      refreshMyOrders();
    }
  }, [customer, refreshMyOrders]);

  // Cart operations (Required Customer Auth!)
  const addToCart = useCallback((product: Product, quantity = 1) => {
    if (!requireCustomerAuth(() => addToCart(product, quantity))) {
      return;
    }

    setCart((prev) => {
      const prodId = product.id || (product as any)._id;
      const existing = prev.find((item) => (item.product.id || (item.product as any)._id) === prodId);
      if (existing) {
        return prev.map((item) =>
          (item.product.id || (item.product as any)._id) === prodId
            ? { ...item, quantity: Math.min(product.currentStock, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity: Math.min(product.currentStock, quantity) }];
    });
    setIsCartOpen(true);
  }, [requireCustomerAuth]);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => (item.product.id || (item.product as any)._id) !== productId));
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        const id = item.product.id || (item.product as any)._id;
        if (id === productId) {
          return { ...item, quantity: Math.min(item.product.currentStock, quantity) };
        }
        return item;
      })
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(() => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((total, item) => total + item.product.sellingPrice * item.quantity, 0);
  }, [cart]);

  // Checkout operations (Requires Customer Auth!)
  const openCheckout = useCallback((items?: CartItem[]) => {
    const checkoutList = items && items.length > 0 ? items : cart;
    if (checkoutList.length === 0) return;

    if (!requireCustomerAuth(() => openCheckout(items))) {
      return;
    }

    setCheckoutItems(checkoutList);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, [cart, requireCustomerAuth]);

  const openDirectBuyNow = useCallback((product: Product, quantity = 1) => {
    if (!requireCustomerAuth(() => openDirectBuyNow(product, quantity))) {
      return;
    }

    setCheckoutItems([{ product, quantity }]);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, [requireCustomerAuth]);

  // Wishlist operations (Requires Customer Auth!)
  const toggleWishlist = useCallback((productId: string) => {
    if (!requireCustomerAuth(() => toggleWishlist(productId))) {
      return;
    }

    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, [requireCustomerAuth]);

  const isWishlisted = useCallback((productId: string) => {
    return wishlist.includes(productId);
  }, [wishlist]);

  return (
    <StoreContext.Provider
      value={{
        products,
        settings,
        loading,
        refreshProducts: loadData,

        currentView,
        setCurrentView,
        selectedProduct,
        viewProductDetail,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,

        customer,
        isCustomerLoggedIn: !!customer,
        customerLogin,
        customerRegister,
        customerLogout,
        updateCustomerProfile,
        isAuthModalOpen,
        setIsAuthModalOpen,
        requireCustomerAuth,

        myOrders,
        refreshMyOrders,

        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,

        isCheckoutOpen,
        setIsCheckoutOpen,
        checkoutItems,
        openCheckout,
        openDirectBuyNow,

        wishlist,
        toggleWishlist,
        isWishlisted,

        lang,
        setLang,
        formatMoney,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
