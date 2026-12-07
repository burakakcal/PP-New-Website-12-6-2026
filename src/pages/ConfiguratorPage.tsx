import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  MessageCircle,
  Package,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import matrixData from '../data/configurator-matrix.json';
import {
  PRODUCTS,
  WOOD_FINISHES,
  convertPrice,
  formatMoney,
} from '../lib/catalog';
import {
  BRANDING_STYLE_PHOTOS,
  getAccessoryPhotoUrl,
  getPrimaryProductPhoto,
  getProductRealPhotos,
} from '../lib/productPhotos';
import { useApp } from '../lib/store';
import { Link } from '../components/Link';
import {
  BrandingStyleId,
  ExtrusionOption,
  PanelOption,
  PodiumVisualiser3D,
  VisualHotspot,
  VisualiserView,
} from '../components/PodiumVisualiser3D';

interface MatrixEntry {
  option: string;
  optionSku: string;
  status: 'Default' | 'True' | 'Included' | 'Required';
  note: string;
}

interface SkuMatrix {
  frontPanels: MatrixEntry[];
  accessories: MatrixEntry[];
  signage: MatrixEntry[];
  packaging: MatrixEntry[];
  styles: MatrixEntry[];
}

const MATRIX = matrixData as Record<string, SkuMatrix>;

const EXTRUSION_OPTIONS: ExtrusionOption[] = [
  { id: 'black', label: 'Matte Black Extrusion', color: '#181B26', accent: '#363C4E', deltaCad: 0 },
  { id: 'silver', label: 'Brushed Silver Extrusion', color: '#B7C1CE', accent: '#EEF3F8', deltaCad: 0 },
  { id: 'thermo-walnut', label: 'Thermo Woodgrain (Walnut)', color: '#5A3A24', accent: '#8A6043', deltaCad: 0 },
  { id: 'thermo-mahogany', label: 'Thermo Woodgrain (Mahogany)', color: '#4E1F1B', accent: '#7D3B34', deltaCad: 0 },
];

interface ModelFinishVariant {
  sku: string;
  label: string;
  sublabel: string;
  color: string;
  accent: string;
}

/**
 * Real catalog finish families: switching a frame finish switches to the actual factory SKU,
 * pricing, studio photography, and matrix compatibility rules for that edition.
 */
const MODEL_FINISH_FAMILIES: ModelFinishVariant[][] = [
  [
    { sku: '1AL-VH1-S-BLK', label: 'Standard (Silver Frame / Black Top)', sublabel: '1AL-VH1-S-BLK', color: '#B7C1CE', accent: '#181B26' },
    { sku: '1AL-VH1-D', label: 'Deluxe (Matte Black)', sublabel: '1AL-VH1-D', color: '#181B26', accent: '#363C4E' },
    { sku: '1AL-VH1-S-SLV', label: 'Silver Edition', sublabel: '1AL-VH1-S-SLV', color: '#CBD4DF', accent: '#F1F5F9' },
    { sku: '1ALT-VH1-C-****', label: 'Custom Wood Grain (Thermo)', sublabel: '1ALT-VH1-C-****', color: '#5A3A24', accent: '#8A6043' },
  ],
  [
    { sku: '1AL-H2-S-M', label: 'Standard (Silver Frame / Black Top)', sublabel: '1AL-H2-S-M', color: '#B7C1CE', accent: '#181B26' },
    { sku: '1AL-H2-D', label: 'Deluxe (Matte Black)', sublabel: '1AL-H2-D', color: '#181B26', accent: '#363C4E' },
    { sku: '1AL-H2-S-SLV', label: 'Silver Edition', sublabel: '1AL-H2-S-SLV', color: '#CBD4DF', accent: '#F1F5F9' },
    { sku: '1ALT-H2-C-****', label: 'Custom Wood Grain (Thermo)', sublabel: '1ALT-H2-C-****', color: '#5A3A24', accent: '#8A6043' },
  ],
  [
    { sku: '1AL-VH3-BLK-V2', label: 'Standard (Silver Frame / Black Top)', sublabel: '1AL-VH3-BLK-V2', color: '#B7C1CE', accent: '#181B26' },
    { sku: '1AL-VH3-D', label: 'Deluxe (Matte Black)', sublabel: '1AL-VH3-D', color: '#181B26', accent: '#363C4E' },
    { sku: '1AL-VH3-SLV-M', label: 'Silver Edition', sublabel: '1AL-VH3-SLV-M', color: '#CBD4DF', accent: '#F1F5F9' },
  ],
  [
    { sku: '1AL-CS1-M', label: 'Standard (Brushed Silver)', sublabel: '1AL-CS1-M', color: '#B7C1CE', accent: '#EEF3F8' },
    { sku: '1AL-CS1-D', label: 'Deluxe (Matte Black)', sublabel: '1AL-CS1-D', color: '#181B26', accent: '#363C4E' },
  ],
  [
    { sku: '1AL-CS2', label: 'Standard (Brushed Silver)', sublabel: '1AL-CS2', color: '#B7C1CE', accent: '#EEF3F8' },
    { sku: '1AL-CS2-D', label: 'Deluxe (Matte Black)', sublabel: '1AL-CS2-D', color: '#181B26', accent: '#363C4E' },
  ],
  [
    { sku: '1AL-DIG-CS2', label: 'Standard (Brushed Silver)', sublabel: '1AL-DIG-CS2', color: '#B7C1CE', accent: '#EEF3F8' },
    { sku: '1AL-DIG-CS2-D', label: 'Deluxe (Matte Black)', sublabel: '1AL-DIG-CS2-D', color: '#181B26', accent: '#363C4E' },
  ],
  [
    { sku: '1AL-H2W-SLV-V2', label: 'Standard (Brushed Silver)', sublabel: '1AL-H2W-SLV-V2', color: '#B7C1CE', accent: '#EEF3F8' },
    { sku: '1AL-H2W-BLK', label: 'Deluxe (Matte Black)', sublabel: '1AL-H2W-BLK', color: '#181B26', accent: '#363C4E' },
  ],
  [
    { sku: '1AL-H2W-M-SLV-V2', label: 'Standard (Brushed Silver)', sublabel: '1AL-H2W-M-SLV-V2', color: '#B7C1CE', accent: '#EEF3F8' },
    { sku: '1AL-H2W-M-BLK', label: 'Deluxe (Matte Black)', sublabel: '1AL-H2W-M-BLK', color: '#181B26', accent: '#363C4E' },
  ],
  [
    { sku: '1AL-DIG-H2W', label: 'Standard (Brushed Silver)', sublabel: '1AL-DIG-H2W', color: '#B7C1CE', accent: '#EEF3F8' },
    { sku: '1AL-DIG-H2W-D', label: 'Deluxe (Matte Black)', sublabel: '1AL-DIG-H2W-D', color: '#181B26', accent: '#363C4E' },
  ],
  [
    { sku: '1AL-ACC-ADJ', label: 'Standard (Brushed Silver)', sublabel: '1AL-ACC-ADJ', color: '#B7C1CE', accent: '#EEF3F8' },
    { sku: '1AL-ACC-ADJ-BLK', label: 'Deluxe (Matte Black)', sublabel: '1AL-ACC-ADJ-BLK', color: '#181B26', accent: '#363C4E' },
  ],
  [
    { sku: '1AL-ADJ-STD', label: 'Standard (Silver Frame / Black Top)', sublabel: '1AL-ADJ-STD', color: '#B7C1CE', accent: '#181B26' },
    { sku: '1AL-ADJ-B', label: 'Deluxe (Matte Black)', sublabel: '1AL-ADJ-B', color: '#181B26', accent: '#363C4E' },
    { sku: '1AL-ADJ-S', label: 'Silver Edition', sublabel: '1AL-ADJ-S', color: '#CBD4DF', accent: '#F1F5F9' },
  ],
];

const PANEL_PRESETS: Record<string, PanelOption> = {
  Brushed: {
    id: 'brushed',
    label: 'Brushed Aluminum',
    kind: 'brushed',
    swatchColor: '#CFD6DF',
    deltaCad: 0,
  },
  'Black Matte': {
    id: 'black-matte',
    label: 'Matte Black Aluminum',
    kind: 'matte-black',
    swatchColor: '#1B1F2B',
    deltaCad: 120,
  },
  Frosted: {
    id: 'frosted',
    label: 'Frosted Translucent Acrylic',
    kind: 'frosted',
    swatchColor: '#DCE8F3',
    deltaCad: 165,
  },
  'Black Komotex': {
    id: 'black-komotex',
    label: 'Black Komotex Matte',
    kind: 'komotex-black',
    swatchColor: '#141720',
    deltaCad: 95,
  },
  'Grey Komotex': {
    id: 'grey-komotex',
    label: 'Grey Komotex Matte',
    kind: 'komotex-grey',
    swatchColor: '#636B78',
    deltaCad: 95,
  },
};

