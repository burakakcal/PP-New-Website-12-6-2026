export interface GalleryProductInfo {
  productName: string;
  href: string;
  description: string;
}

const MODELS = {
  vh1Standard: {
    productName: 'VH1 Standard Lectern',
    href: '/products/vh1-standard-lectern/',
    description: 'Lightweight anodized aluminum lectern built for effortless setup and clean branding.',
  },
  vh1Deluxe: {
    productName: 'VH1 Deluxe Lectern',
    href: '/products/vh1-deluxe-lectern/',
    description: 'Anodized aluminum lectern with expanded AV readiness and custom front signage.',
  },
  vh1Silver: {
    productName: 'VH1 Silver Lectern',
    href: '/products/vh1-silver-lectern/',
    description: 'Brushed silver aluminum frame offering modern stage presence and rapid branding.',
  },
  h2w: {
    productName: 'H2W Lectern',
    href: '/products/h2w-lectern/',
    description: 'Wide-profile aluminum lectern with generous speaking space and bold signage panels.',
  },
  h2wDeluxe: {
    productName: 'H2W Deluxe Lectern',
    href: '/products/h2w-deluxe-lectern/',
    description: 'Wide-format aluminum lectern with custom finishes and integrated AV connectivity.',
  },
  cs2: {
    productName: 'CS2 Lectern',
    href: '/products/cs2-lectern/',
    description: 'Curved twin-column aluminum lectern built for high-visibility branding and portability.',
  },
  cs2Digital: {
    productName: 'CS2 Digital Display Lectern',
    href: '/products/cs2-digital-display-lectern/',
    description: 'Integrated HD digital screen in our signature CS2 frame for instant branding.',
  },
  h2wDigital: {
    productName: 'H2W Digital Display Lectern',
    href: '/products/h2w-digital-display-lectern/',
    description: 'Wide-format digital display lectern built for dynamic graphics and sponsor slides.',
  },
  accessible: {
    productName: 'Aluminum Motorized Accessible Lectern',
    href: '/products/aluminum-motorized-accessible-lectern/',
    description: 'Elevate your public space by removing technology related accessibility barriers.',
  },
  adjustable: {
    productName: 'Aluminum Motorized Adjustable Lectern',
    href: '/products/aluminum-motorized-adjustable-lectern/',
    description: 'Whisper-quiet motorized height adjustment that smoothly adapts to every presenter.',
  },
  columnAcrylicAV: {
    productName: 'Column Acrylic Lectern With AV Connections',
    href: '/products/column-acrylic-lectern-with-av-connections/',
    description: 'Crystal-clear architectural acrylic column with discreet built-in AV wiring.',
  },
  eveningGala: {
    productName: 'Evening Gala Lectern With AV Connections',
    href: '/products/evening-gala-lectern-with-av-connections/',
    description: 'Curved-front clear acrylic lectern crafted for galas, press briefings, and stages.',
  },
  columnFlare: {
    productName: 'Column Flare Lectern With AV Connections',
    href: '/products/column-flare-lectern-with-av-connections/',
    description: 'Flared clear acrylic lectern with integrated AV connections and custom plaques.',
  },
  executiveNonAdj: {
    productName: 'Executive Non-Adjustable Lectern',
    href: '/products/executive-non-adjustable-lectern/',
    description: 'Handcrafted solid Canadian hardwood lectern with custom stain and cresting.',
  },
  executiveAdj: {
    productName: 'Executive Adjustable Lectern',
    href: '/products/executive-adjustable-lectern/',
    description: 'Solid hardwood lectern combining timeless warmth with motorized height adjustment.',
  },
  collegiate: {
    productName: 'Collegiate Lectern',
    href: '/products/collegiate-lectern/',
    description: 'Paneled hardwood lectern built for convocations, auditoriums, and formal ceremonies.',
  },
  shroudColumnFlare: {
    productName: 'Shroud – Column Flare Lectern',
    href: '/shop/accessories/shrouds/shroud-column-flare-acrylic-lectern/',
    description: 'Padded, zippered protective shroud tailored to guard your lectern in transit.',
  },
  microphone: {
    productName: 'Audiotechnica Podium Microphone',
    href: '/shop/accessories/microphones/audiotechnica-podium-microphone-18-9-l-p-n-u859ql/',
    description: 'Broadcast-grade 18.9″ gooseneck condenser microphone for crisp vocal pickup.',
  },
  signHolder: {
    productName: 'Anti-Glare Acrylic Sign Pocket',
    href: '/shop/accessories/signage/clear-anti-glare-acrylic-sign-holder-pocket/',
    description: 'Swap event logos and sponsor signage in seconds with a clear front pocket.',
  },
  roadCase: {
    productName: 'Felt-Lined Large Format Road Case',
    href: '/shop/accessories/road-cases/road-case-column-flare-lectern/',
    description: 'Heavy-duty ATA flight case with felt lining and locking casters for touring.',
  },
} as const satisfies Record<string, GalleryProductInfo>;

