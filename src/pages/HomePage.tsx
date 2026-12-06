import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Info, Pause, Play } from 'lucide-react';
import { HOME_CONTENT, NAVIGATION } from '../lib/catalog';
import { Link } from '../components/Link';
import { TestimonialsSection, TrustedGrid, UspRow } from '../components/Sections';

export const HomePage: React.FC = () => {
  const { hero, finderBanner, categories, tiles, configBanner, industrySection, aboutBanner, instagram } =
    HOME_CONTENT;

  // Hero carousel state
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Explore By Industry hover state (140ms rest rule)
  const [activeIndIdx, setActiveIndIdx] = useState(0);
  const [indFading, setIndFading] = useState(false);
  const indRestRef = useRef<number | null>(null);

  // Instagram carousel ref & info tooltip
  const instaRef = useRef<HTMLDivElement>(null);
  const [instaInfoIdx, setInstaInfoIdx] = useState<number | null>(null);

  const currentSlide = hero.slides[slideIdx];

  // Auto-advance photo slides every 6 seconds; video advances on onEnded
  useEffect(() => {
    if (paused) {
      videoRef.current?.pause();
      return;
    }
    if (currentSlide.type === 'video') {
      const v = videoRef.current;
      if (v) {
        v.currentTime = 0;
        v.play().catch(() => {});
      }
      return;
    }
    const timer = window.setTimeout(() => {
      setSlideIdx((i) => (i + 1) % hero.slides.length);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [slideIdx, paused, currentSlide.type, hero.slides.length]);

  const handleIndustryHover = (idx: number) => {
    if (indRestRef.current) window.clearTimeout(indRestRef.current);
    indRestRef.current = window.setTimeout(() => {
      if (idx !== activeIndIdx) {
        setIndFading(true);
        window.setTimeout(() => {
          setActiveIndIdx(idx);
          setIndFading(false);
        }, 90);
      }
    }, 140);
  };

  const activeIndustry = NAVIGATION.industries[activeIndIdx] || NAVIGATION.industries[0];

  return (
    <div>
      {/* 1. HOME HERO (3 slides: video + 2 photos, fixed copy, dots & pause) */}
      <section
        className="relative w-full overflow-hidden bg-[#10112A] text-[#F8F9FA]"
        style={{ height: 'min(100svh, max(560px, 44vw))' }}
      >
        {hero.slides.map((slide, idx) => {
          const isActive = idx === slideIdx;
          if (slide.type === 'video') {
            return (
              <video
                key={slide.src}
                ref={videoRef}
                src={slide.src}
                poster={slide.poster || undefined}
                muted
                playsInline
                autoPlay={!paused && isActive}
                onEnded={() => {
                  if (!paused) setSlideIdx((i) => (i + 1) % hero.slides.length);
                }}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                  isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              />
            );
          }
          return (
            <img
              key={slide.src}
              src={slide.src}
              alt="Podium Pros custom lectern on stage"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
          );
        })}

        {/* Hero scrim */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,17,42,0.45) 0%, rgba(16,17,42,0.05) 28%, rgba(16,17,42,0.12) 52%, rgba(16,17,42,0.68) 100%)',
          }}
        />

        {/* Tap anywhere on hero toggles pause/play */}
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Resume hero slideshow' : 'Pause hero slideshow'}
          className="absolute inset-0 w-full h-full cursor-pointer bg-transparent border-0"
        />

        {/* Fixed Title + 2 Buttons */}
        <div className="absolute left-0 right-0 bottom-[13%] pp-inset pointer-events-none z-10">
          <h1 className="text-pp-60 font-bold leading-[1.15] drop-shadow-[0_2px_12px_rgba(16,17,42,0.35)]">
            {hero.title}
          </h1>
          <div className="mt-[clamp(18px,1.6vw,30px)] flex flex-wrap items-center gap-[clamp(12px,1.4vw,24px)] pointer-events-auto">
            <Link href={hero.buttons[0].href} className="pp-btn-primary">
              {hero.buttons[0].label}
            </Link>
            <Link href={hero.buttons[1].href} className="pp-btn-light">
              {hero.buttons[1].label}
            </Link>
          </div>
        </div>

        {/* Dots + Pause/Play Bottom-Right */}
        <div className="absolute right-[var(--pp-gutter)] bottom-[7%] z-20 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
            {hero.slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === slideIdx}
                aria-label={`Go to slide ${idx + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIdx(idx);
                }}
                className={`w-3 h-3 rounded-full transition-all cursor-pointer ${
                  idx === slideIdx
                    ? 'bg-[#F8F9FA] scale-110'
                    : 'bg-[#F8F9FA]/50 hover:bg-[#F8F9FA]/80'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPaused((p) => !p);
            }}
            aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            className="w-12 h-12 rounded-full bg-[#D8E0EA]/90 hover:bg-[#F8F9FA] text-[#136EB4] flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            {paused ? <Play className="w-5 h-5 fill-current ml-0.5" /> : <Pause className="w-5 h-5 fill-current" />}
          </button>
        </div>
      </section>

      {/* 2. FINDER BANNER — NO BUTTON inside (whole banner is the link per client commitment) */}
      <div className="pp-gutter mt-[clamp(16px,1.6vw,31px)]">
        <Link
          href={finderBanner.href}
          className="block w-full pp-radius bg-[#136EB4] hover:bg-[#2490E3] text-[#F8F9FA] text-center px-6 py-[clamp(28px,2.4vw,46px)] transition-colors duration-250"
        >
          <h2 className="text-pp-35 font-semibold leading-[1.2] pp-balance">
            {finderBanner.title}
          </h2>
          <p className="mt-2 text-pp-18 font-semibold text-[#F8F9FA]/92 max-w-2xl mx-auto">
            {finderBanner.text}
          </p>
        </Link>
      </div>

      {/* 3. SHOP BY CATEGORY (6 round-cornered tiles, whole tile is link) */}
      <section className="pp-inset pt-[clamp(44px,5.6vw,108px)]">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-[clamp(10px,1vw,20px)] gap-y-[clamp(14px,1.8vw,32px)]">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={cat.href}
              className="group flex flex-col items-center justify-end gap-[clamp(12px,1.1vw,22px)] px-4 pt-[clamp(18px,1.6vw,30px)] pb-[clamp(24px,3.2vw,60px)] rounded-[clamp(14px,1.25vw,24px)] hover:bg-[#EEF2F6] transition-colors duration-250"
            >
              <div className="h-[clamp(135px,15vw,285px)] flex items-end justify-center">
                <img
                  src={cat.img}
                  alt={cat.name}
                  loading="lazy"
                  className="max-h-full w-auto object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <span className="text-pp-30 font-medium text-[#136EB4] group-hover:text-[#2490E3] transition-colors text-center">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. COLLECTION TILES (Best Sellers, New Arrivals, On Sale) */}
      <section className="pp-inset pt-[clamp(40px,4.5vw,84px)]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {tiles.map((tile) => (
            <Link
              key={tile.name}
              href={tile.href}
              className="group relative aspect-[4/3] pp-radius overflow-hidden bg-[#10112A] flex items-end p-[clamp(20px,2vw,36px)]"
            >
              <img
                src={tile.img}
                alt={tile.name}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10112A]/80 via-[#10112A]/25 to-transparent" />
              <div className="relative z-10 flex items-center justify-between w-full">
                <span className="text-pp-40 font-medium text-[#F8F9FA]">
                  {tile.name}
                </span>
                <span className="w-10 h-10 rounded-full bg-[#F8F9FA]/90 text-[#136EB4] flex items-center justify-center group-hover:bg-[#2490E3] group-hover:text-[#F8F9FA] transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. CONFIGURE YOUR PODIUM PHOTO BANNER (same height as other banners) */}
      <section className="pp-inset pt-[clamp(44px,5vw,92px)]">
        <div className="relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] aspect-[16/9] md:aspect-[1640/660] flex items-end p-[clamp(24px,3.6vw,64px)]">
          <img
            src={configBanner.img}
            alt={configBanner.alt}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(16,17,42,0.78) 0%, rgba(16,17,42,0.42) 52%, rgba(16,17,42,0.08) 100%)',
            }}
          />
          <div className="relative z-10 max-w-xl">
            <h2 className="text-pp-45 font-semibold leading-[1.2] pp-balance">
              {configBanner.title}
            </h2>
            <p className="mt-2.5 text-pp-20 text-[#F8F9FA]/90">
              Select your finish, upload your logo, and add integrated AV accessories in minutes.
            </p>
            <div className="mt-6">
              <Link href={configBanner.button.href} className="pp-btn-primary">
                {configBanner.button.label}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. EXPLORE BY INDUSTRY (Left list spread to match tall photo right, 140ms hover rest) */}
      <section className="pp-inset py-[clamp(48px,5.5vw,100px)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-[clamp(24px,2.5vw,44px)]">
          <h2 className="text-pp-45 font-semibold text-[#10112A]">
            {industrySection.title}
          </h2>
          <Link
            href="/industries/"
            className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3]"
          >
            View all industries →
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.35fr] gap-8 lg:gap-12 items-stretch">
          {/* Industry list spread vertically to match taller photo */}
          <ul className="flex flex-col justify-between divide-y divide-[#D8E0EA]">
            {NAVIGATION.industries.map((ind, idx) => {
              const active = idx === activeIndIdx;
              return (
                <li key={ind.href}>
                  <Link
                    href={ind.href}
                    onMouseEnter={() => handleIndustryHover(idx)}
                    onFocus={() => setActiveIndIdx(idx)}
                    className={`group flex items-center justify-between py-3.5 lg:py-4 text-[clamp(16px,1.25vw,24px)] font-semibold leading-[1.25] transition-colors ${
                      active ? 'text-[#136EB4]' : 'text-[#10112A] hover:text-[#136EB4]'
                    }`}
                  >
                    <span>{ind.name}</span>
                    <ChevronRight
                      className={`w-5 h-5 shrink-0 transition-transform ${
                        active ? 'translate-x-1 text-[#2490E3]' : 'opacity-40 group-hover:opacity-100'
                      }`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Tall Preview Photo on Right */}
          <Link
            href={activeIndustry.href}
            className="group relative pp-radius overflow-hidden bg-[#10112A] min-h-[340px] lg:min-h-[540px] flex items-end p-[clamp(22px,2.5vw,44px)]"
          >
            <img
              src={activeIndustry.photo}
              alt={activeIndustry.name}
              loading="lazy"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-300 group-hover:scale-[1.03] ${
                indFading ? 'opacity-50' : 'opacity-100'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10112A]/80 via-[#10112A]/20 to-transparent" />
            <div className="relative z-10 flex items-end justify-between gap-4 w-full text-[#F8F9FA]">
              <div>
                <p className="text-xs font-medium text-[#F8F9FA]/80 mb-1">Industry Solutions</p>
                <p className="text-pp-40 font-medium leading-[1.2]">
                  {activeIndustry.name}
                </p>
              </div>
              <span className="pp-btn-light text-sm px-5 py-2.5 shrink-0">Explore Solutions</span>
            </div>
          </Link>
        </div>
      </section>

      {/* 7. DESIGNED AND MANUFACTURED IN CANADA VIDEO BANNER */}
      <section className="pp-inset pb-[clamp(24px,2.5vw,48px)]">
        <div className="relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] aspect-[16/9] md:aspect-[1640/660] flex items-end p-[clamp(24px,3.6vw,64px)]">
          <video
            src={aboutBanner.video}
            poster={aboutBanner.poster}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(16,17,42,0.18) 0%, rgba(16,17,42,0.35) 55%, rgba(16,17,42,0.82) 100%)',
            }}
          />
          <div className="relative z-10 w-full flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h2 className="text-pp-45 font-semibold leading-[1.2]">
                {aboutBanner.title.split(' / ').map((line, i) => (
                  <span key={line} className="block">
                    {line}
                    {i === 0 ? '' : ''}
                  </span>
                ))}
              </h2>
              <p className="mt-3 text-pp-30 font-medium text-[#F8F9FA]/95 max-w-[27ch]">
                {aboutBanner.aside}
              </p>
            </div>
            <Link href={aboutBanner.button.href} className="pp-btn-light shrink-0 self-start md:self-end">
              {aboutBanner.button.label}
            </Link>
          </div>
        </div>
      </section>

      {/* 8. TRUSTED BY ORGANIZATIONS WORLDWIDE (25 Partners) */}
      <TrustedGrid />

      {/* 9. CUSTOMER TESTIMONIALS */}
      <TestimonialsSection />

      {/* 10. WHERE THE WORLD TAKES THE STAGE (Instagram Row) */}
      <section className="py-[clamp(40px,4.5vw,84px)] overflow-hidden">
        <div className="pp-inset flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-[clamp(22px,2.4vw,40px)]">
          <div>
            <h2 className="text-pp-45 font-semibold text-[#10112A] pp-balance">
              {instagram.title}
            </h2>
            <a
              href={instagram.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-1.5 text-pp-30 font-medium text-[#136EB4] hover:text-[#2490E3]"
            >
              {instagram.handle}
            </a>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => instaRef.current?.scrollBy({ left: -340, behavior: 'smooth' })}
              aria-label="Previous social photos"
              className="w-10 h-10 rounded-full border border-[#D8E0EA] bg-[#F8F9FA] text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => instaRef.current?.scrollBy({ left: 340, behavior: 'smooth' })}
              aria-label="Next social photos"
              className="w-10 h-10 rounded-full border border-[#D8E0EA] bg-[#F8F9FA] text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          ref={instaRef}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory pp-no-scrollbar pr-8"
          style={{ paddingLeft: 'var(--pp-inset)' }}
        >
          {instagram.photos.map((p, idx) => (
            <div
              key={p.img}
              className="group relative snap-start shrink-0 w-[260px] sm:w-[320px] aspect-square pp-radius overflow-hidden bg-[#EEF2F6]"
            >
              <img
                src={p.img}
                alt={p.alt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              />
              {/* Info button on lifestyle photos */}
              <button
                type="button"
                onClick={() => setInstaInfoIdx((c) => (c === idx ? null : idx))}
                aria-label="Photo caption"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#F8F9FA]/90 text-[#10112A] flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
              >
                <Info className="w-4 h-4" />
              </button>
              {instaInfoIdx === idx && (
                <div className="absolute inset-x-3 bottom-3 bg-[#10112A]/90 text-[#F8F9FA] text-xs p-3 rounded-xl leading-relaxed">
                  {p.alt}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 11. WHY PODIUM PROS USP ROW */}
      <UspRow />
    </div>
  );
};
