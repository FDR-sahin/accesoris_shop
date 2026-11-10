import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Tag, Copy, Check, ArrowRight } from 'lucide-react';

export const SpecialOfferBanner: React.FC = () => {
  const { lang, setCurrentView, setSelectedCategory } = useStore();
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText('SAVE5');
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section className="py-12 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 text-white p-8 sm:p-12 shadow-2xl border border-purple-900/50">
          {/* Background Ambient Glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="max-w-2xl text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold uppercase tracking-wider mb-4 border border-amber-400/30">
                <Tag className="h-3.5 w-3.5" />
                <span>{lang === 'bn' ? 'সীমিত সময়ের অফার' : 'LIMITED TIME EXCLUSIVE DEAL'}</span>
              </div>

              <h2 className="text-3xl sm:text-5xl font-extrabold font-serif tracking-tight leading-tight">
                {lang === 'bn' ? (
                  <>সব অর্ডারে অতিরিক্ত ৫% ক্যাশব্যাক ও ফ্রি ডেলিভারি</>
                ) : (
                  <>Extra 5% Discount on All Orders + Free Courier Delivery</>
                )}
              </h2>

              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                {lang === 'bn'
                  ? 'চেকআউট করার সময় নিচের কুপন কোডটি ব্যবহার করুন। প্রতিটি অর্ডারের সাথে ৭ দিনের এক্সচেঞ্জ সুবিধা প্রযোজ্য।'
                  : 'Apply promo code during checkout. Valid for all genuine leather briefcases, wallets and chronographs.'}
              </p>
            </div>

            {/* Coupon Box & Action */}
            <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-900/90 border border-slate-700/80 p-3 rounded-2xl shadow-xl">
              <div className="flex items-center gap-3 px-4 py-2 bg-slate-800/90 rounded-xl border border-slate-700">
                <Tag className="h-4 w-4 text-amber-400" />
                <span className="font-mono font-bold text-sm text-amber-300 tracking-wider">SAVE5</span>
                <button
                  onClick={handleCopyCode}
                  className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer"
                  title="Copy Coupon Code"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>

              <button
                onClick={() => {
                  setSelectedCategory('ALL');
                  setCurrentView('shop');
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'অফারটি নিন' : 'CLAIM DEAL'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

