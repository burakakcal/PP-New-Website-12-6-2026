import React, { useEffect, useRef, useState } from 'react';
import {
  ACCESSORIES,
  COLLECTIONS,
  WOOD_FINISHES,
  getProductsByCollection,
} from '../lib/catalog';
import { Link } from '../components/Link';
import { ProductGrid, accessoryToCard, productToCard } from '../components/ProductGrid';
import {
  FAQGrid,
  FeatureCards,
  HeightAdjuster,
  PageHero,
  SpotlightCarousel,
  TestimonialsSection,
  UspRow,
} from '../components/Sections';

function getCollectionConfigureHref(key: string): string {
  if (
    key === 'aluminum' ||
    key === 'wood' ||
    key === 'acrylic' ||
    key === 'digital' ||
    key === 'accessible'
  ) {
    return `/configure/?category=${key}`;
  }
  if (key === 'accessories') {
    return '/configure/?step=accessories';
  }
  if (
    key === 'cs-line' ||
    key === 'h2-line' ||
    key === 'vh-line' ||
    key === 'height-adjustable' ||
    key === 'media-ready' ||
    key === 'water-table'
  ) {
    return '/configure/?category=aluminum';
  }
  return '/configure/';
}

/* ================= Products Landing Page (/products/ and /shop-all/) ================= */
export const ProductsLandingPage: React.FC = () => {
  const landing = COLLECTIONS._landing;
  const [activeTab, setActiveTab] = useState<string>('aluminum');

  const items =
    activeTab === 'accessories'
      ? ACCESSORIES.map(accessoryToCard)
      : getProductsByCollection(activeTab).map(productToCard);

  const activeTabObj = landing.tabs.find((t) => t.key === activeTab) || landing.tabs[0];
  const colMeta = COLLECTIONS[activeTab as keyof typeof COLLECTIONS] as {
    configuratorTileImage?: string;
    route?: string;
  };
  const activeConfigureHref = getCollectionConfigureHref(activeTab);

  return (
    <div>
      <PageHero
        title={landing.title}
        image={landing.heroImage}
        buttonLabel="Design Your Own Podium"
        buttonHref={activeConfigureHref}
        titleMaxWidth="max-w-[22ch]"
      />

      {/* 6 Collection Tabs */}
      <section className="pp-inset pt-[clamp(36px,4vw,72px)]">
        <div
          role="tablist"
          aria-label="Podium collections"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
        >
          {landing.tabs.map((tab) => {
            const isSelected = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.key)}
                className={`flex flex-col items-center justify-between gap-3 p-4 sm:p-5 pp-radius transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#D9E4EF] ring-2 ring-[#136EB4]'
                    : 'bg-[#EEF2F6] hover:ring-2 hover:ring-[#2490E3]'
                }`}
              >
                <div className="h-[88px] sm:h-[104px] flex items-center justify-center">
                  <img
                    src={tab.icon}
                    alt={tab.label}
                    className="max-h-full w-auto object-contain"
                  />
                </div>
                <span className="text-sm sm:text-base font-semibold text-[#136EB4] whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Collection Grid */}
        <div className="mt-[clamp(32px,3.5vw,60px)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <h2 className="text-pp-40 font-semibold text-[#10112A]">
              Explore the {activeTabObj.label} Collection
            </h2>
            <Link
              href={colMeta?.route || `/${activeTab}/`}
              className="pp-btn-outline text-sm"
            >
              View the {activeTabObj.label} page
            </Link>
          </div>

          <ProductGrid
            key={activeTab}
            items={items}
            configuratorImage={
              colMeta?.configuratorTileImage ||
              '/images/collections/aluminum/configurator-tile.webp'
            }
            configuratorHref={activeConfigureHref}
          />
        </div>
      </section>

      {/* Blue FAQ Cards */}
      <FAQGrid items={landing.faq} variant="blue" />

      {/* Ask A Podium Expert Banner */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] pp-radius overflow-hidden bg-[#EEF2F6]">
          <div className="p-[clamp(28px,3.5vw,64px)] flex flex-col justify-center">
            <h2 className="text-pp-40 font-semibold text-[#10112A] pp-balance">
              Ask A Podium Expert For Advice
            </h2>
            <p className="mt-3 text-pp-20 text-[#10112A]/80 leading-relaxed">
              Need help matching finishes, AV connectors, or accessibility standards? Our Canadian
              specialists are ready to help.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/contact-us/" className="pp-btn-primary">
                Contact Our Team
              </Link>
              <Link href="/find-your-podium/" className="pp-btn-outline">
                Try the Product Finder
              </Link>
            </div>
          </div>
          <div className="min-h-[280px]">
            <img
              src={landing.expertBanner.image}
              alt="Podium Pros expert team"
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

/* ================= Individual Collection Page (/aluminum/, /wood/, /acrylic/, /digital/, /accessible/, /accessories/, /signage/) ================= */
interface CollectionPageProps {
  collectionKey: 'aluminum' | 'wood' | 'acrylic' | 'digital' | 'accessible' | 'accessories';
  initialAccessoryTab?: string | null;
}

export const CollectionPage: React.FC<CollectionPageProps> = ({
  collectionKey,
  initialAccessoryTab = null,
}) => {
  const data = COLLECTIONS[collectionKey];
  const [selectedAccCat, setSelectedAccCat] = useState<string | null>(initialAccessoryTab);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedAccCat(initialAccessoryTab);
  }, [collectionKey, initialAccessoryTab]);

  const gridItems =
    collectionKey === 'accessories'
      ? (selectedAccCat
          ? ACCESSORIES.filter((a) => a.category === selectedAccCat)
          : ACCESSORIES
        ).map(accessoryToCard)
      : getProductsByCollection(collectionKey).map(productToCard);

  const toggleAccessoryTab = (category: string) => {
    setSelectedAccCat((curr) => (curr === category ? null : category));
  };

  const collectionConfigureHref = getCollectionConfigureHref(collectionKey);

  return (
    <div>
      {/* 1. Hero */}
      <PageHero
        title={data.title}
        image={data.heroImage}
        buttonLabel="Design Your Own"
        buttonHref={collectionConfigureHref}
      />

      {/* 2. Intro Line */}
      <section className="pp-inset pt-[clamp(40px,3.6vw,70px)] pb-[clamp(30px,3vw,58px)]">
        <p className="text-[clamp(20px,1.6vw,31px)] font-medium text-[#10112A] leading-[1.3] max-w-[33em]">
          {data.intro}
        </p>
      </section>

      {/* 3. Feature Cards (for aluminum, wood, acrylic, digital, accessible) */}
      {data.featureCards && <FeatureCards cards={data.featureCards} />}

      {/* 3b. Accessory Toggle Filter Tabs (for accessories) */}
      {collectionKey === 'accessories' && 'accessoryTabs' in data && data.accessoryTabs && (
        <section ref={gridRef} className="pp-inset pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <p className="text-sm font-semibold text-[#10112A]/70">
              Filter by category{' '}
              {selectedAccCat && (
                <button
                  type="button"
                  onClick={() => setSelectedAccCat(null)}
                  className="ml-2 text-[#136EB4] underline cursor-pointer"
                >
                  Show all ({ACCESSORIES.length})
                </button>
              )}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {data.accessoryTabs.map((tab) => {
              const active = selectedAccCat === tab.category;
              return (
                <button
                  key={tab.category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleAccessoryTab(tab.category)}
                  className={`flex flex-col items-center justify-between gap-3 p-4 pp-radius transition-all cursor-pointer ${
                    active
                      ? 'bg-[#D9E4EF] ring-2 ring-[#136EB4]'
                      : 'bg-[#EEF2F6] hover:ring-2 hover:ring-[#2490E3]'
                  }`}
                >
                  <div className="h-[82px] flex items-center justify-center">
                    <img
                      src={tab.icon}
                      alt={tab.label}
                      className="max-h-full w-auto object-contain"
                    />
                  </div>
                  <span className="text-sm font-semibold text-[#136EB4] text-center leading-snug">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Explore the {X} Collection Product Grid */}
      <section className="pp-inset py-[clamp(24px,3vw,56px)]">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
          <h2 className="text-pp-45 font-semibold text-[#10112A]">
            {collectionKey === 'accessories'
              ? selectedAccCat
                ? `${selectedAccCat}`
                : 'Explore All Accessories'
              : `Explore the ${data.collectionName} Collection`}
          </h2>
          <span className="text-sm font-medium text-[#10112A]/65 tabular-nums">
            {gridItems.length} {gridItems.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        <ProductGrid
          key={`${collectionKey}-${selectedAccCat || 'all'}`}
          items={gridItems}
          configuratorImage={data.configuratorTileImage}
          configuratorHref={collectionConfigureHref}
        />
      </section>

      {/* 5. Collection-Specific Extra Section */}
      {collectionKey === 'aluminum' && !Array.isArray(data.extraSection) && data.extraSection && (
        <section className="pp-inset py-[clamp(44px,5vw,88px)]">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-10 items-center">
            <div>
              <h2 className="text-pp-45 font-semibold text-[#10112A] leading-tight pp-balance">
                {data.extraSection.title}
              </h2>
              <p className="mt-4 text-pp-20 font-medium text-[#136EB4] leading-relaxed">
                {data.extraSection.text}
              </p>
              {'button' in data.extraSection &&
                data.extraSection.button &&
                'href' in data.extraSection.button && (
                  <div className="mt-7">
                    <Link href={data.extraSection.button.href} className="pp-btn-primary">
                      {data.extraSection.button.label}
                    </Link>
                  </div>
                )}
            </div>
            {'image' in data.extraSection && data.extraSection.image && (
              <div className="pp-radius overflow-hidden aspect-[474/283] bg-[#EEF2F6]">
                <img
                  src={data.extraSection.image}
                  alt={data.extraSection.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </section>
      )}

      {collectionKey === 'wood' && !Array.isArray(data.extraSection) && data.extraSection && (
        <section className="pp-inset py-[clamp(44px,5vw,88px)]">
          <div className="w-full lg:w-[92%] mb-8">
            <h2 className="text-pp-45 font-semibold text-[#10112A] pp-balance">
              {data.extraSection.title}
            </h2>
            <p className="mt-4 text-pp-20 font-medium text-[#136EB4] leading-[1.45]">
              {data.extraSection.text}
            </p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 sm:gap-2.5">
            {WOOD_FINISHES.map((sw) => (
              <div
                key={sw.name}
                className="group relative aspect-square rounded-[clamp(12px,1vw,18px)] overflow-hidden bg-[#EEF2F6]"
              >
                <img
                  src={sw.img}
                  alt={sw.code ? `${sw.name} ${sw.code}` : sw.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
                <div className="absolute inset-x-1.5 bottom-[14%] flex flex-col items-center text-center min-h-[2.7em] justify-start pointer-events-none">
                  <span className="text-[clamp(10.5px,0.76vw,14px)] font-medium text-white leading-[1.3] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                    {sw.name}
                  </span>
                  {sw.code && (
                    <span className="text-[clamp(10.5px,0.76vw,14px)] font-medium text-white/95 leading-[1.3] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      {sw.code}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {collectionKey === 'acrylic' && !Array.isArray(data.extraSection) && data.extraSection && (
        <section className="pp-inset py-[clamp(44px,5vw,88px)]">
          <div className="relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] aspect-[4/3] sm:aspect-[16/10] md:aspect-[16/8.5] flex items-end p-[clamp(24px,3.6vw,64px)]">
            {'image' in data.extraSection && data.extraSection.image && (
              <img
                src={data.extraSection.image}
                alt={data.extraSection.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#10112A]/85 via-[#10112A]/30 to-transparent" />
            <div className="relative z-10 w-full lg:w-3/4">
              <h2 className="text-pp-45 font-semibold leading-tight pp-balance">
                {data.extraSection.title}
              </h2>
              <p className="mt-3 text-pp-20 font-medium text-[#F8F9FA]/92 leading-relaxed">
                {data.extraSection.text}
              </p>
            </div>
          </div>
        </section>
      )}

      {collectionKey === 'digital' && !Array.isArray(data.extraSection) && data.extraSection && (
        <section className="pp-inset py-[clamp(44px,5vw,88px)]">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-10 items-center">
            <div>
              <h2 className="text-pp-45 font-semibold text-[#10112A] leading-tight pp-balance">
                {data.extraSection.title}
              </h2>
              <p className="mt-4 text-pp-20 font-medium text-[#136EB4] leading-relaxed">
                {data.extraSection.text}
              </p>
              {'ask' in data.extraSection && data.extraSection.ask && (
                <p className="mt-5 text-base font-semibold text-[#10112A]">
                  {data.extraSection.ask}
                </p>
              )}
              {'button' in data.extraSection &&
                data.extraSection.button &&
                'href' in data.extraSection.button && (
                  <div className="mt-4">
                    <Link href={data.extraSection.button.href} className="pp-btn-primary">
                      {data.extraSection.button.label}
                    </Link>
                  </div>
                )}
            </div>
            {'image' in data.extraSection && data.extraSection.image && (
              <div className="pp-radius overflow-hidden aspect-[474/283] bg-[#EEF2F6]">
                <img
                  src={data.extraSection.image}
                  alt={data.extraSection.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Accessible Extra Sections: HeightAdjuster + Holland Bloorview Case Study */}
      {collectionKey === 'accessible' && Array.isArray(data.extraSection) && (
        <>
          {data.extraSection.map((sec) => {
            if (sec.type === 'heightAdjuster' && sec.specs) {
              return (
                <HeightAdjuster
                  key={sec.type}
                  title={sec.title}
                  text={sec.text || ''}
                  specs={sec.specs}
                />
              );
            }
            if (sec.type === 'caseStudy' && sec.paragraphs) {
              return (
                <section key={sec.type} className="pp-inset py-[clamp(44px,5vw,88px)]">
                  <div className="w-full lg:w-3/4 mb-8">
                    <p className="text-pp-20 font-medium text-[#136EB4] mb-2">{sec.eyebrow}</p>
                    <h2 className="text-pp-45 font-semibold text-[#10112A] leading-tight pp-balance">
                      {sec.title}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-12 items-start">
                    {/* Embedded YouTube Video Player */}
                    <div className="w-full aspect-video pp-radius overflow-hidden bg-[#10112A] shadow-md">
                      <iframe
                        src="https://www.youtube.com/embed/eUMsq09wKyw?si=iJEiWHOu0auHD6i9"
                        title={sec.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    </div>

                    {/* Editorial Case Study Narrative */}
                    <div className="space-y-4">
                      {sec.paragraphs.map((p, idx) => (
                        <p
                          key={p}
                          className={
                            idx === 0
                              ? 'text-pp-20 font-medium text-[#136EB4] leading-relaxed'
                              : 'text-pp-18 text-[#10112A]/85 leading-relaxed'
                          }
                        >
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                </section>
              );
            }
            return null;
          })}
        </>
      )}

      {/* Accessories Extra Section: Protect Your Investment (image left, jumps to Road Cases) */}
      {collectionKey === 'accessories' && !Array.isArray(data.extraSection) && data.extraSection && (
        <section className="pp-inset py-[clamp(44px,5vw,88px)]">
          <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-10 items-center">
            {'image' in data.extraSection && data.extraSection.image && (
              <div className="pp-radius overflow-hidden aspect-[474/283] bg-[#EEF2F6]">
                <img
                  src={data.extraSection.image}
                  alt={data.extraSection.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div>
              <h2 className="text-pp-45 font-semibold text-[#10112A] leading-tight pp-balance">
                {data.extraSection.title}
              </h2>
              <p className="mt-4 text-pp-20 font-medium text-[#136EB4] leading-relaxed">
                {data.extraSection.text}
              </p>
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAccCat('Road Cases');
                    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="pp-btn-primary cursor-pointer"
                >
                  Explore Protective Solutions
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Spotlight Carousel (all collections except Accessible) */}
      {data.spotlight && (
        <SpotlightCarousel
          title={data.spotlight.title}
          text={data.spotlight.text}
          photos={data.spotlight.photos}
        />
      )}

      {/* 7. Customer Testimonials */}
      <TestimonialsSection />

      {/* 8. FAQ Grid */}
      {data.faq && <FAQGrid items={data.faq} />}

      {/* 9. USP Row */}
      <UspRow />
    </div>
  );
};

/* ================= Curated / Sub-line Collection Page (/best-sellers/, /new-arrivals/, /on-sale/, /aluminum/:line/) ================= */
export const CuratedCollectionPage: React.FC<{
  filterKey: string;
  title: string;
  subtitle: string;
  heroImage: string;
  heroImagePosition?: string;
}> = ({ filterKey, title, subtitle, heroImage, heroImagePosition = 'object-center' }) => {
  const items = getProductsByCollection(filterKey).map(productToCard);
  const curatedConfigureHref = getCollectionConfigureHref(filterKey);

  return (
    <div>
      <PageHero
        title={title}
        eyebrow="Podium Collections"
        image={heroImage}
        imagePosition={heroImagePosition}
        buttonLabel="Design Your Own Podium"
        buttonHref={curatedConfigureHref}
      />
      <section className="pp-inset py-[clamp(36px,4vw,72px)]">
        <p className="text-[clamp(20px,1.6vw,31px)] font-medium text-[#10112A] leading-[1.3] max-w-[40em] mb-10">
          {subtitle}
        </p>
        <ProductGrid
          items={items}
          configuratorImage="/images/collections/aluminum/configurator-tile.webp"
          configuratorHref={curatedConfigureHref}
        />
      </section>

      {/* Build Your Podium Configurator Promo Banner */}
      <section className="pp-inset pb-[clamp(44px,5vw,84px)]">
        <div className="relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] min-h-[320px] sm:min-h-[400px] md:aspect-[2000/725] flex items-end p-[clamp(24px,3.6vw,64px)]">
          <img
            src="/images/signage/configurator-banner.webp"
            alt="Build your own custom lectern with the Podium Pros configurator"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-[50%_30%]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(16,17,42,0.72) 0%, rgba(16,17,42,0.42) 48%, rgba(16,17,42,0.08) 78%)',
            }}
          />
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-pp-45 font-semibold leading-tight pp-balance">
              Create a podium as distinctive as your brand.
            </h2>
            <p className="mt-2.5 text-pp-20 font-medium text-[#F8F9FA]/95">
              Try our configurator
            </p>
            <div className="mt-5">
              <Link href={curatedConfigureHref} className="pp-btn-light">
                Build Your Podium
              </Link>
            </div>
          </div>
        </div>
      </section>

      <TestimonialsSection />
      <UspRow />
    </div>
  );
};
