import type { Product } from '../types';
import { ACCESSORIES } from './catalog';

export interface ProductRealPhoto {
  url: string;
  caption: string;
  kind: 'studio' | 'variant' | 'venue';
}

/**
 * Guaranteed real Podium Pros studio photos for SKUs whose catalog entry
 * omits a standalone primary image (maps to the exact sibling finish in the same series).
 */
const SKU_PRIMARY_STUDIO_FALLBACK: Record<string, { url: string; caption: string }> = {
  '1AL-VH1-S-SLV': { url: '/images/products/prod-vh1.webp', caption: 'VH1 Series — Brushed Silver Studio Photo' },
  '1AL-H2-S-SLV': { url: '/images/catalog/cat-c19c96d3901d.webp', caption: 'H2 Series — Brushed Silver Studio Photo' },
  '1AL-H2W-BLK': { url: '/images/catalog/cat-bc93a865dcb1.webp', caption: 'H2W Series — Matte Black Studio Photo' },
  '1AL-H2W-M-BLK': { url: '/images/catalog/cat-f0e7c2dd5814.webp', caption: 'H2W Media Series — Studio Photo' },
  '1AL-ACC-ADJ-BLK': { url: '/images/catalog/cat-8591299c92bf.jpg', caption: 'Motorized Accessible Series — Studio Photo' },
  '1AL-ADJ-S': { url: '/images/catalog/cat-8b6cddba71ca.jpg', caption: 'Motorized Adjustable Series — Silver Studio Photo' },
  '1AL-VH3-D': { url: '/images/catalog/cat-3cfc5f0fe71b.jpg', caption: 'VH3 Series — Studio Photo' },
  '1AL-VH3-SLV-M': { url: '/images/catalog/cat-3cfc5f0fe71b.jpg', caption: 'VH3 Series — Silver Studio Photo' },
  '1AL-WAT-TAB': { url: '/images/catalog/cat-ecad77c063a4.webp', caption: 'Aluminum Series — Studio Reference' },
  '1AC-WAT-TAB-A': { url: '/images/catalog/cat-6495232722a5.jpg', caption: 'Clear Acrylic Series — Studio Reference' },
};

/**
 * Returns an authentic Podium Pros studio photo URL for any of the 43 catalog SKUs.
 */
export function getPrimaryProductPhoto(product: Product): string {
  if (product.image?.url) return product.image.url;
  const fallback = SKU_PRIMARY_STUDIO_FALLBACK[product.sku];
  if (fallback) return fallback.url;
  if (product.material === 'wood') return '/images/catalog/cat-cd5af09b6e27.jpg';
  if (product.material === 'acrylic') return '/images/catalog/cat-6495232722a5.jpg';
  return '/images/products/prod-vh1.webp';
}

/**
 * Curated multi-angle & finish-variant real studio photography per product family,
 * plus real in-venue stage photography from Podium Pros collections.
 */
