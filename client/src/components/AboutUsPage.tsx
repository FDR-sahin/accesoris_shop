import React from 'react';
import { useStore } from '../context/StoreContext';
import { ShieldCheck, Award, Heart, CheckCircle2, MapPin } from 'lucide-react';

export const AboutUsPage: React.FC = () => {
  const { settings, lang, setCurrentView } = useStore();

  return (
    <div className="bg-white min-h-screen py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Story Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold uppercase tracking-wider mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 inline-block"></span>
            <span>OUR ARTISAN HERITAGE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 font-serif leading-tight">
            Crafting Timeless Elegance & Genuine Quality
          </h1>

          <p className="mt-5 text-sm sm:text-base text-slate-600 leading-relaxed">
            {settings.shopName} was founded with a singular pursuit: to offer discerning gentlemen and modern professionals 
            flawlessly handcrafted leather briefcases, slim wallets, sapphire timepieces, and optical eyewear without retail markups.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200/80 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base font-serif">100% Genuine Leather</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              We exclusively source full-grain cowhide and Italian Nappa leather. Every skin develops a rich, unique patina over years of wear.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200/80 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center mx-auto">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base font-serif">Precision Engineering</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Our automatic chronographs and titanium sunglasses undergo strict quality control to guarantee scratch resistance and durability.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200/80 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
              <Heart className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base font-serif">Customer-First Service</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Nationwide Cash on Delivery, package inspection upon delivery, and an unconditional 7-day hassle-free exchange policy.
            </p>
          </div>
        </div>

        {/* Flagship Boutique Card */}
        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 shadow-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
              <MapPin className="h-4 w-4" />
              <span>Flagship Boutique</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-serif">Visit Us In Person</h2>
            <p className="text-xs text-slate-300 mt-2 max-w-md">
              {settings.address}
            </p>
            <p className="text-xs text-amber-300 font-mono mt-1">Open Daily: 10:30 AM – 9:00 PM</p>
          </div>

          <button
            onClick={() => setCurrentView('shop')}
            className="px-8 py-3.5 rounded-full bg-white text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-slate-100 transition-all shadow-md shrink-0 cursor-pointer"
          >
            Explore Catalog
          </button>
        </div>
      </div>
    </div>
  );
};

