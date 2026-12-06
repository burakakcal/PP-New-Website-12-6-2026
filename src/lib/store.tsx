import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Currency, Product } from '../types';

export interface SavedQuote {
  id: string;
  date: string;
  modelName: string;
  finish: string;
  accessories: string[];
  estimatedCad: number;
  status: 'Pending Review' | 'Mockup Approved' | 'In Production';
}

interface AppState {
  path: string;
  searchParams: URLSearchParams;
  navigate: (href: string) => void;
  currency: Currency;
  toggleCurrency: () => void;
  setCurrency: (c: Currency) => void;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  updateCartQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotalCad: number;
  compareList: Product[];
  compareOpen: boolean;
  setCompareOpen: (open: boolean) => void;
  toggleCompare: (product: Product) => void;
  clearCompare: () => void;
  savedQuotes: SavedQuote[];
  addSavedQuote: (q: Omit<SavedQuote, 'id' | 'date' | 'status'>) => SavedQuote;
  user: { name: string; email: string; organization: string } | null;
  loginDemoUser: (email?: string, name?: string) => void;
  logoutDemoUser: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppState | null>(null);

function normalizePathname(raw: string): string {
  const withoutHash = raw.split('#')[0];
  const pathname = withoutHash.split('?')[0] || '/';
  if (pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loc, setLoc] = useState<{ path: string; search: string }>(() => ({
    path: normalizePathname(window.location.pathname),
    search: window.location.search,
  }));

  const [currency, setCurrencyState] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem('pp_currency');
      return saved === 'USD' ? 'USD' : 'CAD';
    } catch {
      return 'CAD';
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('pp_cart');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [user, setUser] = useState<{ name: string; email: string; organization: string } | null>(
    null
  );

  const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>([
    {
      id: 'PPQ-2026-4108',
      date: 'Nov 28, 2026',
      modelName: 'VH1 Deluxe Lectern',
      finish: 'Black Anodized Frame / Brushed Aluminum Front',
      accessories: ['18.9" Gooseneck Microphone', 'LED Reading Light', 'Heavy Duty Tilt Wheels'],
      estimatedCad: 3285,
      status: 'Mockup Approved',
    },
    {
      id: 'PPQ-2026-3984',
      date: 'Nov 14, 2026',
      modelName: 'CS2 Digital Display Lectern',
      finish: 'Silver Extrusion / Integrated 43" 4K Display',
      accessories: ['Custom Road Case', 'XLR Shock Mount Panel'],
      estimatedCad: 5940,
      status: 'In Production',
    },
  ]);

  useEffect(() => {
    const onPop = () => {
      setLoc({
        path: normalizePathname(window.location.pathname),
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('pp_currency', currency);
    } catch {
      // ignore storage restrictions
    }
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem('pp_cart', JSON.stringify(cart));
    } catch {
      // ignore storage restrictions
    }
  }, [cart]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const navigate = useCallback((href: string) => {
    if (!href) return;
    if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('tel:') || href.startsWith('mailto:')) {
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }
    const [rawPath, rawSearch] = href.split('?');
    const nextPath = normalizePathname(rawPath || '/');
    const nextSearch = rawSearch ? `?${rawSearch}` : '';
    const full = `${nextPath}${nextSearch}`;
    if (window.location.pathname !== nextPath || window.location.search !== nextSearch) {
      window.history.pushState({}, '', full);
    }
    setLoc({ path: nextPath, search: nextSearch });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const setCurrency = useCallback(
    (c: Currency) => {
      setCurrencyState(c);
      showToast(`Prices updated to ${c}`);
    },
    [showToast]
  );

  const toggleCurrency = useCallback(() => {
    setCurrencyState((prev) => {
      const next = prev === 'CAD' ? 'USD' : 'CAD';
      showToast(`Switched pricing to ${next} price list`);
      return next;
    });
  }, [showToast]);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
      const qty = item.quantity ?? 1;
      setCart((prev) => {
        const existing = prev.find((x) => x.key === item.key);
        if (existing) {
          return prev.map((x) => (x.key === item.key ? { ...x, quantity: x.quantity + qty } : x));
        }
        return [...prev, { ...item, quantity: qty }];
      });
      setCartOpen(true);
      showToast(`Added ${item.name} to your cart`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((key: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((x) => x.key !== key));
      return;
    }
    setCart((prev) => prev.map((x) => (x.key === key ? { ...x, quantity: qty } : x)));
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((x) => x.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleCompare = useCallback(
    (product: Product) => {
      setCompareList((prev) => {
        const exists = prev.some((p) => p.sku === product.sku);
        if (exists) {
          showToast(`Removed ${product.name} from compare`);
          return prev.filter((p) => p.sku !== product.sku);
        }
        if (prev.length >= 4) {
          showToast('You can compare up to 4 podiums at a time');
          return prev;
        }
        showToast(`Added ${product.name} to compare`);
        return [...prev, product];
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => setCompareList([]), []);

  const addSavedQuote = useCallback((q: Omit<SavedQuote, 'id' | 'date' | 'status'>) => {
    const newQuote: SavedQuote = {
      ...q,
      id: `PPQ-2026-${Math.floor(4200 + Math.random() * 5000)}`,
      date: 'Dec 6, 2026',
      status: 'Pending Review',
    };
    setSavedQuotes((prev) => [newQuote, ...prev]);
    return newQuote;
  }, []);

  const loginDemoUser = useCallback(
    (email = 'events@acmehalls.ca', name = 'Jordan Taylor') => {
      setUser({ name, email, organization: 'Maple Leaf Convention Centre' });
      showToast(`Signed in as ${name}`);
    },
    [showToast]
  );

  const logoutDemoUser = useCallback(() => {
    setUser(null);
    showToast('Signed out');
  }, [showToast]);

  const searchParams = useMemo(() => new URLSearchParams(loc.search), [loc.search]);
  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const cartSubtotalCad = useMemo(
    () => cart.reduce((sum, i) => sum + i.priceCad * i.quantity, 0),
    [cart]
  );

  const value: AppState = {
    path: loc.path,
    searchParams,
    navigate,
    currency,
    toggleCurrency,
    setCurrency,
    cart,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotalCad,
    compareList,
    compareOpen,
    setCompareOpen,
    toggleCompare,
    clearCompare,
    savedQuotes,
    addSavedQuote,
    user,
    loginDemoUser,
    logoutDemoUser,
    toast,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
