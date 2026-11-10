import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  User, 
  Package, 
  Heart, 
  MapPin, 
  LogOut, 
  CheckCircle2, 
  Clock, 
  ShoppingBag, 
  Phone, 
  Mail, 
  Edit3,
  Check,
  AlertCircle
} from 'lucide-react';

export const CustomerProfilePage: React.FC = () => {
  const { 
    customer, 
    customerLogout, 
    myOrders, 
    refreshMyOrders, 
    wishlist, 
    products, 
    formatMoney, 
    updateCustomerProfile,
    addToCart,
    openDirectBuyNow,
    setCurrentView,
    viewProductDetail,
    lang 
  } = useStore();

  const [activeTab, setActiveTab] = useState<'orders' | 'wishlist' | 'settings'>('orders');

  // Edit profile state
  const [editName, setEditName] = useState(customer?.name || '');
  const [editEmail, setEditEmail] = useState(customer?.email || '');
  const [editAddress, setEditAddress] = useState(customer?.address || '');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    refreshMyOrders();
  }, [refreshMyOrders]);

  if (!customer) {
    return (
      <div className="py-20 text-center">
        <p className="text-slate-500 text-sm">Please log in to view your profile.</p>
        <button
          onClick={() => setCurrentView('home')}
          className="mt-4 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold"
        >
          Return Home
        </button>
      </div>
    );
  }

  const wishlistProducts = products.filter(p => wishlist.includes(p.id || (p as any)._id));

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setSaveError(null);
      setSaveSuccess(false);
      const res = await updateCustomerProfile({
        name: editName.trim(),
        email: editEmail.trim(),
        address: editAddress.trim(),
      });
      if (res.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setSaveError(res.message || 'Update failed.');
      }
    } catch (err: any) {
      setSaveError(err.message || 'Error saving profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Customer Account Header Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-900 to-indigo-900 text-amber-400 font-bold text-2xl flex items-center justify-center uppercase shadow-md shrink-0">
              {customer.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif">
                  {customer.name}
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Verified Member
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1">
                  <Phone className="h-3 w-3 text-slate-400" />
                  <span>{customer.phone}</span>
                </span>
                {customer.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="h-3 w-3 text-slate-400" />
                    <span>{customer.email}</span>
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-center">
            <button
              onClick={customerLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 mb-8 overflow-x-auto pb-1 text-xs font-bold uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-3 rounded-t-xl transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-white border-t-2 border-x border-slate-200 text-slate-950 font-extrabold shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Package className="h-4 w-4 text-blue-600" />
            <span>My Orders ({myOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`px-5 py-3 rounded-t-xl transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'wishlist'
                ? 'bg-white border-t-2 border-x border-slate-200 text-slate-950 font-extrabold shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Heart className="h-4 w-4 text-rose-500" />
            <span>Saved Wishlist ({wishlistProducts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-5 py-3 rounded-t-xl transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-white border-t-2 border-x border-slate-200 text-slate-950 font-extrabold shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <User className="h-4 w-4 text-slate-600" />
            <span>Profile & Addresses</span>
          </button>
        </div>

        {/* Tab 1: Orders History */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {myOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-16 border border-slate-200 text-center space-y-3">
                <Package className="h-12 w-12 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-800">You haven't placed any orders yet.</h3>
                <p className="text-xs text-slate-500">Explore our luxury catalog and order with cash on delivery.</p>
                <button
                  onClick={() => setCurrentView('shop')}
                  className="mt-2 px-6 py-2.5 rounded-full bg-slate-900 text-white font-bold text-xs uppercase"
                >
                  Shop Now
                </button>
              </div>
            ) : (
              myOrders.map((order) => {
                const status = order.orderStatus || 'PENDING';
                return (
                  <div
                    key={order._id || order.id}
                    className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400">Order ID</span>
                        <h4 className="font-mono font-extrabold text-slate-900 text-sm">{order.invoiceNumber}</h4>
                        <span className="text-[11px] text-slate-400">
                          {new Date(order.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          status === 'DELIVERED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : status === 'CONFIRMED'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {status}
                        </span>
                        <p className="text-xs font-extrabold text-slate-900 mt-1">
                          {formatMoney(order.grandTotal)}
                        </p>
                      </div>
                    </div>

                    {/* Ordered Items */}
                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs py-1">
                          <span className="font-semibold text-slate-800">
                            {item.productName} <span className="text-slate-400 font-normal">× {item.quantity}</span>
                          </span>
                          <span className="font-bold text-slate-900">{formatMoney(item.totalPrice)}</span>
                        </div>
                      ))}
                    </div>

                    {order.customerAddress && (
                      <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                        <span className="font-bold text-slate-700">Delivery Address: </span>
                        {order.customerAddress}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 2: Saved Wishlist */}
        {activeTab === 'wishlist' && (
          <div>
            {wishlistProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-16 border border-slate-200 text-center space-y-3">
                <Heart className="h-12 w-12 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-800">No items saved in wishlist.</h3>
                <p className="text-xs text-slate-500">Tap the heart icon on any product to save it here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlistProducts.map((p) => (
                  <div
                    key={p.id || (p as any)._id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs p-4 flex flex-col justify-between"
                  >
                    <div>
                      <img
                        src={p.image}
                        alt={p.name}
                        onClick={() => viewProductDetail(p)}
                        className="w-full aspect-4/3 rounded-xl object-cover cursor-pointer hover:scale-105 transition-transform"
                      />
                      <h4
                        onClick={() => viewProductDetail(p)}
                        className="font-bold text-slate-900 text-sm mt-3 truncate cursor-pointer hover:text-blue-600"
                      >
                        {p.name}
                      </h4>
                      <p className="text-base font-extrabold text-slate-900 mt-1">
                        {formatMoney(p.sellingPrice)}
                      </p>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => openDirectBuyNow(p, 1)}
                        className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl"
                      >
                        Buy Now
                      </button>
                      <button
                        onClick={() => addToCart(p, 1)}
                        className="flex-1 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl"
                      >
                        + Add to Bag
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Profile Settings Form */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm max-w-xl">
            <h3 className="text-lg font-bold text-slate-900 font-serif mb-4">
              Edit Account & Delivery Details
            </h3>

            {saveSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <Check className="h-4 w-4" />
                <span>Profile updated successfully!</span>
              </div>
            )}

            {saveError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                <span>{saveError}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mobile Phone (Registered)</label>
                <input
                  type="text"
                  disabled
                  value={customer.phone}
                  className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl font-medium text-slate-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Default Delivery Address</label>
                <textarea
                  rows={3}
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="House #, Road #, Area, City"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="py-3 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

