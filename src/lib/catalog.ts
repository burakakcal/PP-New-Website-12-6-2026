import enrichedData from '../data/enriched-catalog.json';
import collectionsData from '../data/collections.json';
import globalData from '../data/global.json';
import homeData from '../data/home.json';
import industriesLandingData from '../data/industries-landing.json';
import industriesData from '../data/industries.json';
import navigationData from '../data/navigation.json';
import searchAndFinderData from '../data/search-and-finder.json';
import collegeBeauboisPodium from '../assets/images/college_beaubois_podium_1796794844462.jpg';
import augustaUniversityPodium from '../assets/images/augusta_university_podium_1796795011786.jpg';
import fourSeasonsPodium from '../assets/images/four_seasons_podium_1796795250746.jpg';
import ritzCarltonPodium from '../assets/images/ritz_carlton_podium_1796795256278.jpg';
import hartHousePodium from '../assets/images/hart_house_podium_1796795253088.jpg';
import type { AccessoryItem, Currency, FinderEvaluation, Product } from '../types';

export const PRODUCTS: Product[] = enrichedData.products as Product[];
export const ACCESSORIES: AccessoryItem[] = enrichedData.accessories as AccessoryItem[];
export const SEARCH_SUGGESTIONS: string[] = enrichedData.searchSuggestions as string[];
export const FINDER_INDEX: Record<
  string,
  { relaxed: boolean; results: Array<{ sku: string; reasons: string[] }> }
> = enrichedData.finderIndex as Record<
  string,
  { relaxed: boolean; results: Array<{ sku: string; reasons: string[] }> }
>;

export const COLLECTIONS = collectionsData;
export const GLOBAL_CONTENT = globalData;
export const HOME_CONTENT = {
  ...homeData,
  trusted: {
    ...homeData.trusted,
    items: homeData.trusted.items.map((item) => {
      if (item.name === 'Collège Beaubois') {
        return { ...item, photo: collegeBeauboisPodium };
      }
      if (item.name === 'Augusta University') {
        return { ...item, photo: augustaUniversityPodium };
      }
      if (item.name === 'Four Seasons Hotels and Resorts') {
        return { ...item, photo: fourSeasonsPodium };
      }
      if (item.name === 'The Ritz-Carlton, Toronto') {
        return { ...item, photo: ritzCarltonPodium };
      }
      if (item.name === 'Hart House, University of Toronto') {
        return { ...item, photo: hartHousePodium };
      }
      return item;
    }),
  },
};
export const INDUSTRIES_LANDING = industriesLandingData;
export const INDUSTRIES = industriesData.industries;
export const NAVIGATION = navigationData;
export const SEARCH_AND_FINDER = searchAndFinderData;

export const WOOD_FINISHES = [
  { name: 'Black', code: 'W240', img: '/images/collections/wood/finish-black.webp' },
  { name: 'Brown Cherry', code: 'W263', img: '/images/collections/wood/finish-brown-cherry.webp' },
  { name: 'Brown Mahogany', code: 'W260', img: '/images/collections/wood/finish-brown-mahogany.webp' },
  { name: 'Clear Maple', code: '', img: '/images/collections/wood/finish-clear-maple.webp' },
  { name: 'Golden (Oak Only)', code: 'W201', img: '/images/collections/wood/finish-golden-oak-only.webp' },
  { name: 'Gunstock Walnut', code: 'W247', img: '/images/collections/wood/finish-gunstock-walnut.webp' },
  { name: 'Pecan', code: 'W239', img: '/images/collections/wood/finish-pecan.webp' },
  { name: 'Regency Mahogany', code: 'W268', img: '/images/collections/wood/finish-regency-mahogany.webp' },
  { name: 'Rosewood', code: 'W200', img: '/images/collections/wood/finish-rosewood.webp' },
] as const;

const USD_RATE = 0.74;

export function convertPrice(priceCad: number, currency: Currency): number {
  if (currency === 'USD') {
    return Math.round(priceCad * USD_RATE * 100) / 100;
  }
  return priceCad;
}

export function formatMoney(amount: number, currency: Currency): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

