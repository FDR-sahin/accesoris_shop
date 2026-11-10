import React from 'react';
import { useStore } from '../context/StoreContext';
import { MapPin, Clock, ShieldCheck, Phone, CheckCircle2 } from 'lucide-react';

export const PublicStoreInfo: React.FC = () => {
  const { settings, lang } = useStore();

  return (
    <section id="store-info" className="py-16 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif">
            {lang === 'bn' ? 'ফ্ল্যাগশিপ শোরুম ও পরিদর্শন' : 'Flagship Boutique Location'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            {lang === 'bn'
              ? 'আমাদের শোরুমে এসে প্রতিটি পণ্যের চামড়ার ফিনিশিং ও বিল্ড কোয়ালিটি সরাসরি পরখ করুন।'
              : 'Experience our curated leathergoods and timepieces in person at our flagship destination.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Address */}
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
                <MapPin className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">
                {lang === 'bn' ? 'শোরুমের পূর্ণ ঠিকানা' : 'Showroom Address'}
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {settings.address}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/80 text-xs font-semibold text-slate-800">
              <p className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-500" />
                <span>{settings.phone}</span>
              </p>
            </div>
          </div>

          {/* Card 2: Hours */}
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
                <Clock className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">
                {lang === 'bn' ? 'শোরুম খোলার সময়সূচী' : 'Operating Hours'}
              </h3>
              <div className="mt-2 text-xs text-slate-600 space-y-1">
                <p className="flex justify-between">
                  <span>Sat – Thu:</span>
                  <span className="font-semibold text-slate-800">10:30 AM – 9:00 PM</span>
                </p>
                <p className="flex justify-between">
                  <span>Friday:</span>
                  <span className="font-semibold text-slate-800">2:30 PM – 9:30 PM</span>
                </p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/80 text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'আজকে শোরুম খোলা রয়েছে' : 'Open Today for In-Store Walk-ins'}</span>
            </div>
          </div>

          {/* Card 3: Quality Guarantee */}
          <div id="guarantee" className="p-6 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">
                {lang === 'bn' ? 'জেনুইন গ্যারান্টি ও এক্সচেঞ্জ' : 'Authenticity Guarantee'}
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {settings.terms}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/80 text-[11px] text-slate-500">
              <span>{settings.receiptFooterNote}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const PublicFooter: React.FC = () => {
  const { settings, lang } = useStore();

  return (
    <footer className="bg-slate-900 text-slate-400 text-xs py-10 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-white text-slate-900 font-serif font-bold flex items-center justify-center text-xs">
            A
          </div>
          <span className="font-semibold text-white">{settings.shopName}</span>
          <span className="text-slate-600">•</span>
          <span>© {new Date().getFullYear()} All Rights Reserved.</span>
        </div>

        <p className="text-[11px] text-slate-500">
          {lang === 'bn' ? 'প্রিমিয়াম লাইফস্টাইল ও ফ্যাশন অ্যাক্সেসরিজ' : 'Luxury Leather, Watches & Lifestyle Accessories'}
        </p>
      </div>
    </footer>
  );
};

