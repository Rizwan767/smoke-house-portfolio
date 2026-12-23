import React from 'react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowRight, 
  MessageCircle, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const CartDrawer = ({ onOpenCheckout }) => {
  const { 
    cart, 
    isCartOpen, 
    setIsCartOpen, 
    updateCartQuantity, 
    removeFromCart, 
    clearCart,
    cartTotal, 
    cartCount,
    settings 
  } = useShop();

  if (!isCartOpen) return null;



  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-smoke-900 border-l border-slate-800 shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-smoke-950">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Your Cart</h3>
                <span className="text-xs text-slate-400">{cartCount} items selected</span>
              </div>
            </div>

            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-smoke-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-smoke-800 flex items-center justify-center text-slate-600 border border-slate-700">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Your cart is empty</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs">
                    Browse the sample catalogue and select an item to try the cart.
                  </p>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-glow-gold transition"
                >
                  Explore Flavours
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div 
                  key={item.cartItemId}
                  className="p-3 rounded-xl bg-smoke-850 border border-slate-800 flex gap-3 items-center"
                >
                  {item.image ? <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover bg-smoke-900 shrink-0 border border-slate-700/60" /> : <div className="w-16 h-16 rounded-lg bg-smoke-900 shrink-0 border border-slate-700/60 flex items-center justify-center text-amber-400/50"><ShoppingBag size={20}/></div>}

                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                      {item.subsection || item.sectionName}
                    </div>
                    <h5 className="text-xs sm:text-sm font-bold text-white truncate">
                      {item.name}
                    </h5>
                    <div className="text-xs text-slate-400">
                      {item.size} &bull; <span className="text-slate-200 font-semibold">{settings.currencySymbol}{item.price}</span>
                    </div>

                    {/* Quantity Selector */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center border border-slate-700 rounded-lg bg-smoke-900 overflow-hidden">
                        <button
                          onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                          className="p-1 px-2 text-slate-400 hover:text-white hover:bg-smoke-800 transition"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-bold text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                          className="p-1 px-2 text-slate-400 hover:text-white hover:bg-smoke-800 transition"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.cartItemId)}
                        className="p-1 text-slate-500 hover:text-red-400 transition ml-auto"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-sm font-extrabold text-amber-400">
                      {settings.currencySymbol}{(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer / Summary */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-slate-800 bg-smoke-950 space-y-4">
              
              {/* Delivery notice */}
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{settings.deliveryNotes}</span>
              </div>

              {/* Price Calculation */}
              <div className="space-y-1.5 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-white font-semibold">{settings.currencySymbol}{cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Local Delivery / Pickup</span>
                  <span className="text-emerald-400 font-semibold">Calculated on Order</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-slate-800">
                  <span>Estimated Total</span>
                  <span className="text-amber-400 text-base font-black">
                    {settings.currencySymbol}{cartTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                {/* Regular Checkout Button */}
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    onOpenCheckout();
                  }}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs uppercase tracking-wider shadow-glow-gold transition flex items-center justify-center gap-2"
                >
                  <span>Preview Demo Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>



                {/* Clear Cart Button */}
                <button
                  onClick={clearCart}
                  className="w-full py-1.5 text-slate-500 hover:text-slate-300 text-xs font-medium transition"
                >
                  Clear Cart
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                <span>Portfolio demonstration only &bull; No real purchases</span>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
