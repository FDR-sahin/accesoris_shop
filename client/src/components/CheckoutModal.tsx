import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { placeOnlineOrder } from '../services/api';
import { X, ShoppingBag, CheckCircle2, AlertCircle, ShieldCheck, Truck } from 'lucide-react';

export const CheckoutModal: React.FC = () => {
  const { 
    isCheckoutOpen, 
    setIsCheckoutOpen, 
    checkoutItems, 
    formatMoney, 
    clearCart, 
    refreshProducts,
    setCurrentView,
    customer,
    refreshMyOrders
  } = useStore();

  const [customerName, setCustomerName] = useState(customer?.name || '');
  const [customerPhone, setCustomerPhone] = useState(customer?.phone || '');
  const [customerAddress, setCustomerAddress] = useState(customer?.address || '');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH_ON_DELIVERY' | 'BKASH'>('CASH_ON_DELIVERY');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  // Sync customer details whenever checkout opens or customer changes
  React.useEffect(() => {
    if (isCheckoutOpen && customer) {
      if (!customerName) setCustomerName(customer.name || '');
      if (!customerPhone) setCustomerPhone(customer.phone || '');
      if (!customerAddress) setCustomerAddress(customer.address || '');
    }
  }, [isCheckoutOpen, customer]);

  if (!isCheckoutOpen) return null;

  const totalAmount = checkoutItems.reduce(
    (sum, item) => sum + item.product.sellingPrice * item.quantity,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setError('Please provide your name, phone number, and full address.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const res = await placeOnlineOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        paymentMethod: paymentMethod === 'CASH_ON_DELIVERY' ? 'Cash on Delivery' : 'bKash / Mobile Wallet',
        notes: notes.trim(),
        cartItems: checkoutItems.map((item) => ({
          productId: item.product.id || (item.product as any)._id,
          quantity: item.quantity,
        })),
      });

      if (res.success && res.orderNumber) {
        setConfirmedOrderId(res.orderNumber);
        clearCart();
        refreshProducts();
        refreshMyOrders();
      } else {
        setError(res.message || 'Failed to place order. Please review your details.');
      }
    } catch (err: any) {
      setError(err.message || 'Order submission error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setConfirmedOrderId(null);
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
        {confirmedOrderId ? (
          /* Order Confirmation View */
          <div className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 font-serif">Order Confirmed!</h2>
            <p className="text-xs text-slate-500 mt-1">Thank you for ordering with AURA Luxe.</p>

            <div className="my-5 p-4 bg-slate-50 rounded-2xl border border-slate-200 inline-block text-left w-full">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-xs text-slate-500 font-semibold">Order Reference:</span>
                <span className="font-mono font-bold text-slate-900 text-sm">{confirmedOrderId}</span>
              </div>
              <div className="flex justify-between items-center pt-2 text-xs">
                <span className="text-slate-500">Total Payable upon Delivery:</span>
                <span className="font-extrabold text-slate-950 text-sm">{formatMoney(totalAmount)}</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
              Our representative will call your number (<strong>{customerPhone}</strong>) to confirm dispatch. 
              Please keep cash ready for delivery.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => {
                  handleClose();
                  setCurrentView('profile');
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
              >
                View in My Orders
              </button>

              <button
                onClick={() => {
                  handleClose();
                  setCurrentView('track-order');
                }}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs"
              >
                Track This Order
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Input Form */
          <div>
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-slate-900" />
                <h3 className="font-bold text-slate-900 text-sm sm:text-base font-serif">
                  Cash on Delivery Checkout
                </h3>
              </div>
              <button onClick={handleClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="m-5 mb-0 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Order Items Preview */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 max-h-36 overflow-y-auto space-y-2">
                {checkoutItems.map((item) => (
                  <div key={item.product.id || (item.product as any)._id} className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 truncate max-w-[240px]">
                      {item.product.name} × {item.quantity}
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatMoney(item.product.sellingPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Asif Mahmud"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Phone Number (For Courier Contact) *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 017XXXXXXXX"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Delivery Address (House, Road, Area, City/District) *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. House 42, Road 11, Banani, Dhaka-1213"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                    className={`p-2.5 rounded-xl border text-left font-semibold transition-all cursor-pointer ${
                      paymentMethod === 'CASH_ON_DELIVERY'
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>Cash on Delivery</div>
                    <span className="text-[10px] opacity-80">Pay upon receipt</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('BKASH')}
                    className={`p-2.5 rounded-xl border text-left font-semibold transition-all cursor-pointer ${
                      paymentMethod === 'BKASH'
                        ? 'border-pink-600 bg-pink-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>bKash / Wallet</div>
                    <span className="text-[10px] opacity-80">Payment on delivery</span>
                  </button>
                </div>
              </div>

              {/* Total & Submit */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Total Payable</span>
                  <p className="text-xl font-extrabold text-slate-950 font-sans">
                    {formatMoney(totalAmount)}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="py-3 px-6 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer disabled:bg-slate-300"
                >
                  {submitting ? 'Placing Order...' : 'Confirm Order'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

