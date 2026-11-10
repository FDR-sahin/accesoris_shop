import React from 'react';
import { useApp, AdminTab } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { 
  CreditCard, 
  LayoutDashboard, 
  ShoppingBag, 
  Boxes, 
  Truck, 
  Building2, 
  Users, 
  Receipt, 
  TrendingUp, 
  Settings,
  Lock,
  PackageCheck
} from 'lucide-react';

export const AdminSidebar: React.FC = () => {
  const { activeAdminTab, setActiveAdminTab, hasPermission, lang, activeUser, onlineOrders } = useApp();
  const { logout } = useAuth();

  const pendingCount = onlineOrders.filter(o => (o.orderStatus || 'PENDING') === 'PENDING').length;

  const navItems = [
    { 
      tab: 'pos' as AdminTab, 
      labelEn: 'POS Terminal', 
      labelBn: 'দোকান বিক্রয় (POS)', 
      permission: 'pos:checkout',
      badge: 'Counter',
      icon: CreditCard
    },
    { 
      tab: 'orders' as AdminTab, 
      labelEn: 'Online Orders', 
      labelBn: 'অনলাইন অর্ডারসমূহ', 
      badge: pendingCount > 0 ? `${pendingCount} New` : undefined,
      icon: PackageCheck
    },
    { 
      tab: 'dashboard' as AdminTab, 
      labelEn: 'Dashboard & KPIs', 
      labelBn: 'ড্যাশবোর্ড ও বিশ্লেষণ',
      icon: LayoutDashboard
    },
    { 
      tab: 'products' as AdminTab, 
      labelEn: 'Product Catalog', 
      labelBn: 'পণ্য তালিকা ও মূল্য', 
      permission: 'products:view',
      icon: ShoppingBag
    },
    { 
      tab: 'inventory' as AdminTab, 
      labelEn: 'Inventory & Ledger', 
      labelBn: 'মজুদ ও অডিট হিস্ট্রি', 
      permission: 'products:view',
      icon: Boxes
    },
    { 
      tab: 'purchases' as AdminTab, 
      labelEn: 'Purchases & Receiving', 
      labelBn: 'ক্রয় চালান ও স্টক ইন', 
      permission: 'purchases:view',
      icon: Truck
    },
    { 
      tab: 'suppliers' as AdminTab, 
      labelEn: 'Suppliers & Payables', 
      labelBn: 'মহাজন খাতা (Payables)', 
      permission: 'suppliers:manage',
      icon: Building2
    },
    { 
      tab: 'customers' as AdminTab, 
      labelEn: 'Customers & Dues', 
      labelBn: 'গ্রাহক খাতা (Receivables)', 
      permission: 'customers:manage',
      icon: Users
    },
    { 
      tab: 'expenses' as AdminTab, 
      labelEn: 'Shop Expenses', 
      labelBn: 'দোকানের খরচাপাতি', 
      permission: 'expenses:manage',
      icon: Receipt
    },
    { 
      tab: 'reports' as AdminTab, 
      labelEn: 'Profit & Loss (COGS)', 
      labelBn: 'লাভ-ক্ষতি ও আর্থিক হিসাব', 
      permission: 'reports:view_financials',
      icon: TrendingUp
    },
    { 
      tab: 'settings' as AdminTab, 
      labelEn: 'Shop Settings', 
      labelBn: 'দোকান কনফিগারেশন',
      icon: Settings
    },
  ];

  return (
    <aside className="w-60 bg-white border-r border-slate-200 text-slate-700 flex flex-col justify-between shrink-0 select-none shadow-2xs h-full">
      <div className="p-3 overflow-y-auto">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-2">
          {lang === 'bn' ? 'অপারেশনাল মডিউল' : 'ERP Modules'}
        </div>

        <nav className="space-y-1">
          {navItems.map(item => {
            const isAccessible = item.permission ? hasPermission(item.permission) : true;
            const isActive = activeAdminTab === item.tab;
            const Icon = item.icon;

            return (
              <button
                key={item.tab}
                onClick={() => isAccessible && setActiveAdminTab(item.tab)}
                disabled={!isAccessible}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs font-bold'
                    : isAccessible
                    ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    : 'text-slate-400 opacity-40 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className="truncate">{lang === 'bn' ? item.labelBn : item.labelEn}</span>
                </div>

                {item.badge && (
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                    isActive ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
                {!isAccessible && (
                  <Lock className="h-3 w-3 text-slate-400 shrink-0" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Active User Status Footer */}
      <div className="p-3 border-t border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200">
          <div className="w-7 h-7 rounded-md bg-blue-600 text-white font-bold text-xs flex items-center justify-center uppercase shrink-0">
            {activeUser.name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-900 truncate">{activeUser.name}</p>
            <p className="text-[10px] text-blue-600 font-semibold capitalize truncate">
              {activeUser.role.replace('_', ' ')}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};

