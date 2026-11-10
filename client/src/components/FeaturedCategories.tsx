import React from 'react';
import { useStore } from '../context/StoreContext';
import { ArrowRight } from 'lucide-react';
import { AccessoryCategory } from '../types';

export const FeaturedCategories: React.FC = () => {
  const { lang, setSelectedCategory, setCurrentView } = useStore();

  const categoryList: { title: string; category: AccessoryCategory; image: string; itemCount: string }[] = [
    {
      title: 'Bags & Briefcases',
      category: 'Bags & Backpacks',
      image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80',
      itemCount: 'Leather Bags & Totes',
    },
    {
      title: 'Wallets & Cardholders',
      category: 'Wallets & Cardholders',
      image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80',
      itemCount: 'Slim RFID Wallets',
    },
    {
      title: 'Handcrafted Belts',
      category: 'Belts',
      image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=600&auto=format&fit=crop&q=80',
      itemCount: 'Reversible Dual-Tone',
    },
    {
      title: 'Chronograph Watches',
      category: 'Watches',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
      itemCount: 'Sapphire Automatic',
    },
    {
      title: 'Polarized Sunglasses',
      category: 'Sunglasses',
      image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80',
      itemCount: 'UV400 Titanium Optics',
    },
    {
      title: 'Tech & Lifestyle',
      category: 'Tech & Mobile Accessories',
      image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80',
      itemCount: 'MagSafe Leather Cases',
    },
  ];

  const handleSelect = (cat: AccessoryCategory) => {
    setSelectedCategory(cat);
    setCurrentView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              {lang === 'bn' ? 'ক্যাটাগরি সমূহ' : 'CURATED CATEGORIES'}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 font-serif mt-1">
              {lang === 'bn' ? 'পছন্দের ক্যাটাগরি বেছে নিন' : 'Shop by Category'}
            </h2>
          </div>

          <button
            onClick={() => {
              setSelectedCategory('ALL');
              setCurrentView('shop');
            }}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <span>{lang === 'bn' ? 'সব ক্যাটাগরি দেখুন' : 'Explore All Categories'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {categoryList.map((item) => (
            <div
              key={item.category}
              onClick={() => handleSelect(item.category)}
              className="group cursor-pointer flex flex-col items-center text-center"
            >
              <div className="w-full aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-sm relative group-hover:shadow-md transition-all">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />
                <div className="absolute bottom-3 left-2 right-2 text-white">
                  <h3 className="text-xs sm:text-sm font-bold truncate">{item.title}</h3>
                </div>
              </div>

              <span className="text-[11px] font-medium text-slate-500 mt-2 truncate max-w-full">
                {item.itemCount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

