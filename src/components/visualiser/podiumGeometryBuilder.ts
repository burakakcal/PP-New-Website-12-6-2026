import * as THREE from 'three';
import {
  createAudiotechnicaGooseneck,
  createCupHolder,
  createLedReadingLight,
  createPowerAvModule,
  createSennheiserMic,
  createSennheiserReceiver,
  createSideFoldingShelf,
  createXLRBaseOnly,
} from './podiumAccessories3D';
import {
  buildDigitalScreenTexture,
  buildLogoCanvasTexture,
  type PodiumMaterialLibrary,
} from './podiumMaterials';

export type PanelKind =
  | 'brushed'
  | 'matte-black'
  | 'frosted'
  | 'clear'
  | 'komotex-black'
  | 'komotex-grey'
  | 'wood';

export type ExtrusionId = 'black' | 'silver' | 'thermo-walnut' | 'thermo-mahogany';

export type BrandingStyleId =
  | 'dimensional'
  | 'vinyl-direct'
  | 'vinyl-acrylic'
  | 'vinyl-magnetic'
  | 'vinyl-panel'
  | 'laser-engraved'
  | 'none';

export type PodiumArchetype =
  | 'h2'
  | 'vh1'
  | 'vh3'
  | 'cs1'
  | 'cs2'
  | 'h2w'
  | 'h2w-media'
  | 'digital-cs2'
  | 'digital-h2w'
  | 'ada-accessible'
  | 'motorized-adjustable'
  | 'octopod'
  | 'acrylic-column'
  | 'acrylic-fs'
  | 'acrylic-flare'
  | 'acrylic-gala'
  | 'acrylic-z'
  | 'wood-executive'
  | 'wood-executive-ada'
  | 'wood-collegiate'
  | 'wood-empire'
  | 'wood-concierge'
  | 'wood-speaker'
  | 'water-table-aluminum'
  | 'water-table-acrylic';

export interface ActiveAccessories3D {
  gooseneckCount: number;
  xlrMountCount: number;
  wirelessMic: boolean;
  ledLight: boolean;
  powerModule: boolean;
  sideShelf: boolean;
  cupHolder: boolean;
  rearDoor: boolean;
  lockingCasters: boolean;
}

export interface PodiumBuildInput {
  sku: string;
  productName: string;
  materialCategory: 'aluminum' | 'wood' | 'acrylic';
  panelKind: PanelKind;
  panelSwatchColor: string;
  panelTextureUrl?: string;
  extrusionId: ExtrusionId;
  brandingStyle: BrandingStyleId;
  logoDataUrl: string | null;
  logoScale?: number;
  logoOffsetY?: number;
  accessories: ActiveAccessories3D;
  maxAnisotropy: number;
  onAsyncTextureReady: () => void;
}

export interface AnchorPoints3D {
  mic: THREE.Vector3;
  micLeft: THREE.Vector3;
  light: THREE.Vector3;
  power: THREE.Vector3;
  shelf: THREE.Vector3;
  door: THREE.Vector3;
  wheels: THREE.Vector3;
  branding: THREE.Vector3;
  topCenter: THREE.Vector3;
}

export interface SignagePlacementSpec {
  zoneLabel: string;
  maxWidthIn: number;
  maxHeightIn: number;
  placementNote: string;
  panelSizeNote?: string;
}

/**
 * Returns the official Podium Pros Signage Sizing & Placement specification
 * (derived directly from Signage_Sizing_-_Placement.pdf) for any SKU & signage style.
 */
export function getSignagePlacementSpec(
  sku: string,
  materialCategory: 'aluminum' | 'wood' | 'acrylic',
  brandingStyle: BrandingStyleId
): SignagePlacementSpec | null {
  const archetype = resolveArchetype(sku, materialCategory);
  if (archetype === 'digital-cs2' || archetype === 'digital-h2w') return null;

  switch (archetype) {
    case 'acrylic-column':
      return {
        zoneLabel: 'Front Column',
        maxWidthIn: 11,
        maxHeightIn: 11,
        placementNote: '4" down from top edge',
      };
    case 'acrylic-fs':
      return {
        zoneLabel: 'Front Column FS',
        maxWidthIn: 12,
        maxHeightIn: 12,
        placementNote: '4" down from top edge',
      };
    case 'acrylic-flare':
      return {
        zoneLabel: 'Upper Flare Panel',
        maxWidthIn: 16,
        maxHeightIn: 12,
        placementNote: '4" down from top edge',
      };
    case 'acrylic-gala':
    case 'acrylic-z':
      return {
        zoneLabel: 'Front Acrylic Panel',
        maxWidthIn: 12,
        maxHeightIn: 12,
        placementNote: '4" down from top edge',
      };
    case 'ada-accessible':
      return {
        zoneLabel: 'Front Shroud Panel',
        maxWidthIn: 20.5,
        maxHeightIn: 13,
        placementNote: 'Centered on 35.5" × 14.4" front shroud',
      };
    case 'motorized-adjustable':
      return {
        zoneLabel: 'Lower Front Panel',
        maxWidthIn: 14,
        maxHeightIn: 14,
        placementNote: '4" down from collar on 17.7" × 31" panel',
      };
    case 'cs1':
      if (brandingStyle === 'vinyl-acrylic' || brandingStyle === 'none') {
        return {
          zoneLabel: 'CS1 Acrylic Sign Panel',
          maxWidthIn: 17,
          maxHeightIn: 12,
          placementNote: 'Centered on 18" × 13" standoff sign panel',
          panelSizeNote: '18" × 13" (0-SIGN-CS1-AG)',
        };
      }
      return {
        zoneLabel: 'CS1 Direct to Panel',
        maxWidthIn: 10,
        maxHeightIn: 10,
        placementNote: '4" down from top on 12" × 39" panel',
      };
    case 'cs2':
      if (brandingStyle === 'vinyl-acrylic' || brandingStyle === 'none') {
        return {
          zoneLabel: 'CS2 Acrylic Sign Panel',
          maxWidthIn: 22,
          maxHeightIn: 14,
          placementNote: 'Centered on 23" × 15" standoff sign panel',
          panelSizeNote: '23" × 15" (0-SIGN-CS2-AG)',
        };
      }
      return {
        zoneLabel: 'CS2 Direct to Panel',
        maxWidthIn: 12,
        maxHeightIn: 12,
        placementNote: '4" down from top on 16.8" × 39" panel',
      };
    case 'vh1':
      return {
        zoneLabel: 'VH1 Tapered Front Panel',
        maxWidthIn: 16,
        maxHeightIn: 16,
        placementNote: '4" down from valance (Std 12"×12" · Wide 16"×12" · Tall 12"×16")',
      };
    case 'h2':
    case 'h2w':
    case 'h2w-media':
    case 'vh3':
      return {
        zoneLabel: 'Front Panel',
        maxWidthIn: 16,
        maxHeightIn: 16,
        placementNote: '4" down from top edge (Std 12"×12" · Wide 16"×12" · Tall 12"×16")',
      };
    case 'wood-collegiate':
      if (brandingStyle === 'vinyl-acrylic') {
        return {
          zoneLabel: 'Zone A — Upper Header',
          maxWidthIn: 29.5,
          maxHeightIn: 3.5,
          placementNote: 'Centered across upper oak header apron',
        };
      }
      return {
        zoneLabel: 'Zone B — Center Frame',
        maxWidthIn: 16,
        maxHeightIn: 16,
        placementNote: 'Centered inside front oak picture-frame panel',
      };
    case 'wood-concierge':
      return {
        zoneLabel: 'Front Wood Panel',
        maxWidthIn: 16,
        maxHeightIn: 16,
        placementNote: '4" down from top edge',
      };
    case 'wood-empire':
      return {
        zoneLabel: 'Tapered Center Plank',
        maxWidthIn: 13,
        maxHeightIn: 16,
        placementNote: '4" down from top cap between stainless inlays',
      };
    case 'wood-executive':
    case 'wood-executive-ada':
      if (brandingStyle === 'vinyl-acrylic') {
        return {
          zoneLabel: 'Zone A — Upper Header',
          maxWidthIn: 24,
          maxHeightIn: 6,
          placementNote: 'Centered in upper hood band above mid-ledge',
        };
      }
      return {
        zoneLabel: 'Zone B — Lower Front Panel',
        maxWidthIn: 16,
        maxHeightIn: 16,
        placementNote: '4" down from mid-band cornice ledge',
      };
    case 'wood-speaker':
      return {
        zoneLabel: 'Front Wood Panel',
        maxWidthIn: 16,
        maxHeightIn: 16,
        placementNote: '4" down from top edge',
      };
    case 'octopod':
      return {
        zoneLabel: 'Front Center Column',
        maxWidthIn: 9.5,
        maxHeightIn: 12,
        placementNote: 'Upper center column face',
      };
    default:
      return null;
  }
}

export interface BuiltPodium3D {
  group: THREE.Group;
  archetype: PodiumArchetype;
  anchors: AnchorPoints3D;
  height: number;
  updateLogoTransform: (logoScale: number, logoOffsetY: number) => void;
  dispose: () => void;
}

/**
 * Deterministically maps all 43 Podium Pros catalog SKUs to their exact 3D silhouette archetype.
 */
export function resolveArchetype(
  sku: string,
  materialCategory: 'aluminum' | 'wood' | 'acrylic'
): PodiumArchetype {
  const s = sku.toUpperCase();

  if (s.includes('WAT-TAB-A') || (s.includes('WAT-TAB') && materialCategory === 'acrylic')) {
    return 'water-table-acrylic';
  }
  if (s.includes('WAT-TAB')) return 'water-table-aluminum';

  if (s.includes('DIG-CS2')) return 'digital-cs2';
  if (s.includes('DIG-H2W')) return 'digital-h2w';

  if (s.includes('ACC-ADJ')) return 'ada-accessible';
  if (s.includes('ADJ-')) return 'motorized-adjustable';

  if (s.includes('OCTO')) return 'octopod';
  if (s.includes('H2W-M')) return 'h2w-media';
  if (s.includes('H2W')) return 'h2w';
  if (s.includes('CS2')) return 'cs2';
  if (s.includes('CS1')) return 'cs1';
  if (s.includes('VH3')) return 'vh3';
  if (s.includes('VH1')) return 'vh1';
  if (s.includes('H2')) return 'h2';

  if (s === '1AC-Z') return 'acrylic-z';
  if (s.includes('COLFLR')) return 'acrylic-flare';
  if (s.includes('COLFS')) return 'acrylic-fs';
  if (s.includes('EVGAL')) return 'acrylic-gala';
  if (s.startsWith('1AC') || materialCategory === 'acrylic') return 'acrylic-column';

  if (s === '1WEXAD') return 'wood-executive-ada';
  if (s === '1WEXNOAD') return 'wood-executive';
  if (s === '1W-COLOAK') return 'wood-collegiate';
  if (s === '1W-EMP') return 'wood-empire';
  if (s === '1W-CONC') return 'wood-concierge';
  if (s === '1WSPEAK' || materialCategory === 'wood') return 'wood-speaker';

  return 'h2';
}

// =============================================================================
// PRECISION ARCHITECTURAL GEOMETRY HELPERS (ZERO GAPS, EXACT SLOPED MITERS)
// =============================================================================

type Pt2 = [number, number]; // [x, z] in world horizontal plane (-Z = Audience Front, +Z = Presenter Rear)

/**
 * Builds a watertight, outward-normal-verified lofted solid between a bottom 2D (x, z)
 * contour at `bottomY` and a top 2D (x, z) contour whose Y coordinate follows `topYAtZ(z)`.
 * Supports arbitrary tapering (VH1/VH3/Executive/Empire/Speaker's) and exact sloped reading-top miters!
 */
