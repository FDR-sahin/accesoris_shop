import React from 'react';
import { useStore } from '../context/StoreContext';
import { ShieldCheck, Truck, RefreshCw, Headphones } from 'lucide-react';

export const TrustBadges: React.FC = () => {
  const { lang } = useStore();

  const badges = [
    {
      icon: ShieldCheck,
      title: lang === 'bn' ? '১০০% জেনুইন লেদার' : '100% Genuine Quality',
      desc: lang === 'bn' ? 'খাঁটি ভেজিটেবল ট্যানড চামড়া ও প্রিমিয়াম মেকানিজম' : 'Full-grain cowhide leather & certified parts',
      color: 'text-amber-500 bg-amber-50',
    },
    {
      icon: Truck,
      title: lang === 'bn' ? 'ক্যাশ অন ডেলিভারি' : 'Cash on Delivery',
      desc: lang === 'bn' ? 'পণ্য হাতে পেয়ে চেক করে পেমেন্ট করার সুবিধা' : 'Inspect before paying anywhere in Bangladesh',
      color: 'text-blue-500 bg-blue-50',
    },
    {
      icon: RefreshCw,
      title: lang === 'bn' ? '৭ দিনের সহজ এক্সচেঞ্জ' : '7 Days Easy Exchange',
      desc: lang === 'bn' ? 'পণ্য অপছন্দ বা সাইজ অমিল হলে দ্রুত বদল' : 'Hassle-free replacement guarantee',
      color: 'text-emerald-500 bg-emerald-50',
    },
    {
      icon: Headphones,
      title: lang === 'bn' ? '২৪/৭ কাস্টমার সাপোর্ট' : 'Dedicated Support',
      desc: lang === 'bn' ? 'যেকোনো সহায়তায় সরাসরি হোয়াটসঅ্যাপ ও ফোন হেল্পলাইন' : 'WhatsApp and phone concierge assistance',
      color: 'text-purple-500 bg-purple-50',
    },
  ];

  return (
    <section className="py-12 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {badges.map((b, i) => {
            const Icon = b.icon;
            return (
              <div
                key={i}
                className="flex items-center gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${b.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900">{b.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

