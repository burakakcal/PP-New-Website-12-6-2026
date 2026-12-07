import React, { useState } from 'react';
import { Check, Scale } from 'lucide-react';
import { formatProductPrice } from '../lib/catalog';
import { useApp } from '../lib/store';
import type { AccessoryItem, Product } from '../types';
import { Link } from './Link';

export interface GridCardItem {
  id: number;
  sku?: string;
  name: string;
  tag: string;
  href: string;
  priceCad: number | null;
  image: { url: string; altText?: string } | null;
  isStartingAt?: boolean;
  rawProduct?: Product;
}

export function productToCard(p: Product): GridCardItem {
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    tag: p.tag,
    href: p.href,
    priceCad: p.priceCad,
    image: p.image,
    isStartingAt: true,
    rawProduct: p,
  };
}

export function accessoryToCard(a: AccessoryItem): GridCardItem {
  return {
    id: a.id,
    name: a.name,
    tag: a.tag,
    href: `/accessory/${a.slug}/`,
    priceCad: a.priceCad,
    image: a.image,
    isStartingAt: false,
  };
}

/* ================= ProductCard ================= */
export const ProductCard: React.FC<{ item: GridCardItem }> = ({ item }) => {
  const { currency, compareList, toggleCompare } = useApp();
  const [imgFailed, setImgFailed] = useState(false);

  const isCompared = item.rawProduct
    ? compareList.some((c) => c.sku === item.rawProduct!.sku)
    : false;

  return (
    <article className="group relative bg-[#FFFFFF] border border-[#D8E0EA]/60 pp-radius p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 hover:border-transparent hover:ring-2 hover:ring-[#2490E3]">
      {/* Top row: blue collection marker + optional compare toggle */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <span className="inline-block px-3 py-1 rounded-md bg-[#DCE8F3] text-[#136EB4] text-xs font-semibold">
          {item.tag}
        </span>

        {item.rawProduct && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleCompare(item.rawProduct!);
            }}
            aria-label={isCompared ? `Remove ${item.name} from compare` : `Compare ${item.name}`}
            aria-pressed={isCompared}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              isCompared
                ? 'bg-[#136EB4] text-[#F8F9FA]'
                : 'bg-[#EEF2F6] text-[#10112A]/75 hover:bg-[#DCE8F3] hover:text-[#136EB4] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100'
            }`}
          >
            {isCompared ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
            <span>{isCompared ? 'Compared' : 'Compare'}</span>
          </button>
        )}
      </div>

      <Link href={item.href} className="flex flex-col flex-1 justify-between">
        {/* Bottom-aligned product photo (~268px tall) on seamless white */}
        <div className="h-[230px] sm:h-[268px] flex items-end justify-center py-2">
          {item.image?.url && !imgFailed ? (
            <img
              src={item.image.url}
              alt={item.image.altText || item.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="max-h-full max-w-full w-auto object-contain transition-transform duration-300 group-hover:-translate-y-1"
            />
          ) : (
            <div className="w-full h-full rounded-xl bg-[#F8F9FA] border border-dashed border-[#D8E0EA] flex flex-col items-center justify-center p-4 text-center">
              <span className="text-sm font-semibold text-[#136EB4]">{item.name}</span>
              <span className="text-xs text-[#10112A]/55 mt-1">Photo coming soon</span>
            </div>
          )}
        </div>

        {/* Centered name (blue) + Starting at price — no top divider line */}
        <div className="mt-4 pt-1 text-center">
          <h3 className="text-[clamp(16px,1.12vw,20px)] font-semibold text-[#136EB4] group-hover:text-[#2490E3] leading-snug transition-colors">
            {item.name}
          </h3>
          <p className="mt-1.5 text-[14px] sm:text-[15px] font-medium text-[#10112A]/85 tabular-nums">
            {formatProductPrice(item.priceCad, currency, item.isStartingAt ?? true)}
          </p>
        </div>
      </Link>
    </article>
  );
};

/* ================= ConfiguratorTile (Spans 2 columns after 4th card) ================= */
export const ConfiguratorTile: React.FC<{
  image: string;
  href?: string;
  className?: string;
}> = ({ image, href = '/configure/', className = '' }) => {
  return (
    <Link
      href={href}
      className={`group relative pp-radius overflow-hidden bg-[#10112A] text-[#F8F9FA] min-h-[340px] flex flex-col justify-end p-[clamp(24px,2.8vw,48px)] ${className}`}
    >
      <img
        src={image}
        alt="Create a podium as distinctive as your brand"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,17,42,0.82) 0%, rgba(16,17,42,0.52) 56%, rgba(16,17,42,0.12) 100%)',
        }}
      />
      <div className="relative z-10 max-w-lg">
        <h3 className="text-pp-35 font-semibold leading-[1.2] pp-balance">
          Create a podium as distinctive as your brand.
        </h3>
        <p className="mt-2 text-[clamp(17px,1.25vw,23px)] text-[#F8F9FA]/90">
          Try our configurator
        </p>
        <span className="mt-5 pp-btn-light inline-flex">Build Your Podium</span>
      </div>
    </Link>
  );
};

/* ================= ProductGrid (3-col, ConfiguratorTile after 4th card, Show All after 10) ================= */
export const ProductGrid: React.FC<{
  items: GridCardItem[];
  configuratorImage?: string;
  configuratorHref?: string;
  showConfiguratorTile?: boolean;
  initialLimit?: number;
}> = ({
  items,
  configuratorImage = '/images/collections/aluminum/configurator-tile.webp',
  configuratorHref = '/configure/',
  showConfiguratorTile = true,
  initialLimit = 10,
}) => {
  const [showAll, setShowAll] = useState(false);

  const visibleItems = showAll ? items : items.slice(0, initialLimit);
  const remaining = items.length - visibleItems.length;

  // Insert ConfiguratorTile strictly after the 4th card (index 3) — or at the end if fewer than 4
  const beforeTile = showConfiguratorTile ? visibleItems.slice(0, 4) : visibleItems;
  const afterTile = showConfiguratorTile ? visibleItems.slice(4) : [];

  return (
    <div>
      <div className="grid grid-cols-1 min-[701px]:grid-cols-2 min-[1101px]:grid-cols-3 gap-[22px]">
        {beforeTile.map((item) => (
          <ProductCard key={`${item.id}-${item.name}`} item={item} />
        ))}

        {showConfiguratorTile && (
          <ConfiguratorTile
            image={configuratorImage}
            href={configuratorHref}
            className="min-[701px]:col-span-2"
          />
        )}

        {afterTile.map((item) => (
          <ProductCard key={`${item.id}-${item.name}`} item={item} />
        ))}
      </div>

      {remaining > 0 && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="pp-btn-outline cursor-pointer"
          >
            Show All {items.length}
          </button>
        </div>
      )}
    </div>
  );
};
