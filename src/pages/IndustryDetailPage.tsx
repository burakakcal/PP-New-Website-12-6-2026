import React from 'react';
import industriesData from '../data/industries.json';
import { useStore } from '../context/StoreContext';
import { assetUrl, findCatalogItemsByNames } from '../utils/catalog';
import { PageHero, ProductGrid, FAQGrid, UspRow } from '../components/SharedSections';

export function IndustryDetailPage({ slug }: { slug: string }) {
  const { navigate } = useStore();
  const ind: any =
    industriesData.industries.find((item) => item.slug === slug) ||
    industriesData.industries[0];

  const recommended = findCatalogItemsByNames(ind.recommendedProducts?.productNames || []);
  const mosaicPhotos: Array<{ image: string; alt?: string }> = ind.gallery?.photos || [];

  return (
    <div>
      {/* 1. Hero */}
      <PageHero
        eyebrow={ind.hero.eyebrow}
        title={ind.hero.title}
        image={ind.hero.image}
        buttonLabel={ind.hero.button.label}
        buttonHref={ind.hero.button.href}
      />

      {/* 2. Lead & Intro */}
      <section className="pp-inset pt-14 lg:pt-20">
        <p className="pp-t40 text-[#10112A] max-w-[30em]">{ind.lead}</p>
        <p className="pp-t25 text-[#10112A]/80 mt-5 max-w-[58em]">{ind.intro}</p>
      </section>

      {/* 3. Blue Feature Panel (2 columns: story left, 4 white-icon features right) */}
      <section className="pp-inset pt-14 lg:pt-20">
        <div className="pp-radius bg-[#136EB4] text-[#F8F9FA] p-7 sm:p-11 lg:p-14 grid grid-cols-1 min-[1101px]:grid-cols-12 gap-10 lg:gap-12">
          <div className="min-[1101px]:col-span-5 flex flex-col justify-center">
            <h2 className="pp-t45 text-[#F8F9FA]">{ind.featurePanel.title}</h2>
            <p className="mt-4 text-[16px] lg:text-[18px] text-[#F8F9FA]/90 leading-relaxed">
              {ind.featurePanel.text}
            </p>
          </div>

          <div className="min-[1101px]:col-span-7 space-y-6">
            {ind.featurePanel.features.map(
              (feat: { title: string; text: string; icon: string }) => (
                <div key={feat.title} className="flex items-start gap-5">
                  <img
                    src={assetUrl(feat.icon)}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 sm:w-[74px] sm:h-[74px] object-contain shrink-0"
                  />
                  <div>
                    <h3 className="text-[20px] sm:text-[23px] font-semibold text-[#F8F9FA]">
                      {feat.title}
                    </h3>
                    <p className="mt-1 text-[15px] sm:text-[17px] text-[#F8F9FA]/88 leading-relaxed">
                      {feat.text}
                    </p>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* 4. Large Photo Banner */}
      <section className="pp-gutter pt-14 lg:pt-24">
        <div className="relative pp-radius overflow-hidden aspect-[1640/700] min-h-[300px] bg-[#10112A] flex items-end">
          <img
            src={assetUrl(ind.banner.image)}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10112A]/78 via-[#10112A]/20 to-transparent" />
          <h2 className="relative z-10 p-7 sm:p-12 lg:p-16 pp-t45 text-[#F8F9FA] max-w-3xl">
            {ind.banner.title}
          </h2>
        </div>
      </section>

      {/* 5. Use Cases (3 x 2 grid with no backgrounds) */}
      <section className="pp-inset pt-16 lg:pt-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
          {ind.useCases.map((uc: { title: string; text: string }) => (
            <div key={uc.title}>
              <h3 className="text-[21px] sm:text-[24px] font-semibold text-[#10112A] leading-snug">
                {uc.title}
              </h3>
              <p className="mt-2.5 text-[15px] sm:text-[17px] text-[#10112A]/80 leading-relaxed">
                {uc.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Recommended Podium Collections (4 products + ConfiguratorTile) */}
      <section className="pp-inset pt-16 lg:pt-24">
        <h2 className="pp-t45 text-[#10112A] mb-8 lg:mb-10">
          {ind.recommendedProducts.title}
        </h2>
        <ProductGrid
          products={recommended}
          configuratorImage={ind.recommendedProducts.configuratorTileImage}
          initialLimit={4}
        />
      </section>

      {/* 7. Two Photo Cards (Digital & Accessible) */}
      <section className="pp-inset pt-16 lg:pt-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
          {[ind.digitalCard, ind.accessibleCard].filter(Boolean).map((card: any) => (
            <article key={card.title} className="flex flex-col">
              <div className="pp-radius overflow-hidden aspect-[790/510] bg-[#EEF2F6]">
                <img
                  src={assetUrl(card.image)}
                  alt={card.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="pp-t35 text-[#10112A] mt-6">{card.title}</h3>
              <div className="mt-3 space-y-3 text-[16px] sm:text-[17px] text-[#10112A]/80 leading-relaxed flex-1">
                {card.paragraphs.map((p: string, i: number) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => navigate(card.button.href)}
                  className="pp-btn-primary"
                >
                  {card.button.label}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 8. AV-only: Featured Projects & Case Studies (2x2 blue cards with white logos) */}
      {ind.caseStudies?.cards && (
        <section className="pp-inset pt-16 lg:pt-24">
          <h2 className="pp-t45 text-[#10112A] mb-8 lg:mb-10">{ind.caseStudies.title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ind.caseStudies.cards.map(
              (cs: { title: string; logo: string; button: { label: string; href: string } }) => (
                <article
                  key={cs.title}
                  className="pp-radius bg-[#136EB4] hover:bg-[#0f5c98] text-[#F8F9FA] p-8 sm:p-10 min-h-[340px] flex flex-col justify-between transition-colors"
                >
                  <div>
                    <img
                      src={assetUrl(cs.logo)}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-14 sm:h-16 w-auto max-w-[220px] object-contain"
                    />
                  </div>
                  <div className="mt-8">
                    <h3 className="pp-t30 font-medium text-[#F8F9FA]">{cs.title}</h3>
                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={() => navigate(cs.button.href)}
                        className="pp-btn-light text-sm py-2.5 px-5"
                      >
                        {cs.button.label}
                      </button>
                    </div>
                  </div>
                </article>
              )
            )}
          </div>
        </section>
      )}

      {/* 9. Hotels-only: Trusted by Leading Names in Hospitality */}
      {ind.partnerLogos?.logos && (
        <section className="pp-inset pt-16 lg:pt-24 text-center">
          <h2 className="pp-t45 text-[#10112A]">{ind.partnerLogos.title}</h2>
          <p className="pp-t30 text-[#136EB4] mt-2">{ind.partnerLogos.subtitle}</p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-8 sm:gap-12 lg:gap-16">
            {ind.partnerLogos.logos.map((logo: { name: string; image: string }) => (
              <img
                key={logo.name}
                src={assetUrl(logo.image)}
                alt={logo.name}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-16 sm:h-24 lg:h-28 w-auto max-w-[180px] object-contain opacity-90"
              />
            ))}
          </div>
        </section>
      )}

      {/* 10. 7-Photo Full-Width Mosaic */}
      {mosaicPhotos.length >= 7 && (
        <section className="pp-gutter pt-16 lg:pt-24 space-y-3.5">
          {/* Row 1: Big left + right 2-top / 1-bottom */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            <div className="pp-radius overflow-hidden aspect-[4/3] lg:aspect-auto lg:h-[520px] bg-[#EEF2F6]">
              <img
                src={assetUrl(mosaicPhotos[0].image)}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-rows-2 gap-3.5 lg:h-[520px]">
              <div className="grid grid-cols-2 gap-3.5">
                <div className="pp-radius overflow-hidden bg-[#EEF2F6]">
                  <img
                    src={assetUrl(mosaicPhotos[1].image)}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pp-radius overflow-hidden bg-[#EEF2F6]">
                  <img
                    src={assetUrl(mosaicPhotos[2].image)}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="pp-radius overflow-hidden bg-[#EEF2F6]">
                <img
                  src={assetUrl(mosaicPhotos[3].image)}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Row 2: 3 photos (proportional widths ~27% / 50% / 23%) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-3 pp-radius overflow-hidden h-[240px] lg:h-[340px] bg-[#EEF2F6]">
              <img
                src={assetUrl(mosaicPhotos[4].image)}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-6 pp-radius overflow-hidden h-[240px] lg:h-[340px] bg-[#EEF2F6]">
              <img
                src={assetUrl(mosaicPhotos[5].image)}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-3 pp-radius overflow-hidden h-[240px] lg:h-[340px] bg-[#EEF2F6]">
              <img
                src={assetUrl(mosaicPhotos[6].image)}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* 11. FAQ */}
      {ind.faq && <FAQGrid items={ind.faq} />}

      {/* 12. Why Podium Pros */}
      <UspRow />
    </div>
  );
}
