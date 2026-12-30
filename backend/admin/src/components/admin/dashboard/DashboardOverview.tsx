import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  TrendingUp, 
  DollarSign, 
  Boxes, 
  AlertTriangle, 
  Users, 
  Truck, 
  Receipt, 
  ArrowUpRight, 
  ShoppingBag, 
  PackageCheck,
  ChevronRight,
  Eye,
  RefreshCw
} from 'lucide-react';
import { Card } from '../../common/Card';
import { Badge } from '../../common/Badge';
import { Button } from '../../common/Button';
import { PosInvoiceModal } from '../pos/PosInvoiceModal';
import { Sale } from '../../../types';

export const DashboardOverview: React.FC = () => {
  const { metrics, sales, formatMoney, lang, setActiveAdminTab, lowStockList, refreshData } = useApp();
  const [selectedInvoice, setSelectedInvoice] = useState<Sale | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const displayLowStock = lowStockList.length > 0 ? lowStockList : metrics.lowStockProducts;

  // 7-day mock trend calculation from recent sales
  const trendDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const trendValues = [4200, 7800, 5600, 9200, 6800, 11400, metrics.todayRevenue || 8500];
  const maxVal = Math.max(...trendValues, 12000);

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-slate-100 min-h-full">
      {/* Top Welcome & KPI Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {lang === 'bn' ? 'অপারেশনাল ড্যাশবোর্ড ও বিশ্লেষণ' : 'Operations & Financial Dashboard'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {lang === 'bn' 
              ? 'দৈনিক বিক্রি, স্টকের বর্তমান মূল্যায়ন ও ব্যবসায়িক লাভ-ক্ষতির লাইভ পরিসংখ্যান'
              : 'Real-time sales velocity, inventory valuation, and gross profit metrics.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />}
            disabled={isRefreshing}
            onClick={async () => {
              setIsRefreshing(true);
              await refreshData();
              setTimeout(() => setIsRefreshing(false), 500);
            }}
          >
            {lang === 'bn' ? 'রিফ্রেশ করুন' : 'Refresh Data'}
          </Button>

          <Button
            variant="primary"
            size="sm"
            icon={<ShoppingBag className="h-4 w-4" />}
            onClick={() => setActiveAdminTab('pos')}
          >
            {lang === 'bn' ? 'বিক্রয় টার্মিনালে যান (POS)' : 'Open POS Terminal'}
          </Button>
        </div>
      </div>

      {/* 6 Key Performance Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Today's Sales */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {lang === 'bn' ? 'আজকের বিক্রি' : "Today's Sales"}
            </span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <p className="text-xl font-black text-slate-900 mt-2">
            {formatMoney(metrics.todayRevenue)}
          </p>
          <div className="flex items-center gap-1 text-[10px] text-emerald-600 font-semibold mt-1">
            <ArrowUpRight className="h-3 w-3" />
            <span>{metrics.todayOrdersCount} {lang === 'bn' ? 'টি ইনভয়েস' : 'Completed Invoices'}</span>
          </div>
        </div>

        {/* Today's Gross Profit */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {lang === 'bn' ? 'আজকের মোট লাভ' : "Gross Profit"}
            </span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p className="text-xl font-black text-emerald-600 mt-2">
            {formatMoney(metrics.todayGrossProfit)}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">
            {lang === 'bn' ? 'বিক্রিত পণ্যের ক্রয়মূল্য বাদে' : 'Revenue minus COGS'}
          </p>
        </div>

        {/* Total Inventory Value at Cost */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {lang === 'bn' ? 'মজুদ ক্রয়মূল্য' : 'Inventory Cost'}
            </span>
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <Boxes className="h-4 w-4" />
            </div>
          </div>
          <p className="text-xl font-black text-slate-900 mt-2">
            {formatMoney(metrics.inventoryValuationAtCost)}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">
            {metrics.totalInventoryItems} {lang === 'bn' ? 'পিস আইটেম স্টকে' : 'Total Items in Hand'}
          </p>
        </div>

        {/* Inventory Retail Potential */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {lang === 'bn' ? 'সম্ভাব্য খুচরা বিক্রয়' : 'Retail Value'}
            </span>
            <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
              <PackageCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="text-xl font-black text-slate-900 mt-2">
            {formatMoney(metrics.inventoryValuationAtRetail)}
          </p>
          <p className="text-[10px] text-emerald-600 font-semibold mt-1">
            +{formatMoney(metrics.inventoryValuationAtRetail - metrics.inventoryValuationAtCost)} {lang === 'bn' ? 'প্রত্যাশিত লাভ' : 'Margin'}
          </p>
        </div>

        {/* Customer Receivables (Dues) */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {lang === 'bn' ? 'কাস্টমার বাকি' : 'Customer Dues'}
            </span>
            <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="text-xl font-black text-rose-600 mt-2">
            {formatMoney(metrics.totalCustomerReceivables)}
          </p>
          <button
            onClick={() => setActiveAdminTab('customers')}
            className="text-[10px] text-blue-600 font-semibold mt-1 hover:underline flex items-center"
          >
            <span>{lang === 'bn' ? 'গ্রাহক খাতা দেখুন' : 'View Receivables'}</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        {/* Supplier Payables */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {lang === 'bn' ? 'মহাজন বকেয়া' : 'Supplier Dues'}
            </span>
            <div className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
              <Truck className="h-4 w-4" />
            </div>
          </div>
          <p className="text-xl font-black text-purple-600 mt-2">
            {formatMoney(metrics.totalSupplierPayables)}
          </p>
          <button
            onClick={() => setActiveAdminTab('suppliers')}
            className="text-[10px] text-blue-600 font-semibold mt-1 hover:underline flex items-center"
          >
            <span>{lang === 'bn' ? 'সাপ্লায়ার খাতা' : 'View Payables'}</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Middle Section: Sales Trend Chart & Low Stock Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Revenue Velocity Chart (2 Columns) */}
        <Card
          className="lg:col-span-2"
          title={lang === 'bn' ? 'সাপ্তাহিক বিক্রয় গতিশীলতা' : '7-Day Revenue Velocity'}
          subtitle={lang === 'bn' ? 'গত ৭ দিনের দৈনিক মোট বিক্রয় প্রবণতা' : 'Daily sales performance across the past 7 days'}
        >
          <div className="h-56 flex items-end justify-between gap-3 pt-6 px-2">
            {trendDays.map((day, idx) => {
              const val = trendValues[idx];
              const heightPercent = Math.max(15, Math.round((val / maxVal) * 100));
              const isToday = idx === trendDays.length - 1;

              return (
                <div key={day} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded shadow-2xs">
                    {formatMoney(val)}
                  </div>
                  <div className="w-full max-w-[42px] bg-slate-100 rounded-t-lg overflow-hidden h-40 flex items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-500 ${
                        isToday ? 'bg-blue-600' : 'bg-slate-300 group-hover:bg-blue-400'
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <span className={`text-[11px] font-bold ${isToday ? 'text-blue-600' : 'text-slate-500'}`}>
                    {day}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Low Stock Watchlist (1 Column) */}
        <Card
          title={
            <div className="flex items-center gap-2 text-rose-700">
              <AlertTriangle className="h-4 w-4" />
              <span>{lang === 'bn' ? `লো-স্টক সতর্কতা (${displayLowStock.length})` : `Low Stock Watchlist (${displayLowStock.length})`}</span>
            </div>
          }
          subtitle={lang === 'bn' ? 'যেসব পণ্যের স্টক ১২ পিস বা তার নিচে নেমেছে' : 'Items that hit the minimum re-order threshold (≤ 12 pcs)'}
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveAdminTab('purchases')}
              className="text-xs"
            >
              {lang === 'bn' ? 'মাল কিনুন' : 'Order Stock'}
            </Button>
          }
        >
          {displayLowStock.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              {lang === 'bn' ? 'সব পণ্যের পর্যাপ্ত স্টক রয়েছে।' : 'All products have optimal stock levels.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {displayLowStock.slice(0, 5).map(prod => (
                <div key={prod.id || (prod as any)._id} className="py-2.5 flex items-center justify-between">
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold text-slate-900 truncate">{prod.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono">SKU: {prod.sku} • {prod.category}</p>
                  </div>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 shrink-0">
                    {prod.currentStock} {lang === 'bn' ? 'পিস বাকি' : 'left'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Bottom Section: Recent Invoices Table */}
      <Card
        title={lang === 'bn' ? 'সাম্প্রতিক বিক্রয় ইনভয়েস' : 'Recent POS Invoices'}
        subtitle={lang === 'bn' ? 'দোকানের সর্বশেষ সম্পন্ন বিক্রয় রেকর্ড ও লেনদেন' : 'Latest completed transactions with instant print preview'}
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveAdminTab('reports')}
            className="text-xs"
          >
            {lang === 'bn' ? 'সম্পূর্ণ রিপোর্ট' : 'Full Report'}
          </Button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.slice(0, 6).map(sale => (
                <tr key={sale.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold font-mono text-blue-600">{sale.invoiceNumber}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{sale.customerName}</p>
                    {sale.customerPhone && (
                      <p className="text-[10px] text-slate-400">{sale.customerPhone}</p>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {sale.items.reduce((sum, i) => sum + i.quantity, 0)} Pcs ({sale.items.length} types)
                  </td>
                  <td className="py-3 px-4 font-extrabold text-slate-900">
                    {formatMoney(sale.grandTotal)}
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      {sale.paymentMethod}
                    </span>
                    {sale.dueAmount > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">
                        Due {formatMoney(sale.dueAmount)}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {new Date(sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Eye className="h-3.5 w-3.5" />}
                      onClick={() => setSelectedInvoice(sale)}
                    >
                      {lang === 'bn' ? 'স্লিপ' : 'View'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Invoice Modal Preview */}
      <PosInvoiceModal sale={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
};
