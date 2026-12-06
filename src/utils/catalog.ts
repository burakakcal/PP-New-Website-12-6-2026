import catalogSnapshot from '../data/_catalog-snapshot.json';

export type CurrencyCode = 'CAD' | 'USD';

export interface CatalogItem {
  id: string;
  slug: string;
  name: string;
  tag: string;
  href: string;
  price?: string;
  basePriceCad: number;
  image?: {
    url: string;
    altText: string;
  };
  sku?: string;
  material?: string;
  digital?: boolean;
  accessible?: boolean;
  category?: string;
  kind: 'podium' | 'accessory';
  summary: string;
  dimensions: string;
  weightLbs: number;
  leadTime: string;
  shippingClass: 'LTL Freight' | 'FedEx Parcel';
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isOnSale?: boolean;
  saleDiscountPct?: number;
}

export function assetUrl(p?: string | null): string {
  if (!p) return '';
  if (p.startsWith('http://') || p.startsWith('https://') || p.startsWith('data:')) return p;
  return p.startsWith('/') ? p : `/${p}`;
}

export function parsePriceNumber(priceStr?: string): number {
  if (!priceStr) return 0;
  const m = priceStr.match(/[\d,]+(?:\.\d+)?/);
  if (!m) return 0;
  return parseFloat(m[0].replace(/,/g, '')) || 0;
}

const USD_RATE = 0.74;

export function convertPrice(cadAmount: number, currency: CurrencyCode): number {
  if (currency === 'CAD') return cadAmount;
  return Math.round(cadAmount * USD_RATE * 100) / 100;
}

export function formatMoney(cadAmount: number, currency: CurrencyCode, compact = false): string {
  const val = convertPrice(cadAmount, currency);
  const formatted = val.toLocaleString(currency === 'CAD' ? 'en-CA' : 'en-US', {
    minimumFractionDigits: compact ? 0 : 2,
    maximumFractionDigits: compact ? 0 : 2,
  });
  return `$${formatted} ${currency}`;
}

export function formatStartingPrice(item: CatalogItem, currency: CurrencyCode): string {
  if (!item.basePriceCad || item.basePriceCad <= 0) {
    return 'Request Quote';
  }
  const formatted = formatMoney(item.basePriceCad, currency);
  return item.kind === 'podium' ? `Starting at ${formatted}` : formatted;
}

