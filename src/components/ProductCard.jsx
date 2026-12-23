import React, { useState } from 'react';
import { 
  ShoppingBag, 
  MessageCircle, 
  Check, 
  Sparkles, 
  AlertCircle,
  Tag
} from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const ProductCard = ({ product }) => {
  const { addToCart, settings } = useShop();
  
  // Track selected size/variant
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [addedEffect, setAddedEffect] = useState(false);
  const [failedImage, setFailedImage] = useState(null);
  const showImage = product.image && product.image !== failedImage;

  // Derive current size and price dynamically
  const currentSizeObj = (product.sizes && product.sizes.length > selectedSizeIndex)
    ? product.sizes[selectedSizeIndex]
    : (product.sizes && product.sizes.length > 0 ? product.sizes[0] : null);

  const currentPrice = currentSizeObj ? currentSizeObj.price : product.price;
  const currentSizeName = currentSizeObj ? currentSizeObj.size : (product.size || '');

  const handleAddToCart = () => {
    if (!product.inStock) return;
    addToCart(product, currentSizeObj, 1);
    setAddedEffect(true);
    setTimeout(() => setAddedEffect(false), 1500);
  };



  const displayLineup = product.subsection || product.brand;
  const displaySection = product.sectionName || product.category;

  return (
    <div className={`group relative rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-300 border ${
      product.inStock 
        ? 'bg-smoke-900/70 border-slate-800 hover:border-amber-500/40 hover:shadow-2xl hover:shadow-amber-500/10 hover:-translate-y-1' 
        : 'bg-smoke-950/60 border-slate-900 opacity-75'
    }`}>
      
      {/* Glow on hover */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/15 transition-all duration-500 pointer-events-none" />

      {/* Top Image Container */}
      <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-smoke-950 flex items-center justify-center p-3">
        {showImage ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain object-center group-hover:scale-108 transition-transform duration-500 ease-out"
            loading="lazy"
            onError={() => setFailedImage(product.image)}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-600 gap-2 p-6">
            <div className="w-12 h-12 rounded-2xl bg-smoke-900 border border-slate-800 flex items-center justify-center text-amber-500/40">
              <Sparkles className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold text-slate-500">Demo product image</span>
          </div>
        )}

        {/* Gradient Shadow at Bottom of Image */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-smoke-900 via-smoke-900/40 to-transparent pointer-events-none" />
        {showImage && product.image === product.referenceImage && (
          <span className="absolute bottom-2 right-3 rounded bg-smoke-950/90 px-2 py-1 text-xs text-slate-300">
            Reference photo
          </span>
        )}

        {/* Top Floating Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {displayLineup && (
            <span className="px-2.5 py-0.5 rounded-full bg-smoke-950/90 text-amber-400 border border-amber-500/30 text-[10px] font-black uppercase tracking-wider backdrop-blur-md shadow">
              {displayLineup}
            </span>
          )}
          {product.badge && (
            <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-black text-[10px] font-black uppercase tracking-wider shadow-lg">
              {product.badge}
            </span>
          )}
        </div>

        {/* Stock Status Badge */}
        <div className="absolute top-3 right-3 z-10">
          {product.inStock ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/90 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              In Stock
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-950/90 text-red-400 border border-red-500/30 text-[10px] font-bold backdrop-blur-md">
              <AlertCircle className="w-3 h-3" />
              Sold Out
            </span>
          )}
        </div>

        {/* Section tag at bottom left */}
        {displaySection && (
          <div className="absolute bottom-2.5 left-3 z-10">
            <span className="text-[10px] text-slate-400 font-semibold px-2 py-0.5 rounded-md bg-smoke-950/80 backdrop-blur-sm border border-slate-800">
              {displaySection}
            </span>
          </div>
        )}
      </div>

      {/* Card Content & Pricing */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3.5 text-left">
        <div>
          <h4 className="text-base sm:text-lg font-black text-white leading-snug line-clamp-1 group-hover:text-amber-400 transition-colors duration-200">
            {product.name}
          </h4>
          {product.description && (
            <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          )}
        </div>

        {/* Size / Weight Variant Chips */}
        {product.sizes && product.sizes.length > 1 && (
          <div className="space-y-1.5 pt-1 border-t border-slate-800/60">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
              Size / Variant:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {product.sizes.map((s, idx) => {
                const isSelected = selectedSizeIndex === idx;
                return (
                  <button
                    key={s.size + idx}
                    type="button"
                    onClick={() => setSelectedSizeIndex(idx)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-amber-500 text-black shadow-glow-gold scale-102'
                        : 'bg-smoke-800/80 text-slate-300 hover:text-white hover:bg-smoke-750 border border-slate-700/60'
                    }`}
                  >
                    <span>{s.size}</span>
                    <span className="ml-1 opacity-75 font-normal text-[11px]">
                      ({settings.currencySymbol}{s.price})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Price & Action Buttons */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
              Price {currentSizeName ? `(${currentSizeName})` : ''}
            </div>
            <div className="text-xl sm:text-2xl font-black text-amber-400 leading-none mt-0.5">
              <span className="text-sm font-bold mr-0.5">{settings.currencySymbol}</span>
              {currentPrice}
            </div>
          </div>

          <div className="flex items-center gap-1.5">


            {/* Add to Cart Button */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className={`py-2 px-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 flex items-center gap-1.5 ${
                !product.inStock
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : addedEffect
                  ? 'bg-emerald-500 text-black shadow-glow-emerald scale-102'
                  : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-glow-gold hover:scale-102 active:scale-98'
              }`}
            >
              {addedEffect ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Add</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
