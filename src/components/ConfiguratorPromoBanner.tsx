import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from './Link';
import type { MiniPodiumFinishPreset } from './visualiser/MiniPodium3DCanvas';

/* Lazy-load the Three.js 3D preview only when the promo card scrolls near the viewport,
 * keeping Three.js and the 3D geometry engine completely out of the initial page bundle. */
const MiniPodium3DCanvas = lazy(() => import('./visualiser/MiniPodium3DCanvas'));

interface FinishPreset extends MiniPodiumFinishPreset {
  swatchStyle: React.CSSProperties;
}

const DEMO_LOGO_URL = '/assets/aistudio/sample-logo_7fae95f1.png';

const FINISH_PRESETS: FinishPreset[] = [
  {
    id: 'silver',
    label: 'Silver',
    sku: '1AL-VH1-S-BLK',
    productName: 'VH1 Standard Lectern',
    panelKind: 'brushed',
    panelSwatchColor: '#CFD6DF',
    extrusionId: 'silver',
    logoUrl: DEMO_LOGO_URL,
    fallbackImage: '/images/products/pf-vh1-front.webp',
    swatchStyle: {
      background: 'linear-gradient(135deg, #E2E8F0 0%, #94A3B8 55%, #CBD5E1 100%)',
    },
  },
  {
    id: 'black',
    label: 'Black',
    sku: '1AL-VH1-D',
    productName: 'VH1 Deluxe Lectern',
    panelKind: 'matte-black',
    panelSwatchColor: '#1B1F2B',
    extrusionId: 'black',
    logoUrl: DEMO_LOGO_URL,
    fallbackImage: '/images/catalog/cat-d0527cb5a4d2.webp',
    swatchStyle: {
      background: 'linear-gradient(135deg, #363C4E 0%, #141722 65%, #232838 100%)',
    },
  },
  {
    id: 'walnut',
    label: 'Walnut',
    sku: '1ALT-VH1-C-****',
    productName: 'VH1 Custom Wood Grain Lectern',
    panelKind: 'brushed',
    panelSwatchColor: '#CFD6DF',
    extrusionId: 'thermo-walnut',
    logoUrl: DEMO_LOGO_URL,
    fallbackImage: '/images/catalog/cat-e6e613393142.jpg',
    swatchStyle: {
      background: 'linear-gradient(135deg, #8B5E3C 0%, #4E311E 60%, #754C2E 100%)',
    },
  },
];

type StepFocus = 'finish' | 'logo' | 'accessories';

interface DemoScene {
  finishId: FinishPreset['id'];
  logoOn: boolean;
  accessoriesOn: boolean;
  activeStep: StepFocus;
}

const DEMO_SCENES: DemoScene[] = [
  { finishId: 'silver', logoOn: true, accessoriesOn: false, activeStep: 'logo' },
  { finishId: 'black', logoOn: true, accessoriesOn: false, activeStep: 'finish' },
  { finishId: 'black', logoOn: true, accessoriesOn: true, activeStep: 'accessories' },
  { finishId: 'walnut', logoOn: true, accessoriesOn: true, activeStep: 'finish' },
];

const StagePlaceholder: React.FC<{ finish: FinishPreset }> = ({ finish }) => (
  <div className="flex flex-col w-full h-full select-none bg-[#F5F7FA]">
    <div className="relative flex-1 min-h-0 w-full flex items-center justify-center p-4 overflow-hidden">
      <img
        src={finish.fallbackImage}
        alt={`${finish.productName} in ${finish.label}`}
        loading="lazy"
        className="max-h-full max-w-full object-contain mix-blend-multiply select-none"
      />
    </div>
    <div className="shrink-0 py-1.5 px-2 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#10112A]/75 border-t border-[#E6ECF2]/80 bg-[#F5F7FA]">
      <span>Interactive 3D Preview</span>
    </div>
  </div>
);

export interface ConfiguratorPromoCardProps {
  href?: string;
  initialFocus?: 'finish' | 'logo';
  compact?: boolean;
  className?: string;
}

