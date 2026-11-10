import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FeaturedCategories } from './components/FeaturedCategories';
import { BestSellingSection } from './components/BestSellingSection';
import { SpecialOfferBanner } from './components/SpecialOfferBanner';
import { CustomerReviews } from './components/CustomerReviews';
import { TrustBadges } from './components/TrustBadges';
import { Footer } from './components/Footer';
import { ShopPage } from './components/ShopPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { TrackOrderPage } from './components/TrackOrderPage';
import { WishlistPage } from './components/WishlistPage';
import { PremiumCornerPage } from './components/PremiumCornerPage';
import { AboutUsPage } from './components/AboutUsPage';
import { ContactUsPage } from './components/ContactUsPage';
import { CustomerProfilePage } from './components/CustomerProfilePage';
import { CustomerAuthModal } from './components/CustomerAuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';

const StoreRouter: React.FC = () => {
  const { currentView } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-slate-900 selection:text-white">
      {/* Top Countdown Promo Strip */}
      <AnnouncementBar />

      {/* Main Header with Search, Wishlist, Cart, Customer Profile */}
      <Navbar />

      {/* Main Page View Routing */}
      <main className="flex-1">
        {currentView === 'home' && (
          <>
            <HeroSection />
            <FeaturedCategories />
            <BestSellingSection />
            <SpecialOfferBanner />
            <CustomerReviews />
            <TrustBadges />
          </>
        )}

        {currentView === 'shop' && <ShopPage />}
        {currentView === 'premium' && <PremiumCornerPage />}
        {currentView === 'about' && <AboutUsPage />}
        {currentView === 'contact' && <ContactUsPage />}
        {currentView === 'profile' && <CustomerProfilePage />}
        {currentView === 'product-detail' && <ProductDetailPage />}
        {currentView === 'track-order' && <TrackOrderPage />}
        {currentView === 'wishlist' && <WishlistPage />}
      </main>

      {/* Rich Brand Footer */}
      <Footer />

      {/* Global Slide-over Cart Drawer */}
      <CartDrawer />

      {/* Global Checkout / Order Modal */}
      <CheckoutModal />

      {/* Global Customer Login / Register Modal */}
      <CustomerAuthModal />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <StoreRouter />
    </StoreProvider>
  );
}
