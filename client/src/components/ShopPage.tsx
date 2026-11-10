import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { AccessoryCategory, Product } from '../types';
import { 
  Search, 
  SlidersHorizontal, 
  Heart, 
  ShoppingBag, 
  Star, 
  RotateCcw, 
  Check, 
  ChevronDown, 
  X,
  Eye,
  Zap
} from 'lucide-react';

export const ShopPage: React.FC = () => {
  const { 
    products, 
    formatMoney, 
    lang, 
    selectedCategory, 
    setSelectedCategory, 
    searchQuery, 
    setSearchQuery,
    addToCart,
    openDirectBuyNow,
    toggleWishlist,
    isWishlisted,
    viewProductDetail 
  } = useStore();

  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyOnSale, setOnlyOnSale] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const categories: (AccessoryCategory | 'ALL')[] = [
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

  // Filtered & Sorted products
  const filteredProducts = useMemo(() => {
    let list = products.filter(p => p.isActive);

    if (selectedCategory !== 'ALL') {
      list = list.filter(p => p.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.material?.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }

    if (onlyInStock) {
      list = list.filter(p => p.currentStock > 0);
    }

    if (onlyOnSale) {
      list = list.filter(p => (p.originalPrice && p.originalPrice > p.sellingPrice));
    }

    list = list.filter(p => p.sellingPrice <= maxPrice);

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.sellingPrice - b.sellingPrice);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.sellingPrice - a.sellingPrice);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return list;
  }, [products, selectedCategory, searchQuery, onlyInStock, onlyOnSale, maxPrice, sortBy]);

  const handleResetFilters = () => {
    setSelectedCategory('ALL');
    setSearchQuery('');
    setOnlyInStock(false);
    setOnlyOnSale(false);
    setMaxPrice(10000);
    setSortBy('featured');
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Shop Banner / Breadcrumb */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 mb-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif">
              {selectedCategory === 'ALL' ? (lang === 'bn' ? 'সকল লাক্সারি পণ্য' : 'All Curated Accessories') : selectedCategory}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {filteredProducts.length} {lang === 'bn' ? 'টি আইটেম প্রদর্শিত হচ্ছে' : 'Products Available in Real-time Inventory'}
            </p>
          </div>

          {/* Quick Sort Dropdown + Mobile Filter Toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="lg:hidden px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-2"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filters</span>
            </button>

            <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
              <span className="text-slate-500 font-bold uppercase text-[10px]">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent font-bold text-slate-800 focus:outline-none cursor-pointer pr-1 text-xs"
              >
                <option value="featured">Featured Picks</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Customer Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Layout: Left Sidebar Filters + Right Products Grid (matching Image 1!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sidebar Filter Panel */}
          <aside className={`lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6 ${
            mobileFilterOpen ? 'block fixed inset-4 z-50 overflow-y-auto' : 'hidden lg:block'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs uppercase tracking-wider">
                <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                <span>Filters</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleResetFilters}
                  className="text-[11px] text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
                {mobileFilterOpen && (
                  <button onClick={() => setMobileFilterOpen(false)} className="lg:hidden p-1 text-slate-400">
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-3">
                Categories
              </h3>
              <div className="space-y-1 text-xs">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full text-left px-3 py-2 rounded-xl transition-colors cursor-pointer flex items-center justify-between ${
                      selectedCategory === cat
                        ? 'bg-slate-900 text-white font-bold shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate">{cat === 'ALL' ? 'All Products' : cat}</span>
                    {selectedCategory === cat && <Check className="h-3.5 w-3.5 text-amber-400" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Checkboxes (Flash Delivery / On Sale) */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5 text-xs font-semibold text-slate-700">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                />
                <span>In Stock Only (Flash Delivery)</span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyOnSale}
                  onChange={(e) => setOnlyOnSale(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                />
                <span>On Sale / Discounted</span>
              </label>
            </div>

            {/* Price Range Filter Slider */}
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-2">
                <span>Max Price:</span>
                <span className="text-blue-600 font-extrabold">{formatMoney(maxPrice)}</span>
              </div>
              <input
                type="range"
                min="500"
                max="10000"
                step="250"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-slate-900 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
                <span>৳ 500</span>
                <span>৳ 10,000+</span>
              </div>
            </div>
          </aside>

          {/* Right Product Grid */}
          <main className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
                <p className="text-sm font-bold text-slate-800">No accessories match your filter criteria.</p>
                <p className="text-xs text-slate-500 mt-1">Try resetting the filters or searching with a different term.</p>
                <button
                  onClick={handleResetFilters}
                  className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => {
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
                        {/* Image Container */}
                        <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-100">
                          <img
                            src={product.image}
                            alt={product.name}
                            onClick={() => viewProductDetail(product)}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                            loading="lazy"
                          />

                          {/* Gold Discount Badge */}
                          <div className="absolute top-2.5 left-2.5">
                            <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-amber-400 text-slate-950 shadow-sm">
                              SAVE {discountPercent}%
                            </span>
                          </div>

                          {/* Wishlist Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(product.id || (product as any)._id);
                            }}
                            className={`absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 backdrop-blur-xs shadow-md transition-all cursor-pointer hover:scale-110 ${
                              wish ? 'text-rose-500' : 'text-slate-600 hover:text-rose-500'
                            }`}
                          >
                            <Heart className={`h-4 w-4 ${wish ? 'fill-rose-500' : ''}`} />
                          </button>
                        </div>

                        {/* Card Info */}
                        <div className="p-4">
                          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                            <span>{product.category}</span>
                            <span className="flex items-center gap-1 text-amber-500">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              <span>{product.rating || '4.9'}</span>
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

                      {/* Pricing & Buttons */}
                      <div className="p-4 pt-0">
                        <div className="flex items-baseline gap-2 mb-3 border-t border-slate-100 pt-3">
                          <p className="text-base font-extrabold text-slate-900">
                            {formatMoney(product.sellingPrice)}
                          </p>
                          <span className="text-xs text-slate-400 line-through">
                            {formatMoney(originalPrice)}
                          </span>
                        </div>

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
                            <span>{inStock ? (lang === 'bn' ? 'অর্ডার করুন (COD)' : 'Buy Now (COD)') : 'Sold Out'}</span>
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => addToCart(product, 1)}
                              disabled={!inStock}
                              className="flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              + Add to Bag
                            </button>
                            <button
                              onClick={() => viewProductDetail(product)}
                              className="p-1.5 px-3 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                              title="Specs"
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
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

