import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  SlidersHorizontal, 
  X, 
  MessageCircle, 
  Flame, 
  Sparkles,
  Layers,
  Plus,
  Package,
  ArrowUpDown,
  RefreshCw
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { ProductCard } from './ProductCard';

export const Catalogue = ({ selectedBrand, setSelectedBrand }) => {
  const { 
    products, 
    sections, 
    settings, 
    setIsAdminOpen,
    syncStatus,
    pullFromCloud
  } = useShop();

  const [selectedSectionId, setSelectedSectionId] = useState('ALL');
  const [selectedSubsection, setSelectedSubsection] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured'); // 'featured', 'price-low', 'price-high', 'name'

  // Sync brand selected from Hero section
  useEffect(() => {
    if (selectedBrand && selectedBrand !== 'All Brands') {
      setSelectedSubsection(selectedBrand);
    }
  }, [selectedBrand]);

  // Determine active section object
  const activeSection = useMemo(() => {
    return sections.find((s) => s.id === selectedSectionId) || null;
  }, [sections, selectedSectionId]);

  // Determine available subsections for the selected section
  const availableSubsections = useMemo(() => {
    if (activeSection) {
      return activeSection.subsections || [];
    }
    // If ALL sections selected, collect unique subsections across all sections
    const allSubs = new Set();
    sections.forEach((sec) => {
      (sec.subsections || []).forEach((sub) => allSubs.add(sub));
    });
    return Array.from(allSubs);
  }, [sections, activeSection]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // Section filter
        const matchSection =
          selectedSectionId === 'ALL' ||
          product.sectionId === selectedSectionId ||
          product.sectionName === activeSection?.name ||
          product.category === activeSection?.name;

        // Subsection / Lineup filter
        const matchSubsection =
          selectedSubsection === 'ALL' ||
          (product.subsection && product.subsection.toLowerCase() === selectedSubsection.toLowerCase()) ||
          (product.brand && product.brand.toLowerCase() === selectedSubsection.toLowerCase());

        // Search query filter
        const query = searchQuery.trim().toLowerCase();
        const matchSearch =
          !query ||
          product.name.toLowerCase().includes(query) ||
          (product.subsection && product.subsection.toLowerCase().includes(query)) ||
          (product.brand && product.brand.toLowerCase().includes(query)) ||
          (product.sectionName && product.sectionName.toLowerCase().includes(query)) ||
          (product.category && product.category.toLowerCase().includes(query)) ||
          (product.description && product.description.toLowerCase().includes(query));

        // Stock filter
        const matchStock = !inStockOnly || product.inStock;

        return matchSection && matchSubsection && matchSearch && matchStock;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return 0; // default order
      });
  }, [products, selectedSectionId, activeSection, selectedSubsection, searchQuery, inStockOnly, sortBy]);

  const clearAllFilters = () => {
    setSelectedSectionId('ALL');
    setSelectedSubsection('ALL');
    setSearchQuery('');
    setInStockOnly(false);
    setSortBy('featured');
  };

  const hasActiveFilters =
    selectedSectionId !== 'ALL' ||
    selectedSubsection !== 'ALL' ||
    searchQuery !== '' ||
    inStockOnly;

  return (
    <section id="catalogue" className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-smoke-900/90 border border-slate-800 text-xs font-semibold mb-3">
          <div className="flex items-center gap-1.5 text-amber-400">
            <Flame className="w-3.5 h-3.5" />
            <span>Complete Smoke House Lineup</span>
          </div>
          <span className="text-slate-700">•</span>
          <button
            onClick={() => pullFromCloud()}
            className="flex items-center gap-1.5 text-[11px] font-bold text-sky-400 hover:text-sky-300 transition"
            title="Refresh catalogue from cloud database"
          >
            <RefreshCw className={`w-3 h-3 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            <span>{syncStatus === 'syncing' ? 'Syncing...' : (syncStatus === 'synced' ? 'Cloud synced' : 'Local catalogue')}</span>
          </button>
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Explore Our Store Catalogue
        </h2>
        <p className="text-slate-400 text-sm sm:text-base mt-2">
          Explore the sample products, filter by category or collection, and compare variants.
        </p>
      </div>

      {/* ================= LEVEL 1: SECTION TABS ================= */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4 scrollbar-none no-scrollbar">
        <button
          onClick={() => {
            setSelectedSectionId('ALL');
            setSelectedSubsection('ALL');
          }}
          className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all duration-200 flex items-center gap-2 border ${
            selectedSectionId === 'ALL'
              ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black border-amber-400 shadow-glow-gold scale-[1.02]'
              : 'bg-smoke-900/90 text-slate-300 hover:text-white hover:bg-smoke-800 border-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>All Sections</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30 font-bold">
            {products.length}
          </span>
        </button>

        {sections.map((sec) => {
          const isActive = selectedSectionId === sec.id;
          const sectionProductCount = products.filter(
            (p) => p.sectionId === sec.id || p.sectionName === sec.name || p.category === sec.name
          ).length;

          return (
            <button
              key={sec.id}
              onClick={() => {
                setSelectedSectionId(sec.id);
                setSelectedSubsection('ALL');
              }}
              className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all duration-200 flex items-center gap-2 border ${
                isActive
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black border-amber-400 shadow-glow-gold scale-[1.02]'
                  : 'bg-smoke-900/90 text-slate-300 hover:text-white hover:bg-smoke-800 border-slate-800'
              }`}
            >
              <span>{sec.name}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                isActive ? 'bg-black/30 text-black' : 'bg-smoke-950 text-slate-400'
              }`}>
                {sectionProductCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* ================= LEVEL 2: SUB-SECTION / LINEUPS SLIDER ================= */}
      {availableSubsections.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none no-scrollbar">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider shrink-0 pl-1">
            Lineups:
          </span>
          <button
            onClick={() => setSelectedSubsection('ALL')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition ${
              selectedSubsection === 'ALL'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                : 'bg-smoke-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            All
          </button>
          {availableSubsections.map((sub) => {
            const isSubActive = selectedSubsection.toLowerCase() === sub.toLowerCase();
            return (
              <button
                key={sub}
                onClick={() => setSelectedSubsection(sub)}
                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition ${
                  isSubActive
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                    : 'bg-smoke-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {sub}
              </button>
            );
          })}
        </div>
      )}

      {/* ================= CONTROLS BAR ================= */}
      <div className="glass-panel p-4 rounded-3xl border border-slate-800/80 mb-8 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          
          {/* Live Search Input */}
          <div className="lg:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products, collections or descriptions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-smoke-900 border border-slate-700 text-slate-200 placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="lg:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full py-2.5 px-3 rounded-2xl bg-smoke-900 border border-slate-700 text-slate-200 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Alphabetical (A-Z)</option>
            </select>
          </div>

          {/* Stock Filter Checkbox */}
          <div className="lg:col-span-3 flex items-center justify-between sm:justify-end gap-3">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-300 select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 focus:ring-amber-500 bg-smoke-900 border-slate-700 cursor-pointer"
              />
              <span>In Stock Only</span>
            </label>
          </div>

        </div>

        {/* Active Filter Chips & Counter */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">
              Showing {filteredProducts.length} items
            </span>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 font-medium underline underline-offset-2 ml-2"
              >
                <X className="w-3.5 h-3.5" />
                Reset Filters
              </button>
            )}
          </div>
          <div className="text-[11px] text-slate-500">
            Select a variant and add it to your demo cart.
          </div>
        </div>
      </div>

      {/* ================= PRODUCTS GRID ================= */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        /* ================= CLEAN EMPTY STATE ================= */
        <div className="text-center py-16 px-6 rounded-3xl bg-smoke-900/50 border border-slate-800 max-w-xl mx-auto shadow-2xl relative overflow-hidden">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-amber-500/20 to-amber-600/5 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto mb-4 shadow-glow-gold">
            <Package className="w-8 h-8" />
          </div>
          
          <h3 className="text-xl font-black text-white mb-2">
            {products.length === 0 ? "Your Storefront is Ready for Real Products" : "No items match your filter"}
          </h3>
          
          <p className="text-slate-400 text-xs sm:text-sm mb-6 leading-relaxed max-w-md mx-auto">
            {products.length === 0 
              ? "All dummy items have been cleared. Open the Admin Manager to add your real sections, lineups, prices, and product packaging photos!"
              : "Try switching sections or resetting your search to see more products."}
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <button
              onClick={() => pullFromCloud()}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-black font-extrabold text-xs uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
              <span>Sync from Cloud Database</span>
            </button>

            <button
              onClick={() => setIsAdminOpen(true)}
              className="px-6 py-3 rounded-xl bg-smoke-800 hover:bg-smoke-700 text-slate-200 font-extrabold text-xs uppercase tracking-wider transition border border-slate-700 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Admin Manager</span>
            </button>

            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="px-5 py-3 rounded-xl bg-smoke-850 hover:bg-smoke-800 text-slate-200 text-xs font-semibold border border-slate-700 transition"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      )}

    </section>
  );
};
