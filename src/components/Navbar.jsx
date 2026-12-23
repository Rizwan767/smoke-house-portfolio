import { Flame, ShoppingBag, Lock } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export function Navbar() {
  const { cartCount, setIsCartOpen, setIsAdminOpen } = useShop();
  return <header className="sticky top-0 z-40 glass-panel border-b border-white/10">
    <div className="bg-amber-500/10 text-center text-xs text-amber-300 p-2">Portfolio demo · Sample data only · No real transactions</div>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex justify-between items-center gap-3">
      <a href="#" className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-amber-500 flex items-center justify-center text-black"><Flame size={25}/></div>
        <div className="font-black text-lg sm:text-xl text-white">SMOKE HOUSE<span className="block text-[10px] uppercase tracking-widest text-amber-400">Storefront portfolio</span></div>
      </a>
      <nav className="hidden sm:flex items-center gap-5 text-sm text-slate-300"><a href="#catalogue">Catalogue</a><a href="#brands">Categories</a></nav>
      <div className="flex gap-2">
        <button onClick={()=>setIsAdminOpen(true)} aria-label="Open admin dashboard" className="p-3 rounded-xl border border-slate-700 text-slate-300 hover:text-white"><Lock size={19}/></button>
        <button onClick={()=>setIsCartOpen(true)} aria-label="View shopping cart" className="relative p-3 rounded-xl bg-amber-500 text-black"><ShoppingBag size={20}/>{cartCount>0 && <span className="absolute -right-1 -top-1 bg-white text-black text-xs rounded-full px-1.5 font-bold">{cartCount}</span>}</button>
      </div>
    </div>
  </header>;
}
