import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Tag, Clock, Truck, ShieldCheck } from 'lucide-react';

export const AnnouncementBar: React.FC = () => {
  const { lang, setCurrentView } = useStore();

  // 4-hour countdown timer
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 4,
    minutes: 58,
    seconds: 40,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { days: 0, hours: 4, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatNumber = (num: number) => num.toString().padStart(2, '0');

  return (
    <div className="bg-slate-950 text-white text-xs select-none border-b border-slate-800">
      {/* Top Black Strip with Live Countdown & Coupon Code */}
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-center sm:text-left text-[11px] sm:text-xs">
          <Truck className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span className="font-semibold tracking-wide text-slate-100">
            {lang === 'bn' ? 'সারাদেশে ফ্রি শিপিং + এক্সট্রা ৫% ছাড়' : 'FREE SHIPPING NATIONWIDE + EXTRA 5% OFF'}
          </span>
          <span className="hidden md:inline text-slate-600">|</span>
          <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 font-mono font-bold text-[10px] uppercase border border-amber-400/30">
            CODE: SAVE5
          </span>
        </div>

        {/* Live Countdown Timer (like reference Image 1) */}
        <div className="flex items-center gap-2 text-[11px] font-mono">
          <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <div className="flex items-center gap-1">
            <span className="bg-slate-800 px-1.5 py-0.5 rounded font-bold text-white">{formatNumber(timeLeft.days)}</span>
            <span className="text-slate-400 text-[9px]">D</span>
            <span className="text-slate-500">:</span>
            <span className="bg-slate-800 px-1.5 py-0.5 rounded font-bold text-white">{formatNumber(timeLeft.hours)}</span>
            <span className="text-slate-400 text-[9px]">H</span>
            <span className="text-slate-500">:</span>
            <span className="bg-slate-800 px-1.5 py-0.5 rounded font-bold text-white">{formatNumber(timeLeft.minutes)}</span>
            <span className="text-slate-400 text-[9px]">M</span>
            <span className="text-slate-500">:</span>
            <span className="bg-slate-800 px-1.5 py-0.5 rounded font-bold text-amber-300">{formatNumber(timeLeft.seconds)}</span>
            <span className="text-slate-400 text-[9px]">S</span>
          </div>
        </div>
      </div>

      {/* Sub-strip with Offers & Order Tracking */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-purple-950 text-slate-300 text-[10px] sm:text-[11px] py-1 px-4 border-t border-purple-900/30">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 inline-block"></span>
            <span className="font-medium text-slate-200">
              {lang === 'bn' ? 'এক্সক্লুসিভ লাক্সারি কালেকশন | ফ্ল্যাশ ছাড় ৫০% পর্যন্ত' : 'EXCLUSIVE LUXURY DROP | FLASH DISCOUNTS UP TO 50% OFF'}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setCurrentView('track-order')}
              className="hover:text-amber-300 transition-colors cursor-pointer font-semibold underline underline-offset-2"
            >
              {lang === 'bn' ? 'অর্ডার ট্র্যাক করুন' : 'Track Order'}
            </button>
            <span className="text-slate-600">•</span>
            <a
              href="https://wa.me/8801711234567"
              target="_blank"
              rel="noreferrer"
              className="hover:text-emerald-400 transition-colors"
            >
              {lang === 'bn' ? 'সহায়তা' : 'Helpline'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

