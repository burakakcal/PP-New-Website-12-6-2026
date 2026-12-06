import React, { useEffect, useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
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

  return (
    <div>
      <PageHero
        title={landing.title}
        image={landing.heroImage}
        buttonLabel="Design Your Own Podium"
        buttonHref="/configure/"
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
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [activeWoodIdx, setActiveWoodIdx] = useState(0);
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

  return (
    <div>
      {/* 1. Hero */}
      <PageHero
        title={data.title}
        image={data.heroImage}
        buttonLabel="Design Your Own"
        buttonHref="/configure/"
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
              <p className="mt-4 text-pp-20 text-[#136EB4] leading-relaxed">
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
          <div className="max-w-3xl mb-8">
            <h2 className="text-pp-45 font-semibold text-[#10112A] pp-balance">
              {data.extraSection.title}
            </h2>
            <p className="mt-3 text-pp-20 text-[#10112A]/80 leading-relaxed">
              {data.extraSection.text}
            </p>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 pp-no-scrollbar">
            {WOOD_FINISHES.map((sw, idx) => {
              const selected = idx === activeWoodIdx;
              return (
                <button
                  key={sw.name}
                  type="button"
                  onClick={() => setActiveWoodIdx(idx)}
                  className={`shrink-0 w-[138px] text-left group cursor-pointer rounded-xl p-2 transition-all ${
                    selected ? 'bg-[#DCE8F3] ring-2 ring-[#136EB4]' : 'hover:bg-[#EEF2F6]'
                  }`}
                >
                  <div className="aspect-[87/83] rounded-lg overflow-hidden bg-[#EEF2F6]">
                    <img
                      src={sw.img}
                      alt={`${sw.name} ${sw.code}`}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <p className="mt-2.5 text-sm font-semibold text-[#10112A] leading-tight">
                    {sw.name}
                  </p>
                  {sw.code && (
                    <p className="text-xs font-mono text-[#136EB4] mt-0.5">{sw.code}</p>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-[#10112A]/70">
            Selected stain preview:{' '}
            <strong className="text-[#136EB4]">
              {WOOD_FINISHES[activeWoodIdx].name}{' '}
              {WOOD_FINISHES[activeWoodIdx].code && `(${WOOD_FINISHES[activeWoodIdx].code})`}
            </strong>{' '}
            — available across our custom hardwood lectern collection.
          </p>
        </section>
      )}

      {collectionKey === 'acrylic' && !Array.isArray(data.extraSection) && data.extraSection && (
        <section className="pp-inset py-[clamp(44px,5vw,88px)]">
          <div className="relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] aspect-[16/9] md:aspect-[1640/700] flex items-end p-[clamp(24px,3.6vw,64px)]">
            {'image' in data.extraSection && data.extraSection.image && (
              <img
                src={data.extraSection.image}
                alt={data.extraSection.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#10112A]/85 via-[#10112A]/35 to-transparent" />
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-pp-45 font-semibold leading-tight pp-balance">
                {data.extraSection.title}
              </h2>
              <p className="mt-3 text-pp-20 text-[#F8F9FA]/90 leading-relaxed">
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
              <p className="mt-4 text-pp-20 text-[#136EB4] leading-relaxed">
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
                  <div className="bg-[#EEF2F6] pp-radius p-[clamp(24px,3.2vw,56px)]">
                    {/* Video Thumbnail with Play Trigger */}
                    <button
                      type="button"
                      onClick={() => setVideoModalOpen(true)}
                      className="group relative w-full aspect-[16/9] max-h-[520px] pp-radius overflow-hidden bg-[#10112A] mb-8 cursor-pointer block"
                    >
                      <img
                        src={sec.thumbnail}
                        alt={sec.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-[#10112A]/35 flex items-center justify-center">
                        <span className="w-20 h-20 rounded-full bg-[#136EB4] group-hover:bg-[#2490E3] text-[#F8F9FA] flex items-center justify-center shadow-2xl transition-colors">
                          <Play className="w-8 h-8 fill-current ml-1" />
                        </span>
                      </div>
                    </button>

                    <p className="text-sm font-semibold text-[#136EB4] mb-2">{sec.eyebrow}</p>
                    <h2 className="text-pp-40 font-semibold text-[#10112A] pp-balance">
                      {sec.title}
                    </h2>
                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-pp-18 text-[#10112A]/85 leading-relaxed">
                      <div className="space-y-4">
                        {sec.paragraphs.slice(0, 2).map((p) => (
                          <p key={p}>{p}</p>
                        ))}
                      </div>
                      <div className="space-y-4">
                        {sec.paragraphs.slice(2).map((p) => (
                          <p key={p}>{p}</p>
                        ))}
                      </div>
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
              <p className="mt-4 text-pp-20 text-[#136EB4] leading-relaxed">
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

      {/* Video Modal for Holland Bloorview Case Study */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
          <div
            onClick={() => setVideoModalOpen(false)}
            className="absolute inset-0 bg-[#10112A]/80 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-4xl bg-[#10112A] rounded-2xl overflow-hidden shadow-2xl border border-white/15">
            <div className="flex items-center justify-between px-5 py-3 text-[#F8F9FA] border-b border-white/10">
              <span className="text-sm font-semibold">
                Holland Bloorview Kids Rehabilitation Hospital — Accessible Lectern
              </span>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                aria-label="Close video"
                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video w-full">
              <iframe
                src="https://www.youtube.com/embed/eUMsq09wKyw?autoplay=1"
                title="Holland Bloorview Accessible Lectern Case Study"
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ================= Curated / Sub-line Collection Page (/best-sellers/, /new-arrivals/, /on-sale/, /aluminum/:line/) ================= */
export const CuratedCollectionPage: React.FC<{
  filterKey: string;
  title: string;
  subtitle: string;
  heroImage: string;
}> = ({ filterKey, title, subtitle, heroImage }) => {
  const items = getProductsByCollection(filterKey).map(productToCard);

  return (
    <div>
      <PageHero
        title={title}
        eyebrow="Podium Collections"
        image={heroImage}
        buttonLabel="Design Your Own Podium"
        buttonHref="/configure/"
      />
      <section className="pp-inset py-[clamp(36px,4vw,72px)]">
        <p className="text-pp-30 font-medium text-[#10112A] max-w-3xl leading-snug mb-10">
          {subtitle}
        </p>
        <ProductGrid
          items={items}
          configuratorImage="/images/collections/aluminum/configurator-tile.webp"
        />
      </section>
      <TestimonialsSection />
      <UspRow />
    </div>
  );
};
