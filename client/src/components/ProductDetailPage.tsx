import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Star, 
  Heart, 
  ShoppingBag, 
  Truck, 
  ShieldCheck, 
  RefreshCw, 
  Check, 
  Plus, 
  Minus, 
  ArrowLeft,
  Share2,
  CheckCircle2,
  Info
} from 'lucide-react';
import { Product } from '../types';

export const ProductDetailPage: React.FC = () => {
  const { 
    selectedProduct, 
    products, 
    formatMoney, 
    lang, 
    addToCart, 
    openDirectBuyNow, 
    toggleWishlist, 
    isWishlisted, 
    setCurrentView,
    viewProductDetail 
  } = useStore();

  const product = selectedProduct || products[0];
  const [activeImage, setActiveImage] = useState<string>(product?.image || '');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'warranty'>('desc');
  const [copiedLink, setCopiedLink] = useState(false);

  // If no product is selected, fallback
  if (!product) {
    return (
      <div className="py-24 text-center">
        <p className="text-slate-500">No product selected.</p>
        <button
          onClick={() => setCurrentView('shop')}
          className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const gallery = product.galleryImages && product.galleryImages.length > 0
    ? product.galleryImages
    : [product.image];

  const inStock = product.currentStock > 0;
  const originalPrice = product.originalPrice || Math.round(product.sellingPrice * 1.25);
  const discountPercent = Math.round(((originalPrice - product.sellingPrice) / originalPrice) * 100);
  const wish = isWishlisted(product.id || (product as any)._id);

  // Related products from same category
  const relatedProducts = products
    .filter(p => p.category === product.category && (p.id || (p as any)._id) !== (product.id || (product as any)._id))
    .slice(0, 4);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="bg-white min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-100 text-xs">
          <div className="flex items-center gap-2 text-slate-500">
            <button onClick={() => setCurrentView('home')} className="hover:text-blue-600 transition-colors">
              Home
            </button>
            <span>/</span>
            <button onClick={() => setCurrentView('shop')} className="hover:text-blue-600 transition-colors">
              Shop
            </button>
            <span>/</span>
            <span className="text-slate-400 truncate max-w-[120px] sm:max-w-xs">{product.category}</span>
            <span>/</span>
            <span className="font-bold text-slate-900 truncate max-w-[150px] sm:max-w-sm">{product.name}</span>
          </div>

          <button
            onClick={() => setCurrentView('shop')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{lang === 'bn' ? 'শপে ফিরে যান' : 'Back to Shop'}</span>
          </button>
        </div>

        {/* Main Product Showcase (Matching Image 2 Reference!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left Column: Vertical Thumbnails + Main Large Image */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            {/* Vertical Thumbnails List */}
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible shrink-0 pb-2 sm:pb-0">
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-slate-50 shrink-0 ${
                    (activeImage || product.image) === img
                      ? 'border-slate-900 shadow-md ring-2 ring-slate-900/10'
                      : 'border-slate-200 hover:border-slate-400 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${product.name} angle ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            {/* Main Stage Image */}
            <div className="flex-1 relative aspect-4/3 sm:aspect-square rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 shadow-md">
              <img
                src={activeImage || product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              {/* Discount Badge */}
              <div className="absolute top-4 left-4 bg-amber-400 text-slate-950 font-extrabold text-xs px-3 py-1 rounded-md uppercase tracking-wider shadow-sm">
                SAVE {discountPercent}%
              </div>

              {/* Quick Share Icon */}
              <button
                onClick={handleShare}
                className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 backdrop-blur-xs text-slate-700 hover:bg-white shadow transition-all cursor-pointer"
                title="Share product"
              >
                {copiedLink ? <Check className="h-4 w-4 text-emerald-600" /> : <Share2 className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Right Column: Product Info & Purchase Controls */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              {/* Category & Brand */}
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                <span>{product.category}</span>
                <span>•</span>
                <span className="text-amber-600 font-extrabold">{product.brand}</span>
              </div>

              {/* Product Title */}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif leading-tight">
                {product.name}
              </h1>

              {/* Star Rating & Reviews */}
              <div className="flex items-center gap-2 mt-3 pb-4 border-b border-slate-100">
                <div className="flex items-center text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-xs font-bold text-slate-800">{product.rating || '4.9'} / 5.0</span>
                <span className="text-slate-400">•</span>
                <span className="text-xs text-blue-600 font-semibold cursor-pointer">
                  ({product.reviewsCount || 84} verified reviews)
                </span>
              </div>

              {/* Price Panel */}
              <div className="my-5 flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-slate-950 font-sans">
                  {formatMoney(product.sellingPrice)}
                </span>
                <span className="text-base text-slate-400 line-through">
                  {formatMoney(originalPrice)}
                </span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                  Save {formatMoney(originalPrice - product.sellingPrice)}
                </span>
              </div>

              {/* Promo Banner Strip */}
              <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl mb-5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-amber-900 font-medium">
                  <span className="font-bold">🏷️ Coupon:</span>
                  <span>Use code <strong className="font-mono text-amber-950">SAVE5</strong> for extra 5% off!</span>
                </div>
              </div>

              {/* Quick Specs Chips */}
              <div className="grid grid-cols-2 gap-2 text-xs mb-6">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Material</span>
                  <span className="font-semibold text-slate-800">{product.material || 'Genuine Quality'}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Warranty</span>
                  <span className="font-semibold text-slate-800">{product.warrantyPeriod || '1 Year Standard'}</span>
                </div>
              </div>

              {/* Stock Status */}
              <div className="mb-6 flex items-center gap-2 text-xs">
                {inStock ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="font-bold text-emerald-700">
                      {lang === 'bn' ? 'স্টকে রয়েছে — ২৪ ঘণ্টার মধ্যে পাঠানো হবে' : 'In Stock — Dispatches within 24 Hours'}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="font-bold text-rose-600">
                      {lang === 'bn' ? 'স্টক শেষ' : 'Sold Out'}
                    </span>
                  </>
                )}
              </div>

              {/* Quantity Selector + Actions */}
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Quantity:</span>
                  <div className="flex items-center border border-slate-300 rounded-xl bg-white shadow-2xs">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 hover:bg-slate-100 text-slate-600 rounded-l-xl cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-4 text-xs font-bold text-slate-900">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.currentStock, quantity + 1))}
                      className="p-2 hover:bg-slate-100 text-slate-600 rounded-r-xl cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Primary Action Button: BUY NOW (Cash on Delivery) */}
                <button
                  onClick={() => openDirectBuyNow(product, quantity)}
                  disabled={!inStock}
                  className={`w-full py-3.5 px-6 rounded-2xl text-xs font-extrabold uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer ${
                    inStock
                      ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-slate-950/20 hover:scale-[1.01]'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>{inStock ? (lang === 'bn' ? 'এখনই অর্ডার করুন (ক্যাশ অন ডেলিভারি)' : 'BUY NOW (CASH ON DELIVERY)') : 'SOLD OUT'}</span>
                </button>

                {/* Secondary Action: Add to Cart & Wishlist */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => addToCart(product, quantity)}
                    disabled={!inStock}
                    className="flex-1 py-3 px-4 rounded-xl border-2 border-slate-900 hover:bg-slate-50 text-slate-900 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-40"
                  >
                    {lang === 'bn' ? 'ব্যাগে যোগ করুন' : 'ADD TO CART'}
                  </button>

                  <button
                    onClick={() => toggleWishlist(product.id || (product as any)._id)}
                    className={`p-3 rounded-xl border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer ${
                      wish ? 'text-rose-500 border-rose-300 bg-rose-50' : 'text-slate-700'
                    }`}
                    title="Add to Wishlist"
                  >
                    <Heart className={`h-5 w-5 ${wish ? 'fill-rose-500' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Reassurance Pillars */}
              <div className="pt-6 border-t border-slate-100 grid grid-cols-3 gap-2 text-center text-[10px] text-slate-600">
                <div className="p-2 rounded-xl bg-slate-50">
                  <ShieldCheck className="h-4 w-4 text-amber-500 mx-auto mb-1" />
                  <span className="font-bold text-slate-800 block">100% Genuine</span>
                  <span>Certified Leather</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-50">
                  <Truck className="h-4 w-4 text-blue-500 mx-auto mb-1" />
                  <span className="font-bold text-slate-800 block">COD Available</span>
                  <span>Check & Pay</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-50">
                  <RefreshCw className="h-4 w-4 text-emerald-500 mx-auto mb-1" />
                  <span className="font-bold text-slate-800 block">7 Days</span>
                  <span>Easy Exchange</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Tabs: Description, Specs, Warranty */}
        <div className="mt-16 pt-8 border-t border-slate-200">
          <div className="flex items-center gap-8 border-b border-slate-200 text-xs font-bold uppercase tracking-wider">
            <button
              onClick={() => setActiveTab('desc')}
              className={`pb-3 border-b-2 transition-all cursor-pointer ${
                activeTab === 'desc' ? 'border-slate-900 text-slate-900 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              Description & Craftsmanship
            </button>
            <button
              onClick={() => setActiveTab('specs')}
              className={`pb-3 border-b-2 transition-all cursor-pointer ${
                activeTab === 'specs' ? 'border-slate-900 text-slate-900 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              Dimensions & Specifications
            </button>
            <button
              onClick={() => setActiveTab('warranty')}
              className={`pb-3 border-b-2 transition-all cursor-pointer ${
                activeTab === 'warranty' ? 'border-slate-900 text-slate-900 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              Exchange & Delivery Policy
            </button>
          </div>

          <div className="py-6 text-xs text-slate-600 leading-relaxed max-w-3xl">
            {activeTab === 'desc' && (
              <div className="space-y-3">
                <p>{product.description || 'Handcrafted to perfection using artisan techniques and authentic materials.'}</p>
                <p>Designed for durability, comfort, and sophisticated urban lifestyle. Every single stitch is reinforced to withstand daily heavy usage.</p>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="space-y-2">
                <p><strong className="text-slate-900">Dimensions:</strong> {product.dimensions || '12.5" Length × 9.5" Height × 3.5" Depth'}</p>
                <p><strong className="text-slate-900">Material Composition:</strong> {product.material || 'Full-Grain Leather'}</p>
                <p><strong className="text-slate-900">SKU Code:</strong> {product.sku}</p>
                <p><strong className="text-slate-900">Barcode:</strong> {product.barcode}</p>
              </div>
            )}

            {activeTab === 'warranty' && (
              <div className="space-y-3">
                <p><strong className="text-slate-900">Warranty Coverage:</strong> {product.warrantyPeriod || '1 Year Standard Warranty'}</p>
                <p><strong className="text-slate-900">Exchange Guarantee:</strong> If the product does not match your expectations or needs a different color/size, exchange it within 7 days from receiving.</p>
                <p><strong className="text-slate-900">Cash on Delivery Policy:</strong> Inspect the package upon courier delivery. Pay cash to the delivery hero.</p>
              </div>
            )}
          </div>
        </div>

        {/* Related Products Carousel (THE PRIME DROP - like Image 2!) */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 pt-12 border-t border-slate-200">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-600">RECOMMENDED PAIRINGS</span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-serif">The Prime Drop — You May Also Like</h2>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((rel) => (
                <div
                  key={rel.id || (rel as any)._id}
                  onClick={() => viewProductDetail(rel)}
                  className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="aspect-4/3 w-full overflow-hidden bg-slate-100 relative">
                    <img
                      src={rel.image}
                      alt={rel.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2 bg-amber-400 text-slate-950 font-bold text-[9px] px-2 py-0.5 rounded">
                      SAVE 20%
                    </div>
                  </div>
                  <div className="p-3">
                    <h3 className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600">
                      {rel.name}
                    </h3>
                    <p className="text-xs font-extrabold text-slate-900 mt-1">
                      {formatMoney(rel.sellingPrice)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

