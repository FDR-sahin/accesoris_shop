import React from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Heart, 
  ShoppingBag, 
  Star, 
  ArrowRight, 
  Eye, 
  Check, 
  Zap 
} from 'lucide-react';

export const BestSellingSection: React.FC = () => {
  const { 
    products, 
    formatMoney, 
    lang, 
    addToCart, 
    openDirectBuyNow, 
    toggleWishlist, 
    isWishlisted, 
    viewProductDetail,
    setCurrentView 
  } = useStore();

  // Top 8 best selling products
  const bestSellers = products.slice(0, 8);

  return (
    <section className="py-16 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 inline-block"></span>
              <span>{lang === 'bn' ? 'বেস্ট সেলার্স' : 'TOP RATED & POPULAR'}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 font-serif">
              {lang === 'bn' ? 'সবচেয়ে জনপ্রিয় কালেকশন' : 'Best Selling Accessories'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {lang === 'bn' ? 'কাস্টমারদের সবচেয়ে পছন্দের এবং সবচেয়ে বেশি বিক্রিত আইটেমসমূহ' : 'Our highest customer rated items with guaranteed craftsmanship'}
            </p>
          </div>

          <button
            onClick={() => setCurrentView('shop')}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <span>{lang === 'bn' ? 'সব পণ্য দেখুন' : 'View All In Store'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => {
            const inStock = product.currentStock > 0;
            const originalPrice = product.originalPrice || Math.round(product.sellingPrice * 1.25);
            const discountPercent = Math.round(((originalPrice - product.sellingPrice) / originalPrice) * 100);
            const wish = isWishlisted(product.id || (product as any)._id);

            return (
              <div
                key={product.id || (product as any)._id}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Image Container with Badges */}
                  <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      onClick={() => viewProductDetail(product)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                      loading="lazy"
                    />

                    {/* Gold Discount Badge (like Patchee / luxury brand in Image 1) */}
                    <div className="absolute top-2.5 left-2.5">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-amber-400 text-slate-950 shadow-sm">
                        SAVE {discountPercent}%
                      </span>
                    </div>

                    {/* Wishlist Heart Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id || (product as any)._id);
                      }}
                      className={`absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 backdrop-blur-xs shadow-md transition-all cursor-pointer hover:scale-110 ${
                        wish ? 'text-rose-500' : 'text-slate-600 hover:text-rose-500'
                      }`}
                      title="Save to Wishlist"
                    >
                      <Heart className={`h-4 w-4 ${wish ? 'fill-rose-500' : ''}`} />
                    </button>

                    {/* Low stock or in-stock pill */}
                    {inStock && product.currentStock <= product.alertThreshold && (
                      <div className="absolute bottom-2.5 right-2.5 bg-rose-600/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                        {lang === 'bn' ? `মাত্র ${product.currentStock} টি বাকি` : `Only ${product.currentStock} Left`}
                      </div>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      <span>{product.category}</span>
                      <span className="flex items-center gap-1 text-amber-500 font-semibold">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        <span>{product.rating || '4.9'} ({product.reviewsCount || 48})</span>
                      </span>
                    </div>

                    <h3 
                      onClick={() => viewProductDetail(product)}
                      className="font-bold text-slate-900 text-sm line-clamp-1 group-hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      {product.name}
                    </h3>

                    {product.material && (
                      <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                        {product.material}
                      </p>
                    )}
                  </div>
                </div>

                {/* Pricing & Dual Action Buttons */}
                <div className="p-4 pt-0">
                  <div className="flex items-baseline gap-2 mb-3 border-t border-slate-100 pt-3">
                    <p className="text-base font-extrabold text-slate-900">
                      {formatMoney(product.sellingPrice)}
                    </p>
                    <span className="text-xs text-slate-400 line-through">
                      {formatMoney(originalPrice)}
                    </span>
                  </div>

                  {/* Buttons: Buy Now (COD) + Add to Cart */}
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => openDirectBuyNow(product, 1)}
                      disabled={!inStock}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                        inStock
                          ? 'bg-slate-950 hover:bg-slate-800 text-white'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>{inStock ? (lang === 'bn' ? 'অর্ডার করুন (COD)' : 'Buy Now (COD)') : (lang === 'bn' ? 'স্টক শেষ' : 'Sold Out')}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => addToCart(product, 1)}
                        disabled={!inStock}
                        className="flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {lang === 'bn' ? '+ ব্যাগে নিন' : '+ Add to Cart'}
                      </button>

                      <button
                        onClick={() => viewProductDetail(product)}
                        className="py-1.5 px-3 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                        title="View Full Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

