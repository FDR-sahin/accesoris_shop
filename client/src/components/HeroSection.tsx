import React from 'react';
import { useStore } from '../context/StoreContext';
import { ArrowRight, ShieldCheck, Clock, Award } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const { lang, setCurrentView, setSelectedCategory } = useStore();

  return (
    <section className="relative overflow-hidden bg-slate-950 text-white py-16 sm:py-24 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Content */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-amber-300 text-xs font-semibold mb-6 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 inline-block"></span>
              <span>{lang === 'bn' ? '২০২৬ নতুন প্রিমিয়াম কালেকশন' : 'AUTUMN 2026 ACCESSORIES COLLECTION'}</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight font-serif leading-[1.1] text-white">
              {lang === 'bn' ? (
                <>
                  নতুন কালেকশন <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500">
                    খাঁটি লেদার ও লাক্সারি ওয়াচ
                  </span>
                </>
              ) : (
                <>
                  NEW ARRIVALS <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500">
                    Artisanal Leather, Watches & Essentials.
                  </span>
                </>
              )}
            </h1>

            <p className="mt-5 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
              {lang === 'bn'
                ? 'হাতে তৈরি ফুল-গ্রেইন লেদার ব্রিফকেস, ইতালিয়ান স্লিম ওয়ালেট, রিভার্সিবল বেল্ট এবং অটোমেটিক ক্রোনোগ্রাফ ওয়াচের বিশেষ সংগ্রহ। সারাদেশে হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি সুবিধা।'
                : 'Handcrafted full-grain leather goods, precision sapphire timepieces, and polarized optics with instant nationwide Cash on Delivery.'}
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <button
                onClick={() => {
                  setSelectedCategory('ALL');
                  setCurrentView('shop');
                }}
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-white hover:bg-slate-100 text-slate-950 font-extrabold text-xs tracking-wider uppercase shadow-md transition-colors cursor-pointer"
              >
                <span>{lang === 'bn' ? 'এখনই শপিং করুন' : 'SHOP NOW'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                onClick={() => {
                  setSelectedCategory('Bags & Backpacks');
                  setCurrentView('shop');
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-white font-bold text-xs tracking-wider uppercase transition-all cursor-pointer"
              >
                <span>{lang === 'bn' ? 'ব্যাগ কালেকশন' : 'Explore Bags'}</span>
              </button>
            </div>

            {/* Mini Trust Metrics */}
            <div className="mt-10 pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-4 text-center lg:text-left">
              <div>
                <p className="text-lg sm:text-xl font-extrabold text-white">100%</p>
                <p className="text-[11px] text-slate-400">Genuine Materials</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-extrabold text-white">24-48h</p>
                <p className="text-[11px] text-slate-400">Fast Express Delivery</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-extrabold text-white">7 Days</p>
                <p className="text-[11px] text-slate-400">Hassle-Free Exchange</p>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Showcase (like Image 1) */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md">
              {/* Product Spotlight Card */}
              <div className="aspect-4/3 rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-700/60 bg-slate-900 group">
                <img
                  src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&auto=format&fit=crop&q=80"
                  alt="Vintage Leather Briefcase"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Floating Highlight Badge */}
              <div className="absolute -bottom-5 -left-5 bg-white/95 backdrop-blur-md text-slate-900 p-4 rounded-2xl shadow-xl border border-slate-200 hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-sm">
                  ★ 4.9
                </div>
                <div>
                  <p className="text-xs font-extrabold text-slate-900">Boutique Favorite</p>
                  <p className="text-[10px] text-slate-500">Over 1,200+ Satisfied Owners</p>
                </div>
              </div>

              {/* Floating Offer Pill */}
              <div className="absolute -top-4 -right-4 bg-amber-400 text-slate-950 font-extrabold px-3.5 py-1.5 rounded-full text-xs shadow-lg uppercase tracking-wider">
                SAVE 20%
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