export function formatProductPrice(
  priceCad: number | null,
  currency: Currency,
  isStartingAt = true
): string {
  if (priceCad == null) return 'Contact for Pricing';
  const converted = convertPrice(priceCad, currency);
  const formatted = `$${converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
  return isStartingAt ? `Starting at ${formatted} ${currency}` : `${formatted} ${currency}`;
}

export function getProductsByCollection(key: string): Product[] {
  switch (key) {
    case 'aluminum':
      return PRODUCTS.filter((p) => p.material === 'aluminum');
    case 'wood':
      return PRODUCTS.filter((p) => p.material === 'wood');
    case 'acrylic':
      return PRODUCTS.filter((p) => p.material === 'acrylic');
    case 'digital':
      return PRODUCTS.filter((p) => p.digital);
    case 'accessible':
      return PRODUCTS.filter((p) => p.accessible);
    case 'best-sellers':
      return PRODUCTS.filter((p) =>
        [
          '1AL-VH1-S-BLK',
          '1AL-CS2-D-M',
          '1AC-COL',
          '1AL-H2W-M',
          '1AL-CS2-DD',
          '1AL-ACC-M',
          '1AL-VH1-D',
          '1WD-PRES',
          '1AL-OCTO',
        ].includes(p.sku)
      ).concat(PRODUCTS.slice(0, 6)).filter((p, idx, arr) => arr.findIndex((x) => x.sku === p.sku) === idx).slice(0, 9);
    case 'new-arrivals':
      return PRODUCTS.filter((p) => p.digital || p.accessible || p.sku.includes('OCTO') || p.sku.includes('VH1')).slice(0, 9);
    case 'on-sale':
      return PRODUCTS.filter((p) => p.priceCad != null && p.priceCad < 2400).slice(0, 8);
    case 'cs-line':
      return PRODUCTS.filter((p) => p.name.toLowerCase().includes('cs1') || p.name.toLowerCase().includes('cs2'));
    case 'h2-line':
      return PRODUCTS.filter((p) => p.name.toLowerCase().includes('h2'));
    case 'vh-line':
      return PRODUCTS.filter((p) => p.name.toLowerCase().includes('vh'));
    case 'height-adjustable':
      return PRODUCTS.filter((p) => p.accessible);
    default:
      return PRODUCTS;
  }
}

export function findProductBySlug(slug: string): Product | undefined {
  const clean = slug.replace(/^\/+|\/+$/g, '').toLowerCase();
  return PRODUCTS.find(
    (p) =>
      p.slug.toLowerCase() === clean ||
      p.href.replace(/^\/+|\/+$/g, '').toLowerCase() === clean ||
      p.sku.toLowerCase() === clean
  );
}

export function findProductByName(name: string): Product | undefined {
  const norm = name.trim().toLowerCase();
  return (
    PRODUCTS.find((p) => p.name.toLowerCase() === norm) ||
    PRODUCTS.find((p) => p.name.toLowerCase().includes(norm) || norm.includes(p.name.toLowerCase()))
  );
}

export function findAccessoryBySlug(slug: string): AccessoryItem | undefined {
  const clean = slug.replace(/^\/+|\/+$/g, '').toLowerCase();
  return ACCESSORIES.find(
    (a) =>
      a.slug.toLowerCase() === clean ||
      a.href.replace(/^\/+|\/+$/g, '').toLowerCase() === clean
  );
}

export interface SearchHit {
  type: 'product' | 'accessory';
  id: number;
  name: string;
  tag: string;
  href: string;
  priceCad: number | null;
  image: { url: string; altText?: string } | null;
  sku?: string;
  isStartingAt: boolean;
}

export function searchCatalog(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return PRODUCTS.slice(0, 12).map((p) => ({
      type: 'product',
      id: p.id,
      name: p.name,
      tag: p.tag,
      href: p.href,
      priceCad: p.priceCad,
      image: p.image,
      sku: p.sku,
      isStartingAt: true,
    }));
  }

  const terms = q.split(/\s+/).filter(Boolean);
  const scored: Array<{ score: number; hit: SearchHit }> = [];

  for (const p of PRODUCTS) {
    const hay = `${p.name} ${p.tag} ${p.sku} ${p.material} ${p.summary} ${p.highlights.join(' ')} ${
      p.digital ? 'digital screen monitor display' : ''
    } ${p.accessible ? 'accessible wheelchair height adjustable motorized' : ''}`.toLowerCase();
    let score = 0;
    if (p.name.toLowerCase().includes(q)) score += 12;
    if (p.sku.toLowerCase().includes(q)) score += 10;
    if (p.tag.toLowerCase().includes(q)) score += 6;
    for (const t of terms) {
      if (p.name.toLowerCase().includes(t)) score += 5;
      else if (hay.includes(t)) score += 2;
    }
    if (score > 0) {
      scored.push({
        score,
        hit: {
          type: 'product',
          id: p.id,
          name: p.name,
          tag: p.tag,
          href: p.href,
          priceCad: p.priceCad,
          image: p.image,
          sku: p.sku,
          isStartingAt: true,
        },
      });
    }
  }

  for (const a of ACCESSORIES) {
    const hay = `${a.name} ${a.tag} ${a.category} accessories add-ons`.toLowerCase();
    let score = 0;
    if (a.name.toLowerCase().includes(q)) score += 10;
    if (a.category.toLowerCase().includes(q)) score += 6;
    for (const t of terms) {
      if (a.name.toLowerCase().includes(t)) score += 4;
      else if (hay.includes(t)) score += 2;
    }
    if (score > 0) {
      scored.push({
        score,
        hit: {
          type: 'accessory',
          id: a.id,
          name: a.name,
          tag: a.tag,
          href: `/accessory/${a.slug}/`,
          priceCad: a.priceCad,
          image: a.image,
          isStartingAt: false,
        },
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.hit);
}

export function getLiveSuggestions(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return SEARCH_SUGGESTIONS.slice(0, 6);
  const direct = SEARCH_SUGGESTIONS.filter((s) => s.toLowerCase().includes(q));
  const prodNames = PRODUCTS.filter((p) => p.name.toLowerCase().includes(q)).map((p) => p.name);
  const combined = Array.from(new Set([...direct, ...prodNames]));
  return combined.slice(0, 6);
}

export function evaluateFinder(
  industry: string,
  style: string,
  budget: string
): FinderEvaluation {
  const key = `${industry}|${style}|${budget}`;
  const entry = FINDER_INDEX[key];
  if (entry && entry.results.length > 0) {
    const hydrated = entry.results
      .map((r) => {
        const product = PRODUCTS.find((p) => p.sku === r.sku);
        return product ? { product, reasons: r.reasons } : null;
      })
      .filter((x): x is { product: Product; reasons: string[] } => x !== null);
    if (hydrated.length > 0) {
      return { relaxed: entry.relaxed, results: hydrated };
    }
  }
  return {
    relaxed: true,
    results: PRODUCTS.slice(0, 4).map((p) => ({
      product: p,
      reasons: ['Popular versatile lectern across presentation spaces'],
    })),
  };
}