export function getProductRealPhotos(product: Product): ProductRealPhoto[] {
  const photos: ProductRealPhoto[] = [];
  const seen = new Set<string>();

  const push = (url: string | undefined, caption: string, kind: ProductRealPhoto['kind']) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    photos.push({ url, caption, kind });
  };

  // 1. Primary SKU studio photo
  if (product.image?.url) {
    push(product.image.url, `${product.name} — Studio Photo`, 'studio');
  } else if (SKU_PRIMARY_STUDIO_FALLBACK[product.sku]) {
    const fb = SKU_PRIMARY_STUDIO_FALLBACK[product.sku];
    push(fb.url, fb.caption, 'studio');
  }

  // 2. Additional gallery angles attached to this SKU in enriched-catalog.json
  for (const g of product.gallery || []) {
    const url = typeof g === 'string' ? g : (g as { url?: string }).url;
    push(url, `${product.name} — Alternate Angle`, 'studio');
  }

  // 3. Same-series sibling finish studio photos (so users see real hardware finishes side-by-side)
  const sku = product.sku.toUpperCase();
  if (sku.includes('VH1')) {
    push('/images/products/pf-vh1-front.webp', 'VH1 — Front Studio View', 'studio');
    push('/images/products/pf-vh1-angle.webp', 'VH1 — Angled Studio View', 'studio');
    push('/images/catalog/cat-d0527cb5a4d2.webp', 'VH1 Deluxe — Matte Black Frame', 'variant');
    push('/images/catalog/cat-e6e613393142.jpg', 'VH1 Custom — Wood Grain Panel', 'variant');
  } else if (sku.includes('VH3')) {
    push('/images/catalog/cat-3cfc5f0fe71b.jpg', 'VH3 — Brushed Silver & Frosted Acrylic', 'studio');
    push('/images/collections/aluminum/feature-1.webp', 'Aluminum Collection — Stage View', 'venue');
  } else if (sku.includes('DIG-H2W')) {
    push('/images/catalog/cat-0bf981d680c3.webp', 'H2W Digital — Silver Extrusion', 'variant');
    push('/images/catalog/cat-bc93a865dcb1.webp', 'H2W Digital Deluxe — Black Extrusion', 'variant');
    push('/images/collections/digital/feature-1.webp', 'Digital Display — Live Venue Setup', 'venue');
  } else if (sku.includes('H2W-M')) {
    push('/images/catalog/cat-f0e7c2dd5814.webp', 'H2W Media — Front Studio View', 'studio');
    push('/images/catalog/cat-78505fc34e7b.webp', 'H2W Series — Side Profile Reference', 'variant');
  } else if (sku.includes('H2W')) {
    push('/images/catalog/cat-78505fc34e7b.webp', 'H2W — Brushed Silver Studio View', 'variant');
    push('/images/catalog/cat-f0e7c2dd5814.webp', 'H2W Media — Straight Front View', 'variant');
    push('/images/catalog/cat-bc93a865dcb1.webp', 'H2W Deluxe — Matte Black Frame', 'variant');
  } else if (sku.includes('H2')) {
    push('/images/catalog/cat-c19c96d3901d.webp', 'H2 Standard — Silver & Brushed Panel', 'variant');
    push('/images/catalog/cat-91e7f05e5a0f.webp', 'H2 Deluxe — Matte Black Extrusion', 'variant');
    push('/images/catalog/cat-ab70cd64dbc9.webp', 'H2 Custom — Wood Grain Panel', 'variant');
  } else if (sku.includes('DIG-CS2')) {
    push('/images/catalog/cat-531c1510cf52.webp', 'CS2 Digital — Silver Columns', 'variant');
    push('/images/catalog/cat-d9de02b25032.jpg', 'CS2 Digital Deluxe — Black Columns', 'variant');
    push('/images/collections/digital/feature-2.webp', 'Digital Display — Stage Installation', 'venue');
  } else if (sku.includes('CS2')) {
    push('/images/catalog/cat-6c4d16e6f93c.webp', 'CS2 — Silver Cylindrical Columns', 'variant');
    push('/images/catalog/cat-c4c12c419fdc.jpg', 'CS2 Deluxe — Matte Black Columns', 'variant');
  } else if (sku.includes('CS1')) {
    push('/images/catalog/cat-2bffa6b2ee66.jpg', 'CS1 — Silver Columns & Acrylic Plaque', 'variant');
    push('/images/catalog/cat-1741492e5c09.jpg', 'CS1 Deluxe — Matte Black Columns', 'variant');
  } else if (sku.includes('ACC-ADJ')) {
    push('/images/catalog/cat-8591299c92bf.jpg', 'Motorized Accessible — Studio Photo', 'studio');
    push('/images/collections/accessible/feature-1.webp', 'Accessible Lectern — ADA Stage View', 'venue');
    push('/images/collections/accessible/feature-2.webp', 'Accessible Lectern — Height Range', 'venue');
  } else if (sku.includes('ADJ')) {
    push('/images/catalog/cat-8b6cddba71ca.jpg', 'Motorized Adjustable — Silver Finish', 'variant');
    push('/images/catalog/cat-1c25a1772278.webp', 'Motorized Adjustable Deluxe — Black Finish', 'variant');
    push('/images/collections/accessible/feature-3.webp', 'Motorized Lift — Venue Installation', 'venue');
  } else if (sku.includes('OCTO')) {
    push('/images/catalog/cat-ecad77c063a4.webp', 'Octopod — Single-Column Studio Photo', 'studio');
  } else if (product.material === 'acrylic') {
    push('/images/products/pf-acrylic-1.webp', 'Acrylic Series — AV-Ready Studio Detail', 'variant');
    push('/images/collections/acrylic/feature-1.webp', 'Acrylic Collection — On Stage', 'venue');
    push('/images/collections/acrylic/feature-2.webp', 'Acrylic Collection — Clear Edge Craft', 'venue');
  } else if (product.material === 'wood') {
    push('/images/collections/wood/feature-1.webp', 'Handcrafted Wood — Veneer & Joinery', 'venue');
    push('/images/collections/wood/feature-2.webp', 'Wood Collection — Stage Installation', 'venue');
  }

  // 4. Ensure at least one real in-venue / collection reference photo
  if (photos.length < 3) {
    const catKey = product.digital
      ? 'digital'
      : product.accessible
        ? 'accessible'
        : product.material === 'wood'
          ? 'wood'
          : product.material === 'acrylic'
            ? 'acrylic'
            : 'aluminum';
    push(`/images/collections/${catKey}/feature-1.webp`, 'Podium Pros — Venue Installation', 'venue');
    push(`/images/collections/${catKey}/feature-2.webp`, 'Podium Pros — Detail & Craftsmanship', 'venue');
  }

  return photos.slice(0, 5);
}

