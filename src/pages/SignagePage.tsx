import React, { useState } from 'react';
import { GalleryInfoPhoto } from '../components/GalleryInfoPhoto';
import { Link } from '../components/Link';
import { FAQGrid, PageHero, TestimonialsSection } from '../components/Sections';

interface SignageOption {
  title: string;
  description: string;
  image: string;
  alt: string;
}

const SIGNAGE_OPTIONS: SignageOption[] = [
  {
    title: 'Dimensional Logos',
    description:
      'Add dimension and impact with a 3D acrylic logo. This premium option makes your logo truly stand out.',
    image: '/images/signage/dimensional-logos.webp',
    alt: '3D dimensional acrylic university crest mounted on brushed aluminum lectern',
  },
  {
    title: 'Vinyl on Acrylic Sign Holder',
    description:
      'A sleek and modern option for displaying your logo with a clean, contemporary aesthetic.',
    image: '/images/signage/vinyl-acrylic-sign-holder.webp',
    alt: 'Custom vinyl emblem displayed inside a clear acrylic sign holder on a silver lectern',
  },
  {
    title: 'Vinyl on Magnetic Sign System',
    description:
      'Easily interchangeable signage for different events or branding needs, offering ultimate versatility.',
    image: '/images/signage/vinyl-magnetic-sign-system.webp',
    alt: 'Interchangeable magnetic sign featuring Boise Centre branding on an aluminum lectern',
  },
  {
    title: 'Laser Engraving',
    description:
      'Unique and eye-catching laser engraved signs. Make your podium unforgettable at every event.',
    image: '/images/signage/laser-engraving.webp',
    alt: 'Laser engraved clear acrylic front sign with standoffs for Harvest Church',
  },
  {
    title: 'Vinyl on Front Panel',
    description:
      'Create custom signage with vibrant vinyl graphics on a durable front panel. Perfect for branding and displays.',
    image: '/images/signage/vinyl-front-panel.webp',
    alt: 'Custom vinyl logo applied to a matte black lectern front panel for Tulalip Resort Casino',
  },
  {
    title: 'Full Panel Vinyl Overlay',
    description:
      'Transform the entire front panel of your lectern with a custom design for maximum branding potential and a bold statement.',
    image: '/images/signage/full-panel-vinyl-overlay.webp',
    alt: 'Full front panel custom vinyl wrap for University of the Fraser Valley',
  },
];

const IMPRESSION_FEATURES = [
  {
    icon: '/images/signage/icon-distinctive-brand.webp',
    title: 'Distinctive Brand Identity',
    text: "Reinforce your organization's identity with signage that reflects your brand across every presentation.",
  },
  {
    icon: '/images/signage/icon-professional-presence.webp',
    title: 'Professional Presence',
    text: 'Create a polished, cohesive presentation environment that communicates credibility and attention to detail.',
  },
  {
    icon: '/images/signage/icon-versatile-customization.webp',
    title: 'Versatile Customization',
    text: 'Explore different signage styles to suit your podium, venue and evolving event requirements.',
  },
  {
    icon: '/images/signage/icon-lasting-impact.webp',
    title: 'Lasting Visual Impact',
    text: 'Turn your podium into a memorable focal point that enhances your message and connects with your audience.',
  },
];

/**
 * 7-photo mosaic batches for the Signage Photo Gallery with Load More.
 * Batch 1 mirrors the signage page gallery layout; Load More reveals additional
 * real branded-lectern installations across Podium Pros client venues.
 */
