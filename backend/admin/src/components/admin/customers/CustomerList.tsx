import React, { useState, useMemo } from 'react';
import { useApp } from '../../../context/AppContext';
import { Customer, PaymentMethod } from '../../../types';
import { 
  Users, 
  Plus, 
  Search, 
  Phone, 
  Mail, 
  MapPin, 
  DollarSign, 
  MessageSquare,
  Send,
  AlertCircle,
  CheckCircle2,
  Clock,
  Filter
} from 'lucide-react';
import { Card } from '../../common/Card';
import { Button } from '../../common/Button';
import { Modal } from '../../common/Modal';
import { Input, Select } from '../../common/Input';

export const CustomerList: React.FC = () => {
  const { 
    customers, 
    saveCustomer, 
    recordCustomerDuePayment, 
    sendCustomerDueReminder, 
    formatMoney, 
    lang, 
    settings,
    addToast 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterDueOnly, setFilterDueOnly] = useState<'all' | 'due' | 'clear'>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCollectModalOpen, setIsCollectModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [sendingCustId, setSendingCustId] = useState<string | null>(null);

  // New Customer form
  const [newCust, setNewCust] = useState<Partial<Customer>>({
    name: '',
    phone: '',
    email: '',
    address: '',
  });

  // Collect form
  const [collectAmount, setCollectAmount] = useState<number>(0);
  const [collectMethod, setCollectMethod] = useState<PaymentMethod>('CASH');

  // Total Due calculation
  const totalReceivable = useMemo(() => {
    return customers.reduce((sum, c) => sum + (c.currentDue || 0), 0);
  }, [customers]);

  const dueCustomersCount = useMemo(() => {
    return customers.filter(c => c.currentDue > 0).length;
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      // Due filter
      if (filterDueOnly === 'due' && c.currentDue <= 0) return false;
      if (filterDueOnly === 'clear' && c.currentDue > 0) return false;

      // Search filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.email && c.email.toLowerCase().includes(q))
      );
    });
  }, [customers, filterDueOnly, searchQuery]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCust.name || !newCust.phone) return;

    saveCustomer(newCust);
    setIsCreateModalOpen(false);
    setNewCust({ name: '', phone: '', email: '', address: '' });
  };

  const handleCollectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || collectAmount <= 0) return;

    recordCustomerDuePayment(selectedCustomer.id, collectAmount, collectMethod);
    setIsCollectModalOpen(false);
    setSelectedCustomer(null);
    setCollectAmount(0);
  };

  // 1-Click WhatsApp Reminder (100% Free)
  const sendWhatsAppReminder = (cust: Customer) => {
    let cleanPhone = cust.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '88' + cleanPhone;
    } else if (!cleanPhone.startsWith('880')) {
      cleanPhone = '880' + cleanPhone;
    }

    const message = encodeURIComponent(
      `আসসালামু আলাইকুম ${cust.name},\n${settings.shopName}-এর সাথে কেনাকাটা করার জন্য ধন্যবাদ।\n\nআমাদের রেজিস্টার হিসাব অনুযায়ী আপনার পূর্বের বকেয়া বাকি রয়েছে: ${formatMoney(cust.currentDue)}।\n\nঅনুগ্রহ করে আপনার সুবিধাজনক সময়ে বকেয়া টাকা পরিশোধের জন্য বিনীত অনুরোধ রইল।\nবিকাশ/নগদ নম্বর: ${settings.phone}\n\nধন্যবাদান্তে,\n${settings.shopName}`
    );

    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  // 1-Click Email Reminder via Backend SMTP
  const handleEmailReminder = async (cust: Customer) => {
    if (!cust.email) {
      addToast('warning', 'ইমেইল পাওয়া যায়নি', `${cust.name} এর প্রোফাইলে কোনো ইমেইল নেই। অনুগ্রহ করে ইমেইল যুক্ত করুন।`);
      return;
    }

    try {
      setSendingCustId(cust.id);
      await sendCustomerDueReminder(cust.id);
    } finally {
      setSendingCustId(null);
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-5 bg-slate-100 min-h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>গ্রাহক খাতা ও বকেয়া আদায় (Customers & Receivables)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            নিয়মিত ক্রেতাদের তালিকা, মোট বাকি পাওনা এবং ১-ক্লিকে বকেয়া পরিশোধের নোটিশ পাঠানো
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={<Plus className="h-4 w-4" />}
          onClick={() => setIsCreateModalOpen(true)}
          className="shadow-md bg-blue-600 hover:bg-blue-700"
        >
          নতুন গ্রাহক এন্ট্রি
        </Button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            মোট বকেয়া পাওনা (Total Due):
          </span>
          <p className="text-2xl font-black text-rose-600 mt-1 font-mono">
            {formatMoney(totalReceivable)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {dueCustomersCount} জন গ্রাহকের কাছে পাওনা বাকি রয়েছে
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            মোট নিবন্ধিত গ্রাহক:
          </span>
          <p className="text-2xl font-black text-slate-900 mt-1 font-mono">
            {customers.length} জন
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            দোকান ও অনলাইন অর্ডার মিলিয়ে মোট কাস্টমার
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            বকেয়ামুক্ত গ্রাহক (Clear):
          </span>
          <p className="text-2xl font-black text-emerald-600 mt-1 font-mono">
            {customers.length - dueCustomersCount} জন
          </p>
          <p className="text-[11px] text-emerald-700 mt-1 font-semibold">
            শতভাগ পরিশোধিত খাতা
          </p>
        </div>
      </div>

      {/* Search & Filter Tabs */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setFilterDueOnly('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              filterDueOnly === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            সব গ্রাহক ({customers.length})
          </button>

          <button
            type="button"
            onClick={() => setFilterDueOnly('due')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
              filterDueOnly === 'due'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
            <span>যাদের বাকি আছে ({dueCustomersCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setFilterDueOnly('clear')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              filterDueOnly === 'clear'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            বাকি নেই ({customers.length - dueCustomersCount})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="নাম বা মোবাইল নম্বর দিয়ে খুঁজুন..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Mobile Customer Cards (< md) */}
      <div className="md:hidden space-y-2.5">
        {filteredCustomers.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-400 border border-slate-200">
            কোনো গ্রাহক পাওয়া যায়নি।
          </div>
        ) : (
          filteredCustomers.map(cust => {
            const hasDue = cust.currentDue > 0;
            const isSendingThis = sendingCustId === cust.id;
            return (
              <div key={cust.id} className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">{cust.name}</h3>
                    <p className="text-xs font-mono text-slate-600 mt-0.5">{cust.phone}</p>
                    {cust.email && <p className="text-[11px] font-mono text-blue-700 truncate">{cust.email}</p>}
                  </div>
                  <div className="text-right shrink-0">
                    {hasDue ? (
                      <span className="inline-block px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-mono font-black text-xs">
                        বাকি: {formatMoney(cust.currentDue)}
                      </span>
                    ) : (
                      <span className="inline-block px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                        ✓ ক্লিয়ার
                      </span>
                    )}
                    <p className="text-[10px] text-slate-400 mt-1 font-mono">
                      মোট: {formatMoney(cust.totalSpent)} ({cust.totalOrders} অর্ডার)
                    </p>
                  </div>
                </div>

                {hasDue && (
                  <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => sendWhatsAppReminder(cust)}
                      className="flex-1 py-2 px-2 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEmailReminder(cust)}
                      disabled={isSendingThis}
                      className={`flex-1 py-2 px-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1 cursor-pointer ${
                        cust.email ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>{isSendingThis ? 'যাচ্ছে...' : 'ইমেইল'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCustomer(cust);
                        setCollectAmount(cust.currentDue);
                        setIsCollectModalOpen(true);
                      }}
                      className="flex-1 py-2 px-2 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <DollarSign className="h-3.5 w-3.5" />
                      <span>আদায়</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Customers Table (Desktop md+) */}
      <Card padding="none" className="hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">গ্রাহকের নাম</th>
                <th className="py-3 px-4">মোবাইল নম্বর</th>
                <th className="py-3 px-4">ইমেইল</th>
                <th className="py-3 px-4 text-center">মোট অর্ডার</th>
                <th className="py-3 px-4 text-right">মোট কেনাকাটা</th>
                <th className="py-3 px-4 text-right">বকেয়া বাকি (Due)</th>
                <th className="py-3 px-4 text-right">পদক্ষেপ (Action)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    কোনো গ্রাহক পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(cust => {
                  const hasDue = cust.currentDue > 0;
                  const isSendingThis = sendingCustId === cust.id;

                  return (
                    <tr key={cust.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{cust.name}</p>
                        {cust.address && (
                          <p className="text-[10px] text-slate-400 truncate max-w-[180px]">
                            {cust.address}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">
                        {cust.phone}
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        {cust.email ? (
                          <span className="font-mono text-[11px] text-blue-700">{cust.email}</span>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">ইমেইল নেই</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center font-bold text-slate-800">
                        {cust.totalOrders} টি
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-extrabold text-slate-900">
                        {formatMoney(cust.totalSpent)}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-black text-sm">
                        {hasDue ? (
                          <span className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">
                            +{formatMoney(cust.currentDue)}
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-bold text-xs">
                            ৳০ (ক্লিয়ার)
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {hasDue ? (
                          <div className="flex items-center justify-end gap-1.5 flex-wrap">
                            
                            {/* 1. WhatsApp Button (100% Free) */}
                            <button
                              type="button"
                              onClick={() => sendWhatsAppReminder(cust)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                              title="কাস্টমারের হোয়াটসঅ্যাপে বকেয়ার নোটিশ পাঠান"
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">WhatsApp</span>
                            </button>

                            {/* 2. Email Reminder Button (Automatic HTML Notice) */}
                            <button
                              type="button"
                              onClick={() => handleEmailReminder(cust)}
                              disabled={isSendingThis}
                              className={`px-2.5 py-1.5 rounded-lg font-bold text-[11px] flex items-center gap-1 shadow-2xs transition-colors cursor-pointer ${
                                cust.email
                                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                              }`}
                              title={cust.email ? 'কাস্টমারের ইমেইলে বকেয়া নোটিশ পাঠান' : 'ইমেইল নেই'}
                            >
                              <Mail className="h-3.5 w-3.5" />
                              <span>{isSendingThis ? 'যাচ্ছে...' : 'ইমেইল'}</span>
                            </button>

                            {/* 3. Collect Payment Button */}
                            <Button
                              variant="outline"
                              size="sm"
                              icon={<DollarSign className="h-3.5 w-3.5" />}
                              onClick={() => {
                                setSelectedCustomer(cust);
                                setCollectAmount(cust.currentDue);
                                setIsCollectModalOpen(true);
                              }}
                              className="border-slate-300 text-slate-800 hover:bg-slate-100"
                            >
                              বাকি আদায়
                            </Button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-emerald-700 font-bold px-2 py-1 rounded bg-emerald-50">
                            ✓ ক্লিয়ার
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Customer Modal */}
      {isCreateModalOpen && (
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="নতুন গ্রাহক নিবন্ধন"
          subtitle="নিয়মিত গ্রাহকের প্রোফাইল ও যোগাযোগের তথ্য সংরক্ষণ করুন"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button variant="outline" size="sm" onClick={() => setIsCreateModalOpen(false)}>
                বাতিল
              </Button>
              <Button variant="primary" size="sm" onClick={handleCreateSubmit} className="bg-blue-600 hover:bg-blue-700">
                সংরক্ষণ করুন
              </Button>
            </div>
          }
        >
          <form onSubmit={handleCreateSubmit} className="space-y-3.5">
            <Input
              label="গ্রাহকের পুরো নাম:"
              required
              value={newCust.name || ''}
              onChange={e => setNewCust({ ...newCust, name: e.target.value })}
              placeholder="যেমন: তানভীর আহমেদ"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="মোবাইল নম্বর:"
                required
                value={newCust.phone || ''}
                onChange={e => setNewCust({ ...newCust, phone: e.target.value })}
                placeholder="01712-xxxxxx"
              />
              <Input
                label="ইমেইল এড্রেস (বকেয়া নোটিশ পাঠাতে):"
                type="email"
                value={newCust.email || ''}
                onChange={e => setNewCust({ ...newCust, email: e.target.value })}
                placeholder="customer@gmail.com"
              />
            </div>
            <Input
              label="ঠিকানা / এলাকা:"
              value={newCust.address || ''}
              onChange={e => setNewCust({ ...newCust, address: e.target.value })}
              placeholder="যেমন: ধানমন্ডি, ঢাকা"
            />
          </form>
        </Modal>
      )}

      {/* Collect Due Modal */}
      {isCollectModalOpen && selectedCustomer && (
        <Modal
          isOpen={isCollectModalOpen}
          onClose={() => setIsCollectModalOpen(false)}
          title="গ্রাহকের বকেয়া টাকা আদায়"
          subtitle={`${selectedCustomer.name} এর কাছ থেকে টাকা গ্রহণ (বর্তমান বাকি: ${formatMoney(selectedCustomer.currentDue)})`}
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button variant="outline" size="sm" onClick={() => setIsCollectModalOpen(false)}>
                বাতিল
              </Button>
              <Button variant="primary" size="sm" onClick={handleCollectSubmit} className="bg-emerald-600 hover:bg-emerald-700">
                টাকা গ্রহণ নিশ্চিত করুন
              </Button>
            </div>
          }
        >
          <form onSubmit={handleCollectSubmit} className="space-y-3.5">
            <Input
              label="আদায়কৃত টাকার পরিমাণ (৳):"
              type="number"
              min="1"
              max={selectedCustomer.currentDue}
              required
              value={collectAmount || ''}
              onChange={e => setCollectAmount(Number(e.target.value))}
            />

            <Select
              label="পেমেন্ট গ্রহণের মাধ্যম:"
              value={collectMethod}
              onChange={e => setCollectMethod(e.target.value as PaymentMethod)}
              options={[
                { value: 'CASH', label: '💵 ক্যাশ বাক্স (Cash)' },
                { value: 'BKASH', label: '📱 বিকাশ (bKash)' },
                { value: 'NAGAD', label: '📱 নগদ (Nagad)' },
                { value: 'CARD', label: '💳 ব্যাংক কার্ড (POS Card)' },
              ]}
            />
          </form>
        </Modal>
      )}
    </div>
  );
};