const WOOD_SWATCH_HEX: Record<string, string> = {
  Black: '#202125',
  'Brown Cherry': '#743C26',
  'Brown Mahogany': '#4A2A1F',
  'Clear Maple': '#D0BC9F',
  'Golden (Oak Only)': '#9E7444',
  'Gunstock Walnut': '#60442F',
  Pecan: '#8A5E3A',
  'Regency Mahogany': '#5C201A',
  Rosewood: '#401E19',
};

const WOOD_PANEL_PRESETS: PanelOption[] = WOOD_FINISHES.map((w) => ({
  id: `wood-${w.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  label: w.code ? `${w.name} (${w.code})` : w.name,
  kind: 'wood',
  swatchColor: WOOD_SWATCH_HEX[w.name] || '#60442F',
  textureImg: w.img,
  deltaCad: 0,
}));

interface BrandingOptionDef {
  id: BrandingStyleId;
  label: string;
  desc: string;
  priceCad: number;
  included?: boolean;
  matrixSource?: string;
}

function buildSkuBrandingOptions(signageEntries: MatrixEntry[]): BrandingOptionDef[] {
  if (!signageEntries || signageEntries.length === 0) return [];
  const opts: BrandingOptionDef[] = [];
  const norm = signageEntries.map((s) => ({ raw: s, low: s.option.toLowerCase() }));

  const has3d = norm.find((x) => x.low === '3d' || x.low.startsWith('3d+'));
  if (has3d) {
    opts.push({
      id: 'dimensional',
      label: 'Dimensional Logo (3D)',
      desc: 'Precision-cut raised 3D acrylic/metal letters mounted directly to the front face.',
      priceCad: 495,
      matrixSource: has3d.raw.optionSku || has3d.raw.option,
    });
  }

  const hasVinyl = norm.find((x) => x.low === 'vinyl');
  if (hasVinyl) {
    opts.push({
      id: 'vinyl-direct',
      label: 'Direct Cut Vinyl Logo',
      desc: 'Commercial-grade die-cut vinyl graphic applied flush onto the front panel.',
      priceCad: 225,
      matrixSource: hasVinyl.raw.optionSku || hasVinyl.raw.option,
    });
  }

  const plaqueEntry = norm.find(
    (x) =>
      x.low.includes('sign holder') ||
      x.low.includes('sign backer') ||
      x.low.includes('upper logo')
  );
  if (plaqueEntry) {
    const isIncluded =
      plaqueEntry.raw.status === 'Default' || plaqueEntry.raw.status === 'Included';
    opts.push({
      id: 'vinyl-acrylic',
      label: plaqueEntry.low.includes('upper logo')
        ? 'Upper Logo Plaque'
        : plaqueEntry.low.includes('sign backer')
          ? 'CS Acrylic Sign Backer'
          : 'Acrylic Sign Holder Plaque',
      desc: isIncluded
        ? 'Factory-included clear bevelled acrylic sign plaque mounted on 4 standoffs.'
        : 'Clear bevelled acrylic sign holder plaque mounted cleanly to the front panel.',
      priceCad: isIncluded ? 0 : 345,
      included: isIncluded,
      matrixSource: plaqueEntry.raw.optionSku || plaqueEntry.raw.option,
    });
  }

  const hasMag = norm.find((x) => x.low.includes('magback'));
  if (hasMag) {
    opts.push({
      id: 'vinyl-magnetic',
      label: 'Vinyl Magnetic (Magback)',
      desc: 'Flush interchangeable magnetic logo plate for rapid multi-event swaps.',
      priceCad: 265,
      matrixSource: hasMag.raw.optionSku || hasMag.raw.option,
    });
  }

  const hasFullPanel = norm.find((x) => x.low.includes('full panal') || x.low.includes('full panel'));
  if (hasFullPanel) {
    opts.push({
      id: 'vinyl-panel',
      label: 'Full Vinyl Panel Wrap',
      desc: 'Edge-to-edge full-colour architectural vinyl wrap covering the entire front panel.',
      priceCad: 420,
      matrixSource: hasFullPanel.raw.optionSku || hasFullPanel.raw.option,
    });
  }

  opts.push({
    id: 'none',
    label: 'No Signage',
    desc: 'Clean unbranded architectural front panel without logo mounting.',
    priceCad: 0,
  });

  return opts;
}

// Built-in SVG data URL sample logos for effortless live client demonstrations
function makeSampleLogoSvg(title: string, subtitle: string, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="180" viewBox="0 0 420 180">
    <rect x="16" y="16" width="388" height="148" rx="14" fill="none" stroke="${color}" stroke-width="5"/>
    <circle cx="72" cy="90" r="28" fill="${color}"/>
    <polygon points="72,72 86,102 58,102" fill="#FFFFFF"/>
    <text x="118" y="84" font-family="Montserrat, Arial, sans-serif" font-size="30" font-weight="700" fill="${color}">${title}</text>
    <text x="118" y="114" font-family="Montserrat, Arial, sans-serif" font-size="14" font-weight="600" letter-spacing="3" fill="${color}" opacity="0.82">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const SAMPLE_LOGOS = [
  {
    name: 'Summit Grand Hotels',
    url: makeSampleLogoSvg('SUMMIT', 'GRAND HOTELS', '#136EB4'),
  },
  {
    name: 'Civic Convention Centre',
    url: makeSampleLogoSvg('METRO', 'CONVENTION HALL', '#10112A'),
  },
  {
    name: 'Northstar Crest (White)',
    url: makeSampleLogoSvg('NORTHSTAR', 'AUDIO VISUAL', '#F8F9FA'),
  },
];

function mapAccessoryToHotspot(entry: MatrixEntry, index: number): VisualHotspot {
  const low = entry.option.toLowerCase();
  let view: VisualiserView = 'front';
  let x = 50;
  let y = 50;
  let priceCad = 195;
  let shortLabel = entry.option.replace(/\s*\(.*?\)\s*/g, '').trim();

  if (low.includes('18.9"') || low.includes('14.37"')) {
    view = 'front';
    x = low.includes('18.9') ? 42 : 48;
    y = 17;
    priceCad = low.includes('18.9') ? 423.5 : 385;
    shortLabel = low.includes('18.9') ? '18.9" Gooseneck Mic' : '14.37" Gooseneck Mic';
  } else if (low.includes('wireless')) {
    view = 'front';
    x = 34;
    y = 22;
    priceCad = 695;
    shortLabel = 'Sennheiser Wireless Mic';
  } else if (low.includes('shock mount')) {
    view = 'top';
    x = low.includes('2 x') ? 44 : 36;
    y = 33;
    priceCad = low.includes('2 x') ? 210 : 120;
  } else if (low.includes('light')) {
    view = 'front';
    x = 64;
    y = 20;
    priceCad = low.includes('12"') ? 195 : 155;
  } else if (low.includes('grommet')) {
    view = 'top';
    x = 24;
    y = 35;
    priceCad = 65;
  } else if (low.includes('xlr')) {
    view = 'top';
    x = 74;
    y = 35;
    priceCad = 185;
  } else if (low.includes('comdoor')) {
    view = 'back';
    x = 52;
    y = 58;
    priceCad = 345;
    shortLabel = 'Locking Rear Door (Comdoor)';
  } else if (low.includes('laptop')) {
    view = 'top';
    x = 84;
    y = 54;
    priceCad = 290;
    shortLabel = 'Slide-Out Laptop Shelf';
  } else if (low.includes('road case')) {
    view = 'back';
    x = 24;
    y = 84;
    priceCad = low.includes('large') ? 1140 : 940;
  } else if (low.includes('shroud')) {
    view = 'front';
    x = 76;
    y = 80;
    priceCad = 220;
    shortLabel = 'Custom Protective Shroud';
  } else if (low.includes('mic holder')) {
    view = 'top';
    x = 60;
    y = 35;
    priceCad = 95;
  } else {
    view = index % 2 === 0 ? 'front' : 'back';
    x = 30 + ((index * 17) % 42);
    y = 40 + ((index * 13) % 38);
  }

  let category: VisualHotspot['category'] = 'power';
  if (low.includes('18.9"') || low.includes('14.37"') || low.includes('wireless') || low.includes('shock mount') || low.includes('xlr') || low.includes('mic')) {
    category = 'mic';
  } else if (low.includes('light') || low.includes('led')) {
    category = 'light';
  } else if (low.includes('grommet') || low.includes('power') || low.includes('usb') || low.includes('hdmi')) {
    category = 'power';
  } else if (low.includes('laptop') || low.includes('shelf') || low.includes('cup')) {
    category = 'shelf';
  } else if (low.includes('comdoor') || low.includes('door') || low.includes('lock')) {
    category = 'door';
  } else if (low.includes('road case') || low.includes('shroud') || low.includes('cover')) {
    category = 'case';
  } else if (low.includes('caster') || low.includes('wheel')) {
    category = 'wheels';
  }

  return {
    id: `${entry.optionSku || 'acc'}-${index}-${shortLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    optionName: entry.option,
    shortLabel,
    optionSku: entry.optionSku,
    category,
    priceCad: entry.status === 'Included' ? 0 : priceCad,
    view,
    x,
    y,
    included: entry.status === 'Included',
    detail: entry.note || `Factory-installed ${entry.option} (${entry.optionSku || 'Podium Pros OEM'}).`,
  };
}

const STEPS = [
  { short: 'Model', full: 'Choose Your Podium' },
  { short: 'Finishes', full: 'Finishes & Panel' },
  { short: 'Logo', full: 'Logo & Branding' },
  { short: 'Accessories', full: 'Accessories' },
  { short: 'Quote', full: 'Review & Quote' },
] as const;

type CatalogCategoryFilter = 'all' | 'aluminum' | 'wood' | 'acrylic' | 'digital' | 'accessible';

function parseCategoryParam(raw: string | null): CatalogCategoryFilter | null {
  const val = (raw || '').toLowerCase().trim();
  if (
    val === 'aluminum' ||
    val === 'wood' ||
    val === 'acrylic' ||
    val === 'digital' ||
    val === 'accessible'
  ) {
    return val;
  }
  return null;
}

function getDefaultProductForCategory(cat: CatalogCategoryFilter | null) {
  if (cat === 'aluminum') {
    return (
      PRODUCTS.find((p) => p.sku === '1AL-H2-D') ||
      PRODUCTS.find((p) => p.material === 'aluminum') ||
      PRODUCTS[0]
    );
  }
  if (cat === 'wood') {
    return (
      PRODUCTS.find((p) => p.sku === '1W-EMP') ||
      PRODUCTS.find((p) => p.material === 'wood') ||
      PRODUCTS[0]
    );
  }
  if (cat === 'acrylic') {
    return PRODUCTS.find((p) => p.material === 'acrylic') || PRODUCTS[0];
  }
  if (cat === 'digital') {
    return PRODUCTS.find((p) => p.digital) || PRODUCTS[0];
  }
  if (cat === 'accessible') {
    return PRODUCTS.find((p) => p.accessible) || PRODUCTS[0];
  }
  return PRODUCTS.find((p) => p.sku === '1AL-H2-D') || PRODUCTS[0];
}

function parseStepParam(raw: string | null): number {
  const val = (raw || '').toLowerCase().trim();
  if (val === 'finish') return 1;
  if (val === 'logo' || val === 'branding' || val === 'signage') return 2;
  if (val === 'accessories') return 3;
  if (val === 'quote') return 4;
  return 0;
}

export const ConfiguratorPage: React.FC = () => {
  const { searchParams, currency, addToCart, addSavedQuote, showToast } = useApp();
  const getCanvasPngRef = useRef<() => string | null>(() => null);

  const initialSku = searchParams.get('model');
  const initialCategory = parseCategoryParam(searchParams.get('category'));
  const initialStep = parseStepParam(searchParams.get('step'));
  const initialProduct =
    PRODUCTS.find((p) => p.sku === initialSku) || getDefaultProductForCategory(initialCategory);

  const [step, setStep] = useState(initialStep);
  const [selectedSku, setSelectedSku] = useState(initialProduct.sku);
  const [showModelPicker, setShowModelPicker] = useState<boolean>(() => !initialSku);
  const [catalogFilter, setCatalogFilter] = useState<CatalogCategoryFilter>(
    initialCategory || 'all'
  );
  const [catalogSearch, setCatalogSearch] = useState('');

  // Keep configurator in sync when navigating from mega menu / collection links while already on /configure/
  const searchKey = searchParams.toString();
  const prevSearchKeyRef = useRef(searchKey);
  useEffect(() => {
    if (prevSearchKeyRef.current === searchKey) return;
    prevSearchKeyRef.current = searchKey;

    const nextSku = searchParams.get('model');
    const nextCat = parseCategoryParam(searchParams.get('category'));
    const nextStep = parseStepParam(searchParams.get('step'));

    if (nextCat) {
      setCatalogFilter(nextCat);
      setCatalogSearch('');
      setShowModelPicker(!nextSku);
    } else if (!nextSku) {
      setCatalogFilter('all');
    }

    if (nextSku) {
      const matched = PRODUCTS.find((p) => p.sku === nextSku);
      if (matched) {
        setSelectedSku(matched.sku);
        setShowModelPicker(false);
      }
    } else if (nextCat) {
      const catProd = getDefaultProductForCategory(nextCat);
      setSelectedSku(catProd.sku);
    }

    setStep(nextStep);
  }, [searchKey, searchParams]);

  // Visualiser state
  const [view, setView] = useState<VisualiserView>('front');
  const [extrusion, setExtrusion] = useState<ExtrusionOption>(EXTRUSION_OPTIONS[0]);
  const [selectedPanelId, setSelectedPanelId] = useState<string>('brushed');
  const [brandingStyle, setBrandingStyle] = useState<BrandingStyleId>('dimensional');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoFileName, setLogoFileName] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [logoScale, setLogoScale] = useState<number>(1);
  const [logoOffsetY, setLogoOffsetY] = useState<number>(0);

  // Accessories & Hotspots
  const [selectedAccIds, setSelectedAccIds] = useState<string[]>([]);
  const [focusedHotspot, setFocusedHotspot] = useState<VisualHotspot | null>(null);

  // Step 5 Quote form
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [orgName, setOrgName] = useState('');
  const [projectNotes, setProjectNotes] = useState('');
  const [confirmedQuoteId, setConfirmedQuoteId] = useState<string | null>(null);

  const product = useMemo(
    () => PRODUCTS.find((p) => p.sku === selectedSku) || PRODUCTS[0],
    [selectedSku]
  );

  const skuMatrix: SkuMatrix = MATRIX[product.sku] || {
    frontPanels: [],
    accessories: [],
    signage: [],
    packaging: [],
    styles: [],
  };

  // Filtered list of ALL 43 catalog podiums
  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (catalogFilter === 'aluminum' && p.material !== 'aluminum') return false;
      if (catalogFilter === 'wood' && p.material !== 'wood') return false;
      if (catalogFilter === 'acrylic' && p.material !== 'acrylic') return false;
      if (catalogFilter === 'digital' && !p.digital) return false;
      if (catalogFilter === 'accessible' && !p.accessible) return false;
      if (q && !`${p.name} ${p.sku} ${p.tag}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [catalogFilter, catalogSearch]);

  // Real catalog finish family for this SKU (only shows true sibling editions in Podium Pros' catalog!)
  const finishFamily = useMemo(
    () => MODEL_FINISH_FAMILIES.find((fam) => fam.some((v) => v.sku === product.sku)) || null,
    [product.sku]
  );

  const isThermoWoodSku = product.sku.toUpperCase().includes('1ALT');

  // Strict SKU-matrix Front Panel / Wood Stain options (ZERO unverified extras!)
  const availablePanels: PanelOption[] = useMemo(() => {
    if (product.material === 'wood') {
      // "Golden (Oak Only)" is strictly for Collegiate Solid Oak (1W-COLOAK)
      return product.sku.toUpperCase() === '1W-COLOAK'
        ? WOOD_PANEL_PRESETS
        : WOOD_PANEL_PRESETS.filter((w) => !w.label.toLowerCase().includes('oak only'));
    }

    if (product.material === 'acrylic') {
      return [
        {
          id: 'clear',
          label: 'Crystal Clear Cast Acrylic',
          kind: 'clear',
          swatchColor: '#EEF6FF',
          deltaCad: 0,
        },
      ];
    }

    // Aluminum / Digital / Accessible: strictly driven by configurator-matrix.json frontPanels ONLY
    return skuMatrix.frontPanels
      .map((fp): PanelOption | null => {
        const preset = PANEL_PRESETS[fp.option];
        if (!preset) return null;
        return {
          ...preset,
          optionSku: fp.optionSku,
          deltaCad: fp.status === 'Default' || fp.status === 'Included' ? 0 : preset.deltaCad,
        };
      })
      .filter((x): x is PanelOption => x !== null);
  }, [skuMatrix.frontPanels, product.material, product.sku]);

  // Fallback chassis panel only for rendering panel-less models (e.g. Octopod, H2W Digital, Water Table)
  const fallbackChassisPanel: PanelOption = useMemo(() => {
    const skuUp = product.sku.toUpperCase();
    const isBlackEdition =
      product.name.toLowerCase().includes('deluxe') ||
      skuUp.endsWith('-D') ||
      skuUp.endsWith('-BLK');
    return isBlackEdition
      ? { ...PANEL_PRESETS['Black Matte'], label: 'Matte Black Chassis (Factory Standard)', deltaCad: 0 }
      : { ...PANEL_PRESETS.Brushed, label: 'Brushed Aluminum Chassis (Factory Standard)', deltaCad: 0 };
  }, [product.sku, product.name]);

  const activeFrontPanel =
    availablePanels.find((p) => p.id === selectedPanelId) ||
    availablePanels[0] ||
    fallbackChassisPanel;

  // Strict SKU-matrix Signage / Branding options ONLY
  const availableBrandingStyles = useMemo(
    () => buildSkuBrandingOptions(skuMatrix.signage),
    [skuMatrix.signage]
  );

  // Build SKU-specific Hotspots from Kevin's matrix
  const hotspots: VisualHotspot[] = useMemo(() => {
    return skuMatrix.accessories.map((entry, idx) => mapAccessoryToHotspot(entry, idx));
  }, [skuMatrix.accessories]);

  // Reset defaults cleanly whenever switching between any of the 43 podiums so every option obeys the matrix
  useEffect(() => {
    const skuUp = product.sku.toUpperCase();
    const nameLow = product.name.toLowerCase();
    const isDeluxeBlack =
      nameLow.includes('deluxe') ||
      skuUp.endsWith('-D') ||
      skuUp.endsWith('-B') ||
      skuUp === '1AL-H2W-BLK' ||
      skuUp === '1AL-H2W-M-BLK' ||
      skuUp === '1AL-ACC-ADJ-BLK';

    if (skuUp.includes('1ALT')) {
      setExtrusion(EXTRUSION_OPTIONS[2]); // Thermo Walnut default
    } else if (product.material === 'wood') {
      setExtrusion(skuUp === '1WEXNOAD' ? EXTRUSION_OPTIONS[0] : EXTRUSION_OPTIONS[2]);
    } else if (isDeluxeBlack) {
      setExtrusion(EXTRUSION_OPTIONS[0]); // Matte Black Extrusion
    } else {
      setExtrusion(EXTRUSION_OPTIONS[1]); // Brushed Silver Extrusion
    }

    // Pick exact matrix Default panel (or authentic default wood stain / clear acrylic)
    const defPanel = skuMatrix.frontPanels.find((f) => f.status === 'Default');
    if (product.material === 'wood') {
      if (skuUp === '1WEXNOAD') setSelectedPanelId(WOOD_PANEL_PRESETS[3].id); // Clear Maple
      else if (skuUp === '1WEXAD') setSelectedPanelId(WOOD_PANEL_PRESETS[2].id); // Brown Mahogany
      else if (skuUp === '1W-COLOAK') setSelectedPanelId(WOOD_PANEL_PRESETS[4].id); // Golden Oak
      else if (skuUp === '1W-EMP') setSelectedPanelId(WOOD_PANEL_PRESETS[5].id); // Gunstock Walnut
      else if (skuUp === '1W-CONC') setSelectedPanelId(WOOD_PANEL_PRESETS[2].id); // Brown Mahogany
      else setSelectedPanelId(WOOD_PANEL_PRESETS[0].id); // Black Stain
    } else if (product.material === 'acrylic') {
      setSelectedPanelId('clear');
    } else if (defPanel && PANEL_PRESETS[defPanel.option]) {
      setSelectedPanelId(PANEL_PRESETS[defPanel.option].id);
    } else if (availablePanels[0]) {
      setSelectedPanelId(availablePanels[0].id);
    } else {
      setSelectedPanelId(fallbackChassisPanel.id);
    }

    // Lock branding style to first matrix-compatible option for this SKU (or 'none' if none supported)
    const firstAllowedBranding = availableBrandingStyles[0]?.id || 'none';
    setBrandingStyle(firstAllowedBranding);

    // Auto-select Included accessories & reset custom selections
    const includedIds = hotspots.filter((h) => h.included).map((h) => h.id);
    setSelectedAccIds(includedIds);
    setFocusedHotspot(hotspots[0] || null);
    setView('front');
    setConfirmedQuoteId(null);
  }, [product.sku]);

  const toggleHotspot = (hs: VisualHotspot) => {
    setFocusedHotspot(hs);
    if (hs.view !== view) setView(hs.view);
    if (hs.included) return;
    setSelectedAccIds((prev) =>
      prev.includes(hs.id) ? prev.filter((x) => x !== hs.id) : [...prev, hs.id]
    );
  };

  // Packaging rule from Kevin's matrix: Crate required unless Road Case is ordered
  const hasRoadCase = hotspots.some(
    (h) => selectedAccIds.includes(h.id) && h.optionName.toLowerCase().includes('road case')
  );
  const requiresCrate =
    !hasRoadCase &&
    skuMatrix.packaging.some(
      (pkg) => pkg.option.toLowerCase().includes('crate') && pkg.status === 'Required'
    );
  const crateFeeCad = requiresCrate ? 245 : 0;

  // Pricing calculation
  const baseCad = product.priceCad ?? 2250;
  const activeBrandingObj =
    availableBrandingStyles.find((b) => b.id === brandingStyle) ||
    availableBrandingStyles[0] || {
      id: 'none' as BrandingStyleId,
      label: product.digital ? '4K Commercial Display Branding' : 'No Signage',
      desc: '',
      priceCad: 0,
    };
  const brandingObj = activeBrandingObj;
  const brandingCad =
    !product.digital && logoDataUrl && availableBrandingStyles.length > 0
      ? activeBrandingObj.priceCad
      : 0;
  const selectedHotspots = hotspots.filter((h) => selectedAccIds.includes(h.id) || h.included);
  const accessoriesCad = selectedHotspots.reduce((sum, h) => sum + h.priceCad, 0);
  const estimatedCad =
    baseCad + extrusion.deltaCad + activeFrontPanel.deltaCad + brandingCad + accessoriesCad + crateFeeCad;

  // Strict JPEG/PNG logo upload validation (per 01-BUILD-SPEC §7 & 02-CLIENT-COMMITMENTS)
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogoError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setLogoError('JPEG and PNG files only. SVG and other vector files are not accepted here.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setLogoError('File size must be under 10 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLogoDataUrl(String(reader.result));
      setLogoFileName(file.name);
      setView('front');
      showToast(`Logo "${file.name}" applied directly onto ${product.name}`);
    };
    reader.readAsDataURL(file);
  };

  const displayExtrusion: ExtrusionOption = useMemo(() => {
    if (product.material === 'acrylic') {
      return { ...extrusion, label: 'Polished Clear Acrylic' };
    }
    if (product.material === 'wood') {
      return {
        ...extrusion,
        label:
          product.sku.toUpperCase() === '1WEXNOAD' && extrusion.id === 'black'
            ? 'Matte Black Trim Accent'
            : 'Solid Hardwood Cabinetry',
      };
    }
    return extrusion;
  }, [product.material, product.sku, extrusion]);

  const finishSummaryLabel =
    product.material === 'acrylic'
      ? activeFrontPanel.label
      : product.material === 'wood'
        ? `${activeFrontPanel.label} · ${displayExtrusion.label}`
        : availablePanels.length === 0
          ? displayExtrusion.label
          : `${displayExtrusion.label} / ${activeFrontPanel.label}`;

  const brandingActive =
    Boolean(logoDataUrl) &&
    (product.digital || (availableBrandingStyles.length > 0 && brandingStyle !== 'none'));

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = addSavedQuote({
      modelName: `${product.name} (${product.sku})`,
      finish: finishSummaryLabel,
      accessories: selectedHotspots.map((h) => h.shortLabel),
      estimatedCad,
    });
    setConfirmedQuoteId(saved.id);
    showToast(`Proposal ${saved.id} generated and sent to our team`);
  };

  const handleDirectPurchaseCart = () => {
    const mockupDataUrl = getCanvasPngRef.current();
    addToCart({
      key: `${product.sku}-${extrusion.id}-${activeFrontPanel.id}-${brandingStyle}-${selectedAccIds.sort().join(',')}`,
      id: product.id,
      sku: product.sku,
      name: `${product.name} (Configured)`,
      tag: product.tag,
      href: product.href,
      image: mockupDataUrl || product.image?.url || null,
      priceCad: estimatedCad,
      finish: `${finishSummaryLabel}${brandingActive && logoFileName ? ` · ${brandingObj.label}` : ''}`,
      notes: selectedHotspots.map((h) => h.shortLabel).join(', '),
    });
  };

  const baseImgUrl = getPrimaryProductPhoto(product);
  const realPhotos = useMemo(() => getProductRealPhotos(product), [product]);

  const openLiveChat = () => {
    window.dispatchEvent(new CustomEvent('pp:open-chat'));
  };

  const handleDownloadMockup = (filename?: string) => {
    const url = getCanvasPngRef.current();
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `podium-pros-${product.sku.toLowerCase()}.png`;
    a.click();
  };

  const logoPositionLabel =
    logoOffsetY > 0.15 ? 'Higher' : logoOffsetY < -0.15 ? 'Lower' : 'Centered';

  return (
    <div style={{ paddingTop: 'var(--pp-header-h)' }} className="bg-[#F8F9FA] min-h-screen">
      {/* Clean Top Progress Header */}
      <section className="bg-white border-b border-[#D8E0EA] pp-inset py-4 sm:py-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold text-[#10112A] leading-tight truncate">
                {product.name}{' '}
                <span className="font-mono text-xs sm:text-sm font-medium text-[#10112A]/50 align-middle">
                  {product.sku}
                </span>
              </h1>
            </div>

            <button
              type="button"
              onClick={openLiveChat}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D8E0EA] bg-[#F8F9FA] text-xs sm:text-sm font-semibold text-[#136EB4] hover:border-[#2490E3] hover:bg-[#EEF2F6] transition-colors cursor-pointer shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              Need help? Chat
            </button>
          </div>

          {/* Clean Numbered 5-Step Progress Track */}
          <nav aria-label="Configurator steps" className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {STEPS.map((s, idx) => {
              const active = idx === step;
              const completed = idx < step;
              return (
                <button
                  key={s.short}
                  type="button"
                  onClick={() => setStep(idx)}
                  className={`group flex items-center justify-center sm:justify-start gap-2 px-2 sm:px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#136EB4] text-white border-[#136EB4] shadow-sm'
                      : completed
                        ? 'bg-[#EEF5FC] text-[#136EB4] border-[#C6DFF5] hover:border-[#136EB4]'
                        : 'bg-[#F8F9FA] text-[#10112A]/70 border-[#D8E0EA] hover:border-[#2490E3] hover:text-[#10112A]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-white text-[#136EB4]'
                        : completed
                          ? 'bg-[#136EB4] text-white'
                          : 'bg-[#D8E0EA]/80 text-[#10112A]/70'
                    }`}
                  >
                    {completed ? <Check className="w-3 h-3" /> : idx + 1}
                  </span>
                  <span className="hidden sm:inline text-xs md:text-sm font-semibold truncate">
                    {s.short}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Main Split Workspace */}
      <section className="pp-inset py-[clamp(20px,2.8vw,40px)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1.12fr_1fr] gap-6 lg:gap-8 items-start">
          {/* LEFT: Clean Sticky 3D Stage Only */}
          <div className="lg:sticky lg:top-[calc(var(--pp-header-h)+20px)]">
            <PodiumVisualiser3D
              sku={product.sku}
              productName={product.name}
              productImageUrl={baseImgUrl}
              productPhotos={realPhotos}
              materialCategory={
                product.material === 'wood'
                  ? 'wood'
                  : product.material === 'acrylic'
                    ? 'acrylic'
                    : 'aluminum'
              }
              view={view}
              onViewChange={setView}
              extrusion={displayExtrusion}
              frontPanel={activeFrontPanel}
              brandingStyle={brandingStyle}
              logoDataUrl={brandingActive ? logoDataUrl : null}
              logoScale={logoScale}
              logoOffsetY={logoOffsetY}
              hotspots={hotspots}
              selectedAccessoryIds={selectedAccIds}
              showHotspots={false}
              activeStep={step}
              onHotspotClick={toggleHotspot}
              onRegisterExport={(getter) => {
                getCanvasPngRef.current = getter;
              }}
            />
          </div>

          {/* RIGHT: Crisp White Step Card + Unified Sticky Bottom Bar */}
          <div className="bg-white pp-radius border border-[#D8E0EA] shadow-sm flex flex-col">
            <div className="p-[clamp(20px,2.5vw,36px)]">
              {/* ================= STEP 1: CHOOSE YOUR PODIUM ================= */}
              {step === 0 && (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#136EB4]">
                      Step 1 of 5
                    </p>
                    <h2 className="text-pp-30 font-semibold text-[#10112A] mt-0.5">
                      Choose Your Podium
                    </h2>
                  </div>

                  {/* Active Selected Podium Card */}
                  <div className="p-4 sm:p-5 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] space-y-3">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-white border border-[#D8E0EA]/80 p-1.5 flex items-center justify-center shrink-0">
                        <img
                          src={baseImgUrl}
                          alt={product.name}
                          className="max-h-full max-w-full w-auto object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-base font-semibold text-[#10112A] leading-snug">
                              {product.name}
                            </p>
                            <p className="text-xs text-[#10112A]/60 mt-0.5">
                              {product.tag} · <span className="font-mono">{product.sku}</span>
                            </p>
                          </div>
                          <span className="text-sm font-bold text-[#136EB4] tabular-nums shrink-0">
                            {formatMoney(convertPrice(baseCad, currency), currency)}
                          </span>
                        </div>
                        <p className="text-sm text-[#10112A]/75 leading-relaxed mt-2">
                          {product.summary}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#D8E0EA]/80 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-[#10112A]/60 truncate">
                        {product.highlights.slice(0, 3).join(' · ')}
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowModelPicker((o) => !o)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#136EB4] hover:text-[#2490E3] cursor-pointer shrink-0"
                      >
                        {showModelPicker ? (
                          <>
                            Hide Catalog
                            <ChevronUp className="w-4 h-4" />
                          </>
                        ) : (
                          <>
                            Change Model ({PRODUCTS.length})
                            <ChevronDown className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Collapsible Full Catalog Picker */}
                  {showModelPicker && (
                    <div className="space-y-3 pt-1">
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            { id: 'all', label: `All (${PRODUCTS.length})` },
                            { id: 'aluminum', label: 'Aluminum' },
                            { id: 'wood', label: 'Wood' },
                            { id: 'acrylic', label: 'Acrylic' },
                            { id: 'digital', label: 'Digital' },
                            { id: 'accessible', label: 'Accessible' },
                          ] as const
                        ).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setCatalogFilter(f.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              catalogFilter === f.id
                                ? 'bg-[#10112A] text-white'
                                : 'bg-[#EEF2F6] text-[#10112A]/80 hover:bg-[#D8E0EA]/70'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#10112A]/45" />
                        <input
                          type="search"
                          value={catalogSearch}
                          onChange={(e) => setCatalogSearch(e.target.value)}
                          placeholder="Search models (e.g. VH1, H2 Deluxe, Acrylic, Digital)..."
                          className="w-full h-10 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] pl-10 pr-4 text-sm focus:border-[#2490E3] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[320px] overflow-y-auto pr-1">
                        {filteredCatalog.map((m) => {
                          const selected = m.sku === product.sku;
                          return (
                            <button
                              key={m.sku}
                              type="button"
                              onClick={() => setSelectedSku(m.sku)}
                              className={`text-left p-3 rounded-xl transition-all cursor-pointer flex items-center gap-3 ${
                                selected
                                  ? 'bg-[#EEF5FC] ring-2 ring-[#136EB4]'
                                  : 'bg-[#F8F9FA] border border-[#D8E0EA] hover:border-[#2490E3]'
                              }`}
                            >
                              <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center p-1 shrink-0 border border-[#D8E0EA]/60">
                                <img
                                  src={getPrimaryProductPhoto(m)}
                                  alt={m.name}
                                  className="max-h-full max-w-full w-auto object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#10112A] leading-snug line-clamp-2">
                                  {m.name}
                                </p>
                                <p className="text-xs font-semibold text-[#136EB4] mt-0.5 tabular-nums">
                                  {m.priceCad != null
                                    ? formatMoney(convertPrice(m.priceCad, currency), currency)
                                    : 'Custom Quote'}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ================= STEP 2: FINISH & PANEL ================= */}
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#136EB4]">
                      Step 2 of 5
                    </p>
                    <h2 className="text-pp-30 font-semibold text-[#10112A] mt-0.5">
                      {product.material === 'wood'
                        ? 'Hardwood Stain & Trim'
                        : product.material === 'acrylic'
                          ? 'Acrylic Finish'
                          : 'Frame & Front Panel'}
                    </h2>
                    <p className="mt-1 text-sm text-[#10112A]/70">
                      Available finishes for {product.name}.
                    </p>
                  </div>

                  {/* Frame / Finish Variant Section */}
                  {product.material === 'acrylic' ? (
                    <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] flex items-center gap-3.5">
                      <span
                        className="w-10 h-10 rounded-full border border-[#136EB4]/30 shrink-0"
                        style={{ background: 'linear-gradient(135deg, #FFFFFF 0%, #DCEEFF 60%, #F8FBFF 100%)' }}
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#10112A]">
                          Crystal Clear Cast Acrylic · Standard
                        </p>
                        <p className="text-xs text-[#10112A]/70 mt-0.5">
                          Optical-grade clear acrylic construction with polished bevelled edges. Continue to add your logo or accessories.
                        </p>
                      </div>
                    </div>
                  ) : product.material === 'wood' ? (
                    product.sku.toUpperCase() === '1WEXNOAD' && (
                      <div>
                        <h3 className="text-sm font-semibold text-[#10112A] mb-3">
                          Cabinet Accent Trim
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {[
                            { opt: EXTRUSION_OPTIONS[0], title: 'Matte Black Trim', sub: 'Black base & top accent' },
                            { opt: EXTRUSION_OPTIONS[2], title: 'Matching Wood Trim', sub: 'All-wood stained trim' },
                          ].map(({ opt, title, sub }) => {
                            const active = extrusion.id === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setExtrusion(opt)}
                                className={`flex items-center gap-3 p-3.5 rounded-xl text-left transition-all cursor-pointer ${
                                  active
                                    ? 'bg-[#EEF5FC] ring-2 ring-[#136EB4]'
                                    : 'bg-[#F8F9FA] border border-[#D8E0EA] hover:border-[#2490E3]'
                                }`}
                              >
                                <span
                                  className="w-9 h-9 rounded-full border border-black/15 shrink-0"
                                  style={{
                                    background: `linear-gradient(135deg, ${opt.color} 0%, ${opt.accent} 55%, ${opt.color} 100%)`,
                                  }}
                                />
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#10112A] leading-tight">{title}</p>
                                  <p className="text-xs text-[#10112A]/60 mt-0.5">{sub} · Included</p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-semibold text-[#10112A] mb-3">
                          Frame Finish
                        </h3>

                        {finishFamily ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {finishFamily.map((variant) => {
                              const active = variant.sku === product.sku;
                              const targetProd = PRODUCTS.find((p) => p.sku === variant.sku);
                              return (
                                <button
                                  key={variant.sku}
                                  type="button"
                                  onClick={() => setSelectedSku(variant.sku)}
                                  className={`flex items-center gap-3 p-3.5 rounded-xl text-left transition-all cursor-pointer ${
                                    active
                                      ? 'bg-[#EEF5FC] ring-2 ring-[#136EB4]'
                                      : 'bg-[#F8F9FA] border border-[#D8E0EA] hover:border-[#2490E3]'
                                  }`}
                                >
                                  <span
                                    className="w-9 h-9 rounded-full border border-black/15 shrink-0"
                                    style={{
                                      background: `linear-gradient(135deg, ${variant.color} 0%, ${variant.accent} 65%, ${variant.color} 100%)`,
                                    }}
                                  />
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[#10112A] leading-tight">
                                      {variant.label}
                                    </p>
                                    {targetProd?.priceCad != null && (
                                      <p className="text-xs text-[#10112A]/60 mt-0.5 tabular-nums">
                                        {formatMoney(convertPrice(targetProd.priceCad, currency), currency)}
                                      </p>
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] flex items-center gap-3">
                            <span
                              className="w-9 h-9 rounded-full border border-black/15 shrink-0"
                              style={{
                                background: `linear-gradient(135deg, ${extrusion.color} 0%, ${extrusion.accent} 55%, ${extrusion.color} 100%)`,
                              }}
                            />
                            <div>
                              <p className="text-sm font-semibold text-[#10112A]">{extrusion.label}</p>
                              <p className="text-xs text-[#10112A]/60">Standard finish for this model</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {isThermoWoodSku && (
                        <div>
                          <h3 className="text-sm font-semibold text-[#10112A] mb-2.5">
                            Woodgrain Accent Tone
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {EXTRUSION_OPTIONS.slice(2).map((opt) => {
                              const active = extrusion.id === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => setExtrusion(opt)}
                                  className={`flex items-center gap-3 p-3.5 rounded-xl text-left transition-all cursor-pointer ${
                                    active
                                      ? 'bg-[#EEF5FC] ring-2 ring-[#136EB4]'
                                      : 'bg-[#F8F9FA] border border-[#D8E0EA] hover:border-[#2490E3]'
                                  }`}
                                >
                                  <span
                                    className="w-9 h-9 rounded-full border border-black/15 shrink-0"
                                    style={{
                                      background: `linear-gradient(135deg, ${opt.color} 0%, ${opt.accent} 55%, ${opt.color} 100%)`,
                                    }}
                                  />
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[#10112A] leading-tight">
                                      {opt.label}
                                    </p>
                                    <p className="text-xs text-[#10112A]/60 mt-0.5">Included</p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Front Panel / Wood Stain Options */}
                  {product.material !== 'acrylic' && (
                    <div>
                      <h3 className="text-sm font-semibold text-[#10112A] mb-3">
                        {product.material === 'wood' ? 'Hardwood Stain' : 'Front Panel'}
                      </h3>

                      {availablePanels.length === 0 ? (
                        <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-xs text-[#10112A]/75 leading-relaxed">
                          <p className="font-semibold text-[#10112A] mb-1">
                            Integrated Front Construction
                          </p>
                          {product.digital
                            ? 'This model features a dedicated commercial 4K portrait display across the front face.'
                            : product.sku.toUpperCase().includes('OCTO')
                              ? 'The Octopod features a solid split-aluminum central column.'
                              : 'This model ships in its standard aluminum configuration.'}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {availablePanels.map((pan) => {
                            const active = activeFrontPanel.id === pan.id;
                            return (
                              <button
                                key={pan.id}
                                type="button"
                                onClick={() => {
                                  setSelectedPanelId(pan.id);
                                  setView('front');
                                }}
                                className={`flex items-center gap-3 p-3.5 rounded-xl text-left transition-all cursor-pointer ${
                                  active
                                    ? 'bg-[#EEF5FC] ring-2 ring-[#136EB4]'
                                    : 'bg-[#F8F9FA] border border-[#D8E0EA] hover:border-[#2490E3]'
                                }`}
                              >
                                {pan.textureImg ? (
                                  <img
                                    src={pan.textureImg}
                                    alt={pan.label}
                                    className="w-9 h-9 rounded-full object-cover border border-black/15 shrink-0"
                                  />
                                ) : (
                                  <span
                                    className="w-9 h-9 rounded-full border border-black/15 shrink-0"
                                    style={{ backgroundColor: pan.swatchColor }}
                                  />
                                )}
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#10112A] leading-tight">
                                    {pan.label}
                                  </p>
                                  <p className="text-xs text-[#10112A]/60 mt-0.5 tabular-nums">
                                    {pan.deltaCad === 0
                                      ? 'Included'
                                      : `+${formatMoney(convertPrice(pan.deltaCad, currency), currency)}`}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ================= STEP 3: LOGO & BRANDING ================= */}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#136EB4]">
                      Step 3 of 5
                    </p>
                    <h2 className="text-pp-30 font-semibold text-[#10112A] mt-0.5">
                      Logo &amp; Branding
                    </h2>
                    <p className="mt-1 text-sm text-[#10112A]/70 leading-relaxed">
                      {product.digital
                        ? 'Upload a JPEG or PNG logo to preview it live on the 4K front display.'
                        : availableBrandingStyles.length > 0
                          ? 'Choose a signage style and upload your logo to preview size and placement.'
                          : `Front signage is not available on ${product.name}.`}
                    </p>
                  </div>

                  {product.digital ? (
                    <div className="p-4 rounded-xl bg-[#EEF5FC] border border-[#C6DFF5] flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#10112A]">
                          4K Commercial Digital Display
                        </p>
                        <p className="text-xs text-[#10112A]/70 mt-0.5">
                          Update logos and event graphics anytime via HDMI or USB-C.
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#136EB4] shrink-0">Included</span>
                    </div>
                  ) : availableBrandingStyles.length === 0 ? (
                    <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm text-[#10112A]/80 leading-relaxed">
                      <p className="font-semibold text-[#10112A] mb-1">
                        Unbranded Design
                      </p>
                      <p className="text-xs text-[#10112A]/70">
                        {product.name} is designed without front-panel signage. Continue to Accessories or Review &amp; Quote.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <h3 className="text-sm font-semibold text-[#10112A]">
                        Signage Style
                      </h3>
                      {availableBrandingStyles.map((st) => {
                        const active = brandingStyle === st.id;
                        const photo = BRANDING_STYLE_PHOTOS[st.id];
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              setBrandingStyle(st.id);
                              setView('front');
                            }}
                            className={`w-full text-left p-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-between gap-3 ${
                              active
                                ? 'bg-[#EEF5FC] ring-2 ring-[#136EB4]'
                                : 'bg-[#F8F9FA] border border-[#D8E0EA] hover:border-[#2490E3]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {photo && (
                                <div className="w-12 h-12 rounded-lg bg-white border border-[#D8E0EA]/70 overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                                  <img
                                    src={photo.url}
                                    alt={photo.alt}
                                    className="w-full h-full object-cover rounded"
                                  />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#10112A]">{st.label}</p>
                                <p className="text-xs text-[#10112A]/65 mt-0.5 leading-snug">{st.desc}</p>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-[#136EB4] tabular-nums shrink-0">
                              {st.included
                                ? 'Included'
                                : st.priceCad === 0
                                  ? '$0'
                                  : `+${formatMoney(convertPrice(st.priceCad, currency), currency)}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* JPEG / PNG Upload + Resize & Vertical Placement Controls */}
                  {(product.digital || (availableBrandingStyles.length > 0 && brandingStyle !== 'none')) && (
                    <div className="space-y-4">
                      <div>
                        <label className="block border-2 border-dashed border-[#136EB4]/40 hover:border-[#2490E3] bg-[#F8F9FA] rounded-xl p-5 text-center cursor-pointer transition-colors">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                            onChange={handleLogoUpload}
                            className="sr-only"
                          />
                          <Upload className="w-7 h-7 text-[#136EB4] mx-auto mb-1.5" />
                          <p className="text-sm font-semibold text-[#10112A]">
                            {logoFileName ? `Replace Logo (${logoFileName})` : 'Upload Your Logo (JPEG or PNG)'}
                          </p>
                          <p className="text-xs text-[#10112A]/60 mt-1">
                            Max 10 MB · PNG with transparent background works best
                          </p>
                        </label>
                        {logoError && <p className="text-xs text-red-600 font-semibold mt-2">{logoError}</p>}
                      </div>

                      {logoDataUrl ? (
                        <div className="space-y-3">
                          {/* Active Logo Strip */}
                          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA]">
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={logoDataUrl}
                                alt="Applied logo"
                                className="w-11 h-11 object-contain rounded-lg bg-white border border-[#D8E0EA]/70 p-1"
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#10112A] truncate">
                                  {logoFileName}
                                </p>
                                <p className="text-xs text-[#136EB4]">
                                  {brandingObj.label}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setLogoDataUrl(null);
                                setLogoFileName(null);
                                setLogoScale(1);
                                setLogoOffsetY(0);
                              }}
                              aria-label="Remove logo"
                              className="w-8 h-8 rounded-lg hover:bg-[#EEF2F6] flex items-center justify-center text-[#10112A]/60 hover:text-red-600 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Compact Logo Resize & Vertical Placement Sliders */}
                          <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] space-y-4">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#10112A] flex items-center gap-1.5">
                                <SlidersHorizontal className="w-3.5 h-3.5 text-[#136EB4]" />
                                Adjust Logo Placement
                              </span>
                              {(logoScale !== 1 || logoOffsetY !== 0) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setLogoScale(1);
                                    setLogoOffsetY(0);
                                  }}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#136EB4] hover:text-[#2490E3] cursor-pointer"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  Reset
                                </button>
                              )}
                            </div>

                            <div className="space-y-3">
                              <div>
                                <div className="flex items-center justify-between text-xs mb-1.5">
                                  <label htmlFor="pp-logo-size" className="font-medium text-[#10112A]/80">
                                    Logo Size
                                  </label>
                                  <span className="font-semibold text-[#136EB4] tabular-nums">
                                    {Math.round(logoScale * 100)}%
                                  </span>
                                </div>
                                <input
                                  id="pp-logo-size"
                                  type="range"
                                  min={0.55}
                                  max={1.45}
                                  step={0.05}
                                  value={logoScale}
                                  onChange={(e) => {
                                    setLogoScale(parseFloat(e.target.value));
                                    setView('front');
                                  }}
                                  className="w-full accent-[#136EB4] cursor-pointer"
                                />
                              </div>

                              <div>
                                <div className="flex items-center justify-between text-xs mb-1.5">
                                  <label htmlFor="pp-logo-height" className="font-medium text-[#10112A]/80">
                                    Vertical Position
                                  </label>
                                  <span className="font-semibold text-[#136EB4]">
                                    {logoPositionLabel}
                                  </span>
                                </div>
                                <input
                                  id="pp-logo-height"
                                  type="range"
                                  min={-1}
                                  max={1}
                                  step={0.05}
                                  value={logoOffsetY}
                                  onChange={(e) => {
                                    setLogoOffsetY(parseFloat(e.target.value));
                                    setView('front');
                                  }}
                                  className="w-full accent-[#136EB4] cursor-pointer"
                                />
                                <div className="flex justify-between text-[11px] text-[#10112A]/50 mt-0.5">
                                  <span>Lower</span>
                                  <span>Center</span>
                                  <span>Higher</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-xs font-medium text-[#10112A]/65 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-[#136EB4]" />
                            Or preview with a sample logo:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {SAMPLE_LOGOS.map((sample) => (
                              <button
                                key={sample.name}
                                type="button"
                                onClick={() => {
                                  setLogoDataUrl(sample.url);
                                  setLogoFileName(`${sample.name}.png`);
                                  setLogoScale(1);
                                  setLogoOffsetY(0);
                                  setView('front');
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#F8F9FA] border border-[#D8E0EA] hover:border-[#2490E3] text-xs font-semibold text-[#136EB4] cursor-pointer"
                              >
                                {sample.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ================= STEP 4: ACCESSORIES ================= */}
              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#136EB4]">
                      Step 4 of 5
                    </p>
                    <h2 className="text-pp-30 font-semibold text-[#10112A] mt-0.5">
                      Add Accessories
                    </h2>
                    <p className="mt-1 text-sm text-[#10112A]/70">
                      Select compatible factory-installed options below—the 3D preview updates live.
                    </p>
                  </div>

                  {focusedHotspot && (
                    <div className="p-3.5 rounded-xl bg-[#EEF5FC] border border-[#C6DFF5] text-[#10112A] flex items-center gap-3">
                      {(() => {
                        const focusPhoto = getAccessoryPhotoUrl(
                          focusedHotspot.optionName,
                          focusedHotspot.optionSku
                        );
                        return focusPhoto ? (
                          <div className="w-12 h-12 rounded-lg bg-white border border-[#D8E0EA] p-1 flex items-center justify-center shrink-0">
                            <img
                              src={focusPhoto}
                              alt={focusedHotspot.optionName}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        ) : null;
                      })()}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#136EB4]">
                          Selected Detail · {focusedHotspot.view.toUpperCase()} View
                        </p>
                        <p className="text-sm font-semibold mt-0.5 truncate">{focusedHotspot.optionName}</p>
                        <p className="text-xs text-[#10112A]/75 mt-0.5">{focusedHotspot.detail}</p>
                      </div>
                    </div>
                  )}

                  {hotspots.length === 0 ? (
                    <p className="text-sm text-[#10112A]/75 p-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA]">
                      This model ships ready-configured with standard factory inclusions. Continue to Review &amp; Quote for custom AV requests.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-[370px] overflow-y-auto pr-1">
                      {hotspots.map((hs) => {
                        const active = hs.included || selectedAccIds.includes(hs.id);
                        const accPhoto = getAccessoryPhotoUrl(hs.optionName, hs.optionSku);
                        return (
                          <button
                            key={hs.id}
                            type="button"
                            onClick={() => toggleHotspot(hs)}
                            className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl text-left transition-all cursor-pointer ${
                              active
                                ? 'bg-[#EEF5FC] ring-2 ring-[#136EB4]'
                                : 'bg-[#F8F9FA] border border-[#D8E0EA] hover:border-[#2490E3]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${
                                  active
                                    ? 'bg-[#136EB4] text-white'
                                    : 'border border-[#10112A]/30 bg-white'
                                }`}
                              >
                                {active && <Check className="w-3.5 h-3.5" />}
                              </span>
                              {accPhoto && (
                                <div className="w-10 h-10 rounded-lg bg-white border border-[#D8E0EA]/80 p-1 flex items-center justify-center shrink-0">
                                  <img
                                    src={accPhoto}
                                    alt={hs.shortLabel}
                                    className="max-h-full max-w-full object-contain"
                                  />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-[#10112A] leading-snug">
                                  {hs.shortLabel}
                                </p>
                                <p className="text-[11px] text-[#10112A]/55 capitalize">
                                  {hs.view} view
                                </p>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-[#136EB4] tabular-nums shrink-0">
                              {hs.included
                                ? 'Included'
                                : `+${formatMoney(convertPrice(hs.priceCad, currency), currency)}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Concise Packaging Note */}
                  <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] flex items-start gap-2.5 text-xs text-[#10112A]/75">
                    <Package className="w-4 h-4 text-[#136EB4] shrink-0 mt-0.5" />
                    <p>
                      <strong className="text-[#10112A]">Packaging:</strong>{' '}
                      {hasRoadCase
                        ? 'Road Case selected — shipping crate automatically waived.'
                        : requiresCrate
                          ? `Custom wooden shipping crate (+${formatMoney(convertPrice(crateFeeCad, currency), currency)}) is required unless a Road Case is selected.`
                          : 'Ships fully assembled in commercial protective packaging.'}
                    </p>
                  </div>
                </div>
              )}

              {/* ================= STEP 5: REVIEW & QUOTE ================= */}
              {step === 4 && (
                <div className="space-y-5">
                  {confirmedQuoteId ? (
                    <div className="bg-[#F8F9FA] rounded-2xl p-6 border border-[#D8E0EA] space-y-4">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-9 h-9 text-[#136EB4] shrink-0" />
                        <div>
                          <p className="text-xs font-semibold text-[#136EB4]">Proposal Draft Ready</p>
                          <h2 className="text-xl font-bold text-[#10112A]">
                            Quote #{confirmedQuoteId}
                          </h2>
                        </div>
                      </div>
                      <p className="text-sm text-[#10112A]/80 leading-relaxed">
                        Confirmation sent to <strong>{contactEmail || 'your email'}</strong> and our
                        Barrie, Ontario team. Production never begins until you approve our formal visual proof.
                      </p>
                      <div className="p-4 rounded-xl bg-white border border-[#D8E0EA] text-xs space-y-1.5">
                        <p>
                          <strong>Model:</strong> {product.name} ({product.sku})
                        </p>
                        <p>
                          <strong>Finish:</strong> {finishSummaryLabel}
                        </p>
                        <p>
                          <strong>Branding:</strong>{' '}
                          {brandingActive ? `${brandingObj.label} (${logoFileName})` : 'None selected'}
                        </p>
                        <p>
                          <strong>Accessories:</strong>{' '}
                          {selectedHotspots.length > 0
                            ? selectedHotspots.map((h) => h.shortLabel).join(', ')
                            : 'Standard factory configuration'}
                        </p>
                        <p className="text-sm font-bold text-[#136EB4] pt-1 tabular-nums">
                          Estimated Total: {formatMoney(convertPrice(estimatedCad, currency), currency)}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="pp-btn-outline text-xs px-4 py-2.5 cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                          Print / Save PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadMockup(`podium-pros-${confirmedQuoteId.toLowerCase()}.png`)}
                          className="pp-btn-outline text-xs px-4 py-2.5 cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          Download Mockup
                        </button>
                        <Link href="/login/" className="pp-btn-primary text-xs px-4 py-2.5">
                          View Saved Quotes
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#136EB4]">
                            Step 5 of 5
                          </p>
                          <h2 className="text-pp-30 font-semibold text-[#10112A] mt-0.5">
                            Review &amp; Request Quote
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDownloadMockup()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8E0EA] bg-[#F8F9FA] text-xs font-semibold text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download Mockup
                        </button>
                      </div>

                      {/* Itemized Proposal Summary */}
                      <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#D8E0EA] text-sm space-y-2">
                        <div className="flex justify-between gap-2">
                          <span className="font-semibold text-[#10112A]">
                            {product.name}{' '}
                            <span className="font-mono text-xs text-[#10112A]/50">({product.sku})</span>
                          </span>
                          <span className="font-semibold tabular-nums">
                            {formatMoney(convertPrice(baseCad, currency), currency)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2 text-xs text-[#10112A]/75">
                          <span>{finishSummaryLabel}</span>
                          <span className="tabular-nums">
                            {extrusion.deltaCad + activeFrontPanel.deltaCad === 0
                              ? 'Included'
                              : `+${formatMoney(
                                  convertPrice(extrusion.deltaCad + activeFrontPanel.deltaCad, currency),
                                  currency
                                )}`}
                          </span>
                        </div>
                        {brandingActive && (
                          <div className="flex justify-between gap-2 text-xs text-[#10112A]/75">
                            <span>
                              {brandingObj.label} ({logoFileName})
                            </span>
                            <span className="tabular-nums">
                              {brandingCad === 0
                                ? 'Included'
                                : `+${formatMoney(convertPrice(brandingCad, currency), currency)}`}
                            </span>
                          </div>
                        )}
                        {selectedHotspots.map((h) => (
                          <div key={h.id} className="flex justify-between gap-2 text-xs text-[#10112A]/75">
                            <span>{h.shortLabel}</span>
                            <span className="tabular-nums">
                              {h.included
                                ? 'Included'
                                : `+${formatMoney(convertPrice(h.priceCad, currency), currency)}`}
                            </span>
                          </div>
                        ))}
                        {requiresCrate && (
                          <div className="flex justify-between gap-2 text-xs text-[#10112A]/75">
                            <span>Required Protective Shipping Crate</span>
                            <span className="tabular-nums">
                              +{formatMoney(convertPrice(crateFeeCad, currency), currency)}
                            </span>
                          </div>
                        )}
                        <div className="pt-2 border-t border-[#D8E0EA] flex justify-between font-bold text-base text-[#136EB4]">
                          <span>Estimated Total ({currency})</span>
                          <span className="tabular-nums">
                            {formatMoney(convertPrice(estimatedCad, currency), currency)}
                          </span>
                        </div>
                      </div>

                      <form onSubmit={handleSubmitQuote} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            required
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            placeholder="Full Name *"
                            className="h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm focus:border-[#2490E3] focus:outline-none"
                          />
                          <input
                            type="email"
                            required
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            placeholder="Work Email *"
                            className="h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm focus:border-[#2490E3] focus:outline-none"
                          />
                        </div>
                        <input
                          type="text"
                          value={orgName}
                          onChange={(e) => setOrgName(e.target.value)}
                          placeholder="Organization / Venue Name"
                          className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm focus:border-[#2490E3] focus:outline-none"
                        />
                        <textarea
                          rows={2}
                          value={projectNotes}
                          onChange={(e) => setProjectNotes(e.target.value)}
                          placeholder="Delivery postal/ZIP code, target event date, or special notes..."
                          className="w-full p-3.5 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm focus:border-[#2490E3] focus:outline-none"
                        />

                        <div className="flex flex-col sm:flex-row gap-3 pt-1">
                          <button type="submit" className="pp-btn-primary flex-1 cursor-pointer">
                            Request Formal Quote &amp; Proof
                          </button>
                          <button
                            type="button"
                            onClick={handleDirectPurchaseCart}
                            className="pp-btn-outline cursor-pointer"
                          >
                            Add to Cart
                          </button>
                        </div>
                      </form>

                      {/* Required Mockup Approval & Visualiser Disclosure */}
                      <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-xs text-[#10112A]/75 leading-relaxed space-y-1">
                        <p className="font-semibold text-[#10112A] flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-[#136EB4] shrink-0" />
                          Production never starts without your written mockup approval.
                        </p>
                        <p>
                          <strong>Visualiser Disclosure:</strong> 3D previews show approximate finishes,
                          logo placement, and accessories. Our Barrie, Ontario design team prepares an
                          exact formal proof for your sign-off before fabrication begins.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Unified Sticky Bottom Action Bar (Live Total + Unobstructed Back / Continue CTA) */}
            <div className="sticky bottom-0 z-10 bg-white/95 border-t border-[#D8E0EA] px-5 sm:px-8 py-4 rounded-b-[inherit] flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#10112A]/60 leading-none">
                  Estimated Total ({currency})
                </p>
                <p className="text-xl sm:text-2xl font-bold text-[#136EB4] tabular-nums leading-tight mt-0.5">
                  {formatMoney(convertPrice(estimatedCad, currency), currency)}
                </p>
              </div>

              <div className="flex items-center gap-2.5 ml-auto">
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    className="inline-flex items-center gap-1 px-4 py-2.5 rounded-full border border-[#D8E0EA] text-sm font-semibold text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>
                )}

                {step < STEPS.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                    className="pp-btn-primary text-sm cursor-pointer"
                  >
                    Continue to {STEPS[step + 1].short}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
