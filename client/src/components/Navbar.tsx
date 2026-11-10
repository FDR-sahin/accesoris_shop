import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Search, 
  Heart, 
  ShoppingBag, 
  Menu, 
  X, 
  Crown,
  User,
  LogOut,
  Package,
  ChevronDown
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { 
    settings, 
    lang, 
    setLang, 
    cartCount, 
    setIsCartOpen, 
    wishlist, 
    currentView, 
    setCurrentView, 
    setSelectedCategory,
    products,
    viewProductDetail,
    formatMoney,
    customer,
    isCustomerLoggedIn,
    customerLogout,
    setIsAuthModalOpen
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close search preview dropdown or user menu on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const searchResults = React.useMemo(() => {
    if (!searchInput.trim()) return [];
    const q = searchInput.toLowerCase();
    return products
      .filter(p => p.isActive && (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)))
      .slice(0, 5);
  }, [searchInput, products]);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-3 lg:gap-6">
          {/* Brand Logo & Wordmark */}
          <div 
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-3 cursor-pointer shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-950 text-amber-400 flex items-center justify-center font-serif text-2xl font-bold shadow-md shadow-slate-900/20">
              A
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 font-serif block leading-none">
                {settings.shopName.split(' ')[0]} <span className="text-amber-600 font-normal">{settings.shopName.split(' ')[1] || 'Luxe'}</span>
              </span>
              <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold block mt-1">
                Luxury Accessories
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links:
              Home, Shop All, Premium Corner, About Us, Contact Us, Track Order
              (Removed redundant category filters as requested) */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs font-bold uppercase tracking-wider text-slate-700">
            <button
              onClick={() => setCurrentView('home')}
              className={`hover:text-blue-600 transition-colors cursor-pointer ${
                currentView === 'home' ? 'text-blue-600 font-extrabold border-b-2 border-blue-600 pb-1' : ''
              }`}
            >
              {lang === 'bn' ? 'হোম' : 'Home'}
            </button>

            <button
              onClick={() => {
                setSelectedCategory('ALL');
                setCurrentView('shop');
              }}
              className={`hover:text-blue-600 transition-colors cursor-pointer ${
                currentView === 'shop' ? 'text-blue-600 font-extrabold border-b-2 border-blue-600 pb-1' : ''
              }`}
            >
              {lang === 'bn' ? 'শপ ও কালেকশন' : 'Shop All'}
            </button>

            {/* Premium Corner - High-end Branded Luxury Vault */}
            <button
              onClick={() => setCurrentView('premium')}
              className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                currentView === 'premium'
                  ? 'bg-amber-400 text-slate-950 font-extrabold shadow-sm'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200'
              }`}
            >
              <Crown className="h-3.5 w-3.5 text-amber-600 group-hover:scale-110 transition-transform" />
              <span>{lang === 'bn' ? 'প্রিমিয়াম কর্নার' : 'Premium Corner'}</span>
            </button>

            <button
              onClick={() => setCurrentView('about')}
              className={`hover:text-blue-600 transition-colors cursor-pointer ${
                currentView === 'about' ? 'text-blue-600 font-extrabold border-b-2 border-blue-600 pb-1' : ''
              }`}
            >
              {lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About Us'}
            </button>

            <button
              onClick={() => setCurrentView('contact')}
              className={`hover:text-blue-600 transition-colors cursor-pointer ${
                currentView === 'contact' ? 'text-blue-600 font-extrabold border-b-2 border-blue-600 pb-1' : ''
              }`}
            >
              {lang === 'bn' ? 'যোগাযোগ' : 'Contact Us'}
            </button>

            <button
              onClick={() => setCurrentView('track-order')}
              className={`hover:text-blue-600 transition-colors cursor-pointer ${
                currentView === 'track-order' ? 'text-blue-600 font-extrabold border-b-2 border-blue-600 pb-1' : ''
              }`}
            >
              {lang === 'bn' ? 'ট্র্যাক অর্ডার' : 'Track Order'}
            </button>
          </nav>

          {/* Search Bar with Live Preview */}
          <div ref={searchRef} className="relative hidden md:block w-52 lg:w-64 xl:w-72">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder={lang === 'bn' ? 'পণ্য খুঁজুন...' : 'Search accessories...'}
                value={searchInput}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchInput.trim()) {
                    setSelectedCategory('ALL');
                    setCurrentView('shop');
                    setSearchFocused(false);
                  }
                }}
                className="w-full pl-9 pr-4 py-2 bg-slate-100 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-full text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all shadow-2xs"
              />
            </div>

            {/* Live Search Results Dropdown */}
            {searchFocused && searchInput.trim().length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                <div className="p-2 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3">
                  Matching Products
                </div>
                {searchResults.length > 0 ? (
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {searchResults.map((product) => (
                      <div
                        key={product.id || (product as any)._id}
                        onClick={() => {
                          viewProductDetail(product);
                          setSearchFocused(false);
                          setSearchInput('');
                        }}
                        className="p-2.5 hover:bg-slate-50 flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-900 truncate">{product.name}</p>
                          <p className="text-[11px] font-semibold text-blue-600">{formatMoney(product.sellingPrice)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-xs text-slate-500">
                    No accessories found for "{searchInput}"
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action Icons: Language, Customer Account, Wishlist, Cart */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="text-xs font-bold px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
              title="Toggle Language"
            >
              {lang === 'en' ? 'বাংলা' : 'EN'}
            </button>

            {/* Customer Account Profile / Sign In */}
            {isCustomerLoggedIn && customer ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-1.5 py-1.5 px-3 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer text-xs font-bold text-slate-800"
                >
                  <div className="w-6 h-6 rounded-full bg-slate-900 text-amber-400 flex items-center justify-center text-[10px] font-extrabold uppercase shrink-0">
                    {customer.name.charAt(0)}
                  </div>
                  <span className="max-w-[75px] sm:max-w-[100px] truncate">{customer.name.split(' ')[0]}</span>
                  <ChevronDown className="h-3 w-3 text-slate-500 shrink-0" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">{customer.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono truncate">{customer.phone}</p>
                    </div>

                    <button
                      onClick={() => {
                        setCurrentView('profile');
                        setUserMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-slate-50 text-slate-700 flex items-center gap-2.5 cursor-pointer"
                    >
                      <User className="h-4 w-4 text-slate-500" />
                      <span>{lang === 'bn' ? 'আমার প্রোফাইল ও তথ্য' : 'My Profile & Details'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setCurrentView('profile');
                        setUserMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-slate-50 text-slate-700 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Package className="h-4 w-4 text-blue-600" />
                      <span>{lang === 'bn' ? 'আমার অর্ডারসমূহ' : 'My Orders'}</span>
                    </button>

                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button
                        onClick={() => {
                          customerLogout();
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-rose-50 text-rose-600 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4 text-rose-500" />
                        <span>{lang === 'bn' ? 'লগ আউট' : 'Sign Out'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center gap-1.5 py-1.5 px-3 sm:px-3.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white transition-all cursor-pointer text-xs font-bold shadow-xs"
              >
                <User className="h-3.5 w-3.5" />
                <span>{lang === 'bn' ? 'লগইন' : 'Sign In'}</span>
              </button>
            )}

            {/* Wishlist Button */}
            <button
              onClick={() => setCurrentView('wishlist')}
              className="relative p-2.5 rounded-full hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
              title="My Wishlist"
            >
              <Heart className={`h-5 w-5 ${wishlist.length > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-all cursor-pointer flex items-center gap-2"
              title="View Cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="w-5 h-5 bg-amber-400 text-slate-950 rounded-full text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-4 pb-6 space-y-4 shadow-xl">
          {/* Customer Profile / Sign In in Mobile Drawer */}
          {isCustomerLoggedIn && customer ? (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-sm uppercase">
                  {customer.name.charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{customer.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{customer.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setCurrentView('profile');
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-lg text-slate-800"
                >
                  Profile
                </button>
                <button
                  onClick={() => {
                    customerLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                  title="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => {
                setIsAuthModalOpen(true);
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-950 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <User className="h-4 w-4" />
              <span>Customer Sign In / Register</span>
            </button>
          )}

          {/* Mobile Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchInput.trim()) {
                  setSelectedCategory('ALL');
                  setCurrentView('shop');
                  setMobileMenuOpen(false);
                }
              }}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 rounded-full text-xs font-medium focus:outline-none"
            />
          </div>

          {/* Mobile Navigation Links */}
          <nav className="flex flex-col space-y-1 text-sm font-semibold text-slate-800">
            <button
              onClick={() => {
                setCurrentView('home');
                setMobileMenuOpen(false);
              }}
              className={`p-2.5 text-left rounded-xl transition-colors ${
                currentView === 'home' ? 'bg-slate-100 font-extrabold text-blue-600' : 'hover:bg-slate-50'
              }`}
            >
              {lang === 'bn' ? 'হোম পেজ' : 'Home'}
            </button>

            <button
              onClick={() => {
                setSelectedCategory('ALL');
                setCurrentView('shop');
                setMobileMenuOpen(false);
              }}
              className={`p-2.5 text-left rounded-xl transition-colors ${
                currentView === 'shop' ? 'bg-slate-100 font-extrabold text-blue-600' : 'hover:bg-slate-50'
              }`}
            >
              {lang === 'bn' ? 'শপ ও সব পণ্য' : 'Shop All Catalog'}
            </button>

            <button
              onClick={() => {
                setCurrentView('premium');
                setMobileMenuOpen(false);
              }}
              className={`p-2.5 text-left rounded-xl flex items-center justify-between ${
                currentView === 'premium' ? 'bg-amber-100 font-extrabold text-amber-900' : 'hover:bg-amber-50 text-amber-900'
              }`}
            >
              <span className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-amber-600" />
                <span>{lang === 'bn' ? 'প্রিমিয়াম কর্নার' : 'Premium Corner'}</span>
              </span>
              <span className="text-[10px] font-extrabold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full uppercase">
                Luxe Vault
              </span>
            </button>

            <button
              onClick={() => {
                setCurrentView('about');
                setMobileMenuOpen(false);
              }}
              className={`p-2.5 text-left rounded-xl transition-colors ${
                currentView === 'about' ? 'bg-slate-100 font-extrabold text-blue-600' : 'hover:bg-slate-50'
              }`}
            >
              {lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About Us'}
            </button>

            <button
              onClick={() => {
                setCurrentView('contact');
                setMobileMenuOpen(false);
              }}
              className={`p-2.5 text-left rounded-xl transition-colors ${
                currentView === 'contact' ? 'bg-slate-100 font-extrabold text-blue-600' : 'hover:bg-slate-50'
              }`}
            >
              {lang === 'bn' ? 'যোগাযোগ ও শোরুম' : 'Contact Us & Showroom'}
            </button>

            <button
              onClick={() => {
                setCurrentView('track-order');
                setMobileMenuOpen(false);
              }}
              className={`p-2.5 text-left rounded-xl transition-colors ${
                currentView === 'track-order' ? 'bg-slate-100 font-extrabold text-blue-600' : 'hover:bg-slate-50'
              }`}
            >
              {lang === 'bn' ? 'অর্ডার ট্র্যাকিং' : 'Track My Order'}
            </button>

            <button
              onClick={() => {
                setCurrentView('wishlist');
                setMobileMenuOpen(false);
              }}
              className={`p-2.5 text-left rounded-xl transition-colors ${
                currentView === 'wishlist' ? 'bg-slate-100 font-extrabold text-blue-600' : 'hover:bg-slate-50'
              }`}
            >
              {lang === 'bn' ? `উইশলিস্ট (${wishlist.length})` : `Wishlist (${wishlist.length})`}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
