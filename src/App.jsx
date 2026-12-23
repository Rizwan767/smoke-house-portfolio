import React, { useState } from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Catalogue } from './components/Catalogue';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';

function MainStore() {
  const { settings, isCartOpen, setIsCartOpen, setIsAdminOpen } = useShop();
  const [selectedBrand, setSelectedBrand] = useState('All Brands');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Allow direct access via #admin in URL
  React.useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#admin') {
        setIsAdminOpen(true);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [setIsAdminOpen]);

  const handleBrandSelectFromHero = (brandName) => {
    setSelectedBrand(brandName);
    const catalogueEl = document.getElementById('catalogue');
    if (catalogueEl) {
      catalogueEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100 flex flex-col font-sans relative selection:bg-amber-500 selection:text-black">
      


      {/* Main Navbar */}
      <Navbar />

      {/* Hero Section */}
      <main className="flex-1">
        <Hero onSelectBrand={handleBrandSelectFromHero} />

        {/* Catalogue Section */}
        <Catalogue 
          selectedBrand={selectedBrand} 
          setSelectedBrand={setSelectedBrand} 
        />


      </main>

      {/* Footer */}
      <Footer />

      {/* Cart Slide-out Drawer */}
      <CartDrawer onOpenCheckout={() => setIsCheckoutOpen(true)} />

      {/* Checkout Modal */}
      <CheckoutModal 
        isOpen={isCheckoutOpen} 
        onClose={() => setIsCheckoutOpen(false)} 
      />

      {/* Admin Dashboard / Store Manager Modal */}
      <AdminDashboard />

</div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Storefront Error:", error, errorInfo);
  }

  handleReset = () => {
    Object.keys(localStorage).filter(key => key.startsWith('smokehouse_portfolio_')).forEach(key => localStorage.removeItem(key));
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#090a0f] text-white flex items-center justify-center p-6 text-center font-sans">
          <div className="max-w-md p-8 rounded-3xl bg-smoke-900 border border-amber-500/30 shadow-2xl space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center font-black text-xl">
              !
            </div>
            <h1 className="text-xl font-black text-white">Smoke House | Portfolio Demo</h1>
            <p className="text-xs text-slate-400">
              The storefront encountered a temporary display issue. Click below to refresh with the latest live catalogue.
            </p>
            <button
              onClick={this.handleReset}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs uppercase tracking-wider transition shadow-lg"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <ShopProvider>
        <MainStore />
      </ShopProvider>
    </ErrorBoundary>
  );
}
