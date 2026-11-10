import React from 'react';
import { useStore } from '../context/StoreContext';
import { MapPin, Phone, Mail, Clock, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  const { settings, lang, setSelectedCategory, setCurrentView } = useStore();

  const handleCategoryNav = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 text-slate-400 text-xs pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Info */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-serif text-xl font-bold">
                A
              </div>
              <span className="text-xl font-bold text-white font-serif tracking-tight">
                {settings.shopName}
              </span>
            </div>

            <p className="text-slate-400 leading-relaxed text-xs pr-4">
              {lang === 'bn'
                ? 'বাংলাদেশের শীর্ষস্থানীয় লাক্সারি লেদার ও লাইফস্টাইল অ্যাক্সেসরিজ ব্র্যান্ড। শতভাগ আসল চামড়া ও জেনুইন পার্টসের নিশ্চয়তা।'
                : 'Bangladesh’s premier destination for artisanal leather briefcases, slim wallets, sapphire chronographs, and titanium optics.'}
            </p>

            <div className="space-y-2 text-xs">
              <p className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-slate-300">{settings.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-amber-400 shrink-0" />
                <span className="text-slate-300 font-mono">{settings.phone}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-amber-400 shrink-0" />
                <span className="text-slate-300">{settings.email}</span>
              </p>
            </div>
          </div>

          {/* Quick Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {lang === 'bn' ? 'ক্যাটাগরি সমূহ' : 'Accessories Catalog'}
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button onClick={() => handleCategoryNav('Bags & Backpacks')} className="hover:text-amber-400 transition-colors">
                  {lang === 'bn' ? 'লেদার ব্যাগস ও ব্রিফকেস' : 'Leather Briefcases & Bags'}
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryNav('Wallets & Cardholders')} className="hover:text-amber-400 transition-colors">
                  {lang === 'bn' ? 'স্লিম ওয়ালেট ও কার্ডহোল্ডার' : 'Slim Wallets & Cardholders'}
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryNav('Belts')} className="hover:text-amber-400 transition-colors">
                  {lang === 'bn' ? 'রিভার্সিবল ফর্মাল বেল্ট' : 'Reversible Leather Belts'}
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryNav('Watches')} className="hover:text-amber-400 transition-colors">
                  {lang === 'bn' ? 'অটোমেটিক ক্রোনোগ্রাফ ওয়াচ' : 'Sapphire Chronograph Watches'}
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryNav('Sunglasses')} className="hover:text-amber-400 transition-colors">
                  {lang === 'bn' ? 'পোলারাইজড ইউভি৪০০ সানগ্লাস' : 'Polarized UV400 Sunglasses'}
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {lang === 'bn' ? 'কাস্টমার কেয়ার ও পেজ' : 'Customer Care'}
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button onClick={() => { setCurrentView('premium'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-amber-400 transition-colors">
                  {lang === 'bn' ? 'প্রিমিয়াম কর্নার' : 'Premium Luxe Vault'}
                </button>
              </li>
              <li>
                <button onClick={() => { setCurrentView('about'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-amber-400 transition-colors">
                  {lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About Our Story'}
                </button>
              </li>
              <li>
                <button onClick={() => { setCurrentView('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-amber-400 transition-colors">
                  {lang === 'bn' ? 'যোগাযোগ ও শোরুম' : 'Contact Concierge'}
                </button>
              </li>
              <li>
                <button onClick={() => { setCurrentView('track-order'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-amber-400 transition-colors">
                  {lang === 'bn' ? 'অর্ডার ট্র্যাকিং' : 'Track My Order'}
                </button>
              </li>
              <li>
                <button onClick={() => { setCurrentView('profile'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-amber-400 transition-colors">
                  {lang === 'bn' ? 'কাস্টমার প্রোফাইল' : 'Customer Account'}
                </button>
              </li>
            </ul>
          </div>

          {/* Opening Hours & Delivery */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {lang === 'bn' ? 'শোরুম সময়সূচী ও ডেলিভারি' : 'Boutique & Delivery'}
            </h4>
            <div className="space-y-1.5 text-slate-400 text-xs">
              <p className="flex justify-between">
                <span>Saturday – Thursday:</span>
                <span className="font-semibold text-slate-200">10:30 AM – 9:00 PM</span>
              </p>
              <p className="flex justify-between">
                <span>Friday:</span>
                <span className="font-semibold text-slate-200">2:30 PM – 9:30 PM</span>
              </p>
              <div className="mt-4 p-3 rounded-xl bg-slate-900 border border-slate-800">
                <p className="text-amber-400 font-semibold text-[11px]">
                  {lang === 'bn' ? 'ক্যাশ অন ডেলিভারি' : 'Cash on Delivery Active'}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Dhaka: 24h • Outside Dhaka: 48-72h
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Strip with Payment Methods & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} {settings.shopName}. All rights reserved.</p>

          <div className="flex items-center gap-3 text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Accepted:</span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-white font-mono text-[10px]">Cash on Delivery</span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-pink-400 font-bold text-[10px]">bKash</span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-orange-400 font-bold text-[10px]">Nagad</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

