import React, { useRef, useState } from 'react';
import { Building2, Check, DollarSign, Layers, RotateCcw } from 'lucide-react';
import {
  SEARCH_AND_FINDER,
  evaluateFinder,
  formatProductPrice,
} from '../lib/catalog';
import { useApp } from '../lib/store';
import { Link } from '../components/Link';
import { ProductCard, productToCard } from '../components/ProductGrid';
import { UspRow } from '../components/Sections';

export const ProductFinderPage: React.FC = () => {
  const { currency, navigate } = useApp();
  const data = SEARCH_AND_FINDER.productFinder;

  const [industry, setIndustry] = useState<string>('');
  const [style, setStyle] = useState<string>('');
  const [budget, setBudget] = useState<string>('');
  const [submitted, setSubmitted] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);

  const canSubmit = Boolean(industry && style && budget);
  const evaluation = submitted ? evaluateFinder(industry, style, budget) : null;
  const bestMatch = evaluation?.results[0] || null;
  const moreOptions = evaluation?.results.slice(1, 4) || [];

  const handleReveal = () => {
    if (!canSubmit) return;
    setSubmitted(true);
    setActivePhotoIdx(0);
    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleReset = () => {
    setIndustry('');
    setStyle('');
    setBudget('');
    setSubmitted(false);
    setActivePhotoIdx(0);
  };

  const stepIcons = [
    <Building2 key="ind" className="w-6 h-6 text-[#136EB4]" />,
    <Layers key="sty" className="w-6 h-6 text-[#136EB4]" />,
    <DollarSign key="bud" className="w-6 h-6 text-[#136EB4]" />,
  ];

  const stepStates = [
    { value: industry, setter: setIndustry },
    { value: style, setter: setStyle },
    { value: budget, setter: setBudget },
  ];

  return (
    <div style={{ paddingTop: 'var(--pp-header-h)' }}>
      {/* Hero Banner */}
      <section className="relative bg-[#10112A] text-[#F8F9FA] overflow-hidden">
        <img
          src="/images/home/hero/slide-2.webp"
          alt="Find Your Perfect Podium"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(16,17,42,0.88) 0%, rgba(16,17,42,0.58) 58%, rgba(16,17,42,0.35) 100%)',
          }}
        />
        <div className="relative z-10 pp-inset py-[clamp(48px,6vw,108px)]">
          <p className="text-pp-25 font-medium text-[#2490E3] mb-2">
            {data.hero.subtitle}
          </p>
          <h1 className="text-pp-60 font-bold leading-[1.15] max-w-[20ch]">
            {data.hero.title}
          </h1>
          <p className="mt-4 text-pp-20 text-[#F8F9FA]/88 max-w-xl leading-relaxed">
            Tell us about your venue, aesthetic, and budget to receive curated Canadian-made
            lectern recommendations tailored to your space.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/products/" className="pp-btn-primary">
              {data.hero.buttons[0]}
            </Link>
            <Link href="/contact-us/" className="pp-btn-light">
              {data.hero.buttons[1]}
            </Link>
          </div>
        </div>
      </section>

      {/* 3-Step Visual Selector (Zero "quiz" wording anywhere) */}
      <section className="pp-inset py-[clamp(44px,5vw,88px)]">
        <div className="max-w-5xl mx-auto space-y-10">
          {data.steps.map((step, idx) => {
            const { value, setter } = stepStates[idx];
            return (
              <div
                key={step.q}
                className="bg-[#EEF2F6] pp-radius p-[clamp(22px,2.8vw,44px)] border border-[#D8E0EA]/80"
              >
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-[#F8F9FA] border border-[#D8E0EA] flex items-center justify-center shrink-0">
                    {stepIcons[idx]}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#136EB4]">Step {idx + 1} of 3</p>
                    <h2 className="text-pp-30 font-semibold text-[#10112A] leading-snug">
                      {step.q}
                    </h2>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  {step.options.map((opt) => {
                    const selected = value === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setter(opt);
                          if (submitted) setSubmitted(true);
                        }}
                        className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm sm:text-base font-medium transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#136EB4] text-[#F8F9FA] shadow-sm'
                            : 'bg-[#F8F9FA] text-[#10112A] border border-[#D8E0EA] hover:border-[#2490E3] hover:text-[#136EB4]'
                        }`}
                      >
                        {selected && <Check className="w-4 h-4 shrink-0" />}
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Submit / Reset Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-sm text-[#10112A]/70">
              {canSubmit
                ? `Selected: ${industry} · ${style} · ${budget}`
                : 'Select one option in each step above to view your tailored recommendations.'}
            </p>
            <div className="flex items-center gap-3">
              {(industry || style || budget) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold text-[#10112A]/70 hover:text-[#136EB4] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
              )}
              <button
                type="button"
                disabled={!canSubmit}
                onClick={handleReveal}
                className="pp-btn-primary disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                {data.resultButton}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* RESULTS SECTION */}
      {submitted && bestMatch && (
        <section ref={resultsRef} className="pp-inset pb-[clamp(48px,5.5vw,96px)]">
          <div className="max-w-6xl mx-auto">
            {evaluation?.relaxed && (
              <p className="mb-6 px-5 py-3.5 rounded-xl bg-[#DCE8F3] text-[#10112A] text-sm font-medium">
                No single lectern matched every filter identically, so here are our closest
                recommended matches for your space.
              </p>
            )}

            {/* YOUR BEST MATCH CARD — photo panel MUST be #FDFDFE with mix-blend-mode: multiply */}
            <div className="bg-[#EEF2F6] pp-radius overflow-hidden border border-[#D8E0EA] grid grid-cols-1 lg:grid-cols-[1.05fr_1fr]">
              {/* Left: #FDFDFE Photo Panel */}
              <div className="pp-finder-photo-panel p-6 sm:p-10 flex flex-col items-center justify-center min-h-[340px] sm:min-h-[440px]">
                {bestMatch.product.gallery.length > 0 ? (
                  <>
                    <img
                      src={
                        bestMatch.product.gallery[activePhotoIdx]?.url ||
                        bestMatch.product.gallery[0].url
                      }
                      alt={bestMatch.product.name}
                      className="max-h-[340px] w-auto object-contain"
                    />
                    {bestMatch.product.gallery.length > 1 && (
                      <div className="mt-5 flex items-center gap-2.5">
                        {bestMatch.product.gallery.map((g, i) => (
                          <button
                            key={g.url}
                            type="button"
                            onClick={() => setActivePhotoIdx(i)}
                            className={`w-14 h-14 rounded-lg p-1.5 bg-[#F8F9FA] border cursor-pointer transition-all ${
                              i === activePhotoIdx
                                ? 'border-[#136EB4] ring-2 ring-[#2490E3]'
                                : 'border-[#D8E0EA]'
                            }`}
                          >
                            <img
                              src={g.url}
                              alt={g.altText || bestMatch.product.name}
                              className="w-full h-full object-contain"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-[#10112A]/60">Photo coming soon</p>
                )}
              </div>

              {/* Right: Match Details */}
              <div className="p-[clamp(24px,3.2vw,52px)] flex flex-col justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#136EB4]">{data.match.eyebrow}</p>
                  <h2 className="mt-1 text-pp-40 font-semibold text-[#10112A] leading-tight">
                    {bestMatch.product.name}
                  </h2>
                  <p className="mt-2 text-xl font-semibold text-[#136EB4] tabular-nums">
                    {formatProductPrice(bestMatch.product.priceCad, currency, true)}
                  </p>
                  <p className="mt-4 text-base text-[#10112A]/85 leading-relaxed">
                    {bestMatch.product.summary}
                  </p>

                  {bestMatch.reasons.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-[#D8E0EA]">
                      <p className="text-xs font-semibold text-[#10112A]/65 mb-2">
                        Why it matched:
                      </p>
                      <ul className="space-y-1.5 text-sm text-[#10112A]">
                        {bestMatch.reasons.map((r) => (
                          <li key={r} className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-[#136EB4] shrink-0" />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {bestMatch.product.highlights.length > 0 && (
                    <p className="mt-4 text-xs text-[#10112A]/70">
                      {bestMatch.product.highlights.join(' · ')}
                    </p>
                  )}
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/configure/?model=${encodeURIComponent(bestMatch.product.sku)}`)
                    }
                    className="pp-btn-primary cursor-pointer"
                  >
                    {data.match.button}
                  </button>
                  <Link href={bestMatch.product.href} className="pp-btn-outline">
                    View Product Details
                  </Link>
                </div>
              </div>
            </div>

            {/* MORE OPTIONS */}
            {moreOptions.length > 0 && (
              <div className="mt-14">
                <div className="flex items-end justify-between gap-4 mb-6">
                  <h3 className="text-pp-35 font-semibold text-[#10112A]">
                    More Options
                  </h3>
                  <Link
                    href="/products/"
                    className="text-sm font-semibold text-[#136EB4] hover:underline"
                  >
                    Explore All Products →
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {moreOptions.map((item) => (
                    <ProductCard key={item.product.sku} item={productToCard(item.product)} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* STILL NOT SURE? */}
      <section className="pp-inset pb-[clamp(40px,4.5vw,80px)]">
        <div className="bg-[#EEF2F6] pp-radius p-[clamp(24px,3vw,48px)] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-pp-35 font-semibold text-[#10112A]">Still Not Sure?</h2>
            <p className="mt-1.5 text-base text-[#10112A]/75">
              Browse our most popular lecterns or connect directly with a Podium Pros specialist.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/best-sellers/" className="pp-btn-outline text-sm">
              Best Sellers
            </Link>
            <Link href="/new-arrivals/" className="pp-btn-outline text-sm">
              New Arrivals
            </Link>
            <Link href="/on-sale/" className="pp-btn-outline text-sm">
              On Sale
            </Link>
          </div>
        </div>
      </section>

      {/* ASK A PODIUM EXPERT BANNER */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] pp-radius overflow-hidden bg-[#136EB4] text-[#F8F9FA]">
          <div className="p-[clamp(28px,3.5vw,60px)] flex flex-col justify-center">
            <h2 className="text-pp-40 font-semibold leading-tight pp-balance">
              {data.expert.title}
            </h2>
            <p className="mt-3 text-pp-20 text-[#F8F9FA]/90 leading-relaxed">
              Speak directly with our Barrie, Ontario design and AV integration specialists for
              finish samples, drawings, and custom quotes.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/products/" className="pp-btn-light">
                {data.expert.buttons[0]}
              </Link>
              <Link
                href="/contact-us/"
                className="inline-flex items-center justify-center rounded-full border border-[#F8F9FA]/80 px-6 py-3 text-sm sm:text-base font-semibold text-[#F8F9FA] hover:bg-[#F8F9FA] hover:text-[#136EB4] transition-colors"
              >
                {data.expert.buttons[1]}
              </Link>
            </div>
          </div>
          <div className="min-h-[260px]">
            <img
              src={data.expert.image}
              alt="Ask a Podium Pros expert"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <UspRow />
    </div>
  );
};