export const GALLERY_PRODUCT_INFO: Record<string, GalleryProductInfo> = {
  // Audio-Visual
  '/images/industries/audio-visual/gallery-1.webp': MODELS.cs2Digital,
  '/images/industries/audio-visual/gallery-2.webp': MODELS.vh1Standard,
  '/images/industries/audio-visual/gallery-3.webp': MODELS.vh1Standard,
  '/images/industries/audio-visual/gallery-4.webp': MODELS.cs2Digital,
  '/images/industries/audio-visual/gallery-5.webp': MODELS.vh1Standard,
  '/images/industries/audio-visual/gallery-6.webp': MODELS.vh1Standard,
  '/images/industries/audio-visual/gallery-7.webp': MODELS.columnFlare,

  // Banquet Halls & Event Centers
  '/images/industries/banquet-halls-event-centers/gallery-1.webp': MODELS.executiveAdj,
  '/images/industries/banquet-halls-event-centers/gallery-2.webp': MODELS.columnFlare,
  '/images/industries/banquet-halls-event-centers/gallery-3.webp': MODELS.h2wDigital,
  '/images/industries/banquet-halls-event-centers/gallery-4.webp': MODELS.h2wDigital,
  '/images/industries/banquet-halls-event-centers/gallery-5.webp': MODELS.executiveNonAdj,
  '/images/industries/banquet-halls-event-centers/gallery-6.webp': MODELS.cs2Digital,
  '/images/industries/banquet-halls-event-centers/gallery-7.webp': MODELS.cs2Digital,

  // Conference & Convention Centers
  '/images/industries/conference-convention-centers/gallery-1.webp': MODELS.vh1Deluxe,
  '/images/industries/conference-convention-centers/gallery-2.webp': MODELS.columnFlare,
  '/images/industries/conference-convention-centers/gallery-3.webp': MODELS.vh1Standard,
  '/images/industries/conference-convention-centers/gallery-4.webp': MODELS.cs2,
  '/images/industries/conference-convention-centers/gallery-5.webp': MODELS.h2wDigital,
  '/images/industries/conference-convention-centers/gallery-6.webp': MODELS.h2w,
  '/images/industries/conference-convention-centers/gallery-7.webp': MODELS.cs2,

  // Hotels
  '/images/industries/hotels/gallery-1.webp': MODELS.columnFlare,
  '/images/industries/hotels/gallery-2.webp': MODELS.columnFlare,
  '/images/industries/hotels/gallery-3.webp': MODELS.cs2Digital,
  '/images/industries/hotels/gallery-4.webp': MODELS.columnFlare,
  '/images/industries/hotels/gallery-5.webp': MODELS.columnFlare,
  '/images/industries/hotels/gallery-6.webp': MODELS.eveningGala,
  '/images/industries/hotels/gallery-7.webp': MODELS.vh1Silver,

  // Municipalities & Government
  '/images/industries/municipalities-government/gallery-1.webp': MODELS.vh1Standard,
  '/images/industries/municipalities-government/gallery-2.webp': MODELS.columnAcrylicAV,
  '/images/industries/municipalities-government/gallery-3.webp': MODELS.cs2,
  '/images/industries/municipalities-government/gallery-4.webp': MODELS.h2wDeluxe,
  '/images/industries/municipalities-government/gallery-5.webp': MODELS.accessible,
  '/images/industries/municipalities-government/gallery-6.webp': MODELS.eveningGala,
  '/images/industries/municipalities-government/gallery-7.webp': MODELS.vh1Standard,

  // Healthcare & Emergency Services
  '/images/industries/healthcare-emergency-services/gallery-1.webp': MODELS.accessible,
  '/images/industries/healthcare-emergency-services/gallery-2.webp': MODELS.columnAcrylicAV,
  '/images/industries/healthcare-emergency-services/gallery-3.webp': MODELS.accessible,
  '/images/industries/healthcare-emergency-services/gallery-4.webp': MODELS.h2wDeluxe,
  '/images/industries/healthcare-emergency-services/gallery-5.webp': MODELS.vh1Silver,
  '/images/industries/healthcare-emergency-services/gallery-6.webp': MODELS.accessible,
  '/images/industries/healthcare-emergency-services/gallery-7.webp': MODELS.executiveAdj,

  // Sports Teams
  '/images/industries/sports-teams/gallery-1.webp': MODELS.vh1Standard,
  '/images/industries/sports-teams/gallery-2.webp': MODELS.h2wDeluxe,
  '/images/industries/sports-teams/gallery-3.webp': MODELS.eveningGala,
  '/images/industries/sports-teams/gallery-4.webp': MODELS.adjustable,
  '/images/industries/sports-teams/gallery-5.webp': MODELS.vh1Silver,
  '/images/industries/sports-teams/gallery-6.webp': MODELS.eveningGala,
  '/images/industries/sports-teams/gallery-7.webp': MODELS.cs2,

  // Schools
  '/images/industries/schools/gallery-1.webp': MODELS.vh1Standard,
  '/images/industries/schools/gallery-2.webp': MODELS.executiveAdj,
  '/images/industries/schools/gallery-3.webp': MODELS.accessible,
  '/images/industries/schools/gallery-4.webp': MODELS.executiveAdj,
  '/images/industries/schools/gallery-5.webp': MODELS.vh1Standard,
  '/images/industries/schools/gallery-6.webp': MODELS.accessible,
  '/images/industries/schools/gallery-7.webp': MODELS.columnFlare,

  // Collection Spotlights
  '/images/collections/aluminum/feature-1.webp': MODELS.cs2,
  '/images/collections/aluminum/feature-2.webp': MODELS.vh1Standard,
  '/images/collections/aluminum/feature-3.webp': MODELS.vh1Standard,
  '/images/collections/aluminum/feature-4.webp': MODELS.vh1Silver,

  '/images/collections/wood/feature-1.webp': MODELS.executiveNonAdj,
  '/images/collections/wood/feature-2.webp': MODELS.collegiate,
  '/images/collections/wood/feature-3.webp': MODELS.collegiate,
  '/images/collections/wood/feature-4.webp': MODELS.executiveAdj,

  '/images/collections/acrylic/feature-1.webp': MODELS.eveningGala,
  '/images/collections/acrylic/feature-2.webp': MODELS.eveningGala,
  '/images/collections/acrylic/feature-3.webp': MODELS.eveningGala,
  '/images/collections/acrylic/feature-4.webp': MODELS.columnFlare,

  '/images/collections/digital/feature-1.webp': MODELS.cs2Digital,
  '/images/collections/digital/feature-2.webp': MODELS.h2wDigital,
  '/images/collections/digital/feature-3.webp': MODELS.cs2Digital,
  '/images/collections/digital/feature-4.webp': MODELS.cs2Digital,

  '/images/collections/accessories/spotlight-1.webp': MODELS.shroudColumnFlare,
  '/images/collections/accessories/spotlight-2.webp': MODELS.microphone,
  '/images/collections/accessories/spotlight-3.webp': MODELS.signHolder,
  '/images/collections/accessories/spotlight-4.webp': MODELS.roadCase,

  // Home Instagram / Photo Gallery
  '/images/home/instagram/photo-1.webp': MODELS.vh1Standard,
  '/images/home/instagram/photo-2.webp': MODELS.vh1Standard,
  '/images/home/instagram/photo-3.webp': MODELS.columnAcrylicAV,
  '/images/home/instagram/photo-4.webp': MODELS.vh1Silver,
  '/images/home/instagram/photo-5.webp': MODELS.vh1Standard,

  // Signage Page Photo Gallery
  '/images/signage/gallery-1.webp': MODELS.vh1Standard,
  '/images/signage/gallery-2.webp': MODELS.vh1Deluxe,
  '/images/signage/gallery-3.webp': MODELS.cs2,
  '/images/signage/gallery-4.webp': MODELS.columnFlare,
  '/images/signage/gallery-5.webp': MODELS.vh1Standard,
  '/images/signage/gallery-6.webp': MODELS.vh1Deluxe,
  '/images/signage/gallery-7.webp': MODELS.cs2,
};

