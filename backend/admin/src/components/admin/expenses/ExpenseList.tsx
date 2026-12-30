import React, { useState, useMemo } from 'react';
import { useApp } from '../../../context/AppContext';
import { Expense, ExpenseCategory, PaymentMethod } from '../../../types';
import { 
  Plus, 
  Calendar, 
  PieChart, 
  DollarSign, 
  Receipt, 
  User, 
  Filter,
  ArrowUpRight,
  TrendingDown,
  Building,
  Zap,
  Users,
  Coffee,
  Package
} from 'lucide-react';
import { Card } from '../../common/Card';
import { Button } from '../../common/Button';
import { Modal } from '../../common/Modal';
import { Input, Select } from '../../common/Input';

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Shop Rent',
  'Staff Salaries',
  'Electricity & Utilities',
  'Staff Refreshment & Snacks',
  'Packaging & Bags',
  'Marketing & Promotion',
  'Maintenance & Repairs',
  'Miscellaneous',
];

export const ExpenseList: React.FC = () => {
  const { expenses, saveExpense, formatMoney, lang, hasPermission } = useApp();

  // Month Filter State: 'YYYY-MM' or 'ALL'
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [recipient, setRecipient] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Shop Rent');
  const [amount, setAmount] = useState<number>(0);
  const [expenseDate, setExpenseDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [notes, setNotes] = useState('');

  const canManage = hasPermission('expenses:manage');

  // Compute unique months available in expenses data
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    set.add(currentMonthKey);

    // Also add previous month
    const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthKey = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;
    set.add(prevMonthKey);

    expenses.forEach(e => {
      if (e.createdAt) {
        const key = e.createdAt.slice(0, 7);
        if (key) set.add(key);
      }
    });

    return Array.from(set).sort().reverse();
  }, [expenses, currentMonthKey]);

  // Format month label nicely: "2026-11" -> "নভেম্বর ২০২৬" or "November 2026"
  const formatMonthName = (monthKey: string) => {
    if (monthKey === 'ALL') return lang === 'bn' ? 'সব মাসের মোট খরচ (All Time)' : 'All Time Expenses';
    const [year, month] = monthKey.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    return date.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
      year: 'numeric',
      month: 'long',
    });
  };

  // Filtered expenses based on selected month
  const filteredExpenses = useMemo(() => {
    if (selectedMonth === 'ALL') return expenses;
    return expenses.filter(e => e.createdAt && e.createdAt.startsWith(selectedMonth));
  }, [expenses, selectedMonth]);

  // Total for selected month
  const totalMonthExpense = useMemo(() => {
    return filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  }, [filteredExpenses]);

  // Category breakdown for selected month
  const categoryBreakdown = useMemo(() => {
    const summary: Record<string, { count: number; total: number }> = {};
    filteredExpenses.forEach(e => {
      if (!summary[e.category]) {
        summary[e.category] = { count: 0, total: 0 };
      }
      summary[e.category].count += 1;
      summary[e.category].total += e.amount;
    });

    return Object.entries(summary).sort((a, b) => b[1].total - a[1].total);
  }, [filteredExpenses]);

  // Highest expense item in selected month
  const highestExpense = useMemo(() => {
    if (filteredExpenses.length === 0) return null;
    return [...filteredExpenses].sort((a, b) => b.amount - a.amount)[0];
  }, [filteredExpenses]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || amount <= 0) return;

    const fullTitle = recipient.trim() ? `${title} (প্রাপক: ${recipient.trim()})` : title;

    saveExpense({
      title: fullTitle,
      category,
      amount,
      paymentMethod,
      notes,
      createdAt: expenseDate ? new Date(expenseDate).toISOString() : new Date().toISOString(),
    });

    setIsModalOpen(false);
    setTitle('');
    setRecipient('');
    setAmount(0);
    setNotes('');
    setExpenseDate(new Date().toISOString().slice(0, 10));
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-5 bg-slate-100 min-h-full">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>দোকানের মাসভিত্তিক খরচ তালিকা (Operating Expenses)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            দোকান ভাড়া, কর্মচারীর বেতন, বিদ্যুৎ বিল ও আনুষঙ্গিক খরচের মাসওয়ারি নিখুঁত হিসাব
          </p>
        </div>

        {canManage && (
          <Button
            variant="primary"
            size="md"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setIsModalOpen(true)}
            className="shadow-md bg-blue-600 hover:bg-blue-700"
          >
            নতুন খরচ এন্ট্রি করুন
          </Button>
        )}
      </div>

      {/* Month Filter Selector Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-blue-600" />
          <span className="text-xs font-bold text-slate-700">হিসাবের মাস নির্বাচন করুন:</span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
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
            <option value="ALL">সব মাসের মোট খরচ (All Time)</option>
            {availableMonths.map(m => (
              <option key={m} value={m}>
                {formatMonthName(m)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3 Monthly KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Card 1: Total Expense for Selected Month */}
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            {formatMonthName(selectedMonth)} এর মোট খরচ:
          </span>
          <p className="text-2xl font-black text-rose-600 mt-1 font-mono">
            {formatMoney(totalMonthExpense)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            মোট {filteredExpenses.length} টি ভাউচার এন্ট্রি করা হয়েছে
          </p>
        </div>

        {/* Card 2: Top Expense Category */}
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            এই মাসের সর্বোচ্চ খরচের খাত:
          </span>
          <p className="text-base font-extrabold text-slate-900 mt-1 truncate">
            {categoryBreakdown[0] ? categoryBreakdown[0][0] : 'কোনো খরচ নেই'}
          </p>
          <p className="text-xs font-bold text-blue-600 font-mono mt-0.5">
            {categoryBreakdown[0] ? formatMoney(categoryBreakdown[0][1].total) : '৳০'}
          </p>
        </div>

        {/* Card 3: Single Largest Expense */}
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            সবচেয়ে বড় একক পেমেন্ট:
          </span>
          <p className="text-base font-extrabold text-slate-900 mt-1 truncate">
            {highestExpense ? highestExpense.title : 'N/A'}
          </p>
          <p className="text-xs font-bold text-emerald-600 font-mono mt-0.5">
            {highestExpense ? formatMoney(highestExpense.amount) : '৳০'}
          </p>
        </div>
      </div>

      {/* Monthly Category Breakdown Pills */}
      {categoryBreakdown.length > 0 && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2.5 flex items-center gap-1.5">
            <PieChart className="h-4 w-4 text-blue-600" />
            <span>{formatMonthName(selectedMonth)} - কোন খাতে কত টাকা খরচ হয়েছে:</span>
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {categoryBreakdown.map(([cat, data]) => (
              <div key={cat} className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                <p className="text-xs font-bold text-slate-800 truncate" title={cat}>
                  {cat}
                </p>
                <p className="text-sm font-extrabold text-rose-600 font-mono mt-0.5">
                  {formatMoney(data.total)}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {data.count} টি পেমেন্ট
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expense Vouchers Table for Selected Month */}
      <Card 
        title={`${formatMonthName(selectedMonth)} এর খরচের ভাউচার তালিকা`}
        subtitle={`মোট খরচ: ${formatMoney(totalMonthExpense)} • ${filteredExpenses.length} টি ভাউচার`}
        padding="none"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">ভাউচার নং</th>
                <th className="py-3 px-4">তারিখ</th>
                <th className="py-3 px-4">খরচের বিবরণ ও প্রাপক</th>
                <th className="py-3 px-4">ক্যাটাগরি</th>
                <th className="py-3 px-4">পেমেন্ট মাধ্যম</th>
                <th className="py-3 px-4 text-right">টাকার পরিমাণ</th>
                <th className="py-3 px-4">এন্ট্রি করেছেন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    এই মাসে কোনো খরচের ভাউচার রেকর্ড করা নেই।
                  </td>
                </tr>
              ) : (
                filteredExpenses.map(exp => (
                  <tr key={exp.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-blue-600">
                      {exp.voucherNumber}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-mono text-[11px] whitespace-nowrap">
                      {new Date(exp.createdAt).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{exp.title}</p>
                      {exp.notes && <p className="text-[10px] text-slate-400 mt-0.5">{exp.notes}</p>}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-700">
                      {exp.paymentMethod === 'CASH' ? '💵 ক্যাশ' : exp.paymentMethod === 'BKASH' ? '📱 বিকাশ' : '🏦 ব্যাংক'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-black text-sm text-rose-600">
                      {formatMoney(exp.amount)}
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-[11px]">
                      {exp.recordedBy}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Record Expense Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="নতুন খরচের ভাউচার এন্ট্রি"
          subtitle="এই খরচটি চলতি মাসের গ্রস প্রফিট থেকে বাদ গিয়ে নিট প্রফিট হিসাব হবে"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                বাতিল
              </Button>
              <Button variant="primary" size="sm" onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
                ভাউচার সেভ করুন
              </Button>
            </div>
          }
        >
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              label="খরচের বিবরণ / টাইটেল:"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="যেমন: দোকান ভাড়া, কর্মচারীর বেতন, কারেন্ট বিল, নাস্তা"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="কাকে টাকা দিলেন / প্রাপকের নাম (ঐচ্ছিক):"
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
                placeholder="যেমন: বাড়িওয়ালা রহিম সাহেব / স্টাফ কবির"
              />

              <Input
                label="খরচের তারিখ:"
                type="date"
                required
                value={expenseDate}
                onChange={e => setExpenseDate(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                label="খরচের ক্যাটাগরি:"
                value={category}
                onChange={e => setCategory(e.target.value as ExpenseCategory)}
                options={EXPENSE_CATEGORIES.map(c => ({ value: c, label: c }))}
              />

              <Input
                label="টাকার পরিমাণ (৳):"
                type="number"
                min="1"
                required
                value={amount || ''}
                onChange={e => setAmount(Number(e.target.value))}
                placeholder="যেমন: ৫০০০"
              />
            </div>

            <Select
              label="পেমেন্ট মাধ্যম:"
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}
              options={[
                { value: 'CASH', label: '💵 ক্যাশ বাক্স (Cash)' },
                { value: 'BKASH', label: '📱 বিকাশ / নগদ (bKash/Nagad)' },
                { value: 'BANK_TRANSFER', label: '🏦 ব্যাংক একাউন্ট (Bank)' },
              ]}
            />

            <Input
              label="রেফারেন্স নোট / মানি রসিদ নম্বর (ঐচ্ছিক):"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="যেমন: মানি রিসিট নং #৪২০১ বা চেক নম্বর"
            />
          </form>
        </Modal>
      )}
    </div>
  );
};
