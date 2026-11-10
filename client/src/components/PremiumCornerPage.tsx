import React from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Crown, 
  ShieldCheck, 
  Award, 
  ShoppingBag, 
  Heart, 
  Eye, 
  Star,
  ArrowRight
} from 'lucide-react';

export const PremiumCornerPage: React.FC = () => {
  const { 
    products, 
    formatMoney, 
    lang, 
    addToCart, 
    openDirectBuyNow, 
    toggleWishlist, 
    isWishlisted, 
    viewProductDetail 
  } = useStore();

  // Premium items (selling price >= 1500 or luxury brands)
  const premiumProducts = products.filter(
    (p) => p.sellingPrice >= 1200 || p.brand === 'Chronos Heritage' || p.brand === 'Artisan Craft' || p.brand === 'AURA Atelier'
  );

  return (
    <div className="bg-slate-950 text-white min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Luxury Banner */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-amber-500/30 p-8 sm:p-14 mb-14 shadow-2xl text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-bold uppercase tracking-widest mb-4">
            <Crown className="h-4 w-4 text-amber-400" />
            <span>THE LUXE VAULT • PREMIUM CORNER</span>
          </div>

          <h1 className="text-3xl sm:text-6xl font-extrabold font-serif text-white tracking-tight">
            Exclusive Luxury Heritage
          </h1>

          <p className="mt-4 text-slate-300 text-xs sm:text-base max-w-2xl mx-auto leading-relaxed">
            {lang === 'bn'
              ? 'আমাদের সবচেয়ে দামি এবং প্রিমিয়াম ব্র্যান্ডেড আইটেমসমূহ। ফুল-গ্রেইন ইতালিয়ান চামড়া, স্যাফায়ার ক্রিস্টাল ক্রোনোগ্রাফ এবং এয়ারোস্পেস গ্রেড টাইটানিয়াম মেটেরিয়ালস।'
              : 'Curated collection of mastercrafted luxury timepieces, full-grain vegetable tanned briefcases, and pure grade-2 titanium jewelry. Each piece carries an authenticity certificate.'}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-2 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-700">
              <Award className="h-4 w-4 text-amber-400" />
              <span>Individually Inspected</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-700">
              <ShieldCheck className="h-4 w-4 text-amber-400" />
              <span>Lifetime Material Warranty</span>
            </div>
          </div>
        </div>

        {/* Premium Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {premiumProducts.map((product) => {
            const inStock = product.currentStock > 0;
            const originalPrice = product.originalPrice || Math.round(product.sellingPrice * 1.3);
            const wish = isWishlisted(product.id || (product as any)._id);

            return (
              <div
                key={product.id || (product as any)._id}
                className="group bg-slate-900/90 rounded-3xl border border-slate-800 hover:border-amber-500/50 overflow-hidden shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Image Container with Gold Badge */}
                  <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-950">
                    <img
                      src={product.image}
                      alt={product.name}
                      onClick={() => viewProductDetail(product)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer opacity-95 group-hover:opacity-100"
                    />

                    <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-extrabold text-[10px] uppercase px-3 py-1 rounded-md shadow-md tracking-wider">
                      <Crown className="h-3 w-3" />
                      <span>HAUTE LUXE</span>
                    </div>

                    <button
                      onClick={() => toggleWishlist(product.id || (product as any)._id)}
                      className={`absolute top-3 right-3 p-2.5 rounded-full bg-slate-900/80 backdrop-blur-xs shadow-md transition-all cursor-pointer ${
                        wish ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${wish ? 'fill-rose-500' : ''}`} />
                    </button>
                  </div>

                  {/* Details */}
                  <div className="p-6">
                    <div className="flex items-center justify-between text-xs text-amber-400 font-bold uppercase tracking-wider mb-1">
                      <span>{product.brand}</span>
                      <span className="flex items-center gap-1 text-slate-300">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span>{product.rating || '4.9'}</span>
                      </span>
                    </div>

                    <h3
                      onClick={() => viewProductDetail(product)}
                      className="text-base font-bold text-white font-serif line-clamp-1 group-hover:text-amber-300 transition-colors cursor-pointer"
                    >
                      {product.name}
                    </h3>

                    <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {product.description || 'Artisan handcrafted accessory with premium materials.'}
                    </p>

                    <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                      <span>{product.material || 'Genuine Material'}</span>
                      <span className="text-amber-400 font-semibold">{product.warrantyPeriod}</span>
                    </div>
                  </div>
                </div>

                {/* Pricing & CTA */}
                <div className="p-6 pt-0">
                  <div className="flex items-baseline gap-3 mb-4">
                    <span className="text-2xl font-extrabold text-white font-sans">
                      {formatMoney(product.sellingPrice)}
                    </span>
                    <span className="text-xs text-slate-500 line-through">
                      {formatMoney(originalPrice)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openDirectBuyNow(product, 1)}
                      disabled={!inStock}
                      className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Buy Now (COD)</span>
                    </button>

                    <button
                      onClick={() => addToCart(product, 1)}
                      disabled={!inStock}
                      className="py-3 px-4 rounded-xl border border-slate-700 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                    >
                      + Cart
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

