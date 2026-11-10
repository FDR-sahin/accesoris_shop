import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { AccessoryCategory, Product } from '../types';
import { placeOnlineOrder } from '../services/api';
import { 
  Search, 
  Eye, 
  MessageCircle, 
  Layers, 
  ShoppingBag,
  CheckCircle2,
  X,
  Plus,
  Minus,
  AlertCircle
} from 'lucide-react';

const PUBLIC_CATEGORIES: (AccessoryCategory | 'ALL')[] = [
  'ALL',
  'Bags & Backpacks',
  'Wallets & Cardholders',
  'Belts',
  'Watches',
  'Sunglasses',
  'Jewelry & Cufflinks',
  'Tech & Mobile Accessories',
  'Other Accessories',
];

export const PublicCatalog: React.FC = () => {
  const { products, formatMoney, lang, settings, loading, refreshProducts } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<AccessoryCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  // Order Modal State
  const [orderProduct, setOrderProduct] = useState<Product | null>(null);
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderSuccessNumber, setOrderSuccessNumber] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    let result = products.filter(p => p.isActive);

    if (selectedCategory !== 'ALL') {
      result = result.filter(p => p.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.material?.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.sellingPrice - b.sellingPrice);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.sellingPrice - a.sellingPrice);
    }

    return result;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const handleOpenOrder = (product: Product) => {
    setOrderProduct(product);
    setOrderQuantity(1);
    setOrderError(null);
    setOrderSuccessNumber(null);
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderProduct) return;

    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setOrderError(lang === 'bn' ? 'দয়া করে নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা দিন।' : 'Please provide name, phone and delivery address.');
      return;
    }

    try {
      setOrderSubmitting(true);
      setOrderError(null);

      const res = await placeOnlineOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        paymentMethod,
        notes: orderNotes.trim(),
        cartItems: [{ productId: orderProduct.id || (orderProduct as any)._id, quantity: orderQuantity }],
      });

      if (res.success && res.orderNumber) {
        setOrderSuccessNumber(res.orderNumber);
        refreshProducts();
      } else {
        setOrderError(res.message || 'Order failed. Please check details.');
      }
    } catch (err: any) {
      setOrderError(err.message || 'Failed to place order.');
    } finally {
      setOrderSubmitting(false);
    }
  };

  return (
    <section id="catalog" className="py-12 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              {lang === 'bn' ? 'এক্সক্লুসিভ কালেকশন' : 'Live Accessories Catalog'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif mt-1">
              {lang === 'bn' ? 'শোরুমের বর্তমান পণ্যসমূহ' : 'Available Boutique Inventory'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {lang === 'bn' 
                ? 'রিয়েল-টাইম স্টক আপডেট ও পণ্যের বিস্তারিত বিবরণ' 
                : 'Showing real-time stock balances directly from MongoDB'}
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={lang === 'bn' ? 'নাম, ব্র্যান্ড বা ক্যাটাগরি দিয়ে খুঁজুন...' : 'Search accessories...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all shadow-2xs"
            />
          </div>
        </div>

        {/* Category Pills Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none select-none">
          {PUBLIC_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200'
              }`}
            >
              {cat === 'ALL' ? (lang === 'bn' ? 'সব পণ্য' : 'All Items') : cat}
            </button>
          ))}
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="py-20 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-300 border-t-blue-600"></div>
            <p className="mt-3 text-xs text-slate-500 font-medium">Loading catalog from MongoDB...</p>
          </div>
        )}

        {/* Products Grid */}
        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
            {filteredProducts.map((product) => {
              const inStock = product.currentStock > 0;
              const isLowStock = product.currentStock > 0 && product.currentStock <= product.alertThreshold;

              return (
                <div
                  key={product.id || (product as any)._id}
                  className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Image Preview Container */}
                    <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-100">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />

                      {/* Floating Stock Badges */}
                      <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
                        {inStock ? (
                          isLowStock ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100/90 text-amber-800 border border-amber-200 backdrop-blur-xs">
                              {lang === 'bn' ? `মাত্র ${product.currentStock} টি বাকি` : `Only ${product.currentStock} Left`}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100/90 text-emerald-800 border border-emerald-200 backdrop-blur-xs">
                              {lang === 'bn' ? 'স্টকে আছে' : 'In Stock'}
                            </span>
                          )
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100/90 text-rose-800 border border-rose-200 backdrop-blur-xs">
                            {lang === 'bn' ? 'স্টক শেষ' : 'Sold Out'}
                          </span>
                        )}
                      </div>

                      {/* Brand Label */}
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 text-white backdrop-blur-xs">
                          {product.brand}
                        </span>
                      </div>
                    </div>

                    {/* Content Details */}
                    <div className="p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        {product.category}
                      </p>
                      <h3 className="font-bold text-slate-900 text-sm line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {product.name}
                      </h3>
                      {product.material && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                          {product.material}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Pricing and Action */}
                  <div className="p-4 pt-0">
                    <div className="flex items-baseline justify-between mb-3 border-t border-slate-100 pt-3">
                      <div>
                        <span className="text-xs text-slate-500 font-medium">{lang === 'bn' ? 'মূল্য:' : 'Price:'}</span>
                        <p className="text-base font-extrabold text-slate-900">
                          {formatMoney(product.sellingPrice)}
                        </p>
                      </div>

                      {product.warrantyPeriod && product.warrantyPeriod !== 'None' && (
                        <div className="text-right">
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                            {product.warrantyPeriod}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleOpenOrder(product)}
                        disabled={!inStock}
                        className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                          inStock
                            ? 'bg-slate-900 hover:bg-slate-800 text-white'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>{inStock ? (lang === 'bn' ? 'অর্ডার করুন' : 'Order Now') : (lang === 'bn' ? 'স্টক শেষ' : 'Sold Out')}</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setActiveProduct(product)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>{lang === 'bn' ? 'বিস্তারিত' : 'Specs'}</span>
                        </button>

                        <a
                          href={`https://wa.me/8801711234567?text=${encodeURIComponent(`Hello ${settings.shopName}, I am interested in: ${product.name} (SKU: ${product.sku}, Price: ${formatMoney(product.sellingPrice)})`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors cursor-pointer"
                          title={lang === 'bn' ? 'হোয়াটসঅ্যাপে ইনকোয়ারি' : 'Inquire on WhatsApp'}
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredProducts.length === 0 && (
          <div className="py-16 text-center bg-white rounded-xl border border-slate-200">
            <Layers className="h-10 w-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">
              {lang === 'bn' ? 'কোনো পণ্য খুঁজে পাওয়া যায়নি' : 'No accessories found matching criteria'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {lang === 'bn' ? 'দয়া করে অন্য ক্যাটাগরি বা কীওয়ার্ড দিয়ে চেষ্টা করুন।' : 'Try clearing your search query or selecting another category.'}
            </p>
          </div>
        )}
      </div>

      {/* Online Order Modal */}
      {orderProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            {orderSuccessNumber ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 font-serif">
                  {lang === 'bn' ? 'আপনার অর্ডার সফল হয়েছে!' : 'Order Placed Successfully!'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {lang === 'bn' ? 'অর্ডার ট্র্যাকিং আইডি:' : 'Your Order Reference:'}
                </p>
                <div className="mt-2 py-2 px-4 rounded-xl bg-slate-100 border border-slate-200 font-mono font-bold text-slate-800 inline-block text-sm">
                  {orderSuccessNumber}
                </div>
                <p className="text-xs text-slate-600 mt-4 leading-relaxed">
                  {lang === 'bn'
                    ? 'আমাদের কাস্টমার কেয়ার টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে। ক্যাশ অন ডেলিভারিতে পণ্য পৌঁছানো হবে।'
                    : 'Our concierge will verify your address shortly. Total payable upon Cash on Delivery.'}
                </p>
                <button
                  onClick={() => setOrderProduct(null)}
                  className="mt-6 w-full py-2.5 px-4 rounded-xl bg-slate-900 text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  {lang === 'bn' ? 'ঠিক আছে' : 'Done'}
                </button>
              </div>
            ) : (
              <div>
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-blue-600" />
                    <h3 className="font-bold text-slate-900 text-sm">
                      {lang === 'bn' ? 'পণ্য অর্ডার করুন' : 'Confirm Your Order'}
                    </h3>
                  </div>
                  <button
                    onClick={() => setOrderProduct(null)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {orderError && (
                  <div className="m-4 mb-0 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                    <span>{orderError}</span>
                  </div>
                )}

                <form onSubmit={handleConfirmOrder} className="p-5 space-y-4">
                  {/* Selected Product Summary */}
                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <img
                      src={orderProduct.image}
                      alt={orderProduct.name}
                      className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{orderProduct.name}</p>
                      <p className="text-[11px] font-semibold text-blue-600">{formatMoney(orderProduct.sellingPrice)}</p>
                    </div>

                    {/* Quantity Selector */}
                    <div className="flex items-center border border-slate-300 rounded-lg bg-white shrink-0">
                      <button
                        type="button"
                        onClick={() => setOrderQuantity(Math.max(1, orderQuantity - 1))}
                        className="p-1 hover:bg-slate-100 text-slate-600 cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-2 text-xs font-bold text-slate-900">{orderQuantity}</span>
                      <button
                        type="button"
                        onClick={() => setOrderQuantity(Math.min(orderProduct.currentStock, orderQuantity + 1))}
                        className="p-1 hover:bg-slate-100 text-slate-600 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {lang === 'bn' ? 'আপনার পূর্ণ নাম *' : 'Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Asif Mahmud"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {lang === 'bn' ? 'মোবাইল ফোন নম্বর *' : 'Phone Number *'}
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 017XXXXXXXX"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {lang === 'bn' ? 'ডেলিভারি ঠিকানা (বাসা/রোড/এলাকা/জেলা) *' : 'Full Delivery Address *'}
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="House #, Road #, Area, City"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-semibold">Total Payable</span>
                      <p className="text-base font-extrabold text-slate-900">
                        {formatMoney(orderProduct.sellingPrice * orderQuantity)}
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={orderSubmitting}
                      className="py-2.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:bg-blue-300"
                    >
                      {orderSubmitting ? 'Submitting...' : (lang === 'bn' ? 'অর্ডার কনফার্ম করুন' : 'Confirm Order')}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Product Details Modal */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="relative aspect-16/10 w-full bg-slate-100">
              <img
                src={activeProduct.image}
                alt={activeProduct.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setActiveProduct(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-white/90 text-slate-700 hover:bg-white shadow cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                <span>{activeProduct.category}</span>
                <span>•</span>
                <span>{activeProduct.brand}</span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 font-serif">
                {activeProduct.name}
              </h3>

              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {activeProduct.description || 'Premium genuine accessories item, handcrafted to perfection.'}
              </p>

              <div className="grid grid-cols-2 gap-3 my-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Material</span>
                  <span className="font-semibold text-slate-800">{activeProduct.material || 'Genuine Material'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Warranty</span>
                  <span className="font-semibold text-slate-800">{activeProduct.warrantyPeriod || 'Brand Standard'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">SKU Code</span>
                  <span className="font-mono font-semibold text-slate-800">{activeProduct.sku}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">In-Store Stock</span>
                  <span className={`font-semibold ${activeProduct.currentStock > 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {activeProduct.currentStock > 0 ? `${activeProduct.currentStock} Units Available` : 'Out of Stock'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div>
                  <span className="text-xs text-slate-400 font-medium">Boutique Price</span>
                  <p className="text-xl font-extrabold text-slate-900">{formatMoney(activeProduct.sellingPrice)}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const p = activeProduct;
                      setActiveProduct(null);
                      handleOpenOrder(p);
                    }}
                    disabled={activeProduct.currentStock <= 0}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow cursor-pointer disabled:bg-slate-300"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Order Now</span>
                  </button>

                  <a
                    href={`https://wa.me/8801711234567?text=${encodeURIComponent(`Hello ${settings.shopName}, I would like to reserve/order: ${activeProduct.name} (SKU: ${activeProduct.sku})`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 p-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold text-xs cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
