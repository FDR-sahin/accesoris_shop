import React, { useState, useRef, useEffect } from 'react';
import { useApp, AdminTab } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { 
  Clock, 
  AlertTriangle, 
  ChevronRight, 
  Menu, 
  X,
  LogOut,
  User as UserIcon,
  ShieldCheck,
  Bell,
  Package,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
  Boxes
} from 'lucide-react';

interface AdminHeaderProps {
  onToggleMobileSidebar?: () => void;
  mobileSidebarOpen?: boolean;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ 
  onToggleMobileSidebar, 
  mobileSidebarOpen 
}) => {
  const { 
    settings, 
    lang, 
    setLang, 
    activeAdminTab,
    setActiveAdminTab,
    onlineOrders,
    lowStockList,
    formatMoney
  } = useApp();
  const { user, logout } = useAuth();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Close notification dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pendingOrders = onlineOrders.filter(o => (o.orderStatus || 'PENDING') === 'PENDING');
  const totalNotifications = lowStockList.length + pendingOrders.length;

  const tabLabels: Record<AdminTab, string> = {
    pos: 'POS Cashier Terminal (বিক্রয়)',
    orders: 'Online Orders (অনলাইন অর্ডার)',
    dashboard: 'Executive Dashboard & Analytics',
    products: 'Product Catalog & Pricing',
    inventory: 'Inventory Balances & Ledger',
    purchases: 'Inward Purchases & Shipments',
    suppliers: 'Suppliers & Accounts Payable',
    customers: 'Customers & Accounts Receivable',
    expenses: 'Operating Expenses & Overheads',
    reports: 'Profit & Loss Statement (COGS)',
    settings: 'Shop Configuration & Rules',
    audit: 'System Audit Logs',
  };

  return (
    <header className="bg-white border-b border-slate-200 text-slate-800 h-16 flex items-center justify-between px-3 sm:px-6 z-30 shrink-0 shadow-2xs">
      {/* Left: Mobile Drawer Trigger + Breadcrumb Navigation */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Mobile Sidebar Hamburger */}
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Toggle Navigation Modules"
        >
          {mobileSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-sm shadow-xs shrink-0">
            A
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="font-semibold text-slate-900 truncate max-w-[120px] sm:max-w-none">{settings.shopName}</span>
              <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />
              <span className="text-blue-600 font-bold truncate">{tabLabels[activeAdminTab] || 'ERP'}</span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
              <Clock className="h-3 w-3 text-slate-400 shrink-0" />
              <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              <span className="text-slate-300 hidden sm:inline">•</span>
              <span className="hidden sm:inline">{currentTime.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Right Controls: Notifications Bell, Language, Profile, Logout */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Real-time Notifications Bell (Low stock & Pending orders) */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
            title="Live Alerts & Notifications"
          >
            <Bell className="h-4 w-4" />
            {totalNotifications > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                {totalNotifications}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Window */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 py-3 z-50">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">
                    {lang === 'bn' ? 'স্টক ও অর্ডার নোটিফিকেশন' : 'Stock & Order Alerts'}
                  </h3>
                  <span className="text-[10px] text-slate-400">
                    {totalNotifications} active alert(s)
                  </span>
                </div>
                <button
                  onClick={() => setNotificationsOpen(false)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {/* 1. Pending Online Orders Alert */}
                {pendingOrders.length > 0 && (
                  <div className="p-3 bg-amber-50/60 hover:bg-amber-50 transition-colors">
                    <div className="flex items-start gap-2.5">
                      <div className="p-1.5 rounded-lg bg-amber-100 text-amber-800 shrink-0 mt-0.5">
                        <Package className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-slate-900">
                            {pendingOrders.length} New Customer Order(s)
                          </p>
                          <span className="text-[10px] font-extrabold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                            Pending
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          Customers have placed orders from the public storefront awaiting confirmation.
                        </p>
                        <button
                          onClick={() => {
                            setActiveAdminTab('orders');
                            setNotificationsOpen(false);
                          }}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                        >
                          <span>Manage Orders</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Low Stock Alerts (Stock <= 12 or alert threshold) */}
                {lowStockList.length > 0 ? (
                  <div className="p-2 space-y-2">
                    <div className="px-2 pt-1 text-[10px] font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>{lang === 'bn' ? 'স্টক সতর্কতা (Low Stock)' : 'Low Stock Warning'}</span>
                    </div>

                    {lowStockList.map((product) => (
                      <div
                        key={product.id || (product as any)._id}
                        className="p-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-9 h-9 rounded-lg object-cover bg-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{product.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">
                              SKU: {product.sku} • {product.category}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-700">
                            {product.currentStock} Pcs
                          </span>
                          <span className="block text-[9px] text-slate-400 mt-0.5">
                            Alert limit: {product.alertThreshold || 12}
                          </span>
                        </div>
                      </div>
                    ))}

                    <div className="p-2 pt-1">
                      <button
                        onClick={() => {
                          setActiveAdminTab('purchases');
                          setNotificationsOpen(false);
                        }}
                        className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Boxes className="h-3.5 w-3.5" />
                        <span>{lang === 'bn' ? 'নতুন মাল অর্ডার করুন (Purchase Stock)' : 'Order Stock from Suppliers'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  totalNotifications === 0 && (
                    <div className="p-8 text-center space-y-2">
                      <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
                      <p className="text-xs font-bold text-slate-800">
                        {lang === 'bn' ? 'সব পণ্যের স্টক পর্যাপ্ত রয়েছে' : 'All Stock Levels Healthy'}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        No products are currently below the reorder alert limit (12 pcs).
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>
          )}
        </div>

        {/* Language Switch */}
        <button
          onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
          className="text-xs font-semibold px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
        >
          {lang === 'en' ? 'বাং' : 'EN'}
        </button>

        {/* User Profile Badge */}
        {user && (
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1">
            <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center uppercase shrink-0">
              {user.name.charAt(0)}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-bold text-slate-800 leading-tight">{user.name}</p>
              <p className="text-[10px] text-blue-600 font-semibold capitalize leading-none">
                {user.role.replace('_', ' ')}
              </p>
            </div>
          </div>
        )}

        {/* Log Out Button */}
        <button
          onClick={logout}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 shadow-2xs transition-all cursor-pointer"
          title="Sign out of ERP session"
        >
          <LogOut className="h-3.5 w-3.5 text-rose-600" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};
