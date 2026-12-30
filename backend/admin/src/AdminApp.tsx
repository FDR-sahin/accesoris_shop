import React, { useState } from 'react';
import { useApp, AdminTab } from './context/AppContext';
import { AdminHeader } from './components/AdminHeader';
import { AdminSidebar } from './components/AdminSidebar';
import { PosTerminal } from './components/admin/pos/PosTerminal';
import { DashboardOverview } from './components/admin/dashboard/DashboardOverview';
import { ProductList } from './components/admin/products/ProductList';
import { InventoryList } from './components/admin/inventory/InventoryList';
import { PurchaseList } from './components/admin/purchases/PurchaseList';
import { SupplierList } from './components/admin/suppliers/SupplierList';
import { CustomerList } from './components/admin/customers/CustomerList';
import { ExpenseList } from './components/admin/expenses/ExpenseList';
import { ProfitLossReport } from './components/admin/reports/ProfitLossReport';
import { ShopSettingsView } from './components/admin/settings/ShopSettingsView';
import { ToastContainer } from './components/common/ToastContainer';
import { CreditCard, ShoppingBag, Boxes, Users, Menu } from 'lucide-react';

export const AdminApp: React.FC = () => {
  const { activeAdminTab, setActiveAdminTab, hasPermission, lang } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const renderActiveView = () => {
    switch (activeAdminTab) {
      case 'pos':
        return <PosTerminal />;
      case 'dashboard':
        return <DashboardOverview />;
      case 'products':
        return <ProductList />;
      case 'inventory':
        return <InventoryList />;
      case 'purchases':
        return <PurchaseList />;
      case 'suppliers':
        return <SupplierList />;
      case 'customers':
        return <CustomerList />;
      case 'expenses':
        return <ExpenseList />;
      case 'reports':
        return <ProfitLossReport />;
      case 'settings':
        return <ShopSettingsView />;
      default:
        return <PosTerminal />;
    }
  };

  const bottomTabs: { tab: AdminTab; labelEn: string; labelBn: string; icon: React.ComponentType<{ className?: string }>; permission?: string }[] = [
    { tab: 'pos', labelEn: 'POS', labelBn: 'বিক্রয়', icon: CreditCard, permission: 'pos:checkout' },
    { tab: 'products', labelEn: 'Items', labelBn: 'পণ্য', icon: ShoppingBag, permission: 'products:view' },
    { tab: 'inventory', labelEn: 'Stock', labelBn: 'স্টক', icon: Boxes, permission: 'products:view' },
    { tab: 'customers', labelEn: 'Dues', labelBn: 'গ্রাহক', icon: Users, permission: 'customers:manage' },
  ];

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-slate-50 overflow-hidden text-slate-900 antialiased">
      <ToastContainer />
      <AdminHeader 
        mobileSidebarOpen={mobileSidebarOpen}
        onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} 
      />
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        {/* Desktop Persistent Sidebar */}
        <div className="hidden lg:block shrink-0">
          <AdminSidebar />
        </div>

        {/* Mobile Slide-over Drawer Backdrop & Sidebar */}
        {mobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div 
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div 
              className="relative z-10 w-64 max-w-[82vw] h-full shadow-2xl bg-white"
              onClick={() => setMobileSidebarOpen(false)}
            >
              <AdminSidebar />
            </div>
          </div>
        )}

        <main className="flex-1 min-h-0 overflow-y-auto bg-slate-50 overflow-x-hidden">
          {renderActiveView()}
        </main>
      </div>

      {/* Mobile Bottom App Navigation Bar (< lg) */}
      <nav className="lg:hidden shrink-0 bg-white border-t border-slate-200 px-1 py-1 flex items-center justify-around z-30 shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
        {bottomTabs.map((item) => {
          const allowed = item.permission ? hasPermission(item.permission) : true;
          if (!allowed) return null;
          const Icon = item.icon;
          const isActive = activeAdminTab === item.tab;
          return (
            <button
              key={item.tab}
              type="button"
              onClick={() => setActiveAdminTab(item.tab)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-colors cursor-pointer min-w-[60px] ${
                isActive ? 'text-blue-600 bg-blue-50' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'text-blue-600' : 'text-slate-500'}`} />
              <span className="text-[10px] font-bold mt-0.5 leading-tight">
                {lang === 'bn' ? item.labelBn : item.labelEn}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-colors cursor-pointer min-w-[60px] ${
            !['pos', 'products', 'inventory', 'customers'].includes(activeAdminTab)
              ? 'text-blue-600 bg-blue-50'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Menu className="h-5 w-5" />
          <span className="text-[10px] font-bold mt-0.5 leading-tight">
            {lang === 'bn' ? 'সব মেনু' : 'More'}
          </span>
        </button>
      </nav>
    </div>
  );
};
