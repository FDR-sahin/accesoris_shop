import React, { useState } from 'react';
import { useApp } from './context/AppContext';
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
import { OnlineOrderList } from './components/admin/orders/OnlineOrderList';
import { ToastContainer } from './components/common/ToastContainer';

export const AdminApp: React.FC = () => {
  const { activeAdminTab } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const renderActiveView = () => {
    switch (activeAdminTab) {
      case 'pos':
        return <PosTerminal />;
      case 'orders':
        return <OnlineOrderList />;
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

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-50 overflow-hidden text-slate-900 antialiased">
      <ToastContainer />
      <AdminHeader 
        mobileSidebarOpen={mobileSidebarOpen}
        onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} 
      />
      <div className="flex-1 flex overflow-hidden relative">
        {/* Desktop Persistent Sidebar */}
        <div className="hidden lg:block shrink-0">
          <AdminSidebar />
        </div>

        {/* Mobile Slide-over Drawer Backdrop & Sidebar */}
        {mobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div 
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div 
              className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl bg-white"
              onClick={() => setMobileSidebarOpen(false)}
            >
              <AdminSidebar />
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto bg-slate-50 overflow-x-hidden">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
};

