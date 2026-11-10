import React from 'react';
import { useStore } from '../context/StoreContext';
import { Star, CheckCircle2, Quote } from 'lucide-react';
import { Review } from '../types';

export const CustomerReviews: React.FC = () => {
  const { lang } = useStore();

  const reviews: Review[] = [
    {
      id: 'rev-1',
      name: 'Farhan Kabir',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      rating: 5,
      date: '2 days ago',
      productName: 'Vintage Genuine Leather Briefcase',
      comment: lang === 'bn' 
        ? 'লেদারের কোয়ালিটি এবং হ্যান্ডক্রাফটিং এক কথায় অসাধারণ! জেনুইন ফুল-গ্রেইন চামড়ার গন্ধ পাওয়া যায়। ল্যাপটপ এবং ফাইল রাখার জন্য খুবই স্পেসিয়াস।'
        : 'The full-grain cowhide leather smells and feels extraordinary. Brass hardware is sturdy and fits my 15.6" laptop perfectly. Highly recommended!',
      verified: true,
    },
    {
      id: 'rev-2',
      name: 'Nusrat Jahan',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      rating: 5,
      date: '1 week ago',
      productName: 'Italian Slim Bifold Leather Wallet',
      comment: lang === 'bn'
        ? 'হাজব্যান্ডের বার্থডে গিফট হিসেবে নিয়েছিলাম। উনি অনেক খুশি হয়েছেন। স্টিচিং খুবই নিখুঁত এবং পকেটে একদম বাল্কি হয় না।'
        : 'Ordered as an anniversary gift. The Nappa leather is ultra-soft yet holds 8 cards comfortably without bulk. Express delivery was within 24 hours!',
      verified: true,
    },
    {
      id: 'rev-3',
      name: 'Imtiaz Ahmed',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      rating: 5,
      date: '2 weeks ago',
      productName: 'Sapphire Automatic Chronograph Watch',
      comment: lang === 'bn'
        ? 'অটোমেটিক মেকানিজমের মুভমেন্ট একদম স্মুথ। স্যাফায়ার ক্রিস্টাল গ্লাসে কোনো স্ক্র্যাচ পড়ে না। ক্যাশ অন ডেলিভারিতে চেক করে পেমেন্ট করেছি।'
        : 'The sweeping second hand and sapphire crystal glass are top-tier. Checked the timepiece upon cash on delivery before paying. 5 stars!',
      verified: true,
    },
  ];

  return (
    <section className="py-16 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
            {lang === 'bn' ? 'সরাসরি ক্রেতাদের মতামত' : 'VERIFIED BUYER TESTIMONIALS'}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 font-serif mt-1">
            {lang === 'bn' ? 'গ্রাহকদের আস্থা ও অভিজ্ঞতা' : 'Loved by 5,000+ Customers'}
          </h2>
          <div className="flex items-center justify-center gap-1 mt-3 text-amber-500">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
            ))}
            <span className="ml-2 text-xs font-bold text-slate-700">4.9 / 5.0 Average Rating</span>
          </div>
        </div>

        {/* Reviews Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] text-slate-400">{rev.date}</span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={rev.avatar}
                    alt={rev.name}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{rev.name}</h4>
                    <span className="text-[10px] text-slate-400 block truncate max-w-[140px]">
                      {rev.productName}
                    </span>
                  </div>
                </div>

                {rev.verified && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Verified</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

