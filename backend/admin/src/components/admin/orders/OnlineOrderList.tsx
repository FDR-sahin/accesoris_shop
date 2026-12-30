import React, { useState, useMemo } from 'react';
import { useApp } from '../../../context/AppContext';
import { Sale } from '../../../types';
import { 
  ShoppingBag, 
  Search, 
  Phone, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Truck, 
  XCircle, 
  Printer, 
  ArrowRight, 
  PackageCheck, 
  AlertCircle,
  AlertTriangle,
  Boxes
} from 'lucide-react';
import { Card } from '../../common/Card';
import { Button } from '../../common/Button';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { printCourierPackingSlip } from '../../../utils/printReceipt';

export const OnlineOrderList: React.FC = () => {
  const { 
    onlineOrders, 
    updateOrderStatus, 
    formatMoney, 
    lang, 
    settings, 
    addToast,
    products,
    setActiveAdminTab 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedInvoiceForPrint, setSelectedInvoiceForPrint] = useState<Sale | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    return onlineOrders.filter((order) => {
      const currentStatus = order.orderStatus || 'PENDING';
      if (statusFilter !== 'ALL' && currentStatus !== statusFilter) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesInvoice = order.invoiceNumber?.toLowerCase().includes(q);
        const matchesCustomer = order.customerName?.toLowerCase().includes(q);
        const matchesPhone = order.customerPhone?.includes(q);
        return matchesInvoice || matchesCustomer || matchesPhone;
      }
      return true;
    });
  }, [onlineOrders, statusFilter, searchQuery]);

  const counts = useMemo(() => {
    const total = onlineOrders.length;
    const pending = onlineOrders.filter((o) => (o.orderStatus || 'PENDING') === 'PENDING').length;
    const confirmed = onlineOrders.filter((o) => o.orderStatus === 'CONFIRMED').length;
    const shipped = onlineOrders.filter((o) => o.orderStatus === 'SHIPPED').length;
    const delivered = onlineOrders.filter((o) => o.orderStatus === 'DELIVERED').length;
    const cancelled = onlineOrders.filter((o) => o.orderStatus === 'CANCELLED').length;
    const totalRevenue = onlineOrders
      .filter((o) => o.orderStatus !== 'CANCELLED')
      .reduce((sum, o) => sum + (o.grandTotal || 0), 0);

    return { total, pending, confirmed, shipped, delivered, cancelled, totalRevenue };
  }, [onlineOrders]);

  const handleStatusChange = async (targetId: string, newStatus: string, hasShortage = false) => {
    if (newStatus === 'CONFIRMED' && hasShortage) {
      const proceed = window.confirm(
        '⚠️ সতর্কবার্তা: এই অর্ডারের কিছু পণ্যের পর্যাপ্ত স্টক দোকানে নেই। আপনি কি নিশ্চিত যে ঘাটতি থাকা সত্ত্বেও অর্ডারটি কনফার্ম করতে চান?'
      );
      if (!proceed) return;
    }

    try {
      setUpdatingOrderId(targetId);
      await updateOrderStatus(targetId, newStatus);
    } catch (err: any) {
      addToast('error', 'Update Failed', err.message || 'Could not update order status.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const getStatusBadge = (status?: string) => {
    const s = status || 'PENDING';
    switch (s) {
      case 'PENDING':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1"><Clock className="h-3 w-3" /> PENDING (অপেক্ষমাণ)</span>;
      case 'CONFIRMED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> CONFIRMED (নিশ্চিত)</span>;
      case 'SHIPPED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1"><Truck className="h-3 w-3" /> SHIPPED (কুরিয়ারে)</span>;
      case 'DELIVERED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1"><PackageCheck className="h-3 w-3" /> DELIVERED (সম্পন্ন)</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1"><XCircle className="h-3 w-3" /> CANCELLED (বাতিল)</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">{s}</span>;
    }
  };

  return (
    <div className="p-6 space-y-6 bg-slate-100 min-h-screen">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {lang === 'bn' ? 'অনলাইন কাস্টমার অর্ডারসমূহ' : 'Online Store Customer Orders'}
            </h1>
            {counts.pending > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-500 text-white">
                {counts.pending} New
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {lang === 'bn'
              ? 'ওয়েবসাইট থেকে ক্রেতাদের দেওয়া সকল অর্ডার, কাস্টমার তথ্য এবং অর্ডার অনুমোদন/ডেলিভারি নিয়ন্ত্রণ'
              : 'Real-time online orders placed by shoppers from storefront with status management.'}
          </p>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-slate-400">Total Orders</span>
          <p className="text-xl font-extrabold text-slate-900 mt-1">{counts.total}</p>
        </div>
        <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-amber-700">Pending (অপেক্ষমাণ)</span>
          <p className="text-xl font-extrabold text-amber-800 mt-1">{counts.pending}</p>
        </div>
        <div className="bg-blue-50/70 p-3.5 rounded-2xl border border-blue-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-blue-700">Confirmed (নিশ্চিত)</span>
          <p className="text-xl font-extrabold text-blue-800 mt-1">{counts.confirmed}</p>
        </div>
        <div className="bg-purple-50/70 p-3.5 rounded-2xl border border-purple-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-purple-700">Shipped (কুরিয়ারে)</span>
          <p className="text-xl font-extrabold text-purple-800 mt-1">{counts.shipped}</p>
        </div>
        <div className="bg-emerald-50/70 p-3.5 rounded-2xl border border-emerald-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-emerald-700">Delivered (সম্পন্ন)</span>
          <p className="text-xl font-extrabold text-emerald-800 mt-1">{counts.delivered}</p>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-slate-400">Online Sales Value</span>
          <p className="text-sm font-extrabold text-slate-900 mt-1.5">{formatMoney(counts.totalRevenue)}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: 'All Orders' },
            { id: 'PENDING', label: `Pending (${counts.pending})` },
            { id: 'CONFIRMED', label: `Confirmed (${counts.confirmed})` },
            { id: 'SHIPPED', label: `Shipped (${counts.shipped})` },
            { id: 'DELIVERED', label: `Delivered (${counts.delivered})` },
            { id: 'CANCELLED', label: `Cancelled (${counts.cancelled})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[260px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Order #, Name, Phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <Card>
          <div className="py-16 text-center space-y-2">
            <ShoppingBag className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No online orders found.</p>
            <p className="text-xs text-slate-400">Customer orders placed on the public website will appear here in real-time.</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const orderId = (order as any)._id || order.id || order.invoiceNumber;
            const currentStatus = order.orderStatus || 'PENDING';
            const isUpdating = updatingOrderId === orderId;
            const hasAnyShortage = order.items.some(item => {
              const prod = products.find(
                p => p.id === item.productId || (p as any)._id === item.productId || p.sku === item.sku
              );
              const currentStock = prod ? prod.currentStock : 0;
              return currentStock < item.quantity;
            });

            return (
              <div
                key={orderId}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4 hover:border-slate-300 transition-colors"
              >
                {/* Header: Order ID, Date, Status, Total */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-extrabold text-slate-900">
                      {order.invoiceNumber}
                    </span>
                    {getStatusBadge(order.orderStatus)}
                    <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(order.createdAt).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Payable</span>
                      <span className="text-base font-extrabold text-slate-900 font-mono">
                        {formatMoney(order.grandTotal)}
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedInvoiceForPrint(order)}
                      className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                      title="Print Invoice / Packing Slip"
                    >
                      <Printer className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Body: Customer Details & Ordered Products */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  {/* Customer Information (Left 5 cols) */}
                  <div className="md:col-span-5 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{order.customerName}</span>
                      <span className="text-[10px] font-bold uppercase text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {order.paymentMethod || 'COD'}
                      </span>
                    </div>

                    <p className="flex items-center gap-2 text-slate-700 font-mono font-medium">
                      <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>{order.customerPhone}</span>
                      <a
                        href={`https://wa.me/88${order.customerPhone?.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] font-bold text-emerald-600 hover:underline ml-1"
                      >
                        [WhatsApp]
                      </a>
                    </p>

                    <p className="flex items-start gap-2 text-slate-600 leading-relaxed">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>{order.customerAddress || 'Address not provided'}</span>
                    </p>

                    {order.notes && (
                      <p className="text-[11px] text-slate-500 italic pt-1 border-t border-slate-200">
                        Note: {order.notes}
                      </p>
                    )}
                  </div>

                  {/* Ordered Items List (Right 7 cols) */}
                  <div className="md:col-span-7 space-y-1.5 text-xs">
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider pb-1">
                      Ordered Accessories ({order.items.length})
                    </div>

                    <div className="divide-y divide-slate-100 bg-slate-50 rounded-xl p-2.5 border border-slate-200/80">
                      {order.items.map((item, idx) => {
                        const prod = products.find(
                          p => p.id === item.productId || (p as any)._id === item.productId || p.sku === item.sku
                        );
                        const currentStock = prod ? prod.currentStock : 0;
                        const isSufficient = currentStock >= item.quantity;
                        const shortage = Math.max(0, item.quantity - currentStock);

                        return (
                          <div key={idx} className="py-2.5 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <div className="min-w-0 pr-2">
                                <p className="font-semibold text-slate-800 truncate">{item.productName}</p>
                                <p className="text-[10px] text-slate-400 font-mono">
                                  SKU: {item.sku} • {formatMoney(item.unitSellingPrice)} × {item.quantity}
                                </p>
                              </div>
                              <span className="font-bold text-slate-900 font-mono shrink-0">
                                {formatMoney(item.totalPrice)}
                              </span>
                            </div>

                            {/* Live Shop Stock Check Badge */}
                            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/60 text-[11px]">
                              <span className="text-slate-500 font-medium">
                                অর্ডার: <strong className="text-slate-800">{item.quantity} পিস</strong>
                              </span>
                              <span className="text-slate-300">•</span>
                              <span className="text-slate-500 font-medium">
                                দোকানে বর্তমান স্টক: <strong className={`font-mono font-bold ${currentStock > 0 ? 'text-slate-900' : 'text-rose-600'}`}>{currentStock} পিস</strong>
                              </span>

                              {isSufficient ? (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1">
                                  <CheckCircle2 className="h-3 w-3" />
                                  <span>পর্যাপ্ত স্টক আছে (বাকি থাকবে {currentStock - item.quantity} টি)</span>
                                </span>
                              ) : currentStock > 0 ? (
                                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center gap-1">
                                  <AlertTriangle className="h-3 w-3" />
                                  <span>স্টক কম! দোকানে আছে মাত্র {currentStock} পিস (ঘাটতি {shortage} পিস)</span>
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px] flex items-center gap-1">
                                  <XCircle className="h-3 w-3" />
                                  <span>স্টক শূন্য (০ পিস)! দোকানে মাল নেই</span>
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Shortage Warning Banner for Shop Owner */}
                {(() => {
                  const hasAnyShortage = order.items.some(item => {
                    const prod = products.find(
                      p => p.id === item.productId || (p as any)._id === item.productId || p.sku === item.sku
                    );
                    const currentStock = prod ? prod.currentStock : 0;
                    return currentStock < item.quantity;
                  });

                  if (!hasAnyShortage || currentStatus !== 'PENDING') return null;

                  return (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                        <span>
                          <strong>স্টক সতর্কতা:</strong> এই অর্ডারের কিছু পণ্য দোকানে পর্যাপ্ত পরিমাণে নেই (ঘাটতি আছে)।
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveAdminTab('purchases')}
                        className="px-2.5 py-1 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-bold text-[11px] cursor-pointer flex items-center gap-1 transition-colors"
                      >
                        <Boxes className="h-3.5 w-3.5" />
                        <span>সাপ্লায়ার থেকে স্টক আনুন</span>
                      </button>
                    </div>
                  );
                })()}

                {/* Footer: Action Buttons to update order status */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100">
                  <div className="text-xs text-slate-500">
                    <span>Manage Status: </span>
                    <strong className="text-slate-800">{currentStatus}</strong>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {currentStatus === 'PENDING' && (
                      <Button
                        size="sm"
                        variant={hasAnyShortage ? 'outline' : 'primary'}
                        isLoading={isUpdating}
                        disabled={!!updatingOrderId}
                        icon={hasAnyShortage ? <AlertTriangle className="h-3.5 w-3.5 text-amber-600" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                        onClick={() => handleStatusChange(orderId, 'CONFIRMED', hasAnyShortage)}
                        className={hasAnyShortage ? 'border-amber-300 text-amber-800 hover:bg-amber-50' : ''}
                      >
                        {hasAnyShortage 
                          ? (lang === 'bn' ? '⚠️ ঘাটতি সহ কনফার্ম' : 'Confirm with Shortage')
                          : (lang === 'bn' ? 'অর্ডার অনুমোদন (Confirm)' : 'Confirm Order')}
                      </Button>
                    )}

                    {currentStatus === 'CONFIRMED' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        isLoading={isUpdating}
                        disabled={!!updatingOrderId}
                        icon={<Truck className="h-3.5 w-3.5" />}
                        onClick={() => handleStatusChange(orderId, 'SHIPPED')}
                      >
                        {lang === 'bn' ? 'কুরিয়ারে পাঠান (Ship)' : 'Mark as Shipped'}
                      </Button>
                    )}

                    {currentStatus === 'SHIPPED' && (
                      <Button
                        size="sm"
                        variant="success"
                        isLoading={isUpdating}
                        disabled={!!updatingOrderId}
                        icon={<PackageCheck className="h-3.5 w-3.5" />}
                        onClick={() => handleStatusChange(orderId, 'DELIVERED')}
                      >
                        {lang === 'bn' ? 'ডেলিভারি সম্পন্ন (Delivered)' : 'Mark as Delivered'}
                      </Button>
                    )}

                    {currentStatus !== 'CANCELLED' && currentStatus !== 'DELIVERED' && (
                      <Button
                        size="sm"
                        variant="outline"
                        isLoading={isUpdating}
                        disabled={!!updatingOrderId}
                        icon={<XCircle className="h-3.5 w-3.5 text-rose-600" />}
                        onClick={() => handleStatusChange(orderId, 'CANCELLED')}
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      >
                        {lang === 'bn' ? 'বাতিল করুন' : 'Cancel Order'}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Printable Invoice / Packing Slip Modal */}
      {selectedInvoiceForPrint && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedInvoiceForPrint(null)}
          title={`Delivery Packing Slip — ${selectedInvoiceForPrint.invoiceNumber}`}
          size="lg"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button variant="outline" size="sm" onClick={() => setSelectedInvoiceForPrint(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={<Printer className="h-3.5 w-3.5" />}
                onClick={() => printCourierPackingSlip(selectedInvoiceForPrint, settings, formatMoney)}
              >
                Print Slip
              </Button>
            </div>
          }
        >
          <div className="p-6 bg-white border border-slate-300 rounded-xl text-slate-800 space-y-5 print:border-none print:p-0">
            {/* Store Header */}
            <div className="flex justify-between items-start pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-xl font-bold font-serif text-slate-900">AURA Luxe Accessories & Co.</h2>
                <p className="text-xs text-slate-500">Jamuna Future Park, Level 4, Dhaka</p>
                <p className="text-xs text-slate-500 font-mono">+880 1711-234567</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-sm font-bold text-slate-900">{selectedInvoiceForPrint.invoiceNumber}</span>
                <p className="text-xs text-slate-500">
                  {new Date(selectedInvoiceForPrint.createdAt).toLocaleDateString()}
                </p>
                <p className="text-xs font-bold text-emerald-700 uppercase mt-1">
                  {selectedInvoiceForPrint.paymentMethod || 'Cash on Delivery'}
                </p>
              </div>
            </div>

            {/* Recipient / Delivery Details */}
            <div className="p-3 bg-slate-50 rounded-lg text-xs space-y-1">
              <p className="font-bold text-slate-900">Deliver To:</p>
              <p className="font-semibold text-slate-800">{selectedInvoiceForPrint.customerName}</p>
              <p className="font-mono text-slate-700">{selectedInvoiceForPrint.customerPhone}</p>
              <p className="text-slate-600">{selectedInvoiceForPrint.customerAddress}</p>
            </div>

            {/* Items Table */}
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2">Item</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Price</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedInvoiceForPrint.items.map((item, idx) => (
                  <tr key={idx} className="py-1.5">
                    <td className="py-2 font-medium">{item.productName}</td>
                    <td className="py-2 text-center">{item.quantity}</td>
                    <td className="py-2 text-right font-mono">{formatMoney(item.unitSellingPrice)}</td>
                    <td className="py-2 text-right font-bold font-mono">{formatMoney(item.totalPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Total */}
            <div className="pt-3 border-t border-slate-200 flex justify-between items-center text-sm font-extrabold text-slate-900">
              <span>Total Collectible:</span>
              <span className="font-mono text-base">{formatMoney(selectedInvoiceForPrint.grandTotal)}</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