function createLoftedSolidGeometry(
  botPts: Pt2[],
  topPts: Pt2[],
  bottomY: number,
  topYAtZ: (z: number) => number,
  options?: { capTop?: boolean; capBottom?: boolean; openBack?: boolean }
): THREE.BufferGeometry {
  const n = botPts.length;
  const capTop = options?.capTop ?? true;
  const capBottom = options?.capBottom ?? true;
  const openBack = options?.openBack ?? false;

  // Compute signed area in (x, z) so winding is guaranteed outward-facing (+Y up, right-handed Three.js)
  let area2 = 0;
  for (let i = 0; i < n; i++) {
    const [x0, z0] = botPts[i];
    const [x1, z1] = botPts[(i + 1) % n];
    area2 += x0 * z1 - x1 * z0;
  }
  const bPts = area2 < 0 ? [...botPts].reverse() : botPts;
  const tPts = area2 < 0 ? [...topPts].reverse() : topPts;

  // Perimeter arc-length for clean planar/box UV mapping (prevents woodgrain stretching)
  const uCoords: number[] = [0];
  let totalPerim = 0;
  for (let i = 0; i < n; i++) {
    const [x0, z0] = bPts[i];
    const [x1, z1] = bPts[(i + 1) % n];
    totalPerim += Math.hypot(x1 - x0, z1 - z0);
    uCoords.push(totalPerim);
  }
  const uvScale = 1 / Math.max(2.5, totalPerim * 0.35);

  const positions: number[] = [];
  const uvs: number[] = [];

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    ua: [number, number],
    ub: [number, number],
    uc: [number, number]
  ) => {
    positions.push(...a, ...b, ...c);
    uvs.push(...ua, ...ub, ...uc);
  };

  const segLimit = openBack ? n - 1 : n;
  for (let i = 0; i < segLimit; i++) {
    const j = (i + 1) % n;
    const [bx0, bz0] = bPts[i];
    const [bx1, bz1] = bPts[j];
    const [tx0, tz0] = tPts[i];
    const [tx1, tz1] = tPts[j];
    const ty0 = topYAtZ(tz0);
    const ty1 = topYAtZ(tz1);

    const v0: [number, number, number] = [bx0, bottomY, bz0];
    const v1: [number, number, number] = [bx1, bottomY, bz1];
    const v2: [number, number, number] = [tx1, ty1, tz1];
    const v3: [number, number, number] = [tx0, ty0, tz0];

    const u0 = uCoords[i] * uvScale;
    const u1 = uCoords[i + 1] * uvScale;
    const vh0 = (ty0 - bottomY) * 0.25;
    const vh1 = (ty1 - bottomY) * 0.25;

    // Outward winding for CW polygon in (x, z) when looking down from +Y
    pushTri(v0, v3, v2, [u0, 0], [u0, vh0], [u1, vh1]);
    pushTri(v0, v2, v1, [u0, 0], [u1, vh1], [u1, 0]);
  }

  // Fan caps (centroid works cleanly for all convex & arched-front cabinet shapes)
  if (capTop && !openBack) {
    let cx = 0;
    let cz = 0;
    for (const [x, z] of tPts) {
      cx += x;
      cz += z;
    }
    cx /= n;
    cz /= n;
    const cy = topYAtZ(cz);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const [x0, z0] = tPts[i];
      const [x1, z1] = tPts[j];
      pushTri(
        [cx, cy, cz],
        [x1, topYAtZ(z1), z1],
        [x0, topYAtZ(z0), z0],
        [0.5, 0.5],
        [0.5 + (x1 - cx) * 0.25, 0.5 + (z1 - cz) * 0.25],
        [0.5 + (x0 - cx) * 0.25, 0.5 + (z0 - cz) * 0.25]
      );
    }
  }

  if (capBottom && !openBack) {
    let cx = 0;
    let cz = 0;
    for (const [x, z] of bPts) {
      cx += x;
      cz += z;
    }
    cx /= n;
    cz /= n;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const [x0, z0] = bPts[i];
      const [x1, z1] = bPts[j];
      pushTri(
        [cx, bottomY, cz],
        [x0, bottomY, z0],
        [x1, bottomY, z1],
        [0.5, 0.5],
        [0.5 + (x0 - cx) * 0.25, 0.5 + (z0 - cz) * 0.25],
        [0.5 + (x1 - cx) * 0.25, 0.5 + (z1 - cz) * 0.25]
      );
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Miters ANY vertical BufferGeometry (centered on Y or starting at bottomY) so its top edge
 * terminates flush along the exact sloped reading-top plane `topYAtZ(z)`.
 */
function miterGeometryToReadingPlane(
  geo: THREE.BufferGeometry,
  bottomY: number,
  flatTopY: number,
  topYAtZ: (z: number) => number,
  worldOffset: [number, number, number] = [0, 0, 0]
): void {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const span = Math.max(0.001, flatTopY - bottomY);
  const [ox, oy, oz] = worldOffset;

  for (let i = 0; i < pos.count; i++) {
    const wy = pos.getY(i) + oy;
    const wz = pos.getZ(i) + oz;
    const t = Math.max(0, Math.min(1, (wy - bottomY) / span));
    const targetTop = topYAtZ(wz);
    const newWy = bottomY + t * (targetTop - bottomY);
    pos.setY(i, newWy - oy);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

/**
 * Generates a D-curved side extrusion horizontal cross-section [x, z] for Podium Pros
 * VH1, H2, VH3, and H2W columns. `outerX` is the outermost edge (+ for right, - for left).
 */
function makeCurvedExtrusionContour(
  innerX: number,
  outerX: number,
  frontZ: number,
  backZ: number,
  side: -1 | 1,
  arcSegs = 12
): Pt2[] {
  const pts: Pt2[] = [];
  const midZ = (frontZ + backZ) / 2;
  const halfD = (backZ - frontZ) / 2;
  const colW = Math.abs(outerX - innerX);
  // Inner flat rail face (against front panel & interior shelf)
  pts.push([innerX, backZ]);
  pts.push([innerX, frontZ]);
  // Crisp outer curved arc sweeping from front edge through exact outerX peak to rear edge
  const edgeX = innerX + side * (colW * 0.42);
  // Quadratic Bezier peak at t=0.5 is 0.5*edgeX + 0.5*cx => cx = 2*outerX - edgeX hits outerX exactly!
  const cx = 2 * outerX - edgeX;
  for (let i = 0; i <= arcSegs; i++) {
    const t = i / arcSegs;
    const u = 1 - t;
    const x = u * u * edgeX + 2 * u * t * cx + t * t * edgeX;
    const z = u * u * frontZ + 2 * u * t * midZ + t * t * backZ;
    pts.push([x, Math.max(frontZ, Math.min(backZ, z))]);
  }
  void halfD;
  return pts;
}

/**
 * Generates an authentic Podium Pros fluted aluminum side extrusion cross-section [x, z]
 * (9" deep on VH1/H2/Adjustable/Accessible, 11" deep on H2W/H2W Media/H2W Digital, 11.5" on ADA shroud).
 * Features a flat inner channel face, crisp front/rear stiles, gentle outward crown, and crisp vertical flutes.
 */
function makeFlutedExtrusionContour(
  innerX: number,
  outerX: number,
  frontZ: number,
  backZ: number,
  side: -1 | 1,
  fluteCount = 5
): { contour: Pt2[]; fluteGrooves: Array<{ x: number; z: number }> } {
  const pts: Pt2[] = [];
  const fluteGrooves: Array<{ x: number; z: number }> = [];
  const colW = Math.abs(outerX - innerX);
  const edgeX = innerX + side * (colW * 0.56);
  const crown = colW * 0.44;
  const depth = backZ - frontZ;

  // Flat inner wall facing the front panel & interior shelf
  pts.push([innerX, backZ]);
  pts.push([innerX, frontZ]);

  // Smooth crown curve evaluated at normalized z fraction t in [0, 1]
  const crownXAt = (t: number) => edgeX + side * crown * Math.sin(t * Math.PI);

  // Evenly spaced architectural flutes across the extrusion depth
  const fluteCenters: number[] = [];
  for (let i = 0; i < fluteCount; i++) {
    fluteCenters.push(0.14 + (0.72 * i) / Math.max(1, fluteCount - 1));
  }
  const halfFlute = Math.min(0.024, 0.24 / Math.max(4, fluteCount));
  const fluteDepth = 0.017;

  // Build outer profile from frontZ (t=0) to backZ (t=1)
  const samples: Array<{ t: number; recess: number; isCenter?: boolean }> = [{ t: 0, recess: 0 }];
  for (let i = 0; i < fluteCenters.length; i++) {
    const fc = fluteCenters[i];
    const prevEnd = i === 0 ? 0 : fluteCenters[i - 1] + halfFlute;
    const midFlat = (prevEnd + (fc - halfFlute)) / 2;
    if (midFlat > prevEnd + 0.01 && midFlat < fc - halfFlute - 0.01) {
      samples.push({ t: midFlat, recess: 0 });
    }
    samples.push({ t: fc - halfFlute, recess: 0 });
    samples.push({ t: fc, recess: fluteDepth, isCenter: true });
    samples.push({ t: fc + halfFlute, recess: 0 });
  }
  const lastEnd = fluteCenters[fluteCenters.length - 1] + halfFlute;
  samples.push({ t: (lastEnd + 1) / 2, recess: 0 });
  samples.push({ t: 1, recess: 0 });

  for (const s of samples) {
    const z = frontZ + s.t * depth;
    const x = crownXAt(s.t) - side * s.recess;
    pts.push([x, z]);
    if (s.isCenter) {
      fluteGrooves.push({ x: x + side * 0.002, z });
    }
  }

  return { contour: pts, fluteGrooves };
}

/**
 * Generates an authentic 5"-diameter fluted cylindrical aluminum column cross-section [x, z]
 * for CS1, CS2, and CS2 Digital podiums, with evenly spaced vertical architectural flutes.
 */
function makeFlutedCylinderContour(
  cx: number,
  cz: number,
  radius: number,
  fluteCount = 12
): { contour: Pt2[]; fluteGrooves: Array<{ x: number; z: number }> } {
  const pts: Pt2[] = [];
  const fluteGrooves: Array<{ x: number; z: number }> = [];
  const step = (Math.PI * 2) / fluteCount;
  const halfAng = step * 0.17;
  const grooveR = radius - 0.015;

  for (let i = 0; i < fluteCount; i++) {
    const aCenter = i * step;
    const aPrev = aCenter - halfAng;
    const aNext = aCenter + halfAng;
    const aMid = aCenter + step * 0.5;

    pts.push([cx + Math.cos(aPrev) * radius, cz + Math.sin(aPrev) * radius]);
    const gx = cx + Math.cos(aCenter) * grooveR;
    const gz = cz + Math.sin(aCenter) * grooveR;
    pts.push([gx, gz]);
    fluteGrooves.push({
      x: cx + Math.cos(aCenter) * (grooveR + 0.003),
      z: cz + Math.sin(aCenter) * (grooveR + 0.003),
    });
    pts.push([cx + Math.cos(aNext) * radius, cz + Math.sin(aNext) * radius]);
    pts.push([cx + Math.cos(aMid) * radius, cz + Math.sin(aMid) * radius]);
  }

  return { contour: pts, fluteGrooves };
}

/**
 * Official Podium Pros CAD dimension specification table (1 Three.js unit = 10 inches).
 * Derived directly from client-supplied engineering drawings across all product lines.
 */
interface CadSpec {
  frontH: number;
  rearH: number;
  topW: number;
  topD: number;
  baseW: number;
  baseD: number;
  bodyW: number;
  bodyD: number;
  topCenterZ: number;
  topThickness: number;
  frontBow?: number; // front arch peak on reading top (for arched aluminum/CS tops)
}

const CAD_SPECS: Partial<Record<PodiumArchetype, CadSpec>> = {
  // Acrylic Collection (Acrylic_Podiums_Dimensions.pdf)
  'acrylic-column': {
    frontH: 4.75, rearH: 4.2, topW: 2.7, topD: 2.0,
    baseW: 2.0, baseD: 2.0, bodyW: 1.2, bodyD: 0.825,
    topCenterZ: 0.08, topThickness: 0.085,
  },
  'acrylic-fs': {
    frontH: 4.75, rearH: 4.2, topW: 2.7, topD: 2.4,
    baseW: 2.4, baseD: 2.1, bodyW: 1.8, bodyD: 1.5,
    topCenterZ: 0.14, topThickness: 0.085,
  },
  'acrylic-flare': {
    frontH: 4.75, rearH: 4.2, topW: 2.7, topD: 2.4,
    baseW: 2.4, baseD: 2.1, bodyW: 2.4, bodyD: 1.5,
    topCenterZ: 0.14, topThickness: 0.085,
  },
  'acrylic-gala': {
    frontH: 4.6, rearH: 4.2, topW: 2.7, topD: 2.0,
    baseW: 2.0, baseD: 2.0, bodyW: 1.68, bodyD: 1.25,
    topCenterZ: 0.08, topThickness: 0.085,
  },
  // Aluminum Architectural Family
  vh1: {
    frontH: 4.7, rearH: 4.45, topW: 2.8, topD: 1.9,
    baseW: 2.4, baseD: 1.6, bodyW: 2.54, bodyD: 0.9,
    topCenterZ: 0.1, topThickness: 0.095, frontBow: 0.24,
  },
  h2: {
    frontH: 4.8, rearH: 4.45, topW: 2.8, topD: 1.9,
    baseW: 2.4, baseD: 1.6, bodyW: 2.2, bodyD: 0.9,
    topCenterZ: 0.1, topThickness: 0.095, frontBow: 0.24,
  },
  h2w: {
    frontH: 4.8, rearH: 4.45, topW: 3.1, topD: 1.85,
    baseW: 2.95, baseD: 1.8, bodyW: 2.64, bodyD: 1.1,
    topCenterZ: 0.08, topThickness: 0.095, frontBow: 0.18,
  },
  'h2w-media': {
    frontH: 4.8, rearH: 4.45, topW: 3.1, topD: 1.85,
    baseW: 2.95, baseD: 1.8, bodyW: 2.62, bodyD: 1.1,
    topCenterZ: 0.08, topThickness: 0.095, frontBow: 0.18,
  },
  'digital-h2w': {
    frontH: 4.75, rearH: 4.325, topW: 3.1, topD: 1.85,
    baseW: 2.95, baseD: 1.8, bodyW: 2.64, bodyD: 1.1,
    topCenterZ: 0.08, topThickness: 0.095, frontBow: 0.18,
  },
  // Motorized Aluminum Series (canonical standing height shown on CAD sheets)
  'ada-accessible': {
    frontH: 4.7, rearH: 4.1, topW: 4.0, topD: 2.4,
    baseW: 3.65, baseD: 2.5, bodyW: 3.55, bodyD: 1.15,
    topCenterZ: 0.22, topThickness: 0.095, frontBow: 0.22,
  },
  'motorized-adjustable': {
    frontH: 4.7, rearH: 4.25, topW: 2.8, topD: 1.85,
    baseW: 2.4, baseD: 1.7, bodyW: 2.25, bodyD: 0.9,
    topCenterZ: 0.08, topThickness: 0.095, frontBow: 0.24,
  },
  // CS Twin-Column Series (5"-diameter fluted cylinders)
  cs1: {
    frontH: 4.8, rearH: 4.3, topW: 2.6, topD: 1.7,
    baseW: 2.6, baseD: 1.8, bodyW: 2.175, bodyD: 0.5,
    topCenterZ: 0.06, topThickness: 0.095, frontBow: 0.18,
  },
  cs2: {
    frontH: 4.8, rearH: 4.325, topW: 3.1, topD: 1.85,
    baseW: 2.95, baseD: 1.8, bodyW: 2.65, bodyD: 0.5,
    topCenterZ: 0.06, topThickness: 0.095, frontBow: 0.18,
  },
  'digital-cs2': {
    frontH: 4.75, rearH: 4.325, topW: 3.1, topD: 1.85,
    baseW: 2.95, baseD: 1.8, bodyW: 2.8, bodyD: 0.5,
    topCenterZ: 0.06, topThickness: 0.095, frontBow: 0.18,
  },
  // Wood Cabinetry Collection (all 6 models)
  'wood-collegiate': {
    frontH: 4.65, rearH: 4.325, topW: 3.15, topD: 2.325,
    baseW: 2.8, baseD: 2.1, bodyW: 3.04, bodyD: 2.24,
    topCenterZ: 0, topThickness: 0.095,
  },
  'wood-concierge': {
    frontH: 4.75, rearH: 4.2, topW: 2.5, topD: 1.7,
    baseW: 2.3, baseD: 1.6, bodyW: 2.5, bodyD: 1.64,
    topCenterZ: 0, topThickness: 0.085,
  },
  'wood-empire': {
    frontH: 4.75, rearH: 4.3, topW: 2.5, topD: 2.05,
    baseW: 2.4, baseD: 1.9, bodyW: 2.28, bodyD: 2.0,
    topCenterZ: 0, topThickness: 0.09,
  },
  'wood-executive': {
    frontH: 4.8, rearH: 4.3, topW: 3.0, topD: 2.4,
    baseW: 3.0, baseD: 1.9, bodyW: 2.84, bodyD: 1.9,
    topCenterZ: 0.04, topThickness: 0.1,
  },
  'wood-executive-ada': {
    // Adjustable 42.5"–55.5" front (7.5" drop over 22" top); rendered at mid-elevated 48" / 40.5"
    frontH: 4.8, rearH: 4.05, topW: 2.8, topD: 2.2,
    baseW: 2.8, baseD: 1.8, bodyW: 2.68, bodyD: 1.8,
    topCenterZ: 0.04, topThickness: 0.1,
  },
  'wood-speaker': {
    frontH: 4.8, rearH: 4.3, topW: 2.4, topD: 2.1,
    baseW: 2.2, baseD: 1.9, bodyW: 2.4, bodyD: 2.1,
    topCenterZ: 0, topThickness: 0.085,
  },
};

/**
 * Generates a unified curved-front barrel / D-cabinet contour [x, z] (exact footprint
 * for Motorized Adjustable, Motorized Accessible shroud, and Curved-Front Wood Executive).
 */
function makeCurvedFrontCabinetContour(
  width: number,
  frontZ: number,
  backZ: number,
  frontBow: number, // positive number = curves forward toward -Z
  frontSegs = 20,
  sideCurve = 0
): Pt2[] {
  const hw = width / 2;
  const pts: Pt2[] = [];
  // Back edge (right -> left)
  pts.push([hw, backZ]);
  pts.push([-hw, backZ]);
  // Left side (back -> front, with optional subtle outward bow)
  if (sideCurve > 0.005) {
    const midZ = (frontZ + backZ) / 2;
    for (let i = 1; i < 6; i++) {
      const t = i / 6;
      const u = 1 - t;
      const x = -hw - 2 * u * t * sideCurve;
      const z = u * backZ + t * frontZ;
      pts.push([x, z]);
    }
    void midZ;
  }
  // Curved audience front (-hw, frontZ) -> (0, frontZ - frontBow) -> (+hw, frontZ)
  for (let i = 0; i <= frontSegs; i++) {
    const t = i / frontSegs;
    const u = 1 - t;
    const x = -hw + width * t;
    const z = frontZ - 2 * u * t * (frontBow * 2); // quadratic peak at frontZ - frontBow
    pts.push([x, z]);
  }
  // Right side (front -> back)
  if (sideCurve > 0.005) {
    for (let i = 1; i < 6; i++) {
      const t = i / 6;
      const u = 1 - t;
      const x = hw + 2 * u * t * sideCurve;
      const z = u * frontZ + t * backZ;
      pts.push([x, z]);
    }
  }
  return pts;
}

/**
 * Builds a vertical thin curved panel (front face) that can also taper in width from bottom to top
 * and miter cleanly to `topYAtZ(z)`.
 */
function createCurvedTaperedPanelGeometry(
  botW: number,
  topW: number,
  frontZ: number,
  frontBow: number,
  thickness: number,
  bottomY: number,
  topYAtZ: (z: number) => number,
  segs = 24
): THREE.BufferGeometry {
  const makeRibbon = (w: number): Pt2[] => {
    const hw = w / 2;
    const pts: Pt2[] = [];
    // Front face left -> right
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const u = 1 - t;
      const x = -hw + w * t;
      const z = frontZ - 4 * u * t * frontBow;
      pts.push([x, z]);
    }
    // Back face right -> left
    for (let i = segs; i >= 0; i--) {
      const t = i / segs;
      const u = 1 - t;
      const x = -hw + w * t;
      const z = frontZ - 4 * u * t * frontBow + thickness;
      pts.push([x, z]);
    }
    return pts;
  };
  return createLoftedSolidGeometry(makeRibbon(botW), makeRibbon(topW), bottomY, topYAtZ);
}

/**
 * Builds the iconic vertical curved crescent valance/apron tucked directly under the front
 * reading-surface lip on VH1, H2, VH3, Motorized Adjustable, and Motorized Accessible.
 */
function createVerticalCrescentValance(
  width: number,
  zFront: number,
  topEdgeY: number,
  sideDrop: number,
  centerDrop: number,
  frontBow: number,
  thickness: number,
  mat: THREE.Material,
  disposables: Array<{ dispose: () => void }>
): THREE.Mesh {
  const segs = 28;
  const hw = width / 2;
  const positions: number[] = [];
  const uvs: number[] = [];

  const pushQuad = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    d: [number, number, number]
  ) => {
    positions.push(...a, ...b, ...c, ...a, ...c, ...d);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
  };

  const sample = (t: number) => {
    const u = 1 - t;
    const x = -hw + width * t;
    const z = zFront - 4 * u * t * frontBow;
    // Smooth crescent arc: sideDrop at ends, centerDrop at middle
    const drop = sideDrop + (centerDrop - sideDrop) * Math.sin(t * Math.PI);
    return { x, z, yTop: topEdgeY, yBot: topEdgeY - drop };
  };

  for (let i = 0; i < segs; i++) {
    const p0 = sample(i / segs);
    const p1 = sample((i + 1) / segs);
    const f0t: [number, number, number] = [p0.x, p0.yTop, p0.z];
    const f1t: [number, number, number] = [p1.x, p1.yTop, p1.z];
    const f1b: [number, number, number] = [p1.x, p1.yBot, p1.z];
    const f0b: [number, number, number] = [p0.x, p0.yBot, p0.z];

    const b0t: [number, number, number] = [p0.x, p0.yTop, p0.z + thickness];
    const b1t: [number, number, number] = [p1.x, p1.yTop, p1.z + thickness];
    const b1b: [number, number, number] = [p1.x, p1.yBot, p1.z + thickness];
    const b0b: [number, number, number] = [p0.x, p0.yBot, p0.z + thickness];

    // Front face (-Z)
    pushQuad(f0b, f0t, f1t, f1b);
    // Back face (+Z)
    pushQuad(b1b, b1t, b0t, b0b);
    // Bottom rim
    pushQuad(b0b, f0b, f1b, b1b);
    // Top rim
    pushQuad(f0t, b0t, b1t, f1t);
  }

  // Left & Right end caps
  const left = sample(0);
  pushQuad(
    [left.x, left.yBot, left.z + thickness],
    [left.x, left.yTop, left.z + thickness],
    [left.x, left.yTop, left.z],
    [left.x, left.yBot, left.z]
  );
  const right = sample(1);
  pushQuad(
    [right.x, right.yBot, right.z],
    [right.x, right.yTop, right.z],
    [right.x, right.yTop, right.z + thickness],
    [right.x, right.yBot, right.z + thickness]
  );

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  disposables.push(geo);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createRoundedRectShape(width: number, depth: number, radius: number): THREE.Shape {
  const r = Math.min(radius, width / 2, depth / 2);
  const hw = width / 2;
  const hd = depth / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

function createArchedFrontBaseShape(
  width: number,
  depth: number,
  frontBow = 0.24,
  backCutout = 0.04
): THREE.Shape {
  const hw = width / 2;
  const hd = depth / 2;
  const r = 0.11;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.quadraticCurveTo(0, -hd - frontBow, hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  if (backCutout > 0.01) {
    shape.quadraticCurveTo(0, hd - backCutout, -hw + r, hd);
  } else {
    shape.lineTo(-hw + r, hd);
  }
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return shape;
}

function createReadingTopShape(
  audienceW: number,
  presenterW: number,
  depth: number,
  frontCurve: number
): THREE.Shape {
  const r = 0.09;
  const aw = audienceW / 2;
  const pw = presenterW / 2;
  const hd = depth / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-pw + r, hd);
  shape.lineTo(pw - r, hd);
  shape.quadraticCurveTo(pw, hd, pw, hd - r);
  shape.lineTo(aw, -hd + r);
  shape.quadraticCurveTo(aw, -hd, aw - r, -hd);
  shape.quadraticCurveTo(0, -hd - frontCurve, -aw + r, -hd);
  shape.quadraticCurveTo(-aw, -hd, -aw, -hd + r);
  shape.lineTo(-pw, hd - r);
  shape.quadraticCurveTo(-pw, hd, -pw + r, hd);
  return shape;
}

function createAcrylicEdgeLines(geometry: THREE.BufferGeometry, color = '#cde5ff'): THREE.LineSegments {
  const edges = new THREE.EdgesGeometry(geometry, 28);
  const lineMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.48 });
  return new THREE.LineSegments(edges, lineMat);
}

function addAcrylicCornerFeet(
  parent: THREE.Group,
  baseW: number,
  baseD: number,
  chromeMat: THREE.Material,
  rubberMat: THREE.Material,
  disposables: Array<{ dispose: () => void }>
): void {
  const capGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.032, 16);
  const padGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.04, 16);
  disposables.push(capGeo, padGeo);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const fx = sx * (baseW * 0.42);
      const fz = sz * (baseD * 0.41);
      const pad = new THREE.Mesh(padGeo, rubberMat);
      pad.position.set(fx, 0.02, fz);
      parent.add(pad);
      const cap = new THREE.Mesh(capGeo, chromeMat);
      cap.position.set(fx, 0.165, fz);
      parent.add(cap);
    }
  }
}

