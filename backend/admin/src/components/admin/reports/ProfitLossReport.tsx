import React from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  TrendingUp, 
  DollarSign, 
  PieChart, 
  Download, 
  Printer, 
  ArrowUpRight, 
  ArrowDownRight, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { Card } from '../../common/Card';
import { Button } from '../../common/Button';
import { Badge } from '../../common/Badge';

export const ProfitLossReport: React.FC = () => {
  const { sales, expenses, products, formatMoney, lang, settings } = useApp();

  // Calculations
  const grossSalesRevenue = sales.reduce((sum, s) => sum + s.subtotal, 0);
  const totalDiscounts = sales.reduce((sum, s) => sum + s.discountTotal, 0);
  const netSalesRevenue = sales.reduce((sum, s) => sum + s.grandTotal - s.vatAmount, 0);
  const totalVatCollected = sales.reduce((sum, s) => sum + s.vatAmount, 0);

  // Exact COGS from historical item snapshot at time of each sale
  const totalCOGS = sales.reduce((sum, s) => {
    const saleCost = s.items.reduce((c, item) => c + item.totalCost, 0);
    return sum + saleCost;
  }, 0);

  const grossProfit = netSalesRevenue - totalCOGS;
  const grossMarginPercent = netSalesRevenue > 0 ? Math.round((grossProfit / netSalesRevenue) * 100) : 0;

  const totalOperatingExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = grossProfit - totalOperatingExpenses;
  const netMarginPercent = netSalesRevenue > 0 ? Math.round((netProfit / netSalesRevenue) * 100) : 0;

  // Category breakdown
  const categorySummary: Record<string, { revenue: number; cost: number; units: number }> = {};
  sales.forEach(s => {
    s.items.forEach(item => {
      const cat = item.category || 'Other Accessories';
      if (!categorySummary[cat]) {
        categorySummary[cat] = { revenue: 0, cost: 0, units: 0 };
      }
      categorySummary[cat].revenue += item.totalPrice;
      categorySummary[cat].cost += item.totalCost;
      categorySummary[cat].units += item.quantity;
    });
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-slate-100 min-h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {lang === 'bn' ? 'আর্থিক বিবরণী ও প্রকৃত লাভ-ক্ষতি (P&L Report)' : 'Profit & Loss Statement (COGS Accounting)'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {lang === 'bn'
              ? 'বিক্রিত পণ্যের ঐতিহাসিক ক্রয়মূল্য (COGS) ও দোকান খরচ সমন্বয় করে প্রকৃত নিট মুনাফা'
              : 'True financial reconciliation using historical COGS snapshots and operating overheads.'}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={<Printer className="h-4 w-4" />}
          onClick={handlePrint}
        >
          {lang === 'bn' ? 'স্টেটমেন্ট প্রিন্ট করুন' : 'Print Statement'}
        </Button>
      </div>

      {/* Top 3 High Level KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {lang === 'bn' ? '১. প্রকৃত মোট বিক্রয় (Net Revenue)' : '1. Net Sales Revenue'}
          </span>
          <p className="text-2xl font-black text-slate-900 mt-2">
            {formatMoney(netSalesRevenue)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {lang === 'bn' ? `মোট ডিসকাউন্ট দেওয়া হয়েছে: -${formatMoney(totalDiscounts)}` : `Discounts allowed: -${formatMoney(totalDiscounts)}`}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {lang === 'bn' ? '২. গ্রস প্রফিট (Gross Profit)' : '2. Gross Profit (Revenue - COGS)'}
          </span>
          <p className="text-2xl font-black text-emerald-600 mt-2">
            {formatMoney(grossProfit)}
          </p>
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mt-1">
            <span>Margin: {grossMarginPercent}%</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-500">COGS: {formatMoney(totalCOGS)}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {lang === 'bn' ? '৩. নিট খাঁটি লাভ (Net Profit)' : '3. Final Net Profit'}
          </span>
          <p className={`text-2xl font-black mt-2 ${netProfit >= 0 ? 'text-blue-600' : 'text-rose-600'}`}>
            {formatMoney(netProfit)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {lang === 'bn' 
              ? `দোকান খরচ (${formatMoney(totalOperatingExpenses)}) বাদে নিট মার্জিন: ${netMarginPercent}%` 
              : `After ${formatMoney(totalOperatingExpenses)} operating overheads (Net Margin: ${netMarginPercent}%)`}
          </p>
        </div>
      </div>

      {/* Itemized Accounting Statement Sheet */}
      <Card
        title={lang === 'bn' ? 'আনুষ্ঠানিক আয়-ব্যয় হিসাবপত্র (Formal P&L Breakdown)' : 'Formal Income Statement Breakdown'}
        subtitle={`Period: All-Time Trading History • Prepared for ${settings.shopName}`}
      >
        <div className="divide-y divide-slate-100 text-xs">
          {/* Section: Revenue */}
          <div className="py-3">
            <h4 className="font-bold text-slate-900 uppercase text-[11px] mb-2 tracking-wider">
              {lang === 'bn' ? 'ক. বিক্রয় আয় (Operating Revenue)' : 'A. Operating Revenue'}
            </h4>
            <div className="space-y-1.5 text-slate-600 pl-4">
              <div className="flex justify-between">
                <span>Gross Merchandise Sales (মূল খুচরা বিক্রয়)</span>
                <span className="font-mono">{formatMoney(grossSalesRevenue)}</span>
              </div>
              <div className="flex justify-between text-rose-600">
                <span>Less: Customer Discounts Allowed (ছাড়)</span>
                <span className="font-mono">-{formatMoney(totalDiscounts)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-100">
                <span>Net Sales Revenue</span>
                <span className="font-mono">{formatMoney(netSalesRevenue)}</span>
              </div>
            </div>
          </div>

          {/* Section: COGS */}
          <div className="py-3">
            <h4 className="font-bold text-slate-900 uppercase text-[11px] mb-2 tracking-wider">
              {lang === 'bn' ? 'খ. বিক্রিত পণ্যের ক্রয়মূল্য (Cost of Goods Sold - COGS)' : 'B. Cost of Goods Sold (COGS)'}
            </h4>
            <div className="space-y-1.5 text-slate-600 pl-4">
              <div className="flex justify-between">
                <span>Cost of Raw Materials & Purchased Accessories Sold</span>
                <span className="font-mono text-rose-700 font-semibold">-{formatMoney(totalCOGS)}</span>
              </div>
              <p className="text-[10px] text-slate-400">
                * Calculated dynamically using the exact purchase cost snapshot captured during checkout.
              </p>
              <div className="flex justify-between font-bold text-emerald-700 pt-1 border-t border-slate-100">
                <span>GROSS PROFIT (গ্রস প্রফিট)</span>
                <span className="font-mono">{formatMoney(grossProfit)}</span>
              </div>
            </div>
          </div>

          {/* Section: Operating Expenses */}
          <div className="py-3">
            <h4 className="font-bold text-slate-900 uppercase text-[11px] mb-2 tracking-wider">
              {lang === 'bn' ? 'গ. পরিচালনা ব্যয় (Operating Overhead Expenses)' : 'C. Operating Overhead Expenses'}
            </h4>
            <div className="space-y-1.5 text-slate-600 pl-4">
              {expenses.map(exp => (
                <div key={exp.id} className="flex justify-between">
                  <span>{exp.title} ({exp.category})</span>
                  <span className="font-mono">-{formatMoney(exp.amount)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-100">
                <span>Total Operating Overheads</span>
                <span className="font-mono text-rose-600">-{formatMoney(totalOperatingExpenses)}</span>
              </div>
            </div>
          </div>

          {/* Section: Final Net Profit */}
          <div className="py-4 bg-slate-50/80 px-4 rounded-xl mt-3 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                {lang === 'bn' ? 'চূড়ান্ত নিট মুনাফা (NET PROFIT / EBITDA)' : 'FINAL NET PROFIT / EBITDA'}
              </h3>
              <p className="text-[11px] text-slate-500">
                Gross Profit minus Total Operating Overheads
              </p>
            </div>
            <div className="text-right">
              <span className={`text-xl font-black font-mono ${netProfit >= 0 ? 'text-blue-600' : 'text-rose-600'}`}>
                {formatMoney(netProfit)}
              </span>
              <p className="text-[10px] text-slate-500 font-semibold">Margin: {netMarginPercent}%</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Category Performance Breakdown */}
      <Card
        title={lang === 'bn' ? 'ক্যাটাগরি ভিত্তিক বিক্রয় ও লাভজনকতা' : 'Sales & Profit Contribution by Category'}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4 text-center">Units Sold</th>
                <th className="py-2.5 px-4 text-right">Revenue</th>
                <th className="py-2.5 px-4 text-right">COGS</th>
                <th className="py-2.5 px-4 text-right">Gross Profit</th>
                <th className="py-2.5 px-4 text-right">Margin %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {Object.entries(categorySummary).map(([cat, data]) => {
                const catProfit = data.revenue - data.cost;
                const catMargin = data.revenue > 0 ? Math.round((catProfit / data.revenue) * 100) : 0;

                return (
                  <tr key={cat} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-4 font-bold text-slate-900">{cat}</td>
                    <td className="py-2.5 px-4 text-center font-semibold text-slate-700">{data.units} Pcs</td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-slate-900">
                      {formatMoney(data.revenue)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-600">
                      {formatMoney(data.cost)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-600">
                      +{formatMoney(catProfit)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-slate-700">
                      {catMargin}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
