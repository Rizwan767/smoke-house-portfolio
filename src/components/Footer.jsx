export function Footer() {
  return <footer className="border-t border-slate-800 py-10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-4 flex-wrap justify-between items-center">
      <div><h2 className="font-black text-white">Smoke House</h2><p className="text-sm text-slate-400">A storefront and inventory management case study by Rizwan Memon.</p></div>
      <div className="flex items-center gap-4 text-sm text-slate-300"><a href="#catalogue">Catalogue</a><a href="#admin">Owner dashboard</a></div>
    </div>
  </footer>;
}
