import { ArrowRight, Layers, Package, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export function Hero() {
  const { sections, products } = useShop();
  return (
    <section className="relative overflow-hidden py-12 lg:py-20">
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-amber-400 font-semibold text-sm">Smoke House · Portfolio project</p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight text-white">A modern storefront.<br/><span className="text-amber-400">Built for real inventory.</span></h1>
          <p className="text-slate-300 text-lg max-w-xl">Browse a sample catalogue, compare product variants, and try the cart. This public edition is independent of the production store.</p>
          <a href="#catalogue" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold"><ShoppingBag size={18}/> Browse catalogue <ArrowRight size={16}/></a>
          <div className="flex flex-wrap gap-5 text-sm text-slate-300 py-4">
            <span className="flex gap-2 items-center"><Layers size={18} className="text-amber-400"/> Dynamic categories</span>
            <span className="flex gap-2 items-center"><ShieldCheck size={18} className="text-amber-400"/> Owner-only cloud writes</span>
          </div>
        </div>
        <div id="brands" className="lg:col-span-5 rounded-3xl glass-card p-6 text-left">
          <div className="flex items-center justify-between mb-5">
            <div><p className="text-xs text-slate-400 uppercase">Sample inventory</p><h2 className="font-black text-3xl">{products.length} products</h2></div>
            <div className="bg-amber-500/15 text-amber-400 p-4 rounded-2xl"><Package size={32}/></div>
          </div>
          <div className="space-y-3">{sections.map(section => (
            <div key={section.id} className="rounded-xl bg-smoke-950 border border-slate-800 p-4">
              <div className="flex justify-between text-sm font-bold"><span>{section.name}</span><span className="text-amber-400">{products.filter(p=>p.sectionId===section.id).length}</span></div>
              <p className="text-xs text-slate-400 mt-1">{section.description}</p>
            </div>
          ))}</div>
        </div>
      </div>
    </section>
  );
}