function slugFromHref(href: string, fallbackName: string): string {
  const clean = href.replace(/^\/+|\/+$/g, '').split('/').pop();
  if (clean) return clean;
  return fallbackName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const BEST_SELLER_NAMES = new Set([
  'VH1 Standard Lectern',
  'H2 Deluxe Lectern',
  'CS2 Deluxe Lectern',
  'CS2 Digital Display Lectern',
  'Column Acrylic Lectern With AV Connections',
  'Aluminum Motorized Accessible Lectern',
  'H2W Media Lectern',
  'Classic Wood Lectern',
]);

const NEW_ARRIVAL_NAMES = new Set([
  'CS2 Deluxe Digital',
  'CS2 Digital Display Lectern',
  'Aluminum Motorized Accessible Lectern',
  'VH1 Woodgrain (Thermo) Lectern',
  'Column Flare Acrylic Lectern',
  'H2W Media Lectern',
]);

const ON_SALE_NAMES = new Set([
  'CS1 Lectern',
  'VH1 Standard Lectern',
  'Classic Acrylic Lectern',
  'Executive Wood Lectern',
]);

function buildSummary(item: { name: string; material?: string; digital?: boolean; accessible?: boolean; category?: string }, kind: 'podium' | 'accessory'): string {
  if (kind === 'accessory') {
    return `Engineered for seamless compatibility with Podium Pros lecterns. Professional-grade ${item.category?.toLowerCase() || 'accessory'} built for event venues, AV teams, and permanent installations.`;
  }
  const parts: string[] = [];
  if (item.accessible) parts.push('Motorized height-adjustable presentation platform accommodating seated and standing speakers');
  else if (item.digital) parts.push('Integrated commercial digital display lectern built for dynamic event branding and sponsor graphics');
  else if (item.material === 'aluminum') parts.push('Lightweight architectural aluminum lectern designed for effortless transport and lasting durability');
  else if (item.material === 'wood') parts.push('Hand-crafted hardwood veneer lectern combining timeless architectural presence with discreet AV routing');
  else if (item.material === 'acrylic') parts.push('Crystal-clear architectural acrylic lectern that keeps sightlines open while elevating every speaker');
  else parts.push('Canadian-manufactured commercial lectern built to exacting event and architectural standards');

  return `${parts[0]}. Designed and manufactured in Barrie, Ontario with optional custom signage, microphones, reading lights, and road cases.`;
}

export const PODIUM_CATALOG: CatalogItem[] = (catalogSnapshot.catalog as Array<any>).map((p, idx) => {
  const basePriceCad = parsePriceNumber(p.price) || 2150;
  const slug = slugFromHref(p.href || '', p.name);
  const isAccessible = !!p.accessible || /accessible|height/i.test(p.name);
  const isDigital = !!p.digital || /digital/i.test(p.name);
  return {
    id: `podium-${idx}-${slug}`,
    slug,
    name: p.name,
    tag: p.tag || `${(p.material || 'Aluminum').charAt(0).toUpperCase() + (p.material || 'Aluminum').slice(1)} Collection`,
    href: `/products/${slug}/`,
    price: p.price,
    basePriceCad,
    image: p.image ? { url: assetUrl(p.image.url), altText: p.image.altText || p.name } : undefined,
    sku: p.sku || `PP-${1000 + idx}`,
    material: p.material || 'aluminum',
    digital: isDigital,
    accessible: isAccessible,
    kind: 'podium',
    summary: buildSummary({ ...p, digital: isDigital, accessible: isAccessible }, 'podium'),
    dimensions: isAccessible ? '40″ W × 24″ D × 27″–40″ H' : p.material === 'wood' ? '26″ W × 21″ D × 45″ H' : '25″ W × 20″ D × 44.5″ H',
    weightLbs: p.material === 'wood' ? 98 : isAccessible ? 115 : p.material === 'acrylic' ? 58 : 48,
    leadTime: isDigital || isAccessible ? '2–3 weeks' : '5–10 business days',
    shippingClass: 'LTL Freight',
    isBestSeller: BEST_SELLER_NAMES.has(p.name) || idx < 6,
    isNewArrival: NEW_ARRIVAL_NAMES.has(p.name) || isDigital || isAccessible,
    isOnSale: ON_SALE_NAMES.has(p.name) || idx % 9 === 0,
    saleDiscountPct: ON_SALE_NAMES.has(p.name) || idx % 9 === 0 ? 10 : undefined,
  };
});

export const ACCESSORY_CATALOG: CatalogItem[] = (catalogSnapshot.accessoryCards as Array<any>).map((a, idx) => {
  const basePriceCad = parsePriceNumber(a.price) || 195;
  const slug = slugFromHref(a.href || '', a.name);
  const isRoadCase = a.category === 'Road Cases' || /road case/i.test(a.name);
  return {
    id: `acc-${idx}-${slug}`,
    slug,
    name: a.name,
    tag: a.tag || a.category || 'Accessories',
    href: `/products/${slug}/`,
    price: a.price,
    basePriceCad,
    image: a.image ? { url: assetUrl(a.image.url), altText: a.image.altText || a.name } : undefined,
    sku: `ACC-${2000 + idx}`,
    category: a.category || 'Accessories',
    kind: 'accessory',
    summary: buildSummary(a, 'accessory'),
    dimensions: isRoadCase ? '48″ × 28″ × 24″ ATA Case' : 'Universal Podium Pros Fit',
    weightLbs: isRoadCase ? 62 : 4,
    leadTime: '3–5 business days',
    shippingClass: isRoadCase ? 'LTL Freight' : 'FedEx Parcel',
  };
});

export const ALL_CATALOG_ITEMS: CatalogItem[] = [...PODIUM_CATALOG, ...ACCESSORY_CATALOG];

export const SEARCH_SUGGESTIONS: string[] = (catalogSnapshot.searchSuggestions as string[]) || [
  'Aluminum Lectern',
  'Aluminum Motorized Accessible Lectern',
  'Acrylic Lectern',
  'Wood Lectern',
  'Digital Podium',
  'Road Cases',
  'Microphones',
  'Reading Lights',
];

export function findCatalogItemBySlug(slug: string): CatalogItem | undefined {
  const clean = slug.replace(/^\/+|\/+$/g, '').toLowerCase();
  return ALL_CATALOG_ITEMS.find(
    (item) => item.slug.toLowerCase() === clean || item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === clean
  );
}

export function findCatalogItemsByNames(names: string[]): CatalogItem[] {
  const picked: CatalogItem[] = [];
  const used = new Set<string>();
  for (const name of names) {
    const q = name.toLowerCase();
    const match =
      PODIUM_CATALOG.find((p) => !used.has(p.id) && p.name.toLowerCase() === q) ||
      PODIUM_CATALOG.find((p) => !used.has(p.id) && p.name.toLowerCase().includes(q.split(' ')[0])) ||
      PODIUM_CATALOG.find((p) => !used.has(p.id));
    if (match) {
      used.add(match.id);
      picked.push(match);
    }
  }
  return picked;
}

export function filterCollectionProducts(collectionKey: string): CatalogItem[] {
  switch (collectionKey) {
    case 'aluminum':
      return PODIUM_CATALOG.filter((p) => p.material === 'aluminum');
    case 'wood':
      return PODIUM_CATALOG.filter((p) => p.material === 'wood');
    case 'acrylic':
      return PODIUM_CATALOG.filter((p) => p.material === 'acrylic');
    case 'digital':
      return PODIUM_CATALOG.filter((p) => p.digital);
    case 'accessible':
      return PODIUM_CATALOG.filter((p) => p.accessible);
    case 'accessories':
      return ACCESSORY_CATALOG;
    case 'best-sellers':
      return PODIUM_CATALOG.filter((p) => p.isBestSeller);
    case 'new-arrivals':
      return PODIUM_CATALOG.filter((p) => p.isNewArrival);
    case 'on-sale':
      return PODIUM_CATALOG.filter((p) => p.isOnSale);
    default:
      return PODIUM_CATALOG;
  }
}

export function filterAluminumLine(lineSlug: string): CatalogItem[] {
  const aluminum = PODIUM_CATALOG.filter((p) => p.material === 'aluminum');
  switch (lineSlug) {
    case 'cs-line':
      return aluminum.filter((p) => /\bcs\d/i.test(p.name));
    case 'h2-line':
      return aluminum.filter((p) => /\bh2/i.test(p.name));
    case 'vh-line':
      return aluminum.filter((p) => /\bvh/i.test(p.name));
    case 'height-adjustable':
      return PODIUM_CATALOG.filter((p) => p.accessible || /height|accessible/i.test(p.name));
    case 'media-ready':
      return aluminum.filter((p) => /media|deluxe|digital/i.test(p.name));
    case 'water-table':
      return aluminum.filter((p) => /water|table|deluxe/i.test(p.name));
    default:
      return aluminum;
  }
}

// Weighted search mirroring repo-bundle.min.js (stemming, synonyms, podium vs accessory boosting)
const SYNONYMS: Record<string, string[]> = {
  podium: ['lectern', 'stand', 'pulpit'],
  lectern: ['podium', 'stand', 'pulpit'],
  mic: ['microphone', 'audio', 'gooseneck', 'xlr'],
  microphone: ['mic', 'audio', 'gooseneck'],
  light: ['reading', 'lamp', 'led'],
  wheelchair: ['accessible', 'ada', 'height', 'motorized'],
  ada: ['accessible', 'wheelchair', 'motorized', 'height'],
  screen: ['digital', 'display', 'monitor', 'tv'],
  monitor: ['digital', 'display', 'screen'],
  case: ['road', 'flight', 'transport', 'cover'],
  cover: ['shroud', 'protective', 'case'],
  sign: ['signage', 'logo', 'branding', 'plaque'],
  plexiglass: ['acrylic', 'clear', 'glass'],
  clear: ['acrylic', 'glass'],
  lightweight: ['aluminum', 'portable'],
  timber: ['wood', 'walnut', 'oak', 'maple'],
};

function stem(w: string): string {
  if (w.length > 4 && w.endsWith('ies')) return `${w.slice(0, -3)}y`;
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

export function searchCatalog(query: string): CatalogItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return PODIUM_CATALOG;
  const tokens = q.split(/[^a-z0-9]+/).filter(Boolean);
  if (!tokens.length) return PODIUM_CATALOG;

  const accessoryIntent = tokens.some((t) =>
    ['mic', 'microphone', 'light', 'lamp', 'case', 'road', 'shroud', 'cover', 'sign', 'signage', 'accessory', 'accessories', 'addon', 'cable', 'grommet'].includes(
      stem(t)
    )
  );

  const scored: Array<{ item: CatalogItem; score: number }> = [];

  for (const item of ALL_CATALOG_ITEMS) {
    const haystack = `${item.name} ${item.tag} ${item.material || ''} ${item.category || ''} ${item.sku || ''} ${item.digital ? 'digital display screen' : ''} ${item.accessible ? 'accessible wheelchair height adjustable motorized' : ''}`.toLowerCase();
    const words = haystack.split(/[^a-z0-9]+/).filter(Boolean).map(stem);
    const nameWords = item.name.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map(stem);

    let score = 0;
    let allMatched = true;

    for (const rawTok of tokens) {
      const tok = stem(rawTok);
      const syns = (SYNONYMS[rawTok] || SYNONYMS[tok] || []).map(stem);
      if (nameWords.some((w) => w === tok || (tok.length >= 2 && w.startsWith(tok)))) {
        score += 3;
      } else if (words.some((w) => w === tok || (tok.length >= 3 && w.startsWith(tok)))) {
        score += 2;
      } else if (syns.some((syn) => words.includes(syn))) {
        score += 1.2;
      } else {
        allMatched = false;
      }
    }

    if (allMatched && score > 0) {
      const kindBonus = (item.kind === 'accessory') === accessoryIntent ? 0.5 : 0;
      scored.push({ item, score: score + kindBonus });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
  return scored.map((s) => s.item);
}

// Product Finder 3-step scoring engine (mirrors repo-bundle PP.rank)
export interface FinderAnswer {
  industry: string;
  style: string;
  budget: string;
  material?: string;
}

export interface FinderMatch {
  item: CatalogItem;
  reasons: string[];
  highlights: string[];
  score: number;
}

export function rankFinderMatches(answers: FinderAnswer): { relaxed: boolean; results: FinderMatch[] } {
  const { industry, style, budget, material } = answers;

  const evaluate = (strictBudget: boolean): FinderMatch[] => {
    const scored: FinderMatch[] = [];
    for (const p of PODIUM_CATALOG) {
      let score = 10;
      const reasons: string[] = [];
      const highlights: string[] = [];

      // Material preference (optional proposed enhancement)
      if (material && material !== 'Not sure') {
        const mLow = material.toLowerCase();
        if (mLow === 'digital' && p.digital) {
          score += 14;
          reasons.push('Features integrated digital display screen');
        } else if (mLow === 'accessible' && p.accessible) {
          score += 14;
          reasons.push('Motorized height-adjustable accessible design');
        } else if (p.material === mLow) {
          score += 12;
          reasons.push(`Crafted in your preferred ${material.toLowerCase()} finish`);
        } else {
          score -= 5;
        }
      }

      // Style matching
      if (style === 'Contemporary') {
        if (p.material === 'aluminum' || p.digital) {
          score += 10;
          reasons.push('Clean contemporary lines ideal for modern venues');
        } else if (p.material === 'acrylic') {
          score += 6;
        }
      } else if (style === 'Elegant') {
        if (p.material === 'acrylic' || /deluxe|flare|column/i.test(p.name)) {
          score += 10;
          reasons.push('Refined, upscale silhouette built for signature events');
        } else if (p.material === 'wood') {
          score += 7;
        }
      } else if (style === 'Traditional') {
        if (p.material === 'wood') {
          score += 12;
          reasons.push('Classic hand-crafted hardwood craftsmanship');
        } else if (/classic|executive|h2/i.test(p.name)) {
          score += 6;
        }
      }

      // Industry matching
      const indLow = industry.toLowerCase();
      if (indLow.includes('audio-visual') || indLow.includes('conference')) {
        if (p.digital || /media|deluxe|cs2|vh1/i.test(p.name)) {
          score += 9;
          reasons.push('Built for fast AV integration and touring durability');
        }
      } else if (indLow.includes('hotel') || indLow.includes('banquet')) {
        if (p.material === 'acrylic' || p.material === 'wood' || /deluxe/i.test(p.name)) {
          score += 9;
          reasons.push('Refined aesthetic suited for luxury hospitality & ballrooms');
        }
      } else if (indLow.includes('healthcare') || indLow.includes('municipal') || indLow.includes('school')) {
        if (p.accessible) {
          score += 11;
          reasons.push('Inclusive motorized height adjustment for every speaker');
        } else if (p.material === 'aluminum' || p.material === 'wood') {
          score += 7;
          reasons.push('Durable everyday performance for public & academic stages');
        }
      } else if (indLow.includes('sport') || indLow.includes('corporation')) {
        if (p.digital || /cs2|vh1|media/i.test(p.name)) {
          score += 9;
          reasons.push('High-impact branding surface for press & executive events');
        }
      } else {
        if (p.isBestSeller) score += 4;
      }

      // Budget matching
      const price = p.basePriceCad;
      const inBudget =
        budget === 'Less than $2,000'
          ? price <= 2150
          : budget === '$2,000 - $3,000'
          ? price >= 1800 && price <= 3200
          : budget === '$3,500 Plus'
          ? price >= 2800
          : true;

      if (inBudget) {
        score += 8;
        reasons.push(`Fits within your ${budget} target investment`);
      } else if (strictBudget) {
        continue;
      }

      // Highlights
      if (p.material === 'aluminum') highlights.push('Lightweight Commercial Aluminum');
      if (p.material === 'wood') highlights.push('Custom Hardwood Veneer Finishes');
      if (p.material === 'acrylic') highlights.push('Optical-Grade Clear Acrylic');
      if (p.digital) highlights.push('Integrated HD Digital Display');
      if (p.accessible) highlights.push('27″–40″ Motorized Height Control');
      highlights.push('Proudly Made in Canada');
      if (p.image?.url) score += 2; // Prefer items with studio photography

      scored.push({
        item: p,
        reasons: reasons.slice(0, 3),
        highlights: highlights.slice(0, 3),
        score,
      });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored;
  };

  let results = evaluate(true);
  let relaxed = false;
  if (results.length < 3) {
    results = evaluate(false);
    relaxed = true;
  }
  return { relaxed, results: results.slice(0, 7) };
}
