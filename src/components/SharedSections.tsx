import React, { useState, useRef, useEffect } from 'react';
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Scale,
  ShoppingBag,
  Bluetooth,
  ArrowDown,
  ArrowUp,
} from 'lucide-react';
import globalData from '../data/global.json';
import homeData from '../data/home.json';
import { useStore } from '../context/StoreContext';
import { assetUrl, CatalogItem, formatStartingPrice } from '../utils/catalog';

/* ================= PageHero (Collections & Industries) ================= */
export function PageHero({
  eyebrow,
  title,
  image,
  buttonLabel = 'Design Your Own',
  buttonHref = '/configure/',
}: {
  eyebrow?: string;
  title: string;
  image: string;
  buttonLabel?: string;
  buttonHref?: string;
}) {
  const { navigate } = useStore();
  return (
    <section
      className="relative w-full overflow-hidden bg-[#10112A] text-[#F8F9FA]"
      style={{
        height: 'clamp(380px, 34.3vw, 640px)',
        marginTop: 'var(--pp-header-h)',
      }}
    >
      <img
        src={assetUrl(image)}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,17,42,0.68) 0%, rgba(16,17,42,0.38) 45%, rgba(16,17,42,0) 75%)',
        }}
      />
      <div className="relative z-10 h-full pp-inset flex flex-col justify-end pb-10 sm:pb-14">
        {eyebrow && (
          <div className="text-[20px] sm:text-[26px] font-medium text-[#F8F9FA]/90 mb-2">
            {eyebrow}
          </div>
        )}
        <h1 className="pp-t57 text-[#F8F9FA] max-w-[18ch]">{title}</h1>
        {buttonLabel && (
          <div className="mt-6">
            <button
              type="button"
              onClick={() => navigate(buttonHref)}
              className="pp-btn-primary"
            >
              {buttonLabel}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ================= UspRow ("Why Podium Pros" 5-Icon Row) ================= */
export function UspRow() {
  return (
    <section className="pp-inset py-16 lg:py-24">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 lg:gap-8 text-center">
        {globalData.usps.map((usp) => (
          <div key={usp.title} className="flex flex-col items-center">
            <img
              src={assetUrl(usp.icon)}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-14 sm:h-16 lg:h-20 w-auto object-contain mb-4"
            />
            <h3 className="text-[16px] lg:text-[19px] font-semibold text-[#10112A]">
              {usp.title}
            </h3>
            <p className="mt-1.5 text-[14px] lg:text-[16px] text-[#10112A]/75 leading-relaxed max-w-[24ch]">
              {usp.text}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ================= TrustedGrid (25 Partners — Photo first, Logo on hover/tap) ================= */
export function TrustedGrid({
  title = 'Trusted By Organizations Worldwide',
  subtitle = 'Delivering tailored podium solutions to stages of every scale.',
}: {
  title?: string;
  subtitle?: string;
}) {
  const items = homeData.trusted.items;
  const [expanded, setExpanded] = useState(false);
  const [perRow, setPerRow] = useState(7);
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  useEffect(() => {
    const updateCols = () => {
      if (window.innerWidth <= 700) setPerRow(3);
      else if (window.innerWidth <= 1100) setPerRow(5);
      else setPerRow(7);
    };
    updateCols();
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  const initialCount = perRow * 2;
  const visibleItems = expanded ? items : items.slice(0, initialCount);
  const remaining = Math.max(0, items.length - initialCount);

  return (
    <section className="pp-gutter pt-16 lg:pt-28 text-center">
      <h2 className="pp-t45 text-[#10112A]">{title}</h2>
      <p className="pp-t25 text-[#136EB4] mt-3 max-w-3xl mx-auto">{subtitle}</p>

      <ul className="mt-10 lg:mt-14 max-w-[1816px] mx-auto grid grid-cols-3 min-[701px]:grid-cols-5 min-[1101px]:grid-cols-7 gap-2.5 sm:gap-3">
        {visibleItems.map((partner, idx) => {
          const isOpen = openIdx === idx;
          return (
            <li key={partner.name}>
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-label={`${partner.name} — reveal partner logo`}
                className="group relative w-full aspect-square pp-radius overflow-hidden bg-[#EEF2F6] text-center focus-visible:ring-2 focus-visible:ring-[#2490E3]"
              >
                <img
                  src={assetUrl(partner.photo)}
                  alt={partner.photoAlt || partner.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 ${
                    isOpen ? 'scale-105' : 'group-hover:scale-105 group-focus-visible:scale-105'
                  }`}
                />
                <div
                  className={`absolute inset-0 z-10 flex items-center justify-center p-[16%] bg-[#F8F9FA]/96 transition-opacity duration-300 ${
                    isOpen
                      ? 'opacity-100'
                      : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                  }`}
                >
                  {partner.logo ? (
                    <img
                      src={assetUrl(partner.logo)}
                      alt={partner.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="max-w-full max-h-full w-auto h-auto object-contain"
                    />
                  ) : (
                    <span className="text-xs sm:text-sm font-semibold text-[#10112A] leading-snug">
                      {partner.name}
                    </span>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {!expanded && remaining > 0 && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="pp-btn-outline"
          >
            Load More ({remaining})
          </button>
        </div>
      )}
    </section>
  );
}

/* ================= Testimonials (Google Reviews Block) ================= */
export function Testimonials() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { reviews } = homeData;

  const scrollTrack = (dir: -1 | 1) => {
    trackRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <section className="mt-16 lg:mt-28 py-12 lg:py-16 pp-gutter bg-[#FCFCFD] border-y border-[#EEF2F6]">
      <h2 className="pp-t45 text-center text-[#10112A]">{reviews.title}</h2>

      <div className="mt-10 max-w-[1380px] mx-auto flex flex-col lg:flex-row items-center justify-center gap-8">
        {/* Google Reviews Summary */}
        <div className="w-full lg:w-[230px] shrink-0 text-center lg:text-left">
          <div className="text-lg font-semibold text-[#10112A]">{reviews.summary.name}</div>
          <div className="mt-1 flex items-center justify-center lg:justify-start gap-2">
            <span className="text-lg font-bold text-[#E7711B] tabular-nums">
              {reviews.summary.score}
            </span>
            <span className="text-[#F6B500] tracking-wider text-base" aria-label="5 out of 5 stars">
              ★★★★★
            </span>
          </div>
          <div className="text-sm text-[#10112A]/65 mt-0.5">{reviews.summary.count}</div>
          <div className="text-xs text-[#10112A]/50 mt-0.5">powered by Google</div>
          <a
            href={reviews.summary.cta}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-3 px-4 py-1.5 rounded-full bg-[#2490E3] hover:bg-[#136EB4] text-white text-xs font-semibold transition-colors"
          >
            review us on Google
          </a>
        </div>

        {/* Review Cards Carousel */}
        <div className="flex items-center gap-3 w-full lg:flex-1 min-w-0">
          <button
            type="button"
            onClick={() => scrollTrack(-1)}
            aria-label="Previous testimonial"
            className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-[#D8E0EA] text-[#136EB4] hover:bg-[#EEF2F6] items-center justify-center shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={trackRef}
            className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1 flex-1"
          >
            {reviews.items.map((rev) => (
              <article
                key={rev.name}
                className="snap-start shrink-0 w-[290px] sm:w-[320px] flex-1 bg-white border border-[#EEF2F6] rounded-xl p-5 text-left shadow-[0_6px_20px_-14px_rgba(16,17,42,0.16)]"
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold text-sm shrink-0"
                    style={{ backgroundColor: rev.avatarColor }}
                  >
                    {rev.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#136EB4] leading-tight">
                      {rev.name}
                    </div>
                    <div className="text-xs text-[#10112A]/50">{rev.when}</div>
                  </div>
                </div>
                <div className="text-[#F6B500] text-sm tracking-widest mb-2" aria-hidden="true">
                  ★★★★★
                </div>
                <p className="text-sm text-[#10112A]/85 leading-relaxed">{rev.text}</p>
              </article>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollTrack(1)}
            aria-label="Next testimonial"
            className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-[#D8E0EA] text-[#136EB4] hover:bg-[#EEF2F6] items-center justify-center shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ================= FAQGrid (3 Cards — Light or Blue Variant) ================= */
export function FAQGrid({
  items,
  variant = 'light',
  title = 'Frequently Asked Questions',
}: {
  items: Array<{ q: string; a: string }>;
  variant?: 'light' | 'blue';
  title?: string;
}) {
  const isBlue = variant === 'blue';
  return (
    <section className="pp-inset pt-16 lg:pt-24">
      <h2 className="pp-t45 text-[#10112A] mb-8 lg:mb-12">{title}</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6">
        {items.slice(0, 3).map((faq) => (
          <div
            key={faq.q}
            className={`pp-radius p-7 lg:p-10 flex flex-col justify-between ${
              isBlue ? 'bg-[#136EB4] text-[#F8F9FA]' : 'bg-[#EEF2F6] text-[#10112A]'
            }`}
          >
            <h3
              className={`text-[20px] lg:text-[24px] font-medium leading-snug ${
                isBlue ? 'text-[#F8F9FA]' : 'text-[#10112A]'
              }`}
            >
              {faq.q}
            </h3>
            <p
              className={`mt-4 text-[15px] lg:text-[17px] leading-relaxed ${
                isBlue ? 'text-[#F8F9FA]/90' : 'text-[#10112A]/80'
              }`}
            >
              {faq.a}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ================= ProductCard ================= */
export function ProductCard({ item }: { item: CatalogItem }) {
  const { navigate, currency, addToCart, toggleCompare, compareList } = useStore();
  const [imgError, setImgError] = useState(false);
  const isComparing = compareList.some((p) => p.id === item.id);

  return (
    <article className="group relative bg-[#EEF2F6] pp-radius p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 hover:ring-2 hover:ring-[#2490E3]">
      {/* Top Row: Clean unboxed collection tag + Compare button */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="inline-block bg-[#F8F9FA] text-[#10112A] text-xs font-semibold px-3 py-1 rounded-md">
          {item.tag}
        </span>
        {item.kind === 'podium' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleCompare(item);
            }}
            title={isComparing ? 'Remove from Compare' : 'Compare this podium'}
            className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md transition-colors ${
              isComparing
                ? 'bg-[#136EB4] text-white'
                : 'text-[#10112A]/65 hover:text-[#136EB4] hover:bg-[#F8F9FA]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>{isComparing ? 'Comparing' : 'Compare'}</span>
          </button>
        )}
      </div>

      {/* Product Image — bottom aligned ~260px tall */}
      <button
        type="button"
        onClick={() => navigate(item.href)}
        className="w-full h-[230px] sm:h-[260px] flex items-end justify-center py-3 focus-visible:outline-none"
      >
        {item.image?.url && !imgError ? (
          <img
            src={item.image.url}
            alt={item.image.altText || item.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="max-h-full max-w-[88%] object-contain mix-blend-multiply transition-transform duration-300 group-hover:-translate-y-1"
          />
        ) : (
          <div className="w-full h-full rounded-xl bg-[#F8F9FA] border border-dashed border-[#D8E0EA] flex items-center justify-center text-sm font-medium text-[#136EB4]">
            Photo coming soon
          </div>
        )}
      </button>

      {/* Details & Quick Actions */}
      <div className="mt-4 pt-3 border-t border-[#D8E0EA]/80 flex items-end justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(item.href)}
          className="text-left min-w-0 flex-1"
        >
          <h3 className="text-[19px] sm:text-[22px] font-medium text-[#136EB4] group-hover:text-[#2490E3] leading-snug transition-colors">
            {item.name}
          </h3>
          <div className="mt-1 text-[15px] sm:text-[16px] font-semibold text-[#10112A] tabular-nums">
            {formatStartingPrice(item, currency)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => addToCart({ item, quantity: 1 })}
          aria-label={`Add ${item.name} to quote cart`}
          title="Add to Quote & Cart"
          className="w-10 h-10 rounded-full bg-[#F8F9FA] text-[#136EB4] hover:bg-[#136EB4] hover:text-white flex items-center justify-center shrink-0 transition-colors border border-[#D8E0EA]"
        >
          <ShoppingBag className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
}

/* ================= ConfiguratorTile (Spans 2 columns after 4th card) ================= */
export function ConfiguratorTile({ image }: { image: string }) {
  const { navigate } = useStore();
  return (
    <div className="relative md:col-span-2 pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] min-h-[340px] flex flex-col justify-end p-7 sm:p-10 group">
      <img
        src={assetUrl(image)}
        alt="Custom podium configurator"
        loading="lazy"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,17,42,0.82) 0%, rgba(16,17,42,0.5) 55%, rgba(16,17,42,0.12) 100%)',
        }}
      />
      <div className="relative z-10 max-w-lg">
        <h3 className="pp-t35 text-[#F8F9FA]">
          Create a podium as distinctive as your brand.
        </h3>
        <p className="mt-2 text-[18px] sm:text-[21px] text-[#F8F9FA]/90">
          Try our configurator
        </p>
        <div className="mt-5">
          <button
            type="button"
            onClick={() => navigate('/configure/')}
            className="pp-btn-light"
          >
            Build Your Podium
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= ProductGrid (ConfiguratorTile after 4th card, Show All after 10) ================= */
export function ProductGrid({
  products,
  configuratorImage,
  initialLimit = 10,
}: {
  products: CatalogItem[];
  configuratorImage?: string;
  initialLimit?: number;
}) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? products : products.slice(0, initialLimit);
  const insertAt = Math.min(4, visible.length);

  if (products.length === 0) {
    return (
      <div className="rounded-2xl bg-[#EEF2F6] p-12 text-center">
        <p className="text-lg font-semibold text-[#10112A]">No matching items in this filter.</p>
        <p className="text-sm text-[#10112A]/70 mt-1">Try selecting another tab or browsing all collections.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 min-[1101px]:grid-cols-3 gap-5 lg:gap-6">
        {visible.slice(0, insertAt).map((item) => (
          <ProductCard key={item.id} item={item} />
        ))}
        {configuratorImage && <ConfiguratorTile image={configuratorImage} />}
        {visible.slice(insertAt).map((item) => (
          <ProductCard key={item.id} item={item} />
        ))}
      </div>

      {!showAll && products.length > initialLimit && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="pp-btn-primary"
          >
            Show All {products.length}
          </button>
        </div>
      )}
    </div>
  );
}

/* ================= FeatureCards (4 Staggered Flip Cards — Mobile stacks 1, 2, 3, 4) ================= */
export function FeatureCards({
  cards,
}: {
  cards: Array<{ title: string; text: string; photo: string }>;
}) {
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const toggle = (i: number) => setFlipped((prev) => ({ ...prev, [i]: !prev[i] }));

  // Staggered heights on desktop: left col = [0 (short), 2 (tall)], right col = [1 (tall), 3 (short)]
  // On mobile (<700px): single column in strict order 1, 2, 3, 4!
  const renderCard = (card: { title: string; text: string; photo: string }, idx: number, tall: boolean) => {
    const isFlipped = !!flipped[idx];
    const isBright = idx % 2 === 0;
    return (
      <button
        key={card.title}
        type="button"
        aria-pressed={isFlipped}
        onClick={() => toggle(idx)}
        className={`relative w-full text-left pp-radius overflow-hidden transition-colors p-7 sm:p-9 flex flex-col justify-between ${
          tall ? 'min-h-[300px] sm:min-h-[380px]' : 'min-h-[260px] sm:min-h-[300px]'
        } ${isBright ? 'bg-[#2490E3] text-[#F8F9FA]' : 'bg-[#136EB4] text-[#F8F9FA]'}`}
      >
        {/* Photo overlay when flipped */}
        <img
          src={assetUrl(card.photo)}
          alt={card.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
            isFlipped ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
        {isFlipped && (
          <div className="absolute inset-0 bg-gradient-to-t from-[#10112A]/70 via-transparent to-transparent" />
        )}

        <div className={`relative z-10 transition-opacity duration-200 ${isFlipped ? 'opacity-0' : 'opacity-100'}`}>
          <h3 className="pp-t30 font-medium text-[#F8F9FA]">{card.title}</h3>
          <p className="mt-3 text-[16px] sm:text-[18px] text-[#F8F9FA]/92 leading-relaxed">
            {card.text}
          </p>
        </div>

        <div className="relative z-10 flex items-end justify-between mt-6">
          <span
            className={`text-sm font-semibold text-[#F8F9FA] transition-opacity ${
              isFlipped ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {card.title}
          </span>
          <span
            aria-hidden="true"
            className="w-11 h-11 rounded-full bg-[#F8F9FA] text-[#136EB4] flex items-center justify-center shrink-0 shadow-md"
          >
            <Plus
              className={`w-5 h-5 transition-transform duration-200 ${
                isFlipped ? 'rotate-45' : 'rotate-0'
              }`}
            />
          </span>
        </div>
      </button>
    );
  };

  return (
    <section className="pp-inset pt-10 lg:pt-14">
      {/* Mobile strict 1, 2, 3, 4 stack */}
      <div className="grid grid-cols-1 gap-4 min-[701px]:hidden">
        {cards.map((c, i) => renderCard(c, i, false))}
      </div>

      {/* Desktop / Tablet 2 staggered columns */}
      <div className="hidden min-[701px]:grid grid-cols-2 gap-6 items-start">
        <div className="space-y-6">
          {cards[0] && renderCard(cards[0], 0, false)}
          {cards[2] && renderCard(cards[2], 2, true)}
        </div>
        <div className="space-y-6">
          {cards[1] && renderCard(cards[1], 1, true)}
          {cards[3] && renderCard(cards[3], 3, false)}
        </div>
      </div>
    </section>
  );
}

/* ================= PhotoCarousel (Spotlight) ================= */
export function SpotlightCarousel({
  title,
  text,
  photos,
}: {
  title: string;
  text: string;
  photos: string[];
}) {
  const { navigate } = useStore();
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (dir: -1 | 1) => {
    trackRef.current?.scrollBy({ left: dir * 440, behavior: 'smooth' });
  };

  return (
    <section className="pt-16 lg:pt-24">
      <div className="pp-inset flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="max-w-3xl">
          <h2 className="pp-t45 text-[#10112A]">{title}</h2>
          <p className="pp-t20 text-[#10112A]/80 mt-3">{text}</p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Scroll spotlight left"
            className="w-11 h-11 rounded-full bg-[#EEF2F6] hover:bg-[#D8E0EA] text-[#136EB4] flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Scroll spotlight right"
            className="w-11 h-11 rounded-full bg-[#EEF2F6] hover:bg-[#D8E0EA] text-[#136EB4] flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="mt-8 flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
        style={{ paddingLeft: 'var(--pp-inset)', paddingRight: 'var(--pp-gutter)' }}
      >
        {photos.map((photo, idx) => (
          <div
            key={`${photo}-${idx}`}
            className="snap-start shrink-0 w-[300px] sm:w-[420px] lg:w-[480px] aspect-[4/3] relative pp-radius overflow-hidden bg-[#EEF2F6] group"
          >
            <img
              src={assetUrl(photo)}
              alt={`${title} showcase ${idx + 1}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#10112A]/75 to-transparent flex justify-end">
              <button
                type="button"
                onClick={() => navigate('/configure/')}
                className="pp-btn-light text-xs sm:text-sm py-2 px-4"
              >
                Build This Lectern
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ================= HeightAdjuster (Accessible Collection — Exact Kasia SVG) ================= */
export function HeightAdjuster({
  title,
  text,
  specs,
}: {
  title: string;
  text: string;
  specs: Array<{ value: string; title: string; text: string }>;
}) {
  const [height, setHeight] = useState(34);
  const d = (height - 27) * 5;

  return (
    <section className="pp-inset pt-16 lg:pt-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Copy & 3 Specs */}
        <div className="lg:col-span-6 space-y-6">
          <h2 className="pp-t45 text-[#10112A]">{title}</h2>
          <p className="pp-t20 text-[#10112A]/80">{text}</p>

          <div className="pt-2 divide-y divide-[#D8E0EA]">
            {specs.map((sp) => (
              <div key={sp.title} className="py-4 flex items-center gap-5">
                <div className="w-28 shrink-0 text-xl sm:text-2xl font-bold text-[#136EB4] tabular-nums flex items-center">
                  {sp.value.includes('Bluetooth') ? (
                    <Bluetooth className="w-7 h-7 text-[#136EB4]" />
                  ) : (
                    sp.value
                  )}
                </div>
                <div>
                  <div className="text-base sm:text-lg font-semibold text-[#10112A]">
                    {sp.title}
                  </div>
                  <div className="text-sm text-[#10112A]/75">{sp.text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Interactive Motorized Lectern SVG Diagram */}
        <div className="lg:col-span-6">
          <div className="pp-radius bg-white border border-[#D8E0EA] p-5 sm:p-7 shadow-[0_12px_30px_-18px_rgba(16,17,42,0.16)]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 340 260"
              className="w-full h-auto block"
              role="img"
              aria-label={`Motorized lectern height diagram set to ${height} inches`}
            >
              <rect width="340" height="260" fill="#FFFFFF" />
              <ellipse cx="161" cy="234" rx="85" ry="7" fill="#EEF2F6" />
              <path
                d="M75 46 H245 M75 111 H245"
                stroke="#D8E0EA"
                strokeDasharray="4 4"
                strokeWidth="1.2"
              />
              <g fill="#136EB4" fontFamily="Montserrat, Arial, sans-serif" fontSize="10" fontWeight="600">
                <text x="16" y="49">40″ max</text>
                <text x="16" y="114">27″ min</text>
              </g>
              <rect
                x="99"
                y="224"
                width="125"
                height="7"
                rx="2"
                fill="#D8E0EA"
                stroke="#136EB4"
                strokeWidth="0.7"
              />
              <circle cx="112" cy="233" r="4" fill="#136EB4" />
              <circle cx="212" cy="233" r="4" fill="#136EB4" />
              <rect x="113" y="125" width="10" height="99" fill="#D8E0EA" />
              <rect x="201" y="125" width="10" height="99" fill="#D8E0EA" />

              {/* Telescoping inner columns */}
              <rect x="116" y={123 - d} width="7" height={28 + d} fill="#136EB4" />
              <rect x="201" y={123 - d} width="7" height={28 + d} fill="#136EB4" />

              {/* Front panel */}
              <rect x="124" y={123 - d} width="76" height={101 + d} fill="#D8E0EA" />
              <rect x="129" y={128 - d} width="66" height={91 + d} fill="#EEF2F6" />

              {/* Reading surface top */}
              <path d={`M91 ${111 - d} H229 L238 ${123 - d} H82Z`} fill="#136EB4" />

              {/* Live measurement bracket */}
              <path
                d={`M259 ${117 - d} H269 M264 ${117 - d} V225 M259 225 H269`}
                fill="none"
                stroke="#136EB4"
                strokeWidth="1.4"
              />
              <text
                x="278"
                y={173 - d / 2}
                fontFamily="Montserrat, Arial, sans-serif"
                fontSize="16"
                fontWeight="700"
                fill="#136EB4"
              >
                {height}″
              </text>
            </svg>

            <div className="mt-4 rounded-xl bg-[#EEF2F6] p-5">
              <div className="flex items-center justify-between">
                <label htmlFor="pp-height-slider" className="text-sm font-semibold text-[#136EB4]">
                  Adjust podium height
                </label>
                <output
                  htmlFor="pp-height-slider"
                  className="text-2xl font-bold text-[#136EB4] tabular-nums"
                >
                  {height}″
                </output>
              </div>
              <input
                id="pp-height-slider"
                type="range"
                min={27}
                max={40}
                step={1}
                value={height}
                aria-valuetext={`${height} inches`}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full mt-3 accent-[#136EB4] cursor-pointer"
              />
              <div className="flex justify-between text-xs font-semibold text-[#136EB4]/75 mt-1 tabular-nums">
                <span>27″ Seated</span>
                <span>40″ Standing</span>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                <button
                  type="button"
                  disabled={height <= 27}
                  onClick={() => setHeight((h) => Math.max(27, h - 1))}
                  className="py-2.5 px-4 rounded-lg border border-[#136EB4] bg-white text-[#136EB4] font-semibold text-sm flex items-center justify-center gap-1.5 disabled:opacity-45 hover:bg-[#DCE8F3] transition-colors"
                >
                  <ArrowDown className="w-4 h-4" />
                  <span>Lower</span>
                </button>
                <button
                  type="button"
                  disabled={height >= 40}
                  onClick={() => setHeight((h) => Math.min(40, h + 1))}
                  className="py-2.5 px-4 rounded-lg bg-[#136EB4] text-white font-semibold text-sm flex items-center justify-center gap-1.5 disabled:opacity-45 hover:bg-[#2490E3] transition-colors"
                >
                  <ArrowUp className="w-4 h-4" />
                  <span>Raise</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