export const ConfiguratorPromoCard: React.FC<ConfiguratorPromoCardProps> = ({
  href = '/configure/',
  initialFocus = 'finish',
  compact = false,
  className = '',
}) => {
  const initialIndex = initialFocus === 'logo' ? 0 : 1;

  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const [sceneIdx, setSceneIdx] = useState(initialIndex);
  const [userControlled, setUserControlled] = useState(false);
  const [manualState, setManualState] = useState<DemoScene>(DEMO_SCENES[initialIndex]);

  // Mount WebGL only when approaching viewport, and track visibility to pause background cycling
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEnteredViewport(true);
      setIsInView(true);
      return;
    }

    const mountObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHasEnteredViewport(true);
          mountObserver.disconnect();
        }
      },
      { rootMargin: '260px 0px' }
    );
    mountObserver.observe(el);

    const viewObserver = new IntersectionObserver(
      (entries) => {
        setIsInView(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.05 }
    );
    viewObserver.observe(el);

    return () => {
      mountObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  // Only cycle demo presets while visible on screen and tab is active
  useEffect(() => {
    if (userControlled || !isInView) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setSceneIdx((prev) => (prev + 1) % DEMO_SCENES.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [userControlled, isInView]);

  const current = userControlled ? manualState : DEMO_SCENES[sceneIdx];
  const activeFinish =
    FINISH_PRESETS.find((f) => f.id === current.finishId) || FINISH_PRESETS[0];

  const selectFinish = (finishId: FinishPreset['id']) => {
    setHasEnteredViewport(true);
    setUserControlled(true);
    setManualState({ ...current, finishId, activeStep: 'finish' });
  };

  const toggleLogo = () => {
    setHasEnteredViewport(true);
    setUserControlled(true);
    setManualState({ ...current, logoOn: !current.logoOn, activeStep: 'logo' });
  };

  const toggleAccessories = () => {
    setHasEnteredViewport(true);
    setUserControlled(true);
    setManualState({
      ...current,
      accessoriesOn: !current.accessoriesOn,
      activeStep: 'accessories',
    });
  };

  const pauseDemo = () => {
    if (!userControlled) {
      setUserControlled(true);
      setManualState(current);
    }
  };

  return (
    <div
      ref={cardRef}
      className={`relative pp-radius overflow-hidden bg-[#136EB4] text-white grid grid-cols-1 ${
        compact
          ? 'md:grid-cols-[0.82fr_1.18fr] min-h-[340px]'
          : 'md:aspect-[2000/725] md:grid-cols-[0.94fr_1.06fr]'
      } ${className}`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 18% 0%, rgba(255,255,255,0.12) 0%, rgba(19,110,180,0) 56%), radial-gradient(circle at 82% 100%, rgba(16,17,42,0.22) 0%, rgba(19,110,180,0) 60%)',
      }}
    >
      {/* Left: Editorial headline, plain-language value prop, and primary CTA */}
      <div
        className={`relative z-10 flex flex-col justify-center md:justify-end ${
          compact ? 'p-5 sm:p-7' : 'p-[clamp(24px,3.2vw,56px)]'
        }`}
      >
        <div className="max-w-lg">
          <h2
            className={`${
              compact ? 'text-[clamp(22px,2vw,32px)]' : 'text-pp-45'
            } font-semibold leading-tight pp-balance text-white`}
          >
            Create a podium as distinctive as your brand.
          </h2>
          <p
            className={`mt-2 ${
              compact ? 'text-[14px] sm:text-[15px]' : 'text-pp-20'
            } font-medium text-white/92`}
          >
            Choose your finish, preview your logo, and add accessories in 3D.
          </p>
          <div className={compact ? 'mt-4' : 'mt-5'}>
            <Link href={href} className={`pp-btn-light ${compact ? 'text-sm px-5 py-2.5' : ''}`}>
              Build Your Podium
            </Link>
          </div>
        </div>
      </div>

      {/* Right: Self-explanatory inset 3D Configurator Preview */}
      <div
        className={`relative flex items-stretch ${
          compact ? 'p-3 sm:p-4 md:pl-0 min-h-[260px]' : 'p-3 sm:p-4 md:p-5 md:pl-0 min-h-[290px]'
        } md:min-h-0`}
      >
        <div className="w-full h-full rounded-[14px] overflow-hidden bg-white text-[#10112A] border border-white/25 shadow-[0_18px_40px_rgba(10,38,71,0.28)] grid grid-cols-1 sm:grid-cols-[1.02fr_0.98fr]">
          {/* 3D Podium Studio Stage (lazy-mounted on viewport proximity) */}
          <div
            className={`relative bg-[#F5F7FA] ${
              compact ? 'h-[220px]' : 'h-[250px]'
            } sm:h-full min-h-0 min-w-0`}
          >
            {hasEnteredViewport ? (
              <Suspense fallback={<StagePlaceholder finish={activeFinish} />}>
                <MiniPodium3DCanvas
                  finish={activeFinish}
                  logoOn={current.logoOn}
                  accessoriesOn={current.accessoriesOn}
                  onUserInteract={pauseDemo}
                />
              </Suspense>
            ) : (
              <StagePlaceholder finish={activeFinish} />
            )}
          </div>

          {/* 3-Step Self-Explanatory Configurator Controls */}
          <div
            className={`flex flex-col justify-center divide-y divide-[#EEF2F6] ${
              compact ? 'px-3.5 py-3' : 'px-4 sm:px-5 py-3.5 sm:py-4'
            } bg-white min-w-0`}
          >
            {/* Step 1: Finish */}
            <div
              className={`${compact ? 'pb-2.5' : 'pb-3'} transition-colors ${
                current.activeStep === 'finish' ? 'opacity-100' : 'opacity-90'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[12px] font-semibold text-[#10112A] whitespace-nowrap">
                  <span
                    className={`mr-1.5 font-bold ${
                      current.activeStep === 'finish' ? 'text-[#136EB4]' : 'text-[#10112A]/40'
                    }`}
                  >
                    1.
                  </span>
                  Finish
                </span>
                <span className="text-[11px] font-semibold text-[#136EB4]">
                  {activeFinish.label}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {FINISH_PRESETS.map((preset) => {
                  const selected = preset.id === activeFinish.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => selectFinish(preset.id)}
                      aria-label={`Select ${preset.label} finish`}
                      aria-pressed={selected}
                      title={preset.label}
                      className={`${
                        compact ? 'w-7 h-7' : 'w-8 h-8'
                      } rounded-full p-0.5 transition-all cursor-pointer ${
                        selected
                          ? 'ring-2 ring-[#136EB4] ring-offset-2 ring-offset-white scale-105'
                          : 'ring-1 ring-[#D8E0EA] hover:ring-[#2490E3]'
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full border border-black/10"
                        style={preset.swatchStyle}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Custom Logo */}
            <div className={compact ? 'py-2.5' : 'py-3'}>
              <button
                type="button"
                role="switch"
                aria-checked={current.logoOn}
                onClick={toggleLogo}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer group"
              >
                <div className="min-w-0">
                  <span className="block text-[12px] font-semibold text-[#10112A] group-hover:text-[#136EB4] transition-colors whitespace-nowrap">
                    <span
                      className={`mr-1.5 font-bold ${
                        current.activeStep === 'logo' ? 'text-[#136EB4]' : 'text-[#10112A]/40'
                      }`}
                    >
                      2.
                    </span>
                    Your Logo
                  </span>
                  <span className="block text-[11px] text-[#10112A]/60 whitespace-nowrap">
                    {current.logoOn ? 'Front logo on' : 'No logo'}
                  </span>
                </div>
                <span
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
                    current.logoOn ? 'bg-[#136EB4]' : 'bg-[#CBD5E1]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                      current.logoOn ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
              </button>
            </div>

            {/* Step 3: Accessories */}
            <div className={compact ? 'pt-2.5' : 'pt-3'}>
              <button
                type="button"
                role="switch"
                aria-checked={current.accessoriesOn}
                onClick={toggleAccessories}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer group"
              >
                <div className="min-w-0">
                  <span className="block text-[12px] font-semibold text-[#10112A] group-hover:text-[#136EB4] transition-colors whitespace-nowrap">
                    <span
                      className={`mr-1.5 font-bold ${
                        current.activeStep === 'accessories'
                          ? 'text-[#136EB4]'
                          : 'text-[#10112A]/40'
                      }`}
                    >
                      3.
                    </span>
                    Accessories
                  </span>
                  <span className="block text-[11px] text-[#10112A]/60 whitespace-nowrap">
                    {current.accessoriesOn ? 'Mic & light on' : 'Mic & light'}
                  </span>
                </div>
                <span
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
                    current.accessoriesOn ? 'bg-[#136EB4]' : 'bg-[#CBD5E1]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                      current.accessoriesOn ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ConfiguratorPromoBannerProps {
  href?: string;
  initialFocus?: 'finish' | 'logo';
  sectionClassName?: string;
}

export const ConfiguratorPromoBanner: React.FC<ConfiguratorPromoBannerProps> = ({
  href = '/configure/',
  initialFocus = 'finish',
  sectionClassName = 'pp-inset pb-[clamp(44px,5vw,84px)]',
}) => {
  return (
    <section className={sectionClassName}>
      <ConfiguratorPromoCard href={href} initialFocus={initialFocus} />
    </section>
  );
};
