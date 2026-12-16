import React, { useEffect, useRef, useState } from 'react';

interface RouteArc {
  id: string;
  label: string;
  d: string;
  endX: number;
  endY: number;
  delay: number;
  duration: number;
  showMarker?: boolean;
}

const ORIGIN_X = 433;
const ORIGIN_Y = 340;

const GLOBAL_ROUTES: RouteArc[] = [
  {
    id: 'western-canada',
    label: 'Western Canada',
    d: `M ${ORIGIN_X} ${ORIGIN_Y} Q 315 268 196 314`,
    endX: 196,
    endY: 314,
    delay: 0.55,
    duration: 0.65,
    showMarker: false,
  },
  {
    id: 'us-west',
    label: 'US West Coast',
    d: `M ${ORIGIN_X} ${ORIGIN_Y} Q 295 312 192 373`,
    endX: 192,
    endY: 373,
    delay: 0.64,
    duration: 0.72,
    showMarker: true,
  },
  {
    id: 'us-south',
    label: 'US South & Mexico',
    d: `M ${ORIGIN_X} ${ORIGIN_Y} Q 332 346 288 425`,
    endX: 288,
    endY: 425,
    delay: 0.74,
    duration: 0.68,
    showMarker: true,
  },
  {
    id: 'uk-europe',
    label: 'United Kingdom & Europe',
    d: `M ${ORIGIN_X} ${ORIGIN_Y} Q 642 204 834 282`,
    endX: 834,
    endY: 282,
    delay: 0.84,
    duration: 0.88,
    showMarker: true,
  },
  {
    id: 'south-america',
    label: 'South America',
    d: `M ${ORIGIN_X} ${ORIGIN_Y} Q 382 496 511 665`,
    endX: 511,
    endY: 665,
    delay: 0.92,
    duration: 0.92,
    showMarker: true,
  },
  {
    id: 'africa',
    label: 'Africa',
    d: `M ${ORIGIN_X} ${ORIGIN_Y} Q 735 346 902 621`,
    endX: 902,
    endY: 621,
    delay: 1.02,
    duration: 1.04,
    showMarker: true,
  },
  {
    id: 'south-asia',
    label: 'Middle East & South Asia',
    d: `M ${ORIGIN_X} ${ORIGIN_Y} Q 830 278 1171 435`,
    endX: 1171,
    endY: 435,
    delay: 1.12,
    duration: 1.12,
    showMarker: true,
  },
  {
    id: 'east-asia',
    label: 'East Asia',
    d: `M ${ORIGIN_X} ${ORIGIN_Y} Q 965 245 1384 392`,
    endX: 1384,
    endY: 392,
    delay: 1.22,
    duration: 1.2,
    showMarker: true,
  },
  {
    id: 'australia',
    label: 'Australia',
    d: `M ${ORIGIN_X} ${ORIGIN_Y} C 795 412, 1145 538, 1461 753`,
    endX: 1461,
    endY: 753,
    delay: 1.32,
    duration: 1.28,
    showMarker: true,
  },
];

