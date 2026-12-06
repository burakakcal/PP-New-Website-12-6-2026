import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import industriesLandingData from '../data/industries-landing.json';
import { useStore } from '../context/StoreContext';
import { assetUrl } from '../utils/catalog';
import { PageHero, TrustedGrid, UspRow } from '../components/SharedSections';

export function IndustriesLandingPage() {
  const { navigate } = useStore();
  const detailsRef = useRef<HTMLDivElement>(null);
  const casesRef = useRef<HTMLDivElement>(null);

  const items = industriesLandingData.industryList.items;

  return (
    <div>
      {/* 1. Hero */}
      <PageHero
        eyebrow={industriesLandingData.hero.eyebrow}
        title={industriesLandingData.hero.title}
        image={industriesLandingData.hero.image}
        buttonLabel={industriesLandingData.hero.button.label}
        buttonHref={industriesLandingData.hero.button.href}
      />

      {/* 2. Lead & Intro */}
      <section className="pp-inset pt-14 lg:pt-20">
        <p className="pp-t40 text-[#10112A] max-w-[30em]">{industriesLandingData.lead}</p>
        <p className="pp-t25 text-[#10112A]/80 mt-5 max-w-[58em]">
          {industriesLandingData.intro}
        </p>
      </section>

      {/* 3. Explore the industries we serve — Kasia's Dec 4 exact asymmetric grid pattern */}
      <section className="pp-inset pt-16 lg:pt-24">
        <h2 className="pp-t45 text-[#10112A] mb-10 lg:mb-14">
          {industriesLandingData.industryList.title}
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
          {items.map((item) => {
            // Variant 1: text left, wide image right (AV, Healthcare)
            if (item.layout.includes('text left')) {
              return (
                <article
                  key={item.slug}
                  className="lg:col-span-2 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center"
                >
                  <div className="lg:col-span-4 order-2 lg:order-1 space-y-4">
                    <h3 className="pp-t35 text-[#10112A]">{item.name}</h3>
                    <p className="pp-t20 text-[#10112A]/80">{item.text}</p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => navigate(item.button.href)}
                        className="pp-btn-primary"
                      >
                        {item.button.label}
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(item.button.href)}
                    className="lg:col-span-8 order-1 lg:order-2 pp-radius overflow-hidden aspect-[1089/510] bg-[#EEF2F6] group"
                  >
                    <img
                      src={assetUrl(item.image)}
                      alt={item.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                </article>
              );
            }

            // Variant 2: full-width image, text below (Banquet, Sports)
            if (item.layout.includes('full-width')) {
              return (
                <article key={item.slug} className="lg:col-span-2 space-y-5">
                  <button
                    type="button"
                    onClick={() => navigate(item.button.href)}
                    className="block w-full pp-radius overflow-hidden aspect-[1638/510] min-h-[240px] bg-[#EEF2F6] group"
                  >
                    <img
                      src={assetUrl(item.image)}
                      alt={item.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                    <div className="max-w-3xl">
                      <h3 className="pp-t35 text-[#10112A]">{item.name}</h3>
                      <p className="pp-t20 text-[#10112A]/80 mt-2">{item.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(item.button.href)}
                      className="pp-btn-primary shrink-0 self-start lg:self-auto"
                    >
                      {item.button.label}
                    </button>
                  </div>
                </article>
              );
            }

            // Variant 3: half (Conference, Hotels — two halves side by side)
            if (item.layout.includes('half')) {
              return (
                <article key={item.slug} className="space-y-4 flex flex-col">
                  <button
                    type="button"
                    onClick={() => navigate(item.button.href)}
                    className="block w-full pp-radius overflow-hidden aspect-[790/510] bg-[#EEF2F6] group"
                  >
                    <img
                      src={assetUrl(item.image)}
                      alt={item.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                  <h3 className="pp-t35 text-[#10112A]">{item.name}</h3>
                  <p className="pp-t20 text-[#10112A]/80 flex-1">{item.text}</p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => navigate(item.button.href)}
                      className="pp-btn-primary"
                    >
                      {item.button.label}
                    </button>
                  </div>
                </article>
              );
            }

            // Variant 4: image left, text right (Municipalities, Schools)
            return (
              <article
                key={item.slug}
                className="lg:col-span-2 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center"
              >
                <button
                  type="button"
                  onClick={() => navigate(item.button.href)}
                  className="lg:col-span-7 pp-radius overflow-hidden aspect-[790/510] bg-[#EEF2F6] group"
                >
                  <img
                    src={assetUrl(item.image)}
                    alt={item.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
                <div className="lg:col-span-5 space-y-4">
                  <h3 className="pp-t35 text-[#10112A]">{item.name}</h3>
                  <p className="pp-t20 text-[#10112A]/80">{item.text}</p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => navigate(item.button.href)}
                      className="pp-btn-primary"
                    >
                      {item.button.label}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Trusted By */}
      <TrustedGrid />

      {/* 5. The Details Make the Difference (3 swipeable slides) */}
      <section className="pt-16 lg:pt-28">
        <div className="pp-inset flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="max-w-3xl">
            <h2 className="pp-t45 text-[#10112A]">
              {industriesLandingData.detailsCarousel.title}
            </h2>
            <p className="pp-t20 text-[#10112A]/80 mt-2">
              {industriesLandingData.detailsCarousel.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => detailsRef.current?.scrollBy({ left: -640, behavior: 'smooth' })}
              aria-label="Previous slide"
              className="w-11 h-11 rounded-full bg-[#EEF2F6] hover:bg-[#D8E0EA] text-[#136EB4] flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => detailsRef.current?.scrollBy({ left: 640, behavior: 'smooth' })}
              aria-label="Next slide"
              className="w-11 h-11 rounded-full bg-[#EEF2F6] hover:bg-[#D8E0EA] text-[#136EB4] flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          ref={detailsRef}
          className="mt-8 flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
          style={{ paddingLeft: 'var(--pp-inset)', paddingRight: 'var(--pp-gutter)' }}
        >
          {industriesLandingData.detailsCarousel.slides.map((slide) => (
            <div
              key={slide.title}
              className="snap-start shrink-0 w-[86vw] sm:w-[720px] lg:w-[920px] aspect-[1089/510] min-h-[320px] relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] flex items-end"
            >
              <img
                src={assetUrl(slide.image)}
                alt={slide.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(16,17,42,0.8) 0%, rgba(16,17,42,0.35) 55%, rgba(16,17,42,0) 85%)',
                }}
              />
              <div className="relative z-10 p-7 sm:p-11 max-w-xl">
                <h3 className="pp-t35 text-[#F8F9FA]">{slide.title}</h3>
                <p className="mt-2 text-base sm:text-xl text-[#F8F9FA]/88">{slide.subtitle}</p>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => navigate(slide.button.href)}
                    className="pp-btn-light"
                  >
                    {slide.button.label}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Featured Projects & Case Studies (3 swipeable cards) */}
      <section className="pt-16 lg:pt-28">
        <div className="pp-inset flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="max-w-3xl">
            <h2 className="pp-t45 text-[#10112A]">
              {industriesLandingData.caseStudies.title}
            </h2>
            <p className="pp-t20 text-[#10112A]/80 mt-2">
              {industriesLandingData.caseStudies.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate(industriesLandingData.caseStudies.button.href)}
              className="pp-btn-outline text-sm py-2.5 px-5"
            >
              {industriesLandingData.caseStudies.button.label}
            </button>
            <button
              type="button"
              onClick={() => casesRef.current?.scrollBy({ left: -460, behavior: 'smooth' })}
              aria-label="Previous case study"
              className="w-11 h-11 rounded-full bg-[#EEF2F6] hover:bg-[#D8E0EA] text-[#136EB4] flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => casesRef.current?.scrollBy({ left: 460, behavior: 'smooth' })}
              aria-label="Next case study"
              className="w-11 h-11 rounded-full bg-[#EEF2F6] hover:bg-[#D8E0EA] text-[#136EB4] flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          ref={casesRef}
          className="mt-8 flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
          style={{ paddingLeft: 'var(--pp-inset)', paddingRight: 'var(--pp-gutter)' }}
        >
          {industriesLandingData.caseStudies.cards.map((card) => (
            <article
              key={card.title}
              className="snap-start shrink-0 w-[84vw] sm:w-[460px] lg:w-[540px] aspect-[16/11] relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] flex items-end group"
            >
              <img
                src={assetUrl(card.image)}
                alt={card.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10112A]/85 via-[#10112A]/25 to-transparent" />
              <div className="relative z-10 p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-semibold text-[#F8F9FA] leading-snug">
                  {card.title}
                </h3>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => navigate(card.button.href)}
                    className="pp-btn-light text-sm py-2 px-5"
                  >
                    {card.button.label}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 7. CTA Photo Banner — "Let's create something exceptional" */}
      <section className="pp-inset pt-16 lg:pt-28">
        <div className="relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] aspect-[1638/691] min-h-[340px] flex items-end">
          <img
            src={assetUrl(industriesLandingData.cta.image)}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(16,17,42,0.82) 0%, rgba(16,17,42,0.45) 55%, rgba(16,17,42,0.1) 100%)',
            }}
          />
          <div className="relative z-10 p-7 sm:p-12 lg:p-16 max-w-2xl">
            <h2 className="pp-t35 text-[#F8F9FA]">{industriesLandingData.cta.title}</h2>
            <p className="mt-3 pp-t25 text-[#F8F9FA]/90">{industriesLandingData.cta.text}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {industriesLandingData.cta.buttons.map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => navigate(b.href)}
                  className="pp-btn-light"
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Why Podium Pros */}
      <UspRow />
    </div>
  );
}
