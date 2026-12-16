import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Play,
  Search,
  X,
} from 'lucide-react';
import { COLLECTIONS, PRODUCTS, findProductByName } from '../lib/catalog';
import { useApp } from '../lib/store';
import {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  BUYING_GUIDES,
  CASE_STUDIES,
  FEATURED_BUYING_GUIDE,
  PHOTO_GALLERY_ITEMS,
  RESOURCES_LANDING,
  VIDEO_LIBRARY_ITEMS,
  type BlogCategory,
  type BlogContentBlock,
  type BuyingGuideItem,
  type PhotoGalleryCategory,
  type VideoCategory,
  type VideoLibraryItem,
} from '../data/resources';
import { GalleryInfoPhoto } from '../components/GalleryInfoPhoto';
import { Link } from '../components/Link';
import { PageHero, UspRow } from '../components/Sections';
import blogArchiveHero from '../assets/images/blog_archive_hero_1796794363408.jpg';

/* ============================================================================
 * SHARED: Bottom "Let's create something exceptional" CTA Photo Banner
 * Matches PDF pages 14–19 consistently
 * ==========================================================================*/
const ResourcesCtaBanner: React.FC = () => {
  const cta = RESOURCES_LANDING.ctaBanner;
  return (
    <section className="pp-inset py-[clamp(24px,3vw,56px)]">
      <div className="relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] aspect-[16/10] md:aspect-[1638/660] flex items-end p-[clamp(24px,3.6vw,64px)]">
        <img
          src={cta.image}
          alt={cta.title}
          loading="lazy"
          className={`absolute inset-0 w-full h-full object-cover scale-[1.04] ${cta.imagePosition}`}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(16,17,42,0.84) 0%, rgba(16,17,42,0.5) 56%, rgba(16,17,42,0.12) 100%)',
          }}
        />
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-pp-40 font-semibold leading-tight pp-balance">{cta.title}</h2>
          <p className="mt-3 text-pp-25 text-[#F8F9FA]/90 leading-relaxed">{cta.text}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {cta.buttons.map((b) => (
              <Link key={b.label} href={b.href} className="pp-btn-light">
                {b.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
 * 1. RESOURCES LANDING PAGE (/resources/) — PDF Page 14
 * ==========================================================================*/
export const ResourcesLandingPage: React.FC = () => {
  const { hero, lead, cards, finderBanner } = RESOURCES_LANDING;
  const [buyingGuides, photoGallery, videoGallery, caseStudies, blog] = cards;

  return (
    <div>
      {/* Hero */}
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        image={hero.image}
        imagePosition={hero.imagePosition}
        buttonLabel={hero.buttonLabel}
        buttonHref={hero.buttonHref}
        titleMaxWidth="max-w-[18ch]"
      />

      {/* Lead Statement */}
      <section className="pp-inset pt-[clamp(40px,3.8vw,72px)] pb-[clamp(28px,3vw,56px)]">
        <h2 className="text-pp-40 font-medium text-[#10112A] leading-[1.3] max-w-[34em] pp-balance">
          {lead}
        </h2>
      </section>

      {/* Asymmetric Resource Feature Grid (Matches PDF Page 14) */}
      <section className="pp-inset pb-[clamp(40px,4.5vw,84px)] space-y-[clamp(36px,4.5vw,84px)]">
        {/* Block 1: Buying Guides — text left, wide image right */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.9fr] gap-8 items-center">
          <div className="order-2 lg:order-1">
            <h3 className="text-pp-35 font-semibold text-[#10112A] leading-tight">
              {buyingGuides.title}
            </h3>
            <p className="mt-3 text-pp-25 text-[#10112A]/80 leading-relaxed">
              {buyingGuides.text}
            </p>
            <div className="mt-6">
              <Link href={buyingGuides.href} className="pp-btn-primary">
                {buyingGuides.ctaLabel}
              </Link>
            </div>
          </div>
          <Link
            href={buyingGuides.href}
            className="order-1 lg:order-2 block pp-radius overflow-hidden aspect-[1089/510] bg-[#EEF2F6]"
          >
            <img
              src={buyingGuides.image}
              alt={buyingGuides.title}
              loading="lazy"
              className={`w-full h-full object-cover ${buyingGuides.imagePosition || 'object-center'} scale-[1.04] hover:scale-[1.07] transition-transform duration-300`}
            />
          </Link>
        </div>

        {/* Block 2: Photo Gallery — full-width image, text below */}
        <div>
          <Link
            href={photoGallery.href}
            className="block pp-radius overflow-hidden aspect-[1638/540] bg-[#EEF2F6]"
          >
            <img
              src={photoGallery.image}
              alt={photoGallery.title}
              loading="lazy"
              className={`w-full h-full object-cover ${photoGallery.imagePosition || 'object-center'} scale-[1.04] hover:scale-[1.07] transition-transform duration-300`}
            />
          </Link>
          <div className="mt-6 max-w-3xl">
            <h3 className="text-pp-35 font-semibold text-[#10112A]">{photoGallery.title}</h3>
            <p className="mt-2.5 text-pp-25 text-[#10112A]/80 leading-relaxed">
              {photoGallery.text}
            </p>
            <div className="mt-5">
              <Link href={photoGallery.href} className="pp-btn-primary">
                {photoGallery.ctaLabel}
              </Link>
            </div>
          </div>
        </div>

        {/* Blocks 3 & 4: Video Gallery & Case Studies — two 50/50 side-by-side cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[videoGallery, caseStudies].map((item) => (
            <div key={item.id} className="flex flex-col">
              <Link
                href={item.href}
                className="block pp-radius overflow-hidden aspect-[790/510] bg-[#EEF2F6]"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className={`w-full h-full object-cover ${item.imagePosition || 'object-center'} scale-[1.04] hover:scale-[1.07] transition-transform duration-300`}
                />
              </Link>
              <h3 className="mt-5 text-pp-35 font-semibold text-[#10112A] leading-tight">
                {item.title}
              </h3>
              <p className="mt-2.5 text-pp-20 text-[#10112A]/80 leading-relaxed flex-1">
                {item.text}
              </p>
              <div className="mt-5">
                <Link href={item.href} className="pp-btn-primary">
                  {item.ctaLabel}
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Block 5: Blog — image left, text right */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-8 items-center">
          <Link
            href={blog.href}
            className="block pp-radius overflow-hidden aspect-[790/510] bg-[#EEF2F6]"
          >
            <img
              src={blog.image}
              alt={blog.title}
              loading="lazy"
              className={`w-full h-full object-cover ${blog.imagePosition || 'object-center'} scale-[1.04] hover:scale-[1.07] transition-transform duration-300`}
            />
          </Link>
          <div>
            <h3 className="text-pp-35 font-semibold text-[#10112A] leading-tight">{blog.title}</h3>
            <p className="mt-3 text-pp-25 text-[#10112A]/80 leading-relaxed">{blog.text}</p>
            <div className="mt-6">
              <Link href={blog.href} className="pp-btn-primary">
                {blog.ctaLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Blue Product Finder Banner */}
      <section className="pp-inset pb-[clamp(24px,3vw,56px)]">
        <div className="bg-[#136EB4] text-[#F8F9FA] pp-radius px-[clamp(24px,4vw,72px)] py-[clamp(36px,4vw,68px)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-pp-40 font-semibold leading-tight pp-balance">
              {finderBanner.title}
            </h2>
            <p className="mt-3 text-pp-20 text-[#F8F9FA]/90 leading-relaxed">
              {finderBanner.text}
            </p>
          </div>
          <div className="shrink-0">
            <Link href={finderBanner.buttonHref} className="pp-btn-light">
              {finderBanner.buttonLabel}
            </Link>
          </div>
        </div>
      </section>

      <ResourcesCtaBanner />
      <UspRow />
    </div>
  );
};

/* ============================================================================
 * 2. BUYING GUIDES PAGE (/buying-guides/) — PDF Page 15
 * Includes print-sharp branded guide cover cards + interactive Guide Reader &
 * working downloadable guide sheet (no dead clicks!)
 * ==========================================================================*/
function downloadGuidePdf(guide: BuyingGuideItem) {
  const a = document.createElement('a');
  a.href = guide.pdfUrl;
  a.download = `Podium-Pros-${guide.slug}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

const GuideCoverMockup: React.FC<{ guide: BuyingGuideItem }> = ({ guide }) => (
  <div className="relative w-[205px] sm:w-[228px] aspect-[8.5/11] rounded-[6px] overflow-hidden bg-[#10112A] shadow-[0_18px_32px_-12px_rgba(16,17,42,0.34)] border border-[#10112A]/12 transition-transform duration-300 group-hover:-translate-y-1.5">
    <img
      src={guide.coverPageImage || guide.coverImage}
      alt={`${guide.title} buying guide cover`}
      loading="lazy"
      className="w-full h-full object-cover object-top"
    />
  </div>
);

export const BuyingGuidesPage: React.FC = () => {
  const { showToast } = useApp();
  const [activeGuide, setActiveGuide] = useState<BuyingGuideItem | null>(null);

  useEffect(() => {
    if (!activeGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveGuide(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeGuide]);

  const handleDownload = (guide: BuyingGuideItem) => {
    downloadGuidePdf(guide);
    showToast(`Downloading "${guide.title}" PDF`);
  };

  return (
    <div>
      {/* Hero */}
      <PageHero
        eyebrow="Resources"
        title="Buying Guides"
        image="/assets/aistudio/Lobby_Conversation_Beside_the_Interior_Podium_d6bc2c4f.webp"
        imagePosition="object-[50%_20%] scale-[1.06]"
        buttonLabel="Design Your Own Podium"
        buttonHref="/configure/"
      />

      {/* Intro */}
      <section className="pp-inset pt-[clamp(40px,3.8vw,72px)] pb-[clamp(28px,3vw,52px)]">
        <h2 className="text-pp-40 font-medium text-[#10112A] leading-[1.3] max-w-[34em] pp-balance">
          Explore expert advice and practical insights to help you choose the right podium with
          confidence.
        </h2>
      </section>

      {/* Featured Buying Guide Split Section */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-14 items-center bg-[#EEF2F6] pp-radius p-[clamp(26px,3.6vw,60px)]">
          <div>
            <p className="text-sm font-semibold text-[#136EB4] mb-2">
              {FEATURED_BUYING_GUIDE.category}
            </p>
            <h2 className="text-pp-40 font-semibold text-[#10112A] leading-tight pp-balance">
              {FEATURED_BUYING_GUIDE.title}
            </h2>
            <p className="mt-4 text-pp-20 text-[#10112A]/80 leading-relaxed">
              {FEATURED_BUYING_GUIDE.summary}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleDownload(FEATURED_BUYING_GUIDE)}
                className="pp-btn-primary cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Guide</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveGuide(FEATURED_BUYING_GUIDE)}
                className="pp-btn-outline text-sm cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>Preview Guide</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveGuide(FEATURED_BUYING_GUIDE)}
            aria-label={`Preview ${FEATURED_BUYING_GUIDE.title}`}
            className="group relative flex items-center justify-center rounded-2xl overflow-hidden bg-white p-2 sm:p-4 border border-[#D8E0EA]/80 cursor-pointer"
          >
            <img
              src={FEATURED_BUYING_GUIDE.coverImage}
              alt="A Guide to Choosing the Right Lectern open booklet preview"
              className="w-full max-w-[620px] h-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </button>
        </div>
      </section>

      {/* Explore Our Buying Guides — 3×3 Grid (All 9 Guides from PDF Page 15) */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <h2 className="text-pp-45 font-semibold text-[#10112A] mb-[clamp(28px,3vw,52px)]">
          Explore our buying guides
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {BUYING_GUIDES.map((guide) => (
            <article key={guide.slug} className="group flex flex-col">
              <button
                type="button"
                onClick={() => setActiveGuide(guide)}
                aria-label={`Preview ${guide.title}`}
                className="w-full bg-[#EEF2F6] pp-radius py-8 px-6 flex items-center justify-center aspect-[4/3.6] hover:bg-[#E4ECF4] transition-colors cursor-pointer"
              >
                <GuideCoverMockup guide={guide} />
              </button>
              <div className="mt-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#10112A]/60 mb-1.5">
                    {guide.category} · {guide.pages}-page PDF · {guide.readTime}
                  </p>
                  <h3 className="text-pp-25 font-semibold text-[#136EB4] leading-snug">
                    <button
                      type="button"
                      onClick={() => setActiveGuide(guide)}
                      className="text-left hover:text-[#2490E3] transition-colors cursor-pointer"
                    >
                      {guide.title}
                    </button>
                  </h3>
                  <p className="mt-2 text-sm text-[#10112A]/75 leading-relaxed">{guide.summary}</p>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleDownload(guide)}
                    className="pp-btn-primary text-sm px-5 py-2.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Guide</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveGuide(guide)}
                    className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3] inline-flex items-center gap-1.5 px-2 py-1.5 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Preview</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ResourcesCtaBanner />
      <UspRow />

      {/* Interactive Buying Guide Reader & Download Modal */}
      {activeGuide && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 bg-[#10112A]/65 backdrop-blur-[2px]"
          onClick={() => setActiveGuide(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] bg-[#F8F9FA] text-[#10112A] pp-radius shadow-2xl border border-[#D8E0EA] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 px-6 sm:px-8 py-5 bg-[#EEF2F6] border-b border-[#D8E0EA]">
              <div>
                <p className="text-xs font-semibold text-[#136EB4]">
                  {activeGuide.category} · {activeGuide.pages} Pages · {activeGuide.readTime}
                </p>
                <h2 id="guide-modal-title" className="text-2xl font-semibold text-[#10112A] mt-1">
                  {activeGuide.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                aria-label="Close buying guide preview"
                className="w-9 h-9 rounded-full border border-[#D8E0EA] bg-[#F8F9FA] flex items-center justify-center hover:bg-[#136EB4] hover:text-[#F8F9FA] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-6">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <a
                  href={activeGuide.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open full PDF in new tab"
                  className="w-[140px] sm:w-[165px] aspect-[8.5/11] rounded-[6px] overflow-hidden shadow-md border border-[#10112A]/12 shrink-0 bg-[#10112A] hover:opacity-95 transition-opacity"
                >
                  <img
                    src={activeGuide.coverPageImage || activeGuide.coverImage}
                    alt={`${activeGuide.title} cover page`}
                    className="w-full h-full object-cover object-top"
                  />
                </a>
                <div className="flex-1 space-y-4">
                  <p className="text-base text-[#10112A]/85 leading-relaxed">
                    {activeGuide.subtitle}
                  </p>
                  <div className="bg-[#EEF2F6] rounded-xl p-5 space-y-2.5">
                    <p className="text-sm font-semibold text-[#136EB4] flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      What’s Inside This {activeGuide.pages}-Page Guide
                    </p>
                    <ul className="space-y-2">
                      {activeGuide.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2.5 text-sm text-[#10112A]/85">
                          <Check className="w-4 h-4 text-[#136EB4] mt-0.5 shrink-0" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {activeGuide.previewPages && activeGuide.previewPages.length > 1 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#10112A]/60 mb-3">
                    Inside Preview ({activeGuide.previewPages.length} Pages)
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                    {activeGuide.previewPages.map((pageSrc, idx) => (
                      <a
                        key={pageSrc}
                        href={activeGuide.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative aspect-[8.5/11] rounded-[4px] overflow-hidden border border-[#D8E0EA] bg-white shadow-sm hover:border-[#136EB4] transition-colors"
                      >
                        <img
                          src={pageSrc}
                          alt={`${activeGuide.title} page ${idx + 1}`}
                          loading="lazy"
                          className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-200"
                        />
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-[#10112A]/75 text-white text-[10px] font-medium">
                          {idx + 1}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-5">
                {activeGuide.sections.map((sec) => (
                  <div key={sec.heading}>
                    <h3 className="text-lg font-semibold text-[#10112A]">{sec.heading}</h3>
                    <p className="mt-2 text-sm sm:text-base text-[#10112A]/80 leading-relaxed">
                      {sec.body}
                    </p>
                    {sec.bullets && (
                      <ul className="mt-3 space-y-1.5 pl-5 list-disc text-sm text-[#10112A]/80">
                        {sec.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="px-6 sm:px-8 py-4 bg-[#EEF2F6] border-t border-[#D8E0EA] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleDownload(activeGuide)}
                  className="pp-btn-primary text-sm px-5 py-2.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
                <a
                  href={activeGuide.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pp-btn-outline text-sm px-4 py-2.5"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Full PDF</span>
                </a>
              </div>
              <Link
                href={`/blog/${activeGuide.blogSlug}/`}
                onNavigate={() => setActiveGuide(null)}
                className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3] inline-flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                <span>Read Full Article</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. PHOTO GALLERY PAGE (/photo-gallery/) — PDF Page 16
 * Category icon tabs (matching Products Landing) + repeating 7-photo mosaics
 * with GalleryInfoPhoto blue teardrop info markers + Load More
 * ==========================================================================*/
const PhotoMosaicBlock: React.FC<{
  photos: Array<{ id: string; src: string; alt: string }>;
}> = ({ photos }) => {
  if (photos.length === 0) return null;

  // Full 7-photo mosaic matching Kasia's exact proportions (PDF page 16)
  if (photos.length >= 7) {
    return (
      <>
        <div className="hidden md:flex flex-col gap-3.5">
          {/* Row 1 */}
          <div className="grid grid-cols-2 gap-3.5 h-[clamp(360px,35vw,640px)]">
            <GalleryInfoPhoto
              src={photos[0].src}
              alt={photos[0].alt}
              className="pp-radius h-full"
            />
            <div className="grid grid-rows-[1.12fr_1fr] gap-3.5 min-h-0 h-full">
              <div className="grid grid-cols-2 gap-3.5 min-h-0 h-full">
                <GalleryInfoPhoto
                  src={photos[1].src}
                  alt={photos[1].alt}
                  className="pp-radius h-full"
                />
                <GalleryInfoPhoto
                  src={photos[2].src}
                  alt={photos[2].alt}
                  className="pp-radius h-full"
                />
              </div>
              <GalleryInfoPhoto
                src={photos[3].src}
                alt={photos[3].alt}
                className="pp-radius h-full"
              />
            </div>
          </div>
          {/* Row 2 */}
          <div className="grid grid-cols-[1.25fr_2.3fr_1fr] gap-3.5 h-[clamp(220px,22vw,410px)]">
            {[photos[4], photos[5], photos[6]].map((p) => (
              <GalleryInfoPhoto key={p.id} src={p.src} alt={p.alt} className="pp-radius h-full" />
            ))}
          </div>
        </div>

        {/* Mobile Grid */}
        <div className="grid grid-cols-2 gap-3 md:hidden">
          {photos.slice(0, 7).map((p, idx) => (
            <GalleryInfoPhoto
              key={p.id}
              src={p.src}
              alt={p.alt}
              className={`pp-radius ${idx === 0 ? 'col-span-2 aspect-[16/10]' : 'aspect-square'}`}
            />
          ))}
        </div>
      </>
    );
  }

  // Balanced fallback grid for partial remainder (< 7 photos)
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {photos.map((p) => (
        <GalleryInfoPhoto key={p.id} src={p.src} alt={p.alt} className="pp-radius aspect-[4/3]" />
      ))}
    </div>
  );
};

export const PhotoGalleryPage: React.FC = () => {
  const tabs = COLLECTIONS._landing.tabs;
  const [activeCategory, setActiveCategory] = useState<PhotoGalleryCategory>('all');
  const [visibleCount, setVisibleCount] = useState(14);

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return PHOTO_GALLERY_ITEMS;
    return PHOTO_GALLERY_ITEMS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const visible = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - visible.length);

  // Chunk into 7-photo mosaic blocks
  const blocks: Array<typeof visible> = [];
  for (let i = 0; i < visible.length; i += 7) {
    blocks.push(visible.slice(i, i + 7));
  }

  const handleCategoryToggle = (key: Exclude<PhotoGalleryCategory, 'all'>) => {
    setVisibleCount(14);
    setActiveCategory((curr) => (curr === key ? 'all' : key));
  };

  return (
    <div>
      {/* Hero */}
      <PageHero
        eyebrow="Resources"
        title="Photo Gallery"
        image="/assets/aistudio/photo-gallery-mockup_9f040712.webp"
        imagePosition="object-center scale-[1.06]"
        buttonLabel="Design Your Own Podium"
        buttonHref="/configure/"
      />

      {/* Intro */}
      <section className="pp-inset pt-[clamp(40px,3.8vw,72px)] pb-[clamp(24px,2.5vw,44px)]">
        <h2 className="text-pp-40 font-medium text-[#10112A] leading-[1.3] max-w-[36em] pp-balance">
          Explore our podiums and lecterns in real-world settings, showcasing distinctive designs,
          custom finishes and branding possibilities.
        </h2>
      </section>

      {/* Category Filter Bar (Matches Products Landing + PDF Page 16) */}
      <section className="pp-inset pb-[clamp(28px,3vw,48px)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <p className="text-sm font-medium text-[#10112A]/70">
            Filter photos by collection ({filtered.length}{' '}
            {filtered.length === 1 ? 'photo' : 'photos'})
          </p>
          {activeCategory !== 'all' && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setVisibleCount(14);
              }}
              className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3] cursor-pointer"
            >
              Show All Photos
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filter photo gallery by category"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
        >
          {tabs.map((tab) => {
            const key = tab.key as Exclude<PhotoGalleryCategory, 'all'>;
            const isSelected = activeCategory === key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleCategoryToggle(key)}
                className={`flex flex-col items-center justify-between gap-3 p-4 sm:p-5 pp-radius transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#D9E4EF] ring-2 ring-[#136EB4]'
                    : 'bg-[#EEF2F6] hover:ring-2 hover:ring-[#2490E3]'
                }`}
              >
                <div className="h-[76px] sm:h-[90px] flex items-center justify-center">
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
      </section>

      {/* Full-Width Repeating 7-Photo Mosaic Gallery */}
      <section className="pp-gutter pb-[clamp(40px,4.5vw,80px)] space-y-3.5">
        {blocks.map((block, idx) => (
          <PhotoMosaicBlock key={`${activeCategory}-${idx}`} photos={block} />
        ))}

        {remaining > 0 && (
          <div className="pt-8 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 14)}
              className="pp-btn-outline cursor-pointer"
            >
              Load More ({remaining})
            </button>
          </div>
        )}
      </section>

      <ResourcesCtaBanner />
      <UspRow />
    </div>
  );
};

/* ============================================================================
 * 4. VIDEO LIBRARY PAGE (/video-library/ & /video-gallery/) — PDF Page 17
 * ==========================================================================*/
const VIDEO_FILTERS: Array<{ key: VideoCategory; label: string }> = [
  { key: 'product-videos', label: 'Product Videos' },
  { key: 'behind-the-scenes', label: 'Behind the Scenes' },
  { key: 'our-customers', label: 'Our Customers' },
  { key: 'assembly-how-to', label: 'Assembly & How-To Videos' },
  { key: 'all', label: 'View All' },
];

export const VideoLibraryPage: React.FC = () => {
  const [activeCat, setActiveCat] = useState<VideoCategory>('all');
  const [playingVideo, setPlayingVideo] = useState<VideoLibraryItem | null>(null);

  useEffect(() => {
    if (!playingVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlayingVideo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playingVideo]);

  const videos = useMemo(() => {
    if (activeCat === 'all') return VIDEO_LIBRARY_ITEMS;
    return VIDEO_LIBRARY_ITEMS.filter((v) => v.category === activeCat);
  }, [activeCat]);

  return (
    <div>
      {/* Hero */}
      <PageHero
        eyebrow="Resources"
        title="Video Library"
        image="/assets/aistudio/AdobeStock_1730982735_8ba6c01b.webp"
        imagePosition="object-[50%_18%]"
        buttonLabel="Design Your Own Podium"
        buttonHref="/configure/"
      />

      {/* Intro */}
      <section className="pp-inset pt-[clamp(40px,3.8vw,72px)] pb-[clamp(24px,2.5vw,44px)]">
        <h2 className="text-pp-40 font-medium text-[#10112A] leading-[1.3] max-w-[36em] pp-balance">
          Discover our podiums in action, explore product features, go behind the scenes and see
          how we bring presentation spaces to life.
        </h2>
      </section>

      {/* Category Filter Buttons (Exact 5 buttons from PDF Page 17) */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <div
          role="tablist"
          aria-label="Filter videos by category"
          className="flex flex-wrap items-center gap-3 mb-[clamp(28px,3vw,48px)]"
        >
          {VIDEO_FILTERS.map((f) => {
            const isActive = activeCat === f.key;
            return (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCat(f.key)}
                className={`px-5 py-2.5 rounded-full text-sm sm:text-[15px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#136EB4] text-[#F8F9FA]'
                    : 'bg-[#EEF2F6] text-[#10112A] hover:bg-[#DCE8F3] hover:text-[#136EB4]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* 3-Column Video Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
          {videos.map((vid) => (
            <article key={vid.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => setPlayingVideo(vid)}
                aria-label={`Play video: ${vid.title}`}
                className="relative w-full aspect-video pp-radius overflow-hidden bg-[#10112A] text-left cursor-pointer"
              >
                <img
                  src={vid.thumbnail}
                  alt={vid.title}
                  loading="lazy"
                  className={`w-full h-full object-cover ${vid.thumbnailPos || 'object-center'} group-hover:scale-[1.03] transition-transform duration-300`}
                />
                <div className="absolute inset-0 bg-[#10112A]/30 group-hover:bg-[#10112A]/20 transition-colors" />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-[#F8F9FA]/95 text-[#136EB4] group-hover:bg-[#136EB4] group-hover:text-[#F8F9FA] flex items-center justify-center shadow-lg transition-colors"
                >
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </span>
                <span className="absolute right-3 bottom-3 px-2 py-0.5 rounded bg-[#10112A]/80 text-[#F8F9FA] text-xs font-semibold tabular-nums">
                  {vid.duration}
                </span>
              </button>

              <div className="mt-4 flex-1 flex flex-col">
                <p className="text-xs font-medium text-[#10112A]/60 mb-1">{vid.categoryLabel}</p>
                <h3 className="text-pp-20 font-semibold text-[#136EB4] leading-snug">
                  <button
                    type="button"
                    onClick={() => setPlayingVideo(vid)}
                    className="text-left hover:text-[#2490E3] transition-colors cursor-pointer"
                  >
                    {vid.title}
                  </button>
                </h3>
                <p className="mt-2 text-sm text-[#10112A]/75 leading-relaxed flex-1">
                  {vid.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ResourcesCtaBanner />
      <UspRow />

      {/* Video Player Lightbox Modal */}
      {playingVideo && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 bg-[#10112A]/80 backdrop-blur-[3px]"
          onClick={() => setPlayingVideo(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl bg-[#10112A] text-[#F8F9FA] pp-radius overflow-hidden shadow-2xl border border-white/10"
          >
            <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-white/10">
              <div className="min-w-0">
                <p className="text-xs text-[#2490E3] font-semibold">
                  {playingVideo.categoryLabel} · {playingVideo.duration}
                </p>
                <h2 id="video-modal-title" className="text-lg font-semibold truncate">
                  {playingVideo.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPlayingVideo(null)}
                aria-label="Close video player"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#136EB4] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-video bg-black">
              {playingVideo.videoType === 'youtube' ? (
                <iframe
                  src={playingVideo.videoSrc}
                  title={playingVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <video
                  src={playingVideo.videoSrc}
                  poster={playingVideo.thumbnail}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              )}
            </div>

            <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#141736]">
              <p className="text-sm text-[#F8F9FA]/80 leading-relaxed max-w-2xl">
                {playingVideo.description}
              </p>
              <Link
                href={playingVideo.relatedHref}
                onNavigate={() => setPlayingVideo(null)}
                className="pp-btn-light text-sm px-5 py-2.5 shrink-0"
              >
                {playingVideo.relatedLabel}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 5. CASE STUDIES MAIN PAGE (/case-studies/) — PDF Page 18
 * ==========================================================================*/
export const CaseStudiesPage: React.FC = () => {
  return (
    <div>
      {/* Hero */}
      <PageHero
        eyebrow="Resources"
        title="Case Studies"
        image="/assets/aistudio/Brushed_Silver_PodiumPros_Logo_5b869577.webp"
        imagePosition="object-[50%_20%]"
        buttonLabel="Design Your Own Podium"
        buttonHref="/configure/"
      />

      {/* Intro */}
      <section className="pp-inset pt-[clamp(40px,3.8vw,72px)] pb-[clamp(28px,3vw,52px)]">
        <h2 className="text-pp-40 font-medium text-[#10112A] leading-[1.3] max-w-[36em] pp-balance">
          Discover how organizations across industries elevate their presentation experiences with
          thoughtfully designed, customized podiums and lecterns.
        </h2>
      </section>

      {/* 3-Column Grid of All 11 Case Studies */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {CASE_STUDIES.map((cs) => (
            <Link
              key={cs.slug}
              href={`/case-studies/${cs.slug}/`}
              className="group flex flex-col"
            >
              <div className="aspect-[16/11] pp-radius overflow-hidden bg-[#EEF2F6]">
                <img
                  src={cs.cardImage}
                  alt={cs.organization}
                  loading="lazy"
                  className={`w-full h-full object-cover ${cs.cardImagePos || 'object-center'} group-hover:scale-[1.07] transition-transform duration-300`}
                />
              </div>
              <div className="mt-4 flex-1 flex flex-col">
                <p className="text-xs font-semibold text-[#136EB4]/75 tracking-wide">
                  {cs.category}
                </p>
                <h3 className="mt-1.5 text-pp-25 font-semibold text-[#136EB4] group-hover:text-[#2490E3] transition-colors leading-snug">
                  {cs.organization}
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#10112A]/80 leading-relaxed flex-1">
                  {cs.title}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] group-hover:gap-2.5 transition-all">
                  <span>View Case Study</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <ResourcesCtaBanner />
      <UspRow />
    </div>
  );
};

/* ============================================================================
 * 6. SINGLE CASE STUDY TEMPLATE (/case-studies/:slug/) — PDF Page 19
 * Exact staggered blue bento grid, Key Takeaways 01-03, 3-photo gallery strip,
 * and Featured Product card linking to /configure/?model=<sku>
 * ==========================================================================*/
export const CaseStudyDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const clean = slug.replace(/^\/+|\/+$/g, '').toLowerCase();
  const cs = CASE_STUDIES.find((c) => c.slug === clean) || CASE_STUDIES[0];

  const featuredProduct =
    findProductByName(cs.featuredProductName) ||
    PRODUCTS.find((p) => p.name.toLowerCase().includes('vh1 standard')) ||
    PRODUCTS[0];

  const relatedStudies = CASE_STUDIES.filter((c) => c.slug !== cs.slug).slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <PageHero
        eyebrow="Case Study"
        title={cs.heroTitle}
        image={cs.heroImage}
        imagePosition={cs.heroImagePos || 'object-center'}
        buttonLabel="Design Your Own Podium"
        buttonHref="/configure/"
        titleMaxWidth="max-w-[20ch]"
      />

      {/* Breadcrumb + Lead + Intro */}
      <section className="pp-inset pt-[clamp(32px,3.2vw,60px)] pb-[clamp(28px,3vw,52px)]">
        <Link
          href="/case-studies/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] hover:text-[#2490E3] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Case Studies</span>
        </Link>

        <h2 className="text-pp-40 font-semibold text-[#10112A] leading-tight max-w-[30em] pp-balance">
          {cs.lead}
        </h2>
        <p className="mt-5 text-pp-20 text-[#10112A]/80 leading-relaxed max-w-[58em]">
          {cs.intro}
        </p>
      </section>

      {/* 2-Column Staggered Blue Bento Grid (Matches PDF Page 19) */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left Column: Client Logo + Challenge + Results */}
          <div className="flex flex-col gap-6">
            {/* Client Logo / Identity Anchor */}
            <div
              className={`pp-radius px-8 py-9 flex items-center justify-start ${
                cs.logoDarkSurface
                  ? 'bg-[#10112A] text-[#F8F9FA]'
                  : 'bg-[#EEF2F6] text-[#10112A]'
              }`}
            >
              {cs.logo ? (
                <img
                  src={cs.logo}
                  alt={`${cs.organization} logo`}
                  className="max-h-[82px] sm:max-h-[96px] max-w-[260px] w-auto object-contain"
                />
              ) : (
                <div>
                  <p className="text-xs font-semibold text-[#136EB4] mb-1">{cs.category}</p>
                  <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[#10112A]">
                    {cs.organization}
                  </p>
                </div>
              )}
            </div>

            {/* Challenge Card */}
            <div className="bg-[#136EB4] text-[#F8F9FA] pp-radius p-[clamp(26px,3.2vw,52px)]">
              <h3 className="text-pp-35 font-semibold leading-tight mb-4">Challenge</h3>
              <p className="text-pp-20 text-[#F8F9FA]/92 leading-relaxed">{cs.challenge}</p>
            </div>

            {/* Results Card */}
            <div className="bg-[#136EB4] text-[#F8F9FA] pp-radius p-[clamp(26px,3.2vw,52px)]">
              <h3 className="text-pp-35 font-semibold leading-tight mb-4">Results</h3>
              <ul className="space-y-3 text-pp-20 text-[#F8F9FA]/92 leading-relaxed">
                {cs.results.map((r) => (
                  <li key={r} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[#F8F9FA] mt-2.5 shrink-0"
                    />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Solution (tall) + Impact */}
          <div className="flex flex-col gap-6">
            {/* Solution Card */}
            <div className="bg-[#136EB4] text-[#F8F9FA] pp-radius p-[clamp(26px,3.2vw,52px)]">
              <h3 className="text-pp-35 font-semibold leading-tight mb-4">Solution</h3>
              <p className="text-pp-20 text-[#F8F9FA]/92 leading-relaxed mb-7">
                {cs.solutionIntro}
              </p>
              <div className="space-y-6">
                {cs.solutionFeatures.map((feat) => (
                  <div key={feat.title} className="pt-4 border-t border-white/15 first:border-t-0 first:pt-0">
                    <h4 className="text-pp-25 font-semibold text-[#F8F9FA]">{feat.title}</h4>
                    <p className="mt-1.5 text-pp-18 text-[#F8F9FA]/90 leading-relaxed">
                      {feat.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Impact Card */}
            <div className="bg-[#136EB4] text-[#F8F9FA] pp-radius p-[clamp(26px,3.2vw,52px)]">
              <h3 className="text-pp-35 font-semibold leading-tight mb-4">Impact</h3>
              <p className="text-pp-20 text-[#F8F9FA]/92 leading-relaxed">{cs.impact}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Takeaways (01. 02. 03.) */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <h2 className="text-pp-45 font-semibold text-[#10112A] mb-[clamp(24px,2.5vw,44px)]">
          Key Takeaways
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cs.takeaways.map((item, idx) => (
            <div
              key={item}
              className="bg-[#EEF2F6] pp-radius p-[clamp(24px,2.8vw,44px)] flex flex-col justify-between"
            >
              <span className="text-pp-35 font-bold text-[#136EB4] tabular-nums">
                0{idx + 1}.
              </span>
              <p className="mt-5 text-pp-20 font-medium text-[#10112A] leading-snug">{item}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3-Photo Project Gallery Strip */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {cs.gallery.map((photo, idx) => (
            <GalleryInfoPhoto
              key={`${photo.src}-${idx}`}
              src={photo.src}
              alt={photo.alt}
              className="aspect-[4/3] pp-radius"
              imgClassName={photo.pos || 'object-center'}
            />
          ))}
        </div>
      </section>

      {/* Featured Product Card (Exact PDF Page 19 Split Panel) */}
      {featuredProduct && (
        <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
          <div className="bg-[#FDFDFE] border border-[#D8E0EA] pp-radius p-[clamp(26px,3.6vw,60px)] grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 lg:gap-12 items-center">
            <div>
              <p className="text-sm font-semibold text-[#136EB4]">Featured Product</p>
              <h2 className="mt-2 text-pp-40 font-semibold text-[#10112A] leading-tight">
                {featuredProduct.name}
              </h2>
              <p className="mt-4 text-pp-20 text-[#10112A]/80 leading-relaxed max-w-xl">
                {cs.featuredProductSummary || featuredProduct.summary}
              </p>

              <ul className="mt-6 space-y-2">
                {cs.featuredProductHighlights.map((hl) => (
                  <li
                    key={hl}
                    className="flex items-center gap-2.5 text-base font-semibold text-[#10112A]"
                  >
                    <Check className="w-4 h-4 text-[#136EB4] shrink-0" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={`/configure/?model=${encodeURIComponent(featuredProduct.sku)}`}
                  className="pp-btn-primary"
                >
                  Build This Lectern
                </Link>
                <Link href={featuredProduct.href} className="pp-btn-outline text-sm">
                  View Specifications
                </Link>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4 sm:gap-6 bg-[#F8F9FA] rounded-2xl p-6 sm:p-10 min-h-[280px] sm:min-h-[360px]">
              {(() => {
                const views = [
                  ...(featuredProduct.image?.url ? [featuredProduct.image] : []),
                  ...(featuredProduct.gallery || []),
                ]
                  .filter((img, idx, arr) => img?.url && arr.findIndex((x) => x.url === img.url) === idx)
                  .slice(0, 2);
                return views.map((img, i) => (
                  <img
                    key={img.url}
                    src={img.url}
                    alt={img.altText || `${featuredProduct.name} view ${i + 1}`}
                    className={`${
                      views.length > 1 ? 'max-h-[300px] max-w-[46%]' : 'max-h-[340px]'
                    } w-auto object-contain`}
                  />
                ));
              })()}
            </div>
          </div>
        </section>
      )}

      {/* More Case Studies */}
      <section className="pp-inset pb-[clamp(28px,3.2vw,56px)]">
        <div className="flex items-end justify-between gap-4 mb-8">
          <h2 className="text-pp-35 font-semibold text-[#10112A]">More Case Studies</h2>
          <Link href="/case-studies/" className="text-sm font-semibold text-[#136EB4] hover:underline">
            View All Case Studies →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {relatedStudies.map((rel) => (
            <Link key={rel.slug} href={`/case-studies/${rel.slug}/`} className="group flex flex-col">
              <div className="aspect-[16/10] pp-radius overflow-hidden bg-[#EEF2F6]">
                <img
                  src={rel.cardImage}
                  alt={rel.organization}
                  loading="lazy"
                  className={`w-full h-full object-cover ${rel.cardImagePos || 'object-center'} group-hover:scale-[1.07] transition-transform duration-300`}
                />
              </div>
              <p className="mt-3 text-xs font-semibold text-[#136EB4]/75">{rel.category}</p>
              <h3 className="mt-1 text-lg font-semibold text-[#136EB4] group-hover:text-[#2490E3]">
                {rel.organization}
              </h3>
              <p className="mt-1 text-sm text-[#10112A]/75 line-clamp-2">{rel.title}</p>
            </Link>
          ))}
        </div>
      </section>

      <ResourcesCtaBanner />
      <UspRow />
    </div>
  );
};

/* ============================================================================
 * 7. BLOG CONTENT HUB (/blog/) — Cozey-inspired 3-Column Filterable Hub
 * 79 migrated Podium Pros blog articles with category tabs, live search & Load More
 * ==========================================================================*/
const BLOG_PAGE_SIZE = 12;

export const BlogPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<BlogCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleCount, setVisibleCount] = useState(BLOG_PAGE_SIZE);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: BLOG_POSTS.length };
    for (const post of BLOG_POSTS) {
      counts[post.category] = (counts[post.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredPosts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return BLOG_POSTS.filter((post) => {
      const catMatch = selectedCategory === 'all' || post.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      if (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.categoryLabel.toLowerCase().includes(q)
      ) {
        return true;
      }
      return post.blocks.some((b) => {
        if ('text' in b && b.text.toLowerCase().includes(q)) return true;
        if ('items' in b && b.items.some((it) => it.toLowerCase().includes(q))) return true;
        return false;
      });
    });
  }, [selectedCategory, searchTerm]);

  const showSpotlight = selectedCategory === 'all' && !searchTerm.trim();
  const spotlightPost = showSpotlight ? filteredPosts[0] : null;
  const allGridPosts = showSpotlight ? filteredPosts.slice(1) : filteredPosts;
  const visibleGridPosts = allGridPosts.slice(0, visibleCount);
  const remainingCount = Math.max(0, allGridPosts.length - visibleGridPosts.length);

  const handleCategoryChange = (cat: BlogCategory) => {
    setSelectedCategory(cat);
    setVisibleCount(BLOG_PAGE_SIZE);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setVisibleCount(BLOG_PAGE_SIZE);
  };

  return (
    <div>
      {/* Hero */}
      <PageHero
        eyebrow="Resources"
        title="Podium Pros Blog"
        image={blogArchiveHero}
        imagePosition="object-[68%_22%]"
        buttonLabel="Design Your Own Podium"
        buttonHref="/configure/"
      />

      {/* Cozey-Inspired Content Hub Search & Category Filter Bar */}
      <section className="pp-inset pt-[clamp(36px,3.8vw,68px)] pb-[clamp(24px,2.5vw,44px)]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-pp-40 font-semibold text-[#10112A] leading-tight pp-balance">
              Insights, Buying Advice &amp; Stage Design Inspiration
            </h2>
            <p className="mt-2.5 text-pp-20 text-[#10112A]/80 leading-relaxed">
              Practical articles for event venues, AV teams, educators, and organizations creating
              memorable presentation spaces.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-[340px] shrink-0">
            <Search
              className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#10112A]/55 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search articles & topics..."
              aria-label="Search blog articles"
              className="w-full h-11 pl-11 pr-4 rounded-full bg-[#EEF2F6] border border-[#D8E0EA] text-sm text-[#10112A] placeholder:text-[#10112A]/55 focus:bg-[#F8F9FA] focus:border-[#2490E3] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Interactive Category Tabs */}
        <div
          role="tablist"
          aria-label="Filter blog posts by category"
          className="mt-7 flex flex-wrap items-center gap-2.5 pb-6 border-b border-[#D8E0EA]"
        >
          {BLOG_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.key;
            const count = categoryCounts[cat.key] || 0;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(cat.key)}
                className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#136EB4] text-[#F8F9FA]'
                    : 'bg-[#EEF2F6] text-[#10112A] hover:bg-[#DCE8F3] hover:text-[#136EB4]'
                }`}
              >
                {cat.label}{' '}
                <span className={isActive ? 'text-[#F8F9FA]/80' : 'text-[#10112A]/50'}>
                  ({count})
                </span>
              </button>
            );
          })}
          <span className="ml-auto text-xs font-medium text-[#10112A]/60 tabular-nums">
            Showing {filteredPosts.length}{' '}
            {filteredPosts.length === 1 ? 'article' : 'articles'}
          </span>
        </div>
      </section>

      {/* Featured Article Spotlight (when unfiltered) */}
      {spotlightPost && (
        <section className="pp-inset pb-[clamp(36px,4vw,64px)]">
          <Link
            href={`/blog/${spotlightPost.slug}/`}
            className="group grid grid-cols-1 lg:grid-cols-[1.08fr_1fr] bg-[#EEF2F6] pp-radius overflow-hidden items-stretch"
          >
            <div className="relative aspect-[16/10] lg:aspect-auto lg:h-full overflow-hidden bg-[#D8E0EA]">
              <img
                src={spotlightPost.image}
                alt={spotlightPost.title}
                className={`w-full h-full object-cover ${spotlightPost.imagePos || 'object-center'} group-hover:scale-[1.05] transition-transform duration-300`}
              />
              <span className="absolute top-4 left-4 z-10 inline-flex items-center px-3.5 py-1 rounded-full bg-[#1E75C4] text-[#F8F9FA] border border-white/85 text-[11px] font-semibold uppercase tracking-[0.06em] shadow-sm">
                {spotlightPost.categoryLabel}
              </span>
            </div>
            <div className="p-[clamp(24px,2.8vw,44px)] flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#10112A]/65 font-medium">
                <span>{spotlightPost.date}</span>
                <span aria-hidden="true">·</span>
                <span>{spotlightPost.readTime}</span>
              </div>
              <h3 className="mt-2.5 text-pp-30 font-semibold text-[#10112A] group-hover:text-[#136EB4] transition-colors leading-[1.25]">
                {spotlightPost.title}
              </h3>
              <p className="mt-3.5 text-sm sm:text-[15px] text-[#10112A]/80 leading-relaxed line-clamp-3">
                {spotlightPost.excerpt}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#136EB4] group-hover:gap-3 transition-all">
                <span>Read Featured Article</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        </section>
      )}

      {/* 3-Column Editorial Article Grid */}
      <section className="pp-inset pb-[clamp(44px,5vw,88px)]">
        {visibleGridPosts.length === 0 ? (
          <div className="bg-[#EEF2F6] pp-radius p-12 text-center space-y-4">
            <p className="text-lg font-semibold text-[#10112A]">
              No articles matched your search.
            </p>
            <p className="text-sm text-[#10112A]/70">
              Try another keyword or clear your category filter to browse all {BLOG_POSTS.length}{' '}
              Podium Pros articles.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchTerm('');
                setVisibleCount(BLOG_PAGE_SIZE);
              }}
              className="pp-btn-primary text-sm cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {visibleGridPosts.map((post) => (
                <article key={post.slug} className="group flex flex-col">
                  <Link
                    href={`/blog/${post.slug}/`}
                    className="relative block aspect-[16/10] pp-radius overflow-hidden bg-[#EEF2F6]"
                  >
                    <img
                      src={post.image}
                      alt={post.title}
                      loading="lazy"
                      className={`w-full h-full object-cover ${post.imagePos || 'object-center'} group-hover:scale-[1.05] transition-transform duration-300`}
                    />
                    <span className="absolute top-3.5 left-3.5 z-10 inline-flex items-center px-3.5 py-1 rounded-full bg-[#1E75C4] text-[#F8F9FA] border border-white/85 text-[11px] font-semibold uppercase tracking-[0.06em] shadow-sm">
                      {post.categoryLabel}
                    </span>
                  </Link>

                  <div className="mt-4 flex-1 flex flex-col">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#10112A]/65">
                      <span>{post.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readTime}</span>
                    </div>

                    <h3 className="mt-2 text-xl font-semibold text-[#10112A] group-hover:text-[#136EB4] transition-colors leading-snug">
                      <Link href={`/blog/${post.slug}/`}>{post.title}</Link>
                    </h3>

                    <p className="mt-2.5 text-sm text-[#10112A]/75 leading-relaxed line-clamp-3 flex-1">
                      {post.excerpt}
                    </p>

                    <Link
                      href={`/blog/${post.slug}/`}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] group-hover:gap-2.5 transition-all"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {remainingCount > 0 && (
              <div className="mt-14 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + BLOG_PAGE_SIZE)}
                  className="pp-btn-outline cursor-pointer"
                >
                  Load More Articles ({remainingCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <ResourcesCtaBanner />
      <UspRow />
    </div>
  );
};

/* ============================================================================
 * SAFE INLINE MARKDOWN RENDERER FOR MIGRATED BLOG CONTENT
 * Supports [label](href), **bold**, and *italic* using React elements (no raw HTML)
 * ==========================================================================*/
const RichInlineText: React.FC<{ text: string }> = ({ text }) => {
  const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;

        // Markdown link: [label](href)
        const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch) {
          const [, rawLabel, href] = linkMatch;
          const isInternal = href.startsWith('/');
          const cleanLabel = rawLabel.replace(/^\*\*|\*\*$/g, '');
          const isBoldLink = rawLabel.startsWith('**') && rawLabel.endsWith('**');
          const linkClass = `text-[#136EB4] underline decoration-[#136EB4]/35 underline-offset-2 hover:text-[#2490E3] hover:decoration-[#2490E3] transition-colors ${
            isBoldLink ? 'font-semibold' : 'font-medium'
          }`;
          if (isInternal) {
            return (
              <Link key={idx} href={href} className={linkClass}>
                {cleanLabel}
              </Link>
            );
          }
          return (
            <a
              key={idx}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {cleanLabel}
            </a>
          );
        }

        // Bold: **text**
        const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
        if (boldMatch) {
          return (
            <strong key={idx} className="font-semibold text-[#10112A]">
              {boldMatch[1]}
            </strong>
          );
        }

        // Italic: *text*
        const italicMatch = part.match(/^\*([^*]+)\*$/);
        if (italicMatch) {
          return (
            <em key={idx} className="italic">
              {italicMatch[1]}
            </em>
          );
        }

        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};

const BlogBlockRenderer: React.FC<{ block: BlogContentBlock }> = ({ block }) => {
  switch (block.type) {
    case 'heading': {
      if (block.level === 2) {
        return (
          <h2 className="pt-4 text-pp-30 font-semibold text-[#10112A] leading-snug pp-balance">
            <RichInlineText text={block.text} />
          </h2>
        );
      }
      if (block.level === 3) {
        return (
          <h3 className="pt-2 text-xl sm:text-2xl font-semibold text-[#10112A] leading-snug">
            <RichInlineText text={block.text} />
          </h3>
        );
      }
      return (
        <h4 className="pt-1 text-lg font-semibold text-[#136EB4] leading-snug">
          <RichInlineText text={block.text} />
        </h4>
      );
    }

    case 'paragraph':
      return (
        <p className="text-base sm:text-[17px] text-[#10112A]/85 leading-[1.78]">
          <RichInlineText text={block.text} />
        </p>
      );

    case 'list':
      if (block.ordered) {
        return (
          <ol className="space-y-3 bg-[#EEF2F6] pp-radius p-6">
            {block.items.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm sm:text-base text-[#10112A]/85 leading-relaxed"
              >
                <span className="w-6 h-6 rounded-full bg-[#136EB4] text-[#F8F9FA] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {idx + 1}
                </span>
                <span className="flex-1">
                  <RichInlineText text={item} />
                </span>
              </li>
            ))}
          </ol>
        );
      }
      return (
        <ul className="space-y-2.5 bg-[#EEF2F6] pp-radius p-6">
          {block.items.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 text-sm sm:text-base text-[#10112A]/85 leading-relaxed"
            >
              <Check className="w-4 h-4 text-[#136EB4] mt-1 shrink-0" />
              <span className="flex-1">
                <RichInlineText text={item} />
              </span>
            </li>
          ))}
        </ul>
      );

    case 'blockquote':
      return (
        <blockquote className="bg-[#EEF2F6] pp-radius px-6 sm:px-8 py-6 text-lg sm:text-xl font-medium text-[#10112A] leading-relaxed italic">
          <RichInlineText text={block.text} />
        </blockquote>
      );

    case 'image': {
      const figure = (
        <figure className="my-2">
          <div className="pp-radius overflow-hidden bg-[#EEF2F6] border border-[#D8E0EA]/60">
            <img
              src={block.src}
              alt={block.alt || 'Podium Pros lectern photo'}
              loading="lazy"
              className="w-full max-h-[540px] object-contain mx-auto bg-[#F8F9FA]"
            />
          </div>
          {block.alt && block.alt.length > 3 && (
            <figcaption className="mt-2.5 text-xs sm:text-sm text-[#10112A]/60 text-center">
              {block.alt}
            </figcaption>
          )}
        </figure>
      );
      if (block.href && block.href.startsWith('/')) {
        return (
          <Link href={block.href} className="block hover:opacity-95 transition-opacity">
            {figure}
          </Link>
        );
      }
      return figure;
    }

    case 'gallery':
      return (
        <div
          className={`grid grid-cols-1 gap-4 my-2 ${
            block.images.length === 2
              ? 'sm:grid-cols-2'
              : 'sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {block.images.map((img, idx) => {
            const card = (
              <figure key={idx} className="flex flex-col">
                <div className="aspect-[4/3] pp-radius overflow-hidden bg-[#EEF2F6] border border-[#D8E0EA]/60">
                  <img
                    src={img.src}
                    alt={img.alt || `Gallery image ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                {img.alt && img.alt.length > 3 && (
                  <figcaption className="mt-2 text-xs text-[#10112A]/60 text-center">
                    {img.alt}
                  </figcaption>
                )}
              </figure>
            );
            if (img.href && img.href.startsWith('/')) {
              return (
                <Link
                  key={idx}
                  href={img.href}
                  className="block hover:opacity-95 transition-opacity"
                >
                  {card}
                </Link>
              );
            }
            return card;
          })}
        </div>
      );

    case 'video':
      return (
        <div className="aspect-video pp-radius overflow-hidden bg-[#10112A] my-2 shadow-sm">
          <iframe
            src={block.embedUrl}
            title={block.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      );

    case 'hr':
      return <hr className="border-t border-[#D8E0EA] my-6" />;

    default:
      return null;
  }
};

/* ============================================================================
 * 8. SINGLE BLOG ARTICLE PAGE (/blog/:slug/)
 * Treats hero image like the single Case Study, full structured article body
 * underneath, plus 3 Suggested Articles below!
 * ==========================================================================*/
export const BlogDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const clean = slug.replace(/^\/+|\/+$/g, '').toLowerCase();
  const post =
    BLOG_POSTS.find((p) => p.slug === clean) ||
    BLOG_POSTS.find((p) => p.slug.startsWith(clean) || clean.startsWith(p.slug)) ||
    BLOG_POSTS[0];

  const suggested = useMemo(() => {
    const sameCat = BLOG_POSTS.filter((p) => p.slug !== post.slug && p.category === post.category);
    const others = BLOG_POSTS.filter((p) => p.slug !== post.slug && p.category !== post.category);
    return [...sameCat, ...others].slice(0, 3);
  }, [post.slug, post.category]);

  return (
    <div>
      {/* Hero Image treated cleanly like Single Case Study */}
      <PageHero
        eyebrow={post.categoryLabel}
        title={post.title}
        image={post.image}
        imagePosition={post.imagePos || 'object-[50%_20%]'}
        buttonLabel="Design Your Own Podium"
        buttonHref="/configure/"
        titleMaxWidth="max-w-[24ch]"
      />

      {/* Article Body */}
      <article className="pp-inset pt-[clamp(32px,3.2vw,60px)] pb-[clamp(44px,5vw,88px)]">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#D8E0EA]">
            <Link
              href="/blog/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] hover:text-[#2490E3]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Articles</span>
            </Link>
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#10112A]/65">
              <span className="font-semibold text-[#136EB4]">{post.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{post.date}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTime}</span>
              <span aria-hidden="true">·</span>
              <span>{post.author}</span>
            </div>
          </div>

          <div className="mt-8 space-y-5">
            {post.blocks.map((block, idx) => (
              <BlogBlockRenderer key={`${post.slug}-b-${idx}`} block={block} />
            ))}
          </div>

          {/* Inline Companion Resource CTA */}
          {(() => {
            const companionGuide = post.relatedGuideSlug
              ? [FEATURED_BUYING_GUIDE, ...BUYING_GUIDES].find(
                  (g) => g.slug === post.relatedGuideSlug,
                )
              : undefined;
            return (
              <div className="mt-12 bg-[#EEF2F6] pp-radius p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div>
                  <p className="text-xs font-semibold text-[#136EB4]">
                    {companionGuide ? 'Free Downloadable PDF Guide' : 'Ready to Take the Next Step?'}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold text-[#10112A]">
                    {companionGuide
                      ? companionGuide.title
                      : 'Configure a podium tailored to your venue'}
                  </h3>
                  <p className="mt-1 text-sm text-[#10112A]/75">
                    {companionGuide
                      ? `Save or share our ${companionGuide.pages}-page printable PDF buying guide with your team.`
                      : 'Preview finishes, upload your logo, and select integrated AV accessories in 3D.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {companionGuide && (
                    <a
                      href={companionGuide.pdfUrl}
                      download={`Podium-Pros-${companionGuide.slug}.pdf`}
                      className="pp-btn-primary text-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download PDF</span>
                    </a>
                  )}
                  {post.relatedProductHref && post.relatedProductLabel && (
                    <Link href={post.relatedProductHref} className="pp-btn-outline text-sm">
                      {post.relatedProductLabel}
                    </Link>
                  )}
                  {!companionGuide && (
                    <Link href="/configure/" className="pp-btn-primary text-sm">
                      Design Your Podium
                    </Link>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      </article>

      {/* 3 Suggested Blogs Section Below */}
      <section className="pp-inset pb-[clamp(32px,3.8vw,64px)] pt-4 border-t border-[#D8E0EA]">
        <div className="pt-[clamp(28px,3vw,48px)]">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <h2 className="text-pp-35 font-semibold text-[#10112A]">Suggested Articles</h2>
            <Link href="/blog/" className="text-sm font-semibold text-[#136EB4] hover:underline">
              Explore All Blog Posts →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {suggested.map((item) => (
              <article key={item.slug} className="group flex flex-col">
                <Link
                  href={`/blog/${item.slug}/`}
                  className="relative block aspect-[16/10] pp-radius overflow-hidden bg-[#EEF2F6]"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className={`w-full h-full object-cover ${item.imagePos || 'object-center'} group-hover:scale-[1.05] transition-transform duration-300`}
                  />
                  <span className="absolute top-3.5 left-3.5 z-10 inline-flex items-center px-3.5 py-1 rounded-full bg-[#1E75C4] text-[#F8F9FA] border border-white/85 text-[11px] font-semibold uppercase tracking-[0.06em] shadow-sm">
                    {item.categoryLabel}
                  </span>
                </Link>
                <div className="mt-4 flex-1 flex flex-col">
                  <div className="flex items-center gap-1.5 text-xs text-[#10112A]/65">
                    <span>{item.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readTime}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-semibold text-[#10112A] group-hover:text-[#136EB4] transition-colors leading-snug">
                    <Link href={`/blog/${item.slug}/`}>{item.title}</Link>
                  </h3>
                  <p className="mt-2 text-sm text-[#10112A]/75 line-clamp-2 flex-1">
                    {item.excerpt}
                  </p>
                  <Link
                    href={`/blog/${item.slug}/`}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] group-hover:gap-2.5 transition-all"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ResourcesCtaBanner />
      <UspRow />
    </div>
  );
};
