import React, { useState, useMemo } from 'react';
import { useApp } from '../../../context/AppContext';
import { PaymentMethod, Purchase } from '../../../types';
import { 
  Truck, 
  Plus, 
  Search, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Receipt,
  MessageSquare,
  Mail,
  Send,
  AlertCircle,
  Package,
  Calendar,
  XCircle
} from 'lucide-react';
import { Card } from '../../common/Card';
import { Button } from '../../common/Button';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { Input, Select } from '../../common/Input';

export const PurchaseList: React.FC = () => {
  const { 
    purchases, 
    suppliers, 
    products, 
    createPurchase, 
    receivePurchaseOrder,
    updatePurchaseStatus,
    sendPurchaseOrderEmail,
    formatMoney, 
    lang, 
    settings,
    hasPermission,
    addToast
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('BANK_TRANSFER');
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [orderMode, setOrderMode] = useState<'ORDERED' | 'RECEIVED'>('ORDERED');
  const [notes, setNotes] = useState('');
  const [sendingEmailPoId, setSendingEmailPoId] = useState<string | null>(null);
  
  // Month Filter State: 'YYYY-MM' or 'ALL'
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);

  // Compute available months from purchases data
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    set.add(currentMonthKey);
    const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthKey = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;
    set.add(prevMonthKey);

    purchases.forEach(p => {
      if (p.createdAt && p.createdAt.length >= 7) {
        set.add(p.createdAt.substring(0, 7));
      }
    });

    return Array.from(set).sort().reverse();
  }, [purchases, currentMonthKey]);

  const formatMonthName = (monthKey: string) => {
    if (monthKey === 'ALL') return lang === 'bn' ? 'সব মাসের মোট ক্রয় (All Time)' : 'All Time Purchases';
    const [year, month] = monthKey.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    return date.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
      year: 'numeric',
      month: 'long',
    });
  };

  const filteredPurchases = useMemo(() => {
    if (selectedMonth === 'ALL') return purchases;
    return purchases.filter(p => p.createdAt && p.createdAt.startsWith(selectedMonth));
  }, [purchases, selectedMonth]);

  const totalMonthPurchase = useMemo(() => {
    return filteredPurchases.reduce((sum, p) => sum + p.totalAmount, 0);
  }, [filteredPurchases]);

  const totalMonthDue = useMemo(() => {
    return filteredPurchases.reduce((sum, p) => sum + (p.dueAmount || 0), 0);
  }, [filteredPurchases]);

  const totalMonthReceived = useMemo(() => {
    return filteredPurchases.filter(p => p.status === 'RECEIVED').length;
  }, [filteredPurchases]);

  const totalMonthPending = useMemo(() => {
    return filteredPurchases.filter(p => p.status === 'ORDERED' || p.status === 'CONFIRMED').length;
  }, [filteredPurchases]);

  // Line items state
  const [lineItems, setLineItems] = useState<{ productId: string; quantity: number; unitPurchasePrice: number }[]>([]);

  const canCreate = hasPermission('purchases:create');

  const handleOpenCreate = () => {
    if (suppliers.length > 0) {
      setSelectedSupplierId(suppliers[0].id);
    }
    if (products.length > 0) {
      setLineItems([
        {
          productId: products[0].id,
          quantity: 20,
          unitPurchasePrice: products[0].costPrice || 600,
        },
      ]);
    }
    setOrderMode('ORDERED');
    setPaidAmount(0);
    setNotes('');
    setIsModalOpen(true);
  };

  const handleAddLineItem = () => {
    if (products.length > 0) {
      setLineItems(prev => [
        ...prev,
        {
          productId: products[0].id,
          quantity: 10,
          unitPurchasePrice: products[0].costPrice || 600,
        },
      ]);
    }
  };

  const handleRemoveLineItem = (index: number) => {
    setLineItems(prev => prev.filter((_, i) => i !== index));
  };

  const totalCalculated = lineItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPurchasePrice,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplierId || lineItems.length === 0) return;

    await createPurchase({
      supplierId: selectedSupplierId,
      items: lineItems,
      paidAmount: paidAmount,
      paymentMethod: paymentMethod,
      notes: notes,
      status: orderMode,
    });

    setIsModalOpen(false);
  };

  // 1-Click WhatsApp Purchase Order to Supplier
  const sendWhatsAppPO = (po: Purchase) => {
    const supplier = suppliers.find(s => s.id === po.supplierId);
    if (!supplier) {
      addToast('error', 'মহাজন পাওয়া যায়নি', 'মহাজনের তথ্য পাওয়া যায়নি।');
      return;
    }

    let cleanPhone = supplier.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) cleanPhone = '88' + cleanPhone;
    else if (!cleanPhone.startsWith('880')) cleanPhone = '880' + cleanPhone;

    const itemsText = po.items.map((it, idx) => `  ${idx + 1}. ${it.productName}: ${it.quantity} পিস`).join('\n');

    const message = encodeURIComponent(
      `আসসালামু আলাইকুম ${supplier.name || supplier.companyName},\nআমরা ${settings.shopName}-এর পক্ষ থেকে নিচের মালামালগুলো অর্ডার করতে চাচ্ছি:\n\n📦 ক্রয়াদেশ নং: ${po.poNumber}\n${itemsText}\n\n💰 আনুমানিক মোট মূল্য: ${formatMoney(po.totalAmount)}\n\nঅনুগ্রহ করে জানাবেন আপনাদের কাছে এই মালামাল রেডি আছে কিনা এবং সম্ভাব্য কবে ডেলিভারি দিতে পারবেন।\n\nধন্যবাদান্তে,\n${settings.shopName}\nফোন: ${settings.phone}`
    );

    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  // 1-Click Email Purchase Order to Supplier
  const handleEmailPO = async (po: Purchase) => {
    const supplier = suppliers.find(s => s.id === po.supplierId);
    if (!supplier?.email) {
      addToast('warning', 'ইমেইল নেই', `${supplier?.companyName || 'মহাজন'} এর কোনো ইমেইল এড্রেস সংরক্ষিত নেই।`);
      return;
    }

    try {
      setSendingEmailPoId(po.id);
      await sendPurchaseOrderEmail(po.id);
    } finally {
      setSendingEmailPoId(null);
    }
  };

  // Mark Stock as Received into Inventory
  const handleReceiveStock = async (poId: string) => {
    if (window.confirm('আপনি কি নিশ্চিত যে মালামালগুলো দোকানে বুঝে পেয়েছেন? এটি ইনভেন্টরিতে পণ্যের স্টক বৃদ্ধি করবে।')) {
      await receivePurchaseOrder(poId);
    }
  };

  // Change PO Status (Does NOT touch inventory stock)
  const handleStatusChange = async (poId: string, newStatus: 'ORDERED' | 'CONFIRMED' | 'CANCELLED', label: string) => {
    if (window.confirm(`আপনি কি এই অর্ডারের স্ট্যাটাস "${label}" করতে চান? (এটি ইনভেন্টরি স্টক পরিবর্তন করবে না)`)) {
      await updatePurchaseStatus(poId, newStatus);
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-5 bg-slate-100 min-h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>ক্রয় চালান ও মালামাল রিকুইজিশন (Purchases & PO)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            মহাজনদের অর্ডার পাঠানো, স্টক কনফার্মেশন ও দোকানে মালামাল আসার পর স্টকে যুক্ত করা
          </p>
        </div>

        {canCreate && (
          <Button
            variant="primary"
            size="md"
            icon={<Plus className="h-4 w-4" />}
            onClick={handleOpenCreate}
            className="shadow-md bg-blue-600 hover:bg-blue-700"
          >
            নতুন অর্ডার / চালান তৈরি
          </Button>
        )}
      </div>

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
            <option value="ALL">সব মাসের মোট ক্রয় (All Time)</option>
            {availableMonths.map(m => (
              <option key={m} value={m}>
                {formatMonthName(m)}
              </option>
            ))}
          </select>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          ফিল্টারকৃত মাস: <span className="font-bold text-blue-600">{formatMonthName(selectedMonth)}</span>
        </div>
      </div>

      {/* KPI Stats for Selected Month */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            {formatMonthName(selectedMonth)} এ মোট ক্রয়:
          </span>
          <p className="text-2xl font-black text-blue-600 mt-1 font-mono">
            {formatMoney(totalMonthPurchase)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            মোট {filteredPurchases.length} টি চালানের প্রাক্কলিত মূল্য
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            দোকানে প্রাপ্ত ও অপেক্ষমান চালান:
          </span>
          <p className="text-2xl font-black text-emerald-600 mt-1 font-mono">
            {totalMonthReceived} <span className="text-sm font-semibold text-slate-500">রিসিভড</span> / {totalMonthPending} <span className="text-sm font-semibold text-amber-500">অপেক্ষমান</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {totalMonthReceived} টি স্টকে যুক্ত, {totalMonthPending} টি আসার অপেক্ষায়
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            এই মাসের ক্রয়ে বকেয়া বিল:
          </span>
          <p className="text-2xl font-black text-rose-600 mt-1 font-mono">
            {formatMoney(totalMonthDue)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            নির্বাচিত মাসের মহাজনদের অপরিশোধিত বাকি
          </p>
        </div>
      </div>

      {/* Purchases Table */}
      <Card 
        title={`${formatMonthName(selectedMonth)} এর ক্রয় চালান তালিকা`}
        subtitle={`মোট বিল: ${formatMoney(totalMonthPurchase)} • মোট চালান: ${filteredPurchases.length} টি`}
        padding="none"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">PO নম্বর</th>
                <th className="py-3 px-4">মহাজন / সাপ্লায়ার</th>
                <th className="py-3 px-4">অর্ডারকৃত পণ্য ও পরিমাণ</th>
                <th className="py-3 px-4 text-right">মোট বিল</th>
                <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                <th className="py-3 px-4 text-right">যোগাযোগ</th>
                <th className="py-3 px-4 text-right">দোকানে মালামাল গ্রহণ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPurchases.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Truck className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                    <p>{formatMonthName(selectedMonth)} এ কোনো ক্রয় চালান নেই।</p>
                  </td>
                </tr>
              ) : (
                filteredPurchases.map(po => {
                  const isReceived = po.status === 'RECEIVED';
                  const isCancelled = po.status === 'CANCELLED';
                  const isConfirmed = po.status === 'CONFIRMED';
                  const isOrdered = po.status === 'ORDERED';
                  const canReceive = isOrdered || isConfirmed;

                  const isSendingThis = sendingEmailPoId === po.id;
                  const supplier = suppliers.find(s => s.id === po.supplierId);

                  return (
                    <tr key={po.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                        {po.poNumber}
                        <span className="block text-[10px] text-slate-400 font-normal">
                          {new Date(po.createdAt).toLocaleDateString()}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{po.supplierName}</p>
                        {supplier?.phone && (
                          <p className="text-[11px] text-slate-500 font-mono mt-0.5">{supplier.phone}</p>
                        )}
                        {po.notes && (
                          <p className="text-[10px] text-slate-400 italic mt-0.5">{po.notes}</p>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {po.items.map((it, idx) => (
                            <span key={idx} className="block text-[11px] text-slate-700">
                              • <strong>{it.productName}</strong>: <span className="text-blue-700 font-bold font-mono">{it.quantity} পিস</span> (@ {formatMoney(it.unitPurchasePrice)})
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-black text-slate-900 text-sm">
                        {formatMoney(po.totalAmount)}
                        {po.dueAmount > 0 && (
                          <span className="block text-[10px] text-rose-600 font-semibold">
                            বাকি: {formatMoney(po.dueAmount)}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="flex flex-col items-center gap-1.5">
                          {isOrdered && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              <Clock className="h-3 w-3" />
                              <span>অর্ডার পাঠানো হয়েছে</span>
                            </span>
                          )}

                          {isConfirmed && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                              <CheckCircle2 className="h-3 w-3" />
                              <span>মহাজন কনফার্ম করেছে</span>
                            </span>
                          )}

                          {isCancelled && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              <XCircle className="h-3 w-3" />
                              <span>স্টক নেই / বাতিল</span>
                            </span>
                          )}

                          {isReceived && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="h-3 w-3" />
                              <span>স্টকে যোগ হয়েছে</span>
                            </span>
                          )}

                          {/* Quick Status Adjustments */}
                          {!isReceived && !isCancelled && (
                            <div className="flex items-center gap-1 text-[10px] mt-0.5">
                              {isOrdered && (
                                <button
                                  type="button"
                                  onClick={() => handleStatusChange(po.id, 'CONFIRMED', 'মহাজন সম্মতি দিয়েছে')}
                                  className="text-blue-600 hover:text-blue-800 underline cursor-pointer"
                                  title="মহাজন জানিয়েছে তার কাছে স্টক রেডি আছে"
                                >
                                  ✓ কনফার্মড
                                </button>
                              )}
                              <span className="text-slate-300">•</span>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(po.id, 'CANCELLED', 'অর্ডার বাতিল / স্টক নেই')}
                                className="text-rose-600 hover:text-rose-800 underline cursor-pointer"
                                title="মহাজনের কাছে মাল নেই বা অর্ডার বাতিল"
                              >
                                ✗ বাতিল
                              </button>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {/* 1. WhatsApp to Supplier */}
                          <button
                            type="button"
                            onClick={() => sendWhatsAppPO(po)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                            title="মহাজনের হোয়াটসঅ্যাপে অর্ডারের তালিকা পাঠান"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">WhatsApp</span>
                          </button>

                          {/* 2. Email PO to Supplier */}
                          <button
                            type="button"
                            onClick={() => handleEmailPO(po)}
                            disabled={isSendingThis}
                            className={`px-2.5 py-1.5 rounded-lg font-bold text-[11px] flex items-center gap-1 shadow-2xs transition-colors cursor-pointer ${
                              supplier?.email
                                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                            title={supplier?.email ? 'মহাজনের ইমেইলে অফিশিয়াল PO পাঠান' : 'ইমেইল সংরক্ষিত নেই'}
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>{isSendingThis ? 'যাচ্ছে...' : 'ইমেইল PO'}</span>
                          </button>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {canReceive ? (
                          <button
                            type="button"
                            onClick={() => handleReceiveStock(po.id)}
                            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                            title="দোকানে কার্টন আসলে মালামাল গুনে স্টকে যোগ করতে ক্লিক করুন"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>মালামাল বুঝে পেয়েছি</span>
                          </button>
                        ) : isReceived ? (
                          <span className="text-[11px] font-bold text-emerald-700 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>✓ স্টকে যুক্ত</span>
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-rose-600 px-2.5 py-1 bg-rose-50 border border-rose-200 rounded-lg inline-flex items-center gap-1">
                            <XCircle className="h-3.5 w-3.5" />
                            <span>✗ কোনো স্টক যুক্ত হয়নি</span>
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

      {/* Create Purchase Order Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="মহাজনকে নতুন অর্ডার / ক্রয় চালান তৈরি"
          subtitle="অর্ডার রিকুইজিশন তৈরি করে মহাজনকে WhatsApp ও ইমেইলে পাঠিয়ে স্টক কনফার্ম করুন"
          size="xl"
          footer={
            <div className="flex items-center justify-between w-full">
              <div className="text-xs">
                <span className="text-slate-500">মোট আনুমানিক বিল: </span>
                <span className="font-extrabold text-blue-600 text-sm font-mono">{formatMoney(totalCalculated)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                  বাতিল
                </Button>
                <Button variant="primary" size="sm" onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
                  {orderMode === 'ORDERED' ? 'অর্ডার তৈরি করুন ও মহাজনকে পাঠান' : 'সরাসরি মালামাল স্টকে ইন করুন'}
                </Button>
              </div>
            </div>
          }
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Mode Selector */}
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl">
              <span className="text-xs font-bold text-blue-900 block mb-1.5">
                অর্ডারের ধরণ নির্বাচন করুন:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOrderMode('ORDERED')}
                  className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                    orderMode === 'ORDERED'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <strong className="text-xs block">📦 মহাজনকে অর্ডার পাঠানো (Requisition)</strong>
                  <span className="text-[11px] opacity-90 block mt-0.5">
                    আগে মহাজনকে WhatsApp/ইমেইলে পাঠাবেন। মাল দোকানে এলে তখন স্টক বাড়বে।
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setOrderMode('RECEIVED')}
                  className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                    orderMode === 'RECEIVED'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <strong className="text-xs block">📥 সরাসরি মালামাল রিসিভ (Direct Stock In)</strong>
                  <span className="text-[11px] opacity-90 block mt-0.5">
                    মালামাল ইতিমধ্যে দোকানে চলে এসেছে, সরাসরি এখনই স্টক বৃদ্ধি করবেন।
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                label="মহাজন / সরবরাহকারী নির্বাচন করুন:"
                value={selectedSupplierId}
                onChange={e => setSelectedSupplierId(e.target.value)}
                options={suppliers.map(s => ({ value: s.id, label: `${s.companyName} (${s.name})` }))}
              />

              <Input
                label="অগ্রিম পরিশোধিত টাকা (যদি থাকে):"
                type="number"
                min="0"
                value={paidAmount || ''}
                placeholder="0"
                onChange={e => setPaidAmount(Number(e.target.value))}
              />
            </div>

            {/* Line Items */}
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  কোন কোন পণ্য কত পিস অর্ডার করবেন:
                </span>
                <button
                  type="button"
                  onClick={handleAddLineItem}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>+ আরও পণ্য যোগ করুন</span>
                </button>
              </div>

              {lineItems.map((item, idx) => (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <div className="sm:col-span-6">
                    <label className="text-[10px] font-bold text-slate-500 block mb-0.5">পণ্য:</label>
                    <select
                      value={item.productId}
                      onChange={e => {
                        const newId = e.target.value;
                        const prod = products.find(p => p.id === newId);
                        setLineItems(prev =>
                          prev.map((it, i) =>
                            i === idx
                              ? { ...it, productId: newId, unitPurchasePrice: prod?.costPrice || it.unitPurchasePrice }
                              : it
                          )
                        );
                      }}
                      className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    >
                      {products.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} (বর্তমান স্টক: {p.currentStock})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="text-[10px] font-bold text-slate-500 block mb-0.5">পরিমাণ (Pcs):</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={e => {
                        const q = Number(e.target.value) || 1;
                        setLineItems(prev =>
                          prev.map((it, i) => (i === idx ? { ...it, quantity: q } : it))
                        );
                      }}
                      className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-bold"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 block mb-0.5">কেনা দাম (৳):</label>
                    <input
                      type="number"
                      min="1"
                      value={item.unitPurchasePrice}
                      onChange={e => {
                        const p = Number(e.target.value) || 0;
                        setLineItems(prev =>
                          prev.map((it, i) => (i === idx ? { ...it, unitPurchasePrice: p } : it))
                        );
                      }}
                      className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono"
                    />
                  </div>

                  <div className="sm:col-span-1 text-right pt-4 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => handleRemoveLineItem(idx)}
                      disabled={lineItems.length === 1}
                      className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Input
              label="মহাজনের জন্য নোট বা ডেলিভারির বিশেষ নির্দেশনা (ঐচ্ছিক):"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="যেমন: জরুরি ভিত্তিতে ৩ দিনের মধ্যে পাঠাতে হবে।"
            />
          </form>
        </Modal>
      )}
    </div>
  );
};
