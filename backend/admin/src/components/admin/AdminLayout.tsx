import React from 'react';
import { useApp } from '../../context/AppContext';
import { AdminHeader, AdminSidebar } from './AdminHeader';
import { PosTerminal } from './pos/PosTerminal';
import { DashboardOverview } from './dashboard/DashboardOverview';
import { ProductList } from './products/ProductList';
import { InventoryList } from './inventory/InventoryList';
import { PurchaseList } from './purchases/PurchaseList';
import { SupplierList } from './suppliers/SupplierList';
import { CustomerList } from './customers/CustomerList';
import { ExpenseList } from './expenses/ExpenseList';
import { ProfitLossReport } from './reports/ProfitLossReport';
import { ShopSettingsView } from './settings/ShopSettingsView';
import { OnlineOrderList } from './orders/OnlineOrderList';

export const AdminLayout: React.FC = () => {
  const { activeAdminTab } = useApp();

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
    <div className="h-screen w-screen flex flex-col bg-slate-100 overflow-hidden text-slate-900 antialiased">
      <AdminHeader />
      <div className="flex-1 flex overflow-hidden">
        <AdminSidebar />
        <main className="flex-1 overflow-y-auto bg-slate-100">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
};