export function buildPodium3D(
  input: PodiumBuildInput,
  mats: PodiumMaterialLibrary
): BuiltPodium3D {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const cancelCallbacks: Array<() => void> = [];
  const logoTransformUpdaters: Array<(scale: number, offsetY: number) => void> = [];

  const archetype = resolveArchetype(input.sku, input.materialCategory);
  const isSilverExt = input.extrusionId === 'silver';
  const isMahoganyExt = input.extrusionId === 'thermo-mahogany';
  const isThermoWood =
    input.extrusionId === 'thermo-walnut' || isMahoganyExt;

  const woodExtMat = mats.createWoodMaterial(
    input.materialCategory === 'wood'
      ? input.panelSwatchColor
      : isMahoganyExt
        ? '#4E1F1B'
        : '#6B482D',
    input.materialCategory === 'wood'
      ? input.panelTextureUrl
      : isMahoganyExt
        ? '/images/collections/wood/finish-regency-mahogany.webp'
        : '/images/collections/wood/finish-gunstock-walnut.webp',
    input.onAsyncTextureReady
  );

  // Authentic Podium Pros Material Pairing:
  // On VH1 Custom / H2 Custom (Thermo Woodgrain), top/valance/base are Walnut/Mahogany while side extrusions remain Brushed Silver!
  const frameMat: THREE.Material =
    input.materialCategory === 'acrylic'
      ? mats.clearAcrylic
      : input.materialCategory === 'wood'
        ? woodExtMat
        : isSilverExt || isThermoWood
          ? mats.brushedSilverExtrusion
          : mats.matteBlackExtrusion;

  const seamMat: THREE.Material =
    isSilverExt || isThermoWood ? mats.silverGrooveDark : mats.darkRubber;

  const topBaseMat: THREE.Material =
    input.materialCategory === 'acrylic'
      ? mats.clearAcrylic
      : input.materialCategory === 'wood' || isThermoWood
        ? woodExtMat
        : mats.matteBlack;

  // Customizable front panel material
  let panelMat: THREE.Material = mats.brushedAluminumPanel;
  switch (input.panelKind) {
    case 'brushed':
      panelMat = mats.brushedAluminumPanel;
      break;
    case 'matte-black':
      panelMat = mats.matteBlackPanel;
      break;
    case 'clear':
      panelMat = mats.clearAcrylic;
      break;
    case 'frosted':
      panelMat = mats.frostedAcrylic;
      break;
    case 'komotex-black':
      panelMat = mats.komotexBlackPanel;
      break;
    case 'komotex-grey':
      panelMat = mats.komotexGreyPanel;
      break;
    case 'wood':
      panelMat = mats.createWoodMaterial(
        input.panelSwatchColor,
        input.panelTextureUrl,
        input.onAsyncTextureReady
      );
      break;
  }

  // Real-world proportions per archetype (1 unit ≈ 10 inches; standard lectern ~46-48" tall)
  const isWide =
    archetype === 'h2w' ||
    archetype === 'h2w-media' ||
    archetype === 'digital-h2w' ||
    archetype === 'digital-cs2' ||
    archetype === 'cs2' ||
    archetype === 'ada-accessible' ||
    archetype === 'wood-executive' ||
    archetype === 'wood-executive-ada' ||
    archetype === 'wood-empire';

  const isWaterTable =
    archetype === 'water-table-aluminum' || archetype === 'water-table-acrylic';

  const isVh1 = archetype === 'vh1';
  const cad = CAD_SPECS[archetype];
  const hasCadTop = Boolean(cad);

  const bodyW = cad
    ? cad.bodyW
    : isWaterTable
      ? 1.95
      : archetype === 'vh3'
        ? 2.48
        : archetype === 'octopod'
          ? 1.08
          : archetype === 'acrylic-z'
            ? 2.2
            : 2.38;

  const topW = cad
    ? cad.topW
    : isWaterTable
      ? 2.2
      : archetype === 'octopod'
        ? 2.95
        : bodyW + 0.68;

  const topD = cad ? cad.topD : isWaterTable ? 1.55 : isWide ? 2.15 : 1.95;
  const cadSlope = cad
    ? Math.asin(Math.min(0.95, (cad.frontH - cad.rearH) / Math.max(0.5, cad.topD)))
    : isWaterTable
      ? 0
      : 0.2;
  const topSlope = isWaterTable ? 0 : cadSlope;

  const hasFourCasters = input.accessories.lockingCasters || archetype === 'ada-accessible';
  const wheelY = hasFourCasters ? 0.16 : 0.08;
  const casterLift = archetype === 'ada-accessible' ? 0 : wheelY - 0.08;
  const cadTopThickness = cad ? cad.topThickness : input.materialCategory === 'acrylic' ? 0.085 : 0.1;

  const bodyH = cad
    ? (cad.frontH + cad.rearH) / 2 - cadTopThickness * Math.cos(topSlope) - 0.08
    : isWaterTable
      ? 3.2
      : 4.78;
  const bodyD = cad ? cad.bodyD : isWaterTable ? 1.4 : isWide ? 1.56 : 1.42;

  // Exact Reading-Top Center & Plane Equation (so every column/wall miters flush into underside!)
  const topCenterZ = cad ? cad.topCenterZ : 0.05;
  const topCenterY = cad
    ? (cad.frontH + cad.rearH) / 2 - cadTopThickness * Math.cos(topSlope) + (input.materialCategory === 'acrylic' ? 0 : casterLift)
    : wheelY + bodyH;
  const topUndersideYAtZ = (z: number) =>
    topCenterY - (z - topCenterZ) * Math.tan(topSlope) + (hasCadTop ? 0.005 : 0.015);

  // Front branding anchor defaults (1 Three.js unit = 10 inches)
  let brandZ = -bodyD * 0.45;
  let brandY = isWaterTable ? 1.75 : wheelY + bodyH * 0.66;
  let brandTiltX = 0;
  let brandMaxW = Math.min(1.6, bodyW * 0.68);
  let brandMaxH = isWaterTable ? 1.1 : 1.6;
  let brandTravelUp = 0.2;
  let brandTravelDown = 0.55;
  let isUpperHeaderZone = false;
  let csUsesBuiltInSignPanel = false;
  let fullPanelW = bodyW - 0.32;
  let fullPanelH = bodyH - 0.42;
  const hasDigitalScreen = archetype === 'digital-cs2' || archetype === 'digital-h2w';

  const lecternRoot = new THREE.Group();
  group.add(lecternRoot);

  // =========================================================================
  // 1. WHEELS / CASTERS & LEVELING GLIDES
  // =========================================================================
  if (input.materialCategory !== 'acrylic' && !isWaterTable) {
    const baseFootW = cad ? cad.baseW : bodyW + 0.36;
    const baseFootD = cad ? cad.baseD : bodyD + 0.24;
    const wheelSpanX =
      archetype === 'octopod'
        ? 1.05
        : Math.max(0.82, baseFootW * 0.41);
    const wheelZ = baseFootD * 0.4;
    const frontGlideZ = -baseFootD * 0.35;

    if (hasFourCasters) {
      const casterZSpan = baseFootD * 0.37;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.08), mats.chrome);
          bracket.position.set(sx * wheelSpanX, 0.13, sz * casterZSpan);
          lecternRoot.add(bracket);

          const wheel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.095, 0.095, 0.065, 18),
            mats.darkRubber
          );
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(sx * wheelSpanX, 0.095, sz * casterZSpan);
          wheel.castShadow = true;
          lecternRoot.add(wheel);
        }
      }
    } else {
      const wheelMat = new THREE.MeshStandardMaterial({
        color: '#6b7280',
        roughness: 0.7,
        metalness: 0.12,
      });
      disposables.push(wheelMat);

      for (const sx of [-1, 1]) {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.085, 20),
          wheelMat
        );
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(sx * wheelSpanX, 0.11, wheelZ);
        wheel.castShadow = true;
        lecternRoot.add(wheel);

        const hub = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.045, 0.092, 14),
          mats.darkRubber
        );
        hub.rotation.z = Math.PI / 2;
        hub.position.copy(wheel.position);
        lecternRoot.add(hub);

        const foot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.055, 0.075, 14),
          mats.darkRubber
        );
        foot.position.set(sx * wheelSpanX, 0.038, frontGlideZ);
        lecternRoot.add(foot);
      }

      const centerFoot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.075, 14),
        mats.darkRubber
      );
      centerFoot.position.set(0, 0.038, -baseFootD * 0.43);
      lecternRoot.add(centerFoot);
    }
  } else if (archetype === 'water-table-aluminum') {
    const glideGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.08, 14);
    disposables.push(glideGeo);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const glide = new THREE.Mesh(glideGeo, mats.darkRubber);
        glide.position.set(sx * (bodyW * 0.44), 0.04, sz * (bodyD * 0.4));
        lecternRoot.add(glide);
      }
    }
  }

  // =========================================================================
  // 2. ARCHETYPE-SPECIFIC BODY GEOMETRY (100% REAL-PHOTO FAITHFUL)
  // =========================================================================

  // --- A. ACRYLIC Z-SHAPE (cat-e1a95fd78c85.jpg) ---
  if (archetype === 'acrylic-z') {
    const t = 0.085;
    const zW = 2.35;
    const zBaseD = 1.78;
    const y0 = 0.045; // sits on chrome feet pads

    // Build clean non-intersecting offset ribbon of a smooth heat-bent Z polyline in (X = -Z world, Y = Y world)
    // Centerline points in (x = -worldZ, y = worldY):
    // P0: audience front edge of flat base (+0.85, y0 + t/2)
    // P1: presenter rear bend (-0.72, y0 + t/2)
    // P2: audience front top bend (+0.72, bodyH + 0.06)
    // P3: presenter rear edge of tilted reading top (-0.88, bodyH - 0.34)
    const centerPts: Array<[number, number]> = [];
    // Flat base front -> rear (stopping before curve)
    centerPts.push([0.86, y0 + t / 2]);
    centerPts.push([-0.54, y0 + t / 2]);
    // Smooth heat-bent bottom-rear corner arc
    for (let i = 1; i <= 7; i++) {
      const s = i / 8;
      const u = 1 - s;
      const x = u * u * -0.54 + 2 * u * s * -0.78 + s * s * -0.62;
      const y = u * u * (y0 + t / 2) + 2 * u * s * (y0 + t / 2) + s * s * (y0 + 0.38);
      centerPts.push([x, y]);
    }
    // Straight diagonal upward-forward slanted front sheet
    centerPts.push([0.52, bodyH - 0.22]);
    // Smooth heat-bent top-front corner arc
    for (let i = 1; i <= 7; i++) {
      const s = i / 8;
      const u = 1 - s;
      const x = u * u * 0.52 + 2 * u * s * 0.78 + s * s * 0.52;
      const y = u * u * (bodyH - 0.22) + 2 * u * s * (bodyH + 0.18) + s * s * (bodyH + 0.06);
      centerPts.push([x, y]);
    }
    // Sloped top reading desk toward presenter + small upturned book stop lip
    centerPts.push([-0.86, bodyH - 0.31]);

    // Offset centerline by ±t/2 along smooth miter normals to form closed Shape (zero self-intersection!)
    const upperPts: Array<[number, number]> = [];
    const lowerPts: Array<[number, number]> = [];
    for (let i = 0; i < centerPts.length; i++) {
      const prev = centerPts[Math.max(0, i - 1)];
      const next = centerPts[Math.min(centerPts.length - 1, i + 1)];
      const dx = next[0] - prev[0];
      const dy = next[1] - prev[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      upperPts.push([centerPts[i][0] + nx * (t / 2), centerPts[i][1] + ny * (t / 2)]);
      lowerPts.push([centerPts[i][0] - nx * (t / 2), centerPts[i][1] - ny * (t / 2)]);
    }

    const zShape = new THREE.Shape();
    zShape.moveTo(upperPts[0][0], upperPts[0][1]);
    for (let i = 1; i < upperPts.length; i++) zShape.lineTo(upperPts[i][0], upperPts[i][1]);
    for (let i = lowerPts.length - 1; i >= 0; i--) zShape.lineTo(lowerPts[i][0], lowerPts[i][1]);
    zShape.closePath();

    const zGeo = new THREE.ExtrudeGeometry(zShape, {
      depth: zW,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.008,
      bevelThickness: 0.008,
    });
    zGeo.translate(0, 0, -zW / 2);
    disposables.push(zGeo);

    const zMesh = new THREE.Mesh(zGeo, mats.clearAcrylic);
    zMesh.rotation.y = Math.PI / 2;
    zMesh.castShadow = true;
    zMesh.renderOrder = 2;
    lecternRoot.add(zMesh);

    const zLines = createAcrylicEdgeLines(zGeo);
    zLines.rotation.y = Math.PI / 2;
    lecternRoot.add(zLines);

    // Real Z-Shape vertical center triangular acrylic brace fin tucked cleanly under the slanted sheet
    const spineShape = new THREE.Shape();
    spineShape.moveTo(0.45, y0 + t);
    spineShape.lineTo(-0.56, y0 + t);
    spineShape.lineTo(0.28, bodyH - 0.68);
    spineShape.closePath();
    const spineGeo = new THREE.ExtrudeGeometry(spineShape, { depth: 0.075, bevelEnabled: false });
    spineGeo.translate(0, 0, -0.0375);
    disposables.push(spineGeo);
    const spine = new THREE.Mesh(spineGeo, mats.clearAcrylic);
    spine.rotation.y = Math.PI / 2;
    spine.renderOrder = 2;
    lecternRoot.add(spine);
    const spineLines = createAcrylicEdgeLines(spineGeo);
    spineLines.rotation.y = Math.PI / 2;
    lecternRoot.add(spineLines);

    // Curved triangular side wing gussets under upper reading surface (exact detail in cat-e1a95fd78c85.jpg)
    const gussetShape = new THREE.Shape();
    gussetShape.moveTo(0.46, bodyH - 0.05);
    gussetShape.lineTo(-0.78, bodyH - 0.34);
    gussetShape.quadraticCurveTo(-0.48, bodyH - 1.25, 0.16, bodyH - 1.48);
    gussetShape.closePath();
    const gussetGeo = new THREE.ExtrudeGeometry(gussetShape, { depth: 0.07, bevelEnabled: false });
    gussetGeo.translate(0, 0, -0.035);
    disposables.push(gussetGeo);
    for (const side of [-1, 1]) {
      const g = new THREE.Mesh(gussetGeo, mats.clearAcrylic);
      g.rotation.y = Math.PI / 2;
      g.position.x = side * (zW * 0.42);
      g.renderOrder = 2;
      lecternRoot.add(g);
      const gl = createAcrylicEdgeLines(gussetGeo);
      gl.rotation.y = Math.PI / 2;
      gl.position.copy(g.position);
      lecternRoot.add(gl);
    }

    // Clear acrylic paper stop lip along rear edge of Z reading surface
    const zLipGeo = new THREE.BoxGeometry(zW - 0.12, 0.09, 0.06);
    disposables.push(zLipGeo);
    const zLip = new THREE.Mesh(zLipGeo, mats.clearAcrylic);
    zLip.position.set(0, bodyH - 0.27, 0.84);
    zLip.rotation.x = 0.24;
    zLip.renderOrder = 2;
    lecternRoot.add(zLip);

    addAcrylicCornerFeet(lecternRoot, zW, zBaseD, mats.chrome, mats.darkRubber, disposables);

    // Optional tinted/frosted front accent panel if user selects non-clear panel
    if (input.panelKind !== 'clear' && input.panelKind !== 'frosted') {
      const accentGeo = new THREE.BoxGeometry(zW * 0.74, 2.35, 0.032);
      disposables.push(accentGeo);
      const accent = new THREE.Mesh(accentGeo, panelMat);
      accent.position.set(0, bodyH * 0.56, -0.02);
      accent.rotation.x = -0.27;
      lecternRoot.add(accent);
    }

    // Acrylic Z-Shape: slanted front panel, 4" below top fold, 12" x 12" max artwork area
    brandY = bodyH - 0.98;
    brandZ = 0.25;
    brandTiltX = -0.27;
    brandMaxW = 1.2;
    brandMaxH = 1.2;
    brandTravelUp = 0.14;
    brandTravelDown = 0.45;
  }

  // --- B. ACRYLIC COLLECTION: COLUMN, COLUMN FS, COLUMN FLARE, EVENING GALA, WATER TABLE ---
  else if (
    archetype === 'acrylic-column' ||
    archetype === 'acrylic-fs' ||
    archetype === 'acrylic-flare' ||
    archetype === 'acrylic-gala' ||
    archetype === 'water-table-acrylic'
  ) {
    // Official CAD Base Dimensions:
    // Column & Evening Gala: 20" x 20" (2.00 x 2.00); Column FS & Flare: 24" x 21" (2.40 x 2.10)
    const baseW = cad ? cad.baseW : 2.15;
    const baseD = cad ? cad.baseD : 1.65;
    const baseShape = createRoundedRectShape(baseW, baseD, 0.12);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.095,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.009,
      bevelThickness: 0.009,
    });
    disposables.push(baseGeo);
    const base = new THREE.Mesh(baseGeo, mats.clearAcrylic);
    base.rotation.x = Math.PI / 2;
    base.position.set(0, 0.135, 0);
    base.renderOrder = 2;
    lecternRoot.add(base);
    const baseLines = createAcrylicEdgeLines(baseGeo);
    baseLines.rotation.copy(base.rotation);
    baseLines.position.copy(base.position);
    lecternRoot.add(baseLines);

    addAcrylicCornerFeet(lecternRoot, baseW, baseD, mats.chrome, mats.darkRubber, disposables);

    const colStartY = 0.135;
    const acrylicFrontMat = input.panelKind === 'clear' ? mats.clearAcrylic : panelMat;

    // Shared CAD Speaking Surface AV Connection Strip (BNC light + dual XLR board-mounts)
    const addAcrylicAvStrip = (stripW: number, zPos: number) => {
      const stripY = topUndersideYAtZ(zPos) - 0.04;
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(stripW, 0.09, 0.24),
        mats.matteBlack
      );
      strip.position.set(0, stripY, zPos);
      strip.rotation.x = topSlope;
      lecternRoot.add(strip);

      // Subtle chrome BNC & dual XLR socket rings
      const sockGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.02, 14);
      disposables.push(sockGeo);
      for (const sx of [-stripW * 0.32, 0, stripW * 0.32]) {
        const sock = new THREE.Mesh(sockGeo, mats.chrome);
        sock.position.set(sx, stripY + 0.052, zPos);
        sock.rotation.x = topSlope;
        lecternRoot.add(sock);
      }
    };

    if (archetype === 'acrylic-gala') {
      // Official CAD Evening Gala: 46" F / 42" R, 27" x 20" top, 20" x 20" base, sleek V-prism column
      const fZ = -0.62;
      const rZ = 0.42;
      const halfRearW = 0.82;
      const t = 0.085;

      for (const side of [-1, 1] as const) {
        const pts: Pt2[] = [
          [0, fZ],
          [side * halfRearW, rZ],
          [side * (halfRearW - t), rZ + t * 0.5],
          [0, fZ + t * 1.35],
        ];
        const wGeo = createLoftedSolidGeometry(pts, pts, colStartY, topUndersideYAtZ);
        disposables.push(wGeo);
        const wMesh = new THREE.Mesh(wGeo, mats.clearAcrylic);
        wMesh.renderOrder = 2;
        lecternRoot.add(wMesh);
        lecternRoot.add(createAcrylicEdgeLines(wGeo));
      }

      addAcrylicAvStrip(1.22, -0.32);
      brandZ = fZ - 0.02;
      brandMaxW = 1.2;
      brandMaxH = 1.2;
      brandY = topUndersideYAtZ(fZ) - 0.4 - brandMaxH / 2;
      brandTravelUp = 0.18;
      brandTravelDown = 0.55;
      fullPanelW = 1.32;
      fullPanelH = 3.7;
    } else if (archetype === 'acrylic-flare') {
      // Official CAD Column Flare:
      // 47.5" F / 42" R, 27" x 24" top, 24" x 21" base.
      // Front face flares gracefully from 12" (1.20) bottom to 24" (2.40) top (with 9" / 0.90 straight upper wing!).
      // Side walls sweep backward from 10" (1.00) bottom depth to 15" (1.50) top depth (same side curve as FS!).
      const wallT = 0.08;
      const fZ = -0.66;
      const botBackZ = fZ + 1.0; // Exact 10" bottom depth
      const topBackZ = fZ + 1.5; // Exact 15" top depth
      const wingTopFrontY = topUndersideYAtZ(fZ);
      const wingTopBackY = topUndersideYAtZ(topBackZ);

      // Sweeping 10" -> 15" depth inner side walls at ±6" (±0.60, matching 12" lower column width)
      const flareSideShape = new THREE.Shape();
      flareSideShape.moveTo(fZ, colStartY);
      flareSideShape.lineTo(botBackZ, colStartY);
      flareSideShape.quadraticCurveTo(
        botBackZ + 0.08,
        colStartY + (wingTopBackY - colStartY) * 0.52,
        topBackZ,
        wingTopBackY - 0.36
      );
      flareSideShape.lineTo(topBackZ, wingTopBackY);
      flareSideShape.lineTo(fZ, wingTopFrontY);
      flareSideShape.closePath();

      const flareSideGeo = new THREE.ExtrudeGeometry(flareSideShape, {
        depth: wallT,
        bevelEnabled: false,
        curveSegments: 28,
      });
      flareSideGeo.translate(0, 0, -wallT / 2);
      disposables.push(flareSideGeo);

      for (const side of [-1, 1] as const) {
        const wall = new THREE.Mesh(flareSideGeo, mats.clearAcrylic);
        wall.rotation.y = -Math.PI / 2;
        wall.position.x = side * (0.6 - wallT / 2);
        wall.renderOrder = 2;
        lecternRoot.add(wall);
        const wl = createAcrylicEdgeLines(flareSideGeo);
        wl.rotation.copy(wall.rotation);
        wl.position.copy(wall.position);
        lecternRoot.add(wl);

        // 3 small lower cable-pass holes shown on CAD side elevation
        for (const hz of [fZ + 0.26, fZ + 0.44, fZ + 0.62]) {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.036, 0.008, 8, 16),
            mats.chrome
          );
          ring.rotation.y = Math.PI / 2;
          ring.position.set(side * 0.6, colStartY + 0.24, hz);
          lecternRoot.add(ring);
        }
      }

      // Iconic Flared Front Sheet: 12" (1.20) at base -> smooth outward sweep -> 24" (2.40) wide with 9" (0.90) straight upper wing!
      const fTopY = topUndersideYAtZ(fZ - wallT / 2);
      const flareH = fTopY - colStartY;
      const straightWingY = Math.max(flareH * 0.55, flareH - 0.9); // Top 9" is straight vertical at 24" wide!
      const flareFrontShape = new THREE.Shape();
      flareFrontShape.moveTo(-0.6, 0);
      flareFrontShape.lineTo(0.6, 0);
      flareFrontShape.lineTo(0.6, flareH * 0.14);
      flareFrontShape.quadraticCurveTo(0.68, flareH * 0.54, 1.2, straightWingY);
      flareFrontShape.lineTo(1.2, flareH);
      flareFrontShape.lineTo(-1.2, flareH);
      flareFrontShape.lineTo(-1.2, straightWingY);
      flareFrontShape.quadraticCurveTo(-0.68, flareH * 0.54, -0.6, flareH * 0.14);
      flareFrontShape.closePath();

      const flareFrontGeo = new THREE.ExtrudeGeometry(flareFrontShape, {
        depth: wallT,
        bevelEnabled: false,
        curveSegments: 28,
      });
      disposables.push(flareFrontGeo);
      const flareFront = new THREE.Mesh(flareFrontGeo, acrylicFrontMat);
      flareFront.position.set(0, colStartY, fZ - wallT);
      flareFront.renderOrder = 2;
      lecternRoot.add(flareFront);
      const ffl = createAcrylicEdgeLines(flareFrontGeo);
      ffl.position.copy(flareFront.position);
      lecternRoot.add(ffl);

      addAcrylicAvStrip(1.42, fZ + 0.32);
      // Official Signage PDF p.1 — Column Flare: 4" down from top, 16" W x 12" H max artwork area
      brandZ = fZ - wallT - 0.008;
      brandMaxW = 1.6;
      brandMaxH = 1.2;
      brandY = fTopY - 0.4 - brandMaxH / 2;
      brandTravelUp = 0.18;
      brandTravelDown = 0.45;
      fullPanelW = 1.65;
      fullPanelH = flareH * 0.85;
    } else if (archetype === 'acrylic-fs') {
      // Official CAD Column FS:
      // 47.5" F / 42" R, 27" x 24" top, 24" x 21" base, 18" (1.80) straight front width,
      // side walls sweep smoothly backward from 10" (1.00) bottom depth to 15" (1.50) top depth!
      const wallT = 0.08;
      const colW = 1.8; // Exact 18" front column width
      const fZ = -0.66;
      const botBackZ = fZ + 1.0; // Exact 10" bottom depth
      const topBackZ = fZ + 1.5; // Exact 15" top depth
      const wingTopFrontY = topUndersideYAtZ(fZ);
      const wingTopBackY = topUndersideYAtZ(topBackZ);

      const fsSideShape = new THREE.Shape();
      fsSideShape.moveTo(fZ, colStartY);
      fsSideShape.lineTo(botBackZ, colStartY);
      fsSideShape.quadraticCurveTo(
        botBackZ + 0.08,
        colStartY + (wingTopBackY - colStartY) * 0.52,
        topBackZ,
        wingTopBackY - 0.36
      );
      fsSideShape.lineTo(topBackZ, wingTopBackY);
      fsSideShape.lineTo(fZ, wingTopFrontY);
      fsSideShape.closePath();

      const fsGeo = new THREE.ExtrudeGeometry(fsSideShape, {
        depth: wallT,
        bevelEnabled: false,
        curveSegments: 28,
      });
      fsGeo.translate(0, 0, -wallT / 2);
      disposables.push(fsGeo);

      for (const side of [-1, 1] as const) {
        const wall = new THREE.Mesh(fsGeo, mats.clearAcrylic);
        wall.rotation.y = -Math.PI / 2;
        wall.position.x = side * (colW / 2 - wallT / 2);
        wall.renderOrder = 2;
        lecternRoot.add(wall);
        const wl = createAcrylicEdgeLines(fsGeo);
        wl.rotation.copy(wall.rotation);
        wl.position.copy(wall.position);
        lecternRoot.add(wl);

        // 3 small lower side grommet holes shown on CAD side elevation
        for (const hz of [fZ + 0.26, fZ + 0.44, fZ + 0.62]) {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.036, 0.008, 8, 16),
            mats.chrome
          );
          ring.rotation.y = Math.PI / 2;
          ring.position.set(side * (colW / 2), colStartY + 0.24, hz);
          lecternRoot.add(ring);
        }
      }

      const fPts: Pt2[] = [
        [-colW / 2, fZ - wallT],
        [colW / 2, fZ - wallT],
        [colW / 2, fZ],
        [-colW / 2, fZ],
      ];
      const fGeo = createLoftedSolidGeometry(fPts, fPts, colStartY, topUndersideYAtZ);
      disposables.push(fGeo);
      const front = new THREE.Mesh(fGeo, acrylicFrontMat);
      front.renderOrder = 2;
      lecternRoot.add(front);
      lecternRoot.add(createAcrylicEdgeLines(fGeo));

      addAcrylicAvStrip(1.42, fZ + 0.32);
      // Official Signage PDF p.1 — Column FS: 4" down from top, 12" W x 12" H max artwork area
      brandZ = fZ - wallT - 0.008;
      brandMaxW = 1.2;
      brandMaxH = 1.2;
      brandY = topUndersideYAtZ(fZ - wallT) - 0.4 - brandMaxH / 2;
      brandTravelUp = 0.18;
      brandTravelDown = 0.58;
      fullPanelW = colW - 0.14;
      fullPanelH = 4.0;
    } else {
      // Official CAD Acrylic Column (47.5" F / 42" R, 27" x 20" top, 20" x 20" base, 12" W x 8.25" D U-column)
      // & Acrylic Water Table
      const wallT = 0.08;
      const colW = isWaterTable ? bodyW : 1.2; // Exact 12" column width
      const colD = isWaterTable ? bodyD : 0.825; // Exact 8.25" column depth
      const fZ = isWaterTable ? -colD / 2 : -0.62;
      const rZ = fZ + colD;

      for (const side of [-1, 1] as const) {
        const x0 = side * (colW / 2 - wallT);
        const x1 = side * (colW / 2);
        const sidePts: Pt2[] = [
          [x0, fZ],
          [x1, fZ],
          [x1, rZ],
          [x0, rZ],
        ];
        const wGeo = createLoftedSolidGeometry(sidePts, sidePts, colStartY, topUndersideYAtZ);
        disposables.push(wGeo);
        const wall = new THREE.Mesh(wGeo, mats.clearAcrylic);
        wall.renderOrder = 2;
        lecternRoot.add(wall);
        lecternRoot.add(createAcrylicEdgeLines(wGeo));
      }

      const fPts: Pt2[] = [
        [-colW / 2, fZ - wallT],
        [colW / 2, fZ - wallT],
        [colW / 2, fZ],
        [-colW / 2, fZ],
      ];
      const fGeo = createLoftedSolidGeometry(fPts, fPts, colStartY, topUndersideYAtZ);
      disposables.push(fGeo);
      const front = new THREE.Mesh(fGeo, acrylicFrontMat);
      front.renderOrder = 2;
      lecternRoot.add(front);
      lecternRoot.add(createAcrylicEdgeLines(fGeo));

      if (!isWaterTable) {
        const shelfGeo = new THREE.BoxGeometry(colW - wallT * 2.05, 0.055, colD * 0.86);
        disposables.push(shelfGeo);
        const shelf = new THREE.Mesh(shelfGeo, mats.clearAcrylic);
        shelf.position.set(0, colStartY + 2.75, (fZ + rZ) / 2);
        shelf.renderOrder = 2;
        lecternRoot.add(shelf);
        addAcrylicAvStrip(1.06, fZ + 0.28);
      }

      // Official Signage PDF p.1 — Column: 4" down from top, 11" W x 11" H max artwork area
      brandZ = fZ - wallT - 0.008;
      brandMaxW = isWaterTable ? Math.min(1.1, colW * 0.82) : 1.1;
      brandMaxH = isWaterTable ? 1.1 : 1.1;
      brandY = isWaterTable ? 1.75 : topUndersideYAtZ(fZ - wallT) - 0.4 - brandMaxH / 2;
      brandTravelUp = 0.18;
      brandTravelDown = isWaterTable ? 0.35 : 0.58;
      fullPanelW = colW - 0.08;
      fullPanelH = isWaterTable ? 2.6 : 4.0;
    }
  }

  // --- C. ALUMINUM MOTORIZED ACCESSIBLE (Alum_Accessible_Podium_Dimensions.pdf) ---
  // Top: 40" x 24" (47" max front / 41" max rear), Base: 36.5" x 25" with rear wheelchair cutout,
  // Open 27.5" knee clearance between twin 9"-deep fluted columns, 35.5" x 15.5" x 11.5" fluted shroud
  // with 21.75" x 14" center front panel, twin fluted telescoping upper throat, and 8" x 7.5" rear water shelf.
  else if (archetype === 'ada-accessible') {
    const baseThickness = 0.11;
    // Exact 36.5" W (3.65) x 25" D (2.50 = 2.38 shape + 0.12 front bow), generous concave wheelchair rear cutout
    const baseShape = createArchedFrontBaseShape(3.65, 2.38, 0.24, 0.42);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: baseThickness,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    disposables.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, topBaseMat);
    baseMesh.position.set(0, wheelY + baseThickness, 0.06);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    const chassisBotY = wheelY + baseThickness;
    const shroudBotY = 2.75; // Exact 27.5" ADA wheelchair knee clearance!
    const shroudTopY = 4.3; // Exact 15.5" shroud height (2.75 + 1.55 = 4.30)!
    const colFrontZ = -0.78;
    const lowerBackZ = colFrontZ + 0.9; // Exact 9" deep lower fluted columns!
    const shroudBackZ = colFrontZ + 1.15; // Exact 11.5" deep mid-height fluted shroud!

    // Lower twin 9"-deep fluted aluminum columns — COMPLETELY OPEN knee space underneath (per CAD front elevation!)
    for (const side of [-1, 1] as const) {
      const outerX = side * 1.66; // ~33.2" outer span inside 36.5" base
      const innerX = side * 1.44;
      const fluted = makeFlutedExtrusionContour(innerX, outerX, colFrontZ, lowerBackZ, side, 5);
      const colGeo = createLoftedSolidGeometry(fluted.contour, fluted.contour, chassisBotY, () => shroudBotY + 0.04);
      disposables.push(colGeo);
      const col = new THREE.Mesh(colGeo, frameMat);
      col.castShadow = true;
      col.receiveShadow = true;
      lecternRoot.add(col);

      for (const g of fluted.fluteGrooves) {
        const gPts: Pt2[] = [
          [g.x - 0.005, g.z - 0.007],
          [g.x + 0.005, g.z - 0.007],
          [g.x + 0.005, g.z + 0.007],
          [g.x - 0.005, g.z + 0.007],
        ];
        const gGeo = createLoftedSolidGeometry(gPts, gPts, chassisBotY, () => shroudBotY + 0.04);
        disposables.push(gGeo);
        lecternRoot.add(new THREE.Mesh(gGeo, seamMat));
      }
    }

    // Mid-height Shroud: Exact 35.5" W (3.55) x 15.5" H (1.55) x 11.5" D (1.15)
    // Left & right 11.5"-deep fluted side enclosures flanking the 21.75" x 14" recessed front panel!
    const shroudHalfW = 3.55 / 2; // 1.775
    const panelHalfW = 2.175 / 2; // 1.0875 (exact 21.75" center panel!)
    for (const side of [-1, 1] as const) {
      const outerX = side * shroudHalfW;
      const innerX = side * (panelHalfW + 0.24);
      const sFluted = makeFlutedExtrusionContour(innerX, outerX, colFrontZ - 0.04, shroudBackZ, side, 6);
      const sGeo = createLoftedSolidGeometry(sFluted.contour, sFluted.contour, shroudBotY, () => shroudTopY);
      disposables.push(sGeo);
      const sCol = new THREE.Mesh(sGeo, frameMat);
      sCol.castShadow = true;
      sCol.receiveShadow = true;
      lecternRoot.add(sCol);

      for (const g of sFluted.fluteGrooves) {
        const gPts: Pt2[] = [
          [g.x - 0.005, g.z - 0.007],
          [g.x + 0.005, g.z - 0.007],
          [g.x + 0.005, g.z + 0.007],
          [g.x - 0.005, g.z + 0.007],
        ];
        const gGeo = createLoftedSolidGeometry(gPts, gPts, shroudBotY, () => shroudTopY);
        disposables.push(gGeo);
        lecternRoot.add(new THREE.Mesh(gGeo, seamMat));
      }
    }

    // Inner shroud frame cheek rails framing the 21.75" x 14" center panel
    const shroudCoreGeo = new THREE.BoxGeometry(3.55 - 0.52, shroudTopY - shroudBotY - 0.04, 0.96);
    disposables.push(shroudCoreGeo);
    const shroudCore = new THREE.Mesh(shroudCoreGeo, frameMat);
    shroudCore.position.set(0, (shroudBotY + shroudTopY) / 2, (colFrontZ + shroudBackZ) / 2 + 0.04);
    shroudCore.castShadow = true;
    shroudCore.receiveShadow = true;
    lecternRoot.add(shroudCore);

    // Exact 21.75" W x 14" H (2.175 x 1.40) customizable center front panel!
    const centerPanelGeo = new THREE.BoxGeometry(2.175, 1.4, 0.045);
    disposables.push(centerPanelGeo);
    const centerPanel = new THREE.Mesh(centerPanelGeo, panelMat);
    centerPanel.position.set(0, (shroudBotY + shroudTopY) / 2, colFrontZ - 0.02);
    centerPanel.castShadow = true;
    centerPanel.receiveShadow = true;
    lecternRoot.add(centerPanel);

    // Top & bottom overhanging horizontal shroud trim rims (36.2" W x 12.2" D)
    const rimGeo = new THREE.BoxGeometry(3.62, 0.08, 1.24);
    disposables.push(rimGeo);
    for (const ry of [shroudBotY, shroudTopY]) {
      const rim = new THREE.Mesh(rimGeo, topBaseMat);
      rim.position.set(0, ry, (colFrontZ - 0.04 + shroudBackZ) / 2);
      rim.castShadow = true;
      rim.receiveShadow = true;
      lecternRoot.add(rim);
    }

    // Twin fluted upper telescoping columns rising from shroud (4.30) cleanly into sloped 40" x 24" top!
    for (const side of [-1, 1] as const) {
      const uOuterX = side * 1.56;
      const uInnerX = side * 1.32;
      const uFluted = makeFlutedExtrusionContour(uInnerX, uOuterX, colFrontZ + 0.06, lowerBackZ - 0.02, side, 5);
      const uGeo = createLoftedSolidGeometry(uFluted.contour, uFluted.contour, shroudTopY, topUndersideYAtZ);
      disposables.push(uGeo);
      const uCol = new THREE.Mesh(uGeo, frameMat);
      uCol.castShadow = true;
      uCol.receiveShadow = true;
      lecternRoot.add(uCol);
    }

    // Exact CAD 8" x 7.5" (0.80 x 0.75) Rear Water Shelf protruding behind the shroud at ~28.5" H
    const adaWaterShelfGeo = new THREE.BoxGeometry(0.8, 0.06, 0.75);
    disposables.push(adaWaterShelfGeo);
    const adaWaterShelf = new THREE.Mesh(adaWaterShelfGeo, topBaseMat);
    adaWaterShelf.position.set(0, shroudBotY + 0.14, shroudBackZ + 0.34);
    adaWaterShelf.castShadow = true;
    adaWaterShelf.receiveShadow = true;
    lecternRoot.add(adaWaterShelf);

    // Side Motorized Up/Down Memory Control Keypad
    const keypadGroup = new THREE.Group();
    keypadGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.06), mats.matteBlack));
    const upBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.07, 0.02),
      new THREE.MeshBasicMaterial({ color: '#2490E3' })
    );
    upBtn.position.set(0, 0.06, 0.032);
    keypadGroup.add(upBtn);
    const dnBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.07, 0.02),
      new THREE.MeshBasicMaterial({ color: '#60a5fa' })
    );
    dnBtn.position.set(0, -0.06, 0.032);
    keypadGroup.add(dnBtn);
    keypadGroup.position.set(1.26, shroudTopY - 0.34, shroudBackZ + 0.03);
    lecternRoot.add(keypadGroup);

    // Official Signage PDF p.2 — Aluminum Accessible: 20.5" W x 13" H max artwork centered on 35.5" x 14.4" shroud
    brandZ = colFrontZ - 0.048;
    brandY = (shroudBotY + shroudTopY) / 2;
    brandMaxW = 2.05;
    brandMaxH = 1.3;
    brandTravelUp = 0.07;
    brandTravelDown = 0.07;
    fullPanelW = 2.15;
    fullPanelH = 1.38;
  }

  // --- D. ALUMINUM MOTORIZED ADJUSTABLE (Alum_Adjustable_Podium_Dimensions.pdf) ---
  // Top: 28" x 18.5" (47" max front / 42.5" max rear), Base: 24" x 17" arched/concave,
  // Lower Body: 31" H x 9" D fluted columns flanking 18.7" front panel + horizontal collar flange,
  // Upper Telescoping Throat: narrower fluted column (16" inner panel) into top + 8" x 7.5" rear water shelf.
  else if (archetype === 'motorized-adjustable') {
    const baseThickness = 0.1;
    // Exact 24" W (2.40) x 17" D (1.70 = 1.58 shape + 0.12 front arch peak) with concave rear cutout
    const baseShape = createArchedFrontBaseShape(2.4, 1.58, 0.24, 0.32);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: baseThickness,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    disposables.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, topBaseMat);
    baseMesh.position.set(0, wheelY + baseThickness, 0.06);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    const botY = wheelY + baseThickness;
    const collarY = botY + 3.1; // Exact 31" lower column height!
    const colFrontZ = -0.48;
    const colBackZ = 0.42; // Exact 9" (0.90) fluted aluminum side extrusion depth!
    const lowerInnerW = 1.87; // Exact 18.7" lower front panel width!
    const lowerColW = 0.19;
    const lowerOuterW = lowerInnerW + lowerColW * 2; // 22.5" (2.25)

    // Lower 9"-deep 5-flute aluminum side extrusions
    for (const side of [-1, 1] as const) {
      const innerX = side * (lowerInnerW / 2);
      const outerX = side * (lowerOuterW / 2);
      const fluted = makeFlutedExtrusionContour(innerX, outerX, colFrontZ, colBackZ, side, 5);
      const colGeo = createLoftedSolidGeometry(fluted.contour, fluted.contour, botY, () => collarY);
      disposables.push(colGeo);
      const col = new THREE.Mesh(colGeo, frameMat);
      col.castShadow = true;
      col.receiveShadow = true;
      lecternRoot.add(col);

      for (const g of fluted.fluteGrooves) {
        const gPts: Pt2[] = [
          [g.x - 0.005, g.z - 0.007],
          [g.x + 0.005, g.z - 0.007],
          [g.x + 0.005, g.z + 0.007],
          [g.x - 0.005, g.z + 0.007],
        ];
        const gGeo = createLoftedSolidGeometry(gPts, gPts, botY, () => collarY);
        disposables.push(gGeo);
        lecternRoot.add(new THREE.Mesh(gGeo, seamMat));
      }
    }

    // Recessed flat 18.7" x 31" customizable front panel + recessed rear enclosure panel
    const panelFrontZ = colFrontZ + 0.042;
    const frontPanelGeo = new THREE.BoxGeometry(lowerInnerW + 0.04, collarY - botY - 0.04, 0.045);
    disposables.push(frontPanelGeo);
    const frontFace = new THREE.Mesh(frontPanelGeo, panelMat);
    frontFace.position.set(0, (botY + collarY) / 2, panelFrontZ + 0.02);
    frontFace.castShadow = true;
    frontFace.receiveShadow = true;
    lecternRoot.add(frontFace);

    // Rear lower cavity enclosure wall (supports the 8" x 7.5" rear water shelf shown in isometric CAD!)
    const rearWallGeo = new THREE.BoxGeometry(lowerInnerW + 0.02, collarY - botY - 0.08, 0.045);
    disposables.push(rearWallGeo);
    const rearWall = new THREE.Mesh(rearWallGeo, frameMat);
    rearWall.position.set(0, (botY + collarY) / 2, colBackZ - 0.04);
    rearWall.castShadow = true;
    rearWall.receiveShadow = true;
    lecternRoot.add(rearWall);

    // Exact CAD 8" x 7.5" (0.80 x 0.75) Rear Water Shelf mounted on rear presenter face
    const adjWaterShelfGeo = new THREE.BoxGeometry(0.8, 0.055, 0.75);
    disposables.push(adjWaterShelfGeo);
    const adjWaterShelf = new THREE.Mesh(adjWaterShelfGeo, topBaseMat);
    adjWaterShelf.position.set(0, botY + 2.38, colBackZ + 0.34);
    adjWaterShelf.castShadow = true;
    adjWaterShelf.receiveShadow = true;
    lecternRoot.add(adjWaterShelf);

    // Crisp Horizontal Collar Flange Ring at top of 31" lower body
    const collarShape = createArchedFrontBaseShape(lowerOuterW + 0.16, 1.06, 0.14, 0.06);
    const collarGeo = new THREE.ExtrudeGeometry(collarShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.012,
      bevelThickness: 0.012,
    });
    disposables.push(collarGeo);
    const collar = new THREE.Mesh(collarGeo, topBaseMat);
    collar.position.set(0, collarY + 0.09, -0.02);
    collar.rotation.x = Math.PI / 2;
    collar.castShadow = true;
    collar.receiveShadow = true;
    lecternRoot.add(collar);

    // Narrower Telescoping Upper Column (Exact 16" inner front width per CAD!) rising cleanly into sloped top
    const upperInnerW = 1.6;
    const upperColW = 0.16;
    const upperOuterW = upperInnerW + upperColW * 2;
    const uFrontZ = colFrontZ + 0.06;
    const uBackZ = colBackZ - 0.06;

    for (const side of [-1, 1] as const) {
      const uFluted = makeFlutedExtrusionContour(
        side * (upperInnerW / 2),
        side * (upperOuterW / 2),
        uFrontZ,
        uBackZ,
        side,
        4
      );
      const uGeo = createLoftedSolidGeometry(uFluted.contour, uFluted.contour, collarY + 0.06, topUndersideYAtZ);
      disposables.push(uGeo);
      const uCol = new THREE.Mesh(uGeo, frameMat);
      uCol.castShadow = true;
      uCol.receiveShadow = true;
      lecternRoot.add(uCol);
    }

    const uFrontH = topUndersideYAtZ(uFrontZ + 0.03) - (collarY + 0.06);
    const uFrontPanel = new THREE.Mesh(
      new THREE.BoxGeometry(upperInnerW + 0.04, Math.max(0.2, uFrontH), 0.045),
      frameMat
    );
    uFrontPanel.position.set(0, collarY + 0.06 + uFrontH / 2, uFrontZ + 0.04);
    uFrontPanel.castShadow = true;
    lecternRoot.add(uFrontPanel);

    // Rear-side Motorized Height Control Keypad
    const keypadGroup = new THREE.Group();
    keypadGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.05), mats.matteBlack));
    const upBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.06, 0.02),
      new THREE.MeshBasicMaterial({ color: '#2490E3' })
    );
    upBtn.position.set(0, 0.05, 0.028);
    keypadGroup.add(upBtn);
    const dnBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.06, 0.02),
      new THREE.MeshBasicMaterial({ color: '#60a5fa' })
    );
    dnBtn.position.set(0, -0.05, 0.028);
    keypadGroup.add(dnBtn);
    keypadGroup.position.set(upperInnerW * 0.36, collarY + 0.55, uBackZ);
    lecternRoot.add(keypadGroup);

    // Official Signage PDF p.2 — Aluminum Adjustable: 4" down from collar on 17.7" x 31" lower panel, 14" x 14" max artwork
    brandZ = panelFrontZ - 0.014;
    brandMaxW = 1.4;
    brandMaxH = 1.4;
    brandY = collarY - 0.4 - brandMaxH / 2;
    brandTravelUp = 0.18;
    brandTravelDown = 0.48;
    fullPanelW = lowerInnerW - 0.02;
    fullPanelH = 3.02;
  }

  // --- E. OCTOPOD LECTERN (cat-ecad77c063a4.jpg) ---
  else if (archetype === 'octopod') {
    // Wide arched-front matte black base plate
    const baseShape = createArchedFrontBaseShape(2.55, 1.65, 0.32, 0.04);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    disposables.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, topBaseMat);
    baseMesh.position.set(0, wheelY + 0.1, 0);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    // Single sleek vertical oval-cylindrical split aluminum column mitered FLUSH to sloped reading top!
    const colStartY = wheelY + 0.08;
    const rx = 0.54;
    const rz = 0.41;
    const ovalPts: Pt2[] = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      ovalPts.push([Math.cos(a) * rx, Math.sin(a) * rz]);
    }
    const colGeo = createLoftedSolidGeometry(ovalPts, ovalPts, colStartY, topUndersideYAtZ);
    disposables.push(colGeo);
    const centerCol = new THREE.Mesh(colGeo, frameMat);
    centerCol.castShadow = true;
    centerCol.receiveShadow = true;
    lecternRoot.add(centerCol);

    // Iconic crisp vertical center split-seam running straight down the front & rear of Octopod column
    const seamTopY = topUndersideYAtZ(-rz);
    const seamGeo = new THREE.BoxGeometry(0.02, seamTopY - colStartY, rz * 2 + 0.018);
    disposables.push(seamGeo);
    const centerSeam = new THREE.Mesh(seamGeo, seamMat);
    centerSeam.position.set(0, (colStartY + seamTopY) / 2, 0);
    lecternRoot.add(centerSeam);

    brandZ = -rz - 0.025;
    brandY = wheelY + bodyH * 0.58;
    brandMaxW = 0.96;
    fullPanelW = 1.02;
    fullPanelH = bodyH * 0.85;
  }

  // --- F. CS1, CS2 & CS2 DIGITAL (Official CAD: CS1, CS2, CS2 Digital Display PDFs) ---
  // Exact 5"-diameter (radius 0.25) twin FLUTED cylindrical aluminum columns, open lower space on CS1/CS2,
  // 18"x13" (CS1) / 23"x15" (CS2) front plaque on 4 standoffs, 22.25"x38" portrait display on CS2 Digital,
  // and exact CAD rear water shelves!
  else if (archetype === 'cs1' || archetype === 'cs2' || archetype === 'digital-cs2') {
    const isCs1 = archetype === 'cs1';
    const isCs2Digital = archetype === 'digital-cs2';

    // Exact CAD Base Plate: CS1 = 26" x 18" (2.60 x 1.80); CS2 & CS2 Digital = 29.5" x 18" (2.95 x 1.80)
    const baseW = cad ? cad.baseW : isCs1 ? 2.6 : 2.95;
    const baseD = cad ? cad.baseD : 1.8;
    const baseShape = createRoundedRectShape(baseW, baseD, 0.14);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    disposables.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, topBaseMat);
    baseMesh.position.set(0, wheelY + 0.1, 0);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    const colStartY = wheelY + 0.085;
    // Official CAD column diameter = 5" (radius = 0.25) across ALL THREE CS models
    const cylRadius = 0.25;
    // Exact clear inner gaps from CAD:
    // CS1 = 11.75" clear -> colSpan = 1.175/2 + 0.25 = 0.8375 (outer 21.75")
    // CS2 = 16.5" clear  -> colSpan = 1.65/2 + 0.25 = 1.075 (outer 26.5")
    // CS2 Digital = 22.25" screen mounted across front of columns inset cleanly inside 29.5" base -> colSpan = 1.17 (outer 28.4")
    const colSpan = isCs1 ? 0.8375 : isCs2Digital ? 1.17 : 1.075;
    const clearGap = colSpan * 2 - cylRadius * 2;

    // Signature CS-Line TWIN 5" FLUTED CYLINDRICAL ALUMINUM COLUMNS — mitered FLUSH to sloped reading top
    for (const side of [-1, 1] as const) {
      const cx = side * colSpan;
      const { contour, fluteGrooves } = makeFlutedCylinderContour(cx, 0, cylRadius, 12);
      const cylGeo = createLoftedSolidGeometry(contour, contour, colStartY, topUndersideYAtZ);
      disposables.push(cylGeo);
      const cyl = new THREE.Mesh(cylGeo, frameMat);
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      lecternRoot.add(cyl);

      // Crisp machined vertical flute shadow lines along every cylinder groove
      for (const gPos of fluteGrooves) {
        const gTopY = topUndersideYAtZ(gPos.z);
        const gGeo = new THREE.BoxGeometry(0.011, Math.max(0.2, gTopY - colStartY), 0.011);
        disposables.push(gGeo);
        const gMesh = new THREE.Mesh(gGeo, seamMat);
        gMesh.position.set(gPos.x, (colStartY + gTopY) / 2, gPos.z);
        lecternRoot.add(gMesh);
      }
    }

    // Horizontal bottom & upper structural tie-bars between twin 5" columns (leaving CS1 & CS2 lower cavity OPEN per CAD!)
    const railTopY = topUndersideYAtZ(0) - 0.065;
    const tieGeo = new THREE.BoxGeometry(clearGap + 0.14, 0.095, 0.14);
    disposables.push(tieGeo);
    for (const ry of [colStartY + 0.09, railTopY]) {
      const rail = new THREE.Mesh(tieGeo, frameMat);
      rail.position.set(0, ry, 0);
      rail.castShadow = true;
      lecternRoot.add(rail);
    }

    // Exact CAD Rear Water Shelf projecting cleanly behind the twin 5" columns:
    // CS1 = 18" x 7" at 29" H | CS2 = 20" x 9" at ~30" H | CS2 Digital = 22.25" x 6" at ~30.5" H
    const shelfW = isCs1 ? 1.8 : isCs2Digital ? 2.225 : 2.0;
    const shelfD = isCs1 ? 0.7 : isCs2Digital ? 0.6 : 0.9;
    const shelfY = (isCs1 ? 2.9 : isCs2Digital ? 3.05 : 3.0) + casterLift;
    const shelfZ = cylRadius * 0.4 + shelfD / 2 - 0.04;
    const rearShelfGeo = new THREE.BoxGeometry(shelfW, 0.075, shelfD);
    disposables.push(rearShelfGeo);
    const rearShelf = new THREE.Mesh(rearShelfGeo, topBaseMat);
    rearShelf.position.set(0, shelfY, shelfZ);
    rearShelf.castShadow = true;
    rearShelf.receiveShadow = true;
    lecternRoot.add(rearShelf);

    // Subtle side L-brackets anchoring the water shelf into the rear of both fluted cylinders
    const brkGeo = new THREE.BoxGeometry(0.055, 0.16, shelfD * 0.62);
    disposables.push(brkGeo);
    for (const side of [-1, 1] as const) {
      const brk = new THREE.Mesh(brkGeo, frameMat);
      brk.position.set(side * (colSpan - 0.08), shelfY - 0.1, shelfZ - shelfD * 0.12);
      lecternRoot.add(brk);
    }

    if (!hasDigitalScreen) {
      // Official Signage PDF p.3 — TWO CS1/CS2 Branding Modes:
      // 1) Acrylic Sign Panel (default / 'vinyl-acrylic' / 'none'):
      //    CS1: 18" x 13" plaque (17" x 12" max artwork) | CS2: 23" x 15" plaque (22" x 14" max artwork)
      // 2) Direct to Panel ('vinyl-direct', 'dimensional', 'vinyl-magnetic', 'vinyl-panel'):
      //    CS1: 12" x 39" full panel (4" top margin, 10" x 10" max art) | CS2: 16.81" x 39" full panel (4" top margin, 12" x 12" max art)
      csUsesBuiltInSignPanel =
        input.brandingStyle === 'vinyl-acrylic' || input.brandingStyle === 'none';

      if (csUsesBuiltInSignPanel) {
        const plaqueW = isCs1 ? 1.8 : 2.3;
        const plaqueH = isCs1 ? 1.3 : 1.5;
        const plaqueY = (isCs1 ? 3.45 : 3.42) + casterLift;
        const plaqueZ = -cylRadius - 0.065;
        const useClearPlaque = input.panelKind === 'clear';

        const csPlaqueGeo = new THREE.BoxGeometry(plaqueW, plaqueH, 0.038);
        disposables.push(csPlaqueGeo);
        const csPlaque = new THREE.Mesh(csPlaqueGeo, useClearPlaque ? mats.clearAcrylic : panelMat);
        csPlaque.position.set(0, plaqueY, plaqueZ);
        csPlaque.castShadow = !useClearPlaque;
        csPlaque.receiveShadow = true;
        if (useClearPlaque) csPlaque.renderOrder = 3;
        lecternRoot.add(csPlaque);

        if (useClearPlaque || input.panelKind === 'frosted') {
          const csLines = createAcrylicEdgeLines(csPlaqueGeo, '#ffffff');
          csLines.position.copy(csPlaque.position);
          lecternRoot.add(csLines);
        }

        const standoffMat = isSilverExt || isThermoWood ? mats.chrome : mats.matteBlack;
        const pinGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.13, 20);
        disposables.push(pinGeo);
        const pinX = isCs1 ? 0.8 : 1.04;
        const pinYOff = plaqueH * 0.38;
        for (const sx of [-pinX, pinX]) {
          for (const sy of [plaqueY - pinYOff, plaqueY + pinYOff]) {
            const pin = new THREE.Mesh(pinGeo, standoffMat);
            pin.rotation.x = Math.PI / 2;
            pin.position.set(sx, sy, plaqueZ + 0.036);
            pin.castShadow = true;
            lecternRoot.add(pin);
          }
        }

        brandZ = plaqueZ - 0.022;
        brandY = plaqueY;
        brandMaxW = isCs1 ? 1.7 : 2.2;
        brandMaxH = isCs1 ? 1.2 : 1.4;
        brandTravelUp = 0.06;
        brandTravelDown = 0.06;
        fullPanelW = plaqueW;
        fullPanelH = plaqueH;
      } else {
        // Direct-to-Panel mode: full-height 39" architectural center panel between twin 5" columns
        const directPanelW = isCs1 ? 1.2 : 1.681;
        const directPanelTopY = railTopY - 0.04;
        const directPanelBotY = colStartY + 0.13;
        const directPanelH = Math.max(3.6, directPanelTopY - directPanelBotY);
        const directPanelGeo = new THREE.BoxGeometry(directPanelW, directPanelH, 0.065);
        disposables.push(directPanelGeo);
        const directPanel = new THREE.Mesh(directPanelGeo, panelMat);
        directPanel.position.set(0, directPanelBotY + directPanelH / 2, 0);
        directPanel.castShadow = true;
        directPanel.receiveShadow = true;
        lecternRoot.add(directPanel);

        brandZ = -0.038;
        brandMaxW = isCs1 ? 1.0 : 1.2;
        brandMaxH = isCs1 ? 1.0 : 1.2;
        brandY = directPanelTopY - 0.4 - brandMaxH / 2;
        brandTravelUp = 0.18;
        brandTravelDown = 0.62;
        fullPanelW = directPanelW - 0.04;
        fullPanelH = directPanelH - 0.06;
      }
    } else {
      // CS2 Digital Display (CS2_Digital_Display_Podium_Dimensions.pdf):
      // Exact 22.25" W x 38" H (2.225 x 3.80) slim-bezel portrait monitor mounted across front of twin 5" fluted columns
      const screenW = 2.225;
      const screenH = 3.8;
      const screenY = colStartY + 0.24 + screenH / 2;
      const bezelZ = -cylRadius - 0.068;

      const bezelGeo = new THREE.BoxGeometry(screenW + 0.1, screenH + 0.1, 0.105);
      disposables.push(bezelGeo);
      const bezel = new THREE.Mesh(bezelGeo, mats.matteBlack);
      bezel.position.set(0, screenY, bezelZ);
      bezel.castShadow = true;
      lecternRoot.add(bezel);

      const screenMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.12,
        metalness: 0.05,
        emissive: '#1e3a5f',
        emissiveIntensity: 0.35,
      });
      disposables.push(screenMat);

      const screenGeo = new THREE.PlaneGeometry(screenW, screenH);
      disposables.push(screenGeo);
      const screenPlane = new THREE.Mesh(screenGeo, screenMat);
      screenPlane.position.set(0, screenY, bezelZ - 0.056);
      screenPlane.rotation.y = Math.PI;
      lecternRoot.add(screenPlane);

      const digitalCtrl = buildDigitalScreenTexture(
        input.productName,
        input.logoDataUrl,
        input.maxAnisotropy,
        (tex) => {
          disposables.push(tex);
          screenMat.map = tex;
          screenMat.emissiveMap = tex;
          screenMat.emissive.set('#ffffff');
          screenMat.emissiveIntensity = 0.48;
          screenMat.needsUpdate = true;
          input.onAsyncTextureReady();
        },
        input.logoScale ?? 1,
        input.logoOffsetY ?? 0
      );
      cancelCallbacks.push(digitalCtrl.cancel);
      logoTransformUpdaters.push((s, oy) => {
        digitalCtrl.updateTransform(s, oy);
      });
      brandZ = bezelZ - 0.06;
      fullPanelW = screenW;
      fullPanelH = screenH;
    }
  }

  // --- G. WOOD CABINETRY COLLECTION (ALL 6 OFFICIAL CAD MODELS — EXACT DIMENSIONS & INTERIOR CABINETRY) ---
  else if (
    archetype === 'wood-executive' ||
    archetype === 'wood-executive-ada' ||
    archetype === 'wood-collegiate' ||
    archetype === 'wood-empire' ||
    archetype === 'wood-concierge' ||
    archetype === 'wood-speaker'
  ) {
    const bodyWoodMat = panelMat;
    const accentTrimMat =
      archetype === 'wood-executive' && input.extrusionId === 'black'
        ? mats.matteBlack
        : bodyWoodMat;
    const wallT = 0.085;

    // Helper: every wood cap top surface lands at exact CAD frontH / rearH (aligned with topUndersideYAtZ!)
    const woodDeckBotY = (z: number) => topUndersideYAtZ(z);
    const frontTopY = woodDeckBotY(-topD * 0.48);
    const backTopY = woodDeckBotY(topD * 0.48);

    if (archetype === 'wood-executive' || archetype === 'wood-executive-ada') {
      // Official CAD:
      // Executive Non-Adjustable: 30"x24" top (48" F / 43" R), 30"x19" curved plinth, concave-rear side walls + interior shelf
      // Executive Adjustable:     28"x22" top (48" F / 40.5" R mid-travel), 28"x18" plinth, recessed lower telescoping pedestal
      const isAda = archetype === 'wood-executive-ada';
      const plinthW = isAda ? 2.8 : 3.0;
      const plinthD = isAda ? 1.8 : 1.9;
      const cabW = isAda ? 2.68 : 2.84;
      const cabFrontZ = -plinthD * 0.46;
      const cabBackZ = plinthD * 0.46;
      const frontBow = isAda ? 0.19 : 0.21;

      // Curved-Front Solid Hardwood Base Plinth
      const plinthPts = makeCurvedFrontCabinetContour(plinthW, cabFrontZ - 0.02, cabBackZ + 0.04, frontBow + 0.02, 24);
      const plinthGeo = createLoftedSolidGeometry(plinthPts, plinthPts, wheelY, () => wheelY + 0.22);
      disposables.push(plinthGeo);
      const plinth = new THREE.Mesh(plinthGeo, accentTrimMat);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      lecternRoot.add(plinth);

      // Executive Adjustable (1WEXAD): Recessed curved-front telescoping lower pedestal
      const upperStartY = isAda ? wheelY + 1.18 : wheelY + 0.21;
      if (isAda) {
        const pedPts = makeCurvedFrontCabinetContour(cabW * 0.88, cabFrontZ + 0.06, cabBackZ - 0.06, frontBow * 0.85, 22);
        const pedGeo = createLoftedSolidGeometry(pedPts, pedPts, wheelY + 0.21, () => upperStartY + 0.05);
        disposables.push(pedGeo);
        const ped = new THREE.Mesh(pedGeo, bodyWoodMat);
        ped.castShadow = true;
        ped.receiveShadow = true;
        lecternRoot.add(ped);

        // Motorized height control keypad inside rear upper cavity
        const keypadGeo = new THREE.BoxGeometry(0.16, 0.28, 0.05);
        disposables.push(keypadGeo);
        const keypad = new THREE.Mesh(keypadGeo, mats.matteBlack);
        keypad.position.set(cabW * 0.34, frontTopY - 0.88, cabBackZ - 0.08);
        lecternRoot.add(keypad);
      }

      // Curved-Front Solid Hardwood Front Shell (open-rear cabinetry matching the Rear 3/4 CAD drawing!)
      const ledgeY = (isAda ? 3.68 : 3.74) + casterLift;
      const frontShellGeo = createCurvedTaperedPanelGeometry(
        cabW,
        cabW,
        cabFrontZ,
        frontBow,
        0.1,
        upperStartY,
        (z) => woodDeckBotY(z) + 0.02,
        24
      );
      disposables.push(frontShellGeo);
      const frontShell = new THREE.Mesh(frontShellGeo, bodyWoodMat);
      frontShell.castShadow = true;
      frontShell.receiveShadow = true;
      lecternRoot.add(frontShell);

      // Left & Right Curved-Rear-Cutout Side Cheek Walls (signature Executive side profile:
      // wider at upper shelf/hood, smoothly scalloped inward along the lower rear for presenter knee room!)
      const sideOuterHalfW = cabW / 2;
      const sideProfileShape = new THREE.Shape();
      // Shape X = world Z, Shape Y = world Y
      sideProfileShape.moveTo(cabFrontZ + 0.02, upperStartY);
      sideProfileShape.lineTo(cabBackZ - 0.26, upperStartY);
      sideProfileShape.lineTo(cabBackZ - 0.26, upperStartY + (ledgeY - upperStartY) * 0.5);
      sideProfileShape.quadraticCurveTo(
        cabBackZ - 0.24,
        ledgeY - 0.55,
        cabBackZ + 0.02,
        ledgeY - 0.05
      );
      sideProfileShape.lineTo(cabBackZ + 0.02, woodDeckBotY(cabBackZ + 0.02) + 0.02);
      sideProfileShape.lineTo(cabFrontZ + 0.02, woodDeckBotY(cabFrontZ + 0.02) + 0.02);
      sideProfileShape.closePath();

      const sideWallGeo = new THREE.ExtrudeGeometry(sideProfileShape, {
        depth: wallT,
        bevelEnabled: false,
      });
      sideWallGeo.translate(0, 0, -wallT / 2);
      disposables.push(sideWallGeo);
      for (const side of [-1, 1] as const) {
        const wall = new THREE.Mesh(sideWallGeo, bodyWoodMat);
        wall.rotation.y = -Math.PI / 2; // maps shape +X -> world +Z (rear)
        wall.position.x = side * (sideOuterHalfW - wallT / 2);
        wall.castShadow = true;
        wall.receiveShadow = true;
        lecternRoot.add(wall);
      }

      // Open-Rear Interior Presenter Shelf (clearly shown in Executive Rear 3/4 CAD drawing)
      const intShelfY = isAda ? 2.48 + casterLift : 2.32 + casterLift;
      const intShelfD = (cabBackZ - 0.28) - (cabFrontZ + 0.14);
      const intShelfGeo = new THREE.BoxGeometry(cabW - wallT * 2 + 0.02, 0.075, intShelfD);
      disposables.push(intShelfGeo);
      const intShelf = new THREE.Mesh(intShelfGeo, bodyWoodMat);
      intShelf.position.set(0, intShelfY, (cabFrontZ + 0.14 + cabBackZ - 0.28) / 2);
      intShelf.castShadow = true;
      intShelf.receiveShadow = true;
      lecternRoot.add(intShelf);

      // Executive Adjustable: recessed dark rear cable/lift shroud trim band directly below deck
      if (isAda) {
        const louverGeo = new THREE.BoxGeometry(cabW - wallT * 2, 0.42, 0.08);
        disposables.push(louverGeo);
        const louver = new THREE.Mesh(louverGeo, mats.matteBlack);
        louver.position.set(0, ledgeY - 0.22, cabFrontZ + 0.48);
        lecternRoot.add(louver);
      }

      // Signature Overhanging Horizontal Mid-Band Cornice Ledge (30" W on Exec, 28" W on Exec ADA)
      const ledgePts = makeCurvedFrontCabinetContour(
        plinthW + 0.06,
        cabFrontZ - 0.06,
        cabBackZ + 0.08,
        frontBow + 0.04,
        24
      );
      const ledgeGeo = createLoftedSolidGeometry(ledgePts, ledgePts, ledgeY - 0.05, () => ledgeY + 0.05);
      disposables.push(ledgeGeo);
      const ledge = new THREE.Mesh(ledgeGeo, accentTrimMat);
      ledge.castShadow = true;
      ledge.receiveShadow = true;
      lecternRoot.add(ledge);

      // Exact Curved-Front Overhanging Sloped Top Reading Deck (30"x24" / 28"x22", exact CAD frontH / rearH!)
      const capBackZ = topCenterZ + (topD * Math.cos(topSlope)) / 2;
      const capFrontZ = topCenterZ - (topD * Math.cos(topSlope)) / 2 + frontBow * 0.45;
      const capPts = makeCurvedFrontCabinetContour(topW, capFrontZ, capBackZ, frontBow + 0.05, 24);
      const capGeo = createLoftedSolidGeometry(capPts, capPts, 0, () => cadTopThickness);
      const cPos = capGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cPos.count; i++) {
        const ly = cPos.getY(i);
        const lz = cPos.getZ(i);
        cPos.setY(i, woodDeckBotY(lz) + ly);
      }
      cPos.needsUpdate = true;
      capGeo.computeVertexNormals();
      disposables.push(capGeo);
      const capMesh = new THREE.Mesh(capGeo, accentTrimMat);
      capMesh.castShadow = true;
      capMesh.receiveShadow = true;
      lecternRoot.add(capMesh);

      // Raised Wooden Book Stop along presenter rear edge
      const woodStopGeo = new THREE.BoxGeometry(topW - 0.16, 0.075, 0.055);
      disposables.push(woodStopGeo);
      const woodStop = new THREE.Mesh(woodStopGeo, accentTrimMat);
      woodStop.position.set(0, woodDeckBotY(capBackZ - 0.05) + cadTopThickness + 0.032, capBackZ - 0.05);
      woodStop.rotation.x = topSlope;
      woodStop.castShadow = true;
      lecternRoot.add(woodStop);

      // Official Signage PDF p.6 — Executive Adjustable & Non-Adjustable:
      // Zone A (Upper Logo / 'vinyl-acrylic'): 24" W x 6" H centered in upper hood band above mid-ledge
      // Zone B (Lower Front Panel): 4" down from mid-band ledge, 16" W x 16" H max artwork area
      const hoodTopY = woodDeckBotY(cabFrontZ - frontBow);
      if (input.brandingStyle === 'vinyl-acrylic') {
        isUpperHeaderZone = true;
        brandZ = cabFrontZ - frontBow - 0.016;
        brandY = (ledgeY + 0.05 + hoodTopY) / 2;
        brandMaxW = 2.4;
        brandMaxH = 0.6;
        brandTravelUp = 0.04;
        brandTravelDown = 0.04;
        fullPanelW = 2.4;
        fullPanelH = 0.6;
      } else {
        brandZ = cabFrontZ - frontBow - 0.018;
        brandMaxW = 1.6;
        brandMaxH = 1.6;
        brandY = ledgeY - 0.05 - 0.4 - brandMaxH / 2;
        brandTravelUp = 0.16;
        brandTravelDown = isAda ? 0.25 : 0.55;
        fullPanelW = cabW * 0.8;
        fullPanelH = (ledgeY - upperStartY) * 0.85;
      }
    } else if (archetype === 'wood-empire') {
      // Official CAD: Empire_Podium_Dimensions.pdf
      // Top: 25" W x 20.5" sloped D (47.5" F / 43" R) | Base Plinth: 24" W x 19" D
      // CRITICAL SIDE PROFILE: Rear wall is STRAIGHT VERTICAL (backZ = +0.86), while FRONT face leans forward
      // from 15.5" D at bottom (botFrontZ = -0.69) to 20" D at top (topFrontZ = -1.14)!
      // Open rear cavity with 14.5" W x 12" D interior shelf!
      const plinthW = 2.4;
      const plinthD = 1.9;
      const plinthGeo = new THREE.BoxGeometry(plinthW, 0.2, plinthD);
      disposables.push(plinthGeo);
      const plinth = new THREE.Mesh(plinthGeo, bodyWoodMat);
      plinth.position.set(0, wheelY + 0.1, 0);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      lecternRoot.add(plinth);

      const wallStartY = wheelY + 0.2;
      const backZ = 0.86;
      const botFrontZ = backZ - 1.55; // exact 15.5" bottom depth
      const topFrontZ = backZ - 2.0;  // exact 20.0" top depth
      const botHW = 0.86;             // 17.2" bottom cabinet width (tapers up to 22.8" top width)
      const topHW = 1.14;
      const botChamfer = 0.24;
      const topChamfer = 0.34;

      // Front Solid Hardwood Center Plank (leans forward from botFrontZ -> topFrontZ & widens botHW -> topHW!)
      const makeFrontPlank = (hw: number, fz: number, ch: number): Pt2[] => [
        [-hw + ch - 0.02, fz - 0.03],
        [hw - ch + 0.02, fz - 0.03],
        [hw - ch + 0.02, fz + 0.06],
        [-hw + ch - 0.02, fz + 0.06],
      ];
      const frontPlankGeo = createLoftedSolidGeometry(
        makeFrontPlank(botHW, botFrontZ, botChamfer),
        makeFrontPlank(topHW, topFrontZ, topChamfer),
        wallStartY,
        woodDeckBotY
      );
      disposables.push(frontPlankGeo);
      const frontPlank = new THREE.Mesh(frontPlankGeo, bodyWoodMat);
      frontPlank.castShadow = true;
      frontPlank.receiveShadow = true;
      lecternRoot.add(frontPlank);

      // Left & Right Brushed Stainless Chamfered Corner Pillars + Solid Hardwood Side Walls (leaving REAR OPEN!)
      for (const side of [-1, 1] as const) {
        const makeCornerInlay = (hw: number, fz: number, ch: number): Pt2[] => [
          [side * (hw - ch), fz],
          [side * hw, fz + ch],
          [side * (hw - 0.08), fz + ch + 0.06],
          [side * (hw - ch - 0.04), fz + 0.08],
        ];
        const cornerGeo = createLoftedSolidGeometry(
          makeCornerInlay(botHW, botFrontZ, botChamfer),
          makeCornerInlay(topHW, topFrontZ, topChamfer),
          wallStartY,
          woodDeckBotY
        );
        disposables.push(cornerGeo);
        const cornerMesh = new THREE.Mesh(cornerGeo, mats.brushedSilverExtrusion);
        cornerMesh.castShadow = true;
        cornerMesh.receiveShadow = true;
        lecternRoot.add(cornerMesh);

        // Rear-side vertical stainless accent trim strip along back edge
        const makeRearRib = (hw: number): Pt2[] => [
          [side * hw, backZ - 0.2],
          [side * hw, backZ],
          [side * (hw - 0.14), backZ],
          [side * (hw - 0.14), backZ - 0.2],
        ];
        const rearRibGeo = createLoftedSolidGeometry(
          makeRearRib(botHW),
          makeRearRib(topHW),
          wallStartY,
          woodDeckBotY
        );
        disposables.push(rearRibGeo);
        const rearRib = new THREE.Mesh(rearRibGeo, mats.brushedSilverExtrusion);
        rearRib.castShadow = true;
        lecternRoot.add(rearRib);

        // Solid Hardwood Side Cheek Wall (vertical rear edge, forward-leaning front edge!)
        const makeSideWall = (hw: number, fz: number, ch: number): Pt2[] => [
          [side * (hw - wallT), fz + ch],
          [side * (hw + 0.02), fz + ch],
          [side * (hw + 0.02), backZ - 0.16],
          [side * (hw - wallT), backZ - 0.16],
        ];
        const sideGeo = createLoftedSolidGeometry(
          makeSideWall(botHW, botFrontZ, botChamfer),
          makeSideWall(topHW, topFrontZ, topChamfer),
          wallStartY,
          woodDeckBotY
        );
        disposables.push(sideGeo);
        const sideMesh = new THREE.Mesh(sideGeo, bodyWoodMat);
        sideMesh.castShadow = true;
        sideMesh.receiveShadow = true;
        lecternRoot.add(sideMesh);
      }

      // Exact CAD Open-Rear Interior Shelf: 14.5" W x 12" D (1.45 x 1.20)
      const shelfY = 3.15 + casterLift;
      const shelfGeo = new THREE.BoxGeometry(1.45, 0.075, 1.2);
      disposables.push(shelfGeo);
      const empShelf = new THREE.Mesh(shelfGeo, bodyWoodMat);
      empShelf.position.set(0, shelfY, backZ - 0.64);
      empShelf.castShadow = true;
      empShelf.receiveShadow = true;
      lecternRoot.add(empShelf);

      // Clean thin mitered overhanging hardwood top cap: 25" W x 20.5" sloped D (exact 47.5" F / 43" R)
      const capBackZ = backZ + 0.06;
      const capFrontZ = capBackZ - topD * Math.cos(topSlope);
      const capPts: Pt2[] = [
        [-topW / 2, capFrontZ],
        [topW / 2, capFrontZ],
        [topW / 2, capBackZ],
        [-topW / 2, capBackZ],
      ];
      const capGeo = createLoftedSolidGeometry(capPts, capPts, 0, () => cadTopThickness);
      const cPos = capGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cPos.count; i++) {
        cPos.setY(i, woodDeckBotY(cPos.getZ(i)) + cPos.getY(i));
      }
      cPos.needsUpdate = true;
      capGeo.computeVertexNormals();
      disposables.push(capGeo);
      const capMesh = new THREE.Mesh(capGeo, bodyWoodMat);
      capMesh.castShadow = true;
      capMesh.receiveShadow = true;
      lecternRoot.add(capMesh);

      const empStopGeo = new THREE.BoxGeometry(topW - 0.16, 0.07, 0.05);
      disposables.push(empStopGeo);
      const empStop = new THREE.Mesh(empStopGeo, bodyWoodMat);
      empStop.position.set(0, woodDeckBotY(capBackZ - 0.04) + cadTopThickness + 0.03, capBackZ - 0.04);
      empStop.rotation.x = topSlope;
      lecternRoot.add(empStop);

      // Official Signage PDF p.5 — Empire: 4" down from underside of top cap, 13" W x 16" H max artwork area
      // Align exact Z and forward-lean tilt angle flush onto the forward-leaning solid wood front plank!
      const empFrontTopY = woodDeckBotY(topFrontZ);
      brandMaxW = 1.3;
      brandMaxH = 1.6;
      brandY = empFrontTopY - 0.4 - brandMaxH / 2;
      const empFrac = (brandY - wallStartY) / Math.max(0.5, empFrontTopY - wallStartY);
      brandZ = botFrontZ + (topFrontZ - botFrontZ) * empFrac - 0.036;
      brandTiltX = Math.atan2(botFrontZ - topFrontZ, empFrontTopY - wallStartY);
      brandTravelUp = 0.16;
      brandTravelDown = 0.55;
      fullPanelW = (botHW + topHW - botChamfer - topChamfer) * 0.9;
      fullPanelH = (empFrontTopY - wallStartY) * 0.85;
    } else if (archetype === 'wood-collegiate') {
      // Official CAD: Collegiate_Oak_Podium_Dimensions.pdf
      // Top / Upper Crown: 31.5" W x 23.25" D (46.5" F / 43.25" R) | Plinth: 28" W x 21" D
      // Straight-sided 30.4" W x 22.2" D oak cabinet with picture-frame molding on front & sides,
      // recessed upper reveal band, top rear slide-out drawer, and 28" x 22" interior shelf!
      const plinthGeo = new THREE.BoxGeometry(2.8, 0.24, 2.1);
      disposables.push(plinthGeo);
      const toeKick = new THREE.Mesh(plinthGeo, bodyWoodMat);
      toeKick.position.set(0, wheelY + 0.12, 0);
      toeKick.castShadow = true;
      toeKick.receiveShadow = true;
      lecternRoot.add(toeKick);

      const cabW = 3.04;
      const cabD = 2.22;
      const cabFrontZ = -cabD / 2;
      const cabBackZ = cabD / 2;
      const wallStartY = wheelY + 0.24;
      const mainCabTopY = 3.58 + casterLift;

      // Open-rear 3-sided solid oak main cabinet (front wall + left & right side walls + bottom floor)
      const frontGeo = new THREE.BoxGeometry(cabW, mainCabTopY - wallStartY, wallT);
      disposables.push(frontGeo);
      const frontWall = new THREE.Mesh(frontGeo, bodyWoodMat);
      frontWall.position.set(0, (wallStartY + mainCabTopY) / 2, cabFrontZ + wallT / 2);
      frontWall.castShadow = true;
      frontWall.receiveShadow = true;
      lecternRoot.add(frontWall);

      const sideGeo = new THREE.BoxGeometry(wallT, mainCabTopY - wallStartY, cabD);
      disposables.push(sideGeo);
      for (const side of [-1, 1] as const) {
        const sWall = new THREE.Mesh(sideGeo, bodyWoodMat);
        sWall.position.set(side * (cabW / 2 - wallT / 2), (wallStartY + mainCabTopY) / 2, 0);
        sWall.castShadow = true;
        sWall.receiveShadow = true;
        lecternRoot.add(sWall);
      }

      const floorGeo = new THREE.BoxGeometry(cabW - wallT * 2, 0.08, cabD - wallT);
      disposables.push(floorGeo);
      const floorBoard = new THREE.Mesh(floorGeo, bodyWoodMat);
      floorBoard.position.set(0, wallStartY + 0.04, wallT / 2);
      floorBoard.receiveShadow = true;
      lecternRoot.add(floorBoard);

      // Exact CAD 28" x 22" (2.80 x 2.12 interior clear) Mid Shelf inside open rear
      const shelfGeo = new THREE.BoxGeometry(2.86, 0.08, 2.08);
      disposables.push(shelfGeo);
      const colShelf = new THREE.Mesh(shelfGeo, bodyWoodMat);
      colShelf.position.set(0, 2.48 + casterLift, 0.04);
      colShelf.castShadow = true;
      colShelf.receiveShadow = true;
      lecternRoot.add(colShelf);

      // Upper Recessed Reveal Band + Rear Slide-Out Drawer below sloped reading deck
      const revealTopY = 3.92 + casterLift;
      const revealGeo = new THREE.BoxGeometry(cabW - 0.16, revealTopY - mainCabTopY, cabD - 0.12);
      disposables.push(revealGeo);
      const revealBox = new THREE.Mesh(revealGeo, bodyWoodMat);
      revealBox.position.set(0, (mainCabTopY + revealTopY) / 2, 0);
      revealBox.castShadow = true;
      lecternRoot.add(revealBox);

      // Rear slide-out drawer face & dark pull handle right beneath the upper ledge (matches Collegiate Rear 3/4 CAD!)
      const drawerGeo = new THREE.BoxGeometry(cabW - wallT * 2 - 0.04, 0.34, 0.06);
      disposables.push(drawerGeo);
      const rearDrawer = new THREE.Mesh(drawerGeo, bodyWoodMat);
      rearDrawer.position.set(0, mainCabTopY - 0.24, cabBackZ - 0.05);
      lecternRoot.add(rearDrawer);
      const drawerPullGeo = new THREE.BoxGeometry(0.46, 0.05, 0.06);
      disposables.push(drawerPullGeo);
      const drawerPull = new THREE.Mesh(drawerPullGeo, mats.matteBlack);
      drawerPull.position.set(0, mainCabTopY - 0.24, cabBackZ + 0.005);
      lecternRoot.add(drawerPull);

      // Double-Stepped Architectural Cornice Trim Bands (top of main cabinet + top of recessed reveal)
      for (const cy of [mainCabTopY + 0.02, revealTopY + 0.02]) {
        const bandGeo = new THREE.BoxGeometry(topW, 0.08, topD - 0.04);
        disposables.push(bandGeo);
        const band = new THREE.Mesh(bandGeo, bodyWoodMat);
        band.position.set(0, cy, 0);
        band.castShadow = true;
        lecternRoot.add(band);
      }

      // Upper Sloped Privacy Gallery Hood (rising to exact 46.5" F / 43.25" R!)
      const hoodFrontZ = -topD * 0.48;
      const hoodBackZ = topD * 0.48;
      const deckPts: Pt2[] = [
        [-topW / 2, hoodFrontZ],
        [topW / 2, hoodFrontZ],
        [topW / 2, hoodBackZ],
        [-topW / 2, hoodBackZ],
      ];
      // Solid sloped reading deck
      const capGeo = createLoftedSolidGeometry(deckPts, deckPts, 0, () => cadTopThickness);
      const cPos = capGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cPos.count; i++) {
        cPos.setY(i, woodDeckBotY(cPos.getZ(i)) + cPos.getY(i));
      }
      cPos.needsUpdate = true;
      capGeo.computeVertexNormals();
      disposables.push(capGeo);
      const cap = new THREE.Mesh(capGeo, bodyWoodMat);
      cap.castShadow = true;
      cap.receiveShadow = true;
      lecternRoot.add(cap);

      // Front & Side Upper Gallery Apron Walls enclosing the sloped reading hood down to revealTopY
      const hoodFrontWallGeo = createLoftedSolidGeometry(
        [
          [-topW / 2, hoodFrontZ],
          [topW / 2, hoodFrontZ],
          [topW / 2, hoodFrontZ + wallT],
          [-topW / 2, hoodFrontZ + wallT],
        ],
        [
          [-topW / 2, hoodFrontZ],
          [topW / 2, hoodFrontZ],
          [topW / 2, hoodFrontZ + wallT],
          [-topW / 2, hoodFrontZ + wallT],
        ],
        revealTopY,
        (z) => woodDeckBotY(z) + cadTopThickness
      );
      disposables.push(hoodFrontWallGeo);
      const hoodFrontWall = new THREE.Mesh(hoodFrontWallGeo, bodyWoodMat);
      hoodFrontWall.castShadow = true;
      lecternRoot.add(hoodFrontWall);

      for (const side of [-1, 1] as const) {
        const sPts: Pt2[] = [
          [side * (topW / 2 - wallT), hoodFrontZ],
          [side * (topW / 2), hoodFrontZ],
          [side * (topW / 2), hoodBackZ],
          [side * (topW / 2 - wallT), hoodBackZ],
        ];
        const hoodSideGeo = createLoftedSolidGeometry(
          sPts,
          sPts,
          revealTopY,
          (z) => woodDeckBotY(z) + cadTopThickness
        );
        disposables.push(hoodSideGeo);
        const hoodSide = new THREE.Mesh(hoodSideGeo, bodyWoodMat);
        hoodSide.castShadow = true;
        lecternRoot.add(hoodSide);
      }

      // Mitered Picture-Frame Molding seated tightly on Front AND Both Side Panels
      const fTop = mainCabTopY - 0.34;
      const fBot = wallStartY + 0.34;
      const fMid = (fTop + fBot) / 2;
      const fH = fTop - fBot;
      const mT = 0.065;
      const mZ = cabFrontZ - 0.022;

      const fRailGeo = new THREE.BoxGeometry(cabW * 0.76, mT, 0.048);
      const fStileGeo = new THREE.BoxGeometry(mT, fH + mT, 0.048);
      const sRailGeo = new THREE.BoxGeometry(0.048, mT, cabD * 0.56);
      const sStileGeo = new THREE.BoxGeometry(0.048, fH + mT, mT);
      disposables.push(fRailGeo, fStileGeo, sRailGeo, sStileGeo);

      const fTopRail = new THREE.Mesh(fRailGeo, bodyWoodMat);
      fTopRail.position.set(0, fTop, mZ);
      lecternRoot.add(fTopRail);
      const fBotRail = new THREE.Mesh(fRailGeo, bodyWoodMat);
      fBotRail.position.set(0, fBot, mZ);
      lecternRoot.add(fBotRail);
      for (const side of [-1, 1] as const) {
        const fStile = new THREE.Mesh(fStileGeo, bodyWoodMat);
        fStile.position.set(side * (cabW * 0.38 - mT / 2), fMid, mZ);
        lecternRoot.add(fStile);

        const sX = side * (cabW / 2 + 0.022);
        const sTop = new THREE.Mesh(sRailGeo, bodyWoodMat);
        sTop.position.set(sX, fTop, 0);
        lecternRoot.add(sTop);
        const sBot = new THREE.Mesh(sRailGeo, bodyWoodMat);
        sBot.position.set(sX, fBot, 0);
        lecternRoot.add(sBot);
        for (const sz of [-1, 1] as const) {
          const sStile = new THREE.Mesh(sStileGeo, bodyWoodMat);
          sStile.position.set(sX, fMid, sz * (cabD * 0.28 - mT / 2));
          lecternRoot.add(sStile);
        }
      }

      // Official Signage PDF p.5 — Collegiate Oak:
      // Zone A (Upper Logo / 'vinyl-acrylic'): 29.5" W x 3.5" H centered on upper front oak gallery apron
      // Zone B (Lower Center Frame): 16" W x 16" H centered vertically & horizontally inside picture-frame molding
      if (input.brandingStyle === 'vinyl-acrylic') {
        isUpperHeaderZone = true;
        const headerBotY = revealTopY + 0.06;
        const headerTopY = woodDeckBotY(hoodFrontZ) + cadTopThickness;
        brandZ = hoodFrontZ - 0.012;
        brandY = (headerBotY + headerTopY) / 2;
        brandMaxW = 2.95;
        brandMaxH = 0.35;
        brandTravelUp = 0.03;
        brandTravelDown = 0.03;
        fullPanelW = 2.95;
        fullPanelH = 0.35;
      } else {
        brandZ = cabFrontZ - 0.016;
        brandY = fMid;
        brandMaxW = 1.6;
        brandMaxH = 1.6;
        brandTravelUp = 0.22;
        brandTravelDown = 0.22;
        fullPanelW = cabW * 0.72;
        fullPanelH = fH * 0.9;
      }
    } else if (archetype === 'wood-concierge') {
      // Official CAD: Concierge_Podium_Dimensions.pdf
      // Top / Cabinet: 25" W x 17" sloped D (47.5" F / 42" R), straight vertical walls
      // Recessed Toe-Kick Plinth: 23" W x 16" D (2.30 x 1.60)
      // Signature Rear: 23" x 10" x 4" pull-out drawer with horizontal bar pull + double lockable cabinet doors!
      const plinthGeo = new THREE.BoxGeometry(2.3, 0.24, 1.6);
      disposables.push(plinthGeo);
      const toeKick = new THREE.Mesh(plinthGeo, bodyWoodMat);
      toeKick.position.set(0, wheelY + 0.12, 0);
      toeKick.castShadow = true;
      toeKick.receiveShadow = true;
      lecternRoot.add(toeKick);

      const cabW = 2.5;
      const cabD = 1.64;
      const cabFrontZ = -cabD / 2;
      const cabBackZ = cabD / 2;
      const wallStartY = wheelY + 0.24;

      const rectPts: Pt2[] = [
        [-cabW / 2, cabFrontZ],
        [cabW / 2, cabFrontZ],
        [cabW / 2, cabBackZ],
        [-cabW / 2, cabBackZ],
      ];
      const cabGeo = createLoftedSolidGeometry(rectPts, rectPts, wallStartY, woodDeckBotY);
      disposables.push(cabGeo);
      const cab = new THREE.Mesh(cabGeo, bodyWoodMat);
      cab.castShadow = true;
      cab.receiveShadow = true;
      lecternRoot.add(cab);

      // Flush mitered sloped reading deck cap (exact 47.5" F / 42" R)
      const capGeo = createLoftedSolidGeometry(rectPts, rectPts, 0, () => cadTopThickness);
      const cPos = capGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cPos.count; i++) {
        cPos.setY(i, woodDeckBotY(cPos.getZ(i)) + cPos.getY(i));
      }
      cPos.needsUpdate = true;
      capGeo.computeVertexNormals();
      disposables.push(capGeo);
      const cap = new THREE.Mesh(capGeo, bodyWoodMat);
      cap.castShadow = true;
      cap.receiveShadow = true;
      lecternRoot.add(cap);

      // Subtle paper stop lip along rear edge
      const stopGeo = new THREE.BoxGeometry(cabW - 0.14, 0.065, 0.045);
      disposables.push(stopGeo);
      const stop = new THREE.Mesh(stopGeo, bodyWoodMat);
      stop.position.set(0, woodDeckBotY(cabBackZ - 0.03) + cadTopThickness + 0.025, cabBackZ - 0.03);
      stop.rotation.x = topSlope;
      lecternRoot.add(stop);

      // Signature Rear Drawer (23" W x 4" H face) + Horizontal Black Pull Handle
      const drawerY = 3.55 + casterLift;
      const drawerFaceGeo = new THREE.BoxGeometry(2.3, 0.4, 0.045);
      disposables.push(drawerFaceGeo);
      const drawerFace = new THREE.Mesh(drawerFaceGeo, bodyWoodMat);
      drawerFace.position.set(0, drawerY, cabBackZ + 0.015);
      drawerFace.castShadow = true;
      lecternRoot.add(drawerFace);

      // Dark reveal seam outlining the drawer
      const drawerSeamGeo = new THREE.BoxGeometry(2.34, 0.43, 0.02);
      disposables.push(drawerSeamGeo);
      const drawerSeam = new THREE.Mesh(drawerSeamGeo, mats.matteBlack);
      drawerSeam.position.set(0, drawerY, cabBackZ + 0.002);
      lecternRoot.add(drawerSeam);

      const drawerHandleGeo = new THREE.BoxGeometry(0.42, 0.045, 0.055);
      disposables.push(drawerHandleGeo);
      const drawerHandle = new THREE.Mesh(drawerHandleGeo, mats.matteBlack);
      drawerHandle.position.set(0, drawerY, cabBackZ + 0.055);
      lecternRoot.add(drawerHandle);

      // Signature Double Lockable Cabinet Doors below the drawer (y = 0.36 -> 3.28)
      const doorBotY = wallStartY + 0.06;
      const doorTopY = drawerY - 0.28;
      const doorH = doorTopY - doorBotY;
      const doorMidY = (doorBotY + doorTopY) / 2;
      const singleDoorW = 1.135;

      const doorBackingGeo = new THREE.BoxGeometry(2.34, doorH + 0.05, 0.02);
      disposables.push(doorBackingGeo);
      const doorBacking = new THREE.Mesh(doorBackingGeo, mats.matteBlack);
      doorBacking.position.set(0, doorMidY, cabBackZ + 0.002);
      lecternRoot.add(doorBacking);

      const doorLeafGeo = new THREE.BoxGeometry(singleDoorW, doorH, 0.045);
      const doorPullGeo = new THREE.BoxGeometry(0.042, 0.42, 0.055);
      disposables.push(doorLeafGeo, doorPullGeo);
      for (const side of [-1, 1] as const) {
        const leaf = new THREE.Mesh(doorLeafGeo, bodyWoodMat);
        leaf.position.set(side * (singleDoorW / 2 + 0.015), doorMidY, cabBackZ + 0.018);
        leaf.castShadow = true;
        lecternRoot.add(leaf);

        const pull = new THREE.Mesh(doorPullGeo, mats.matteBlack);
        pull.position.set(side * 0.12, doorTopY - 0.38, cabBackZ + 0.055);
        lecternRoot.add(pull);
      }

      // Chrome Cam-Lock Keyhole on right door (exact position in Concierge Rear Elevation!)
      const lockGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.03, 16);
      disposables.push(lockGeo);
      const lockCylinder = new THREE.Mesh(lockGeo, mats.chrome);
      lockCylinder.rotation.x = Math.PI / 2;
      lockCylinder.position.set(0.14, doorTopY - 0.78, cabBackZ + 0.042);
      lecternRoot.add(lockCylinder);

      // Official Signage PDF p.5 — Concierge: 4" down from top edge, 16" W x 16" H max artwork area
      brandZ = cabFrontZ - 0.012;
      brandMaxW = 1.6;
      brandMaxH = 1.6;
      brandY = (woodDeckBotY(cabFrontZ) + cadTopThickness) - 0.4 - brandMaxH / 2;
      brandTravelUp = 0.18;
      brandTravelDown = 0.62;
      fullPanelW = cabW * 0.88;
      fullPanelH = (frontTopY - wallStartY) * 0.86;
    } else {
      // Official CAD: Speakers_Podium_Dimensions.pdf
      // Straight vertical 24" W x 21" D cabinet (48" F / 43" R), recessed 22" W x 19" D toe-kick plinth,
      // and open rear cavity with 22" x 18" interior presenter shelf!
      const plinthGeo = new THREE.BoxGeometry(2.2, 0.24, 1.9);
      disposables.push(plinthGeo);
      const toeKick = new THREE.Mesh(plinthGeo, bodyWoodMat);
      toeKick.position.set(0, wheelY + 0.12, 0);
      toeKick.castShadow = true;
      toeKick.receiveShadow = true;
      lecternRoot.add(toeKick);

      const cabW = 2.4;
      const cabD = 2.04; // 21" sloped top projects over 20.4" horizontal cabinet depth
      const cabFrontZ = -cabD / 2;
      const cabBackZ = cabD / 2;
      const wallStartY = wheelY + 0.24;

      // Open-rear 3-sided solid vertical hardwood cabinet
      const frontPts: Pt2[] = [
        [-cabW / 2, cabFrontZ],
        [cabW / 2, cabFrontZ],
        [cabW / 2, cabFrontZ + wallT],
        [-cabW / 2, cabFrontZ + wallT],
      ];
      const frontGeo = createLoftedSolidGeometry(frontPts, frontPts, wallStartY, woodDeckBotY);
      disposables.push(frontGeo);
      const frontWall = new THREE.Mesh(frontGeo, bodyWoodMat);
      frontWall.castShadow = true;
      frontWall.receiveShadow = true;
      lecternRoot.add(frontWall);

      for (const side of [-1, 1] as const) {
        const sPts: Pt2[] = [
          [side * (cabW / 2 - wallT), cabFrontZ + wallT],
          [side * (cabW / 2), cabFrontZ + wallT],
          [side * (cabW / 2), cabBackZ],
          [side * (cabW / 2 - wallT), cabBackZ],
        ];
        const sGeo = createLoftedSolidGeometry(sPts, sPts, wallStartY, woodDeckBotY);
        disposables.push(sGeo);
        const sWall = new THREE.Mesh(sGeo, bodyWoodMat);
        sWall.castShadow = true;
        sWall.receiveShadow = true;
        lecternRoot.add(sWall);
      }

      const floorGeo = new THREE.BoxGeometry(cabW - wallT * 2, 0.08, cabD - wallT);
      disposables.push(floorGeo);
      const floorBoard = new THREE.Mesh(floorGeo, bodyWoodMat);
      floorBoard.position.set(0, wallStartY + 0.04, wallT / 2);
      floorBoard.receiveShadow = true;
      lecternRoot.add(floorBoard);

      // Exact CAD 22" W x 18" D (2.20 x 1.80) Open-Rear Interior Shelf
      const shelfGeo = new THREE.BoxGeometry(2.22, 0.075, 1.8);
      disposables.push(shelfGeo);
      const spkShelf = new THREE.Mesh(shelfGeo, bodyWoodMat);
      spkShelf.position.set(0, 2.95 + casterLift, cabFrontZ + wallT + 0.9);
      spkShelf.castShadow = true;
      spkShelf.receiveShadow = true;
      lecternRoot.add(spkShelf);

      // Upper rear cross-apron beam right under sloped reading surface (shown in Rear Elevation)
      const apronGeo = new THREE.BoxGeometry(cabW - wallT * 2, 0.24, 0.08);
      disposables.push(apronGeo);
      const apron = new THREE.Mesh(apronGeo, bodyWoodMat);
      apron.position.set(0, backTopY - 0.14, cabBackZ - 0.05);
      lecternRoot.add(apron);

      // Flush mitered sloped reading deck cap (24" W x 21" sloped D, exact 48" F / 43" R)
      const topPts: Pt2[] = [
        [-cabW / 2, cabFrontZ],
        [cabW / 2, cabFrontZ],
        [cabW / 2, cabBackZ],
        [-cabW / 2, cabBackZ],
      ];
      const capGeo = createLoftedSolidGeometry(topPts, topPts, 0, () => cadTopThickness);
      const cPos = capGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cPos.count; i++) {
        cPos.setY(i, woodDeckBotY(cPos.getZ(i)) + cPos.getY(i));
      }
      cPos.needsUpdate = true;
      capGeo.computeVertexNormals();
      disposables.push(capGeo);
      const cap = new THREE.Mesh(capGeo, bodyWoodMat);
      cap.castShadow = true;
      cap.receiveShadow = true;
      lecternRoot.add(cap);

      // Subtle book stop along presenter rear edge
      const spkStopGeo = new THREE.BoxGeometry(cabW - 0.14, 0.065, 0.045);
      disposables.push(spkStopGeo);
      const spkStop = new THREE.Mesh(spkStopGeo, bodyWoodMat);
      spkStop.position.set(0, woodDeckBotY(cabBackZ - 0.03) + cadTopThickness + 0.025, cabBackZ - 0.03);
      spkStop.rotation.x = topSlope;
      lecternRoot.add(spkStop);

      // Official Signage PDF p.6 — Speakers: 4" down from top edge, 16" W x 16" H max artwork area
      brandZ = cabFrontZ - 0.012;
      brandMaxW = 1.6;
      brandMaxH = 1.6;
      brandY = (woodDeckBotY(cabFrontZ) + cadTopThickness) - 0.4 - brandMaxH / 2;
      brandTravelUp = 0.18;
      brandTravelDown = 0.62;
      fullPanelW = cabW * 0.88;
      fullPanelH = (frontTopY - wallStartY) * 0.86;
    }
  }

  // --- H. ALUMINUM ARCHITECTURAL FAMILIES: VH1, H2, VH3, H2W, H2W MEDIA, H2W DIGITAL, WATER TABLE ---
  else {
    const isH2 = archetype === 'h2';
    const isH2W = archetype === 'h2w';
    const isH2WMedia = archetype === 'h2w-media';
    const isH2WFamily = isH2W || isH2WMedia || archetype === 'digital-h2w';
    const isFlutedAlum = isVh1 || isH2 || isH2WFamily;

    const baseThickness = isFlutedAlum ? 0.1 : 0.085;
    const colStartY = wheelY + (isFlutedAlum ? 0.1 : 0.08);
    // Exact CAD side extrusion front-to-back depth:
    // VH1 & H2 = 9" (0.90); H2W / H2W Media / H2W Digital = 11" (1.10)
    const colFrontZ = isVh1 || isH2
      ? -0.48
      : isH2WFamily
        ? -0.58
        : -(archetype === 'vh3' ? bodyD * 0.88 : bodyD * 0.76) / 2;
    const colBackZ = isVh1 || isH2 ? 0.42 : isH2WFamily ? 0.52 : -colFrontZ;
    const colD = colBackZ - colFrontZ;

    // Exact CAD inner panel widths & fluted extrusion widths:
    // VH1: tapers 15" (1.50) bottom -> 21" (2.10) at +40" (+4.00)
    // H2: straight 18" (1.80) panel, 22" (2.20) outer columns
    // H2W: straight 22" (2.20) panel, 26.4" (2.64) outer columns
    // H2W Media: straight 21.375" (2.1375) panel, 26.2" outer columns
    // H2W Digital: straight 22" (2.20) portrait display opening, 26.4" outer columns
    const vh1ColW = 0.19;
    const vh1PanelTopAtFront = topUndersideYAtZ(colFrontZ);
    const vh1InnerWAtY = (y: number) => 1.5 + ((2.1 - 1.5) / 4.0) * (y - colStartY);
    const vh1BotInnerW = 1.5;
    const vh1TopInnerW = vh1InnerWAtY(vh1PanelTopAtFront);

    const colW = isVh1 ? vh1ColW : isH2 ? 0.2 : isH2WFamily ? 0.22 : 0.32;
    const cadInnerW = isH2 ? 1.8 : isH2WMedia ? 2.1375 : isH2WFamily ? 2.2 : 0;

    const topBodyW = isVh1
      ? vh1TopInnerW + vh1ColW * 2
      : cadInnerW > 0
        ? cadInnerW + colW * 2
        : bodyW;
    const botBodyW = isVh1
      ? vh1BotInnerW + vh1ColW * 2
      : cadInnerW > 0
        ? cadInnerW + colW * 2
        : archetype === 'vh3'
          ? bodyW * 0.78
          : bodyW;

    // Base Plate (Exact CAD dimensions + concave rear presenter cutout!)
    // VH1 & H2: 24" W x 16" D (2.40 x 1.60 = 1.48 shape + 0.12 front arch peak)
    // H2W / H2W Media / H2W Digital: 29.5" W x 18" D (2.95 x 1.80 = 1.68 shape + 0.12 front arch peak)
    const baseShape = isVh1 || isH2
      ? createArchedFrontBaseShape(2.4, 1.48, 0.24, 0.34)
      : isH2WFamily
        ? createArchedFrontBaseShape(2.95, 1.68, 0.24, 0.34)
        : createArchedFrontBaseShape(
            botBodyW + 0.48,
            bodyD + 0.22,
            isWaterTable ? 0.12 : 0.26,
            0.05
          );
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: baseThickness,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    disposables.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, topBaseMat);
    baseMesh.position.set(0, wheelY + baseThickness, isFlutedAlum ? 0.06 : 0);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    // Precision Lofted Side Extrusions (5-flute 9" on VH1/H2; 6-flute 11" on H2W family; smooth D-curved on VH3/Water Table)
    for (const side of [-1, 1] as const) {
      const botOuterX = side * (botBodyW / 2);
      const botInnerX = side * (botBodyW / 2 - colW);
      const topOuterX = side * (topBodyW / 2);
      const topInnerX = side * (topBodyW / 2 - colW);

      if (isFlutedAlum) {
        const fluteCount = isH2WFamily ? 6 : 5;
        const botFluted = makeFlutedExtrusionContour(botInnerX, botOuterX, colFrontZ, colBackZ, side, fluteCount);
        const topFluted = makeFlutedExtrusionContour(topInnerX, topOuterX, colFrontZ, colBackZ, side, fluteCount);

        const colGeo = createLoftedSolidGeometry(
          botFluted.contour,
          topFluted.contour,
          colStartY,
          topUndersideYAtZ
        );
        disposables.push(colGeo);
        const col = new THREE.Mesh(colGeo, frameMat);
        col.castShadow = true;
        col.receiveShadow = true;
        lecternRoot.add(col);

        for (let fi = 0; fi < botFluted.fluteGrooves.length; fi++) {
          const bg = botFluted.fluteGrooves[fi];
          const tg = topFluted.fluteGrooves[fi];
          const grooveTopY = topUndersideYAtZ(bg.z);
          const gBot: Pt2[] = [
            [bg.x - 0.005, bg.z - 0.007],
            [bg.x + 0.005, bg.z - 0.007],
            [bg.x + 0.005, bg.z + 0.007],
            [bg.x - 0.005, bg.z + 0.007],
          ];
          const gTop: Pt2[] = [
            [tg.x - 0.005, tg.z - 0.007],
            [tg.x + 0.005, tg.z - 0.007],
            [tg.x + 0.005, tg.z + 0.007],
            [tg.x - 0.005, tg.z + 0.007],
          ];
          const grooveGeo = createLoftedSolidGeometry(gBot, gTop, colStartY, () => grooveTopY);
          disposables.push(grooveGeo);
          lecternRoot.add(new THREE.Mesh(grooveGeo, seamMat));
        }
      } else {
        const botContour = makeCurvedExtrusionContour(botInnerX, botOuterX, colFrontZ, colBackZ, side);
        const topContour = makeCurvedExtrusionContour(topInnerX, topOuterX, colFrontZ, colBackZ, side);

        const colGeo = createLoftedSolidGeometry(botContour, topContour, colStartY, topUndersideYAtZ);
        disposables.push(colGeo);
        const col = new THREE.Mesh(colGeo, frameMat);
        col.castShadow = true;
        col.receiveShadow = true;
        lecternRoot.add(col);

        if (archetype === 'vh3') {
          const seamZ = 0;
          const seamTopY = topUndersideYAtZ(seamZ);
          const zFrac = (seamZ - colFrontZ) / Math.max(0.01, colBackZ - colFrontZ);
          const uS = 1 - zFrac;
          const botEdgeX = side * (botBodyW / 2 - colW + colW * 0.42);
          const topEdgeX = side * (topBodyW / 2 - colW + colW * 0.42);
          const botCx = 2 * side * (botBodyW / 2) - botEdgeX;
          const topCx = 2 * side * (topBodyW / 2) - topEdgeX;
          const sBotX = uS * uS * botEdgeX + 2 * uS * zFrac * botCx + zFrac * zFrac * botEdgeX + side * 0.003;
          const sTopX = uS * uS * topEdgeX + 2 * uS * zFrac * topCx + zFrac * zFrac * topEdgeX + side * 0.003;
          const sPtsBot: Pt2[] = [
            [sBotX - 0.008, seamZ - 0.01],
            [sBotX + 0.008, seamZ - 0.01],
            [sBotX + 0.008, seamZ + 0.01],
            [sBotX - 0.008, seamZ + 0.01],
          ];
          const sPtsTop: Pt2[] = [
            [sTopX - 0.008, seamZ - 0.01],
            [sTopX + 0.008, seamZ - 0.01],
            [sTopX + 0.008, seamZ + 0.01],
            [sTopX - 0.008, seamZ + 0.01],
          ];
          const seamGeo = createLoftedSolidGeometry(sPtsBot, sPtsTop, colStartY, () => seamTopY);
          disposables.push(seamGeo);
          lecternRoot.add(new THREE.Mesh(seamGeo, seamMat));
        }
      }
    }

    // Crisp recessed flat architectural front panel + top & bottom aluminum cross rails
    const botInnerW = isVh1 ? vh1BotInnerW : cadInnerW > 0 ? cadInnerW : botBodyW - colW * 1.75;
    const topInnerW = isVh1 ? vh1TopInnerW : cadInnerW > 0 ? cadInnerW : topBodyW - colW * 1.75;
    const panelFrontZ = colFrontZ + (isFlutedAlum ? 0.042 : 0.05);
    const panelTopY = topUndersideYAtZ(panelFrontZ);

    const botRailH = isH2WFamily ? 0.14 : isVh1 || isH2 ? 0.08 : 0.15;
    const botRail = new THREE.Mesh(
      new THREE.BoxGeometry(botInnerW + (isFlutedAlum ? 0.04 : 0.12), botRailH, isFlutedAlum ? 0.07 : 0.09),
      frameMat
    );
    botRail.position.set(0, colStartY + botRailH / 2, panelFrontZ + 0.025);
    botRail.castShadow = true;
    lecternRoot.add(botRail);

    const topRailH = isH2WFamily ? 0.18 : isVh1 || isH2 ? 0.09 : 0.14;
    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(topInnerW + (isFlutedAlum ? 0.04 : 0.12), topRailH, isFlutedAlum ? 0.07 : 0.09),
      frameMat
    );
    topRail.position.set(0, panelTopY - topRailH / 2, panelFrontZ + 0.025);
    topRail.castShadow = true;
    lecternRoot.add(topRail);

    const frontPanelGeo = createCurvedTaperedPanelGeometry(
      botInnerW + (isFlutedAlum ? 0.04 : 0.14),
      topInnerW + (isFlutedAlum ? 0.04 : 0.14),
      panelFrontZ,
      isFlutedAlum ? 0.008 : 0.015,
      0.042,
      colStartY + botRailH - 0.01,
      () => panelTopY - topRailH + 0.01,
      12
    );
    disposables.push(frontPanelGeo);
    const frontPanel = new THREE.Mesh(frontPanelGeo, panelMat);
    frontPanel.castShadow = true;
    frontPanel.receiveShadow = true;
    lecternRoot.add(frontPanel);

    brandZ = panelFrontZ - 0.014;
    if (isVh1) {
      // Official Signage PDF p.4 — VH1: 4" down from top of 40.6" exposed panel, 16" W x 16" H max artwork area
      const vh1PanelTopY = wheelY + 0.1 + 4.04;
      brandMaxW = 1.6;
      brandMaxH = 1.6;
      brandY = vh1PanelTopY - 0.4 - brandMaxH / 2;
      brandTravelUp = 0.18;
      brandTravelDown = 0.65;
      fullPanelW = vh1BotInnerW - 0.02;
      fullPanelH = 3.92;
    } else if (isH2 || isH2W || isH2WMedia) {
      // Official Signage PDF p.4 — H2 (18.9" x 41") & H2W family: 4" down from top of panel, 16" W x 16" H max artwork area
      const alumPanelTopY = isH2 ? wheelY + 0.1 + 4.08 : panelTopY - topRailH;
      brandMaxW = 1.6;
      brandMaxH = 1.6;
      brandY = alumPanelTopY - 0.4 - brandMaxH / 2;
      brandTravelUp = 0.18;
      brandTravelDown = 0.65;
      fullPanelW = botInnerW - 0.04;
      fullPanelH = isH2WMedia ? 3.95 : 3.98;
    } else {
      brandMaxW = Math.min(1.6, (botInnerW + topInnerW) * 0.42);
      brandMaxH = isWaterTable ? 1.1 : 1.6;
      brandY = isWaterTable ? 1.75 : (panelTopY - topRailH) - 0.4 - brandMaxH / 2;
      brandTravelUp = 0.16;
      brandTravelDown = isWaterTable ? 0.3 : 0.55;
      fullPanelW = (botInnerW + topInnerW) * 0.46;
      fullPanelH = (panelTopY - colStartY - botRailH - topRailH) * 0.94;
    }

    // Interior Presenter Water / Media Shelves (Exact CAD Dimensions!)
    if (!isWaterTable) {
      if (isVh1) {
        // VH1: 20" x 9" water shelf at ~34.8" H where tapered inner width hits 20.0"
        const waterShelfY = colStartY + 3.3;
        const shelfW = vh1InnerWAtY(waterShelfY) + 0.02;
        const shelfFrontZ = panelFrontZ + 0.042;
        const shelfD = colBackZ - shelfFrontZ;
        const shelfGeo = new THREE.BoxGeometry(shelfW, 0.065, shelfD);
        disposables.push(shelfGeo);
        const shelf = new THREE.Mesh(shelfGeo, topBaseMat);
        shelf.position.set(0, waterShelfY, (shelfFrontZ + colBackZ) / 2);
        shelf.castShadow = true;
        shelf.receiveShadow = true;
        lecternRoot.add(shelf);
      } else if (isH2) {
        // H2: 20" x 9" (fits cleanly between inner extrusion channels, flush to 9" back edge!)
        const shelfFrontZ = panelFrontZ + 0.042;
        const shelfD = colBackZ - shelfFrontZ;
        const shelfGeo = new THREE.BoxGeometry(botInnerW + 0.04, 0.065, shelfD);
        disposables.push(shelfGeo);
        const shelf = new THREE.Mesh(shelfGeo, topBaseMat);
        shelf.position.set(0, colStartY + 3.18, (shelfFrontZ + colBackZ) / 2);
        shelf.castShadow = true;
        shelf.receiveShadow = true;
        lecternRoot.add(shelf);
      } else if (isH2W) {
        // H2W: 20" x 8.625" interior water shelf
        const shelfD = 0.8625;
        const shelfGeo = new THREE.BoxGeometry(botInnerW + 0.02, 0.065, shelfD);
        disposables.push(shelfGeo);
        const shelf = new THREE.Mesh(shelfGeo, topBaseMat);
        shelf.position.set(0, colStartY + 3.15, colBackZ - shelfD / 2);
        shelf.castShadow = true;
        shelf.receiveShadow = true;
        lecternRoot.add(shelf);
      } else if (isH2WMedia) {
        // H2W Media: 23.75" x 12" Media Shelf + lower AV rack bay (19" & 21.75" bays) + built-in 13" x 10" Laptop Side Shelf at 31.88" H!
        const mediaShelfD = 1.02;
        const mediaShelfGeo = new THREE.BoxGeometry(botInnerW + 0.04, 0.065, mediaShelfD);
        disposables.push(mediaShelfGeo);
        const upperMediaShelf = new THREE.Mesh(mediaShelfGeo, mats.matteBlack);
        upperMediaShelf.position.set(0, 3.18, colBackZ - mediaShelfD / 2 + 0.04);
        upperMediaShelf.castShadow = true;
        upperMediaShelf.receiveShadow = true;
        lecternRoot.add(upperMediaShelf);

        const lowerRackShelf = new THREE.Mesh(mediaShelfGeo, mats.matteBlack);
        lowerRackShelf.position.set(0, 1.9, colBackZ - mediaShelfD / 2 + 0.04);
        lowerRackShelf.castShadow = true;
        lowerRackShelf.receiveShadow = true;
        lecternRoot.add(lowerRackShelf);

        // Built-in 13" x 10" folding laptop shelf shown on H2W Media CAD at 31.88" height!
        const mediaLaptopShelf = createSideFoldingShelf('left', topBaseMat);
        mediaLaptopShelf.position.set(-(topBodyW / 2), 3.188, -0.03);
        lecternRoot.add(mediaLaptopShelf);
      } else if (archetype === 'digital-h2w') {
        // H2W Digital: 23" x 7" (2.30 x 0.70) water shelf tucked cleanly behind the display!
        const shelfD = 0.7;
        const shelfGeo = new THREE.BoxGeometry(botInnerW + 0.02, 0.065, shelfD);
        disposables.push(shelfGeo);
        const shelf = new THREE.Mesh(shelfGeo, topBaseMat);
        shelf.position.set(0, colStartY + 3.05, colBackZ - shelfD / 2);
        shelf.castShadow = true;
        shelf.receiveShadow = true;
        lecternRoot.add(shelf);
      } else {
        const sw = botInnerW + 0.06;
        const sd = colD * 0.72;
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.055, sd), mats.clearAcrylic);
        shelf.position.set(0, wheelY + bodyH * 0.58, 0.06);
        shelf.receiveShadow = true;
        lecternRoot.add(shelf);
      }
    }

    // H2W Digital Display (H2W_Digital_Display_Podium_Dimensions.pdf): Exact 22" W x 38" H portrait display!
    if (hasDigitalScreen) {
      const pMidY = colStartY + botRailH + 1.96;
      const screenW = 2.2; // Exact 22" display width
      const screenH = 3.8; // Exact 38" display height
      const bezelZ = panelFrontZ - 0.025;

      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(screenW + 0.1, screenH + 0.1, 0.075),
        mats.matteBlack
      );
      bezel.position.set(0, pMidY, bezelZ);
      bezel.castShadow = true;
      lecternRoot.add(bezel);

      const screenMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.12,
        metalness: 0.05,
        emissive: '#1e3a5f',
        emissiveIntensity: 0.35,
      });
      disposables.push(screenMat);

      const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), screenMat);
      screenPlane.position.set(0, pMidY, bezelZ - 0.04);
      screenPlane.rotation.y = Math.PI;
      lecternRoot.add(screenPlane);

      const digitalCtrl = buildDigitalScreenTexture(
        input.productName,
        input.logoDataUrl,
        input.maxAnisotropy,
        (tex) => {
          disposables.push(tex);
          screenMat.map = tex;
          screenMat.emissiveMap = tex;
          screenMat.emissive.set('#ffffff');
          screenMat.emissiveIntensity = 0.48;
          screenMat.needsUpdate = true;
          input.onAsyncTextureReady();
        },
        input.logoScale ?? 1,
        input.logoOffsetY ?? 0
      );
      cancelCallbacks.push(digitalCtrl.cancel);
      logoTransformUpdaters.push((s, oy) => {
        digitalCtrl.updateTransform(s, oy);
      });
    }
  }

  // =========================================================================
  // 3. TOP READING SURFACE, PAPER STOP & VERTICAL CRESCENT VALANCE
  // (All chassis columns already miter flush into topUndersideYAtZ — ZERO GAP!)
  // =========================================================================
  const isWoodArchetype =
    archetype === 'wood-executive' ||
    archetype === 'wood-executive-ada' ||
    archetype === 'wood-collegiate' ||
    archetype === 'wood-empire' ||
    archetype === 'wood-concierge' ||
    archetype === 'wood-speaker';

  const topGroup = new THREE.Group();
  const topBaseY = isWoodArchetype
    ? cad
      ? topCenterY
      : wheelY + bodyH - 0.22
    : archetype === 'acrylic-z'
      ? bodyH - 0.14
      : topCenterY;
  topGroup.position.set(0, topBaseY, isWoodArchetype ? (cad?.topCenterZ ?? 0) : topCenterZ);
  topGroup.rotation.x = isWoodArchetype
    ? cad
      ? topSlope
      : Math.atan2(0.44, bodyD * 0.92)
    : archetype === 'acrylic-z'
      ? 0.24
      : topSlope;
  lecternRoot.add(topGroup);

  if (archetype !== 'acrylic-z' && !isWoodArchetype) {
    const isH2WOrCs =
      archetype === 'cs1' ||
      archetype === 'cs2' ||
      archetype === 'digital-cs2' ||
      archetype === 'h2w' ||
      archetype === 'h2w-media' ||
      archetype === 'digital-h2w';

    const topThickness = cadTopThickness;
    const cadFrontBow = cad?.frontBow ?? 0;
    const useCadArchedTop = input.materialCategory !== 'acrylic' && cadFrontBow > 0;
    const tShape =
      input.materialCategory === 'acrylic'
        ? createRoundedRectShape(topW, topD, 0.08)
        : useCadArchedTop
          ? // Exact CAD topW x topD (subtracting half frontBow so total sloped depth = exact cad.topD!)
            createReadingTopShape(
              topW,
              isH2WOrCs ? topW - 0.16 : topW - 0.26,
              topD - cadFrontBow * 0.5,
              cadFrontBow
            )
          : createReadingTopShape(
              topW,
              isH2WOrCs ? topW - 0.18 : topW - 0.36,
              topD,
              isWaterTable ? 0.06 : isH2WOrCs ? 0.14 : 0.26
            );

    const tGeo = new THREE.ExtrudeGeometry(tShape, {
      depth: topThickness,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.012,
      bevelThickness: 0.012,
    });
    disposables.push(tGeo);

    // Underside of reading desk sits cleanly at local y = 0 (matches topUndersideYAtZ!)
    // Shift by +frontBow/4 in local Z so total sloped span is centered in [-topD/2, +topD/2] -> exact CAD frontH & rearH!
    const topMesh = new THREE.Mesh(tGeo, topBaseMat);
    topMesh.position.set(0, topThickness, useCadArchedTop ? cadFrontBow * 0.25 : 0);
    topMesh.rotation.x = Math.PI / 2;
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    if (input.materialCategory === 'acrylic') {
      topMesh.renderOrder = 2;
      const topLines = createAcrylicEdgeLines(tGeo);
      topLines.position.copy(topMesh.position);
      topLines.rotation.copy(topMesh.rotation);
      topGroup.add(topLines);
    }
    topGroup.add(topMesh);

    // Paper Stop Lip along presenter rear edge (+Z)
    if (!isWaterTable) {
      if (input.materialCategory === 'acrylic') {
        const acrylicStopGeo = new THREE.BoxGeometry(topW - 0.16, 0.095, 0.06);
        disposables.push(acrylicStopGeo);
        const stop = new THREE.Mesh(acrylicStopGeo, mats.clearAcrylic);
        stop.position.set(0, topThickness + 0.045, topD / 2 - 0.06);
        stop.renderOrder = 2;
        topGroup.add(stop);
      } else if (hasCadTop) {
        const stopGeo = new THREE.BoxGeometry(Math.max(1.8, topW - 0.54), 0.046, 0.048);
        disposables.push(stopGeo);
        const stop = new THREE.Mesh(
          stopGeo,
          isSilverExt ? mats.brushedSilverExtrusion : mats.matteBlack
        );
        stop.position.set(0, topThickness + 0.024, topD / 2 - 0.07);
        stop.castShadow = true;
        topGroup.add(stop);
      } else {
        const stop = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.03, topW - 0.56, 24),
          isSilverExt ? mats.brushedSilverExtrusion : mats.chrome
        );
        stop.rotation.z = Math.PI / 2;
        stop.position.set(0, topThickness + 0.028, topD / 2 - 0.09);
        stop.castShadow = true;
        topGroup.add(stop);
      }
    }

    // Authentic VERTICAL Curved Crescent Valance Apron directly beneath the front lip
    const hasCrescentValance =
      archetype === 'vh1' ||
      archetype === 'h2' ||
      archetype === 'vh3' ||
      archetype === 'motorized-adjustable' ||
      archetype === 'ada-accessible';

    if (hasCrescentValance) {
      const valW = isVh1
        ? 2.24
        : archetype === 'h2'
          ? 2.08
          : archetype === 'motorized-adjustable'
            ? 2.06
            : archetype === 'ada-accessible'
              ? 3.16
              : bodyW * 0.88;
      const valFrontZ = isVh1 || archetype === 'h2' || archetype === 'motorized-adjustable'
        ? -0.49
        : archetype === 'ada-accessible'
          ? -0.74
          : -bodyD * 0.45;
      const valBow = isVh1 || archetype === 'h2' || archetype === 'motorized-adjustable' ? 0.18 : 0.16;
      const valTopY = topUndersideYAtZ(valFrontZ - valBow) + 0.02;
      // On VH1 & H2, valance bottom apex lands at wheelY + 0.10 + 4.00 (exact 40" exposed front panel!)
      const centerDrop =
        isVh1 || archetype === 'h2'
          ? Math.max(0.28, valTopY - (wheelY + 0.1 + 4.0))
          : archetype === 'ada-accessible'
            ? 0.28
            : 0.34;

      const valance = createVerticalCrescentValance(
        valW,
        valFrontZ,
        valTopY,
        0.14,
        centerDrop,
        valBow,
        0.075,
        topBaseMat,
        disposables
      );
      lecternRoot.add(valance);
    }
  }

  // =========================================================================
  // 4. 3D ACCESSORIES ON READING SURFACE, SIDES & REAR
  // =========================================================================
  const acc = input.accessories;
  const micZ = -topD * 0.34;
  const micSpread = Math.min(0.95, topW * 0.28);
  const accBaseY = archetype === 'acrylic-z' ? 0.06 : cadTopThickness;

  if (acc.ledLight) {
    const light = createLedReadingLight();
    light.position.set(0, accBaseY, -topD * 0.38);
    topGroup.add(light);
  }

  const totalSockets = Math.max(acc.gooseneckCount, acc.xlrMountCount);
  if (totalSockets === 1) {
    const mount = acc.gooseneckCount >= 1 ? createAudiotechnicaGooseneck() : createXLRBaseOnly();
    mount.position.set(micSpread, accBaseY, micZ);
    topGroup.add(mount);
  } else if (totalSockets >= 2) {
    const leftMount =
      acc.gooseneckCount >= 1 ? createAudiotechnicaGooseneck() : createXLRBaseOnly();
    leftMount.position.set(-micSpread, accBaseY, micZ);
    topGroup.add(leftMount);

    const rightMount =
      acc.gooseneckCount >= 2 ? createAudiotechnicaGooseneck() : createXLRBaseOnly();
    rightMount.position.set(micSpread, accBaseY, micZ);
    topGroup.add(rightMount);
  }

  if (acc.wirelessMic) {
    const handheld = createSennheiserMic();
    handheld.position.set(topW * 0.18, accBaseY + 0.06, topD * 0.14);
    handheld.rotation.set(0, 0.45, Math.PI / 2);
    topGroup.add(handheld);

    const rx = createSennheiserReceiver();
    rx.position.set(-topW * 0.2, accBaseY, topD * 0.16);
    rx.rotation.y = 0.2;
    topGroup.add(rx);
  }

  if (acc.powerModule) {
    const pwr = createPowerAvModule();
    pwr.position.set(0, accBaseY - 0.005, -topD * 0.08);
    topGroup.add(pwr);
  }

  if (acc.sideShelf && !isWaterTable) {
    const shelf = createSideFoldingShelf('right', topBaseMat);
    if (isVh1) {
      shelf.position.set(1.19, wheelY + 3.38, -0.03);
    } else if (archetype === 'h2' || archetype === 'h2w' || archetype === 'h2w-media' || archetype === 'digital-h2w') {
      shelf.position.set(bodyW / 2, 3.188, -0.03);
    } else {
      shelf.position.set(Math.max(0.65, bodyW / 2) + 0.04, wheelY + bodyH * 0.72, 0.05);
    }
    lecternRoot.add(shelf);
  }

  if (acc.cupHolder && !isWaterTable) {
    const cup = createCupHolder();
    if (isVh1 || archetype === 'h2') {
      cup.position.set(-0.62, wheelY + 3.05, 0.2);
    } else {
      cup.position.set(-Math.max(0.45, bodyW * 0.26), wheelY + bodyH * 0.61, 0.22);
    }
    lecternRoot.add(cup);
  }

  if (
    acc.rearDoor &&
    !isWaterTable &&
    input.materialCategory !== 'acrylic' &&
    archetype !== 'octopod' &&
    archetype !== 'wood-concierge'
  ) {
    if (isVh1) {
      // Custom-fitted tapered rear locking door matching the VH1 15"->21" inner cavity at colBackZ (+0.42)
      const doorBotY = wheelY + 0.16;
      const doorTopY = wheelY + 3.98;
      const doorPtsBot: Pt2[] = [
        [-0.73, 0.365],
        [0.73, 0.365],
        [0.73, 0.415],
        [-0.73, 0.415],
      ];
      const doorPtsTop: Pt2[] = [
        [-1.01, 0.365],
        [1.01, 0.365],
        [1.01, 0.415],
        [-1.01, 0.415],
      ];
      const doorGeo = createLoftedSolidGeometry(doorPtsBot, doorPtsTop, doorBotY, () => doorTopY);
      disposables.push(doorGeo);
      const door = new THREE.Mesh(doorGeo, mats.matteBlack);
      door.castShadow = true;
      door.receiveShadow = true;
      lecternRoot.add(door);

      const handleGeo = new THREE.BoxGeometry(0.11, 0.24, 0.04);
      disposables.push(handleGeo);
      const handle = new THREE.Mesh(handleGeo, mats.chrome);
      handle.position.set(0.62, wheelY + 2.2, 0.435);
      lecternRoot.add(handle);
    } else {
      const isAlumCol =
        archetype === 'h2' ||
        archetype === 'h2w' ||
        archetype === 'h2w-media' ||
        archetype === 'digital-h2w';
      const doorW = isAlumCol
        ? archetype === 'h2'
          ? 1.76
          : 2.16
        : archetype === 'cs1'
          ? 1.15
          : archetype === 'cs2' || archetype === 'digital-cs2'
            ? 1.62
            : bodyW * 0.78;
      const doorH = isAlumCol ? 3.85 : bodyH * 0.8;
      const doorZ = isAlumCol
        ? bodyD / 2 - 0.06
        : archetype === 'cs1' || archetype === 'cs2' || archetype === 'digital-cs2'
          ? 0.2
          : bodyD * 0.42;
      const doorGeo = new THREE.BoxGeometry(doorW, doorH, 0.05);
      const handleGeo = new THREE.BoxGeometry(0.12, 0.24, 0.04);
      disposables.push(doorGeo, handleGeo);
      const door = new THREE.Mesh(
        doorGeo,
        input.materialCategory === 'wood' ? woodExtMat : mats.matteBlack
      );
      door.position.set(0, wheelY + 0.16 + doorH / 2, doorZ);
      door.castShadow = true;
      door.receiveShadow = true;
      lecternRoot.add(door);

      const handle = new THREE.Mesh(handleGeo, mats.chrome);
      handle.position.set(doorW * 0.36, wheelY + 0.16 + doorH * 0.56, doorZ + 0.035);
      lecternRoot.add(handle);
    }
  }

  // =========================================================================
  // 5. 3D SIGNAGE / BRANDING SYSTEM (Exact CAD Sizing & Fixed Official Placement)
  // =========================================================================
  let liveLogoScale = THREE.MathUtils.clamp(input.logoScale ?? 1, 0.55, 1.45);

  const brandingGroup = new THREE.Group();
  brandingGroup.position.set(0, brandY, brandZ);
  brandingGroup.rotation.order = 'YXZ';
  brandingGroup.rotation.set(brandTiltX, Math.PI, 0); // Faces -Z (Audience Front), tilted flush on angled fronts (Empire / Z)
  lecternRoot.add(brandingGroup);

  const style = input.brandingStyle;
  if (!hasDigitalScreen && style !== 'none') {
    const hasBuiltInCsPlaque = csUsesBuiltInSignPanel;
    // Upper Logo on Collegiate (Zone A: 29.5"x3.5") & Executive (Zone A: 24"x6") renders directly as flush/dimensional
    // header signage (NOT a floating clear acrylic box!)
    const isFlushAcrylicHolder =
      style === 'vinyl-acrylic' && !hasBuiltInCsPlaque && !isUpperHeaderZone;
    const isMagbackPlate = style === 'vinyl-magnetic' && !hasBuiltInCsPlaque;
    const isMovablePlaque = isMagbackPlate || isFlushAcrylicHolder;

    // Exact CAD Plaque dimensions:
    // - Acrylic Sign Holder: artwork area + 0.5" clear border per side (+0.10 total), capped safely within front panel width
    // - Magnetic Plate (Magback): sized to exact artwork bounds (up to 16"x12" / brandMaxW x brandMaxH)
    const plaqueW = isFlushAcrylicHolder
      ? Math.min(fullPanelW + 0.1, brandMaxW + 0.1)
      : Math.min(fullPanelW, brandMaxW);
    const plaqueH = isFlushAcrylicHolder
      ? Math.min(brandMaxH + 0.1, 1.55)
      : Math.min(brandMaxH, Math.max(0.95, brandMaxW * 0.78));

    const plaqueMoveGroup = new THREE.Group();
    plaqueMoveGroup.position.y = 0;
    brandingGroup.add(plaqueMoveGroup);

    if (isMagbackPlate) {
      const magMat = new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        roughness: 0.45,
        metalness: 0.05,
      });
      const magGeo = new THREE.BoxGeometry(plaqueW, plaqueH, 0.025);
      disposables.push(magMat, magGeo);
      const plate = new THREE.Mesh(magGeo, magMat);
      plate.position.set(0, 0, 0.016);
      plate.castShadow = true;
      plate.receiveShadow = true;
      plaqueMoveGroup.add(plate);
    } else if (isFlushAcrylicHolder) {
      const plaqueGeo = new THREE.BoxGeometry(plaqueW, plaqueH, 0.036);
      disposables.push(plaqueGeo);
      const plaque = new THREE.Mesh(plaqueGeo, mats.clearAcrylic);
      plaque.position.set(0, 0, 0.052);
      plaque.renderOrder = 3;
      plaqueMoveGroup.add(plaque);

      const plaqueEdges = createAcrylicEdgeLines(plaqueGeo, '#ffffff');
      plaqueEdges.position.copy(plaque.position);
      plaqueMoveGroup.add(plaqueEdges);

      const standoffGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.088, 18);
      disposables.push(standoffGeo);
      const sx = plaqueW * 0.44;
      const sy = plaqueH * 0.41;
      for (const ox of [-sx, sx]) {
        for (const oy of [-sy, sy]) {
          const pin = new THREE.Mesh(standoffGeo, mats.chrome);
          pin.rotation.x = Math.PI / 2;
          pin.position.set(ox, oy, 0.042);
          pin.castShadow = true;
          plaqueMoveGroup.add(pin);
        }
      }
    } else if (style === 'vinyl-panel' && !hasBuiltInCsPlaque) {
      const wrapMat = new THREE.MeshStandardMaterial({
        color: '#f1f5f9',
        roughness: 0.55,
        metalness: 0.05,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      disposables.push(wrapMat);
      if (isVh1) {
        // Tapered trapezoidal vinyl panel wrap custom-cut to the 15.4"->21.3" VH1 front panel
        const halfH = fullPanelH / 2;
        const wrapShape = new THREE.Shape();
        wrapShape.moveTo(-0.74, -halfH);
        wrapShape.lineTo(0.74, -halfH);
        wrapShape.lineTo(1.03, halfH);
        wrapShape.lineTo(-1.03, halfH);
        wrapShape.closePath();
        const wrapGeo = new THREE.ShapeGeometry(wrapShape);
        disposables.push(wrapGeo);
        const wrapMesh = new THREE.Mesh(wrapGeo, wrapMat);
        wrapMesh.position.set(0, wheelY + 0.1 + 2.02 - brandY, 0.012);
        brandingGroup.add(wrapMesh);
      } else {
        const wrapGeo = new THREE.PlaneGeometry(fullPanelW, fullPanelH);
        disposables.push(wrapGeo);
        const wrapMesh = new THREE.Mesh(wrapGeo, wrapMat);
        wrapMesh.position.set(0, wheelY + bodyH * 0.5 - brandY, 0.012);
        brandingGroup.add(wrapMesh);
      }
    }

    let logoMeshGroup: THREE.Group | null = null;
    let baseLw = 0;
    let baseLh = 0;

    // Hard physical Maximum Artwork Area bounds straight from Signage Sizing - Placement.pdf
    const boundW = isMovablePlaque ? Math.min(brandMaxW, plaqueW - 0.08) : brandMaxW;
    const boundH = isMovablePlaque ? Math.min(brandMaxH, plaqueH - 0.08) : brandMaxH;

    const applyPhysicalLogoTransform = (nextScale: number, _nextOffsetY: number) => {
      liveLogoScale = THREE.MathUtils.clamp(nextScale, 0.55, 1.45);
      plaqueMoveGroup.position.y = 0;

      if (!logoMeshGroup || baseLw <= 0 || baseLh <= 0) return;

      // Never allow logo to exceed the official Maximum Artwork Area (boundW x boundH)
      const maxScaleW = boundW / baseLw;
      const maxScaleH = boundH / baseLh;
      const effScale = Math.min(liveLogoScale, maxScaleW, maxScaleH);
      logoMeshGroup.scale.set(effScale, effScale, 1);

      // Locked strictly centered inside the official PDF Maximum Artwork Area
      logoMeshGroup.position.y = 0;
    };

    logoTransformUpdaters.push(applyPhysicalLogoTransform);

    if (input.logoDataUrl) {
      const renderAsDimensional = style === 'dimensional' || isUpperHeaderZone;
      const zOffset = hasBuiltInCsPlaque
        ? 0.022
        : isFlushAcrylicHolder
          ? 0.078
          : renderAsDimensional
            ? 0.024
            : isMagbackPlate
              ? 0.034
              : style === 'vinyl-panel'
                ? 0.02
                : 0.012;

      const cancelLogo = buildLogoCanvasTexture(
        input.logoDataUrl,
        {
          removeWhiteBg:
            renderAsDimensional ||
            style === 'vinyl-direct' ||
            style === 'laser-engraved' ||
            isFlushAcrylicHolder ||
            hasBuiltInCsPlaque,
          laserMode: style === 'laser-engraved',
          maxAnisotropy: input.maxAnisotropy,
        },
        ({ texture, aspect }) => {
          disposables.push(texture);

          // Authentic Podium Pros Artwork Proportions inside the exact CAD Maximum Artwork Area:
          // - Wide logos (aspect > 1.15): up to full boundW x 0.78*boundH (e.g. 16"x12" on a 16"x16" zone)
          // - Tall logos (aspect < 0.87): up to 0.78*boundW x full boundH (e.g. 12"x16" on a 16"x16" zone)
          // - Standard / square logos: ~78% of max box at 100% slider (e.g. 12.5"x12.5" on 16"x16", scalable up to 16"x16" max!)
          // - Upper Header strips (29.5"x3.5", 24"x6") & CS Sign Panels: fit ~88% of max artwork box at 100% slider
          let targetW: number;
          let targetH: number;
          if (isUpperHeaderZone || hasBuiltInCsPlaque || archetype === 'ada-accessible') {
            targetW = boundW * 0.88;
            targetH = boundH * 0.86;
          } else if (aspect > 1.15) {
            targetW = boundW * 0.94;
            targetH = boundH * 0.76;
          } else if (aspect < 0.87) {
            targetW = boundW * 0.76;
            targetH = boundH * 0.94;
          } else {
            targetW = boundW * 0.78;
            targetH = boundH * 0.78;
          }

          baseLw = targetW;
          baseLh = baseLw / aspect;
          if (baseLh > targetH) {
            baseLh = targetH;
            baseLw = baseLh * aspect;
          }

          const planeGeo = new THREE.PlaneGeometry(baseLw, baseLh);
          disposables.push(planeGeo);

          logoMeshGroup = new THREE.Group();
          brandingGroup.add(logoMeshGroup);

          if (renderAsDimensional) {
            const shadowMat = new THREE.MeshBasicMaterial({
              color: '#000000',
              map: texture,
              transparent: true,
              opacity: 0.3,
              alphaTest: 0.04,
              depthWrite: false,
            });
            disposables.push(shadowMat);
            const shadowPlane = new THREE.Mesh(planeGeo, shadowMat);
            shadowPlane.position.set(0.011, -0.013, zOffset - 0.02);
            logoMeshGroup.add(shadowPlane);

            const extrudeMat = new THREE.MeshStandardMaterial({
              color: '#334155',
              map: texture,
              transparent: true,
              alphaTest: 0.08,
              roughness: 0.4,
              metalness: 0.65,
            });
            disposables.push(extrudeMat);
            for (let step = 1; step <= 3; step++) {
              const layer = new THREE.Mesh(planeGeo, extrudeMat);
              layer.position.set(0, 0, zOffset - step * 0.005);
              logoMeshGroup.add(layer);
            }
          }

          const faceMat =
            style === 'laser-engraved'
              ? new THREE.MeshStandardMaterial({
                  map: texture,
                  transparent: true,
                  alphaTest: 0.04,
                  opacity: 0.85,
                  roughness: 0.65,
                  metalness: 0.3,
                  polygonOffset: true,
                  polygonOffsetFactor: -1,
                })
              : new THREE.MeshBasicMaterial({
                  map: texture,
                  transparent: true,
                  alphaTest: 0.04,
                  toneMapped: false,
                });
          disposables.push(faceMat);

          const logoPlane = new THREE.Mesh(planeGeo, faceMat);
          logoPlane.position.set(0, 0, zOffset);
          logoPlane.renderOrder = 4;
          logoMeshGroup.add(logoPlane);

          // Apply latest scale immediately on load (vertical placement is fixed to official CAD center)
          applyPhysicalLogoTransform(liveLogoScale, 0);
          input.onAsyncTextureReady();
        }
      );
      cancelCallbacks.push(cancelLogo);
    }
  }

  const anchors: AnchorPoints3D = {
    mic: new THREE.Vector3(micSpread * 1.05, topBaseY + 0.55, -topD * 0.28),
    micLeft: new THREE.Vector3(-micSpread * 1.05, topBaseY + 0.55, -topD * 0.28),
    light: new THREE.Vector3(0, topBaseY + 0.78, -topD * 0.38),
    power: new THREE.Vector3(0, topBaseY + 0.16, topD * 0.16),
    shelf: new THREE.Vector3(
      isVh1 ? 1.38 : Math.max(0.65, bodyW * 0.62),
      isVh1 ? wheelY + 3.38 : wheelY + bodyH * 0.68,
      isVh1 ? -0.03 : 0.15
    ),
    door: new THREE.Vector3(0, wheelY + bodyH * 0.44, isVh1 ? 0.48 : bodyD * 0.48),
    wheels: new THREE.Vector3(
      isVh1 ? 1.05 : Math.max(0.85, bodyW * 0.54),
      0.32,
      isVh1 ? 0.64 : bodyD * 0.4
    ),
    branding: new THREE.Vector3(0, brandY, brandZ - 0.18),
    topCenter: new THREE.Vector3(0, topBaseY + 0.12, 0),
  };

  return {
    group,
    archetype,
    anchors,
    height: topBaseY + 0.3,
    updateLogoTransform(nextScale: number, nextOffsetY: number) {
      logoTransformUpdaters.forEach((fn) => fn(nextScale, nextOffsetY));
    },
    dispose() {
      cancelCallbacks.forEach((fn) => fn());
      disposables.forEach((d) => d.dispose());
    },
  };
}
