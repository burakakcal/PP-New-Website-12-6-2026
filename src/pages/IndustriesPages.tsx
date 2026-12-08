import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  INDUSTRIES,
  INDUSTRIES_LANDING,
  PRODUCTS,
  findProductByName,
} from '../lib/catalog';
import { ConfiguratorPromoCard } from '../components/ConfiguratorPromoBanner';
import { Link } from '../components/Link';
import { GalleryInfoPhoto } from '../components/GalleryInfoPhoto';
import { ProductGrid, productToCard } from '../components/ProductGrid';
import { FAQGrid, PageHero, TrustedGrid, UspRow } from '../components/Sections';

/* Per-photo focal positioning so people's heads are never clipped inside wide or tall frames */
const INDUSTRY_IMAGE_POSITION: Record<string, string> = {
  // Main Industries landing page
  '/images/industries/landing/hero.webp': 'object-[50%_8%]',
  '/images/industries/landing/card-audio-visual.webp': 'object-top',
  '/images/industries/landing/card-banquet-halls-event-centers.webp': 'object-center',
  '/images/industries/landing/card-conference-convention-centers.webp': 'object-[50%_20%]',
  '/images/industries/landing/card-hotels.webp': 'object-[50%_25%]',
  '/images/industries/landing/card-municipalities-government.webp': 'object-top',
  '/images/industries/landing/card-healthcare-emergency-services.webp': 'object-[50%_25%]',
  '/images/industries/landing/card-sports-teams.webp': 'object-[50%_28%]',
  '/images/industries/landing/card-schools.webp': 'object-[50%_25%]',
  '/images/industries/landing/slide-1.webp': 'object-[50%_35%]',
  '/images/industries/landing/slide-2.webp': 'object-[50%_25%]',
  '/images/industries/landing/slide-3.webp': 'object-[50%_18%]',
  '/images/industries/landing/case-3.webp': 'object-top',
  '/images/industries/landing/cta.webp': 'object-[60%_20%]',

  // Shared Digital / Accessible cards
  '/images/industries/_shared/digital-card.webp': 'object-[50%_20%]',
  '/images/industries/_shared/accessible-card.webp': 'object-[50%_20%]',

  // Individual industry heroes & banners
  '/images/industries/audio-visual/hero.webp': 'object-top',
  '/images/industries/banquet-halls-event-centers/banner.webp': 'object-[50%_40%]',
  '/images/industries/conference-convention-centers/hero.webp': 'object-[50%_25%]',
  '/images/industries/conference-convention-centers/banner.webp': 'object-[50%_15%]',
  '/images/industries/hotels/hero.webp': 'object-[50%_32%]',
  '/images/industries/hotels/banner.webp': 'object-[50%_55%]',
  '/images/industries/municipalities-government/hero.webp': 'object-[50%_12%]',
  '/images/industries/municipalities-government/banner.webp': 'object-[50%_20%]',
  '/images/industries/healthcare-emergency-services/hero.webp': 'object-[50%_22%]',
  '/images/industries/healthcare-emergency-services/banner.webp': 'object-[50%_35%]',
  '/images/industries/sports-teams/hero.webp': 'object-[50%_28%]',
  '/images/industries/sports-teams/banner.webp': 'object-[50%_8%]',
  '/images/industries/schools/hero.webp': 'object-[50%_38%]',
  '/images/industries/schools/banner.webp': 'object-[50%_35%]',
};

const getIndustryImagePos = (src: string): string =>
  INDUSTRY_IMAGE_POSITION[src] ?? 'object-center';