export const WorldStageMap: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setInView(true);
      return;
    }

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.28, rootMargin: '0px 0px -60px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[1752/897] select-none"
      role="img"
      aria-label="Global reach map showing Podium Pros lecterns manufactured in Barrie, Ontario, Canada and shipped across North America, Europe, South America, Africa, Asia, and Australia"
    >
      {/* Layer 1: Base world map (all continents including Canada start in muted slate-blue) */}
      <img
        src="/images/about/world-stage-map-base.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
      />

      {/* Layer 2: Canada landmass smoothly illuminates vibrant Podium Pros blue radiating from Barrie, ON */}
      <img
        src="/images/about/world-stage-map-canada.png"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        style={{
          clipPath: inView ? 'circle(58% at 24.7% 38.2%)' : 'circle(0% at 24.7% 38.2%)',
          opacity: inView ? 1 : 0,
          transition:
            'clip-path 1050ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms ease-out',
        }}
      />

      {/* Layer 3: Animated SVG routes, destination markers, and Barrie, Ontario HQ pin */}
      <svg
        viewBox="0 0 1752 897"
        className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pp-route-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2490E3" />
            <stop offset="55%" stopColor="#136EB4" />
            <stop offset="100%" stopColor="#0056B3" />
          </linearGradient>
          <filter id="pp-pin-shadow" x="-35%" y="-25%" width="170%" height="170%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#10112A" floodOpacity="0.24" />
          </filter>
        </defs>

        {/* Global shipping arcs drawing smoothly outward from Barrie, Ontario */}
        {GLOBAL_ROUTES.map((route) => {
          const arcStyle: React.CSSProperties = {
            strokeDasharray: 100,
            strokeDashoffset: inView ? 0 : 100,
            opacity: inView ? 1 : 0,
            transition: `stroke-dashoffset ${route.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${route.delay}s, opacity 0.2s ease ${route.delay}s`,
          };
          return (
            <g key={route.id}>
              {/* Subtle soft white halo so routes stay razor-sharp over both slate land and blue Canada */}
              <path
                d={route.d}
                pathLength={100}
                fill="none"
                stroke="#F8F9FA"
                strokeWidth={5.5}
                strokeLinecap="round"
                strokeOpacity={0.72}
                style={arcStyle}
              />
              {/* Primary brand-blue route arc */}
              <path
                d={route.d}
                pathLength={100}
                fill="none"
                stroke="url(#pp-route-grad)"
                strokeWidth={2.8}
                strokeLinecap="round"
                style={arcStyle}
              />
            </g>
          );
        })}

        {/* Destination location markers popping in right as each arc arrives */}
        {GLOBAL_ROUTES.filter((r) => r.showMarker).map((route) => {
          const arriveDelay = +(route.delay + route.duration - 0.1).toFixed(2);
          return (
            <g key={`${route.id}-marker`} transform={`translate(${route.endX}, ${route.endY})`}>
              {inView && (
                <circle
                  cx={0}
                  cy={0}
                  r={11}
                  fill="none"
                  stroke="#2490E3"
                  strokeWidth={2.5}
                  className="pp-map-ripple"
                  style={{ animationDelay: `${arriveDelay}s` }}
                />
              )}
              <g
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                  transform: inView ? 'scale(1)' : 'scale(0)',
                  opacity: inView ? 1 : 0,
                  transition: `transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1) ${arriveDelay}s, opacity 220ms ease ${arriveDelay}s`,
                }}
              >
                <circle cx={0} cy={0} r={11.5} fill="#F8F9FA" />
                <circle cx={0} cy={0} r={7.2} fill="#0056B3" />
              </g>
            </g>
          );
        })}

        {/* Barrie, Ontario HQ Pin + gentle ambient pulse */}
        <g transform={`translate(${ORIGIN_X}, ${ORIGIN_Y})`}>
          {inView && (
            <circle
              cx={0}
              cy={0}
              r={14}
              fill="none"
              stroke="#F8F9FA"
              strokeWidth={3}
              className="pp-map-hq-pulse"
              style={{ animationDelay: '0.55s' }}
            />
          )}
          <g
            filter="url(#pp-pin-shadow)"
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center bottom',
              transform: inView ? 'translateY(0) scale(1)' : 'translateY(-14px) scale(0.4)',
              opacity: inView ? 1 : 0,
              transition:
                'transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1) 0.38s, opacity 320ms ease 0.38s',
            }}
          >
            {/* Teardrop pin anchored at tip (0, 0) matching Kasia's exact Barrie HQ marker */}
            <path
              d="M 0 0 C -5 -9 -18 -20 -18 -31 C -18 -41 -10 -49 0 -49 C 10 -49 18 -41 18 -31 C 18 -20 5 -9 0 0 Z"
              fill="#F8F9FA"
            />
            <circle cx={0} cy={-31} r={7.2} fill="#0056B3" />
          </g>
        </g>
      </svg>
    </div>
  );
};
