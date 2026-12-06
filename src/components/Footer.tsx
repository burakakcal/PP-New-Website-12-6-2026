import React from 'react';
import { GLOBAL_CONTENT } from '../lib/catalog';
import { Link } from './Link';

interface FooterProps {
  bottomBarRef: React.RefObject<HTMLDivElement | null>;
}

const hrefMap = new Map<string, string>(
  GLOBAL_CONTENT.footer.linkHrefs
    .filter((item): item is { label: string; href: string } => Boolean(item.label && item.href))
    .map((item) => [item.label, item.href])
);

const SOCIAL_LINKS: Array<{ name: string; href: string; svg: React.ReactNode }> = [
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/podium-pros-inc-/',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.22 8.22C14.39 8.22 13.45 9.22 12.97 9.96V8.5H9.6C9.64 9.48 9.6 19.5 9.6 19.5H12.97V13.36C12.97 13.02 13 12.69 13.1 12.45C13.37 11.78 13.98 11.09 15 11.09C16.34 11.09 17.06 12.11 17.06 13.61V19.5H20.44V13.02Z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/podiumpros/',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/podiumpros/',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M13.5 21v-8.2h2.75l.41-3.2H13.5V7.55c0-.93.26-1.56 1.59-1.56h1.7V3.13c-.3-.04-1.31-.13-2.49-.13-2.46 0-4.15 1.5-4.15 4.26V9.6H7.4v3.2h2.75V21h3.35z" />
      </svg>
    ),
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@podiumpros',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.54 12 3.54 12 3.54s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
      </svg>
    ),
  },
];

export const Footer: React.FC<FooterProps> = ({ bottomBarRef }) => {
  const { footer, brand } = GLOBAL_CONTENT;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#10112A] text-[#F8F9FA] pt-[clamp(48px,5.2vw,96px)] pb-[clamp(24px,2.5vw,44px)]">
      <div className="pp-inset">
        {/* Top grid: 4 Link columns + Contact column */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-[repeat(4,minmax(0,1fr))_1.35fr] gap-y-10 gap-x-8">
          {footer.columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-pp-35 font-medium text-[#F8F9FA] mb-[clamp(10px,1vw,18px)]">
                {col.title}
              </h2>
              <ul className="space-y-2.5">
                {col.links.map((label) => (
                  <li key={label} className="leading-[1.33]">
                    <Link
                      href={hrefMap.get(label) || '/products/'}
                      className="text-pp-20 font-semibold text-[#F8F9FA]/88 hover:text-[#2490E3] transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Right Contact Column */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1 space-y-5 lg:text-right">
            <div>
              <p className="text-pp-20 font-semibold text-[#F8F9FA]/88">
                {footer.phone.label}
              </p>
              <a
                href={footer.phone.href}
                className="text-pp-30 font-bold text-[#F8F9FA] hover:text-[#2490E3] transition-colors inline-block mt-1 tabular-nums"
              >
                {footer.phone.number}
              </a>
            </div>

            <div className="text-pp-20 font-semibold text-[#F8F9FA]/88 leading-[1.6]">
              {footer.address.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>

            <div className="text-pp-20 font-semibold text-[#F8F9FA]/88 leading-[1.6]">
              <p className="text-[#F8F9FA]">{footer.hours.label}</p>
              <p>{footer.hours.text}</p>
            </div>
          </div>
        </div>

        {/* Giant podiumpros wordmark */}
        <div className="mt-[clamp(44px,5vw,88px)] mb-[clamp(28px,3vw,48px)]">
          <img
            src={brand.footerWordmark}
            alt="Podium Pros"
            className="w-full h-auto object-contain select-none opacity-95"
            loading="lazy"
          />
        </div>

        {/* Bottom bar — tracked so Chat bubble lifts cleanly above it */}
        <div
          ref={bottomBarRef}
          className="pt-6 border-t border-[#F8F9FA]/15 flex flex-col md:flex-row items-center justify-between gap-6"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-2 text-sm text-[#F8F9FA]/75">
            <span>{footer.legal.replace('{year}', String(year))}</span>
            <Link href={footer.privacy.href} className="hover:text-[#2490E3] transition-colors">
              {footer.privacy.label}
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <a
              href="https://www.google.com/search?q=Podium+Pros+Inc+Barrie+reviews"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Read Podium Pros Google Reviews"
              className="block hover:opacity-90 transition-opacity"
            >
              <img
                src={brand.googleReviewsBadge}
                alt="5.0 Stars on Google Reviews"
                className="h-10 w-auto object-contain"
                loading="lazy"
              />
            </a>

            <div className="flex items-center gap-3">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="w-10 h-10 rounded-full bg-[#F8F9FA] text-[#10112A] flex items-center justify-center hover:bg-[#2490E3] hover:text-[#F8F9FA] transition-colors"
                >
                  {s.svg}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
