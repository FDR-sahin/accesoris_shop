import React from 'react';
import { useApp, AdminTab } from '../../context/AppContext';
import { 
  ShoppingCart, 
  LayoutDashboard, 
  Package, 
  Boxes, 
  Truck, 
  Users, 
  Receipt, 
  TrendingUp, 
  Settings, 
  ExternalLink, 
  Clock, 
  Shield, 
  DollarSign, 
  FileText, 
  LogOut, 
  ChevronDown, 
  UserCheck 
} from 'lucide-react';
import { Role } from '../../types';

export const AdminHeader: React.FC = () => {
  const { 
    activeUser, 
    switchUserRole, 
    setCurrentView, 
    settings, 
    lang, 
    setLang, 
    metrics 
  } = useApp();

  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const roles: { role: Role; label: string; badgeColor: string }[] = [
    { role: 'super_admin', label: 'Super Admin (Owner)', badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
    { role: 'manager', label: 'Store Manager', badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
    { role: 'cashier', label: 'Front Cashier', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
    { role: 'storekeeper', label: 'Storekeeper', badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  ];

  const currentRoleInfo = roles.find(r => r.role === activeUser.role) || roles[0];

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white h-16 flex items-center justify-between px-4 sm:px-6 z-30 shrink-0">
      {/* Left: Shop Name & Clock */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center font-bold text-slate-950 font-serif">
            A
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-100 flex items-center gap-2">
              {settings.shopName}
              <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                ERP v2.4
              </span>
            </h1>
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Clock className="h-3 w-3 text-slate-400" />
              <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
              <span className="text-slate-600">•</span>
              <span>{currentTime.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            </p>
          </div>
        </div>

        {/* Low Stock Warning Pill */}
        {metrics.lowStockProducts.length > 0 && (
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold animate-pulse">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            <span>{metrics.lowStockProducts.length} {lang === 'bn' ? 'টি পণ্যের স্টক কম' : 'Items Low in Stock'}</span>
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Language Switch */}
        <button
          onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
          className="text-xs font-medium px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
        >
          {lang === 'en' ? 'বাংলা' : 'EN'}
        </button>

        {/* Role Simulator Switcher */}
        <div className="relative flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
          <UserCheck className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span className="text-[11px] text-slate-400 hidden sm:inline">{lang === 'bn' ? 'রোল:' : 'Role:'}</span>
          <select
            value={activeUser.role}
            onChange={(e) => switchUserRole(e.target.value as Role)}
            className="text-xs font-semibold bg-transparent text-amber-300 border-none focus:outline-none cursor-pointer pr-1"
          >
            {roles.map(r => (
              <option key={r.role} value={r.role} className="bg-slate-900 text-white">
                {r.label}
              </option>
            ))}
          </select>
        </div>

        {/* View Public Showcase Button */}
        <button
          onClick={() => setCurrentView('public')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5 text-amber-400" />
          <span className="hidden sm:inline">{lang === 'bn' ? 'পাবলিক ক্যাটালগ' : 'Public Store'}</span>
        </button>
      </div>
    </header>
  );
};

export const AdminSidebar: React.FC = () => {
  const { activeAdminTab, setActiveAdminTab, hasPermission, lang, activeUser } = useApp();

  const navItems: { tab: AdminTab; labelEn: string; labelBn: string; icon: React.ReactNode; permission?: string; badge?: string }[] = [
    { 
      tab: 'pos', 
      labelEn: 'POS Terminal', 
      labelBn: 'বিক্রয় কেন্দ্র (POS)', 
      icon: <ShoppingCart className="h-4 w-4" />, 
      permission: 'pos:checkout',
      badge: 'Fast'
    },
    { 
      tab: 'dashboard', 
      labelEn: 'Dashboard & KPIs', 
      labelBn: 'ড্যাশবোর্ড ও বিশ্লেষণ', 
      icon: <LayoutDashboard className="h-4 w-4" /> 
    },
    { 
      tab: 'products', 
      labelEn: 'Product Catalog', 
      labelBn: 'পণ্য তালিকা ও মূল্য', 
      icon: <Package className="h-4 w-4" />,
      permission: 'products:view'
    },
    { 
      tab: 'inventory', 
      labelEn: 'Inventory & Ledger', 
      labelBn: 'মজুদ ও স্টক মুভমেন্ট', 
      icon: <Boxes className="h-4 w-4" />,
      permission: 'products:view'
    },
    { 
      tab: 'purchases', 
      labelEn: 'Purchases & Receiving', 
      labelBn: 'ক্রয় ও চালানি এন্ট্রি', 
      icon: <Truck className="h-4 w-4" />,
      permission: 'purchases:view'
    },
    { 
      tab: 'suppliers', 
      labelEn: 'Suppliers & Payables', 
      labelBn: 'মহাজন ও সরবরাহকারী', 
      icon: <Users className="h-4 w-4" />,
      permission: 'suppliers:manage'
    },
    { 
      tab: 'customers', 
      labelEn: 'Customers & Dues', 
      labelBn: 'গ্রাহক ও বাকি খাতা', 
      icon: <Receipt className="h-4 w-4" />,
      permission: 'customers:manage'
    },
    { 
      tab: 'expenses', 
      labelEn: 'Shop Expenses', 
      labelBn: 'দোকানের খরচাপাতি', 
      icon: <DollarSign className="h-4 w-4" />,
      permission: 'expenses:manage'
    },
    { 
      tab: 'reports', 
      labelEn: 'Profit & Loss (COGS)', 
      labelBn: 'আয়-ব্যয় ও আর্থিক হিসাব', 
      icon: <TrendingUp className="h-4 w-4" />,
      permission: 'reports:view_financials'
    },
    { 
      tab: 'settings', 
      labelEn: 'Shop Settings', 
      labelBn: 'দোকান সেটিংস', 
      icon: <Settings className="h-4 w-4" /> 
    },
  ];

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800 text-slate-300 flex flex-col justify-between shrink-0 select-none">
      <div className="p-3">
        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 px-3 py-2">
          {lang === 'bn' ? 'অপারেশনাল মডিউল' : 'ERP Modules'}
        </div>

        <nav className="space-y-1">
          {navItems.map(item => {
            const isAccessible = item.permission ? hasPermission(item.permission) : true;
            const isActive = activeAdminTab === item.tab;

            return (
              <button
                key={item.tab}
                onClick={() => {
                  if (isAccessible) {
                    setActiveAdminTab(item.tab);
                  }
                }}
                disabled={!isAccessible}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 font-bold'
                    : isAccessible
                    ? 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
                    : 'text-slate-600 opacity-40 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`${isActive ? 'text-white' : 'text-slate-400'}`}>
                    {item.icon}
                  </span>
                  <span>{lang === 'bn' ? item.labelBn : item.labelEn}</span>
                </div>

                {item.badge && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase">
                    {item.badge}
                  </span>
                )}
                {!isAccessible && (
                  <span className="text-[9px] text-slate-500 uppercase">Lock</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Status at Bottom */}
      <div className="p-3 border-t border-slate-900 bg-slate-950/60">
        <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-900/80 border border-slate-800/80">
          <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-amber-400 font-bold text-xs uppercase border border-slate-700">
            {activeUser.name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-200 truncate">{activeUser.name}</p>
            <p className="text-[10px] text-amber-400 font-medium capitalize truncate">
              {activeUser.role.replace('_', ' ')}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
