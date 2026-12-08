import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Link } from './Link';
import {
  getGalleryImagePosition,
  getGalleryProductInfo,
} from '../data/galleryProductInfo';

interface GalleryInfoPhotoProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  markerPosition?: 'bottom-left' | 'top-left';
  children?: React.ReactNode;
}

const InfoGlyph: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 16 16"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <circle cx="8" cy="3.6" r="1.5" />
    <rect x="6.6" y="6.6" width="2.8" height="6.2" rx="1.2" />
  </svg>
);

export const GalleryInfoPhoto: React.FC<GalleryInfoPhotoProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  markerPosition = 'bottom-left',
  children,
}) => {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const info = getGalleryProductInfo(src);
  const focalPos = getGalleryImagePosition(src);

  const handleMarkerMouseEnter = () => {
    if (!dismissed) {
      setOpen(true);
    }
  };

  const handleContainerMouseLeave = () => {
    setOpen(false);
    setDismissed(false);
  };

  const handleMarkerClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDismissed(false);
    setOpen((prev) => !prev);
  };

  const handleClose = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(false);
    setDismissed(true);
  };

  const markerPosClass =
    markerPosition === 'top-left' ? 'top-3.5 left-3.5' : 'bottom-3.5 left-3.5';

  return (
    <div
      className={`group @container relative min-h-0 min-w-0 overflow-hidden bg-[#EEF2F6] ${className}`}
      onMouseLeave={handleContainerMouseLeave}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`absolute inset-0 w-full h-full object-cover ${focalPos} ${imgClassName}`}
      />

      {children}

      {/* Always-visible blue teardrop info marker (hover on desktop, tap on mobile) */}
      {!open && (
        <button
          type="button"
          onMouseEnter={handleMarkerMouseEnter}
          onClick={handleMarkerClick}
          onFocus={() => setOpen(true)}
          aria-label={`View product details: ${info.productName}`}
          aria-expanded={open}
          className={`absolute ${markerPosClass} z-10 w-9 h-9 flex items-center justify-center transition-transform duration-200 hover:scale-105 cursor-pointer drop-shadow-[0_2px_6px_rgba(16,17,42,0.28)]`}
        >
          <img
            src="/assets/aistudio/Group_11720_63825ab9.png"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-contain pointer-events-none select-none"
          />
        </button>
      )}

      {/* Compact, zero-scroll blue info box overlay */}
      {open && (
        <div
          role="dialog"
          aria-label={info.productName}
          className="absolute inset-2 @[320px]:inset-3 z-20 rounded-[12px] @[320px]:rounded-[14px] bg-[#2490E3] text-white p-3 @[320px]:p-4 @[440px]:p-5 flex flex-col justify-between shadow-xl overflow-hidden"
        >
          <div className="flex items-start justify-between gap-2 shrink-0">
            <span
              aria-hidden="true"
              className="w-6 h-6 @[320px]:w-7 @[320px]:h-7 @[440px]:w-8 @[440px]:h-8 rounded-t-full rounded-br-full rounded-bl-[3px] bg-white text-[#2490E3] flex items-center justify-center shadow-xs shrink-0"
            >
              <InfoGlyph className="w-3.5 h-3.5 @[320px]:w-4 @[320px]:h-4" />
            </span>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close product info"
              className="w-6 h-6 @[320px]:w-7 @[320px]:h-7 rounded-[4px] bg-[#136EB4]/65 hover:bg-[#136EB4] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5 @[320px]:w-4 @[320px]:h-4 stroke-[2.2]" />
            </button>
          </div>

          <div className="my-auto pt-1.5 @[320px]:pt-2">
            <Link
              href={info.href}
              className="inline text-[13px] @[260px]:text-[15px] @[360px]:text-[17px] @[480px]:text-[20px] font-semibold leading-[1.2] text-white underline-offset-4 hover:bg-white hover:text-[#136EB4] px-0.5 -mx-0.5 rounded-[3px] transition-colors"
            >
              {info.productName}
            </Link>
            <p className="mt-1 @[320px]:mt-1.5 text-[11px] @[260px]:text-[12px] @[360px]:text-[13px] @[480px]:text-[14px] leading-[1.32] text-white/95 font-medium">
              {info.description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
