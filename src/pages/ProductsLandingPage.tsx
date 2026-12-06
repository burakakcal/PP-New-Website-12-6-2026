import React, { useState } from 'react';
import collectionsData from '../data/collections.json';
import { useStore } from '../context/StoreContext';
import { assetUrl, filterCollectionProducts } from '../utils/catalog';
import {
  PageHero,
  ProductGrid,
  FAQGrid,
  UspRow,
} from '../components/SharedSections';

type CollectionKey = 'aluminum' | 'wood' | 'acrylic' | 'digital' | 'accessible' | 'accessories';

export function ProductsLandingPage() {
  const { navigate } = useStore();
  const landing = collectionsData._landing;
  const [activeTab, setActiveTab] = useState<CollectionKey>('aluminum');

  const activeCol = (collectionsData as any)[activeTab];
  const products = filterCollectionProducts(activeTab);

  return (
    <div>
      <PageHero
        title={landing.title}
        image="images/collections/landing/hero.webp"
        buttonLabel="Design Your Own Podium"
        buttonHref="/configure/"
      />

      {/* 6 Collection Tabs */}
      <section className="pp-inset pt-12 lg:pt-16">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {landing.tabs.map((tab) => {
            const active = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key as CollectionKey)}
                className={`pp-radius p-4 flex flex-col items-center justify-between gap-3 transition-all ${
                  active
                    ? 'bg-[#D9E4EF] ring-2 ring-[#2490E3]'
                    : 'bg-[#EEF2F6] hover:ring-2 hover:ring-[#2490E3]'
                }`}
              >
                <div className="h-24 w-full flex items-center justify-center">
                  <img
                    src={assetUrl(tab.icon)}
                    alt={tab.label}
                    referrerPolicy="no-referrer"
                    className="max-h-full max-w-full object-contain mix-blend-multiply"
                  />
                </div>
                <span className="text-sm sm:text-base font-semibold text-[#10112A] whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Collection Header & Grid */}
        <div className="mt-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="pp-t40 text-[#10112A]">
                Explore the {activeCol?.collectionName || activeTab} Collection
              </h2>
              {activeCol?.intro && (
                <p className="mt-2 text-base text-[#10112A]/75 max-w-2xl">
                  {activeCol.intro}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => navigate(`/${activeTab}/`)}
              className="pp-btn-outline shrink-0"
            >
              View the {activeCol?.collectionName || activeTab} page
            </button>
          </div>

          <ProductGrid
            key={activeTab}
            products={products}
            configuratorImage={activeCol?.configuratorTileImage}
          />
        </div>
      </section>

      {/* Blue FAQ Cards (Products Landing variant) */}
      <FAQGrid items={landing.faq} variant="blue" />

      {/* Ask A Podium Expert Banner */}
      <section className="pp-inset pt-16 lg:pt-24">
        <div className="relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
            <h2 className="pp-t45 text-[#F8F9FA]">Ask A Podium Expert For Advice</h2>
            <p className="mt-3 text-base sm:text-lg text-[#F8F9FA]/85 leading-relaxed">
              Need help matching finishes, integrating AV equipment, or confirming freight timelines? Our Canadian specialists are ready to help.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/contact-us/')}
                className="pp-btn-primary"
              >
                Talk To Our Team
              </button>
              <button
                type="button"
                onClick={() => navigate('/find-your-podium/')}
                className="pp-btn-light"
              >
                Find Your Podium
              </button>
            </div>
          </div>
          <div className="lg:col-span-6 min-h-[260px]">
            <img
              src={assetUrl('images/finder/ask-an-expert.webp')}
              alt="Podium Pros specialist"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <UspRow />
    </div>
  );
}
