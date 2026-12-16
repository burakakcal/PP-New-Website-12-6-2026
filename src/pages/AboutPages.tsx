import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import { Link } from '../components/Link';
import {
  FAQGrid,
  TestimonialsSection,
  TrustedGrid,
  UspRow,
} from '../components/Sections';
import { WorldStageMap } from '../components/WorldStageMap';

/* ============================================================================
 * Shared About Hero — matches Kasia's 1920px XD spec (30px eyebrow, 60px h1)
 * ========================================================================== */
const AboutHero: React.FC<{
  eyebrow?: string;
  titleLines: string[];
  image: string;
  imagePosition?: string;
  videoSrc?: string;
  buttonLabel?: string;
  buttonHref?: string;
}> = ({
  eyebrow = 'About us',
  titleLines,
  image,
  imagePosition = 'object-center',
  videoSrc,
  buttonLabel = 'Design Your Own Podium',
  buttonHref = '/configure/',
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  return (
    <section
      className="relative w-full overflow-hidden bg-[#10112A] text-[#F8F9FA]"
      style={{
        height: 'clamp(380px, 34.3vw, 660px)',
        marginTop: 'var(--pp-header-h)',
      }}
    >
      {videoSrc ? (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={image}
          autoPlay
          loop
          muted
          playsInline
          aria-label={titleLines.join(' ')}
          className={`absolute inset-0 w-full h-full object-cover ${imagePosition}`}
        />
      ) : (
        <img
          src={image}
          alt={titleLines.join(' ')}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover ${imagePosition}`}
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,17,42,0.68) 0%, rgba(16,17,42,0.28) 48%, rgba(16,17,42,0.06) 76%)',
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-end pp-inset pb-[clamp(44px,5vw,96px)]">
        {eyebrow && (
          <p className="text-pp-30 font-medium text-[#F8F9FA]/95 mb-[clamp(6px,0.55vw,10px)]">
            {eyebrow}
          </p>
        )}
        <h1 className="text-pp-60 font-semibold leading-[1.14] text-[#F8F9FA]">
          {titleLines.map((line, i) => (
            <React.Fragment key={line}>
              {i > 0 && <br />}
              {line}
            </React.Fragment>
          ))}
        </h1>
        {buttonLabel && (
          <div className="mt-[clamp(18px,1.7vw,32px)]">
            <Link href={buttonHref} className="pp-btn-primary">
              {buttonLabel}
            </Link>
          </div>
        )}
      </div>

      {videoSrc && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={paused ? 'Play hero video' : 'Pause hero video'}
          className="absolute bottom-6 right-[var(--pp-gutter)] z-20 w-11 h-11 rounded-full bg-[#D8E0EA]/85 hover:bg-[#F8F9FA] text-[#136EB4] flex items-center justify-center shadow-md transition-colors cursor-pointer"
        >
          {paused ? (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          ) : (
            <Pause className="w-4 h-4 fill-current" />
          )}
        </button>
      )}
    </section>
  );
};

/* ============================================================================
 * Shared CTA Banner — bottom-left aligned 35px title, 25px body, 2 light pills
 * ========================================================================== */
const AboutCtaBanner: React.FC = () => (
  <section className="pp-inset py-[clamp(36px,4.2vw,76px)]">
    <div className="relative overflow-hidden pp-radius bg-[#10112A] text-[#F8F9FA] aspect-[1638/640] min-h-[320px] sm:min-h-[380px] flex items-end">
      <img
        src="/assets/aistudio/podium-in-office-meeting-5_3ebdd13f.webp"
        alt="Team collaborating around a Podium Pros lectern"
        loading="lazy"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,17,42,0.82) 0%, rgba(16,17,42,0.48) 52%, rgba(16,17,42,0.12) 100%)',
        }}
      />
      <div className="relative z-10 w-full max-w-[44em] px-[clamp(24px,4vw,68px)] py-[clamp(28px,3.8vw,64px)]">
        <h2 className="text-pp-35 font-semibold leading-[1.2] text-[#F8F9FA]">
          Let&apos;s create something exceptional
        </h2>
        <p className="mt-3 text-pp-25 font-normal text-[#F8F9FA]/92 leading-[1.42]">
          Trust Podium Pros lecterns to provide integrated design options for your polished -
          professional events.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            href="/contact-us/"
            className="pp-btn-light !bg-[#F8F9FA] !text-[#136EB4] hover:!bg-[#DCE8F3]"
          >
            Let&apos;s Talk About Your Project
          </Link>
          <Link href="/products/" className="pp-btn-light">
            Explore Collections
          </Link>
        </div>
      </div>
    </div>
  </section>
);

/* ============================================================================
 * Shared Inline Video Player (clean muted autoplay with light play/pause pill)
 * ========================================================================== */
const AmbientVideoCard: React.FC<{
  src: string;
  poster: string;
  label: string;
  className?: string;
}> = ({ src, poster, label, className = '' }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  return (
    <div className={`relative overflow-hidden pp-radius bg-[#10112A] ${className}`}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        preload="metadata"
        autoPlay
        loop
        muted
        playsInline
        aria-label={label}
        className="w-full h-full object-cover object-center"
      />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={paused ? `Play ${label}` : `Pause ${label}`}
        className="absolute bottom-4 right-4 z-10 w-10 h-10 rounded-full bg-[#F8F9FA]/90 hover:bg-[#F8F9FA] text-[#136EB4] flex items-center justify-center shadow-md transition-colors cursor-pointer"
      >
        {paused ? (
          <Play className="w-4 h-4 fill-current ml-0.5" />
        ) : (
          <Pause className="w-4 h-4 fill-current" />
        )}
      </button>
    </div>
  );
};

/* ============================================================================
 * 1. ABOUT US (/about-us/) — "Canadian Roots. Global Stage"
 * ========================================================================== */
const JOURNEY_MILESTONES = [
  {
    era: '1998',
    title: 'Where It All Began',
    text: 'An idea inspired by real-world AV experience becomes the foundation of Podium Pros.',
    image: '/images/about/journey-1998-control-room.jpg',
    imageAlt: 'Live event audio-visual control room inspiring the founding of Podium Pros in 1998',
  },
  {
    era: 'The Early Years',
    title: 'A New Approach to Design',
    text: 'The vision evolves into three distinct lectern collections: aluminum, acrylic and wood.',
    image: '/images/about/oct-82.webp',
    imageAlt: 'Craftsman assembling a custom wooden lectern at the Podium Pros workbench',
  },
  {
    era: '2019',
    title: 'Recognized Locally',
    text: 'Nominated for the Barrie Chamber of Commerce Small Business Award.',
    image: '/images/about/journey-2019-barrie-awards.jpg',
    imageAlt: 'Barrie Chamber of Commerce Small Business Award recognition',
  },
  {
    era: 'Today',
    title: 'Designing for Tomorrow',
    text: 'Continuing to advance lectern design through technology, accessibility and customization.',
    image: '/images/about/oct-64.jpg',
    imageAlt: 'Precision CNC machining equipment inside our Canadian manufacturing shop',
  },
  {
    era: 'The Future',
    title: 'The Next Chapter',
    text: 'Looking ahead to new possibilities in presentation design and technology.',
    image: '/images/about/journey-future-workshop.jpg',
    imageAlt: 'Wide view of the Podium Pros workshop in Barrie, Ontario',
  },
];

const ABOUT_PILLARS = [
  {
    num: '01.',
    title: 'Designed Around You',
    text: 'Personalized finishes, branding and functional features tailored to your unique presentation requirements.',
  },
  {
    num: '02.',
    title: 'Innovation with Purpose',
    text: 'Combining modern design and presentation technology to meet the changing needs of our customers.',
  },
  {
    num: '03.',
    title: 'People First',
    text: 'Personalized guidance and dedicated customer support from your initial inquiry through to delivery.',
  },
];

export const AboutUsPage: React.FC = () => {
  const journeyRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0.26);

  useEffect(() => {
    const el = journeyRef.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) {
        setScrollProgress(1);
        return;
      }
      const ratio = el.scrollLeft / max;
      setScrollProgress(Math.min(1, Math.max(0.24, 0.24 + ratio * 0.76)));
    };
    onScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const scrollJourney = (dir: -1 | 1) => {
    const el = journeyRef.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const step = first ? first.offsetWidth + 24 : 380;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#F8F9FA] text-[#10112A]">
      <AboutHero
        eyebrow="About us"
        titleLines={['Canadian Roots.', 'Global Stage']}
        image="/images/home/hero/slide-1-poster.webp"
        videoSrc="/images/home/hero/slide-1.mp4"
      />

      {/* Editorial Lead — 40px dark navy matching Kasia's XD artboard */}
      <section className="pp-inset pt-[clamp(44px,4.2vw,80px)] pb-[clamp(32px,3.2vw,60px)]">
        <p className="text-pp-40 font-medium text-[#10112A] leading-[1.3] max-w-[33em]">
          For over 25 years, we&apos;ve been combining Canadian craftsmanship, innovative design
          and presentation technology to help organizations around the world speak with
          confidence.
        </p>
      </section>

      {/* It Started with a Better Idea — 35px title + 25px body left, YouTube video right */}
      <section className="pp-inset py-[clamp(32px,3.6vw,68px)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.06fr] gap-8 lg:gap-12 items-center">
          <div className="space-y-5">
            <h2 className="text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
              It Started with a Better Idea.
            </h2>
            <p className="text-pp-25 font-normal text-[#10112A]/88 leading-[1.45]">
              In 1998, our founder, Tony Montes, saw an opportunity to rethink the traditional
              lectern. Drawing on his experience in live event production, he envisioned a
              presentation solution that could better serve both speakers and AV professionals.
            </p>
            <p className="text-pp-25 font-normal text-[#10112A]/88 leading-[1.45]">
              That idea became Podium Pros — a Canadian manufacturer bringing together thoughtful
              design, quality materials and technology to meet the evolving needs of presentation
              spaces.
            </p>
          </div>
          <div>
            <div className="relative aspect-[16/10] w-full overflow-hidden pp-radius bg-[#EEF2F6]">
              <iframe
                src="https://www.youtube.com/embed/_HwlOF9XdG0"
                title="Podium Pros — It Started with a Better Idea"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* OUR JOURNEY — Always Moving Forward (inline progress track + borderless cards) */}
      <section className="py-[clamp(44px,5vw,92px)] overflow-hidden">
        <div className="pp-inset mb-[clamp(24px,2.5vw,42px)]">
          <p className="text-pp-16 font-semibold uppercase tracking-[0.06em] text-[#136EB4] mb-1.5">
            OUR JOURNEY
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
            <h2 className="text-pp-45 font-semibold text-[#10112A] leading-[1.18] shrink-0">
              Always Moving Forward.
            </h2>
            <div className="flex items-center gap-6 flex-1 min-w-0">
              <div className="h-[3px] flex-1 bg-[#D8E0EA] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#136EB4] rounded-full transition-all duration-200"
                  style={{ width: `${Math.round(scrollProgress * 100)}%` }}
                />
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollJourney(-1)}
                  aria-label="Previous milestone"
                  className="w-10 h-10 rounded-full border border-[#D8E0EA] bg-[#F8F9FA] text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollJourney(1)}
                  aria-label="Next milestone"
                  className="w-10 h-10 rounded-full border border-[#D8E0EA] bg-[#F8F9FA] text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          ref={journeyRef}
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory pp-no-scrollbar pp-carousel-track pb-2"
        >
          {JOURNEY_MILESTONES.map((item) => (
            <article
              key={item.era}
              className="snap-start shrink-0 w-[280px] sm:w-[320px] lg:w-[calc((100vw-2*var(--pp-inset)-72px)/4)] min-w-[270px] flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden pp-radius bg-[#EEF2F6]">
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="pt-4">
                <p className="text-pp-25 font-semibold text-[#136EB4] leading-snug">
                  {item.era}
                </p>
                <h3 className="mt-1.5 text-pp-18 font-semibold text-[#10112A] leading-snug">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-pp-18 text-[#10112A]/82 leading-[1.45]">
                  {item.text}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* More Than A Podium — 45px title, 25px navy subtitle, 3 soft-gray cards with 40px blue numbers & 25px blue titles */}
      <section className="pp-inset py-[clamp(36px,4.2vw,76px)]">
        <div className="mb-[clamp(24px,2.6vw,42px)]">
          <h2 className="text-pp-45 font-semibold text-[#10112A] leading-[1.18]">
            More Than A Podium.
          </h2>
          <p className="mt-3 text-pp-25 font-normal text-[#10112A]/88 leading-[1.42] max-w-[36em]">
            Every detail is considered, from the materials we select to the way our products
            integrate into your presentation environment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ABOUT_PILLARS.map((pillar) => (
            <div
              key={pillar.num}
              className="bg-[#EEF2F6] pp-radius p-[clamp(26px,2.8vw,44px)]"
            >
              <p className="text-pp-40 font-semibold text-[#136EB4] leading-none mb-4 tabular-nums">
                {pillar.num}
              </p>
              <h3 className="text-pp-25 font-semibold text-[#136EB4] leading-snug mb-3">
                {pillar.title}
              </h3>
              <p className="text-pp-18 text-[#10112A]/85 leading-[1.48]">{pillar.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Explore Section — Open editorial blocks matching Kasia's exact XD compositions */}
      <section className="pp-inset py-[clamp(32px,3.8vw,68px)] space-y-[clamp(44px,5vw,88px)]">
        {/* 1. Made in Canada — text left (~36%), wide video right (~64%) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.75fr] gap-8 lg:gap-12 items-center">
          <div className="order-2 lg:order-1">
            <h2 className="text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
              Made in Canada
            </h2>
            <p className="mt-3.5 text-pp-25 font-normal text-[#10112A]/85 leading-[1.42]">
              Discover the people, materials and craftsmanship behind our Canadian-made podiums
              and lecterns.
            </p>
            <div className="mt-6">
              <Link href="/made-in-canada/" className="pp-btn-primary">
                Explore Our Craftsmanship
              </Link>
            </div>
          </div>
          <AmbientVideoCard
            src="/images/about/signage-reveal.mp4"
            poster="/images/contact/storefront-and-van.webp"
            label="Podium Pros Barrie, Ontario facility"
            className="order-1 lg:order-2 aspect-[1089/540] min-h-[260px]"
          />
        </div>

        {/* 2. Innovation — full-width photo on top, open text below */}
        <div>
          <Link
            href="/innovation/"
            className="block pp-radius overflow-hidden aspect-[1638/540] bg-[#EEF2F6]"
          >
            <img
              src="/images/about/innovation-banner.webp"
              alt="Team reviewing innovative Podium Pros lectern designs"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center hover:scale-[1.02] transition-transform duration-300"
            />
          </Link>
          <div className="mt-6 max-w-[46em]">
            <h2 className="text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
              Innovation
            </h2>
            <p className="mt-2.5 text-pp-25 font-normal text-[#10112A]/85 leading-[1.42]">
              Explore how thoughtful design and evolving technology shape the way we approach
              modern presentation solutions.
            </p>
            <div className="mt-5">
              <Link href="/innovation/" className="pp-btn-primary">
                Discover Our Innovations
              </Link>
            </div>
          </div>
        </div>

        {/* 3. Giving Back & Distributors — 2 clean side-by-side borderless columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col">
            <Link
              href="/giving-back/"
              className="block pp-radius overflow-hidden aspect-[790/510] bg-[#EEF2F6]"
            >
              <img
                src="/images/about/giving-back-david-suzuki.webp"
                alt="David Suzuki presenting at a Podium Pros lectern"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top hover:scale-[1.02] transition-transform duration-300"
              />
            </Link>
            <h3 className="mt-5 text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
              Giving Back
            </h3>
            <p className="mt-2.5 text-pp-25 font-normal text-[#10112A]/85 leading-[1.42] flex-1">
              Learn about the charitable, social and environmental causes that are close to our
              hearts.
            </p>
            <div className="mt-5">
              <Link href="/giving-back/" className="pp-btn-primary">
                Explore Our Commitments
              </Link>
            </div>
          </div>

          <div className="flex flex-col">
            <Link
              href="/distributors/"
              className="block pp-radius overflow-hidden aspect-[790/510] bg-[#EEF2F6]"
            >
              <img
                src="/images/about/distributors-team-tablet.webp"
                alt="Distribution partners reviewing Podium Pros specifications"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center hover:scale-[1.02] transition-transform duration-300"
              />
            </Link>
            <h3 className="mt-5 text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
              Distributors
            </h3>
            <p className="mt-2.5 text-pp-25 font-normal text-[#10112A]/85 leading-[1.42] flex-1">
              Connect with our distribution network and discover opportunities to partner with
              Podium Pros.
            </p>
            <div className="mt-5">
              <Link href="/distributors/" className="pp-btn-primary">
                Explore Our Distributor Network
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Blue Commitment Quote Banner — 40px italic white quote */}
      <section className="pp-inset py-[clamp(32px,3.8vw,68px)]">
        <div className="bg-[#136EB4] text-[#F8F9FA] pp-radius px-[clamp(28px,6vw,120px)] py-[clamp(48px,5.6vw,96px)]">
          <blockquote className="text-pp-40 font-normal italic leading-[1.32] max-w-[32em] mx-auto">
            Our commitment is to work closely with our clients to deliver a unique and
            personalized design for your presentation needs that speaks with confidence.
          </blockquote>
        </div>
      </section>

      <AboutCtaBanner />
      <TrustedGrid />
      <TestimonialsSection />
      <UspRow />
    </div>
  );
};

/* ============================================================================
 * 2. MADE IN CANADA (/made-in-canada/) — "Proudly Made In Canada"
 * ========================================================================== */
const CANADIAN_ADVANTAGES = [
  {
    icon: '/images/about/icon-quality-craftsmanship.png',
    title: 'Quality Craftsmanship',
    text: 'Careful attention to detail and quality materials come together to create products designed for lasting performance.',
  },
  {
    icon: '/images/about/icon-personalized-manufacturing.png',
    title: 'Personalized Manufacturing',
    text: 'Flexible design and customization options allow us to create a lectern that meets your specific requirements.',
  },
  {
    icon: '/images/about/icon-fast-lead-times.png',
    title: 'Fast Lead Times',
    text: 'Efficient manufacturing helps keep your project moving, with fast production turnaround on our aluminum and acrylic collections.',
  },
  {
    icon: '/images/about/icon-direct-support.png',
    title: 'Direct Manufacturer Support',
    text: 'Work directly with a knowledgeable team that understands our products and is committed to helping you find the right solution.',
  },
];

const BUILT_TO_VISION = [
  {
    title: 'Materials & Finishes',
    text: 'Select materials and finishes that complement your space and design aesthetic.',
    image: '/images/support/support-photo-extra.jpg',
    imageAlt: 'Custom natural oak wood lectern crafted with precision joinery',
  },
  {
    title: 'Custom Branding',
    text: 'Make your brand stand out with personalized signage and logo applications.',
    image: '/images/about/custom-branding-logo.webp',
    imageAlt: 'Dimensional university seal applied to a custom podium front panel',
  },
  {
    title: 'Integrated Technology',
    text: 'Personalize your podium with audio-visual accessories and technology suited to your presentation requirements.',
    image: '/images/about/integrated-tech-light.jpg',
    imageAlt: 'Integrated reading light and audio-visual hardware mounted cleanly on a lectern',
  },
];

const MADE_IN_CANADA_FAQS = [
  {
    q: 'Do you ship outside of Canada?',
    a: 'Yes. We ship throughout Canada and the United States. Shipping to other international destinations can also be arranged through a freight forwarder.',
  },
  {
    q: 'Will my podium arrive fully assembled?',
    a: 'Yes. Our lecterns are shipped fully assembled and ready to use.',
  },
  {
    q: 'Can I arrange my own shipping?',
    a: 'Yes. Customers can arrange their own freight pickup from our facility.',
  },
];

export const MadeInCanadaPage: React.FC = () => {
  return (
    <div className="bg-[#F8F9FA] text-[#10112A]">
      <AboutHero
        eyebrow="About us"
        titleLines={['Proudly Made', 'In Canada']}
        image="/images/about/oct-8.webp"
        imagePosition="object-center"
      />

      {/* Editorial Lead — 40px dark navy */}
      <section className="pp-inset pt-[clamp(44px,4.2vw,80px)] pb-[clamp(32px,3.2vw,60px)]">
        <p className="text-pp-40 font-medium text-[#10112A] leading-[1.3] max-w-[33em]">
          Designed and manufactured in Canada since 1998, our podiums and lecterns combine
          exceptional craftsmanship, innovative design and modern presentation technology.
        </p>
      </section>

      {/* Craftsmanship Without Compromise — 35px title, 25px lead, two 18px paragraphs left; photo right */}
      <section className="pp-inset py-[clamp(32px,3.6vw,68px)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className="space-y-5">
            <h2 className="text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
              Craftsmanship Without Compromise.
            </h2>
            <p className="text-pp-25 font-normal text-[#10112A]/90 leading-[1.42]">
              At Podium Pros, we believe that exceptional presentations begin with exceptional
              products.
            </p>
            <p className="text-pp-18 text-[#10112A]/82 leading-[1.52]">
              As a Canadian manufacturer of podiums, lecterns and multimedia units since 1998, we
              bring together quality craftsmanship, premium materials, innovative designs and
              integrated audio-visual technology.
            </p>
            <p className="text-pp-18 text-[#10112A]/82 leading-[1.52]">
              Our commitment to continuous improvement allows us to create specialized
              presentation furniture that meets the evolving needs of our customers while
              delivering lasting quality, functionality and style.
            </p>
          </div>
          <div className="aspect-[4/3] w-full overflow-hidden pp-radius bg-[#EEF2F6]">
            <img
              src="/images/about/oct-17.webp"
              alt="Barrie craftsman hand-finishing a custom wood lectern"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Blue Advantage Banner — 2-column split (Left: title+intro centered; Right: 4 stacked icon rows) */}
      <section className="pp-inset py-[clamp(32px,3.8vw,68px)]">
        <div className="bg-[#136EB4] text-[#F8F9FA] pp-radius px-[clamp(26px,4.2vw,72px)] py-[clamp(40px,4.8vw,84px)]">
          <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.15fr] gap-10 lg:gap-14 items-center">
            <div>
              <p className="text-pp-18 font-medium uppercase tracking-[0.06em] text-[#F8F9FA]/88 mb-3">
                THE ADVANTAGE OF CANADIAN MANUFACTURING
              </p>
              <h2 className="text-pp-45 font-semibold leading-[1.18] text-[#F8F9FA]">
                Quality You Can Count On
              </h2>
              <p className="mt-4 text-pp-18 text-[#F8F9FA]/90 leading-[1.52] max-w-[34em]">
                From the materials we select to the finishing details, our approach to
                manufacturing is centred around creating products that deliver exceptional value.
              </p>
            </div>

            <div className="space-y-7">
              {CANADIAN_ADVANTAGES.map((adv) => (
                <div key={adv.title} className="flex items-start gap-5">
                  <img
                    src={adv.icon}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="w-11 h-11 sm:w-12 sm:h-12 object-contain shrink-0 mt-0.5 brightness-0 invert"
                  />
                  <div>
                    <h3 className="text-pp-25 font-semibold text-[#F8F9FA] leading-snug">
                      {adv.title}
                    </h3>
                    <p className="mt-1 text-pp-18 text-[#F8F9FA]/88 leading-[1.48]">
                      {adv.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Built to your vision — 45px title, 20px BLUE subtitle, 3 borderless photo columns */}
      <section className="pp-inset py-[clamp(40px,4.6vw,84px)]">
        <div className="mb-[clamp(24px,2.8vw,44px)]">
          <h2 className="text-pp-45 font-semibold text-[#10112A] leading-[1.18]">
            Built to your vision
          </h2>
          <p className="mt-3 text-pp-20 font-medium text-[#136EB4] leading-[1.48] max-w-[54em]">
            No two presentation spaces are exactly alike. That&apos;s why we work closely with our
            customers to create podiums and lecterns that reflect their brand, complement their
            environment and support their presentation needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BUILT_TO_VISION.map((card) => (
            <article key={card.title} className="flex flex-col">
              <div className="aspect-[1/1] overflow-hidden pp-radius bg-[#EEF2F6]">
                <img
                  src={card.image}
                  alt={card.imageAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="pt-4">
                <h3 className="text-pp-25 font-semibold text-[#10112A] leading-snug mb-1.5">
                  {card.title}
                </h3>
                <p className="text-pp-18 text-[#10112A]/82 leading-[1.48]">{card.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Exceptional Quality. Efficient Turnaround. — 40px title + 18px copy + 4-photo bento */}
      <section className="pp-inset py-[clamp(36px,4.2vw,76px)]">
        <div className="mb-[clamp(24px,2.8vw,44px)]">
          <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.18]">
            Exceptional Quality. Efficient Turnaround.
          </h2>
          <p className="mt-3 text-pp-18 text-[#10112A]/85 leading-[1.52] max-w-[68em]">
            Whether you&apos;re preparing for an upcoming event, upgrading a presentation space or
            planning a new facility, we understand the importance of meeting your deadlines. Our
            manufacturing process allows us to deliver high-quality, personalized products with
            efficient production timelines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-4 aspect-[4/5] md:aspect-auto md:h-[520px] overflow-hidden pp-radius bg-[#EEF2F6]">
            <img
              src="/images/about/oct-78.webp"
              alt="Precision fabrication in the Podium Pros Barrie workshop"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="md:col-span-4 aspect-[4/5] md:aspect-auto md:h-[520px] overflow-hidden pp-radius bg-[#EEF2F6]">
            <img
              src="/images/about/oct-11.webp"
              alt="Canadian-made Veritas hand plane smoothing solid wood lectern trim"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="md:col-span-4 grid grid-rows-2 gap-5 md:h-[520px]">
            <div className="aspect-[16/10] md:aspect-auto overflow-hidden pp-radius bg-[#EEF2F6]">
              <img
                src="/images/about/oct-21.webp"
                alt="Fine sanding a custom lectern cabinet surface"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="aspect-[16/10] md:aspect-auto overflow-hidden pp-radius bg-[#EEF2F6]">
              <img
                src="/images/about/oct-82.webp"
                alt="Craftsman assembling custom lectern cabinetry in Canada"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Designed for the World Stage — inside soft-gray rounded container matching Page 2 */}
      <section className="pp-inset py-[clamp(32px,3.8vw,68px)]">
        <div className="bg-[#EEF2F6] pp-radius px-[clamp(24px,4vw,64px)] py-[clamp(40px,4.8vw,80px)] text-center">
          <h2 className="text-pp-45 font-semibold text-[#10112A] leading-[1.18]">
            Designed for the World Stage
          </h2>
          <p className="mt-3.5 text-pp-25 font-normal text-[#10112A]/88 leading-[1.42] max-w-[34em] mx-auto">
            Proudly manufactured in Canada, our podiums and lecterns support organizations,
            speakers and events around the world.
          </p>
          <div className="mt-8 max-w-5xl mx-auto">
            <WorldStageMap />
          </div>
        </div>
      </section>

      {/* Delivered with Care. Ready to Use. — open white split (36% text left, 64% photo right) */}
      <section className="pp-inset py-[clamp(36px,4.2vw,76px)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.75fr] gap-8 lg:gap-12 items-center">
          <div className="space-y-4">
            <h2 className="text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
              Delivered with Care.
              <br />
              Ready to Use.
            </h2>
            <p className="text-pp-25 font-normal text-[#10112A]/88 leading-[1.42]">
              We ship throughout Canada and the United States, with international shipping
              arrangements available for destinations beyond North America.
            </p>
            <p className="text-pp-18 text-[#10112A]/82 leading-[1.52]">
              Our lecterns are shipped fully assembled and carefully packaged to protect your
              investment, allowing you to focus on your presentation rather than assembly.
            </p>
            <div className="pt-2">
              <Link href="/shipping/" className="pp-btn-primary">
                View Shipping Information
              </Link>
            </div>
          </div>
          <div className="aspect-[1089/560] w-full overflow-hidden pp-radius bg-[#EEF2F6]">
            <img
              src="/images/support/oct-88.webp"
              alt="Podium Pros lectern carefully prepared and packaged for shipping"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Featured Case Study — TIFF (62% photo left, 38% copy right) */}
      <section className="pp-inset py-[clamp(32px,3.8vw,68px)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-8 lg:gap-12 items-center">
          <div className="aspect-[16/10] w-full overflow-hidden pp-radius bg-[#EEF2F6]">
            <img
              src="/images/about/innovation-hero.webp"
              alt="Keith Richards and Ronnie Wood speaking behind a custom Podium Pros lectern at TIFF"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="space-y-4">
            <p className="text-pp-18 font-semibold uppercase tracking-[0.06em] text-[#136EB4]">
              FEATURED CASE STUDY
            </p>
            <h2 className="text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
              Sustaining World-Class Events with Durable Canadian Design
            </h2>
            <p className="text-pp-18 text-[#10112A]/82 leading-[1.52]">
              Discover how our Canadian-made lecterns have supported the Toronto International
              Film Festival for more than a decade, demonstrating the lasting value of adaptable
              design and quality craftsmanship.
            </p>
            <div className="pt-2">
              <Link
                href="/case-studies/toronto-international-film-festival/"
                className="pp-btn-primary"
              >
                Read Case Study
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FAQGrid items={MADE_IN_CANADA_FAQS} variant="light" />
      <UspRow />
    </div>
  );
};

/* ============================================================================
 * 3. INNOVATION (/innovation/) — "Innovation With Purpose"
 * ========================================================================== */
const INNOVATION_CASE_STUDIES = [
  {
    client: 'Soundbox',
    title: 'Transforming Events with Digital Display Technology',
    href: '/case-studies/soundbox/',
    image: '/assets/aistudio/Digital_Lecterns_for_Hotels___Event_Venues_e2f0fae8.jpg',
    imageAlt: 'Soundbox digital podiums deployed in a live hotel event venue',
  },
  {
    client: 'Holland Bloorview',
    title: 'Creating More Inclusive Presentation Spaces',
    href: '/case-studies/holland-bloorview-kids-rehabilitation-hospital/',
    image: '/assets/aistudio/Holland_Bloorview_Twin_Podiums-2_27c431e1.webp',
    imageAlt: 'Holland Bloorview accessible height-adjustable twin podiums',
  },
  {
    client: 'Toronto International Film Festival',
    title: 'Sustaining World-Class Events with Durable Canadian Design',
    href: '/case-studies/toronto-international-film-festival/',
    image: '/assets/aistudio/AV-TIFF-KateWinsletIdrisElbaTIFF20172_aa1272f0.webp',
    imageAlt: 'Kate Winslet and Idris Elba at a Toronto International Film Festival lectern',
  },
];

export const InnovationPage: React.FC = () => {
  return (
    <div className="bg-[#F8F9FA] text-[#10112A]">
      <AboutHero
        eyebrow="About us"
        titleLines={['Innovation', 'With Purpose']}
        image="/images/about/made-in-canada-hero.webp"
        imagePosition="object-center"
      />

      {/* Editorial Lead — 40px dark navy */}
      <section className="pp-inset pt-[clamp(44px,4.2vw,80px)] pb-[clamp(32px,3.2vw,60px)]">
        <p className="text-pp-40 font-medium text-[#10112A] leading-[1.3] max-w-[33em]">
          Combining thoughtful design, evolving technology and real-world experience, we create
          podiums and lecterns that meet the needs of today&apos;s speakers and tomorrow&apos;s
          presentation spaces.
        </p>
      </section>

      {/* Innovation Begins Split — 35px title, 25px lead, two 18px paragraphs left; photo right */}
      <section className="pp-inset py-[clamp(32px,3.6vw,68px)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className="space-y-5">
            <h2 className="text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
              Innovation begins with understanding how people present.
            </h2>
            <p className="text-pp-25 font-normal text-[#10112A]/90 leading-[1.42]">
              With roots in the audio-visual industry, Podium Pros brings a unique perspective to
              lectern design.
            </p>
            <p className="text-pp-18 text-[#10112A]/82 leading-[1.52]">
              We understand the importance of functionality, technology, accessibility and
              adaptability in today&apos;s presentation environments.
            </p>
            <p className="text-pp-18 text-[#10112A]/82 leading-[1.52]">
              By listening to our customers and continuously exploring new materials, technologies
              and design possibilities, we create solutions that go beyond the traditional lectern.
            </p>
          </div>
          <div className="aspect-[4/3] w-full overflow-hidden pp-radius bg-[#EEF2F6]">
            <img
              src="/images/about/innovation-presenter.webp"
              alt="Speaker engaging an audience from a modern Podium Pros lectern"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>
      </section>

      {/* Moving Presentation Design Forward — Kasia's exact 4 asymmetric compositions */}
      <section className="pp-inset py-[clamp(40px,4.8vw,84px)]">
        <div className="mb-[clamp(28px,3.2vw,52px)]">
          <h2 className="text-pp-45 font-semibold text-[#10112A] leading-[1.18]">
            Moving Presentation Design Forward.
          </h2>
          <p className="mt-3 text-pp-20 font-medium text-[#136EB4] leading-[1.48] max-w-[54em]">
            From digital technology to inclusive design, we continually explore new ways to
            improve how our products look, function and adapt to the needs of our customers.
          </p>
        </div>

        <div className="space-y-[clamp(44px,5vw,88px)]">
          {/* 1. Digital Technology — text left (~36%), wide photo right (~64%) */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.75fr] gap-8 lg:gap-12 items-center">
            <div className="order-2 lg:order-1">
              <h3 className="text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
                Digital Technology
              </h3>
              <p className="mt-3 text-pp-25 font-normal text-[#10112A]/85 leading-[1.42]">
                Integrated digital displays transform the traditional podium into a dynamic
                communication platform. From event branding and sponsor recognition to
                personalized messaging, digital podiums open up new possibilities for every
                presentation.
              </p>
              <div className="mt-6">
                <Link href="/digital/" className="pp-btn-primary">
                  Explore Digital Podiums
                </Link>
              </div>
            </div>
            <Link
              href="/digital/"
              className="order-1 lg:order-2 block pp-radius overflow-hidden aspect-[1089/540] bg-[#10112A]"
            >
              <img
                src="/images/about/case-tiff.webp"
                alt="Digital display podium illuminated on stage at the CCMA Music Industry Gala"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center hover:scale-[1.02] transition-transform duration-300"
              />
            </Link>
          </div>

          {/* 2. Accessible Design — full-width photo ON TOP, open text BELOW */}
          <div>
            <Link
              href="/accessible/"
              className="block pp-radius overflow-hidden aspect-[1638/540] bg-[#EEF2F6]"
            >
              <img
                src="/images/about/innovation-accessible.webp"
                alt="Dr. Annebelle Nery presenting from a height-adjustable accessible lectern"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[50%_20%] hover:scale-[1.02] transition-transform duration-300"
              />
            </Link>
            <div className="mt-6 max-w-[54em]">
              <h3 className="text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
                Accessible Design
              </h3>
              <p className="mt-2.5 text-pp-25 font-normal text-[#10112A]/85 leading-[1.42]">
                Thoughtfully designed accessible lecterns help create more inclusive presentation
                environments. Motorized height adjustment and accessible features allow speakers
                with varying mobility needs to present comfortably and confidently.
              </p>
              <div className="mt-5">
                <Link href="/accessible/" className="pp-btn-primary">
                  Explore Accessible Lecterns
                </Link>
              </div>
            </div>
          </div>

          {/* 3. AV Integration — wide photo left (~64%), text right (~36%) */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-8 lg:gap-12 items-center">
            <Link
              href="/accessories/"
              className="block pp-radius overflow-hidden aspect-[1089/540] bg-[#EEF2F6]"
            >
              <img
                src="/images/about/fb-5.webp"
                alt="Dual-microphone lectern with clean integrated audio-visual cabling"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center hover:scale-[1.02] transition-transform duration-300"
              />
            </Link>
            <div>
              <h3 className="text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
                AV Integration
              </h3>
              <p className="mt-3 text-pp-25 font-normal text-[#10112A]/85 leading-[1.42]">
                Drawing on our audio-visual expertise, we integrate technology directly into our
                lectern designs.
              </p>
              <div className="mt-6">
                <Link href="/accessories/" className="pp-btn-primary">
                  Explore Accessories
                </Link>
              </div>
            </div>
          </div>

          {/* 4. Adaptable Design — text left (~36%), wide photo right (~64%) */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.75fr] gap-8 lg:gap-12 items-center">
            <div className="order-2 lg:order-1">
              <h3 className="text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
                Adaptable Design
              </h3>
              <p className="mt-3 text-pp-25 font-normal text-[#10112A]/85 leading-[1.42]">
                Presentation spaces evolve, and your podium should be able to evolve with them.
                Interchangeable signage, adaptable components and flexible branding options allow
                our lecterns to accommodate changing events, audiences and environments.
              </p>
              <div className="mt-6">
                <Link href="/signage/" className="pp-btn-primary">
                  Explore Custom Signage
                </Link>
              </div>
            </div>
            <Link
              href="/signage/"
              className="order-1 lg:order-2 block pp-radius overflow-hidden aspect-[1089/540] bg-[#EEF2F6]"
            >
              <img
                src="/images/about/fb-2.webp"
                alt="Custom branded lectern with interchangeable institutional signage"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top hover:scale-[1.02] transition-transform duration-300"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Every Innovation Starts with a Purpose — 40px title + 18px copy + 4-photo mosaic */}
      <section className="pp-inset py-[clamp(36px,4.2vw,76px)]">
        <div className="mb-[clamp(24px,2.8vw,44px)]">
          <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.18]">
            Every Innovation Starts with a Purpose.
          </h2>
          <p className="mt-3 text-pp-18 text-[#10112A]/85 leading-[1.52] max-w-[68em]">
            Innovation isn&apos;t always about creating something new. Sometimes, it&apos;s about
            finding better ways to extend the life of what already exists. Through durable
            materials, adaptable designs and replaceable components, we help customers protect
            their investment and reduce the need for unnecessary product replacement.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-4 aspect-[4/5] md:aspect-auto md:h-[520px] overflow-hidden pp-radius bg-[#EEF2F6]">
            <img
              src="/images/about/fb-3.webp"
              alt="Custom municipal lectern serving Town of Surfside chambers"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="md:col-span-4 aspect-[4/5] md:aspect-auto md:h-[520px] overflow-hidden pp-radius bg-[#EEF2F6]">
            <img
              src="/images/about/fb-4.webp"
              alt="Custom branded academic lectern for The Morgan School"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="md:col-span-4 grid grid-rows-2 gap-5 md:h-[520px]">
            <div className="aspect-[16/10] md:aspect-auto overflow-hidden pp-radius bg-[#EEF2F6]">
              <img
                src="/images/about/fb-1.webp"
                alt="Outdoor community podium used at the Walk for Reconciliation"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="aspect-[16/10] md:aspect-auto overflow-hidden pp-radius bg-[#EEF2F6]">
              <img
                src="/images/about/unifor-accessible.jpg"
                alt="Accessible height-adjustable lectern in use at the Unifor Women's Conference"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED CASE STUDY / See What's Possible — 3 full-bleed photo overlay cards */}
      <section className="pp-inset py-[clamp(40px,4.8vw,84px)]">
        <div className="mb-[clamp(28px,3vw,48px)]">
          <p className="text-pp-18 font-semibold uppercase tracking-[0.06em] text-[#136EB4] mb-1.5">
            FEATURED CASE STUDY
          </p>
          <h2 className="text-pp-45 font-semibold text-[#10112A] leading-[1.18]">
            See What&apos;s Possible
          </h2>
          <p className="mt-3 text-pp-20 font-medium text-[#136EB4] leading-[1.48] max-w-[46em]">
            Discover how innovative design and technology help our customers overcome challenges
            and create exceptional presentation experiences.
          </p>
          <div className="mt-5">
            <Link href="/case-studies/" className="pp-btn-primary">
              View More
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {INNOVATION_CASE_STUDIES.map((cs) => (
            <Link
              key={cs.client}
              href={cs.href}
              className="group relative aspect-[4/4.2] pp-radius overflow-hidden bg-[#10112A] flex items-end p-[clamp(22px,2.2vw,34px)]"
            >
              <img
                src={cs.image}
                alt={cs.imageAlt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(16,17,42,0.06) 0%, rgba(16,17,42,0.22) 45%, rgba(16,17,42,0.84) 100%)',
                }}
              />
              <div className="relative z-10 w-full">
                <p className="text-pp-25 font-semibold text-[#F8F9FA] leading-snug">
                  {cs.client}
                </p>
                <h3 className="mt-1 text-pp-25 font-normal text-[#F8F9FA]/95 leading-[1.3]">
                  {cs.title}
                </h3>
                <div className="mt-5">
                  <span className="pp-btn-light !bg-[#F8F9FA] !text-[#136EB4] group-hover:!bg-[#DCE8F3]">
                    View Case Study
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <AboutCtaBanner />
      <UspRow />
    </div>
  );
};

/* ============================================================================
 * 4. GIVING BACK (/giving-back/) — "Giving Back"
 * ========================================================================== */
const SUPPORTED_ORGANIZATIONS = [
  {
    kicker: 'ENVIRONMENTAL RESPONSIBILITY',
    name: 'David Suzuki Foundation',
    logo: '/images/about/logo-david-suzuki.png',
    logoAlt: 'David Suzuki Foundation logo',
    text: 'Podium Pros is a proud donor to his foundation that focuses on the importance of science and the health of our planet. We hope to see David standing behind one of our lecterns again in the near future – speaking with confidence! Podium Pros Aluminum lecterns are LEED compliant using materials like FSC certified wood components, aluminum frames and acrylics that may be recycled. Look to leaders and scientists to inspire you & find a way to make your impact.',
    website: 'https://davidsuzuki.org/',
  },
  {
    kicker: 'ANIMAL WELFARE',
    name: 'Ontario SPCA & Humane Society',
    logo: '/images/about/logo-ontario-spca.svg',
    logoAlt: 'Ontario SPCA and Humane Society logo',
    text: 'The Ontario SPCA & Humane Society has been a registered charity since 1873. In addition to its network of communities, the Society plays a key role in leading initiatives in matters related to the prevention of animal cruelty and promotion of animal welfare throughout the province. This organization offers a broad range of mission-based programs, including community-based sheltering, animal wellness services, shelter health and wellness programs, high-volume spay/neuter services, animal rescue, animal advocacy, Indigenous partnership programs, and humane education.',
    website: 'https://ontariospca.ca/',
  },
  {
    kicker: 'ACCESSIBILITY & INCLUSION',
    name: 'Holland Bloorview Kids Rehabilitation Hospital Foundation',
    logo: '/images/about/logo-holland-bloorview.svg',
    logoAlt: 'Holland Bloorview Kids Rehabilitation Hospital Foundation logo',
    text: 'We are proud to support Holland Bloorview and its commitment to creating a world of possibilities for children and youth with disabilities. Through our involvement in the #DearEverybody campaign, we help raise awareness, challenge stigma and promote a more accessible and inclusive society where everyone has the opportunity to participate and thrive.',
    website: 'https://hollandbloorview.ca/',
  },
  {
    kicker: 'COMMUNITY SUPPORT',
    name: 'Barrie & District Christmas Cheer',
    logo: '/images/about/logo-christmas-cheer.png',
    logoAlt: 'Barrie & District Christmas Cheer logo',
    text: 'For over 52 years, Christmas Cheer has been bringing hope and joy to individuals and families experiencing financial hardship during the holiday season. We are proud to support this local organization and its efforts to provide food, toys and meaningful assistance to those who need a little extra help, making Christmas a brighter time for members of our community.',
    website: 'https://christmascheerbarrie.com/',
  },
];

export const GivingBackPage: React.FC = () => {
  return (
    <div className="bg-[#F8F9FA] text-[#10112A]">
      <AboutHero
        eyebrow="About us"
        titleLines={['Giving Back']}
        image="/images/about/giving-back-hero.webp"
        imagePosition="object-center"
      />

      {/* Editorial Lead — 40px dark navy heading + 25px dark navy subtitle */}
      <section className="pp-inset pt-[clamp(44px,4.2vw,80px)] pb-[clamp(28px,3vw,52px)]">
        <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.2]">
          Making a difference beyond the podium.
        </h2>
        <p className="mt-3.5 text-pp-25 font-normal text-[#10112A]/88 leading-[1.42] max-w-[44em]">
          We are proud to support charitable, social and environmental causes that are close to
          our hearts, helping create a more compassionate, inclusive and sustainable world.
        </p>
      </section>

      {/* Blue Commitment Banner — 35px bold heading + 25px white body */}
      <section className="pp-inset pb-[clamp(40px,4.5vw,80px)]">
        <div className="bg-[#136EB4] text-[#F8F9FA] pp-radius px-[clamp(28px,5vw,84px)] py-[clamp(40px,4.6vw,76px)]">
          <h2 className="text-pp-35 font-semibold text-[#F8F9FA] leading-[1.2] mb-4">
            Our Commitment
          </h2>
          <p className="text-pp-25 font-normal text-[#F8F9FA]/95 leading-[1.44] max-w-[48em]">
            At Podium Pros, we believe our responsibility extends beyond the products we
            manufacture. We are proud to support organizations that protect our environment,
            promote animal welfare, champion accessibility and help families in our local
            community.
          </p>
        </div>
      </section>

      {/* Organizations We Support — Full-width soft-gray band (#EEF2F6) with open 2x2 layout */}
      <section className="bg-[#EEF2F6] py-[clamp(48px,5.4vw,96px)]">
        <div className="pp-inset">
          <div className="mb-[clamp(32px,3.6vw,60px)]">
            <h2 className="text-pp-45 font-semibold text-[#10112A] leading-[1.18]">
              Organizations We Support
            </h2>
            <p className="mt-3 text-pp-20 font-medium text-[#136EB4] leading-[1.48] max-w-[48em]">
              We are proud to support organizations that are creating positive change in our
              communities and beyond.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 lg:gap-x-16 gap-y-14 lg:gap-y-16">
            {SUPPORTED_ORGANIZATIONS.map((org) => (
              <article key={org.name} className="flex flex-col justify-between">
                <div>
                  <div className="h-20 sm:h-24 flex items-center mb-6">
                    <img
                      src={org.logo}
                      alt={org.logoAlt}
                      loading="lazy"
                      className="max-h-20 sm:max-h-24 max-w-[280px] w-auto object-contain"
                    />
                  </div>
                  <p className="text-pp-18 font-semibold uppercase tracking-[0.05em] text-[#136EB4] mb-2">
                    {org.kicker}
                  </p>
                  <h3 className="text-pp-30 font-semibold text-[#10112A] leading-[1.25] mb-3.5">
                    {org.name}
                  </h3>
                  <p className="text-pp-18 text-[#10112A]/85 leading-[1.52]">{org.text}</p>
                </div>
                <div className="mt-6">
                  <a
                    href={org.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pp-btn-primary"
                  >
                    Visit Website
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* A Stage for Every Voice — Open white split (45px title, 20px BLUE copy, photo right) */}
      <section className="pp-inset pt-[clamp(48px,5.2vw,92px)] pb-[clamp(36px,4.2vw,72px)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-8 lg:gap-12 items-center">
          <div className="space-y-4">
            <h2 className="text-pp-45 font-semibold text-[#10112A] leading-[1.18]">
              A Stage for Every Voice.
            </h2>
            <p className="text-pp-20 font-medium text-[#136EB4] leading-[1.48]">
              Create a more inclusive presentation environment with height-adjustable podium
              solutions designed to accommodate presenters with different accessibility needs,
              without compromising on style or functionality.
            </p>
            <div className="pt-2">
              <Link href="/accessible/" className="pp-btn-primary">
                Explore Accessible Podiums
              </Link>
            </div>
          </div>
          <div className="aspect-[16/10] w-full overflow-hidden pp-radius bg-[#EEF2F6]">
            <img
              src="/images/about/giving-back-accessible.webp"
              alt="Speaker presenting comfortably from an accessible height-adjustable lectern"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>
      </section>

      {/* Innovation Promo — full-width photo ON TOP, open text BELOW on white */}
      <section className="pp-inset py-[clamp(24px,3vw,48px)]">
        <Link
          href="/innovation/"
          className="block pp-radius overflow-hidden aspect-[1638/540] bg-[#EEF2F6]"
        >
          <img
            src="/images/about/innovation-banner.webp"
            alt="Innovative Podium Pros presentation lectern showcase"
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center hover:scale-[1.02] transition-transform duration-300"
          />
        </Link>
        <div className="mt-6 max-w-[46em]">
          <h2 className="text-pp-35 font-semibold text-[#10112A] leading-[1.2]">
            Innovation
          </h2>
          <p className="mt-2.5 text-pp-25 font-normal text-[#10112A]/85 leading-[1.42]">
            Explore how thoughtful design and evolving technology shape the way we approach
            modern presentation solutions.
          </p>
          <div className="mt-5">
            <Link href="/innovation/" className="pp-btn-primary">
              Discover Our Innovations
            </Link>
          </div>
        </div>
      </section>

      <AboutCtaBanner />
      <UspRow />
    </div>
  );
};
