import { Product, ShopSettings, CustomerAccount, CustomerOrder } from '../types';
import { FALLBACK_PRODUCTS } from '../data/mockProducts';

const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const API_BASE = isLocalhost ? (import.meta.env.VITE_API_URL || '/api') : '/api';

function getCustomerAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('aura_customer_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export interface PlaceOrderParams {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  cartItems: { productId: string; quantity: number }[];
  paymentMethod?: string;
  notes?: string;
}

export async function placeOnlineOrder(params: PlaceOrderParams): Promise<{ success: boolean; orderNumber?: string; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/sales/online-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getCustomerAuthHeaders(),
      },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    return data;
  } catch (err: any) {
    return { success: false, message: err.message || 'Order request failed' };
  }
}

export async function trackOrder(query: string) {
  try {
    const res = await fetch(`${API_BASE}/sales/track/${encodeURIComponent(query.trim())}`);
    const data = await res.json();
    return data;
  } catch (err: any) {
    return { success: false, message: err.message || 'Tracking failed' };
  }
}

export async function fetchPublicProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_BASE}/products?activeOnly=true`);
    const data = await res.json();
    if (data.success && Array.isArray(data.products) && data.products.length > 0) {
      return data.products;
    }
    return FALLBACK_PRODUCTS;
  } catch (err) {
    console.warn('Backend API connection pending, serving catalog cache:', err);
    return FALLBACK_PRODUCTS;
  }
}

export async function fetchShopSettings(): Promise<ShopSettings> {
  try {
    const res = await fetch(`${API_BASE}/settings`);
    const data = await res.json();
    return data.settings || {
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
    };
  } catch (err) {
    console.error('Failed to fetch settings from API:', err);
    return {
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
    };
  }
}

// --- Customer Auth API ---

export async function customerRegister(params: {
  name: string;
  phone: string;
  email?: string;
  password: string;
  address?: string;
}): Promise<{ success: boolean; token?: string; customer?: CustomerAccount; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/customers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, message: err.message || 'Registration failed' };
  }
}

export async function customerLogin(params: {
  phoneOrEmail: string;
  password: string;
}): Promise<{ success: boolean; token?: string; customer?: CustomerAccount; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/customers/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, message: err.message || 'Login failed' };
  }
}

export async function customerGetMe(): Promise<{ success: boolean; customer?: CustomerAccount }> {
  try {
    const res = await fetch(`${API_BASE}/customers/me`, {
      headers: getCustomerAuthHeaders(),
    });
    return await res.json();
  } catch (err) {
    return { success: false };
  }
}

export async function customerGetMyOrders(): Promise<{ success: boolean; orders?: CustomerOrder[] }> {
  try {
    const res = await fetch(`${API_BASE}/customers/my-orders`, {
      headers: getCustomerAuthHeaders(),
    });
    return await res.json();
  } catch (err) {
    return { success: false, orders: [] };
  }
}

export async function customerUpdateProfile(params: {
  name?: string;
  email?: string;
  address?: string;
}): Promise<{ success: boolean; customer?: CustomerAccount; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/customers/profile`, {
      method: 'PUT',
      headers: getCustomerAuthHeaders(),
      body: JSON.stringify(params),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, message: err.message || 'Update failed' };
  }
}
