import React from 'react';
import { useStore } from '../context/StoreContext';
import { 
  ArrowRight, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  Clock, 
  Award 
} from 'lucide-react';

export const PublicHero: React.FC = () => {
  const { lang, settings } = useStore();

  return (
    <section className="relative overflow-hidden bg-white border-b border-slate-200 py-12 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span>
              <span>{lang === 'bn' ? '২০২৬ প্রিমিয়াম লাইফস্টাইল অ্যাক্সেসরিজ' : '2026 Curated Accessories Collection'}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 font-serif leading-[1.15]">
              {lang === 'bn' 
                ? 'প্রিমিয়াম লেদার, ক্রোনোগ্রাফ ওয়াচ ও লাইফস্টাইল কালেকশন' 
                : 'Artisanal Leather, Sapphire Chronographs & Optical Essentials'}
            </h1>

            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              {lang === 'bn'
                ? 'খাঁটি ভেজিটেবল ট্যানড লেদার ব্যাগ, ইতালিয়ান ওয়ালেট, রিভার্সিবল বেল্ট এবং ইউভি৪০০ সানগ্লাসের বিশেষ সংগ্রহ। সরাসরি শোরুম ইনভেন্টরির লাইভ স্টক দেখে নিন এবং পছন্দসই আইটেম সংরক্ষণ করুন।'
                : 'Explore handcrafted full-grain leather briefcases, slim RFID cardholders, polarized titanium eyewear, and automatic timepieces with real-time in-store stock availability.'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs tracking-wide uppercase shadow-sm transition-all cursor-pointer"
              >
                <span>{lang === 'bn' ? 'ক্যাটালগ দেখুন' : 'Explore In-Stock Catalog'}</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href={`https://wa.me/8801711234567?text=${encodeURIComponent('Hello ' + settings.shopName + ', I would like to inquire about your in-store accessories.')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold text-xs tracking-wide uppercase transition-all"
              >
                <Phone className="h-4 w-4 text-emerald-600" />
                <span>{lang === 'bn' ? 'হোয়াটসঅ্যাপ হেল্পলাইন' : 'Direct Concierge'}</span>
              </a>
            </div>

            {/* In-Store Guarantee Badges */}
            <div className="mt-10 grid grid-cols-3 gap-4 pt-8 border-t border-slate-100">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-amber-500 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900">100% Genuine</h4>
                  <p className="text-[11px] text-slate-500">Certified Leather & Parts</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="h-5 w-5 text-blue-600 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900">7 Days Exchange</h4>
                  <p className="text-[11px] text-slate-500">Hassle-free Boutique Policy</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Award className="h-5 w-5 text-purple-600 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Live Inventory</h4>
                  <p className="text-[11px] text-slate-500">Direct From POS Ledger</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Image Showcase */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="aspect-4/3 rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&auto=format&fit=crop&q=80"
                  alt="AURA Luxe Leather Goods"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Floating Showroom Badge */}
              <div className="absolute -bottom-6 -left-6 bg-white/95 backdrop-blur-md p-4 rounded-xl shadow-lg border border-slate-200 hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-900">{settings.address.split(',')[0]}</p>
                  <p className="text-[10px] text-slate-500">Open Daily: 10:30 AM – 9:00 PM</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

