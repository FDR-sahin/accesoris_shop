import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  MapPin, 
  Phone, 
  Menu, 
  X, 
  ShoppingBag
} from 'lucide-react';

export const PublicNavbar: React.FC = () => {
  const { settings, lang, setLang } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Top Announcement Strip */}
      <div className="bg-slate-900 text-slate-200 text-[11px] py-1.5 px-4 text-center tracking-wide font-medium truncate">
        <span>{lang === 'bn' ? 'ফ্ল্যাগশিপ শোরুম: যমুনা ফিউচার পার্ক, লেভেল ৪, ঢাকা' : 'Flagship Boutique: Jamuna Future Park, Level 4, Dhaka'}</span>
        <span className="mx-2 text-slate-500 hidden sm:inline">•</span>
        <span className="text-amber-300 font-semibold hidden sm:inline">{lang === 'bn' ? '১০০% জেনুইন লেদার ও মেকানিজম ওয়ারেন্টি' : '100% Genuine Leather & Mechanism Warranty'}</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center font-serif text-xl font-bold shadow-xs shrink-0">
              A
            </div>
            <div className="min-w-0">
              <a href="#catalog" className="text-base sm:text-xl font-bold tracking-tight text-slate-900 font-serif block truncate">
                {settings.shopName}
              </a>
              <span className="text-[10px] uppercase tracking-widest text-slate-500 font-medium hidden sm:block">
                Lifestyle & Accessories Catalog
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-slate-700">
            <a href="#catalog" className="hover:text-blue-600 transition-colors">
              {lang === 'bn' ? 'কালেকশন ক্যাটালগ' : 'Accessories Catalog'}
            </a>
            <a href="#store-info" className="hover:text-blue-600 transition-colors">
              {lang === 'bn' ? 'শোরুম লোকেশন' : 'Showroom Info'}
            </a>
            <a href="#guarantee" className="hover:text-blue-600 transition-colors">
              {lang === 'bn' ? 'ওয়ারেন্টি পলিসি' : 'Warranty Policy'}
            </a>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'বাংলা' : 'EN'}
            </button>

            <a
              href={`https://wa.me/8801711234567?text=${encodeURIComponent('Hello ' + settings.shopName + ', I want to inquire about products.')}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'হোয়াটসঅ্যাপ ইনকোয়ারি' : 'WhatsApp Helpline'}</span>
            </a>
          </div>

          {/* Mobile Hamburger Toggle Button */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="text-xs font-bold px-2 py-1 rounded border border-slate-200 bg-slate-50 text-slate-700"
            >
              {lang === 'en' ? 'বাং' : 'EN'}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 shadow-lg">
          <nav className="flex flex-col space-y-2 text-sm font-semibold text-slate-700">
            <a
              href="#catalog"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-slate-50 transition-colors"
            >
              {lang === 'bn' ? 'কালেকশন ক্যাটালগ' : 'Accessories Catalog'}
            </a>
            <a
              href="#store-info"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-slate-50 transition-colors"
            >
              {lang === 'bn' ? 'শোরুম লোকেশন ও সময়' : 'Showroom Info & Hours'}
            </a>
            <a
              href="#guarantee"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-slate-50 transition-colors"
            >
              {lang === 'bn' ? 'ওয়ারেন্টি ও এক্সচেঞ্জ শর্ত' : 'Warranty & Guarantee'}
            </a>
          </nav>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <a
              href="https://wa.me/8801711234567"
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-600 text-white text-xs font-semibold shadow-xs"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'হোয়াটসঅ্যাপ হেল্পলাইন' : 'WhatsApp Helpline'}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

