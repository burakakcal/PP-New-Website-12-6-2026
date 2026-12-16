import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  Phone,
  Search,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { GLOBAL_CONTENT, NAVIGATION, PRODUCTS, getLiveSuggestions } from '../lib/catalog';
import { useApp } from '../lib/store';
import { Link } from './Link';

type MegaKey = 'products' | 'industries' | 'resources' | 'why' | null;
type DrawerView =
  | { type: 'root' }
  | { type: 'products' }
  | { type: 'product-cat'; catName: string }
  | { type: 'industries' }
  | { type: 'resources' }
  | { type: 'why' };

const CanadaFlag: React.FC = () => (
  <svg viewBox="0 0 32 32" className="w-6 h-6 rounded-full shrink-0 border border-black/10" aria-hidden="true">
    <rect width="32" height="32" fill="#FFFFFF" />
    <rect width="8.5" height="32" fill="#D52B1E" />
    <rect x="23.5" width="8.5" height="32" fill="#D52B1E" />
    <path
      fill="#D52B1E"
      d="M16 8.2l1.1 3.1 2.2-.8-.7 2.4 2.3.5-1.4 1.6.9 1.1-2.5.4.3 1.7-2.2-.9v3.6h-1v-3.6l-2.2.9.3-1.7-2.5-.4.9-1.1-1.4-1.6 2.3-.5-.7-2.4 2.2.8z"
    />
  </svg>
);

const UsFlag: React.FC = () => (
  <svg viewBox="0 0 32 32" className="w-6 h-6 rounded-full shrink-0 border border-black/10" aria-hidden="true">
    <rect width="32" height="32" fill="#FFFFFF" />
    {[0, 5, 10, 15, 20, 25, 30].map((y) => (
      <rect key={y} y={y} width="32" height="2.6" fill="#B22234" />
    ))}
    <rect width="16" height="16.5" fill="#3C3B6E" />
    <g fill="#FFFFFF">
      <circle cx="3.5" cy="3.5" r="1" />
      <circle cx="8" cy="3.5" r="1" />
      <circle cx="12.5" cy="3.5" r="1" />
      <circle cx="5.7" cy="7" r="1" />
      <circle cx="10.2" cy="7" r="1" />
      <circle cx="3.5" cy="10.5" r="1" />
      <circle cx="8" cy="10.5" r="1" />
      <circle cx="12.5" cy="10.5" r="1" />
      <circle cx="5.7" cy="13.8" r="1" />
      <circle cx="10.2" cy="13.8" r="1" />
    </g>
  </svg>
);

interface HeaderProps {
  hasFullBleedHero: boolean;
}

