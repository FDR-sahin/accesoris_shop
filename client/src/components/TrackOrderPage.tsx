import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { trackOrder } from '../services/api';
import { 
  Search, 
  Truck, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Package, 
  Phone,
  ArrowRight
} from 'lucide-react';

export const TrackOrderPage: React.FC = () => {
  const { formatMoney, lang, setCurrentView } = useStore();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<any[] | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    try {
      setLoading(true);
      setError(null);
      const res = await trackOrder(query.trim());
      if (res.success && res.orders && res.orders.length > 0) {
        setOrders(res.orders);
      } else {
        setError('No active order found with this Order ID or Phone Number.');
        setOrders(null);
      }
    } catch (err: any) {
      setError(err.message || 'Tracking search failed.');
      setOrders(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-900 text-amber-400 mb-3 shadow-md">
            <Truck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif">
            {lang === 'bn' ? 'অর্ডার ট্র্যাকিং' : 'Track Your Shipment'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {lang === 'bn'
              ? 'আপনার অর্ডার আইডি (যেমন: ORD-2026-XXXX) বা মোবাইল নম্বর দিয়ে স্ট্যাটাস দেখুন'
              : 'Enter your Order Reference ID or Mobile Phone Number to check real-time courier status'}
          </p>
        </div>

        {/* Search Box */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm mb-8">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                placeholder="e.g. ORD-2026-3113 or 017XXXXXXXX"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="py-3 px-6 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-400"
            >
              {loading ? 'Searching...' : 'Track Order'}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Order Results */}
        {orders && orders.length > 0 && (
          <div className="space-y-6">
            {orders.map((order) => {
              const status = order.orderStatus || 'PENDING';
              const isDelivered = status === 'DELIVERED';
              const isConfirmed = status === 'CONFIRMED' || isDelivered;

              return (
                <div
                  key={order._id || order.id}
                  className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm"
                >
                  {/* Status Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-slate-100">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        Order Number
                      </span>
                      <h3 className="font-mono font-extrabold text-base text-slate-900">
                        {order.invoiceNumber}
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Placed on {new Date(order.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        isDelivered
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : isConfirmed
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}>
                        {status}
                      </span>
                    </div>
                  </div>

                  {/* Tracking Timeline Steps */}
                  <div className="py-6 border-b border-slate-100">
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs shadow-sm mb-1.5">
                          ✓
                        </div>
                        <span className="font-bold text-slate-900">Order Placed</span>
                        <span className="text-[10px] text-slate-400">Received by store</span>
                      </div>

                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-sm mb-1.5 ${
                          isConfirmed ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'
                        }`}>
                          {isConfirmed ? '✓' : '2'}
                        </div>
                        <span className={`font-bold ${isConfirmed ? 'text-slate-900' : 'text-slate-400'}`}>
                          Dispatched
                        </span>
                        <span className="text-[10px] text-slate-400">With courier hero</span>
                      </div>

                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-sm mb-1.5 ${
                          isDelivered ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'
                        }`}>
                          {isDelivered ? '✓' : '3'}
                        </div>
                        <span className={`font-bold ${isDelivered ? 'text-slate-900' : 'text-slate-400'}`}>
                          Delivered
                        </span>
                        <span className="text-[10px] text-slate-400">Cash on delivery completed</span>
                      </div>
                    </div>
                  </div>

                  {/* Customer & Items Summary */}
                  <div className="pt-6 space-y-4 text-xs">
                    <div>
                      <span className="font-bold text-slate-700 block mb-1">Delivery Recipient:</span>
                      <p className="text-slate-900 font-semibold">{order.customerName} ({order.customerPhone})</p>
                      {order.customerAddress && (
                        <p className="text-slate-500 mt-0.5">{order.customerAddress}</p>
                      )}
                    </div>

                    <div className="pt-2">
                      <span className="font-bold text-slate-700 block mb-2">Ordered Items:</span>
                      <div className="divide-y divide-slate-100 bg-slate-50 rounded-2xl p-3 border border-slate-200">
                        {order.items.map((item: any, idx: number) => (
                          <div key={idx} className="py-2 flex items-center justify-between">
                            <span className="font-medium text-slate-900">{item.productName} × {item.quantity}</span>
                            <span className="font-bold text-slate-900">{formatMoney(item.totalPrice)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 flex justify-between items-center text-sm font-extrabold text-slate-950">
                      <span>Total Amount:</span>
                      <span>{formatMoney(order.grandTotal)} ({order.paymentMethod})</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

