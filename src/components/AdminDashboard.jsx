import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  X, 
  Lock, 
  Unlock, 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  Check, 
  AlertCircle, 
  Download, 
  Upload, 
  RotateCcw, 
  ShoppingBag, 
  Package, 
  Tag, 
  Settings, 
  Search, 
  DollarSign, 
  ExternalLink, 
  Copy, 
  Star, 
  Zap, 
  Camera, 
  Eye, 
  EyeOff, 
  Sparkles, 
  Layers, 
  FolderPlus, 
  ListPlus,
  Cloud,
  Database,
  RefreshCw,
  CheckCircle2,
  MapPin,
  Phone,
  Clock,
  ArrowRight
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { IMAGE_PRESETS, PRODUCT_BADGES } from '../data/products';
import { processImageFile } from '../utils/imageUtils';
import { publicSettings } from '../services/publicSettings';

export const AdminDashboard = () => {
  const { 
    isAdminOpen, 
    setIsAdminOpen, 
    adminAuthenticated, 
    loginAdmin,
    logoutAdmin,
    // Sections
    sections,
    addSection,
    updateSection,
    deleteSection,
    addSubsection,
    removeSubsection,
    // Products
    products, 
    addProduct, 
    updateProduct, 
    updatePrice, 
    toggleStock, 
    deleteProduct, 
    duplicateProduct,
    clearAllProducts,
    resetAllToDefaults,
    // Settings
    settings, 
    setSettings,
    // Cloud Sync
    syncStatus,
    lastSyncedAt,
    syncError,
    pushToCloud,
    pullFromCloud,
    // Orders
    orders, 
    updateOrderStatus, 
    deleteOrder 
  } = useShop();

  // Authentication State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Active Tab: 'products', 'sections', 'database', 'orders', 'settings'
  const [activeTab, setActiveTab] = useState('products');

  // Filter States for Products Tab
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedSectionFilter, setSelectedSectionFilter] = useState('ALL');

  // Inline Price Editing
  const [activeEditPrice, setActiveEditPrice] = useState(null); // { id, sizeName }
  const [inlinePriceInput, setInlinePriceInput] = useState('');

  // Toast State
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // ================= ADD / EDIT PRODUCT MODAL STATE =================
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [imageUploadTab, setImageUploadTab] = useState('upload'); // 'upload', 'presets', 'url'
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const [productForm, setProductForm] = useState({
    name: '',
    sectionId: '',
    sectionName: '',
    subsection: '',
    customSubsection: '',
    price: 130,
    size: '50g',
    sizes: [{ size: '50g', price: 130 }],
    description: '',
    badge: 'Bestseller',
    image: '',
    inStock: true
  });

  // ================= SECTION MODAL STATE =================
  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [sectionForm, setSectionForm] = useState({
    name: '',
    icon: 'Flame',
    description: '',
    subsectionsText: ''
  });

  // Quick subsection input state per section card
  const [newSubInput, setNewSubInput] = useState({});

  // ================= SETTINGS FORM STATE =================
  const [settingsForm, setSettingsForm] = useState({ ...settings });
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    setSettingsForm({ ...settings });
  }, [settings]);

  // Sync sectionId & sectionName when opening product modal
  const openAddProductModal = (presetSectionId = null) => {
    const defaultSec = sections.find((s) => s.id === presetSectionId) || sections[0] || null;
    const defaultSub = defaultSec && defaultSec.subsections ? defaultSec.subsections[0] || '' : '';

    setEditingProduct(null);
    setProductForm({
      name: '',
      sectionId: defaultSec ? defaultSec.id : '',
      sectionName: defaultSec ? defaultSec.name : '',
      subsection: defaultSub,
      customSubsection: '',
      price: 130,
      size: '50g',
      sizes: [{ size: '50g', price: 130 }],
      description: '',
      badge: 'Bestseller',
      image: IMAGE_PRESETS[0]?.url || '',
      inStock: true
    });
    setImageUploadTab('upload');
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name || '',
      sectionId: prod.sectionId || '',
      sectionName: prod.sectionName || prod.category || '',
      subsection: prod.subsection || prod.brand || '',
      customSubsection: '',
      price: prod.price || 0,
      size: prod.size || 'Standard',
      sizes: prod.sizes && prod.sizes.length > 0 ? [...prod.sizes] : [{ size: prod.size || 'Standard', price: prod.price || 0 }],
      description: prod.description || '',
      badge: prod.badge || '',
      image: prod.image || '',
      inStock: prod.inStock !== false
    });
    setImageUploadTab('upload');
    setIsProductModalOpen(true);
  };

  // Section Modal opener
  const openAddSectionModal = () => {
    setEditingSection(null);
    setSectionForm({
      name: '',
      icon: 'Flame',
      description: '',
      subsectionsText: 'Studio, Everyday, Essentials'
    });
    setIsSectionModalOpen(true);
  };

  const openEditSectionModal = (sec) => {
    setEditingSection(sec);
    setSectionForm({
      name: sec.name || '',
      icon: sec.icon || 'Flame',
      description: sec.description || '',
      subsectionsText: (sec.subsections || []).join(', ')
    });
    setIsSectionModalOpen(true);
  };

  if (!isAdminOpen) return null;

  // Owner identity and permissions are checked by Supabase, not by a browser PIN.
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    const result = await loginAdmin(email.trim(), password);
    setPassword('');
    if (result.success) showToast('Store Manager Unlocked');
    else setLoginError(result.error);
    setLoggingIn(false);
  };

  // --- IMAGE UPLOAD HANDLER ---
  const handleProcessUploadedFile = async (file) => {
    if (!file) return;
    setIsUploadingImage(true);
    try {
      const optimizedDataUrl = await processImageFile(file);
      setProductForm((prev) => ({ ...prev, image: optimizedDataUrl }));
      showToast(`Photo loaded successfully! (${file.name || 'Image'})`);
    } catch (err) {
      alert("Could not process this image format. Please try another photo.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleProcessUploadedFile(file);
  };

  const handleDropFile = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleProcessUploadedFile(file);
  };

  // Paste image directly from clipboard
  const handlePasteImage = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          handleProcessUploadedFile(file);
          break;
        }
      }
    }
  };

  // Multi-variant size handlers
  const handleAddVariant = () => {
    setProductForm((prev) => ({
      ...prev,
      sizes: [...prev.sizes, { size: '250g', price: 580 }]
    }));
  };

  const handleRemoveVariant = (index) => {
    if (productForm.sizes.length <= 1) return;
    setProductForm((prev) => ({
      ...prev,
      sizes: prev.sizes.filter((_, i) => i !== index)
    }));
  };

  const handleVariantChange = (index, field, value) => {
    setProductForm((prev) => {
      const updated = [...prev.sizes];
      updated[index] = {
        ...updated[index],
        [field]: field === 'price' ? Number(value) : value
      };
      return {
        ...prev,
        sizes: updated,
        price: updated[0]?.price ?? prev.price,
        size: updated[0]?.size ?? prev.size
      };
    });
  };

  // Save product
  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      alert("Please enter a product name.");
      return;
    }

    const secObj = sections.find((s) => s.id === productForm.sectionId) || sections[0];
    const finalSectionId = secObj ? secObj.id : 'sec-general';
    const finalSectionName = secObj ? secObj.name : 'General';
    const finalSubsection = productForm.customSubsection.trim() || productForm.subsection || 'Standard';

    const basePrice = productForm.sizes[0]?.price ?? Number(productForm.price);
    const baseSize = productForm.sizes[0]?.size ?? productForm.size;

    const payload = {
      ...productForm,
      sectionId: finalSectionId,
      sectionName: finalSectionName,
      subsection: finalSubsection,
      price: basePrice,
      size: baseSize,
      sizes: productForm.sizes
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
      showToast(`Updated "${payload.name}"!`);
    } else {
      addProduct(payload);
      showToast(`Added "${payload.name}"!`);
    }

    setIsProductModalOpen(false);
  };

  // Save section
  const handleSaveSection = (e) => {
    e.preventDefault();
    if (!sectionForm.name.trim()) return;

    const rawSubs = sectionForm.subsectionsText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingSection) {
      updateSection(editingSection.id, {
        name: sectionForm.name.trim(),
        icon: sectionForm.icon,
        description: sectionForm.description,
        subsections: rawSubs
      });
      showToast(`Updated section "${sectionForm.name}"!`);
    } else {
      addSection({
        name: sectionForm.name.trim(),
        icon: sectionForm.icon,
        description: sectionForm.description,
        subsections: rawSubs
      });
      showToast(`Created new section "${sectionForm.name}"!`);
    }

    setIsSectionModalOpen(false);
  };

  // In-line price save
  const handleSaveInlinePrice = (productId, sizeName) => {
    const num = Number(inlinePriceInput);
    if (!isNaN(num) && num >= 0) {
      updatePrice(productId, num, sizeName);
      showToast(`Price updated to ${settings.currencySymbol}${num}`);
    }
    setActiveEditPrice(null);
  };

  // Save only public shop settings, through the authenticated database session.
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const updated = publicSettings({...settingsForm, cleanWhatsApp: (settingsForm.whatsapp || '').replace(/[^0-9]/g, '')});
    const result = await pushToCloud(null, updated);
    if (result.success) {
      setSettings(updated);
      setSettingsSaved(true);
      showToast('Store settings saved!');
      setTimeout(() => setSettingsSaved(false), 2500);
    } else showToast(result.error || 'Settings could not be saved.');
  };

  // Export JSON Backup
  const handleExportJSON = () => {
    const exportData = {
      sections,
      products,
      settings,
      exportedAt: new Date().toISOString(),
      version: "v4"
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const dl = document.createElement('a');
    dl.setAttribute("href", dataStr);
    dl.setAttribute("download", `smoke-house-backup-${Date.now()}.json`);
    document.body.appendChild(dl);
    dl.click();
    dl.remove();
    showToast("Backup file downloaded!");
  };

  // Import JSON Backup
  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (Array.isArray(parsed.sections)) addSection && (parsed.sections.forEach(s => !sections.some(x => x.id === s.id) && addSection(s)));
        if (Array.isArray(parsed.products)) parsed.products.forEach(p => addProduct(p));
        if (parsed.settings) setSettings((prev) => ({ ...prev, ...parsed.settings }));
        showToast("Backup successfully restored!");
      } catch (err) {
        alert("Invalid JSON backup file.");
      }
    };
    reader.readAsText(file);
  };

  // Filter products for the table
  const displayedProducts = products.filter((p) => {
    const matchSec = selectedSectionFilter === 'ALL' || p.sectionId === selectedSectionFilter || p.sectionName === selectedSectionFilter;
    const query = searchFilter.trim().toLowerCase();
    const matchSearch = !query || p.name.toLowerCase().includes(query) || (p.subsection && p.subsection.toLowerCase().includes(query));
    return matchSec && matchSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[70] px-4 py-2.5 rounded-2xl bg-amber-500 text-black font-extrabold text-xs shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Admin Card */}
      <div className="relative w-full max-w-6xl my-6 bg-smoke-900 border border-amber-500/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* ================= HEADER ================= */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-smoke-950 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-black shadow-glow-gold">
              <Sparkles className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-white">
                  Smoke House Admin Center
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold">
                  v4 Sections
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Manage sections, lineups, products, prices, and live cloud sync
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Cloud Status Pill */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-smoke-900 border border-slate-800 text-[11px]">
              <span className={`w-2 h-2 rounded-full ${
                syncStatus === 'synced' ? 'bg-emerald-400' : syncStatus === 'syncing' ? 'bg-amber-400 animate-ping' : syncStatus === 'error' ? 'bg-red-400' : 'bg-slate-500'
              }`} />
              <span className="text-slate-300 font-semibold">
                {syncStatus === 'synced' ? 'Cloud Synced' : syncStatus === 'syncing' ? 'Syncing...' : syncStatus === 'error' ? 'Sync Error' : 'Local Mode'}
              </span>
            </div>

            {adminAuthenticated && (
              <button
                onClick={() => { logoutAdmin(); setIsProductModalOpen(false); setIsSectionModalOpen(false); }}
                className="px-3 py-1.5 rounded-xl bg-smoke-800 hover:bg-smoke-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition flex items-center gap-1.5"
                title="Lock Admin"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Lock</span>
              </button>
            )}

            <button
              onClick={() => setIsAdminOpen(false)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-smoke-800 transition"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ================= CONTENT BODY ================= */}
        {!adminAuthenticated ? (
          /* ================= OWNER SIGN-IN SCREEN ================= */
          <div className="p-8 sm:p-12 text-center max-w-md mx-auto my-auto space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto shadow-glow-gold">
              <Lock className="w-8 h-8" />
            </div>

            <div>
              <h4 className="text-xl font-black text-white">Owner Sign-in</h4>
              <p className="text-xs text-slate-400 mt-1">
                Sign in with your authorized owner account to manage the catalogue.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <label className="block text-xs font-semibold text-slate-300">Email address
                <input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 w-full py-3 px-4 rounded-2xl bg-smoke-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500" />
              </label>
              <label className="block text-xs font-semibold text-slate-300">Password
                <input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 w-full py-3 px-4 rounded-2xl bg-smoke-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500" />
              </label>
              {loginError && <p role="alert" className="text-xs text-red-400">{loginError}</p>}
              <button type="submit" disabled={loggingIn} className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-black font-extrabold text-xs uppercase tracking-wider disabled:opacity-50">{loggingIn ? 'Signing in…' : 'Sign in'}</button>
            </form>
          </div>
        ) : (
          /* ================= AUTHENTICATED TABS ================= */
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* Tab Navigation Bar */}
            <div className="px-4 sm:px-6 pt-3 bg-smoke-950/80 border-b border-slate-800 flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveTab('products')}
                className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-extrabold transition flex items-center gap-2 border-b-2 whitespace-nowrap ${
                  activeTab === 'products'
                    ? 'border-amber-500 text-amber-400 bg-smoke-900'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Products &amp; Prices</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300">
                  {products.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('sections')}
                className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-extrabold transition flex items-center gap-2 border-b-2 whitespace-nowrap ${
                  activeTab === 'sections'
                    ? 'border-amber-500 text-amber-400 bg-smoke-900'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Sections &amp; Lineups</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300">
                  {sections.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('database')}
                className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-extrabold transition flex items-center gap-2 border-b-2 whitespace-nowrap ${
                  activeTab === 'database'
                    ? 'border-amber-500 text-amber-400 bg-smoke-900'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Cloud className="w-4 h-4 text-sky-400" />
                <span>Cloud Database &amp; Sync</span>
              </button>

              <button
                onClick={() => setActiveTab('orders')}
                className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-extrabold transition flex items-center gap-2 border-b-2 whitespace-nowrap ${
                  activeTab === 'orders'
                    ? 'border-amber-500 text-amber-400 bg-smoke-900'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Orders</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300">
                  {orders.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('settings')}
                className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-extrabold transition flex items-center gap-2 border-b-2 whitespace-nowrap ${
                  activeTab === 'settings'
                    ? 'border-amber-500 text-amber-400 bg-smoke-900'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Store &amp; Maps</span>
              </button>
            </div>

            {/* TAB CONTENT PANELS */}
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
              
              {/* ================= TAB 1: PRODUCTS ================= */}
              {activeTab === 'products' && (
                <div className="space-y-4">
                  
                  {/* Top Action Bar */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="flex flex-1 items-center gap-2">
                      {/* Search */}
                      <div className="relative flex-1 max-w-sm">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Search products, lineups..."
                          value={searchFilter}
                          onChange={(e) => setSearchFilter(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      {/* Section Filter */}
                      <select
                        value={selectedSectionFilter}
                        onChange={(e) => setSelectedSectionFilter(e.target.value)}
                        className="py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        <option value="ALL">All Sections</option>
                        {sections.map((s) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openAddProductModal()}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider transition shadow-glow-gold flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4 stroke-[3]" />
                        <span>Add New Product</span>
                      </button>

                      {products.length > 0 && (
                        <button
                          onClick={() => {
                            if (window.confirm("Are you sure you want to delete all products?")) {
                              clearAllProducts();
                              showToast("All products cleared.");
                            }
                          }}
                          className="px-3 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-500/30 text-xs font-semibold transition"
                          title="Clear all products"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Products Table */}
                  <div className="rounded-2xl border border-slate-800 overflow-hidden bg-smoke-950">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-300">
                        <thead className="bg-smoke-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                          <tr>
                            <th className="py-3 px-4">Product</th>
                            <th className="py-3 px-4">Section &amp; Lineup</th>
                            <th className="py-3 px-4">Prices (Click to edit)</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                          {displayedProducts.length > 0 ? (
                            displayedProducts.map((p) => (
                              <tr key={p.id} className="hover:bg-smoke-900/50 transition">
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-3">
                                    {p.image ? <img src={p.image} alt={p.name} className="w-10 h-10 rounded-xl object-contain bg-smoke-900 border border-slate-800 p-1 shrink-0" /> : <div className="w-10 h-10 rounded-xl bg-smoke-900 border border-slate-800 shrink-0 flex items-center justify-center text-amber-400/50"><Package size={18}/></div>}
                                    <div>
                                      <div className="font-extrabold text-white text-xs">
                                        {p.name}
                                      </div>
                                      {p.badge && (
                                        <span className="inline-block px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-400 text-[10px] font-bold mt-0.5">
                                          {p.badge}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </td>

                                <td className="py-3 px-4">
                                  <div className="font-semibold text-slate-300">{p.sectionName || p.category || 'General'}</div>
                                  <div className="text-[11px] text-amber-400/90 font-bold">{p.subsection || p.brand || '-'}</div>
                                </td>

                                <td className="py-3 px-4">
                                  <div className="flex flex-wrap gap-1.5 items-center">
                                    {p.sizes && p.sizes.length > 0 ? (
                                      p.sizes.map((s) => (
                                        <button
                                          key={s.size}
                                          type="button"
                                          onClick={() => {
                                            setActiveEditPrice({ id: p.id, sizeName: s.size });
                                            setInlinePriceInput(s.price);
                                          }}
                                          className="px-2 py-1 rounded-lg bg-smoke-900 hover:bg-smoke-800 border border-slate-700 text-[11px] font-bold text-amber-400 flex items-center gap-1 transition"
                                          title="Click to edit price"
                                        >
                                          <span className="text-slate-400">{s.size}:</span>
                                          <span>{settings.currencySymbol}{s.price}</span>
                                          <Edit3 className="w-2.5 h-2.5 text-slate-500 ml-0.5" />
                                        </button>
                                      ))
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveEditPrice({ id: p.id, sizeName: null });
                                          setInlinePriceInput(p.price);
                                        }}
                                        className="px-2 py-1 rounded-lg bg-smoke-900 hover:bg-smoke-800 border border-slate-700 text-[11px] font-bold text-amber-400 flex items-center gap-1 transition"
                                      >
                                        <span>{settings.currencySymbol}{p.price}</span>
                                        <Edit3 className="w-2.5 h-2.5 text-slate-500 ml-0.5" />
                                      </button>
                                    )}

                                    {/* Inline Price Input Popover */}
                                    {activeEditPrice && activeEditPrice.id === p.id && (
                                      <div className="flex items-center gap-1 bg-smoke-900 p-1 rounded-lg border border-amber-500 shadow-xl">
                                        <input
                                          type="number"
                                          value={inlinePriceInput}
                                          onChange={(e) => setInlinePriceInput(e.target.value)}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleSaveInlinePrice(p.id, activeEditPrice.sizeName);
                                            if (e.key === 'Escape') setActiveEditPrice(null);
                                          }}
                                          autoFocus
                                          className="w-16 py-0.5 px-1.5 rounded bg-black text-amber-400 text-xs font-bold border border-slate-700 focus:outline-none"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleSaveInlinePrice(p.id, activeEditPrice.sizeName)}
                                          className="p-1 bg-amber-500 text-black rounded hover:bg-amber-400"
                                        >
                                          <Check className="w-3 h-3" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setActiveEditPrice(null)}
                                          className="p-1 text-slate-400 hover:text-white"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </td>

                                <td className="py-3 px-4">
                                  <button
                                    onClick={() => toggleStock(p.id)}
                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition ${
                                      p.inStock
                                        ? 'bg-emerald-950/70 text-emerald-400 border-emerald-500/30'
                                        : 'bg-red-950/70 text-red-400 border-red-500/30'
                                    }`}
                                  >
                                    {p.inStock ? 'In Stock' : 'Sold Out'}
                                  </button>
                                </td>

                                <td className="py-3 px-4 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      onClick={() => duplicateProduct(p.id)}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-smoke-800 transition"
                                      title="Duplicate"
                                    >
                                      <Copy className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => openEditProductModal(p)}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-smoke-800 transition"
                                      title="Edit Product"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        if (window.confirm(`Delete "${p.name}"?`)) {
                                          deleteProduct(p.id);
                                          showToast(`Deleted "${p.name}"`);
                                        }
                                      }}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-smoke-800 transition"
                                      title="Delete"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={5} className="py-12 text-center text-slate-500">
                                <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                <div>No products added yet. Click <strong>"+ Add New Product"</strong> to enter your real items!</div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )}

              {/* ================= TAB 2: SECTIONS & LINEUPS ================= */}
              {activeTab === 'sections' && (
                <div className="space-y-6">
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-base font-black text-white">Sections &amp; Sub-sections (Lineups)</h4>
                      <p className="text-xs text-slate-400">
                        Create product categories (e.g., Home Goods, Desk Accessories) and their brand lineups.
                      </p>
                    </div>

                    <button
                      onClick={openAddSectionModal}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider transition shadow-glow-gold flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4 stroke-[3]" />
                      <span>Add Section</span>
                    </button>
                  </div>

                  {/* Sections Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {sections.map((sec) => {
                      const count = products.filter((p) => p.sectionId === sec.id).length;
                      return (
                        <div key={sec.id} className="p-4 rounded-3xl bg-smoke-950 border border-slate-800 space-y-3.5 flex flex-col justify-between">
                          <div>
                            {/* Card Header */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
                                  <Layers className="w-4 h-4" />
                                </div>
                                <div>
                                  <h5 className="font-extrabold text-white text-sm">{sec.name}</h5>
                                  <span className="text-[11px] text-slate-400">{count} products</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => openEditSectionModal(sec)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-smoke-800 transition"
                                  title="Edit Section"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (window.confirm(`Delete section "${sec.name}" and its products?`)) {
                                      deleteSection(sec.id);
                                      showToast(`Deleted section "${sec.name}"`);
                                    }
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-smoke-800 transition"
                                  title="Delete Section"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {sec.description && (
                              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                {sec.description}
                              </p>
                            )}

                            {/* Subsections / Lineups Chips */}
                            <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                                Lineups / Sub-sections:
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {(sec.subsections || []).map((sub) => (
                                  <span
                                    key={sub}
                                    className="px-2 py-0.5 rounded-lg bg-smoke-900 border border-slate-700 text-[11px] text-amber-300 font-semibold flex items-center gap-1 group"
                                  >
                                    <span>{sub}</span>
                                    <button
                                      type="button"
                                      onClick={() => removeSubsection(sec.id, sub)}
                                      className="text-slate-500 hover:text-red-400 transition"
                                      title="Remove Lineup"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Quick Add Sub-section Inline Input */}
                          <div className="pt-2">
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const val = (newSubInput[sec.id] || '').trim();
                                if (val) {
                                  addSubsection(sec.id, val);
                                  setNewSubInput((prev) => ({ ...prev, [sec.id]: '' }));
                                  showToast(`Added lineup "${val}" to ${sec.name}`);
                                }
                              }}
                              className="flex gap-1.5"
                            >
                              <input
                                type="text"
                                placeholder="+ Add lineup (e.g. Studio, Everyday)"
                                value={newSubInput[sec.id] || ''}
                                onChange={(e) => setNewSubInput((prev) => ({ ...prev, [sec.id]: e.target.value }))}
                                className="flex-1 py-1.5 px-2.5 rounded-xl bg-smoke-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                              />
                              <button
                                type="submit"
                                className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 text-xs font-bold transition"
                              >
                                Add
                              </button>
                            </form>
                          </div>

                        </div>
                      );
                    })}
                  </div>

                </div>
              )}

              {/* ================= TAB 3: CLOUD DATABASE & SYNC ================= */}
              {activeTab === 'database' && (
                <div className="max-w-3xl mx-auto space-y-6 text-left">
                  
                  {/* Status Banner */}
                  <div className="p-5 rounded-3xl bg-gradient-to-r from-sky-950/40 via-smoke-950 to-smoke-950 border border-sky-500/30 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-500/40 flex items-center justify-center">
                        <Cloud className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-base font-black text-white">Universal Multi-Device Cloud Sync</h4>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            syncStatus === 'synced' 
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40' 
                              : syncStatus === 'syncing' 
                                ? 'bg-amber-950 text-amber-400 border border-amber-500/40'
                                : syncStatus === 'error'
                                  ? 'bg-rose-950 text-rose-400 border border-rose-500/40'
                                  : 'bg-slate-850 text-slate-400 border border-slate-700'
                          }`}>
                            {syncStatus === 'synced' ? 'Active & Synced' : syncStatus === 'syncing' ? 'Syncing...' : syncStatus === 'error' ? 'Sync Error' : 'Ready'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {lastSyncedAt ? `Last cloud sync: ${new Date(lastSyncedAt).toLocaleTimeString()}` : "Sign in as an authorized owner to sync across all devices."}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={async () => {const result = await pushToCloud(); showToast(result.success ? 'Catalogue synced.' : (result.error || 'Sync failed.'));}}
                        className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-extrabold text-xs transition flex items-center gap-1.5 shadow-lg"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                        <span>Sync Now</span>
                      </button>
                    </div>
                  </div>

                  {/* Sync Error Alert Banner */}
                  {syncError && (
                    <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-rose-200">Database Notice: </span>
                        <span>{syncError}</span>
                      </div>
                    </div>
                  )}

                  <div className="p-5 rounded-3xl bg-smoke-950 border border-slate-800 space-y-3">
                    <h5 className="text-xs font-extrabold text-sky-400 uppercase tracking-wider">Supabase Database</h5>
                    <p className="text-xs text-slate-300">The storefront reads the public catalogue. Only authorized owner accounts may save changes. Database connection settings are managed by the deployment.</p>
                    <button type="button" onClick={async () => {const result = await pushToCloud(); showToast(result.success ? 'Catalogue synced.' : (result.error || 'Sync failed.'));}} className="px-5 py-2.5 rounded-xl bg-sky-500 text-black font-black text-xs uppercase tracking-wider">Sync catalogue</button>
                  </div>

                  {/* Manual Backup & Restore */}
                  <div className="p-5 rounded-3xl bg-smoke-950 border border-slate-800 space-y-3">
                    <h5 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                      Offline Backup &amp; File Restore
                    </h5>
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={handleExportJSON}
                        className="px-4 py-2.5 rounded-xl bg-smoke-900 hover:bg-smoke-850 text-slate-200 text-xs font-bold border border-slate-700 transition flex items-center gap-2"
                      >
                        <Download className="w-4 h-4 text-amber-400" />
                        <span>Download JSON Catalogue Backup</span>
                      </button>

                      <label className="px-4 py-2.5 rounded-xl bg-smoke-900 hover:bg-smoke-850 text-slate-200 text-xs font-bold border border-slate-700 transition flex items-center gap-2 cursor-pointer">
                        <Upload className="w-4 h-4 text-sky-400" />
                        <span>Restore from JSON File</span>
                        <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
                      </label>
                    </div>
                  </div>

                </div>
              )}

              {/* ================= TAB 4: ORDERS ================= */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-base font-black text-white">Customer Orders Queue</h4>
                      <p className="text-xs text-slate-400">
                        Demo order previews in the current session only.
                      </p>
                    </div>
                  </div>

                  {orders.length > 0 ? (
                    <div className="space-y-3">
                      {orders.map((ord) => (
                        <div key={ord.id} className="p-4 rounded-2xl bg-smoke-950 border border-slate-800 space-y-2 text-left">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-black text-amber-400">{ord.id}</span>
                            <span className="text-[11px] text-slate-400">{new Date(ord.createdAt).toLocaleString()}</span>
                          </div>
                          <div className="text-xs text-slate-300">
                            <strong>Customer:</strong> {ord.customer?.name} &bull; {ord.customer?.phone}
                          </div>
                          <div className="text-xs text-slate-400">
                            <strong>Items:</strong> {ord.items?.map(it => `${it.name} (${it.size}) x${it.quantity}`).join(', ')}
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                            <span className="text-sm font-black text-white">
                              Total: {settings.currencySymbol}{ord.totalAmount}
                            </span>
                            <div className="flex items-center gap-2">
                              <select
                                value={ord.status}
                                onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                                className="py-1 px-2.5 rounded-lg bg-smoke-900 border border-slate-700 text-xs text-white"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Out for Delivery">Out for Delivery</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                              <button
                                onClick={() => deleteOrder(ord.id)}
                                className="p-1.5 text-slate-500 hover:text-red-400 transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-slate-500 bg-smoke-950 rounded-2xl border border-slate-800">
                      <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <div>No web orders yet. When customers checkout, they appear here!</div>
                    </div>
                  )}
                </div>
              )}

              {/* ================= TAB 5: STORE SETTINGS & MAPS ================= */}
              {activeTab === 'settings' && (
                <div className="max-w-2xl mx-auto space-y-4 text-left">
                  <h4 className="text-base font-black text-white">Shop Details &amp; Location</h4>

                  <form onSubmit={handleSaveSettings} className="space-y-4">
                    
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        Store Name
                      </label>
                      <input
                        type="text"
                        value={settingsForm.shopName}
                        onChange={(e) => setSettingsForm({ ...settingsForm, shopName: e.target.value })}
                        className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1">
                          Phone Number (Calling)
                        </label>
                        <input
                          type="text"
                          value={settingsForm.phone}
                          onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                          className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1">
                          WhatsApp Number (For Direct Orders)
                        </label>
                        <input
                          type="text"
                          value={settingsForm.whatsapp}
                          onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                          className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        Demo Store Address
                      </label>
                      <input
                        type="text"
                        value={settingsForm.address}
                        onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                        className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                        required
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-slate-300 block">
                          Google Maps Link (Used by "Get Directions")
                        </label>
                        {settingsForm.googleMapsUrl && (
                          <a
                            href={settingsForm.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold inline-flex items-center gap-1"
                          >
                            <span>Test Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="text"
                        value={settingsForm.googleMapsUrl}
                        onChange={(e) => setSettingsForm({ ...settingsForm, googleMapsUrl: e.target.value })}
                        className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1">
                          Operating Hours
                        </label>
                        <input
                          type="text"
                          value={settingsForm.hours}
                          onChange={(e) => setSettingsForm({ ...settingsForm, hours: e.target.value })}
                          className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider transition shadow-glow-gold flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        <span>{settingsSaved ? "Saved Successfully!" : "Save Settings & Update Store"}</span>
                      </button>
                    </div>

                  </form>
                </div>
              )}

            </div>
          </div>
        )}

      </div>

      {/* ================= MODAL: ADD / EDIT PRODUCT ================= */}
      {adminAuthenticated && isProductModalOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-3 bg-black/90 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-xl my-6 bg-smoke-900 border border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl text-left max-h-[92vh] overflow-y-auto space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h4 className="text-lg font-black text-white">
                  {editingProduct ? "Edit Product" : "Add Real Product to Store"}
                </h4>
                <p className="text-xs text-slate-400">
                  Select section, lineup, enter prices, and upload product packaging photo.
                </p>
              </div>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              
              {/* Product Name */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ceramic Mug, Desk Organizer"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              {/* Section & Lineup Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-smoke-950 border border-slate-800">
                {/* Section */}
                <div>
                  <label className="text-xs font-bold text-amber-400 block mb-1">
                    Store Section *
                  </label>
                  <select
                    value={productForm.sectionId}
                    onChange={(e) => {
                      const chosenSec = sections.find((s) => s.id === e.target.value);
                      setProductForm({
                        ...productForm,
                        sectionId: e.target.value,
                        sectionName: chosenSec ? chosenSec.name : '',
                        subsection: chosenSec && chosenSec.subsections ? chosenSec.subsections[0] || '' : ''
                      });
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-smoke-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                    required
                  >
                    {sections.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                {/* Sub-section / Lineup */}
                <div>
                  <label className="text-xs font-bold text-amber-400 block mb-1">
                    Lineup / Brand *
                  </label>
                  {(() => {
                    const activeSec = sections.find((s) => s.id === productForm.sectionId);
                    const subs = activeSec ? activeSec.subsections || [] : [];
                    return (
                      <div className="space-y-1.5">
                        <select
                          value={productForm.subsection}
                          onChange={(e) => setProductForm({ ...productForm, subsection: e.target.value })}
                          className="w-full py-2 px-3 rounded-xl bg-smoke-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                        >
                          {subs.map((sub) => (
                            <option key={sub} value={sub}>{sub}</option>
                          ))}
                          <option value="CUSTOM">+ Type New Lineup...</option>
                        </select>

                        {productForm.subsection === 'CUSTOM' && (
                          <input
                            type="text"
                            placeholder="Type new lineup name (e.g. Studio, Essentials)..."
                            value={productForm.customSubsection}
                            onChange={(e) => setProductForm({ ...productForm, customSubsection: e.target.value })}
                            className="w-full py-1.5 px-3 rounded-xl bg-smoke-900 border border-amber-500 text-xs text-amber-300 focus:outline-none"
                            required
                          />
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Weight / Size Variants & Pricing Builder */}
              <div className="p-3.5 rounded-2xl bg-smoke-950 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-amber-400" />
                    <span>Weight / Size Variants &amp; Prices</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddVariant}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 text-[11px] font-bold transition flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Size Option</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {productForm.sizes.map((variant, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-1/2">
                        <input
                          type="text"
                          placeholder="e.g. 50g, 250g, 1kg, 26-inch"
                          value={variant.size}
                          onChange={(e) => handleVariantChange(index, 'size', e.target.value)}
                          className="w-full py-1.5 px-2.5 rounded-xl bg-smoke-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                          required
                        />
                      </div>
                      <div className="w-1/2 flex items-center gap-1.5">
                        <span className="text-slate-400 text-xs">{settings.currencySymbol}</span>
                        <input
                          type="number"
                          placeholder="Price"
                          value={variant.price}
                          onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
                          className="w-full py-1.5 px-2.5 rounded-xl bg-smoke-900 border border-slate-700 text-xs font-bold text-amber-400 focus:outline-none focus:border-amber-500"
                          required
                        />
                        {productForm.sizes.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(index)}
                            className="p-1 text-slate-500 hover:text-red-400 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Photo Upload Section (Multi-Format Support) */}
              <div className="p-3.5 rounded-2xl bg-smoke-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-amber-400" />
                    <span>Product Packaging Photo (Any Format)</span>
                  </label>

                  <div className="flex bg-smoke-900 p-0.5 rounded-lg border border-slate-800 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setImageUploadTab('upload')}
                      className={`px-2 py-1 rounded-md font-bold transition ${
                        imageUploadTab === 'upload' ? 'bg-amber-500 text-black' : 'text-slate-400'
                      }`}
                    >
                      File Upload
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageUploadTab('presets')}
                      className={`px-2 py-1 rounded-md font-bold transition ${
                        imageUploadTab === 'presets' ? 'bg-amber-500 text-black' : 'text-slate-400'
                      }`}
                    >
                      Presets
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageUploadTab('url')}
                      className={`px-2 py-1 rounded-md font-bold transition ${
                        imageUploadTab === 'url' ? 'bg-amber-500 text-black' : 'text-slate-400'
                      }`}
                    >
                      URL
                    </button>
                  </div>
                </div>

                {/* Upload Zone */}
                {imageUploadTab === 'upload' && (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDropFile}
                    onPaste={handlePasteImage}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 ${
                      isDragging ? 'border-amber-500 bg-amber-500/10' : 'border-slate-700 bg-smoke-900 hover:border-amber-500/60'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileInputChange}
                      className="hidden"
                    />
                    <div className="w-9 h-9 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center">
                      <Camera className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">
                        Click to browse or Drag &amp; Drop photo
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Supports PNG, JPG, WEBP, GIF, SVG, camera photos, or Ctrl+V paste
                      </div>
                    </div>
                    {isUploadingImage && (
                      <div className="text-xs text-amber-400 font-semibold animate-pulse">
                        Optimizing photo...
                      </div>
                    )}
                  </div>
                )}

                {/* Preset Library */}
                {imageUploadTab === 'presets' && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-32 overflow-y-auto p-1 bg-smoke-900 rounded-xl border border-slate-800">
                    {IMAGE_PRESETS.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setProductForm({ ...productForm, image: img.url })}
                        className={`relative aspect-square rounded-xl overflow-hidden border-2 transition p-1 bg-smoke-950 ${
                          productForm.image === img.url ? 'border-amber-500 scale-95' : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                        title={img.name}
                      >
                        <img src={img.url} alt={img.name} className="w-full h-full object-contain" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Direct URL */}
                {imageUploadTab === 'url' && (
                  <input
                    type="url"
                    placeholder="Paste direct image link (https://...)"
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl bg-smoke-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                )}

                {/* Photo Preview */}
                {productForm.image && (
                  <div className="p-2.5 rounded-xl bg-smoke-900 border border-slate-800 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <img src={productForm.image} alt="Preview" className="w-10 h-10 rounded-lg object-contain bg-smoke-950 p-1 border border-slate-700" />
                      <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Photo Attached
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProductForm({ ...productForm, image: '' })}
                      className="text-xs text-red-400 hover:text-red-300 font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Badges & Description */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Featured Badge
                  </label>
                  <select
                    value={productForm.badge}
                    onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="">None</option>
                    {PRODUCT_BADGES.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Stock Availability
                  </label>
                  <select
                    value={productForm.inStock ? "true" : "false"}
                    onChange={(e) => setProductForm({ ...productForm, inStock: e.target.value === "true" })}
                    className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="true">In Stock (Available)</option>
                    <option value="false">Out of Stock (Sold Out)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Description / Tasting Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. A simple everyday accessory."
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-smoke-800 text-slate-300 hover:text-white text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider transition shadow-glow-gold flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingProduct ? "Save Changes" : "Add to Storefront"}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT SECTION ================= */}
      {adminAuthenticated && isSectionModalOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-3 bg-black/90 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-md my-6 bg-smoke-900 border border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl text-left space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h4 className="text-lg font-black text-white">
                  {editingSection ? "Edit Section" : "Add New Store Section"}
                </h4>
                <p className="text-xs text-slate-400">
                  Configure section name, icon, and brand lineups.
                </p>
              </div>
              <button
                onClick={() => setIsSectionModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSection} className="space-y-4">
              
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Section Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Home Goods, Desk Accessories"
                  value={sectionForm.name}
                  onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })}
                  className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Section Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Everyday home and desk essentials"
                  value={sectionForm.description}
                  onChange={(e) => setSectionForm({ ...sectionForm, description: e.target.value })}
                  className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Lineups / Sub-sections (Comma or Line separated)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Studio, Everyday, Essentials"
                  value={sectionForm.subsectionsText}
                  onChange={(e) => setSectionForm({ ...sectionForm, subsectionsText: e.target.value })}
                  className="w-full py-2 px-3 rounded-xl bg-smoke-950 border border-slate-700 text-xs text-amber-300 focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-slate-500 block mt-1">
                  You can also add or remove lineups anytime from the Sections tab.
                </span>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsSectionModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-smoke-800 text-slate-300 hover:text-white text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider transition shadow-glow-gold flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingSection ? "Save Section" : "Create Section"}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
