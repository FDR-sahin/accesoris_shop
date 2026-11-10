import React from 'react';
import { useStore } from '../context/StoreContext';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';

export const WishlistPage: React.FC = () => {
  const { 
    products, 
    wishlist, 
    toggleWishlist, 
    addToCart, 
    openDirectBuyNow, 
    formatMoney, 
    lang, 
    setCurrentView,
    viewProductDetail 
  } = useStore();

  const savedProducts = products.filter((p) => wishlist.includes(p.id || (p as any)._id));

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif">
              {lang === 'bn' ? 'আমার পছন্দের তালিকা (Wishlist)' : 'My Saved Wishlist'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {savedProducts.length} {lang === 'bn' ? 'টি আইটেম সংরক্ষিত রয়েছে' : 'items saved for later'}
            </p>
          </div>

          <button
            onClick={() => setCurrentView('shop')}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {savedProducts.length === 0 ? (
          <div className="bg-white p-16 rounded-3xl border border-slate-200 text-center space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
              <Heart className="h-8 w-8" />
            </div>
            <h3 className="text-base font-bold text-slate-800">Your wishlist is currently empty.</h3>
            <p className="text-xs text-slate-500">
              Explore our handcrafted accessories catalog and tap the heart icon on any item you love!
            </p>
            <button
              onClick={() => setCurrentView('shop')}
              className="mt-2 px-6 py-3 rounded-full bg-slate-950 text-white font-bold text-xs uppercase tracking-wider hover:bg-slate-800 transition-all cursor-pointer shadow-md"
            >
              Explore Catalog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedProducts.map((product) => {
              const inStock = product.currentStock > 0;
              const prodId = product.id || (product as any)._id;

              return (
                <div
                  key={prodId}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-100">
                      <img
                        src={product.image}
                        alt={product.name}
                        onClick={() => viewProductDetail(product)}
                        className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform"
                      />
                      <button
                        onClick={() => toggleWishlist(prodId)}
                        className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 text-rose-500 hover:bg-white shadow transition-all cursor-pointer"
                        title="Remove from Wishlist"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        {product.category}
                      </p>
                      <h3
                        onClick={() => viewProductDetail(product)}
                        className="font-bold text-slate-900 text-sm line-clamp-1 hover:text-blue-600 transition-colors cursor-pointer"
                      >
                        {product.name}
                      </h3>
                      <p className="text-base font-extrabold text-slate-900 mt-2">
                        {formatMoney(product.sellingPrice)}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-0 space-y-2">
                    <button
                      onClick={() => openDirectBuyNow(product, 1)}
                      disabled={!inStock}
                      className="w-full py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs shadow cursor-pointer disabled:bg-slate-200"
                    >
                      Buy Now (COD)
                    </button>
                    <button
                      onClick={() => addToCart(product, 1)}
                      disabled={!inStock}
                      className="w-full py-1.5 px-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs cursor-pointer disabled:opacity-40"
                    >
                      + Add to Cart
                    </button>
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