const SIGNAGE_GALLERY_BATCHES: Array<Array<{ src: string; alt: string }>> = [
  [
    {
      src: '/images/signage/gallery-2.webp',
      alt: 'Custom branded aluminum lectern on stage at a live conference',
    },
    {
      src: '/images/signage/gallery-1.webp',
      alt: 'Net-Zero Leadership Summit custom full-panel podium signage',
    },
    {
      src: '/images/signage/gallery-3.webp',
      alt: 'Branded conference lectern in a large convention plenary hall',
    },
    {
      src: '/images/signage/gallery-5.webp',
      alt: 'Presenter speaking behind a custom branded silver lectern',
    },
    {
      src: '/images/signage/gallery-7.webp',
      alt: 'FCT branded curved aluminum lectern during a keynote presentation',
    },
    {
      src: '/images/signage/gallery-6.webp',
      alt: 'Trio of custom red branded lecterns overlooking Parliament Hill',
    },
    {
      src: '/images/signage/gallery-4.webp',
      alt: 'Clear acrylic lectern on stage during a live broadcast production',
    },
  ],
  [
    {
      src: '/images/industries/conference-convention-centers/gallery-1.webp',
      alt: 'Branded VH1 Deluxe aluminum lectern at a convention keynote',
    },
    {
      src: '/images/industries/hotels/gallery-1.webp',
      alt: 'Clear acrylic Column Flare lectern with custom hotel plaque',
    },
    {
      src: '/images/industries/sports-teams/gallery-1.webp',
      alt: 'Custom branded team press-conference lectern',
    },
    {
      src: '/images/industries/municipalities-government/gallery-1.webp',
      alt: 'Municipal crest mounted on a brushed aluminum lectern',
    },
    {
      src: '/images/industries/healthcare-emergency-services/gallery-1.webp',
      alt: 'Branded accessible motorized lectern for hospital presentations',
    },
    {
      src: '/images/industries/schools/gallery-1.webp',
      alt: 'University crest signage on an auditorium podium',
    },
    {
      src: '/images/industries/audio-visual/gallery-1.webp',
      alt: 'Digital display lectern displaying live event branding',
    },
  ],
  [
    {
      src: '/images/industries/banquet-halls-event-centers/gallery-1.webp',
      alt: 'Hardwood Executive lectern with custom front cresting',
    },
    {
      src: '/images/industries/conference-convention-centers/gallery-4.webp',
      alt: 'CS2 lectern with bold sponsor panel signage',
    },
    {
      src: '/images/industries/hotels/gallery-2.webp',
      alt: 'Luxury hotel ballroom acrylic lectern with custom emblem',
    },
    {
      src: '/images/industries/municipalities-government/gallery-4.webp',
      alt: 'Wide-profile H2W Deluxe lectern with civic branding',
    },
    {
      src: '/images/industries/sports-teams/gallery-5.webp',
      alt: 'Brushed silver VH1 lectern branded for sports media day',
    },
    {
      src: '/images/industries/schools/gallery-4.webp',
      alt: 'Adjustable hardwood lectern featuring custom school signage',
    },
    {
      src: '/images/industries/healthcare-emergency-services/gallery-4.webp',
      alt: 'Healthcare foundation branded H2W Deluxe aluminum lectern',
    },
  ],
];

const SIGNAGE_FAQS = [
  {
    q: 'What file format do you need for my custom logo?',
    a: 'Vector artwork such as AI, EPS, or print-ready PDF ensures crisp edges for dimensional logos, vinyl graphics, and laser engraving. Our team reviews your artwork and sends a proof for approval before production.',
  },
  {
    q: 'Can I interchange signage for different events or sponsors?',
    a: 'Yes. Both our Vinyl on Magnetic Sign System and our Clear Anti-Glare Acrylic Sign Holder allow you to swap logos in seconds without tools—ideal for hotels, convention centers, and AV teams.',
  },
  {
    q: 'Can I add custom signage to an existing or new podium?',
    a: 'Yes. You can configure custom signage directly when building your new lectern in our configurator, or reach out to our team to order custom replacement or interchangeable panels for your existing Podium Pros lectern.',
  },
];

const SignageMosaicBatch: React.FC<{
  photos: Array<{ src: string; alt: string }>;
  batchIndex: number;
}> = ({ photos, batchIndex }) => {
  if (photos.length < 7) return null;
  return (
    <>
      {/* Desktop Mosaic */}
      <div className="hidden md:flex flex-col gap-3.5">
        {/* Row 1: Large left + right 2-up top / wide bottom */}
        <div className="grid grid-cols-2 gap-3.5 h-[clamp(360px,35vw,640px)]">
          <GalleryInfoPhoto src={photos[0].src} alt={photos[0].alt} className="pp-radius h-full" />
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
        {/* Row 2: 3-column proportional row */}
        <div className="grid grid-cols-[1.25fr_2.3fr_1fr] gap-3.5 h-[clamp(220px,22vw,410px)]">
          {[photos[4], photos[5], photos[6]].map((p) => (
            <GalleryInfoPhoto key={p.src} src={p.src} alt={p.alt} className="pp-radius h-full" />
          ))}
        </div>
      </div>

      {/* Mobile Simplified Grid */}
      <div className="grid grid-cols-2 gap-3 md:hidden">
        {photos.map((p, idx) => (
          <GalleryInfoPhoto
            key={`${batchIndex}-${p.src}`}
            src={p.src}
            alt={p.alt}
            className={`pp-radius ${idx === 0 ? 'col-span-2 aspect-[16/10]' : 'aspect-square'}`}
          />
        ))}
      </div>
    </>
  );
};