/**
 * Real studio signage photography for Step 3 (Branding Application Methods).
 */
export const BRANDING_STYLE_PHOTOS: Record<string, { url: string; alt: string }> = {
  dimensional: {
    url: '/images/catalog/cat-3c81366e1a45.webp',
    alt: '3D Dimensional Raised Logo Signage on Lectern',
  },
  'vinyl-direct': {
    url: '/images/catalog/cat-4576a06e79e0.webp',
    alt: 'Direct Cut Vinyl Logo Applied to Lectern Front Panel',
  },
  'vinyl-acrylic': {
    url: '/images/catalog/cat-b76a322037fd.webp',
    alt: 'Clear Acrylic Plaque Mounted on Chrome Standoffs',
  },
  'vinyl-magnetic': {
    url: '/images/catalog/cat-ea35031fe7c1.jpg',
    alt: 'Magnetic / Alumount Swappable Sign Backing',
  },
  'vinyl-panel': {
    url: '/images/catalog/cat-99a86c3b0392.jpg',
    alt: 'Full Panel Vinyl Coverage on Lectern Front',
  },
  'laser-engraved': {
    url: '/images/catalog/cat-bf2277e3e8e7.webp',
    alt: 'Precision Laser Engraved Acrylic Signage',
  },
};

/**
 * Resolves a real Podium Pros studio photo for Step 4 accessory & hotspot options.
 */
export function getAccessoryPhotoUrl(optionName: string, _optionSku?: string): string | null {
  const low = optionName.toLowerCase();

  // Direct keyword matches to authentic studio photos in /images/catalog/
  if (low.includes('18') && low.includes('mic')) return '/images/catalog/18-Inch-Mic-Standalone-7d4e395742.jpg';
  if (low.includes('14') && low.includes('mic')) return '/images/catalog/14-Inch-Mic-Standalone-6a55c48437.webp';
  if (low.includes('wireless') || low.includes('sennheiser') || low.includes('handheld')) {
    return '/images/catalog/cat-d979625df7b2.jpg';
  }
  if (low.includes('windscreen')) return '/images/catalog/cat-ce2a50ae0e6f.jpg';
  if (low.includes('two') && low.includes('shock')) return '/images/catalog/cat-b2f5c1e5d506.jpg';
  if (low.includes('shock') || low.includes('xlr') || low.includes('quick disconnect')) {
    return '/images/catalog/cat-a1004d2ca5c0.jpg';
  }
  if (low.includes('gooseneck') || low.includes('microphone') || low.includes('mic')) {
    return '/images/catalog/cat-7aff9bde5837.jpg';
  }
  if (low.includes('12') && low.includes('light') && low.includes('bnc')) {
    return '/images/catalog/cat-a6fd52e77524.jpg';
  }
  if (low.includes('12') && low.includes('light')) return '/images/catalog/cat-b9a0dbd4f8e8.jpg';
  if (low.includes('light') && low.includes('bnc')) return '/images/catalog/cat-2f9e42a0ef56.jpg';
  if (low.includes('light') || low.includes('led') || low.includes('lamp')) {
    return '/images/catalog/cat-1ce2f478e796.jpg';
  }
  if (low.includes('road case') || low.includes('flight case')) return '/images/catalog/cat-6ba26412b232.webp';
  if (low.includes('shroud') || low.includes('cover')) return '/images/catalog/cat-8295ca2b83bc.webp';
  if (low.includes('crate')) return '/images/catalog/cat-0bec9116d20d.webp';
  if (low.includes('shelf') || low.includes('laptop') || low.includes('swivel')) {
    return '/images/catalog/cat-b0949c06b018.webp';
  }
  if (low.includes('grommet') || low.includes('cable') || low.includes('power') || low.includes('usb')) {
    return '/images/catalog/cat-ca52fd9a4822.jpg';
  }
  if (low.includes('dolly') || low.includes('cart')) return '/images/catalog/cat-78c30431b0ac.webp';
  if (low.includes('pocket') || low.includes('sign holder')) return '/images/catalog/cat-b76a322037fd.webp';
  if (low.includes('3d') && (low.includes('sign') || low.includes('logo'))) {
    return '/images/catalog/cat-3c81366e1a45.webp';
  }
  if (low.includes('magnetic') || low.includes('magback')) return '/images/catalog/cat-ea35031fe7c1.jpg';
  if (low.includes('vinyl') || low.includes('logo') || low.includes('sign')) {
    return '/images/catalog/cat-4576a06e79e0.webp';
  }

  // Fallback fuzzy match against ACCESSORIES catalog
  const hit = ACCESSORIES.find((a) => {
    const an = a.name.toLowerCase();
    return low.split(/\s+/).some((w) => w.length > 4 && an.includes(w));
  });
  return hit?.image?.url || null;
}