/* ================= INDUSTRIES LANDING PAGE (/industries/) — Kasia Dec 4 ================= */
export const IndustriesLandingPage: React.FC = () => {
  const data = INDUSTRIES_LANDING;
  const detailsRef = useRef<HTMLDivElement>(null);

  const scrollCarousel = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: -1 | 1
  ) => {
    const el = ref.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 24 : 560;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const items = data.industryList.items;

  return (
    <div>
      {/* 1. Hero */}
      <PageHero
        eyebrow={data.hero.eyebrow}
        title={data.hero.title}
        image={data.hero.image}
        imagePosition={getIndustryImagePos(data.hero.image)}
        buttonLabel={data.hero.button.label}
        buttonHref={data.hero.button.href}
        titleMaxWidth="max-w-none"
      />

      {/* 2. Lead + Intro */}
      <section className="pp-inset pt-[clamp(40px,3.6vw,70px)] pb-[clamp(28px,3vw,56px)]">
        <h2 className="text-pp-40 font-medium text-[#10112A] leading-[1.3] max-w-[30em]">
          {data.lead}
        </h2>
        <p className="mt-[clamp(16px,1.4vw,26px)] text-pp-25 text-[#10112A]/85 leading-[1.5] max-w-[62em]">
          {data.intro}
        </p>
      </section>

      {/* 3. Explore the industries we serve — Kasia's Dec 4 alternating asymmetric blocks */}
      <section className="pp-inset py-[clamp(24px,3vw,52px)]">
        <h2 className="text-pp-45 font-semibold text-[#10112A] mb-[clamp(28px,3.2vw,56px)]">
          {data.industryList.title}
        </h2>

        <div className="space-y-[clamp(36px,4.5vw,84px)]">
          {/* Block 0: AV — text left, wide image right */}
          {items[0] && (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.9fr] gap-8 items-center">
              <div className="order-2 lg:order-1">
                <h3 className="text-pp-35 font-semibold text-[#10112A] leading-tight">
                  {items[0].name}
                </h3>
                <p className="mt-3 text-pp-25 text-[#10112A]/80 leading-relaxed">
                  {items[0].text}
                </p>
                <div className="mt-6">
                  <Link href={items[0].button.href} className="pp-btn-primary">
                    {items[0].button.label}
                  </Link>
                </div>
              </div>
              <Link
                href={items[0].button.href}
                className="order-1 lg:order-2 block pp-radius overflow-hidden aspect-[1089/510] bg-[#EEF2F6]"
              >
                <img
                  src={items[0].image}
                  alt={items[0].name}
                  loading="lazy"
                  className={`w-full h-full object-cover ${getIndustryImagePos(items[0].image)} hover:scale-[1.02] transition-transform duration-300`}
                />
              </Link>
            </div>
          )}

          {/* Block 1: Banquet — full-width image, text below */}
          {items[1] && (
            <div>
              <Link
                href={items[1].button.href}
                className="block pp-radius overflow-hidden aspect-[1638/540] bg-[#EEF2F6]"
              >
                <img
                  src={items[1].image}
                  alt={items[1].name}
                  loading="lazy"
                  className={`w-full h-full object-cover ${getIndustryImagePos(items[1].image)} hover:scale-[1.02] transition-transform duration-300`}
                />
              </Link>
              <div className="mt-6 max-w-3xl">
                <h3 className="text-pp-35 font-semibold text-[#10112A]">
                  {items[1].name}
                </h3>
                <p className="mt-2.5 text-pp-25 text-[#10112A]/80 leading-relaxed">
                  {items[1].text}
                </p>
                <div className="mt-5">
                  <Link href={items[1].button.href} className="pp-btn-primary">
                    {items[1].button.label}
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Blocks 2 & 3: Conference & Hotels — two halves side by side */}
          {items[2] && items[3] && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[items[2], items[3]].map((item) => (
                <div key={item.slug} className="flex flex-col">
                  <Link
                    href={item.button.href}
                    className="block pp-radius overflow-hidden aspect-[790/510] bg-[#EEF2F6]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className={`w-full h-full object-cover ${getIndustryImagePos(item.image)} hover:scale-[1.02] transition-transform duration-300`}
                    />
                  </Link>
                  <h3 className="mt-5 text-pp-35 font-semibold text-[#10112A] leading-tight">
                    {item.name}
                  </h3>
                  <p className="mt-2.5 text-pp-20 text-[#10112A]/80 leading-relaxed flex-1">
                    {item.text}
                  </p>
                  <div className="mt-5">
                    <Link href={item.button.href} className="pp-btn-primary">
                      {item.button.label}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Block 4: Municipalities — image left, text right */}
          {items[4] && (
            <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-8 items-center">
              <Link
                href={items[4].button.href}
                className="block pp-radius overflow-hidden aspect-[790/510] bg-[#EEF2F6]"
              >
                <img
                  src={items[4].image}
                  alt={items[4].name}
                  loading="lazy"
                  className={`w-full h-full object-cover ${getIndustryImagePos(items[4].image)} hover:scale-[1.02] transition-transform duration-300`}
                />
              </Link>
              <div>
                <h3 className="text-pp-35 font-semibold text-[#10112A] leading-tight">
                  {items[4].name}
                </h3>
                <p className="mt-3 text-pp-25 text-[#10112A]/80 leading-relaxed">
                  {items[4].text}
                </p>
                <div className="mt-6">
                  <Link href={items[4].button.href} className="pp-btn-primary">
                    {items[4].button.label}
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Block 5: Healthcare — text left, wide image right */}
          {items[5] && (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.9fr] gap-8 items-center">
              <div className="order-2 lg:order-1">
                <h3 className="text-pp-35 font-semibold text-[#10112A] leading-tight">
                  {items[5].name}
                </h3>
                <p className="mt-3 text-pp-25 text-[#10112A]/80 leading-relaxed">
                  {items[5].text}
                </p>
                <div className="mt-6">
                  <Link href={items[5].button.href} className="pp-btn-primary">
                    {items[5].button.label}
                  </Link>
                </div>
              </div>
              <Link
                href={items[5].button.href}
                className="order-1 lg:order-2 block pp-radius overflow-hidden aspect-[1089/510] bg-[#EEF2F6]"
              >
                <img
                  src={items[5].image}
                  alt={items[5].name}
                  loading="lazy"
                  className={`w-full h-full object-cover ${getIndustryImagePos(items[5].image)} hover:scale-[1.02] transition-transform duration-300`}
                />
              </Link>
            </div>
          )}

          {/* Block 6: Sports — full-width image, text below */}
          {items[6] && (
            <div>
              <Link
                href={items[6].button.href}
                className="block pp-radius overflow-hidden aspect-[1638/540] bg-[#EEF2F6]"
              >
                <img
                  src={items[6].image}
                  alt={items[6].name}
                  loading="lazy"
                  className={`w-full h-full object-cover ${getIndustryImagePos(items[6].image)} hover:scale-[1.02] transition-transform duration-300`}
                />
              </Link>
              <div className="mt-6 max-w-3xl">
                <h3 className="text-pp-35 font-semibold text-[#10112A]">
                  {items[6].name}
                </h3>
                <p className="mt-2.5 text-pp-25 text-[#10112A]/80 leading-relaxed">
                  {items[6].text}
                </p>
                <div className="mt-5">
                  <Link href={items[6].button.href} className="pp-btn-primary">
                    {items[6].button.label}
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Block 7: Schools — image left, text right */}
          {items[7] && (
            <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-8 items-center">
              <Link
                href={items[7].button.href}
                className="block pp-radius overflow-hidden aspect-[790/510] bg-[#EEF2F6]"
              >
                <img
                  src={items[7].image}
                  alt={items[7].name}
                  loading="lazy"
                  className={`w-full h-full object-cover ${getIndustryImagePos(items[7].image)} hover:scale-[1.02] transition-transform duration-300`}
                />
              </Link>
              <div>
                <h3 className="text-pp-35 font-semibold text-[#10112A] leading-tight">
                  {items[7].name}
                </h3>
                <p className="mt-3 text-pp-25 text-[#10112A]/80 leading-relaxed">
                  {items[7].text}
                </p>
                <div className="mt-6">
                  <Link href={items[7].button.href} className="pp-btn-primary">
                    {items[7].button.label}
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Trusted By (reused from homepage) */}
      <TrustedGrid />

      {/* 5. The Details Make the Difference (3 swipeable slides) */}
      <section className="py-[clamp(44px,5vw,88px)] overflow-hidden">
        <div className="pp-inset flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="max-w-3xl">
            <h2 className="text-pp-45 font-semibold text-[#10112A]">
              {data.detailsCarousel.title}
            </h2>
            <p className="mt-2 text-pp-20 text-[#10112A]/80 leading-relaxed">
              {data.detailsCarousel.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollCarousel(detailsRef, -1)}
              aria-label="Previous slide"
              className="w-11 h-11 rounded-full border border-[#D8E0EA] bg-[#F8F9FA] hover:border-[#2490E3] hover:text-[#136EB4] flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(detailsRef, 1)}
              aria-label="Next slide"
              className="w-11 h-11 rounded-full border border-[#D8E0EA] bg-[#F8F9FA] hover:border-[#2490E3] hover:text-[#136EB4] flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          ref={detailsRef}
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory pp-no-scrollbar pp-carousel-track"
        >
          {data.detailsCarousel.slides.map((slide) =>
            slide.button.href === '/configure/' ? (
              <ConfiguratorPromoCard
                key={slide.title}
                compact
                href="/configure/"
                className="snap-start shrink-0 w-[86vw] max-w-[920px] md:aspect-[1089/510]"
              />
            ) : (
              <div
                key={slide.title}
                className="relative snap-start shrink-0 w-[86vw] max-w-[920px] aspect-[1089/510] pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] flex items-end p-[clamp(22px,3vw,52px)]"
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  loading="lazy"
                  className={`absolute inset-0 w-full h-full object-cover ${getIndustryImagePos(slide.image)}`}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(16,17,42,0.82) 0%, rgba(16,17,42,0.45) 55%, transparent 100%)',
                  }}
                />
                <div className="relative z-10 max-w-xl">
                  <h3 className="text-pp-35 font-semibold leading-tight pp-balance">
                    {slide.title}
                  </h3>
                  <p className="mt-2 text-pp-20 text-[#F8F9FA]/90">{slide.subtitle}</p>
                  <div className="mt-5">
                    <Link href={slide.button.href} className="pp-btn-light">
                      {slide.button.label}
                    </Link>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* 6. Featured Projects & Case Studies (3-column grid + View More) */}
      <section className="pp-inset py-[clamp(44px,5vw,88px)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="max-w-3xl">
            <h2 className="text-pp-45 font-semibold text-[#10112A]">
              {data.caseStudies.title}
            </h2>
            <p className="mt-2 text-pp-20 text-[#10112A]/80 leading-relaxed">
              {data.caseStudies.subtitle}
            </p>
          </div>
          <div className="shrink-0">
            <Link href={data.caseStudies.button.href} className="pp-btn-outline text-sm">
              {data.caseStudies.button.label}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data.caseStudies.cards.map((card) => (
            <div
              key={card.title}
              className="group relative aspect-[4/3] pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] flex items-end p-[clamp(22px,2.2vw,36px)]"
            >
              <img
                src={card.image}
                alt={card.title}
                loading="lazy"
                className={`absolute inset-0 w-full h-full object-cover ${getIndustryImagePos(card.image)} group-hover:scale-[1.02] transition-transform duration-300`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10112A]/85 via-[#10112A]/30 to-transparent" />
              <div className="relative z-10">
                <h3 className="text-pp-25 font-semibold leading-snug pp-balance">
                  {card.title}
                </h3>
                <div className="mt-4">
                  <Link href={card.button.href} className="pp-btn-light text-sm px-5 py-2.5">
                    {card.button.label}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. CTA Photo Banner */}
      <section className="pp-inset py-[clamp(24px,3vw,56px)]">
        <div className="relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] aspect-[16/10] md:aspect-[1638/660] flex items-end p-[clamp(24px,3.6vw,64px)]">
          <img
            src={data.cta.image}
            alt={data.cta.title}
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover ${getIndustryImagePos(data.cta.image)}`}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(16,17,42,0.82) 0%, rgba(16,17,42,0.48) 56%, rgba(16,17,42,0.12) 100%)',
            }}
          />
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-pp-40 font-semibold leading-tight pp-balance">
              {data.cta.title}
            </h2>
            <p className="mt-3 text-pp-25 text-[#F8F9FA]/90 leading-relaxed">
              {data.cta.text}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {data.cta.buttons.map((b) => (
                <Link key={b.label} href={b.href} className="pp-btn-light">
                  {b.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Why Podium Pros */}
      <UspRow />
    </div>
  );
};

/* ================= INDIVIDUAL INDUSTRY PAGE (/industries/:slug/) ================= */
export const IndustryDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const industry = INDUSTRIES.find((i) => i.slug === slug) || INDUSTRIES[0];

  // Resolve 4 recommended products from catalog
  const recommended = industry.recommendedProducts.productNames
    .map((name) => findProductByName(name))
    .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));

  // Ensure exactly 4 products for the 3-col grid + 2-col ConfiguratorTile after card 4
  const filledRecommended =
    recommended.length >= 4
      ? recommended.slice(0, 4)
      : [
          ...recommended,
          ...PRODUCTS.filter((p) => !recommended.some((r) => r.sku === p.sku)).slice(
            0,
            4 - recommended.length
          ),
        ];

  const photos = industry.gallery.photos;

  return (
    <div>
      {/* 1. Hero */}
      <PageHero
        eyebrow={industry.hero.eyebrow}
        title={industry.hero.title}
        image={industry.hero.image}
        imagePosition={getIndustryImagePos(industry.hero.image)}
        buttonLabel={industry.hero.button.label}
        buttonHref={industry.hero.button.href}
        titleMaxWidth="max-w-[17ch]"
      />

      {/* 2. Lead + Intro */}
      <section className="pp-inset pt-[clamp(40px,3.6vw,70px)] pb-[clamp(36px,4vw,72px)]">
        <h2 className="text-pp-40 font-medium text-[#10112A] leading-[1.3] max-w-[30em]">
          {industry.lead}
        </h2>
        <p className="mt-[clamp(16px,1.4vw,26px)] text-pp-25 text-[#10112A]/85 leading-[1.5] max-w-[62em]">
          {industry.intro}
        </p>
      </section>

      {/* 3. Blue FeaturePanel (2 columns: story left, 4 white-icon features right) */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <div className="bg-[#136EB4] text-[#F8F9FA] pp-radius p-[clamp(26px,3.6vw,64px)] grid grid-cols-1 min-[1101px]:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div>
            <h2 className="text-pp-45 font-semibold leading-tight pp-balance">
              {industry.featurePanel.title}
            </h2>
            <p className="mt-5 text-pp-18 text-[#F8F9FA]/92 leading-relaxed">
              {industry.featurePanel.text}
            </p>
          </div>
          <div className="space-y-7">
            {industry.featurePanel.features.map((f) => (
              <div key={f.title} className="flex items-start gap-5">
                <img
                  src={f.icon}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="w-[60px] h-[60px] sm:w-[74px] sm:h-[74px] object-contain shrink-0"
                />
                <div>
                  <h3 className="text-pp-25 font-semibold leading-snug">{f.title}</h3>
                  <p className="mt-1.5 text-pp-18 text-[#F8F9FA]/90 leading-relaxed">
                    {f.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Large PhotoBanner (1640x700 ratio, title bottom-left) */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <div className="relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] aspect-[16/9] md:aspect-[1640/700] flex items-end p-[clamp(24px,3.4vw,60px)]">
          <img
            src={industry.banner.image}
            alt={industry.banner.title}
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover ${getIndustryImagePos(industry.banner.image)}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10112A]/80 via-[#10112A]/20 to-transparent" />
          <h2 className="relative z-10 text-pp-45 font-semibold leading-tight max-w-2xl pp-balance">
            {industry.banner.title}
          </h2>
        </div>
      </section>

      {/* 5. Use Cases 3x2 Grid */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
          {industry.useCases.map((uc) => (
            <div key={uc.title}>
              <h3 className="text-pp-25 font-semibold text-[#10112A] leading-snug">
                {uc.title}
              </h3>
              <p className="mt-2.5 text-pp-18 text-[#10112A]/80 leading-relaxed">
                {uc.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Recommended Podium Collections (4 products + ConfiguratorTile) */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <h2 className="text-pp-45 font-semibold text-[#10112A] mb-8">
          {industry.recommendedProducts.title}
        </h2>
        <ProductGrid
          items={filledRecommended.map(productToCard)}
          configuratorImage="/images/collections/aluminum/configurator-tile.webp"
          initialLimit={4}
        />
      </section>

      {/* 7. PhotoCardPair (Digital + Accessible) */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[industry.digitalCard, industry.accessibleCard].map((card) => (
            <div key={card.title} className="flex flex-col">
              <div className="pp-radius overflow-hidden aspect-[790/510] bg-[#EEF2F6]">
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  className={`w-full h-full object-cover ${getIndustryImagePos(card.image)}`}
                />
              </div>
              <h3 className="mt-5 text-pp-35 font-semibold text-[#10112A] leading-tight pp-balance">
                {card.title}
              </h3>
              <div className="mt-3 space-y-3 text-pp-18 text-[#10112A]/80 leading-relaxed flex-1">
                {card.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <div className="mt-6">
                <Link href={card.button.href} className="pp-btn-primary">
                  {card.button.label}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. AV-only: Featured Projects & Case Studies (4 blue cards) */}
      {'caseStudies' in industry && industry.caseStudies && (
        <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
          <h2 className="text-pp-45 font-semibold text-[#10112A] mb-8">
            {industry.caseStudies.title}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {industry.caseStudies.cards.map((card) => (
              <Link
                key={card.title}
                href={typeof card.button === 'string' ? '/case-studies/' : card.button.href}
                className="group bg-[#136EB4] hover:bg-[#0F5B96] text-[#F8F9FA] pp-radius p-[clamp(24px,3vw,48px)] min-h-[300px] sm:min-h-[360px] flex flex-col justify-between transition-colors"
              >
                <div className="h-[64px] sm:h-[82px] flex items-center">
                  <img
                    src={card.logo}
                    alt={card.title}
                    loading="lazy"
                    className="max-h-full max-w-[240px] w-auto object-contain"
                  />
                </div>
                <div className="mt-8">
                  <h3 className="text-pp-30 font-medium leading-snug pp-balance">
                    {card.title}
                  </h3>
                  <span className="mt-5 pp-btn-light text-sm px-5 py-2.5 inline-flex">
                    {typeof card.button === 'string' ? card.button : card.button.label}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 9. Hotels-only: PartnerLogos */}
      {'partnerLogos' in industry && industry.partnerLogos && (
        <section className="pp-inset pb-[clamp(44px,5vw,88px)] text-center">
          <h2 className="text-pp-45 font-semibold text-[#10112A] pp-balance">
            {industry.partnerLogos.title}
          </h2>
          <p className="mt-2 text-pp-30 font-medium text-[#136EB4]">
            {industry.partnerLogos.subtitle}
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-8 sm:gap-12">
            {industry.partnerLogos.logos.map((lg) => (
              <div key={lg.name} className="h-[82px] sm:h-[110px] flex items-center justify-center">
                <img
                  src={lg.image}
                  alt={lg.name}
                  loading="lazy"
                  className="max-h-full max-w-[180px] w-auto object-contain"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 10. 7-Photo Full-Width PhotoMosaic */}
      {photos && photos.length >= 7 && (
        <section className="pp-gutter pb-[clamp(44px,5vw,88px)]">
          {/* Desktop Mosaic (exact 1804px proportions) */}
          <div className="hidden md:flex flex-col gap-3.5">
            {/* Row 1 */}
            <div className="grid grid-cols-2 gap-3.5 h-[clamp(360px,35vw,640px)]">
              <GalleryInfoPhoto
                src={photos[0].image}
                alt={`${industry.name} gallery 1`}
                className="pp-radius h-full"
              />
              <div className="grid grid-rows-[1.12fr_1fr] gap-3.5 min-h-0 h-full">
                <div className="grid grid-cols-2 gap-3.5 min-h-0 h-full">
                  <GalleryInfoPhoto
                    src={photos[1].image}
                    alt={`${industry.name} gallery 2`}
                    className="pp-radius h-full"
                  />
                  <GalleryInfoPhoto
                    src={photos[2].image}
                    alt={`${industry.name} gallery 3`}
                    className="pp-radius h-full"
                  />
                </div>
                <GalleryInfoPhoto
                  src={photos[3].image}
                  alt={`${industry.name} gallery 4`}
                  className="pp-radius h-full"
                />
              </div>
            </div>
            {/* Row 2 */}
            <div className="grid grid-cols-[1.25fr_2.3fr_1fr] gap-3.5 h-[clamp(220px,22vw,410px)]">
              {[photos[4], photos[5], photos[6]].map((p, idx) => (
                <GalleryInfoPhoto
                  key={p.image}
                  src={p.image}
                  alt={`${industry.name} gallery ${idx + 5}`}
                  className="pp-radius h-full"
                />
              ))}
            </div>
          </div>

          {/* Mobile Simplified Grid */}
          <div className="grid grid-cols-2 gap-3 md:hidden">
            {photos.map((p, idx) => (
              <GalleryInfoPhoto
                key={p.image}
                src={p.image}
                alt={`${industry.name} gallery ${idx + 1}`}
                className={`pp-radius ${
                  idx === 0 ? 'col-span-2 aspect-[16/10]' : 'aspect-square'
                }`}
              />
            ))}
          </div>
        </section>
      )}

      {/* 11. FAQ Grid */}
      <FAQGrid items={industry.faq} />

      {/* 12. Why Podium Pros */}
      <UspRow />
    </div>
  );
};
