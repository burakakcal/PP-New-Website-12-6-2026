import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CatalogItem, CurrencyCode } from '../utils/catalog';

export interface CartItem {
  key: string;
  item: CatalogItem;
  quantity: number;
  selectedFinish?: string;
  selectedAccessories?: string[];
  logoFileName?: string;
  customTotalCad?: number;
}

export interface SavedQuote {
  id: string;
  date: string;
  status: 'Approved' | 'Pending Artwork Review' | 'Completed';
  itemsSummary: string;
  totalCad: number;
}

interface StoreContextValue {
  route: string;
  queryParams: URLSearchParams;
  navigate: (to: string) => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  toggleCurrency: () => void;
  cart: CartItem[];
  cartCount: number;
  cartSubtotalCad: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (entry: Omit<CartItem, 'key'>) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  compareList: CatalogItem[];
  toggleCompare: (item: CatalogItem) => void;
  clearCompare: () => void;
  compareOpen: boolean;
  setCompareOpen: (open: boolean) => void;
  isLoggedIn: boolean;
  userEmail: string;
  login: (email: string) => void;
  logout: () => void;
  savedQuotes: SavedQuote[];
  addSavedQuote: (q: SavedQuote) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  footerBottomVisible: boolean;
  setFooterBottomVisible: (v: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function normalizeRoute(raw: string): { path: string; search: string } {
  if (!raw || raw === '#') return { path: '/', search: '' };
  let cleaned = raw.startsWith('#') ? raw.slice(1) : raw;
  const [p, s = ''] = cleaned.split('?');
  let normalized = p.startsWith('/') ? p : `/${p}`;
  if (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  return { path: normalized || '/', search: s };
}

const INITIAL_QUOTES: SavedQuote[] = [
  {
    id: 'PP-2026-4189',
    date: 'Nov 14, 2026',
    status: 'Completed',
    itemsSummary: '2× VH1 Deluxe Lectern (Matte Black) + 2× Road Cases + Custom Laser Logo',
    totalCad: 6890,
  },
  {
    id: 'PP-2026-4212',
    date: 'Dec 2, 2026',
    status: 'Pending Artwork Review',
    itemsSummary: '1× Aluminum Motorized Accessible Lectern + Dual XLR Shock Mounts',
    totalCad: 4920,
  },
];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const getInitial = () => {
    const hash = window.location.hash;
    if (hash && hash.length > 1) return normalizeRoute(hash);
    return normalizeRoute(window.location.pathname + window.location.search);
  };

  const [locationState, setLocationState] = useState(getInitial);
  const [currency, setCurrency] = useState<CurrencyCode>('CAD');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [compareList, setCompareList] = useState<CatalogItem[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState('events@venuegroup.ca');
  const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>(INITIAL_QUOTES);
  const [toast, setToast] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [footerBottomVisible, setFooterBottomVisible] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const navigate = useCallback((to: string) => {
    if (to.startsWith('http://') || to.startsWith('https://') || to.startsWith('tel:') || to.startsWith('mailto:')) {
      window.open(to, '_blank', 'noopener,noreferrer');
      return;
    }
    const next = normalizeRoute(to);
    const hashUrl = `#${next.path}${next.search ? `?${next.search}` : ''}`;
    if (window.location.hash !== hashUrl) {
      window.history.pushState(null, '', hashUrl);
    }
    setLocationState(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    const onPop = () => {
      setLocationState(getInitial());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onPop);
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('hashchange', onPop);
      window.removeEventListener('popstate', onPop);
    };
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrency((c) => {
      const next = c === 'CAD' ? 'USD' : 'CAD';
      showToast(`Prices switched to ${next} (${next === 'CAD' ? 'Canadian' : 'US'} price list)`);
      return next;
    });
  }, [showToast]);

  const addToCart = useCallback(
    (entry: Omit<CartItem, 'key'>) => {
      const key = `${entry.item.id}|${entry.selectedFinish || ''}|${(entry.selectedAccessories || []).join(',')}|${entry.logoFileName || ''}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + entry.quantity } : i));
        }
        return [...prev, { ...entry, key }];
      });
      setCartOpen(true);
      showToast(`Added ${entry.item.name} to your quote & cart`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleCompare = useCallback(
    (item: CatalogItem) => {
      setCompareList((prev) => {
        if (prev.some((p) => p.id === item.id)) {
          return prev.filter((p) => p.id !== item.id);
        }
        if (prev.length >= 4) {
          showToast('You can compare up to 4 podiums at a time');
          return prev;
        }
        showToast(`Added ${item.name} to Compare`);
        return [...prev, item];
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => setCompareList([]), []);

  const login = useCallback(
    (email: string) => {
      setIsLoggedIn(true);
      setUserEmail(email);
      showToast(`Signed in as ${email}`);
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setIsLoggedIn(false);
    showToast('Signed out');
  }, [showToast]);

  const addSavedQuote = useCallback((q: SavedQuote) => {
    setSavedQuotes((prev) => [q, ...prev]);
  }, []);

  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);
  const cartSubtotalCad = cart.reduce((acc, i) => acc + (i.customTotalCad ?? i.item.basePriceCad) * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        route: locationState.path,
        queryParams: new URLSearchParams(locationState.search),
        navigate,
        currency,
        setCurrency,
        toggleCurrency,
        cart,
        cartCount,
        cartSubtotalCad,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        compareList,
        toggleCompare,
        clearCompare,
        compareOpen,
        setCompareOpen,
        isLoggedIn,
        userEmail,
        login,
        logout,
        savedQuotes,
        addSavedQuote,
        toast,
        showToast,
        chatOpen,
        setChatOpen,
        footerBottomVisible,
        setFooterBottomVisible,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
