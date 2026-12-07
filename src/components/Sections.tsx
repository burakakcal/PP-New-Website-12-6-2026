import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Info, Plus, Star } from 'lucide-react';
import { GLOBAL_CONTENT, HOME_CONTENT } from '../lib/catalog';
import { Link } from './Link';

/* ================= PageHero (Collections & Industries) ================= */
interface PageHeroProps {
  title: string;
  eyebrow?: string;
  image: string;
  buttonLabel?: string;
  buttonHref?: string;
  titleMaxWidth?: string;
}

export const PageHero: React.FC<PageHeroProps> = ({
  title,
  eyebrow,
  image,
  buttonLabel = 'Design Your Own Podium',
  buttonHref = '/configure/',
  titleMaxWidth = 'max-w-[15.5ch]',
}) => {
  return (
    <section
      className="relative w-full overflow-hidden bg-[#10112A] text-[#F8F9FA]"
      style={{
        height: 'clamp(380px, 34.3vw, 660px)',
        marginTop: 'var(--pp-header-h)',
      }}
    >
      <img
        src={image}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,17,42,0.58) 0%, rgba(16,17,42,0.22) 46%, rgba(16,17,42,0) 72%)',
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-end pp-inset pb-[clamp(48px,5.5vw,110px)]">
        {eyebrow && (
          <p className="text-pp-30 font-medium text-[#F8F9FA]/95 mb-[clamp(6px,0.6vw,12px)]">
            {eyebrow}
          </p>
        )}
        <h1 className={`text-pp-hero-57 font-semibold leading-[1.2] ${titleMaxWidth}`}>
          {title}
        </h1>
        {buttonLabel && (
          <div className="mt-[clamp(20px,1.9vw,36px)]">
            <Link href={buttonHref} className="pp-btn-primary">
              {buttonLabel}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

/* ================= UspRow ("Why Podium Pros") ================= */
export const UspRow: React.FC = () => {
  return (
    <section className="pp-inset py-[clamp(48px,5.2vw,96px)]">
      <h2 className="text-pp-45 font-semibold text-[#10112A] text-center mb-[clamp(30px,3.2vw,56px)] pp-balance">
        Why Podium Pros
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-x-6 gap-y-10">
        {GLOBAL_CONTENT.usps.map((usp) => (
          <div key={usp.title} className="flex flex-col items-center text-center">
            <img
              src={usp.icon}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="w-[68px] h-[68px] sm:w-[80px] sm:h-[80px] object-contain mb-4"
            />
            <h3 className="text-pp-20 font-semibold text-[#10112A] leading-snug mb-2">
              {usp.title}
            </h3>
            <p className="text-pp-18 text-[#10112A]/75 leading-relaxed">
              {usp.text}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

/* ================= TrustedGrid (25 Partners, Photo -> Logo on Hover/Tap) ================= */
export const TrustedGrid: React.FC<{ title?: string }> = ({
  title = HOME_CONTENT.trusted.title,
}) => {
  const items = HOME_CONTENT.trusted.items;
  const [expanded, setExpanded] = useState(false);
  const [activeTapIdx, setActiveTapIdx] = useState<number | null>(null);
  const [cols, setCols] = useState(7);

  useEffect(() => {
    const calcCols = () => {
      const w = window.innerWidth;
      if (w <= 700) setCols(3);
      else if (w <= 1100) setCols(5);
      else setCols(7);
    };
    calcCols();
    window.addEventListener('resize', calcCols);
    return () => window.removeEventListener('resize', calcCols);
  }, []);

  const initialCount = cols * 2;
  const visible = expanded ? items : items.slice(0, initialCount);
  const remaining = Math.max(0, items.length - visible.length);

  return (
    <section className="pp-inset py-[clamp(48px,5.2vw,96px)]">
      <h2 className="text-pp-45 font-semibold text-[#10112A] text-center pp-balance">
        {title}
      </h2>
      <p className="mt-[clamp(8px,0.9vw,16px)] mb-[clamp(28px,3vw,52px)] text-pp-30 font-medium text-[#136EB4] text-center pp-balance">
        {HOME_CONTENT.trusted.subtitle}
      </p>

      <div className="grid grid-cols-3 min-[701px]:grid-cols-5 min-[1101px]:grid-cols-7 gap-3 sm:gap-4">
        {visible.map((partner, idx) => {
          const isOpen = activeTapIdx === idx;
          return (
            <button
              key={partner.name}
              type="button"
              onClick={() => setActiveTapIdx((curr) => (curr === idx ? null : idx))}
              aria-label={partner.name}
              aria-pressed={isOpen}
              className="group relative aspect-square rounded-[clamp(10px,0.9vw,16px)] overflow-hidden bg-[#EEF2F6] text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-[#2490E3]"
            >
              <img
                src={partner.photo}
                alt={partner.photoAlt}
                loading="lazy"
                className={`w-full h-full object-cover object-center transition-transform duration-300 ${
                  isOpen ? 'scale-[1.04]' : 'group-hover:scale-[1.04] group-focus-visible:scale-[1.04]'
                }`}
              />
              <div
                className={`absolute inset-0 bg-[#F8F9FA]/96 flex items-center justify-center p-3 sm:p-4 transition-opacity duration-250 ${
                  isOpen
                    ? 'opacity-100'
                    : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                }`}
              >
                {partner.logo ? (
                  <img
                    src={partner.logo}
                    alt={`${partner.name} logo`}
                    loading="lazy"
                    className="max-w-[82%] max-h-[72%] w-auto h-auto object-contain"
                  />
                ) : (
                  <span className="text-xs sm:text-sm font-semibold text-[#10112A] text-center leading-snug">
                    {partner.name}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {remaining > 0 && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="pp-btn-outline cursor-pointer"
          >
            Load More ({remaining})
          </button>
        </div>
      )}
    </section>
  );
};

/* ================= TestimonialsSection ================= */
export const TestimonialsSection: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const { reviews } = HOME_CONTENT;

  const scrollTrack = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  return (
    <section className="pp-inset py-[clamp(44px,4.8vw,88px)]">
      <div className="flex items-end justify-between gap-4 mb-[clamp(24px,2.5vw,44px)]">
        <h2 className="text-pp-45 font-semibold text-[#10112A] pp-balance">
          {reviews.title}
        </h2>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => scrollTrack(-1)}
            aria-label="Previous testimonials"
            className="w-10 h-10 rounded-full border border-[#D8E0EA] bg-[#F8F9FA] text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack(1)}
            aria-label="Next testimonials"
            className="w-10 h-10 rounded-full border border-[#D8E0EA] bg-[#F8F9FA] text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-stretch">
        {/* Google Reviews Summary Card */}
        <div className="bg-[#EEF2F6] pp-radius p-6 flex flex-col justify-between">
          <div>
            <p className="text-lg font-semibold text-[#10112A]">{reviews.summary.name}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-3xl font-bold text-[#10112A] tabular-nums">
                {reviews.summary.score}
              </span>
              <div className="flex items-center text-[#F59E0B]" aria-label="5 out of 5 stars">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
            </div>
            <p className="text-sm text-[#10112A]/70 mt-1.5">{reviews.summary.count}</p>
            <p className="text-xs text-[#10112A]/55 mt-1">powered by Google</p>
          </div>
          <a
            href={reviews.summary.cta}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center justify-center px-4 py-2.5 rounded-full bg-[#136EB4] hover:bg-[#2490E3] text-[#F8F9FA] text-xs font-semibold transition-colors"
          >
            Review us on Google
          </a>
        </div>

        {/* Review Cards */}
        <div
          ref={trackRef}
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory pp-no-scrollbar pb-2"
        >
          {reviews.items.map((rev) => (
            <article
              key={rev.name}
              className="snap-start shrink-0 w-[300px] sm:w-[340px] bg-[#EEF2F6] pp-radius p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-full text-white font-bold text-sm flex items-center justify-center shrink-0"
                    style={{ backgroundColor: rev.avatarColor }}
                    aria-hidden="true"
                  >
                    {rev.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#10112A] truncate">{rev.name}</p>
                    <p className="text-xs text-[#10112A]/60">{rev.when}</p>
                  </div>
                </div>
                <div className="flex items-center text-[#F59E0B] mb-3" aria-label="5 stars">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#10112A]/85 leading-relaxed">{rev.text}</p>
              </div>
              <p className="text-[11px] text-[#10112A]/50 mt-4">Verified Google Review</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ================= FAQGrid ================= */
export const FAQGrid: React.FC<{
  items: Array<{ q: string; a: string }>;
  variant?: 'light' | 'blue';
  title?: string;
}> = ({ items, variant = 'light', title = 'Frequently Asked Questions' }) => {
  const isBlue = variant === 'blue';
  return (
    <section className="pp-inset py-[clamp(44px,4.8vw,88px)]">
      <h2 className="text-pp-45 font-semibold text-[#10112A] mb-[clamp(24px,2.5vw,44px)] pp-balance">
        {title}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item.q}
            className={`pp-radius p-[clamp(24px,2.6vw,48px)] flex flex-col justify-between ${
              isBlue ? 'bg-[#136EB4] text-[#F8F9FA]' : 'bg-[#EEF2F6] text-[#10112A]'
            }`}
          >
            <h3 className="text-pp-25 font-semibold leading-snug mb-4">{item.q}</h3>
            <p
              className={`text-pp-18 leading-relaxed ${
                isBlue ? 'text-[#F8F9FA]/90' : 'text-[#10112A]/80'
              }`}
            >
              {item.a}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

/* ================= FeatureCards (4 Staggered Flip-to-Photo Cards) ================= */
export const FeatureCards: React.FC<{
  cards: Array<{ title: string; text: string; photo: string }>;
}> = ({ cards }) => {
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const toggle = (idx: number) => setFlipped((prev) => ({ ...prev, [idx]: !prev[idx] }));

  if (!cards || cards.length < 4) return null;

  const renderCard = (idx: number, isSquare: boolean, bright: boolean) => {
    const card = cards[idx];
    const isFlipped = !!flipped[idx];
    return (
      <button
        key={card.title}
        type="button"
        aria-pressed={isFlipped}
        onClick={() => toggle(idx)}
        className={`group relative w-full text-left pp-radius overflow-hidden transition-all cursor-pointer ${
          isSquare
            ? 'aspect-[1.05/1] min-h-[320px] min-[701px]:min-h-[340px]'
            : 'min-h-[250px] min-[701px]:aspect-[16/9] min-[701px]:min-h-[260px]'
        } ${bright ? 'bg-[#2490E3]' : 'bg-[#136EB4]'} text-[#F8F9FA] px-[clamp(28px,3.6vw,56px)] py-[clamp(36px,3.5vw,56px)] flex flex-col justify-center`}
      >
        {/* Text side (vertically centered height-wise) */}
        <div
          className={`relative z-10 w-full transition-opacity duration-300 ${
            isFlipped ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <h3 className="text-[clamp(22px,1.62vw,31px)] font-medium leading-tight mb-4">
            {card.title}
          </h3>
          <p className="text-pp-20 text-[#F8F9FA]/92 leading-relaxed max-w-[28em]">
            {card.text}
          </p>
        </div>

        {/* Flipped photo side */}
        <div
          className={`absolute inset-0 transition-opacity duration-350 ${
            isFlipped ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <img
            src={card.photo}
            alt={card.title}
            loading="lazy"
            className={`w-full h-full object-cover ${
              isSquare ? 'object-center' : 'object-[50%_32%]'
            }`}
          />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#10112A]/80 to-transparent flex items-end p-6 pr-20">
            <span className="text-base font-semibold text-[#F8F9FA]">{card.title}</span>
          </div>
        </div>

        {/* + / × Corner button anchored independently so copy stays vertically centered */}
        <span
          aria-hidden="true"
          className="absolute bottom-[clamp(20px,1.8vw,32px)] right-[clamp(20px,1.8vw,32px)] z-20 w-11 h-11 rounded-full bg-[#F8F9FA] text-[#136EB4] flex items-center justify-center shadow-md transition-transform duration-250"
          style={{ transform: isFlipped ? 'rotate(45deg)' : 'rotate(0deg)' }}
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
        </span>
      </button>
    );
  };

  return (
    <section className="pp-inset pb-[clamp(44px,4.8vw,84px)]">
      {/* Mobile stacks strictly 1, 2, 3, 4 (client commitment) */}
      <div className="flex flex-col gap-5 min-[701px]:hidden">
        {cards.map((_, idx) => renderCard(idx, idx === 1 || idx === 2, idx % 2 === 0))}
      </div>

      {/* Desktop/Tablet: 2 staggered columns (left: light rect 0 + dark square 2; right: dark square 1 + light rect 3) */}
      <div className="hidden min-[701px]:grid grid-cols-2 gap-6 items-start">
        <div className="flex flex-col gap-6">
          {renderCard(0, false, true)}
          {renderCard(2, true, false)}
        </div>
        <div className="flex flex-col gap-6">
          {renderCard(1, true, false)}
          {renderCard(3, false, true)}
        </div>
      </div>
    </section>
  );
};

/* ================= PhotoCarousel (Spotlight & Lifestyle Photos) ================= */
export const SpotlightCarousel: React.FC<{
  title: string;
  text: string;
  photos: string[];
}> = ({ title, text, photos }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [infoIdx, setInfoIdx] = useState<number | null>(null);

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 440, behavior: 'smooth' });
  };

  return (
    <section className="py-[clamp(44px,4.8vw,88px)] overflow-hidden">
      <div className="pp-inset flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-[clamp(24px,2.4vw,40px)]">
        <div className="w-full lg:w-3/4">
          <h2 className="text-pp-45 font-semibold text-[#10112A] pp-balance">{title}</h2>
          <p className="text-pp-20 font-medium text-[#136EB4] mt-3 leading-relaxed">{text}</p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Scroll spotlight left"
            className="w-11 h-11 rounded-full border border-[#D8E0EA] bg-[#F8F9FA] text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Scroll spotlight right"
            className="w-11 h-11 rounded-full border border-[#D8E0EA] bg-[#F8F9FA] text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Track bleeds past right edge — tall portrait cards showcase full lecterns */}
      <div
        ref={trackRef}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pp-no-scrollbar pr-8"
        style={{ paddingLeft: 'var(--pp-inset)' }}
      >
        {photos.map((photo, idx) => {
          const showingInfo = infoIdx === idx;
          return (
            <div
              key={photo}
              className="group relative snap-start shrink-0 w-[270px] sm:w-[330px] lg:w-[370px] aspect-[4/5] pp-radius overflow-hidden bg-[#EEF2F6]"
            >
              <img
                src={photo}
                alt={`${title} showcase ${idx + 1}`}
                loading="lazy"
                className="w-full h-full object-cover object-center scale-[1.03] transition-transform duration-300 group-hover:scale-[1.06]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10112A]/70 via-transparent to-transparent" />

              {/* Info button on lifestyle photo (hover on desktop, tap on mobile — client commitment) */}
              <button
                type="button"
                onClick={() => setInfoIdx((c) => (c === idx ? null : idx))}
                aria-label="Photo details"
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#F8F9FA]/90 text-[#10112A] flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
              >
                <Info className="w-4 h-4" />
              </button>

              {showingInfo && (
                <div className="absolute inset-x-4 top-14 bg-[#10112A]/92 text-[#F8F9FA] text-xs p-3 rounded-xl leading-relaxed">
                  Custom-built in Canada by Podium Pros with custom logo signage, integrated AV
                  wiring, and matching venue finishes.
                </div>
              )}

              <div className="absolute left-5 bottom-5">
                <Link href="/configure/" className="pp-btn-light text-sm px-5 py-2.5">
                  Build This Lectern
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

/* ================= Interactive HeightAdjuster (Accessible Collection) ================= */
export const HeightAdjuster: React.FC<{
  title: string;
  text: string;
  specs: Array<{ value: string; title: string; text: string }>;
}> = ({ title, text, specs }) => {
  const [heightIn, setHeightIn] = useState(34);
  const d = (heightIn - 27) * 5; // Kasia's exact SVG offset math from podium-height-interactive.html

  return (
    <section className="pp-inset py-[clamp(44px,4.8vw,88px)]">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
        {/* Left: Copy + 3 Spec Rows */}
        <div>
          <h2 className="text-pp-45 font-semibold text-[#10112A] leading-tight pp-balance">
            {title}
          </h2>
          <p className="mt-4 text-pp-20 font-medium text-[#136EB4] leading-relaxed">{text}</p>

          <div className="mt-8 space-y-5">
            {specs.map((sp) => (
              <div
                key={sp.title}
                className="flex items-start gap-5 p-4 rounded-2xl bg-[#EEF2F6]"
              >
                <div className="w-24 shrink-0 text-center py-2 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] font-bold text-[#136EB4] text-base tabular-nums">
                  {sp.value === '[Bluetooth icon]' ? (
                    <svg
                      viewBox="0 0 24 24"
                      className="w-6 h-6 mx-auto stroke-current fill-none"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m7 7 10 10-5 5V2l5 5L7 17" />
                    </svg>
                  ) : (
                    sp.value
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#10112A]">{sp.title}</h3>
                  <p className="text-sm text-[#10112A]/75 mt-0.5">{sp.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Interactive Motorized Podium Diagram */}
        <div className="bg-[#FDFDFE] border border-[#D8E0EA] pp-radius p-5 sm:p-6 shadow-sm">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 340 260"
            className="w-full h-auto block"
            role="img"
            aria-label={`Motorized podium height set to ${heightIn} inches`}
          >
            <rect width="340" height="260" fill="#FDFDFE" />
            <ellipse cx="161" cy="234" rx="85" ry="7" fill="#EEF2F6" />
            <path
              d="M75 46 H245 M75 111 H245"
              stroke="#D8E0EA"
              strokeDasharray="4 4"
              strokeWidth="1.2"
            />
            <g fill="#136EB4" fontFamily="Montserrat, sans-serif" fontSize="10" fontWeight="600">
              <text x="16" y="49">40″ max</text>
              <text x="16" y="114">27″ min</text>
            </g>
            {/* Base */}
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
            {/* Fixed lower columns */}
            <rect x="113" y="125" width="10" height="99" fill="#D8E0EA" />
            <rect x="201" y="125" width="10" height="99" fill="#D8E0EA" />
            {/* Telescoping motorized inner columns */}
            <rect x="116" y={123 - d} width="7" height={28 + d} fill="#136EB4" />
            <rect x="201" y={123 - d} width="7" height={28 + d} fill="#136EB4" />
            {/* Front panel & inset */}
            <rect x="124" y={123 - d} width="76" height={101 + d} fill="#D8E0EA" />
            <rect x="129" y={128 - d} width="66" height={91 + d} fill="#EEF2F6" />
            {/* Sloped speaking top */}
            <path d={`M91 ${111 - d} H229 L238 ${123 - d} H82Z`} fill="#136EB4" />
            {/* Live Dimension Line */}
            <path
              d={`M259 ${117 - d} H269 M264 ${117 - d} V225 M259 225 H269`}
              fill="none"
              stroke="#136EB4"
              strokeWidth="1.4"
            />
            <text
              x="278"
              y={173 - d / 2}
              fontFamily="Montserrat, sans-serif"
              fontSize="16"
              fontWeight="700"
              fill="#136EB4"
            >
              {heightIn}″
            </text>
          </svg>

          <div className="mt-4 bg-[#EEF2F6] rounded-xl p-5">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="podium-height-slider" className="text-sm font-semibold text-[#136EB4]">
                Adjust podium height
              </label>
              <output
                htmlFor="podium-height-slider"
                className="text-2xl font-bold text-[#136EB4] tabular-nums"
              >
                {heightIn}″
              </output>
            </div>
            <input
              id="podium-height-slider"
              type="range"
              min={27}
              max={40}
              step={1}
              value={heightIn}
              aria-valuetext={`${heightIn} inches`}
              onChange={(e) => setHeightIn(Number(e.target.value))}
              className="w-full accent-[#136EB4] my-3 cursor-pointer"
            />
            <div className="flex justify-between text-xs font-medium text-[#136EB4]/80 tabular-nums">
              <span>27″ (Seated)</span>
              <span>40″ (Standing)</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={heightIn <= 27}
                onClick={() => setHeightIn((h) => Math.max(27, h - 1))}
                className="py-2.5 rounded-lg border border-[#136EB4] bg-[#F8F9FA] text-[#136EB4] font-semibold text-sm hover:bg-[#DCE8F3] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                ↓ Lower
              </button>
              <button
                type="button"
                disabled={heightIn >= 40}
                onClick={() => setHeightIn((h) => Math.min(40, h + 1))}
                className="py-2.5 rounded-lg bg-[#136EB4] text-[#F8F9FA] font-semibold text-sm hover:bg-[#2490E3] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                ↑ Raise
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