/**
 * Per-photo focal positioning tuned so BOTH the featured podium AND any speaker's
 * head stay cleanly framed across mosaic, spotlight, and square gallery tiles.
 */
export const GALLERY_IMAGE_POSITION: Record<string, string> = {
  // Industry mosaics
  '/images/industries/audio-visual/gallery-2.webp': 'object-[50%_20%]',
  '/images/industries/audio-visual/gallery-4.webp': 'object-[50%_32%]',
  '/images/industries/audio-visual/gallery-7.webp': 'object-[25%_15%]',
  '/images/industries/banquet-halls-event-centers/gallery-2.webp': 'object-[50%_15%]',
  '/images/industries/banquet-halls-event-centers/gallery-3.webp': 'object-[40%_25%]',
  '/images/industries/banquet-halls-event-centers/gallery-4.webp': 'object-[50%_70%]',
  '/images/industries/banquet-halls-event-centers/gallery-6.webp': 'object-[50%_25%]',
  '/images/industries/conference-convention-centers/gallery-2.webp': 'object-[35%_30%]',
  '/images/industries/conference-convention-centers/gallery-3.webp': 'object-[50%_25%]',
  '/images/industries/conference-convention-centers/gallery-4.webp': 'object-[50%_34%]',
  '/images/industries/conference-convention-centers/gallery-6.webp': 'object-[50%_30%]',
  '/images/industries/hotels/gallery-4.webp': 'object-[50%_65%]',
  '/images/industries/hotels/gallery-6.webp': 'object-[50%_30%]',
  '/images/industries/hotels/gallery-7.webp': 'object-[50%_35%]',
  '/images/industries/municipalities-government/gallery-1.webp': 'object-[50%_25%]',
  '/images/industries/municipalities-government/gallery-2.webp': 'object-[50%_80%]',
  '/images/industries/municipalities-government/gallery-3.webp': 'object-[35%_30%]',
  '/images/industries/municipalities-government/gallery-4.webp': 'object-[50%_45%]',
  '/images/industries/municipalities-government/gallery-6.webp': 'object-[50%_32%]',
  '/images/industries/municipalities-government/gallery-7.webp': 'object-[50%_75%]',
  '/images/industries/healthcare-emergency-services/gallery-4.webp': 'object-[50%_45%]',
  '/images/industries/healthcare-emergency-services/gallery-5.webp': 'object-[50%_55%]',
  '/images/industries/healthcare-emergency-services/gallery-6.webp': 'object-[50%_45%]',
  '/images/industries/sports-teams/gallery-2.webp': 'object-[50%_25%]',
  '/images/industries/sports-teams/gallery-3.webp': 'object-[50%_55%]',
  '/images/industries/sports-teams/gallery-4.webp': 'object-[50%_42%]',
  '/images/industries/sports-teams/gallery-5.webp': 'object-[50%_55%]',
  '/images/industries/sports-teams/gallery-6.webp': 'object-[50%_18%]',
  '/images/industries/sports-teams/gallery-7.webp': 'object-[50%_25%]',
  '/images/industries/schools/gallery-6.webp': 'object-[50%_42%]',
  '/images/industries/schools/gallery-7.webp': 'object-[50%_15%]',

  // Collection Spotlights (keeps podiums prominent AND speakers' heads clear)
  '/images/collections/aluminum/feature-1.webp': 'object-[50%_65%]',
  '/images/collections/aluminum/feature-2.webp': 'object-[50%_65%]',
  '/images/collections/aluminum/feature-3.webp': 'object-[50%_60%]',
  '/images/collections/aluminum/feature-4.webp': 'object-[50%_65%]',
  '/images/collections/wood/feature-1.webp': 'object-[50%_60%]',
  '/images/collections/wood/feature-2.webp': 'object-[50%_60%]',
  '/images/collections/wood/feature-3.webp': 'object-center',
  '/images/collections/wood/feature-4.webp': 'object-[50%_60%]',
  '/images/collections/acrylic/feature-1.webp': 'object-[50%_60%]',
  '/images/collections/acrylic/feature-2.webp': 'object-[50%_65%]',
  '/images/collections/acrylic/feature-3.webp': 'object-[50%_45%]',
  '/images/collections/acrylic/feature-4.webp': 'object-[50%_60%]',
  '/images/collections/digital/feature-1.webp': 'object-[50%_75%]',
  '/images/collections/digital/feature-2.webp': 'object-[50%_75%]',
  '/images/collections/digital/feature-3.webp': 'object-[50%_60%]',
  '/images/collections/digital/feature-4.webp': 'object-[50%_60%]',
  '/images/collections/accessories/spotlight-1.webp': 'object-center',
  '/images/collections/accessories/spotlight-2.webp': 'object-center',
  '/images/collections/accessories/spotlight-3.webp': 'object-[50%_60%]',
  '/images/collections/accessories/spotlight-4.webp': 'object-center',

  // Home Instagram / Photo Gallery (frames podiums clearly instead of sky/ceiling)
  '/images/home/instagram/photo-1.webp': 'object-[50%_78%]',
  '/images/home/instagram/photo-2.webp': 'object-[50%_45%]',
  '/images/home/instagram/photo-3.webp': 'object-[50%_92%]',
  '/images/home/instagram/photo-4.webp': 'object-[50%_68%]',
  '/images/home/instagram/photo-5.webp': 'object-[50%_78%]',

  // Signage Page Photo Gallery (keeps branded podium fronts & speakers cleanly framed)
  '/images/signage/gallery-1.webp': 'object-[50%_52%]',
  '/images/signage/gallery-2.webp': 'object-[50%_42%]',
  '/images/signage/gallery-3.webp': 'object-center',
  '/images/signage/gallery-4.webp': 'object-[35%_28%]',
  '/images/signage/gallery-5.webp': 'object-[42%_28%]',
  '/images/signage/gallery-6.webp': 'object-center',
  '/images/signage/gallery-7.webp': 'object-[40%_45%]',
};

export function getGalleryProductInfo(imageSrc: string): GalleryProductInfo {
  return GALLERY_PRODUCT_INFO[imageSrc] ?? MODELS.vh1Standard;
}

export function getGalleryImagePosition(imageSrc: string): string {
  return GALLERY_IMAGE_POSITION[imageSrc] ?? 'object-center';
}
