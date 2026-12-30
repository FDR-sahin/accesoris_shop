import React, { useState, useMemo } from 'react';
import { useApp } from '../../../context/AppContext';
import { StockMovementType, Product } from '../../../types';
import { 
  Boxes, 
  ArrowDownRight, 
  ArrowUpRight, 
  AlertTriangle, 
  History, 
  SlidersHorizontal, 
  Search, 
  CheckCircle2, 
  Wrench,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  Calendar
} from 'lucide-react';
import { Card } from '../../common/Card';
import { Button } from '../../common/Button';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { Input, Select } from '../../common/Input';

export const InventoryList: React.FC = () => {
  const { 
    products, 
    stockMovements, 
    adjustStock, 
    formatMoney, 
    lang, 
    hasPermission 
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'balances' | 'movements'>('balances');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Month Filter State: 'YYYY-MM' or 'ALL'
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);

  // Compute available months from stockMovements data
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    set.add(currentMonthKey);
    const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthKey = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;
    set.add(prevMonthKey);

    stockMovements.forEach(m => {
      if (m.createdAt && m.createdAt.length >= 7) {
        set.add(m.createdAt.substring(0, 7));
      }
    });

    return Array.from(set).sort().reverse();
  }, [stockMovements, currentMonthKey]);

  const formatMonthName = (monthKey: string) => {
    if (monthKey === 'ALL') return lang === 'bn' ? 'সব মাসের ইতিহাস (All Time)' : 'All Time History';
    const [year, month] = monthKey.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    return date.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
      year: 'numeric',
      month: 'long',
    });
  };

  // Filtered movements based on selected month and search query
  const filteredMovements = useMemo(() => {
    return stockMovements.filter(m => {
      // Month match
      if (selectedMonth !== 'ALL') {
        if (!m.createdAt || !m.createdAt.startsWith(selectedMonth)) return false;
      }
      // Search query match
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        m.productName.toLowerCase().includes(q) ||
        m.sku.toLowerCase().includes(q) ||
        m.referenceId.toLowerCase().includes(q) ||
        m.performedBy.toLowerCase().includes(q)
      );
    });
  }, [stockMovements, selectedMonth, searchQuery]);

  // Movement KPI stats for the selected month
  const monthInwardQty = useMemo(() => {
    return filteredMovements
      .filter(m => m.quantityDelta > 0)
      .reduce((sum, m) => sum + m.quantityDelta, 0);
  }, [filteredMovements]);

  const monthOutwardQty = useMemo(() => {
    return filteredMovements
      .filter(m => m.quantityDelta < 0)
      .reduce((sum, m) => sum + Math.abs(m.quantityDelta), 0);
  }, [filteredMovements]);

  const monthDamageQty = useMemo(() => {
    return filteredMovements
      .filter(m => m.type === 'DAMAGE_LOSS')
      .reduce((sum, m) => sum + Math.abs(m.quantityDelta), 0);
  }, [filteredMovements]);

  // Total current inventory valuation
  const totalCostValuation = useMemo(() => {
    return products.reduce((sum, p) => sum + p.currentStock * p.costPrice, 0);
  }, [products]);

  const totalRetailValuation = useMemo(() => {
    return products.reduce((sum, p) => sum + p.currentStock * p.sellingPrice, 0);
  }, [products]);

  const lowStockCount = useMemo(() => {
    return products.filter(p => p.currentStock <= p.alertThreshold).length;
  }, [products]);

  // Adjustment modal
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [adjustType, setAdjustType] = useState<StockMovementType>('DAMAGE_LOSS');
  const [qtyDelta, setQtyDelta] = useState<number>(-1);
  const [adjustReason, setAdjustReason] = useState('');

  const canAdjust = hasPermission('inventory:adjust');

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;

    adjustStock({
      productId: selectedProductId,
      type: adjustType,
      quantityDelta: qtyDelta,
      reason: adjustReason || 'Physical inventory audit adjustment',
    });

    setIsAdjustModalOpen(false);
    setSelectedProductId('');
    setAdjustReason('');
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-5 bg-slate-100 min-h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {lang === 'bn' ? 'মজুদ নিয়ন্ত্রণ ও স্টক মুভমেন্ট লেজার' : 'Inventory & Stock Movement Ledger'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {lang === 'bn'
              ? 'মাসের হিসেবে পণ্যের আগমন-নির্গমন, ইনভেন্টরি অডিট, ক্ষতিপূরণ ও বর্তমান মজুদের লাইভ হিসাব'
              : 'Real-time stock ledger tracking monthly sales, purchases, showroom damages, and reconciliations.'}
          </p>
        </div>

        {canAdjust && (
          <Button
            variant="outline"
            size="sm"
            icon={<Wrench className="h-4 w-4 text-amber-600" />}
            onClick={() => {
              if (products.length > 0) {
                setSelectedProductId(products[0].id);
              }
              setIsAdjustModalOpen(true);
            }}
            className="shadow-2xs bg-white hover:bg-slate-50"
          >
            {lang === 'bn' ? 'স্টক অ্যাডজাস্টমেন্ট / ড্যামেজ এন্ট্রি' : 'Stock Adjustment / Damage'}
          </Button>
        )}
      </div>

      {/* Sub-Tab Navigation & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setActiveSubTab('balances')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'balances'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {lang === 'bn' ? '📦 বর্তমান মজুদ স্থিতি (Stock Balances)' : 'Current Stock Balances'}
          </button>
          <button
            onClick={() => setActiveSubTab('movements')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'movements'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {lang === 'bn' ? '📋 মাসিক স্টক মুভমেন্ট লেজার (Audit Log)' : 'Stock Movement History'}
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder={lang === 'bn' ? 'পণ্য, SKU বা রেফারেন্স খুঁজুন...' : 'Filter items or reference...'}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* VIEW 1: Current Stock Balances Table */}
      {activeSubTab === 'balances' && (
        <div className="space-y-4">
          {/* Inventory Valuation KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                দোকানে মোট কেনা মূলধন (Stock at Cost):
              </span>
              <p className="text-2xl font-black text-slate-900 mt-1 font-mono">
                {formatMoney(totalCostValuation)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                বর্তমানে সেলফ ও গুদামে মজুত মালের পাইকারি মূল্য
              </p>
            </div>

            <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                সম্ভাব্য খুচরা বিক্রয়মূল্য (Retail Value):
              </span>
              <p className="text-2xl font-black text-blue-600 mt-1 font-mono">
                {formatMoney(totalRetailValuation)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                সব মাল বিক্রি হলে প্রত্যাশিত মোট ক্যাশ সেলস
              </p>
            </div>

            <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                স্টক সতর্কতা (Low Stock / Reorder):
              </span>
              <p className="text-2xl font-black text-amber-600 mt-1 font-mono">
                {lowStockCount} টি আইটেম
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                মজুদ শেষ হওয়ার পথে, মহাজনকে দ্রুত অর্ডার দিতে হবে
              </p>
            </div>
          </div>

          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">পণ্যের নাম ও SKU</th>
                    <th className="py-3 px-4">ক্যাটেগরি</th>
                    <th className="py-3 px-4 text-right">গড় কেনা দাম</th>
                    <th className="py-3 px-4 text-center">বর্তমান মজুদ (Stock)</th>
                    <th className="py-3 px-4 text-right">মোট কেনা মূল্য</th>
                    <th className="py-3 px-4 text-right">মোট বিক্রয়মূল্য</th>
                    <th className="py-3 px-4 text-center">স্টক অবস্থা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map(p => {
                    const totalCostVal = p.currentStock * p.costPrice;
                    const totalRetailVal = p.currentStock * p.sellingPrice;
                    const isLow = p.currentStock > 0 && p.currentStock <= p.alertThreshold;
                    const isOut = p.currentStock === 0;

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">SKU: {p.sku}</p>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{p.category}</td>
                        <td className="py-3 px-4 text-right font-mono text-slate-700">
                          {formatMoney(p.costPrice)}
                        </td>
                        <td className="py-3 px-4 text-center font-extrabold text-sm text-slate-900">
                          {p.currentStock} পিস
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                          {formatMoney(totalCostVal)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-blue-600">
                          {formatMoney(totalRetailVal)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {isOut ? (
                            <Badge variant="danger" size="sm">স্টক শূন্য (Out of Stock)</Badge>
                          ) : isLow ? (
                            <Badge variant="warning" size="sm">স্টক কম (≤{p.alertThreshold})</Badge>
                          ) : (
                            <Badge variant="success" size="sm">পর্যাপ্ত মজুদ (Optimal)</Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* VIEW 2: Stock Movements Audit Ledger with Month Filter */}
      {activeSubTab === 'movements' && (
        <div className="space-y-4">
          {/* Month Filter Selector Bar */}
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedMonth(currentMonthKey)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  selectedMonth === currentMonthKey
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                চলতি মাস ({formatMonthName(currentMonthKey)})
              </button>

              <select
                value={selectedMonth}
                onChange={e => setSelectedMonth(e.target.value)}
                className="px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-300 bg-white text-slate-800 shadow-2xs cursor-pointer"
              >
                <option value="ALL">সব মাসের মোট মুভমেন্ট (All Time)</option>
                {availableMonths.map(m => (
                  <option key={m} value={m}>
                    {formatMonthName(m)}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-xs text-slate-500 font-medium">
              নির্বাচিত মাস: <span className="font-bold text-blue-600">{formatMonthName(selectedMonth)}</span>
            </div>
          </div>

          {/* 3 Monthly Movement KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                {formatMonthName(selectedMonth)} এ মালামাল প্রবেশ (Inward):
              </span>
              <p className="text-2xl font-black text-emerald-600 mt-1 font-mono">
                +{monthInwardQty} পিস
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                মহাজনের চালান বা কাস্টমার রিটার্নে স্টকে যোগ হয়েছে
              </p>
            </div>

            <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                {formatMonthName(selectedMonth)} এ বিক্রয় ও নির্গমন (Outward):
              </span>
              <p className="text-2xl font-black text-rose-600 mt-1 font-mono">
                -{monthOutwardQty} পিস
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                কাউন্টারে বা অনলাইনে কাস্টমারের কাছে বিক্রি হয়েছে
              </p>
            </div>

            <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                {formatMonthName(selectedMonth)} এ ড্যামেজ ও সমন্বয়:
              </span>
              <p className="text-2xl font-black text-amber-600 mt-1 font-mono">
                {monthDamageQty} পিস
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                ভেঙে যাওয়া, নষ্ট হওয়া বা অডিটের মাধ্যমে সমন্বয়কৃত
              </p>
            </div>
          </div>

          {/* Movements Table */}
          <Card 
            title={`${formatMonthName(selectedMonth)} এর স্টক মুভমেন্ট অডিট লগ`}
            subtitle={`মোট লেনদেন: ${filteredMovements.length} টি এন্ট্রি`}
            padding="none"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">তারিখ ও সময়</th>
                    <th className="py-3 px-4">মুভমেন্ট টাইপ</th>
                    <th className="py-3 px-4">পণ্যের নাম ও SKU</th>
                    <th className="py-3 px-4 text-center">পরিমাণ পরিবর্তন</th>
                    <th className="py-3 px-4 text-center">অবশিষ্ট মজুদ</th>
                    <th className="py-3 px-4">চালান / রেফারেন্স</th>
                    <th className="py-3 px-4">কর্মকর্তা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMovements.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        <History className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                        <p>{formatMonthName(selectedMonth)} এ কোনো স্টক মুভমেন্টের রেকর্ড নেই।</p>
                      </td>
                    </tr>
                  ) : (
                    filteredMovements.map(m => {
                      const isPositive = m.quantityDelta > 0;

                      const typeLabels: Record<StockMovementType, { label: string; badge: 'success' | 'danger' | 'warning' | 'info' | 'neutral' }> = {
                        PURCHASE_RECEIVE: { label: 'ক্রয় চালান (Purchase In)', badge: 'success' },
                        POS_SALE: { label: 'পিওএস বিক্রয় (POS Sale)', badge: 'neutral' },
                        CUSTOMER_RETURN: { label: 'কাস্টমার রিটার্ন', badge: 'info' },
                        SUPPLIER_RETURN: { label: 'মহাজনকে ফেরত', badge: 'warning' },
                        DAMAGE_LOSS: { label: 'ড্যামেজ / নষ্ট হওয়া', badge: 'danger' },
                        MANUAL_ADJUSTMENT: { label: 'অডিট সমন্বয়', badge: 'warning' },
                      };

                      const typeInfo = typeLabels[m.type] || { label: m.type, badge: 'neutral' };

                      return (
                        <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                            {new Date(m.createdAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')}
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant={typeInfo.badge} size="sm">
                              {typeInfo.label}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-slate-900">{m.productName}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{m.sku}</p>
                          </td>
                          <td className="py-3 px-4 text-center font-mono font-extrabold">
                            <span
                              className={`inline-flex items-center gap-0.5 px-2.5 py-1 rounded text-xs ${
                                isPositive
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {isPositive ? '+' : ''}
                              {m.quantityDelta}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center font-bold text-slate-900 font-mono">
                            {m.balanceAfter} পিস
                          </td>
                          <td className="py-3 px-4 font-mono text-blue-600">
                            <p>{m.referenceId}</p>
                            {m.reason && <p className="text-[10px] text-slate-400">{m.reason}</p>}
                          </td>
                          <td className="py-3 px-4 text-slate-600 font-medium">
                            {m.performedBy}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      {isAdjustModalOpen && (
        <Modal
          isOpen={isAdjustModalOpen}
          onClose={() => setIsAdjustModalOpen(false)}
          title={lang === 'bn' ? 'স্টক অ্যাডজাস্টমেন্ট ও ক্ষতিপূরণ' : 'Stock Adjustment & Damage Write-Off'}
          subtitle="Record damaged stock or reconcile discrepancy with full audit trail"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button variant="outline" size="sm" onClick={() => setIsAdjustModalOpen(false)}>
                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
              </Button>
              <Button variant="primary" size="sm" onClick={handleAdjustSubmit}>
                {lang === 'bn' ? 'অ্যাডজাস্টমেন্ট সম্পন্ন করুন' : 'Confirm Adjustment'}
              </Button>
            </div>
          }
        >
          <form onSubmit={handleAdjustSubmit} className="space-y-4">
            <Select
              label={lang === 'bn' ? 'পণ্য নির্বাচন করুন' : 'Select Product'}
              value={selectedProductId}
              onChange={e => setSelectedProductId(e.target.value)}
              options={products.map(p => ({
                value: p.id,
                label: `${p.name} (Current Stock: ${p.currentStock})`,
              }))}
            />

            <Select
              label={lang === 'bn' ? 'অ্যাডজাস্টমেন্ট টাইপ' : 'Adjustment Type'}
              value={adjustType}
              onChange={e => {
                const t = e.target.value as StockMovementType;
                setAdjustType(t);
                if (t === 'DAMAGE_LOSS' || t === 'SUPPLIER_RETURN') {
                  setQtyDelta(-Math.abs(qtyDelta));
                } else if (t === 'CUSTOMER_RETURN') {
                  setQtyDelta(Math.abs(qtyDelta));
                }
              }}
              options={[
                { value: 'DAMAGE_LOSS', label: 'Damage / Defect Write-off (Reduce Stock -)' },
                { value: 'MANUAL_ADJUSTMENT', label: 'Manual Physical Count Correction (+/-)' },
                { value: 'CUSTOMER_RETURN', label: 'Customer Return (Increase Stock +)' },
                { value: 'SUPPLIER_RETURN', label: 'Supplier Return (Reduce Stock -)' },
              ]}
            />

            <Input
              label={lang === 'bn' ? 'স্টক পরিবর্তন পরিমাণ (+ বা -)' : 'Stock Quantity Delta (+ or -)'}
              type="number"
              value={qtyDelta}
              onChange={e => setQtyDelta(Number(e.target.value))}
              helperText="Negative number reduces stock, positive increases stock"
            />

            <Input
              label={lang === 'bn' ? 'অ্যাডজাস্টমেন্টের কারণ' : 'Reason / Notes'}
              required
              value={adjustReason}
              onChange={e => setAdjustReason(e.target.value)}
              placeholder="e.g. Scratched during display, found 1 extra during monthly audit"
            />
          </form>
        </Modal>
      )}
    </div>
  );
};