export const Header: React.FC<HeaderProps> = ({ hasFullBleedHero }) => {
  const { path, navigate, currency, toggleCurrency, cartCount, setCartOpen, user } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [hoveredHeader, setHoveredHeader] = useState(false);
  const [openMenu, setOpenMenu] = useState<MegaKey>(null);
  const [renderedMenu, setRenderedMenu] = useState<MegaKey>('products');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerView, setDrawerView] = useState<DrawerView>({ type: 'root' });

  // Mega menu internal state (140ms rest rule)
  const [activeProdCat, setActiveProdCat] = useState(NAVIGATION.products[0].name);
  const [activeLineName, setActiveLineName] = useState<string | null>(null);
  const [megaPhoto, setMegaPhoto] = useState(NAVIGATION.products[0].photo);
  const [photoFading, setPhotoFading] = useState(false);

  // Search state
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  // Hover-intent timers (exact client spec: 90ms open, 220ms switch, 450ms close, 140ms rest)
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const restTimerRef = useRef<number | null>(null);
  const photoTimerRef = useRef<number | null>(null);

  const clearMenuTimers = () => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (restTimerRef.current) window.clearTimeout(restTimerRef.current);
    if (photoTimerRef.current) window.clearTimeout(photoTimerRef.current);
  };

  // Preload header logos + mega menu preview photos once so first hover has zero decode blink
  useEffect(() => {
    const urls = [
      GLOBAL_CONTENT.brand.logoOnDark,
      GLOBAL_CONTENT.brand.logoOnLight,
      ...NAVIGATION.products.map((p) => p.photo),
      ...NAVIGATION.industries.map((i) => i.photo),
      NAVIGATION.megaMenuDefaultPhoto,
      '/images/home/about-banner-poster.webp',
    ].filter(Boolean);
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Auto-dismiss open desktop mega menu as soon as the user scrolls the page
  useEffect(() => {
    if (!openMenu) return;
    const startY = window.scrollY;
    const onMenuScroll = () => {
      if (Math.abs(window.scrollY - startY) > 6) {
        clearMenuTimers();
        setOpenMenu(null);
      }
    };
    window.addEventListener('scroll', onMenuScroll, { passive: true });
    return () => window.removeEventListener('scroll', onMenuScroll);
  }, [openMenu]);

  // Close menus on route change
  useEffect(() => {
    clearMenuTimers();
    setOpenMenu(null);
    setDrawerOpen(false);
    setDrawerView({ type: 'root' });
    setSearchFocused(false);
  }, [path]);

  // Escape closes mega menu, search, and mobile drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearMenuTimers();
        setOpenMenu(null);
        setDrawerOpen(false);
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Click outside closes search suggestions
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const crossfadePhoto = (nextSrc: string) => {
    if (!nextSrc || nextSrc === megaPhoto) return;
    if (photoTimerRef.current) window.clearTimeout(photoTimerRef.current);
    const pre = new Image();
    pre.onload = () => {
      setPhotoFading(true);
      photoTimerRef.current = window.setTimeout(() => {
        setMegaPhoto(nextSrc);
        setPhotoFading(false);
      }, 90);
    };
    pre.onerror = () => {
      setMegaPhoto(nextSrc);
      setPhotoFading(false);
    };
    pre.src = nextSrc;
  };

  // Synchronously commit menu content + initial photo in the same render as opening
  // so the first frame of the dropdown never flashes a previous menu or dims the photo.
  const activateMegaMenu = (key: Exclude<MegaKey, null>) => {
    if (photoTimerRef.current) window.clearTimeout(photoTimerRef.current);
    setPhotoFading(false);
    setRenderedMenu(key);
    setOpenMenu(key);
    if (key === 'products') {
      setActiveProdCat(NAVIGATION.products[0].name);
      setActiveLineName(null);
      setMegaPhoto(NAVIGATION.products[0].photo);
    } else if (key === 'industries') {
      setMegaPhoto(NAVIGATION.industries[0].photo);
    } else {
      setMegaPhoto(NAVIGATION.megaMenuDefaultPhoto);
    }
  };

  const scheduleOpenMenu = (key: MegaKey) => {
    if (!key) return;
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    const delay = openMenu && openMenu !== key ? 220 : 90;
    openTimerRef.current = window.setTimeout(() => {
      activateMegaMenu(key);
    }, delay);
  };

  const scheduleCloseMenu = () => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 200);
  };

  const cancelCloseMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
  };

  const handleRestUpdate = (fn: () => void) => {
    if (restTimerRef.current) window.clearTimeout(restTimerRef.current);
    restTimerRef.current = window.setTimeout(fn, 140);
  };

  const toggleMenuClick = (key: MegaKey) => {
    clearMenuTimers();
    if (!key || openMenu === key) {
      setOpenMenu(null);
    } else {
      activateMegaMenu(key);
    }
  };

  const suggestions = useMemo(() => getLiveSuggestions(query), [query]);

  const submitSearch = (term: string) => {
    const clean = term.trim();
    setSearchFocused(false);
    setDrawerOpen(false);
    navigate(clean ? `/search/?q=${encodeURIComponent(clean)}` : '/search/');
  };

  const isSolid = !hasFullBleedHero || scrolled || hoveredHeader || openMenu !== null || drawerOpen;

  const selectedProdCatObj =
    NAVIGATION.products.find((p) => p.name === activeProdCat) || NAVIGATION.products[0];

  const selectedLineObj = selectedProdCatObj.lines?.find((l) => l.name === activeLineName) || null;
  const lineProductCards = useMemo(() => {
    if (!selectedLineObj || !selectedLineObj.products?.length) return [];
    return selectedLineObj.products
      .map((name) => PRODUCTS.find((p) => p.name.toLowerCase().includes(name.toLowerCase())))
      .filter((x): x is (typeof PRODUCTS)[number] => Boolean(x))
      .slice(0, 6);
  }, [selectedLineObj]);

  const navItems: Array<{ label: string; key: MegaKey; href?: string }> = [
    { label: 'Products', key: 'products', href: '/products/' },
    { label: 'Industries', key: 'industries', href: '/industries/' },
    { label: 'Resources', key: 'resources', href: '/resources/' },
    { label: 'Why Podium Pros', key: 'why', href: '/about-us/' },
    { label: 'Contact', key: null, href: '/contact-us/' },
  ];

  const closeAllMenus = () => {
    clearMenuTimers();
    setOpenMenu(null);
    setDrawerOpen(false);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#136EB4] focus:text-[#F8F9FA] focus:font-semibold"
      >
        Skip to content
      </a>

      {/* Smooth backdrop dim behind open desktop mega menu */}
      <div
        aria-hidden="true"
        onClick={closeAllMenus}
        className={`hidden min-[1101px]:block fixed inset-0 z-40 bg-[#10112A]/28 cursor-pointer transition-opacity duration-[220ms] ease-out transform-gpu ${
          openMenu ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <header
        onMouseEnter={() => setHoveredHeader(true)}
        onMouseLeave={() => {
          setHoveredHeader(false);
          scheduleCloseMenu();
        }}
        className="fixed top-0 left-0 right-0 z-50"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        {/* GPU-composited transparent hero scrim layer (exact same 220ms curve as solid bar) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 -z-20 transition-opacity duration-[220ms] ease-out transform-gpu will-change-[opacity] ${
            isSolid ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            background:
              'linear-gradient(180deg, rgba(16,17,42,0.74) 0%, rgba(16,17,42,0.46) 58%, rgba(16,17,42,0) 100%)',
          }}
        />

        {/* GPU-composited solid header surface */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 -z-10 bg-[#EEF2F6] border-b border-[#D8E0EA]/80 transition-opacity duration-[220ms] ease-out transform-gpu will-change-[opacity] ${
            isSolid ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div
          className="relative z-10 flex items-center justify-between gap-4 lg:gap-6 pp-gutter"
          style={{ height: 'var(--pp-header-h)' }}
        >
          {/* Left: Mobile burger + Dual-stacked Logo (crossfades cleanly without src-swap blink) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setDrawerView({ type: 'root' });
                setDrawerOpen(true);
              }}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              className={`min-[1101px]:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg hover:bg-black/5 transition-colors duration-[220ms] ease-out ${
                isSolid ? 'text-[#10112A]' : 'text-[#F8F9FA]'
              }`}
            >
              <Menu className="w-6 h-6" />
            </button>

            <Link
              href="/"
              onNavigate={closeAllMenus}
              aria-label="Podium Pros Home"
              className="relative block shrink-0 w-[clamp(108px,9.4vw,182px)]"
            >
              <img
                src={GLOBAL_CONTENT.brand.logoOnDark}
                alt="Podium Pros"
                loading="eager"
                decoding="sync"
                className={`w-full max-h-[calc(var(--pp-header-h)-22px)] h-auto object-contain transition-opacity duration-[220ms] ease-out transform-gpu will-change-[opacity] ${
                  isSolid ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <img
                src={GLOBAL_CONTENT.brand.logoOnLight}
                alt=""
                aria-hidden="true"
                loading="eager"
                decoding="sync"
                className={`absolute inset-0 w-full h-full max-h-[calc(var(--pp-header-h)-22px)] object-contain transition-opacity duration-[220ms] ease-out transform-gpu will-change-[opacity] ${
                  isSolid ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </Link>
          </div>

          {/* Center: Desktop Nav (>1100px) — unified 220ms color/border/text-shadow transitions */}
          <nav
            aria-label="Main navigation"
            className="hidden min-[1101px]:flex items-center gap-[clamp(16px,2.3vw,46px)] min-w-0"
          >
            {navItems.map((item) => {
              const isActive =
                (item.key !== null && openMenu === item.key) ||
                (item.href !== undefined && path === item.href);
              const navToneClass = isActive
                ? 'text-[#2490E3] border-[#2490E3]'
                : isSolid
                  ? 'text-[#10112A] border-transparent hover:text-[#2490E3]'
                  : 'text-[#F8F9FA] border-transparent hover:text-[#2490E3]';
              const navShadowClass = !isSolid
                ? '[text-shadow:0_1px_6px_rgba(16,17,42,0.5)]'
                : '[text-shadow:0_1px_6px_rgba(16,17,42,0)]';
              const sharedNavClass = `flex items-center h-[var(--pp-header-h)] text-[clamp(16px,1.04vw,20px)] font-semibold whitespace-nowrap shrink-0 border-b-[3px] transition-[color,border-color,text-shadow] duration-[220ms] ease-out ${navToneClass} ${navShadowClass}`;

              return item.key && item.href ? (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-expanded={openMenu === item.key}
                  aria-controls={`mega-${item.key}`}
                  onMouseEnter={() => scheduleOpenMenu(item.key)}
                  onFocus={() => scheduleOpenMenu(item.key)}
                  onNavigate={closeAllMenus}
                  className={sharedNavClass}
                >
                  {item.label}
                </Link>
              ) : item.key ? (
                <button
                  key={item.label}
                  type="button"
                  aria-expanded={openMenu === item.key}
                  aria-controls={`mega-${item.key}`}
                  onMouseEnter={() => scheduleOpenMenu(item.key)}
                  onFocus={() => scheduleOpenMenu(item.key)}
                  onClick={() => toggleMenuClick(item.key)}
                  className={`${sharedNavClass} cursor-pointer`}
                >
                  {item.label}
                </button>
              ) : (
                <Link
                  key={item.label}
                  href={item.href!}
                  onMouseEnter={() => {
                    clearMenuTimers();
                    setOpenMenu(null);
                  }}
                  className={sharedNavClass}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search + Utility tools (all synchronized to the exact same 220ms ease-out curve) */}
          <div className="flex items-center gap-[clamp(10px,1.25vw,24px)] shrink-0 ml-2 min-[1101px]:ml-4">
            {/* Desktop Search */}
            <div ref={searchBoxRef} className="relative hidden min-[1101px]:block">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitSearch(query);
                }}
              >
                <Search
                  className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-[220ms] ease-out ${
                    isSolid ? 'text-[#10112A]/75' : 'text-[#F8F9FA]/85'
                  }`}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveSuggestionIdx(-1);
                    setSearchFocused(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setActiveSuggestionIdx((i) => Math.min(i + 1, suggestions.length - 1));
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setActiveSuggestionIdx((i) => Math.max(i - 1, -1));
                    } else if (e.key === 'Enter' && activeSuggestionIdx >= 0) {
                      e.preventDefault();
                      const chosen = suggestions[activeSuggestionIdx];
                      setQuery(chosen);
                      submitSearch(chosen);
                    }
                  }}
                  placeholder={GLOBAL_CONTENT.header.searchPlaceholder}
                  aria-label="Search podiums and accessories"
                  className={`w-[clamp(145px,13.5vw,268px)] h-9 rounded-full border pl-9 pr-4 text-sm transition-colors duration-[220ms] ease-out placeholder:transition-colors placeholder:duration-[220ms] placeholder:ease-out ${
                    isSolid
                      ? 'bg-[#F8F9FA] border-[#D8E0EA] text-[#10112A] placeholder:text-[#10112A]/60'
                      : 'bg-[#F8F9FA]/20 border-[#F8F9FA]/80 text-[#F8F9FA] placeholder:text-[#F8F9FA]/85'
                  } focus:border-[#2490E3] focus:outline-none`}
                />
              </form>

              {searchFocused && (
                <div
                  role="listbox"
                  className="absolute right-0 top-[calc(100%+10px)] w-[330px] bg-[#F8F9FA] text-[#10112A] border border-[#D8E0EA] rounded-[14px] p-2 shadow-[0_18px_40px_-16px_rgba(16,17,42,0.35)] z-50"
                >
                  {suggestions.map((s, idx) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setQuery(s);
                        submitSearch(s);
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-[10px] text-[15px] transition-colors cursor-pointer ${
                        idx === activeSuggestionIdx
                          ? 'bg-[#EEF2F6] text-[#136EB4] font-medium'
                          : 'hover:bg-[#EEF2F6] hover:text-[#136EB4]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                  <div className="border-t border-[#D8E0EA] mt-1.5 pt-1.5">
                    <button
                      type="button"
                      onClick={() => submitSearch(query)}
                      className="w-full text-left px-3 py-2.5 rounded-[10px] text-[15px] font-semibold text-[#136EB4] hover:bg-[#EEF2F6] transition-colors cursor-pointer"
                    >
                      {query.trim() ? `See all results for "${query.trim()}"` : 'Explore all products'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Account */}
            <Link
              href="/login/"
              aria-label={user ? `Account (${user.name})` : 'Account'}
              title={user ? `Signed in: ${user.name}` : 'Account & Saved Quotes'}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full hover:text-[#2490E3] transition-colors duration-[220ms] ease-out ${
                isSolid ? 'text-[#10112A]' : 'text-[#F8F9FA]'
              }`}
            >
              <User className="w-5 h-5" />
            </Link>

            {/* Cart */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Shopping cart (${cartCount} items)`}
              className={`relative inline-flex items-center justify-center w-9 h-9 rounded-full hover:text-[#2490E3] transition-colors duration-[220ms] ease-out cursor-pointer ${
                isSolid ? 'text-[#10112A]' : 'text-[#F8F9FA]'
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#136EB4] text-[#F8F9FA] text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Currency Flag Switcher (CAD / USD) */}
            <button
              type="button"
              onClick={toggleCurrency}
              aria-label={`Switch currency (currently ${currency})`}
              title={`Currency: ${currency} — click to switch to ${currency === 'CAD' ? 'USD' : 'CAD'}`}
              className={`inline-flex items-center gap-1.5 px-1.5 py-1 rounded-full hover:bg-black/5 transition-colors duration-[220ms] ease-out cursor-pointer shrink-0 ${
                isSolid ? 'text-[#10112A]' : 'text-[#F8F9FA]'
              }`}
            >
              {currency === 'CAD' ? <CanadaFlag /> : <UsFlag />}
              <span className="text-xs font-semibold tracking-wide hidden sm:inline tabular-nums">
                {currency}
              </span>
            </button>

            {/* Phone */}
            <a
              href="tel:+18557396745"
              aria-label="Call Podium Pros 1-855-739-6745"
              title="1-855-739-6745"
              className={`hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full hover:text-[#2490E3] transition-colors duration-[220ms] ease-out ${
                isSolid ? 'text-[#10112A]' : 'text-[#F8F9FA]'
              }`}
            >
              <Phone className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* ================= DESKTOP MEGA MENUS (>1100px) — Always mounted, GPU-composited, compact height ================= */}
        <div
          id={renderedMenu ? `mega-${renderedMenu}` : 'mega-menu'}
          aria-hidden={!openMenu}
          onMouseEnter={cancelCloseMenu}
          onMouseLeave={scheduleCloseMenu}
          className={`hidden min-[1101px]:block absolute left-0 right-0 top-full bg-[#EEF2F6] text-[#10112A] rounded-b-[var(--pp-radius)] shadow-[0_28px_40px_-22px_rgba(16,17,42,0.32)] border-t border-[#D8E0EA]/70 origin-top transform-gpu [backface-visibility:hidden] will-change-[opacity,transform] transition-[opacity,transform,visibility] duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
            openMenu
              ? 'opacity-100 translate-y-0 visible pointer-events-auto'
              : 'opacity-0 -translate-y-1.5 invisible pointer-events-none'
          }`}
        >
          {/* Subtle top-right close button for clear desktop dismissal */}
          <button
            type="button"
            onClick={closeAllMenus}
            aria-label="Close menu"
            title="Close menu (Esc)"
            className="absolute top-4 right-4 z-20 inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#D8E0EA] bg-[#F8F9FA]/95 text-[#10112A]/70 hover:bg-[#136EB4] hover:border-[#136EB4] hover:text-[#F8F9FA] transition-colors duration-150 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* PRODUCTS MEGA MENU — Single-column categories with balanced compact height */}
          {renderedMenu === 'products' && (
            <div className="grid grid-cols-[26%_30%_1fr] gap-6 pl-[var(--pp-gutter)] pr-[clamp(64px,5.6vw,96px)] pt-[clamp(20px,1.8vw,34px)] pb-[clamp(24px,2.2vw,42px)] items-start">
              {/* Col 1: Single-column Product categories */}
              <div>
                <ul className="space-y-[clamp(7px,0.6vw,11px)]">
                  {NAVIGATION.products.map((cat) => {
                    const active = activeProdCat === cat.name;
                    return (
                      <li key={cat.name}>
                        <Link
                          href={cat.href}
                          onNavigate={closeAllMenus}
                          onMouseEnter={() =>
                            handleRestUpdate(() => {
                              setActiveProdCat(cat.name);
                              setActiveLineName(null);
                              crossfadePhoto(cat.photo);
                            })
                          }
                          onFocus={() => {
                            setActiveProdCat(cat.name);
                            setActiveLineName(null);
                            crossfadePhoto(cat.photo);
                          }}
                          className={`group inline-flex items-center gap-2 text-[clamp(16px,1.1vw,21px)] font-semibold leading-tight transition-colors ${
                            active ? 'text-[#2490E3]' : 'text-[#10112A] hover:text-[#2490E3]'
                          }`}
                        >
                          <span>{cat.name}</span>
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 transition-opacity ${
                              active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-3.5 pt-2.5 border-t border-[#D8E0EA]">
                  <Link
                    href="/products/"
                    onNavigate={closeAllMenus}
                    className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3]"
                  >
                    View all collections →
                  </Link>
                </div>
              </div>

              {/* Col 2: Sub-lines for selected category (or quick actions) */}
              <div>
                {selectedProdCatObj.lines && selectedProdCatObj.lines.length > 0 ? (
                  <>
                    <p className="text-xs font-semibold text-[#136EB4] mb-2.5">
                      {selectedProdCatObj.name} Series
                    </p>
                    <ul className="space-y-[clamp(6px,0.5vw,10px)]">
                      {selectedProdCatObj.lines.map((line) => {
                        const isLineActive = activeLineName === line.name;
                        return (
                          <li key={line.name}>
                            <Link
                              href={line.href}
                              onNavigate={closeAllMenus}
                              onMouseEnter={() =>
                                handleRestUpdate(() => setActiveLineName(line.name))
                              }
                              onFocus={() => setActiveLineName(line.name)}
                              className={`inline-flex items-center gap-1.5 text-[clamp(15px,0.94vw,18px)] font-medium leading-snug transition-colors ${
                                isLineActive
                                  ? 'text-[#2490E3]'
                                  : 'text-[#10112A] hover:text-[#2490E3]'
                              }`}
                            >
                              <span>{line.name}</span>
                              <ChevronRight
                                className={`w-4 h-4 transition-opacity ${
                                  isLineActive ? 'opacity-100' : 'opacity-0'
                                }`}
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="mt-3.5 pt-2.5 border-t border-[#D8E0EA]">
                      <Link
                        href="/configure/?category=aluminum"
                        onNavigate={closeAllMenus}
                        className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3]"
                      >
                        Design Your {selectedProdCatObj.name} Podium →
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-[#10112A]/75 leading-relaxed max-w-xs">
                      Explore our {selectedProdCatObj.name.toLowerCase()} range, designed and
                      built in Canada with custom branding and AV integration options.
                    </p>
                    <div className="flex flex-col items-start gap-2">
                      <Link
                        href={selectedProdCatObj.href}
                        onNavigate={closeAllMenus}
                        className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3]"
                      >
                        Shop {selectedProdCatObj.name} →
                      </Link>
                      <Link
                        href={
                          selectedProdCatObj.href === '/wood/'
                            ? '/configure/?category=wood'
                            : selectedProdCatObj.href === '/acrylic/'
                              ? '/configure/?category=acrylic'
                              : selectedProdCatObj.href === '/digital/'
                                ? '/configure/?category=digital'
                                : selectedProdCatObj.href === '/accessible/'
                                  ? '/configure/?category=accessible'
                                  : '/configure/'
                        }
                        onNavigate={closeAllMenus}
                        className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3]"
                      >
                        Design Your Own Podium →
                      </Link>
                      <Link
                        href="/find-your-podium/"
                        onNavigate={closeAllMenus}
                        className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3]"
                      >
                        Use the Product Finder →
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Col 3: Preview photo OR Line product grid */}
              <div className="justify-self-end w-full max-w-[clamp(320px,24vw,460px)]">
                {lineProductCards.length > 0 ? (
                  <div>
                    <div className="grid grid-cols-3 gap-2.5">
                      {lineProductCards.map((prod) => (
                        <Link
                          key={prod.sku}
                          href={prod.href}
                          onNavigate={closeAllMenus}
                          className="flex flex-col items-center gap-1.5 px-2 py-2.5 bg-[#F8F9FA] rounded-xl hover:ring-2 hover:ring-[#2490E3] transition-all"
                        >
                          <div className="h-[clamp(70px,4.6vw,92px)] flex items-center justify-center">
                            {prod.image ? (
                              <img
                                src={prod.image.url}
                                alt={prod.name}
                                className="max-h-full w-auto object-contain"
                              />
                            ) : (
                              <div className="w-12 h-14 rounded bg-[#EEF2F6]" />
                            )}
                          </div>
                          <span className="text-[12px] font-semibold text-[#136EB4] text-center leading-tight line-clamp-2">
                            {prod.name}
                          </span>
                        </Link>
                      ))}
                    </div>
                    <p className="mt-3 text-xs text-[#10112A]/80">
                      Not sure which lectern fits?{' '}
                      <Link
                        href="/find-your-podium/"
                        onNavigate={closeAllMenus}
                        className="text-[#136EB4] font-semibold hover:underline"
                      >
                        Try our Product Finder
                      </Link>
                    </p>
                  </div>
                ) : (
                  <Link
                    href={selectedProdCatObj.href}
                    onNavigate={closeAllMenus}
                    className="block rounded-[var(--pp-radius)] overflow-hidden aspect-[600/420] bg-[#D8E0EA]"
                  >
                    <img
                      src={megaPhoto}
                      alt={selectedProdCatObj.name}
                      className={`w-full h-full object-cover transition-opacity duration-200 ease-out ${
                        photoFading ? 'opacity-75' : 'opacity-100'
                      }`}
                    />
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* INDUSTRIES MEGA MENU */}
          {renderedMenu === 'industries' && (
            <div className="grid grid-cols-[31%_31%_1fr] gap-6 pl-[var(--pp-gutter)] pr-[clamp(64px,5.6vw,96px)] py-[clamp(16px,1.5vw,26px)] items-start">
              <ul className="space-y-2">
                {NAVIGATION.industries.slice(0, 4).map((ind) => (
                  <li key={ind.href}>
                    <Link
                      href={ind.href}
                      onNavigate={closeAllMenus}
                      onMouseEnter={() => handleRestUpdate(() => crossfadePhoto(ind.photo))}
                      onFocus={() => crossfadePhoto(ind.photo)}
                      className="group inline-flex items-center gap-2 text-[clamp(15px,1.05vw,20px)] font-semibold text-[#10112A] hover:text-[#2490E3] transition-colors leading-snug"
                    >
                      <span>{ind.name}</span>
                      <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </Link>
                  </li>
                ))}
                <li className="pt-2.5 border-t border-[#D8E0EA]">
                  <Link
                    href={NAVIGATION.industriesAllLink.href}
                    onNavigate={closeAllMenus}
                    className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3]"
                  >
                    {NAVIGATION.industriesAllLink.label} →
                  </Link>
                </li>
              </ul>

              <ul className="space-y-2">
                {NAVIGATION.industries.slice(4).map((ind) => (
                  <li key={ind.href}>
                    <Link
                      href={ind.href}
                      onNavigate={closeAllMenus}
                      onMouseEnter={() => handleRestUpdate(() => crossfadePhoto(ind.photo))}
                      onFocus={() => crossfadePhoto(ind.photo)}
                      className="group inline-flex items-center gap-2 text-[clamp(15px,1.05vw,20px)] font-semibold text-[#10112A] hover:text-[#2490E3] transition-colors leading-snug"
                    >
                      <span>{ind.name}</span>
                      <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="justify-self-end w-full max-w-[clamp(290px,22vw,410px)]">
                <Link
                  href="/industries/"
                  onNavigate={closeAllMenus}
                  className="block rounded-[var(--pp-radius)] overflow-hidden aspect-[16/10] bg-[#D8E0EA]"
                >
                  <img
                    src={megaPhoto}
                    alt="Podium Pros Industries"
                    className={`w-full h-full object-cover transition-opacity duration-200 ease-out ${
                      photoFading ? 'opacity-75' : 'opacity-100'
                    }`}
                  />
                </Link>
              </div>
            </div>
          )}

          {/* RESOURCES MEGA MENU */}
          {renderedMenu === 'resources' && (
            <div className="grid grid-cols-[1fr_1fr] gap-8 pl-[var(--pp-gutter)] pr-[clamp(64px,5.6vw,96px)] py-[clamp(16px,1.5vw,26px)] items-start">
              <div>
                <ul className="space-y-2">
                  {NAVIGATION.resources.map((res) => (
                    <li key={res.href}>
                      <Link
                        href={res.href}
                        onNavigate={closeAllMenus}
                        className="group inline-flex items-center gap-2 text-[clamp(15px,1.05vw,20px)] font-semibold text-[#10112A] hover:text-[#2490E3] transition-colors"
                      >
                        <span>{res.name}</span>
                        <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-3.5 pt-2.5 border-t border-[#D8E0EA]">
                  <Link
                    href="/resources/"
                    onNavigate={closeAllMenus}
                    className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3]"
                  >
                    View all resources →
                  </Link>
                </div>
              </div>
              <div className="justify-self-end w-full max-w-[clamp(290px,22vw,410px)]">
                <Link
                  href="/resources/"
                  onNavigate={closeAllMenus}
                  className="block rounded-[var(--pp-radius)] overflow-hidden aspect-[16/10] bg-[#D8E0EA]"
                >
                  <img
                    src="/assets/aistudio/Modern_Office_Meeting_with_PodiumPros_f215cecd.webp"
                    alt="Podium Pros Resources"
                    className="w-full h-full object-cover object-[50%_20%]"
                  />
                </Link>
              </div>
            </div>
          )}

          {/* WHY PODIUM PROS MEGA MENU */}
          {renderedMenu === 'why' && (
            <div className="grid grid-cols-[1fr_1fr] gap-8 pl-[var(--pp-gutter)] pr-[clamp(64px,5.6vw,96px)] py-[clamp(16px,1.5vw,26px)] items-start">
              <ul className="space-y-2">
                {NAVIGATION.whyPodiumPros.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onNavigate={closeAllMenus}
                      className="group inline-flex items-center gap-2 text-[clamp(15px,1.05vw,20px)] font-semibold text-[#10112A] hover:text-[#2490E3] transition-colors"
                    >
                      <span>{item.name}</span>
                      <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  </li>
                ))}
                <li className="pt-2">
                  <Link
                    href="/about-us/"
                    onNavigate={closeAllMenus}
                    className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3]"
                  >
                    About Podium Pros →
                  </Link>
                </li>
              </ul>
              <div className="justify-self-end w-full max-w-[clamp(290px,22vw,410px)]">
                <div className="rounded-[var(--pp-radius)] overflow-hidden aspect-[16/10] bg-[#D8E0EA]">
                  <img
                    src="/images/home/about-banner-poster.webp"
                    alt="Designed and Manufactured in Canada"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* ================= MOBILE DRAWER (<=1100px) ================= */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[70] min-[1101px]:hidden">
          <div
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-[#10112A]/55 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="absolute top-0 right-0 bottom-0 w-full max-w-[390px] bg-[#F8F9FA] text-[#10112A] flex flex-col shadow-2xl"
            style={{
              paddingTop: 'env(safe-area-inset-top, 0px)',
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
            }}
          >
            {/* Top Search + Close */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#D8E0EA] bg-[#EEF2F6]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitSearch(query);
                }}
                className="relative flex-1"
              >
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#10112A]/60" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search podiums & accessories"
                  className="w-full h-10 rounded-full bg-[#F8F9FA] border border-[#D8E0EA] pl-10 pr-4 text-sm text-[#10112A] focus:border-[#2490E3] focus:outline-none"
                />
              </form>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 inline-flex items-center justify-center rounded-full hover:bg-black/5"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Drill-down Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6">
              {drawerView.type === 'root' && (
                <div>
                  <ul className="space-y-1">
                    {[
                      { label: 'Products', next: { type: 'products' } as DrawerView },
                      { label: 'Industries', next: { type: 'industries' } as DrawerView },
                      { label: 'Resources', next: { type: 'resources' } as DrawerView },
                      { label: 'Why Podium Pros', next: { type: 'why' } as DrawerView },
                    ].map((row) => (
                      <li key={row.label}>
                        <button
                          type="button"
                          onClick={() => setDrawerView(row.next)}
                          className="w-full flex items-center justify-between py-3.5 text-[22px] font-semibold text-[#10112A] hover:text-[#136EB4] border-b border-[#D8E0EA]/60"
                        >
                          <span>{row.label}</span>
                          <ChevronRight className="w-5 h-5 text-[#136EB4]" />
                        </button>
                      </li>
                    ))}
                    <li>
                      <Link
                        href="/contact-us/"
                        onNavigate={closeAllMenus}
                        className="w-full flex items-center justify-between py-3.5 text-[22px] font-semibold text-[#10112A] hover:text-[#136EB4] border-b border-[#D8E0EA]/60"
                      >
                        <span>Contact</span>
                      </Link>
                    </li>
                  </ul>

                  <div className="mt-7 space-y-3 text-sm font-medium text-[#136EB4]">
                    <Link
                      href="/faqs/"
                      onNavigate={closeAllMenus}
                      className="block py-1 hover:underline"
                    >
                      Help Centre &amp; FAQs
                    </Link>
                    <Link
                      href="/find-your-podium/"
                      onNavigate={closeAllMenus}
                      className="block py-1 hover:underline"
                    >
                      Find Your Podium
                    </Link>
                    <Link
                      href="/configure/"
                      onNavigate={closeAllMenus}
                      className="block py-1 hover:underline"
                    >
                      Design Your Own Podium
                    </Link>
                    <Link
                      href="/contact-us/"
                      onNavigate={closeAllMenus}
                      className="block py-1 hover:underline"
                    >
                      Contact us
                    </Link>
                  </div>
                </div>
              )}

              {drawerView.type === 'products' && (
                <div>
                  <button
                    type="button"
                    onClick={() => setDrawerView({ type: 'root' })}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] mb-5"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>
                  <p className="text-xs font-semibold text-[#10112A]/60 mb-2">Products</p>
                  <ul className="space-y-1">
                    {NAVIGATION.products.map((cat) => (
                      <li key={cat.name}>
                        {cat.lines && cat.lines.length > 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setDrawerView({ type: 'product-cat', catName: cat.name })
                            }
                            className="w-full flex items-center justify-between py-3 text-lg font-semibold border-b border-[#D8E0EA]/60"
                          >
                            <span>{cat.name}</span>
                            <ChevronRight className="w-5 h-5 text-[#136EB4]" />
                          </button>
                        ) : (
                          <Link
                            href={cat.href}
                            onNavigate={closeAllMenus}
                            className="block py-3 text-lg font-semibold border-b border-[#D8E0EA]/60 hover:text-[#136EB4]"
                          >
                            {cat.name}
                          </Link>
                        )}
                      </li>
                    ))}
                    <li className="pt-4">
                      <Link
                        href="/products/"
                        onNavigate={closeAllMenus}
                        className="text-sm font-semibold text-[#136EB4]"
                      >
                        View all products →
                      </Link>
                    </li>
                  </ul>
                </div>
              )}

              {drawerView.type === 'product-cat' && (() => {
                const cat = NAVIGATION.products.find((c) => c.name === drawerView.catName);
                if (!cat) return null;
                return (
                  <div>
                    <button
                      type="button"
                      onClick={() => setDrawerView({ type: 'products' })}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] mb-5"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Back to Products
                    </button>
                    <Link
                      href={cat.href}
                      onNavigate={closeAllMenus}
                      className="block text-xl font-bold text-[#136EB4] mb-4"
                    >
                      View all {cat.name} →
                    </Link>
                    <ul className="space-y-1">
                      {cat.lines?.map((line) => (
                        <li key={line.name}>
                          <Link
                            href={line.href}
                            onNavigate={closeAllMenus}
                            className="block py-3 text-base font-medium border-b border-[#D8E0EA]/60 hover:text-[#136EB4]"
                          >
                            {line.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })()}

              {drawerView.type === 'industries' && (
                <div>
                  <button
                    type="button"
                    onClick={() => setDrawerView({ type: 'root' })}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] mb-5"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>
                  <ul className="space-y-1">
                    {NAVIGATION.industries.map((ind) => (
                      <li key={ind.href}>
                        <Link
                          href={ind.href}
                          onNavigate={closeAllMenus}
                          className="block py-3 text-base font-semibold border-b border-[#D8E0EA]/60 hover:text-[#136EB4]"
                        >
                          {ind.name}
                        </Link>
                      </li>
                    ))}
                    <li className="pt-4">
                      <Link
                        href="/industries/"
                        onNavigate={closeAllMenus}
                        className="text-sm font-semibold text-[#136EB4]"
                      >
                        View all industries →
                      </Link>
                    </li>
                  </ul>
                </div>
              )}

              {drawerView.type === 'resources' && (
                <div>
                  <button
                    type="button"
                    onClick={() => setDrawerView({ type: 'root' })}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] mb-5"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>
                  <ul className="space-y-1">
                    {NAVIGATION.resources.map((r) => (
                      <li key={r.href}>
                        <Link
                          href={r.href}
                          onNavigate={closeAllMenus}
                          className="block py-3 text-lg font-semibold border-b border-[#D8E0EA]/60 hover:text-[#136EB4]"
                        >
                          {r.name}
                        </Link>
                      </li>
                    ))}
                    <li className="pt-4">
                      <Link
                        href="/resources/"
                        onNavigate={closeAllMenus}
                        className="text-sm font-semibold text-[#136EB4]"
                      >
                        View all resources →
                      </Link>
                    </li>
                  </ul>
                </div>
              )}

              {drawerView.type === 'why' && (
                <div>
                  <button
                    type="button"
                    onClick={() => setDrawerView({ type: 'root' })}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] mb-5"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>
                  <ul className="space-y-1">
                    {NAVIGATION.whyPodiumPros.map((w) => (
                      <li key={w.href}>
                        <Link
                          href={w.href}
                          onNavigate={closeAllMenus}
                          className="block py-3 text-lg font-semibold border-b border-[#D8E0EA]/60 hover:text-[#136EB4]"
                        >
                          {w.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Mobile Drawer Bottom Bar */}
            <div className="px-5 py-3.5 bg-[#EEF2F6] border-t border-[#D8E0EA] flex items-center justify-between gap-2">
              <img
                src={GLOBAL_CONTENT.brand.logoOnLight}
                alt="Podium Pros"
                className="h-7 w-auto object-contain"
              />
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleCurrency}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F8F9FA] border border-[#D8E0EA] text-xs font-semibold"
                >
                  {currency === 'CAD' ? <CanadaFlag /> : <UsFlag />}
                  <span>{currency}</span>
                </button>
                <a
                  href="tel:+18557396745"
                  aria-label="Call Podium Pros"
                  className="w-9 h-9 rounded-full bg-[#F8F9FA] border border-[#D8E0EA] flex items-center justify-center text-[#136EB4]"
                >
                  <Phone className="w-4 h-4" />
                </a>
                <Link
                  href="/login/"
                  onNavigate={closeAllMenus}
                  aria-label="Account"
                  className="w-9 h-9 rounded-full bg-[#F8F9FA] border border-[#D8E0EA] flex items-center justify-center text-[#136EB4]"
                >
                  <User className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setCartOpen(true);
                  }}
                  aria-label="Cart"
                  className="relative w-9 h-9 rounded-full bg-[#136EB4] text-[#F8F9FA] flex items-center justify-center"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#10112A] text-[10px] font-bold flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
