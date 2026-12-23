import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { 
  INITIAL_PRODUCTS, 
  DEFAULT_SECTIONS, 
  DEFAULT_SHOP_SETTINGS, 
  CATALOG_VERSION 
} from '../data/products';
import { syncToCloud, fetchFromCloud, signInOwner, signOutOwner, hasOwnerSession } from '../services/dbService';
import { publicSettings } from '../services/publicSettings';

const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
  // --- SECTIONS & SUBSECTIONS STATE ---
  const [sections, setSections] = useState(() => {
    try {
      const saved = localStorage.getItem('smokehouse_portfolio_sections');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return DEFAULT_SECTIONS;
    } catch (e) {
      return DEFAULT_SECTIONS;
    }
  });

  useEffect(() => {
    localStorage.setItem('smokehouse_portfolio_sections', JSON.stringify(sections));
  }, [sections]);

  // --- PRODUCTS STATE ---
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('smokehouse_portfolio_products');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
      return INITIAL_PRODUCTS;
    } catch (e) {
      return INITIAL_PRODUCTS;
    }
  });

  useEffect(() => {
    localStorage.setItem('smokehouse_portfolio_products', JSON.stringify(products));
  }, [products]);

  // --- SHOP SETTINGS STATE ---
  const [settings, setSettingsInternal] = useState(() => {
    try {
      const saved = localStorage.getItem('smokehouse_portfolio_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_SHOP_SETTINGS,
          ...publicSettings(parsed)
        };
      }
      return DEFAULT_SHOP_SETTINGS;
    } catch (e) {
      return DEFAULT_SHOP_SETTINGS;
    }
  });

  const setSettings = useCallback((next) => setSettingsInternal(prev => ({...DEFAULT_SHOP_SETTINGS, ...publicSettings(typeof next === 'function' ? next(prev) : next)})), []);
  useEffect(() => {
    localStorage.setItem('smokehouse_portfolio_settings', JSON.stringify(publicSettings(settings)));
  }, [settings]);

  // --- CLOUD SYNC & DATABASE ENGINE ---
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'syncing' | 'synced' | 'error'
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [syncError, setSyncError] = useState(null);
  const syncTimeoutRef = useRef(null);

  // Synchronous refs to prevent stale closure in async sync callbacks
  const productsRef = useRef(products);
  const sectionsRef = useRef(sections);
  const settingsRef = useRef(settings);

  useEffect(() => { productsRef.current = products; }, [products]);
  useEffect(() => { sectionsRef.current = sections; }, [sections]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);

  // Trigger Cloud Push
  const pushToCloud = useCallback(async (customData = null, customConfig = null) => {
    if (!hasOwnerSession()) {
      setSyncStatus('error');
      setSyncError('Owner sign-in required to save changes.');
      return {success: false, error: 'Owner sign-in required to save changes.'};
    }
    const activeSettings = publicSettings(customConfig || settingsRef.current);
    setSyncStatus('syncing');
    setSyncError(null);

    const payload = customData || {
      sections: sectionsRef.current,
      products: productsRef.current,
      settings: activeSettings,
      version: CATALOG_VERSION
    };

    const res = await syncToCloud(payload);

    if (res.success) {
      setSyncStatus('synced');
      setLastSyncedAt(res.syncedAt || new Date().toISOString());
      console.log(`[Store Sync] Pushed ${payload.products?.length} products to Supabase!`);
    } else {
      setSyncStatus('error');
      setSyncError(res.error || 'Sync failed');
      console.warn('[Store Sync] Push error:', res.error);
    }
    return res;
  }, []);

  // Debounced Auto-Sync on general data change
  const scheduleAutoSync = useCallback(() => {
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    syncTimeoutRef.current = setTimeout(() => {
      pushToCloud();
    }, 800);
  }, [pushToCloud]);

  // Pull latest from Cloud (e.g. On app startup so any mobile visitor gets newest data)
  const pullFromCloud = useCallback(async (customConfig = null) => {
    setSyncStatus('syncing');

    const res = await fetchFromCloud();

    if (res.success && res.data) {
      if (Array.isArray(res.data.sections) && res.data.sections.length > 0) {
        const nextSections = res.data.sections;
        setSections(nextSections);
        sectionsRef.current = nextSections;
        try { localStorage.setItem('smokehouse_portfolio_sections', JSON.stringify(nextSections)); } catch (e) {}
      }
      if (Array.isArray(res.data.products)) {
        const nextProducts = res.data.products;
        setProducts(nextProducts);
        productsRef.current = nextProducts;
        try { localStorage.setItem('smokehouse_portfolio_products', JSON.stringify(nextProducts)); } catch (e) {}
      }
      if (res.data.settings && typeof res.data.settings === 'object') {
        const mergedSettings = {
          ...DEFAULT_SHOP_SETTINGS,
          ...publicSettings(res.data.settings)
        };
        setSettings(mergedSettings);
        settingsRef.current = mergedSettings;
        try { localStorage.setItem('smokehouse_portfolio_settings', JSON.stringify(mergedSettings)); } catch (e) {}
      }
      setSyncStatus('synced');
      setLastSyncedAt(res.updatedAt || new Date().toISOString());
      return true;
    } else {
      setSyncStatus('idle');
      return false;
    }
  }, []);

  // Initial cloud fetch on first load, on tab focus, and periodic 15s poll
  useEffect(() => {
    pullFromCloud();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        pullFromCloud();
      }
    };
    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', pullFromCloud);

    // Periodic poll every 15 seconds to ensure customer phones get live updates automatically
    const pollInterval = setInterval(() => {
      pullFromCloud();
    }, 15000);

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', pullFromCloud);
      clearInterval(pollInterval);
    };
  }, [pullFromCloud]);

  // --- SECTION ACTIONS ---
  const addSection = (sectionData) => {
    const id = 'sec-' + Date.now();
    const newSec = {
      id,
      name: sectionData.name.trim(),
      icon: sectionData.icon || 'Flame',
      description: sectionData.description || '',
      subsections: Array.isArray(sectionData.subsections) ? sectionData.subsections : []
    };
    const nextSections = [...sectionsRef.current, newSec];
    setSections(nextSections);
    sectionsRef.current = nextSections;
    try { localStorage.setItem('smokehouse_portfolio_sections', JSON.stringify(nextSections)); } catch (e) {}
    pushToCloud({
      sections: nextSections,
      products: productsRef.current,
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });
    return newSec;
  };

  const updateSection = (id, updatedFields) => {
    const nextSections = sectionsRef.current.map((sec) => (sec.id === id ? { ...sec, ...updatedFields } : sec));
    setSections(nextSections);
    sectionsRef.current = nextSections;
    try { localStorage.setItem('smokehouse_portfolio_sections', JSON.stringify(nextSections)); } catch (e) {}
    pushToCloud({
      sections: nextSections,
      products: productsRef.current,
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });
  };

  const deleteSection = (id) => {
    const nextSections = sectionsRef.current.filter((sec) => sec.id !== id);
    const nextProducts = productsRef.current.filter((p) => p.sectionId !== id);
    setSections(nextSections);
    setProducts(nextProducts);
    sectionsRef.current = nextSections;
    productsRef.current = nextProducts;
    try {
      localStorage.setItem('smokehouse_portfolio_sections', JSON.stringify(nextSections));
      localStorage.setItem('smokehouse_portfolio_products', JSON.stringify(nextProducts));
    } catch (e) {}
    pushToCloud({
      sections: nextSections,
      products: nextProducts,
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });
  };

  const addSubsection = (sectionId, subsectionName) => {
    const trimmed = subsectionName.trim();
    if (!trimmed) return false;
    let modified = false;
    const nextSections = sectionsRef.current.map((sec) => {
      if (sec.id !== sectionId) return sec;
      if (sec.subsections.includes(trimmed)) return sec;
      modified = true;
      return { ...sec, subsections: [...sec.subsections, trimmed] };
    });
    if (!modified) return false;
    setSections(nextSections);
    sectionsRef.current = nextSections;
    try { localStorage.setItem('smokehouse_portfolio_sections', JSON.stringify(nextSections)); } catch (e) {}
    pushToCloud({
      sections: nextSections,
      products: productsRef.current,
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });
    return true;
  };

  const removeSubsection = (sectionId, subsectionName) => {
    const nextSections = sectionsRef.current.map((sec) => {
      if (sec.id !== sectionId) return sec;
      return {
        ...sec,
        subsections: sec.subsections.filter((sub) => sub !== subsectionName)
      };
    });
    setSections(nextSections);
    sectionsRef.current = nextSections;
    try { localStorage.setItem('smokehouse_portfolio_sections', JSON.stringify(nextSections)); } catch (e) {}
    pushToCloud({
      sections: nextSections,
      products: productsRef.current,
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });
  };

  // --- PRODUCT ACTIONS (ADMIN) ---
  const addProduct = (newProd) => {
    const id = 'prod-' + Date.now();
    const priceNum = Number(newProd.price) || 0;
    const productToAdd = {
      ...newProd,
      id,
      price: priceNum,
      inStock: newProd.inStock !== false,
      sizes: newProd.sizes && newProd.sizes.length > 0 
        ? newProd.sizes 
        : [{ size: newProd.size || 'Standard', price: priceNum }],
      createdAt: new Date().toISOString()
    };

    const nextProducts = [productToAdd, ...productsRef.current];
    setProducts(nextProducts);
    productsRef.current = nextProducts;
    try { localStorage.setItem('smokehouse_portfolio_products', JSON.stringify(nextProducts)); } catch (e) {}

    let nextSections = sectionsRef.current;
    if (newProd.sectionId && newProd.subsection) {
      const trimmed = newProd.subsection.trim();
      if (trimmed) {
        nextSections = sectionsRef.current.map((sec) => {
          if (sec.id !== newProd.sectionId) return sec;
          if (sec.subsections.includes(trimmed)) return sec;
          return { ...sec, subsections: [...sec.subsections, trimmed] };
        });
        setSections(nextSections);
        sectionsRef.current = nextSections;
        try { localStorage.setItem('smokehouse_portfolio_sections', JSON.stringify(nextSections)); } catch (e) {}
      }
    }

    // Direct, immediate push to Supabase with guaranteed fresh data!
    pushToCloud({
      sections: nextSections,
      products: nextProducts,
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });

    return productToAdd;
  };

  const updateProduct = (id, updatedFields) => {
    const nextProducts = productsRef.current.map((p) => (p.id === id ? { ...p, ...updatedFields } : p));
    setProducts(nextProducts);
    productsRef.current = nextProducts;
    try { localStorage.setItem('smokehouse_portfolio_products', JSON.stringify(nextProducts)); } catch (e) {}
    pushToCloud({
      sections: sectionsRef.current,
      products: nextProducts,
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });
  };

  const deleteProduct = (id) => {
    const nextProducts = productsRef.current.filter((p) => p.id !== id);
    setProducts(nextProducts);
    productsRef.current = nextProducts;
    try { localStorage.setItem('smokehouse_portfolio_products', JSON.stringify(nextProducts)); } catch (e) {}
    pushToCloud({
      sections: sectionsRef.current,
      products: nextProducts,
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });
  };

  const updatePrice = (id, newPrice, sizeName = null) => {
    const parsed = Number(newPrice);
    if (isNaN(parsed) || parsed < 0) return;
    const nextProducts = productsRef.current.map((p) => {
      if (p.id !== id) return p;
      if (sizeName && p.sizes) {
        const updatedSizes = p.sizes.map((s) =>
          s.size === sizeName ? { ...s, price: parsed } : s
        );
        const isFirst = p.sizes[0]?.size === sizeName;
        return {
          ...p,
          price: isFirst ? parsed : p.price,
          sizes: updatedSizes
        };
      }
      const updatedSizes = p.sizes
        ? p.sizes.map((s, idx) => (idx === 0 ? { ...s, price: parsed } : s))
        : [{ size: 'Standard', price: parsed }];
      return { ...p, price: parsed, sizes: updatedSizes };
    });
    setProducts(nextProducts);
    productsRef.current = nextProducts;
    try { localStorage.setItem('smokehouse_portfolio_products', JSON.stringify(nextProducts)); } catch (e) {}
    pushToCloud({
      sections: sectionsRef.current,
      products: nextProducts,
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });
  };

  const toggleStock = (id) => {
    const nextProducts = productsRef.current.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p));
    setProducts(nextProducts);
    productsRef.current = nextProducts;
    try { localStorage.setItem('smokehouse_portfolio_products', JSON.stringify(nextProducts)); } catch (e) {}
    pushToCloud({
      sections: sectionsRef.current,
      products: nextProducts,
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });
  };

  const duplicateProduct = (id) => {
    const orig = productsRef.current.find((p) => p.id === id);
    if (!orig) return;
    const cloned = {
      ...orig,
      id: 'prod-' + Date.now(),
      name: `${orig.name} (Copy)`
    };
    const nextProducts = [cloned, ...productsRef.current];
    setProducts(nextProducts);
    productsRef.current = nextProducts;
    try { localStorage.setItem('smokehouse_portfolio_products', JSON.stringify(nextProducts)); } catch (e) {}
    pushToCloud({
      sections: sectionsRef.current,
      products: nextProducts,
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });
  };

  const clearAllProducts = () => {
    setProducts([]);
    productsRef.current = [];
    try { localStorage.setItem('smokehouse_portfolio_products', JSON.stringify([])); } catch (e) {}
    pushToCloud({
      sections: sectionsRef.current,
      products: [],
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });
  };

  const resetAllToDefaults = () => {
    setProducts(INITIAL_PRODUCTS);
    setSections(DEFAULT_SECTIONS);
    productsRef.current = INITIAL_PRODUCTS;
    sectionsRef.current = DEFAULT_SECTIONS;
    try {
      localStorage.setItem('smokehouse_portfolio_products', JSON.stringify(INITIAL_PRODUCTS));
      localStorage.setItem('smokehouse_portfolio_sections', JSON.stringify(DEFAULT_SECTIONS));
    } catch (e) {}
    pushToCloud({
      sections: DEFAULT_SECTIONS,
      products: INITIAL_PRODUCTS,
      settings: settingsRef.current,
      version: CATALOG_VERSION
    });
  };

  // --- CART STATE & ACTIONS ---
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('smokehouse_portfolio_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('smokehouse_portfolio_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, selectedSize = null, quantity = 1) => {
    const sizeName = selectedSize ? selectedSize.size : (product.size || 'Standard');
    const unitPrice = selectedSize ? selectedSize.price : product.price;
    const cartItemId = `${product.id}-${sizeName}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          productId: product.id,
          name: product.name,
          sectionName: product.sectionName,
          subsection: product.subsection,
          size: sizeName,
          price: unitPrice,
          image: product.image,
          quantity: quantity
        }
      ];
    });
    setIsCartOpen(true);
  };

  const updateCartQuantity = (cartItemId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity: newQty } : item
      )
    );
  };

  const removeFromCart = (cartItemId) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // --- ORDERS STATE ---
  // Demo orders intentionally live in memory only; no customer data is persisted.
  const [orders, setOrders] = useState([]);

  const createOrder = (orderData) => {
    const newOrder = {
      id: 'SH-' + Math.floor(100000 + Math.random() * 900000),
      createdAt: new Date().toISOString(),
      status: 'Pending',
      items: [...cart],
      totalAmount: cartTotal,
      customer: orderData,
    };
    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
    );
  };

  const deleteOrder = (orderId) => {
    setOrders((prev) => prev.filter((ord) => ord.id !== orderId));
  };

  // --- UI STATES ---
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const loginAdmin = async (email, password) => {
    const result = await signInOwner(email, password);
    setAdminAuthenticated(result.success);
    return result;
  };
  const logoutAdmin = async () => {
    setAdminAuthenticated(false);
    await signOutOwner();
  };
  useEffect(() => {
    if (!adminAuthenticated) return;
    const timer = setInterval(() => {
      if (!hasOwnerSession()) setAdminAuthenticated(false);
    }, 1000);
    return () => clearInterval(timer);
  }, [adminAuthenticated]);
  const [isAgeVerified, setIsAgeVerified] = useState(() => {
    return localStorage.getItem('smokehouse_portfolio_age_verified') === 'true';
  });

  const confirmAge = () => {
    setIsAgeVerified(true);
    localStorage.setItem('smokehouse_portfolio_age_verified', 'true');
  };

  return (
    <ShopContext.Provider
      value={{
        // Sections & Subsections
        sections,
        setSections,
        addSection,
        updateSection,
        deleteSection,
        addSubsection,
        removeSubsection,
        // Products
        products,
        setProducts,
        addProduct,
        updateProduct,
        updatePrice,
        toggleStock,
        deleteProduct,
        duplicateProduct,
        clearAllProducts,
        resetAllToDefaults,
        // Settings & Profile
        settings,
        setSettings,
        // Cloud Sync & Database
        syncStatus,
        lastSyncedAt,
        syncError,
        pushToCloud,
        pullFromCloud,
        // Cart
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
        isCartOpen,
        setIsCartOpen,
        // Orders
        orders,
        createOrder,
        updateOrderStatus,
        deleteOrder,
        // UI & Admin
        isAdminOpen,
        setIsAdminOpen,
        adminAuthenticated,
        loginAdmin,
        logoutAdmin,
        isAgeVerified,
        confirmAge
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop must be used within ShopProvider');
  return context;
};