export const SignagePage: React.FC = () => {
  const [visibleBatches, setVisibleBatches] = useState(1);
  const totalPhotos = SIGNAGE_GALLERY_BATCHES.reduce((sum, b) => sum + b.length, 0);
  const shownPhotos = SIGNAGE_GALLERY_BATCHES.slice(0, visibleBatches).reduce(
    (sum, b) => sum + b.length,
    0,
  );
  const remainingPhotos = totalPhotos - shownPhotos;

  return (
    <div className="bg-[#F8F9FA]">
      {/* 1. Hero Banner */}
      <PageHero
        title="Custom Podium & Lectern Signage"
        image="/images/signage/hero.webp"
        imagePosition="object-center"
        buttonLabel="Design Your Own Podium"
        buttonHref="/configure/?step=logo"
        titleMaxWidth="max-w-[15ch]"
      />

      {/* 2. Intro Statement */}
      <section className="pp-inset pt-[clamp(40px,3.6vw,70px)] pb-[clamp(30px,3vw,58px)]">
        <p className="text-[clamp(20px,1.6vw,31px)] font-medium text-[#10112A] leading-[1.3] max-w-[40em]">
          Make every presentation an extension of your brand with custom signage designed to
          complement your podium, reflect your identity and create a lasting impression.
        </p>
      </section>

      {/* 3. Two-Column Brand Showcase Split */}
      <section className="pp-inset pb-[clamp(52px,5.5vw,96px)]">
        <div className="grid grid-cols-1 lg:grid-cols-[0.68fr_1.32fr] gap-8 lg:gap-14 items-center">
          <div>
            <h2 className="text-pp-35 font-semibold text-[#10112A] leading-tight pp-balance">
              Your podium is an opportunity to showcase your brand.
            </h2>
            <p className="mt-5 text-pp-18 text-[#10112A]/80 leading-relaxed">
              With a range of materials, finishes and signage techniques, Podium Pros helps you
              create a branded lectern that feels like a natural extension of your
              organization&apos;s visual identity.
            </p>
          </div>
          <div className="pp-radius overflow-hidden bg-[#EEF2F6] aspect-[1920/900]">
            <img
              src="/images/signage/brand-showcase.webp"
              alt="Custom 3D dimensional crest mounted on a brushed aluminum lectern"
              loading="lazy"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* 4. Explore Our Signage Options (3x2 Grid) */}
      <section className="pp-inset pb-[clamp(56px,6vw,104px)]">
        <div className="max-w-3xl mb-[clamp(28px,3vw,48px)]">
          <h2 className="text-pp-45 font-semibold text-[#10112A] leading-tight pp-balance">
            Explore our signage options
          </h2>
          <p className="mt-3 text-pp-20 font-medium text-[#136EB4] leading-relaxed">
            Discover six distinctive signage options, each offering a different way to incorporate
            your brand into your podium design.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
          {SIGNAGE_OPTIONS.map((option) => (
            <article key={option.title} className="group flex flex-col">
              <div className="pp-radius overflow-hidden bg-[#EEF2F6] aspect-[1.05/1]">
                <img
                  src={option.image}
                  alt={option.alt}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="mt-4 text-pp-25 font-semibold text-[#10112A] leading-snug">
                {option.title}
              </h3>
              <p className="mt-2 text-pp-18 text-[#10112A]/80 leading-relaxed">
                {option.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Configurator Promo Banner */}
      <section className="pp-inset pb-[clamp(44px,5vw,84px)]">
        <div className="relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] min-h-[320px] sm:min-h-[400px] md:aspect-[2000/725] flex items-end p-[clamp(24px,3.6vw,64px)]">
          <img
            src="/images/signage/configurator-banner.webp"
            alt="Design a custom branded podium with the Podium Pros configurator"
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
              <Link href="/configure/?step=logo" className="pp-btn-light">
                Build Your Podium
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Blue Feature Panel ("Make an Impression Before You Speak") */}
      <section className="pp-inset pb-[clamp(48px,5.2vw,88px)]">
        <div className="bg-[#136EB4] text-[#F8F9FA] pp-radius p-[clamp(28px,3.8vw,68px)] grid grid-cols-1 min-[1101px]:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div>
            <h2 className="text-pp-45 font-semibold leading-tight pp-balance max-w-[14ch]">
              Make an Impression Before You Speak
            </h2>
            <p className="mt-5 text-pp-18 text-[#F8F9FA]/92 leading-relaxed max-w-[44ch]">
              From international conferences and corporate events to distinguished institutions and
              prestigious venues, your podium is an opportunity to showcase your brand.
            </p>
          </div>
          <div className="space-y-7">
            {IMPRESSION_FEATURES.map((feat) => (
              <div key={feat.title} className="flex items-start gap-5">
                <img
                  src={feat.icon}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="w-[54px] h-[54px] sm:w-[66px] sm:h-[66px] object-contain shrink-0"
                />
                <div>
                  <h3 className="text-pp-25 font-semibold leading-snug">{feat.title}</h3>
                  <p className="mt-1.5 text-pp-18 text-[#F8F9FA]/90 leading-relaxed">{feat.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Signage Photo Gallery with Load More */}
      <section className="pp-gutter pb-[clamp(44px,5vw,88px)]">
        <div className="flex flex-col gap-3.5">
          {SIGNAGE_GALLERY_BATCHES.slice(0, visibleBatches).map((batch, idx) => (
            <SignageMosaicBatch key={idx} photos={batch} batchIndex={idx} />
          ))}
        </div>

        {remainingPhotos > 0 && (
          <div className="mt-9 text-center">
            <button
              type="button"
              onClick={() => setVisibleBatches((prev) => Math.min(SIGNAGE_GALLERY_BATCHES.length, prev + 1))}
              className="pp-btn-outline cursor-pointer"
            >
              Load More ({remainingPhotos})
            </button>
          </div>
        )}
      </section>

      {/* 8. Customer Testimonials */}
      <TestimonialsSection />

      {/* 9. Frequently Asked Questions */}
      <FAQGrid items={SIGNAGE_FAQS} />
    </div>
  );
};
