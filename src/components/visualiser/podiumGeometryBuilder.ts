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
 * Generates the authentic Podium Pros VH1 9"-deep fluted aluminum side extrusion cross-section [x, z].
 * Features a flat inner channel face, crisp front/rear stiles, gentle outward architectural crown,
 * and 5 parallel vertical flutes matching the official VH1 CAD elevation & isometric drawing.
 */
function makeVh1FlutedExtrusionContour(
  innerX: number,
  outerX: number,
  frontZ: number,
  backZ: number,
  side: -1 | 1
): { contour: Pt2[]; fluteGrooves: Array<{ x: number; z: number }> } {
  const pts: Pt2[] = [];
  const fluteGrooves: Array<{ x: number; z: number }> = [];
  const colW = Math.abs(outerX - innerX);
  const edgeX = innerX + side * (colW * 0.56);
  const crown = colW * 0.44;
  const depth = backZ - frontZ;

  // Flat inner wall facing the front panel & 20" x 9" interior water shelf
  pts.push([innerX, backZ]);
  pts.push([innerX, frontZ]);

  // Smooth crown curve evaluated at normalized z fraction t in [0, 1]
  const crownXAt = (t: number) => edgeX + side * crown * Math.sin(t * Math.PI);

  // 5 evenly spaced architectural flutes across the 9" extrusion depth
  const fluteCenters = [0.16, 0.33, 0.5, 0.67, 0.84];
  const halfFlute = 0.024;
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
  // Official VH1 CAD dimensions (VH1_Dimensions_99931084.pdf; 1 unit = 10 inches):
  // Front H = 47" (4.70), Rear H = 44.5" (4.45), Top = 28" x 19" (2.80 x 1.90),
  // Base = 24" x 16" (2.40 x 1.60), Side Extrusion Depth = 9" (0.90),
  // Front Panel = 40" H (4.00) tapering from 21" (2.10) top to 15" (1.50) bottom,
  // Interior Water Shelf = 20" x 9" (2.00 x 0.90).
  const vh1TopThickness = 0.095;
  const vh1Slope = Math.asin(0.25 / 1.9); // 2.5" drop over 19" sloped depth (~7.56 deg)

  const bodyW = isWaterTable
    ? 1.95
    : archetype === 'ada-accessible'
      ? 3.55
      : archetype === 'h2w' || archetype === 'h2w-media' || archetype === 'digital-h2w'
        ? 2.88
        : archetype === 'cs2' || archetype === 'digital-cs2'
          ? 2.85
          : archetype === 'wood-executive' || archetype === 'wood-executive-ada'
            ? 2.85
            : archetype === 'wood-empire'
              ? 2.55
              : isVh1
                ? 2.54 // Outer extrusion span at underside of top (21.6" inner + 2 x 1.9" fluted columns)
                : archetype === 'vh3'
                  ? 2.48
                  : archetype === 'cs1'
                    ? 2.02
                    : archetype === 'octopod'
                      ? 1.08
                      : archetype === 'acrylic-column' || archetype === 'acrylic-fs'
                        ? 1.48
                        : archetype === 'acrylic-flare'
                          ? 1.38
                          : archetype === 'acrylic-gala'
                            ? 1.85
                            : archetype === 'acrylic-z'
                              ? 2.2
                              : 2.38;

  const bodyH = isWaterTable
    ? 3.2
    : archetype === 'ada-accessible'
      ? 4.4
      : isVh1
        ? 4.481 - 0.08 // Underside midpoint so top surface hits exact 47.0" front / 44.5" rear!
        : 4.78;
  const bodyD = isWaterTable
    ? 1.4
    : archetype === 'ada-accessible'
      ? 1.72
      : isVh1
        ? 0.9 // Exact 9" front-to-back fluted aluminum side extrusion depth
        : archetype === 'cs1' || archetype === 'cs2' || archetype === 'digital-cs2'
          ? 1.32
          : archetype === 'acrylic-column' || archetype === 'acrylic-flare' || archetype === 'acrylic-fs'
            ? 1.05
            : isWide
              ? 1.56
              : 1.42;

  const topW = isWaterTable
    ? 2.2
    : archetype === 'ada-accessible'
      ? 4.15
      : isVh1
        ? 2.8 // Exact 28" reading surface width
        : archetype === 'octopod'
          ? 2.95
          : archetype === 'acrylic-column' || archetype === 'acrylic-fs'
            ? 2.45
            : archetype === 'acrylic-flare' || archetype === 'acrylic-gala'
              ? 2.65
              : bodyW + 0.68;

  const topD = isWaterTable ? 1.55 : isVh1 ? 1.9 : isWide ? 2.15 : 1.95;
  const topSlope = isWaterTable ? 0 : isVh1 ? vh1Slope : 0.2;

  // Exact Reading-Top Center & Plane Equation (so every column/wall miters flush into underside!)
  const hasFourCasters = input.accessories.lockingCasters || archetype === 'ada-accessible';
  const wheelY = hasFourCasters ? 0.16 : 0.08;
  const topCenterZ = archetype === 'ada-accessible' ? 0.12 : isVh1 ? 0.1 : 0.05;
  const topCenterY = isVh1
    ? (4.7 + 4.45) / 2 - vh1TopThickness * Math.cos(vh1Slope) + (wheelY - 0.08)
    : wheelY + bodyH;
  const topUndersideYAtZ = (z: number) =>
    topCenterY - (z - topCenterZ) * Math.tan(topSlope) + (isVh1 ? 0.005 : 0.015);

  // Front branding anchor defaults
  let brandZ = -bodyD * 0.45;
  let brandY = isWaterTable ? 1.75 : wheelY + bodyH * 0.57;
  let brandMaxW = Math.min(2.05, bodyW * 0.68);
  let brandMaxH = isWaterTable ? 1.15 : 1.32;
  let fullPanelW = bodyW - 0.32;
  let fullPanelH = bodyH - 0.42;
  const hasDigitalScreen = archetype === 'digital-cs2' || archetype === 'digital-h2w';

  const lecternRoot = new THREE.Group();
  group.add(lecternRoot);

  // =========================================================================
  // 1. WHEELS / CASTERS & LEVELING GLIDES
  // =========================================================================
  if (input.materialCategory !== 'acrylic' && !isWaterTable) {
    const wheelSpanX = isVh1
      ? 0.96
      : archetype === 'octopod'
        ? 1.05
        : Math.max(0.85, bodyW * 0.44);
    const wheelZ = isVh1 ? 0.64 : bodyD * 0.46;

    if (hasFourCasters) {
      const casterZSpan = isVh1 ? 0.58 : bodyD * 0.38;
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
        foot.position.set(sx * wheelSpanX, 0.038, isVh1 ? -0.56 : -bodyD * 0.42);
        lecternRoot.add(foot);
      }

      const centerFoot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.075, 14),
        mats.darkRubber
      );
      centerFoot.position.set(0, 0.038, isVh1 ? -0.68 : -bodyD * 0.56);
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

    brandZ = -0.24;
    brandY = bodyH * 0.58;
  }

  // --- B. ACRYLIC COLLECTION: COLUMN, COLUMN FS, COLUMN FLARE, EVENING GALA, WATER TABLE ---
  else if (
    archetype === 'acrylic-column' ||
    archetype === 'acrylic-fs' ||
    archetype === 'acrylic-flare' ||
    archetype === 'acrylic-gala' ||
    archetype === 'water-table-acrylic'
  ) {
    const baseW = archetype === 'acrylic-gala' ? 2.25 : 2.15;
    const baseD = 1.65;
    const baseShape = createRoundedRectShape(baseW, baseD, 0.1);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.105,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.009,
      bevelThickness: 0.009,
    });
    disposables.push(baseGeo);
    const base = new THREE.Mesh(baseGeo, mats.clearAcrylic);
    base.rotation.x = Math.PI / 2;
    base.position.set(0, 0.145, 0);
    base.renderOrder = 2;
    lecternRoot.add(base);
    const baseLines = createAcrylicEdgeLines(baseGeo);
    baseLines.rotation.copy(base.rotation);
    baseLines.position.copy(base.position);
    lecternRoot.add(baseLines);

    addAcrylicCornerFeet(lecternRoot, baseW, baseD, mats.chrome, mats.darkRubber, disposables);

    const colStartY = 0.145;
    const coreW = bodyW;
    const coreD = bodyD;
    const acrylicFrontMat =
      input.panelKind === 'clear' ? mats.clearAcrylic : panelMat;

    if (archetype === 'acrylic-gala') {
      // Real Evening Gala (cat-aa97ddf0b9c7.jpg): Sleek triangular V-prism clear acrylic pedestal
      // Narrow mitered vertical spine at audience front (-Z) fanning smoothly out to wide rear edges (+Z)
      const fZ = -0.56;
      const rZ = 0.44;
      const halfRearW = 0.88;
      const t = 0.085;

      // Left & Right mitered V-walls built cleanly as exact lofted slabs (ZERO crossing/overlap!)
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

      // Black top AV channel cap seen on Evening Gala photo
      const avCap = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.13, 0.32), mats.matteBlack);
      avCap.position.set(0, topUndersideYAtZ(-0.28) + 0.18, -0.28);
      avCap.rotation.x = topSlope;
      lecternRoot.add(avCap);

      brandZ = fZ - 0.05;
    } else if (archetype === 'acrylic-flare') {
      // Real Column Flare (cat-dd6668645767.jpg): Center clear U-column + curved flared left & right clear acrylic wings
      const wallT = 0.08;
      const fZ = -coreD / 2;
      const rZ = coreD / 2;

      for (const side of [-1, 1] as const) {
        const x0 = side * (coreW / 2 - wallT);
        const x1 = side * (coreW / 2);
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

        // Outward-flaring curved acrylic side wing (sweeping gracefully from base to wide top)
        const wingTopY = topUndersideYAtZ(fZ + 0.14);
        const wingH = wingTopY - colStartY;
        const wingShape = new THREE.Shape();
        wingShape.moveTo(0, 0);
        wingShape.lineTo(0.05, 0);
        wingShape.quadraticCurveTo(0.16, wingH * 0.46, 0.54, wingH * 0.78);
        wingShape.lineTo(0.54, wingH);
        wingShape.lineTo(0, wingH);
        wingShape.closePath();

        const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
          depth: wallT,
          bevelEnabled: false,
          curveSegments: 28,
        });
        wingGeo.translate(0, 0, -wallT / 2);
        disposables.push(wingGeo);

        const wing = new THREE.Mesh(wingGeo, mats.clearAcrylic);
        wing.position.set(side * (coreW / 2), colStartY, fZ + 0.14);
        if (side === -1) wing.scale.x = -1;
        wing.renderOrder = 2;
        lecternRoot.add(wing);
        const wl = createAcrylicEdgeLines(wingGeo);
        wl.position.copy(wing.position);
        wl.scale.copy(wing.scale);
        lecternRoot.add(wl);
      }

      // Front clear/frosted acrylic wall mitered flush into top
      const fPts: Pt2[] = [
        [-coreW / 2, fZ - wallT],
        [coreW / 2, fZ - wallT],
        [coreW / 2, fZ],
        [-coreW / 2, fZ],
      ];
      const fGeo = createLoftedSolidGeometry(fPts, fPts, colStartY, topUndersideYAtZ);
      disposables.push(fGeo);
      const front = new THREE.Mesh(fGeo, acrylicFrontMat);
      front.renderOrder = 2;
      lecternRoot.add(front);
      lecternRoot.add(createAcrylicEdgeLines(fGeo));

      const avCap = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.13, 0.32), mats.matteBlack);
      avCap.position.set(0, topUndersideYAtZ(-0.22) + 0.18, -0.22);
      avCap.rotation.x = topSlope;
      lecternRoot.add(avCap);

      brandZ = fZ - wallT - 0.03;
    } else if (archetype === 'acrylic-fs') {
      // Real Column FS (cat-a14ba5a8de03.jpg): Straight clear front + curved rear-sweeping side walls widening backward toward top
      const wallT = 0.08;
      const fZ = -coreD / 2;
      const wingTopFrontY = topUndersideYAtZ(fZ);
      const wingTopBackY = topUndersideYAtZ(coreD * 0.95);

      const fsSideShape = new THREE.Shape();
      // Shape X maps to world +Z after rotation.y = -PI/2
      fsSideShape.moveTo(fZ, colStartY);
      fsSideShape.lineTo(coreD * 0.38, colStartY);
      fsSideShape.quadraticCurveTo(coreD * 0.62, colStartY + bodyH * 0.56, coreD * 0.95, wingTopBackY - 0.32);
      fsSideShape.lineTo(coreD * 0.95, wingTopBackY);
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
        wall.position.x = side * (coreW / 2 - wallT / 2);
        wall.renderOrder = 2;
        lecternRoot.add(wall);
        const wl = createAcrylicEdgeLines(fsGeo);
        wl.rotation.copy(wall.rotation);
        wl.position.copy(wall.position);
        lecternRoot.add(wl);
      }

      const fPts: Pt2[] = [
        [-coreW / 2, fZ - wallT],
        [coreW / 2, fZ - wallT],
        [coreW / 2, fZ],
        [-coreW / 2, fZ],
      ];
      const fGeo = createLoftedSolidGeometry(fPts, fPts, colStartY, topUndersideYAtZ);
      disposables.push(fGeo);
      const front = new THREE.Mesh(fGeo, acrylicFrontMat);
      front.renderOrder = 2;
      lecternRoot.add(front);
      lecternRoot.add(createAcrylicEdgeLines(fGeo));

      const avCap = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.13, 0.32), mats.matteBlack);
      avCap.position.set(0, topUndersideYAtZ(-0.22) + 0.18, -0.22);
      avCap.rotation.x = topSlope;
      lecternRoot.add(avCap);

      brandZ = fZ - wallT - 0.03;
    } else {
      // Real Column Acrylic (cat-6495232722a5.jpg) & Acrylic Water Table: Sleek 3-sided U-channel clear acrylic column
      const wallT = 0.08;
      const fZ = -coreD / 2;
      const rZ = coreD / 2;

      for (const side of [-1, 1] as const) {
        const x0 = side * (coreW / 2 - wallT);
        const x1 = side * (coreW / 2);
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
        [-coreW / 2, fZ - wallT],
        [coreW / 2, fZ - wallT],
        [coreW / 2, fZ],
        [-coreW / 2, fZ],
      ];
      const fGeo = createLoftedSolidGeometry(fPts, fPts, colStartY, topUndersideYAtZ);
      disposables.push(fGeo);
      const front = new THREE.Mesh(fGeo, acrylicFrontMat);
      front.renderOrder = 2;
      lecternRoot.add(front);
      lecternRoot.add(createAcrylicEdgeLines(fGeo));

      if (!isWaterTable) {
        const shelfGeo = new THREE.BoxGeometry(coreW - wallT * 2.1, 0.055, coreD * 0.85);
        disposables.push(shelfGeo);
        const shelf = new THREE.Mesh(shelfGeo, mats.clearAcrylic);
        shelf.position.set(0, bodyH * 0.58, 0.02);
        shelf.renderOrder = 2;
        lecternRoot.add(shelf);
      }

      brandZ = fZ - wallT - 0.03;
    }
  }

  // --- C. ALUMINUM MOTORIZED ACCESSIBLE (cat-8591299c92bf.jpg) ---
  else if (archetype === 'ada-accessible') {
    const baseShape = createArchedFrontBaseShape(bodyW + 0.28, bodyD + 0.24, 0.24, 0.34);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    disposables.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, topBaseMat);
    baseMesh.position.set(0, wheelY + 0.11, 0);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    const chassisBotY = wheelY + 0.1;
    const shroudBotY = wheelY + bodyH * 0.42;
    const shroudTopY = wheelY + bodyH * 0.8;

    // Lower twin wide curved fluted columns rising from base into shroud
    for (const side of [-1, 1] as const) {
      const innerX = side * (bodyW * 0.32);
      const outerX = side * (bodyW * 0.48);
      const colPts = makeCurvedExtrusionContour(innerX, outerX, -bodyD * 0.36, bodyD * 0.34, side);
      const colGeo = createLoftedSolidGeometry(colPts, colPts, chassisBotY, () => shroudBotY + 0.05);
      disposables.push(colGeo);
      const col = new THREE.Mesh(colGeo, frameMat);
      col.castShadow = true;
      col.receiveShadow = true;
      lecternRoot.add(col);
    }

    // Recessed lower aluminum back plate between the twin lower columns
    const lowBack = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW * 0.66, shroudBotY - chassisBotY + 0.04, 0.06),
      frameMat
    );
    lowBack.position.set(0, (chassisBotY + shroudBotY) / 2, -bodyD * 0.16);
    lowBack.castShadow = true;
    lowBack.receiveShadow = true;
    lecternRoot.add(lowBack);

    // Unified curved wrap-around mid-height telescoping shroud (EXACT cat-8591299c92bf.jpg silhouette!)
    const shroudW = bodyW + 0.18;
    const shroudFrontZ = -bodyD * 0.36;
    const shroudBackZ = bodyD * 0.36;
    const shroudBow = 0.24;
    const shroudPts = makeCurvedFrontCabinetContour(shroudW, shroudFrontZ, shroudBackZ, shroudBow, 24, 0.08);
    const shroudGeo = createLoftedSolidGeometry(shroudPts, shroudPts, shroudBotY, () => shroudTopY);
    disposables.push(shroudGeo);
    const shroudMesh = new THREE.Mesh(shroudGeo, frameMat);
    shroudMesh.castShadow = true;
    shroudMesh.receiveShadow = true;
    lecternRoot.add(shroudMesh);

    // Customizable center front panel proud by 0.022 across the entire curved shroud arc (exact quadratic offset!)
    const accPanelW = bodyW * 0.64;
    const accRatio = accPanelW / shroudW;
    const accEdgeFrac = 1 - accRatio * accRatio;
    const centerPanelGeo = createCurvedTaperedPanelGeometry(
      accPanelW,
      accPanelW,
      shroudFrontZ - accEdgeFrac * shroudBow - 0.022,
      accRatio * accRatio * shroudBow,
      0.032,
      shroudBotY + 0.06,
      () => shroudTopY - 0.06
    );
    disposables.push(centerPanelGeo);
    const centerPanel = new THREE.Mesh(centerPanelGeo, panelMat);
    centerPanel.castShadow = true;
    centerPanel.receiveShadow = true;
    lecternRoot.add(centerPanel);

    // Matching top & bottom overhanging curved aluminum trim rings framing the wrap-around shroud
    const rimPts = makeCurvedFrontCabinetContour(
      shroudW + 0.14,
      shroudFrontZ - 0.04,
      shroudBackZ + 0.04,
      shroudBow + 0.04,
      24,
      0.09
    );
    for (const ry of [shroudBotY - 0.03, shroudTopY - 0.03]) {
      const rimGeo = createLoftedSolidGeometry(rimPts, rimPts, ry, () => ry + 0.08);
      disposables.push(rimGeo);
      const rim = new THREE.Mesh(rimGeo, frameMat);
      rim.castShadow = true;
      rim.receiveShadow = true;
      lecternRoot.add(rim);
    }

    // Telescoping upper throat rising smoothly from shroud into the exact sloped reading desk!
    const throatPts = makeCurvedFrontCabinetContour(
      bodyW * 0.82,
      shroudFrontZ + 0.08,
      shroudBackZ - 0.08,
      shroudBow * 0.78,
      20,
      0.04
    );
    const throatGeo = createLoftedSolidGeometry(throatPts, throatPts, shroudTopY, topUndersideYAtZ);
    disposables.push(throatGeo);
    const throat = new THREE.Mesh(throatGeo, frameMat);
    throat.castShadow = true;
    throat.receiveShadow = true;
    lecternRoot.add(throat);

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
    keypadGroup.position.set(bodyW * 0.38, bodyH - 0.42, 0.48);
    lecternRoot.add(keypadGroup);

    brandZ = shroudFrontZ - shroudBow - 0.03;
    brandY = (shroudBotY + shroudTopY) / 2;
    brandMaxW = bodyW * 0.56;
    brandMaxH = (shroudTopY - shroudBotY) * 0.72;
    fullPanelW = bodyW * 0.64;
    fullPanelH = (shroudTopY - shroudBotY) * 0.88;
  }

  // --- D. ALUMINUM MOTORIZED ADJUSTABLE (cat-8b6cddba71ca.jpg & cat-1c25a1772278.png) ---
  else if (archetype === 'motorized-adjustable') {
    const baseShape = createArchedFrontBaseShape(bodyW + 0.32, bodyD + 0.22, 0.28, 0.05);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    disposables.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, topBaseMat);
    baseMesh.position.set(0, wheelY + 0.09, 0);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    const botY = wheelY + 0.08;
    const collarY = wheelY + bodyH * 0.68;
    const frontZ = -bodyD * 0.34;
    const backZ = bodyD * 0.36;
    const bow = 0.34;

    // Unified smooth D-curved lower barrel (EXACT single-piece curved-front silhouette from cat-8b6cddba71ca.jpg!)
    const lowerPts = makeCurvedFrontCabinetContour(bodyW, frontZ, backZ, bow, 28, 0.05);
    const lowerGeo = createLoftedSolidGeometry(lowerPts, lowerPts, botY, () => collarY);
    disposables.push(lowerGeo);
    const lowerBarrel = new THREE.Mesh(lowerGeo, frameMat);
    lowerBarrel.castShadow = true;
    lowerBarrel.receiveShadow = true;
    lecternRoot.add(lowerBarrel);

    // Customizable curved Komotex front panel proud by 0.022 across the entire lower barrel arc!
    const adjPanelW = bodyW * 0.88;
    const adjRatio = adjPanelW / bodyW;
    const adjEdgeFrac = 1 - adjRatio * adjRatio;
    const frontFaceGeo = createCurvedTaperedPanelGeometry(
      adjPanelW,
      adjPanelW,
      frontZ - adjEdgeFrac * bow - 0.022,
      adjRatio * adjRatio * bow,
      0.032,
      botY + 0.02,
      () => collarY - 0.01
    );
    disposables.push(frontFaceGeo);
    const frontFace = new THREE.Mesh(frontFaceGeo, panelMat);
    frontFace.castShadow = true;
    frontFace.receiveShadow = true;
    lecternRoot.add(frontFace);

    // Subtle crisp vertical architectural side-seam grooves on the lower barrel
    for (const side of [-1, 1]) {
      const seam = new THREE.Mesh(
        new THREE.BoxGeometry(0.016, collarY - botY, 0.022),
        seamMat
      );
      seam.position.set(side * (bodyW / 2 + 0.025), (botY + collarY) / 2, 0.02);
      lecternRoot.add(seam);
    }

    // Iconic Matte Black Horizontal Collar Flange Ring with exact matching D-curved footprint!
    const collarPts = makeCurvedFrontCabinetContour(
      bodyW + 0.24,
      frontZ - 0.05,
      backZ + 0.06,
      bow + 0.05,
      28,
      0.07
    );
    const collarGeo = createLoftedSolidGeometry(collarPts, collarPts, collarY - 0.01, () => collarY + 0.095);
    disposables.push(collarGeo);
    const collar = new THREE.Mesh(collarGeo, topBaseMat);
    collar.castShadow = true;
    collar.receiveShadow = true;
    lecternRoot.add(collar);

    // Narrower D-curved telescoping upper column rising straight out of collar & mitered flush to sloped reading top!
    const upperW = bodyW * 0.72;
    const upperPts = makeCurvedFrontCabinetContour(
      upperW,
      frontZ + 0.04,
      backZ - 0.08,
      bow * 0.68,
      24,
      0.03
    );
    const upperGeo = createLoftedSolidGeometry(upperPts, upperPts, collarY + 0.06, topUndersideYAtZ);
    disposables.push(upperGeo);
    const upperCol = new THREE.Mesh(upperGeo, frameMat);
    upperCol.castShadow = true;
    upperCol.receiveShadow = true;
    lecternRoot.add(upperCol);

    // Side seam lines on upper telescoping column (visible in cat-1c25a1772278.png!)
    for (const side of [-1, 1]) {
      const uSeam = new THREE.Mesh(
        new THREE.BoxGeometry(0.015, topCenterY - collarY - 0.1, 0.02),
        seamMat
      );
      uSeam.position.set(side * (upperW / 2 + 0.015), (collarY + topCenterY) / 2, 0.02);
      lecternRoot.add(uSeam);
    }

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
    keypadGroup.position.set(upperW * 0.34, bodyH - 0.42, backZ);
    lecternRoot.add(keypadGroup);

    brandZ = frontZ - bow - 0.042;
    brandY = wheelY + bodyH * 0.45;
    brandMaxW = bodyW * 0.68;
    fullPanelW = bodyW * 0.84;
    fullPanelH = (collarY - botY) * 0.9;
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

  // --- F. CS1, CS2 & CS2 DIGITAL (cat-2bffa6b2ee66.jpg, cat-6c4d16e6f93c.jpg, cat-531c1510cf52.jpg) ---
  else if (archetype === 'cs1' || archetype === 'cs2' || archetype === 'digital-cs2') {
    const isCs1 = archetype === 'cs1';
    const baseShape = isCs1
      ? createArchedFrontBaseShape(bodyW + 0.52, bodyD + 0.34, 0.25, 0.04)
      : createRoundedRectShape(bodyW + 0.48, bodyD + 0.36, 0.13);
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

    const colStartY = wheelY + 0.08;
    const cylRadius = isCs1 ? 0.25 : 0.285;
    const colSpan = bodyW / 2 - cylRadius * 0.8;

    // Signature CS-Line TWIN CYLINDRICAL ALUMINUM COLUMNS — mitered FLUSH to sloped reading top (ZERO gap!)
    const flatH = bodyH + 0.2;
    for (const side of [-1, 1] as const) {
      const cx = side * colSpan;
      const cylGeo = new THREE.CylinderGeometry(cylRadius, cylRadius, flatH, 36);
      miterGeometryToReadingPlane(cylGeo, colStartY, colStartY + flatH, topUndersideYAtZ, [
        cx,
        colStartY + flatH / 2,
        0,
      ]);
      disposables.push(cylGeo);
      const cyl = new THREE.Mesh(cylGeo, frameMat);
      cyl.position.set(cx, colStartY + flatH / 2, 0);
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      lecternRoot.add(cyl);

      // Authentic vertical machined extrusion grooves along the cylindrical columns
      for (const ang of [0.42, Math.PI - 0.42]) {
        const gz = -Math.sin(ang) * (cylRadius - 0.004);
        const gx = cx + Math.cos(ang) * (cylRadius - 0.004) * side;
        const gTopY = topUndersideYAtZ(gz);
        const gGeo = new THREE.BoxGeometry(0.02, gTopY - colStartY, 0.02);
        disposables.push(gGeo);
        const g = new THREE.Mesh(gGeo, seamMat);
        g.position.set(gx, (colStartY + gTopY) / 2, gz);
        lecternRoot.add(g);
      }
    }

    // Recessed FLAT center panel framed cleanly between the two cylindrical columns + horizontal tie rails
    const innerW = colSpan * 2 - cylRadius * 1.15;
    const railTopY = topUndersideYAtZ(0) - 0.06;
    const panelH = railTopY - (colStartY + 0.14);

    const panelGeo = new THREE.BoxGeometry(innerW, panelH, 0.065);
    disposables.push(panelGeo);
    const centerPanel = new THREE.Mesh(panelGeo, panelMat);
    centerPanel.position.set(0, colStartY + 0.14 + panelH / 2, 0);
    centerPanel.castShadow = true;
    centerPanel.receiveShadow = true;
    lecternRoot.add(centerPanel);

    const railGeo = new THREE.BoxGeometry(innerW + 0.12, 0.13, 0.12);
    disposables.push(railGeo);
    for (const ry of [colStartY + 0.1, railTopY]) {
      const rail = new THREE.Mesh(railGeo, frameMat);
      rail.position.set(0, ry, 0);
      rail.castShadow = true;
      lecternRoot.add(rail);
    }

    // Open black presenter shelf protruding behind the cylindrical columns (+Z)
    const rearShelfGeo = new THREE.BoxGeometry(innerW + 0.22, 0.075, 0.88);
    disposables.push(rearShelfGeo);
    const rearShelf = new THREE.Mesh(rearShelfGeo, mats.matteBlack);
    rearShelf.position.set(0, wheelY + bodyH * 0.56, 0.42);
    rearShelf.castShadow = true;
    rearShelf.receiveShadow = true;
    lecternRoot.add(rearShelf);

    if (!hasDigitalScreen) {
      // Iconic CS1 / CS2 Floating Clear Acrylic Front Sign Plaque on 4 Round Standoffs
      // Matching standoff finish: polished chrome on Silver, matte black on Black Deluxe (cat-1741492e5c09.jpg)!
      const plaqueW = colSpan * 2 + cylRadius * 1.05;
      const plaqueH = bodyH * 0.34;
      const plaqueY = wheelY + bodyH * 0.72;
      const plaqueZ = -cylRadius - 0.075;

      const csPlaqueGeo = new THREE.BoxGeometry(plaqueW, plaqueH, 0.036);
      disposables.push(csPlaqueGeo);
      const csPlaque = new THREE.Mesh(csPlaqueGeo, mats.clearAcrylic);
      csPlaque.position.set(0, plaqueY, plaqueZ);
      csPlaque.renderOrder = 3;
      lecternRoot.add(csPlaque);
      const csLines = createAcrylicEdgeLines(csPlaqueGeo, '#ffffff');
      csLines.position.copy(csPlaque.position);
      lecternRoot.add(csLines);

      const standoffMat = isSilverExt || isThermoWood ? mats.chrome : mats.matteBlack;
      const pinGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.13, 20);
      disposables.push(pinGeo);
      for (const sx of [-colSpan, colSpan]) {
        for (const sy of [plaqueY - plaqueH * 0.36, plaqueY + plaqueH * 0.36]) {
          const pin = new THREE.Mesh(pinGeo, standoffMat);
          pin.rotation.x = Math.PI / 2;
          pin.position.set(sx, sy, plaqueZ + 0.035);
          pin.castShadow = true;
          lecternRoot.add(pin);
        }
      }

      brandZ = plaqueZ - 0.025;
      brandY = plaqueY;
      brandMaxW = plaqueW * 0.72;
      brandMaxH = plaqueH * 0.76;
    } else {
      // CS2 Digital Display (cat-531c1510cf52.jpg): Tall slim-bezel 43" portrait monitor mounted across front of columns
      // Leaves bottom ~12% of cylindrical columns & lower tie-bar cleanly visible above the black base!
      const screenW = colSpan * 2 + cylRadius * 0.45;
      const screenH = bodyH * 0.82;
      const screenY = wheelY + bodyH * 0.56;
      const bezelZ = -cylRadius - 0.07;

      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(screenW + 0.11, screenH + 0.11, 0.11),
        mats.matteBlack
      );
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

      const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), screenMat);
      screenPlane.position.set(0, screenY, bezelZ - 0.058);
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
    }

    fullPanelW = innerW * 0.94;
    fullPanelH = panelH * 0.94;
  }

  // --- G. WOOD CABINETRY COLLECTION (ALL 6 REAL WOOD MODELS — EXACT LOFTED CABINETRY) ---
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

    const frontTopY = wheelY + bodyH;
    const backTopY = wheelY + bodyH - 0.44;
    const frontZ = -bodyD * 0.46;
    const backZ = bodyD * 0.46;
    const woodTopYAtZ = (z: number) => {
      const t = Math.max(0, Math.min(1, (z - frontZ) / (backZ - frontZ)));
      return frontTopY + t * (backTopY - frontTopY);
    };

    if (archetype === 'wood-executive' || archetype === 'wood-executive-ada') {
      // Real Executive (cat-cd5af09b6e27.jpg) & Executive Adjustable (cat-55ff7005aeda.jpg):
      // True V-tapered curved-front cabinet + matching curved overhanging mid-band + curved overhanging top cap!
      const isAda = archetype === 'wood-executive-ada';
      const topBow = 0.24;
      const botBow = 0.2;
      const botW = bodyW * 0.85;
      const topCabW = bodyW;

      // Curved Solid Plinth Base
      const plinthPts = makeCurvedFrontCabinetContour(botW + 0.16, frontZ - 0.05, backZ + 0.06, botBow + 0.03, 24);
      const plinthGeo = createLoftedSolidGeometry(plinthPts, plinthPts, wheelY, () => wheelY + 0.24);
      disposables.push(plinthGeo);
      const plinth = new THREE.Mesh(plinthGeo, accentTrimMat);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      lecternRoot.add(plinth);

      // Executive Adjustable (1WEXAD): Recessed solid-wood telescoping lower pedestal
      const upperStartY = isAda ? wheelY + 1.02 : wheelY + 0.22;
      if (isAda) {
        const pedPts = makeCurvedFrontCabinetContour(botW * 0.84, frontZ + 0.06, backZ - 0.06, botBow * 0.8, 22);
        const pedGeo = createLoftedSolidGeometry(pedPts, pedPts, wheelY + 0.22, () => wheelY + 1.06);
        disposables.push(pedGeo);
        const ped = new THREE.Mesh(pedGeo, bodyWoodMat);
        ped.castShadow = true;
        ped.receiveShadow = true;
        lecternRoot.add(ped);

        const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.05), mats.matteBlack);
        keypad.position.set(topCabW * 0.34, frontTopY - 0.88, backZ - 0.02);
        lecternRoot.add(keypad);
      }

      // Main Tapered Curved-Front Solid Hardwood Cabinet (lofted cleanly from botW -> topCabW, mitered to top slope!)
      const cabBotPts = makeCurvedFrontCabinetContour(botW, frontZ, backZ, botBow, 24);
      const cabTopPts = makeCurvedFrontCabinetContour(topCabW, frontZ, backZ, topBow, 24);
      const cabGeo = createLoftedSolidGeometry(cabBotPts, cabTopPts, upperStartY, woodTopYAtZ);
      disposables.push(cabGeo);
      const cab = new THREE.Mesh(cabGeo, bodyWoodMat);
      cab.castShadow = true;
      cab.receiveShadow = true;
      lecternRoot.add(cab);

      // Signature Curved Overhanging Horizontal Mid-Band Ledge (~78% height)
      const ledgeFrac = 0.78;
      const ledgeY = wheelY + bodyH * ledgeFrac;
      const ledgeW = botW + (topCabW - botW) * ledgeFrac + 0.2;
      const ledgeBow = botBow + (topBow - botBow) * ledgeFrac + 0.04;
      const ledgePts = makeCurvedFrontCabinetContour(ledgeW, frontZ - 0.05, backZ + 0.04, ledgeBow, 24);
      const ledgeGeo = createLoftedSolidGeometry(ledgePts, ledgePts, ledgeY - 0.045, () => ledgeY + 0.045);
      disposables.push(ledgeGeo);
      const ledge = new THREE.Mesh(ledgeGeo, accentTrimMat);
      ledge.castShadow = true;
      ledge.receiveShadow = true;
      lecternRoot.add(ledge);

      // EXACT Curved-Front Overhanging Top Crown Cap (follows the curved front bow + slopes cleanly down to rear!)
      // Fixes the old rectangular-box overhang bug — zero front-wall protrusion!
      const capPts = makeCurvedFrontCabinetContour(topCabW + 0.22, frontZ - 0.07, backZ + 0.09, topBow + 0.05, 24);
      const capGeo = createLoftedSolidGeometry(
        capPts,
        capPts,
        0,
        () => 0.1
      );
      // Shear cap vertices cleanly to follow woodTopYAtZ(z) so front crown is crisp horizontal-curved & rear slopes!
      const cPos = capGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cPos.count; i++) {
        const ly = cPos.getY(i);
        const lz = cPos.getZ(i);
        const baseY = woodTopYAtZ(lz);
        cPos.setY(i, baseY + ly - 0.02);
      }
      cPos.needsUpdate = true;
      capGeo.computeVertexNormals();
      disposables.push(capGeo);
      const capMesh = new THREE.Mesh(capGeo, accentTrimMat);
      capMesh.castShadow = true;
      capMesh.receiveShadow = true;
      lecternRoot.add(capMesh);

      // Book stop along rear edge of Executive cap
      const woodStop = new THREE.Mesh(new THREE.BoxGeometry(topCabW - 0.1, 0.07, 0.05), accentTrimMat);
      woodStop.position.set(0, backTopY + 0.08, backZ + 0.04);
      woodStop.castShadow = true;
      lecternRoot.add(woodStop);

      brandZ = frontZ - topBow * 0.9 - 0.02;
      brandY = wheelY + bodyH * 0.48;
      fullPanelW = topCabW * 0.78;
      fullPanelH = (ledgeY - upperStartY) * 0.82;
    } else if (archetype === 'wood-empire') {
      // Real Empire Lectern (cat-be132c6448ab.jpg):
      // Dramatic V-tapered chamfered 8-sided wood & gleaming brushed-stainless corner inlay cabinet!
      const botHW = 0.82;
      const topHW = 1.24;
      const botHD = 0.56;
      const topHD = 0.76;
      const botChamfer = 0.24;
      const topChamfer = 0.34;

      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(botHW * 2 + 0.38, 0.22, botHD * 2 + 0.36),
        bodyWoodMat
      );
      plinth.position.set(0, wheelY + 0.11, 0);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      lecternRoot.add(plinth);

      // Exact 8-sided chamfered V-tapered stainless core (perfectly proportioned — NO oversized cylinder!)
      const makeChamferOct = (hw: number, hd: number, ch: number): Pt2[] => [
        [-hw + ch, -hd],
        [hw - ch, -hd],
        [hw, -hd + ch],
        [hw, hd - ch],
        [hw - ch, hd],
        [-hw + ch, hd],
        [-hw, hd - ch],
        [-hw, -hd + ch],
      ];

      const coreGeo = createLoftedSolidGeometry(
        makeChamferOct(botHW, botHD, botChamfer),
        makeChamferOct(topHW, topHD, topChamfer),
        wheelY + 0.22,
        woodTopYAtZ
      );
      disposables.push(coreGeo);
      const coreMesh = new THREE.Mesh(coreGeo, mats.brushedSilverExtrusion);
      coreMesh.castShadow = true;
      coreMesh.receiveShadow = true;
      lecternRoot.add(coreMesh);

      // Proud V-tapered Solid Hardwood Front Center Panel sitting cleanly between the brushed stainless corner chamfers!
      const makeFrontPlankPts = (hw: number, hd: number, ch: number): Pt2[] => [
        [-hw + ch - 0.02, -hd - 0.04],
        [hw - ch + 0.02, -hd - 0.04],
        [hw - ch + 0.02, -hd + 0.02],
        [-hw + ch - 0.02, -hd + 0.02],
      ];
      const frontPlankGeo = createLoftedSolidGeometry(
        makeFrontPlankPts(botHW, botHD, botChamfer),
        makeFrontPlankPts(topHW, topHD, topChamfer),
        wheelY + 0.22,
        woodTopYAtZ
      );
      disposables.push(frontPlankGeo);
      const frontPlank = new THREE.Mesh(frontPlankGeo, bodyWoodMat);
      frontPlank.castShadow = true;
      frontPlank.receiveShadow = true;
      lecternRoot.add(frontPlank);

      // Matching V-tapered Solid Hardwood Left & Right Cheek Panels (exact lofted geometry, ZERO Euler error!)
      for (const side of [-1, 1] as const) {
        const makeCheekPts = (hw: number, hd: number, ch: number): Pt2[] => [
          [side * (hw - 0.02), -hd + ch - 0.01],
          [side * (hw + 0.045), -hd + ch - 0.01],
          [side * (hw + 0.045), hd - ch * 0.4],
          [side * (hw - 0.02), hd - ch * 0.4],
        ];
        const cheekGeo = createLoftedSolidGeometry(
          makeCheekPts(botHW, botHD, botChamfer),
          makeCheekPts(topHW, topHD, topChamfer),
          wheelY + 0.22,
          woodTopYAtZ
        );
        disposables.push(cheekGeo);
        const cheek = new THREE.Mesh(cheekGeo, bodyWoodMat);
        cheek.castShadow = true;
        cheek.receiveShadow = true;
        lecternRoot.add(cheek);
      }

      // Clean thin mitered overhanging hardwood top cap (exact match to cat-be132c6448ab.jpg)
      const capPts: Pt2[] = [
        [-topHW - 0.12, -topHD - 0.1],
        [topHW + 0.12, -topHD - 0.1],
        [topHW + 0.12, topHD + 0.1],
        [-topHW - 0.12, topHD + 0.1],
      ];
      const capGeo = createLoftedSolidGeometry(capPts, capPts, 0, () => 0.09);
      const cPos = capGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cPos.count; i++) {
        const ly = cPos.getY(i);
        const lz = cPos.getZ(i);
        cPos.setY(i, woodTopYAtZ(lz) + ly - 0.02);
      }
      cPos.needsUpdate = true;
      capGeo.computeVertexNormals();
      disposables.push(capGeo);
      const capMesh = new THREE.Mesh(capGeo, bodyWoodMat);
      capMesh.castShadow = true;
      capMesh.receiveShadow = true;
      lecternRoot.add(capMesh);

      // At 65% height along the tapered front plank, interpolate exact Z between botHD and topHD
      const empMidHD = botHD + (topHD - botHD) * 0.65;
      brandZ = -empMidHD - 0.055;
      brandY = wheelY + bodyH * 0.65;
      brandMaxW = (topHW - topChamfer) * 1.65;
    } else if (archetype === 'wood-collegiate') {
      // Real Collegiate Solid Oak Cabinet (cat-231e4ddcc6a5.jpg)
      const toeKick = new THREE.Mesh(
        new THREE.BoxGeometry(bodyW - 0.18, 0.2, bodyD - 0.18),
        bodyWoodMat
      );
      toeKick.position.set(0, wheelY + 0.1, 0);
      toeKick.castShadow = true;
      lecternRoot.add(toeKick);

      const baseTrim = new THREE.Mesh(
        new THREE.BoxGeometry(bodyW + 0.08, 0.08, bodyD + 0.08),
        bodyWoodMat
      );
      baseTrim.position.set(0, wheelY + 0.23, 0);
      baseTrim.castShadow = true;
      lecternRoot.add(baseTrim);

      // Main straight-sided vertical oak cabinet lofted flush up to the sloped top
      const wallStartY = wheelY + 0.25;
      const rectPts: Pt2[] = [
        [-bodyW / 2, frontZ],
        [bodyW / 2, frontZ],
        [bodyW / 2, backZ],
        [-bodyW / 2, backZ],
      ];
      const bodyGeo = createLoftedSolidGeometry(rectPts, rectPts, wallStartY, woodTopYAtZ);
      disposables.push(bodyGeo);
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyWoodMat);
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      lecternRoot.add(bodyMesh);

      // Double-Stepped Architectural Upper Cornice Bands (74% & 83% height)
      for (const cy of [wheelY + bodyH * 0.74, wheelY + bodyH * 0.83]) {
        const band = new THREE.Mesh(
          new THREE.BoxGeometry(bodyW + 0.14, 0.08, bodyD + 0.12),
          bodyWoodMat
        );
        band.position.set(0, cy, 0);
        band.castShadow = true;
        lecternRoot.add(band);
      }

      // Mitered Picture-Frame Molding seated tightly on Front AND Both Side Panels
      const fTop = wheelY + bodyH * 0.67;
      const fBot = wheelY + 0.56;
      const fMid = (fTop + fBot) / 2;
      const fH = fTop - fBot;
      const mT = 0.065;
      const mZ = frontZ - 0.025;

      const fTopRail = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.78, mT, 0.05), bodyWoodMat);
      fTopRail.position.set(0, fTop, mZ);
      lecternRoot.add(fTopRail);
      const fBotRail = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.78, mT, 0.05), bodyWoodMat);
      fBotRail.position.set(0, fBot, mZ);
      lecternRoot.add(fBotRail);
      for (const side of [-1, 1]) {
        const fStile = new THREE.Mesh(new THREE.BoxGeometry(mT, fH + mT, 0.05), bodyWoodMat);
        fStile.position.set(side * (bodyW * 0.39 - mT / 2), fMid, mZ);
        lecternRoot.add(fStile);

        const sX = side * (bodyW / 2 + 0.025);
        const sTop = new THREE.Mesh(new THREE.BoxGeometry(0.05, mT, bodyD * 0.66), bodyWoodMat);
        sTop.position.set(sX, fTop, 0);
        lecternRoot.add(sTop);
        const sBot = new THREE.Mesh(new THREE.BoxGeometry(0.05, mT, bodyD * 0.66), bodyWoodMat);
        sBot.position.set(sX, fBot, 0);
        lecternRoot.add(sBot);
        for (const sz of [-1, 1]) {
          const sStile = new THREE.Mesh(new THREE.BoxGeometry(0.05, fH + mT, mT), bodyWoodMat);
          sStile.position.set(sX, fMid, sz * (bodyD * 0.33 - mT / 2));
          lecternRoot.add(sStile);
        }
      }

      // Overhanging Sloped Oak Top Crown Cap
      const capPts: Pt2[] = [
        [-bodyW / 2 - 0.1, frontZ - 0.08],
        [bodyW / 2 + 0.1, frontZ - 0.08],
        [bodyW / 2 + 0.1, backZ + 0.08],
        [-bodyW / 2 - 0.1, backZ + 0.08],
      ];
      const capGeo = createLoftedSolidGeometry(capPts, capPts, 0, () => 0.09);
      const cPos = capGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cPos.count; i++) {
        cPos.setY(i, woodTopYAtZ(cPos.getZ(i)) + cPos.getY(i) - 0.01);
      }
      cPos.needsUpdate = true;
      capGeo.computeVertexNormals();
      disposables.push(capGeo);
      const cap = new THREE.Mesh(capGeo, bodyWoodMat);
      cap.castShadow = true;
      cap.receiveShadow = true;
      lecternRoot.add(cap);

      brandZ = frontZ - 0.035;
      brandY = fMid;
    } else {
      // Real Concierge (cat-098bcea08309.jpg) & Speaker's Lectern (cat-42670df438d6.jpg)
      const isSpeaker = archetype === 'wood-speaker';
      const botW = isSpeaker ? bodyW * 0.84 : bodyW;
      const botD = isSpeaker ? bodyD * 0.86 : bodyD;

      const toeKick = new THREE.Mesh(
        new THREE.BoxGeometry(botW * 0.86, 0.24, botD * 0.84),
        bodyWoodMat
      );
      toeKick.position.set(0, wheelY + 0.12, 0);
      toeKick.castShadow = true;
      lecternRoot.add(toeKick);

      const wallStartY = wheelY + 0.22;
      const botPts: Pt2[] = [
        [-botW / 2, -botD * 0.46],
        [botW / 2, -botD * 0.46],
        [botW / 2, botD * 0.46],
        [-botW / 2, botD * 0.46],
      ];
      const topPts: Pt2[] = [
        [-bodyW / 2, frontZ],
        [bodyW / 2, frontZ],
        [bodyW / 2, backZ],
        [-bodyW / 2, backZ],
      ];
      const cabGeo = createLoftedSolidGeometry(botPts, topPts, wallStartY, woodTopYAtZ);
      disposables.push(cabGeo);
      const cab = new THREE.Mesh(cabGeo, bodyWoodMat);
      cab.castShadow = true;
      cab.receiveShadow = true;
      lecternRoot.add(cab);

      // Flush mitered reading deck cap (plus subtle raised front rim on Speaker's Lectern)
      const capGeo = createLoftedSolidGeometry(topPts, topPts, 0, () => 0.075);
      const cPos = capGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cPos.count; i++) {
        cPos.setY(i, woodTopYAtZ(cPos.getZ(i)) + cPos.getY(i) - 0.01);
      }
      cPos.needsUpdate = true;
      capGeo.computeVertexNormals();
      disposables.push(capGeo);
      const cap = new THREE.Mesh(capGeo, bodyWoodMat);
      cap.castShadow = true;
      cap.receiveShadow = true;
      lecternRoot.add(cap);

      if (isSpeaker) {
        const rim = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.02, 0.13, 0.08), bodyWoodMat);
        rim.position.set(0, frontTopY + 0.05, frontZ + 0.04);
        rim.castShadow = true;
        lecternRoot.add(rim);
      }

      brandZ = frontZ - (isSpeaker ? 0.02 : 0.025);
      brandY = wheelY + bodyH * 0.68;
    }
  }

  // --- H. ALUMINUM ARCHITECTURAL FAMILIES: VH1, H2, VH3, H2W, H2W MEDIA, H2W DIGITAL, WATER TABLE ---
  else {
    const isH2WFamily =
      archetype === 'h2w' || archetype === 'h2w-media' || archetype === 'digital-h2w';
    const hasSideCenterSeam =
      archetype === 'h2' || archetype === 'vh3' || isH2WFamily;

    const baseThickness = isVh1 ? 0.1 : 0.085;
    const colStartY = wheelY + (isVh1 ? 0.1 : 0.08);
    const colFrontZ = isVh1 ? -0.48 : -(
      archetype === 'vh3' || isH2WFamily
        ? bodyD * 0.88
        : archetype === 'h2'
          ? bodyD * 0.84
          : bodyD * 0.76
    ) / 2;
    const colBackZ = isVh1 ? 0.42 : -colFrontZ;
    const colD = colBackZ - colFrontZ; // Exact 0.90 (9") for VH1!

    // VH1 exact tapered extrusion widths:
    // Inner panel width = 15" (1.50) at base top (colStartY) -> 21" (2.10) at +40" (+4.00) -> 21.57" at underside of top.
    const vh1ColW = 0.19; // ~1.9" visible side extrusion thickness per side
    const vh1PanelTopAtFront = topUndersideYAtZ(colFrontZ);
    const vh1InnerWAtY = (y: number) => 1.5 + ((2.1 - 1.5) / 4.0) * (y - colStartY);
    const vh1BotInnerW = 1.5; // Exact 15"
    const vh1TopInnerW = vh1InnerWAtY(vh1PanelTopAtFront); // ~2.157 (hits exact 21.0" at 40" below crescent valance!)

    const topBodyW = isVh1 ? vh1TopInnerW + vh1ColW * 2 : bodyW;
    const botBodyW = isVh1
      ? vh1BotInnerW + vh1ColW * 2 // 18.8" outer width seated cleanly inside 24" base
      : archetype === 'vh3'
        ? bodyW * 0.78
        : bodyW;
    const colW = isVh1 ? vh1ColW : isH2WFamily ? 0.34 : 0.32;

    // Base Plate:
    // VH1 = Exact 24" W (2.40) x 16" D (1.60 = 1.48 shape + 0.12 front arch peak) with concave presenter rear cutout!
    const baseShape = isH2WFamily
      ? createRoundedRectShape(bodyW + 0.42, bodyD + 0.28, 0.14)
      : isVh1
        ? createArchedFrontBaseShape(2.4, 1.48, 0.24, 0.34)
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
    // Shift VH1 base +0.06 in Z so total 1.60 depth spans exact [-0.80, +0.80]
    baseMesh.position.set(0, wheelY + baseThickness, isVh1 ? 0.06 : 0);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    // Precision Lofted Side Extrusions (5-flute 9"-deep CAD profile on VH1; smooth D-curved on H2/VH3/H2W)
    for (const side of [-1, 1] as const) {
      const botOuterX = side * (botBodyW / 2);
      const botInnerX = side * (botBodyW / 2 - colW);
      const topOuterX = side * (topBodyW / 2);
      const topInnerX = side * (topBodyW / 2 - colW);

      if (isVh1) {
        const botFluted = makeVh1FlutedExtrusionContour(botInnerX, botOuterX, colFrontZ, colBackZ, side);
        const topFluted = makeVh1FlutedExtrusionContour(topInnerX, topOuterX, colFrontZ, colBackZ, side);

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

        // Crisp recessed vertical flute shadow lines matching the VH1 CAD side & isometric views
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

        // Authentic crisp vertical mid-side seam groove (matches H2, VH3, H2W real studio photos!)
        if (hasSideCenterSeam) {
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
    const botInnerW = isVh1 ? vh1BotInnerW : botBodyW - colW * 1.75;
    const topInnerW = isVh1 ? vh1TopInnerW : topBodyW - colW * 1.75;
    const panelFrontZ = colFrontZ + (isVh1 ? 0.042 : 0.05);
    const panelTopY = topUndersideYAtZ(panelFrontZ);

    // Bottom horizontal aluminum frame rail
    const botRailH = isH2WFamily ? 0.18 : isVh1 ? 0.08 : 0.15;
    const botRail = new THREE.Mesh(
      new THREE.BoxGeometry(botInnerW + (isVh1 ? 0.04 : 0.12), botRailH, isVh1 ? 0.07 : 0.09),
      frameMat
    );
    botRail.position.set(0, colStartY + botRailH / 2, panelFrontZ + 0.025);
    botRail.castShadow = true;
    lecternRoot.add(botRail);

    // Top horizontal aluminum frame rail
    const topRailH = isH2WFamily ? 0.22 : isVh1 ? 0.09 : 0.14;
    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(topInnerW + (isVh1 ? 0.04 : 0.12), topRailH, isVh1 ? 0.07 : 0.09),
      frameMat
    );
    topRail.position.set(0, panelTopY - topRailH / 2, panelFrontZ + 0.025);
    topRail.castShadow = true;
    lecternRoot.add(topRail);

    // Flat (or ultra-subtly contoured) front panel tucked seamlessly into side extrusions & rails
    const frontPanelGeo = createCurvedTaperedPanelGeometry(
      botInnerW + (isVh1 ? 0.04 : 0.14),
      topInnerW + (isVh1 ? 0.04 : 0.14),
      panelFrontZ,
      isVh1 ? 0.008 : 0.015,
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

    brandZ = panelFrontZ - 0.022;
    if (isVh1) {
      // Exposed front panel runs 40" from colStartY (0.18) up to valance bottom (4.18)
      brandY = colStartY + 4.0 * 0.62;
      brandMaxW = 1.56; // Safely inside tapered 15"->21" inner panel width
      brandMaxH = 1.24;
      fullPanelW = vh1BotInnerW - 0.02;
      fullPanelH = 3.92;
    } else {
      fullPanelW = (botInnerW + topInnerW) * 0.46;
      fullPanelH = (panelTopY - colStartY - botRailH - topRailH) * 0.94;
    }

    // Interior Presenter Water Shelf
    if (!isWaterTable) {
      if (isVh1) {
        // Exact CAD Water Shelf: 20" W x 9" D (2.00 x 0.90) flush inside tapered 9"-deep side extrusions!
        // Placed at y = colStartY + 3.30 (~34.8" from floor, ~9.7" clear below 44.5" rear reading lip)
        // where the exact inner extrusion spacing is 20.0" (2.00 units)!
        const waterShelfY = colStartY + 3.3;
        const shelfW = vh1InnerWAtY(waterShelfY) + 0.02; // 2.015 (seats cleanly into side channels)
        const shelfFrontZ = panelFrontZ + 0.042;
        const shelfBackZ = colBackZ;
        const shelfD = shelfBackZ - shelfFrontZ; // Flush from back of front panel to rear of 9" extrusion!
        const shelfGeo = new THREE.BoxGeometry(shelfW, 0.065, shelfD);
        disposables.push(shelfGeo);
        const shelf = new THREE.Mesh(shelfGeo, topBaseMat);
        shelf.position.set(0, waterShelfY, (shelfFrontZ + shelfBackZ) / 2);
        shelf.castShadow = true;
        shelf.receiveShadow = true;
        lecternRoot.add(shelf);
      } else {
        const sw = botInnerW + 0.06;
        const sd = colD * 0.72;
        const shelfMat = isH2WFamily ? mats.matteBlack : mats.clearAcrylic;

        const shelf = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.055, sd), shelfMat);
        shelf.position.set(0, wheelY + bodyH * 0.58, 0.06);
        shelf.receiveShadow = true;
        lecternRoot.add(shelf);

        if (isWide) {
          const rackShelf = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.055, sd), mats.matteBlack);
          rackShelf.position.set(0, wheelY + bodyH * 0.28, 0.06);
          lecternRoot.add(rackShelf);
        }
      }
    }

    // H2W Digital Display (cat-0bf981d680c3.jpg): Recessed 43" 4K portrait display cleanly framed inside H2W top & bottom aluminum rails
    if (hasDigitalScreen) {
      const pMidY = (colStartY + botRailH + panelTopY - topRailH) / 2;
      const pSpanH = panelTopY - topRailH - (colStartY + botRailH);
      const screenW = topInnerW * 0.92;
      const screenH = pSpanH * 0.94;
      const bezelZ = panelFrontZ - 0.02;

      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(screenW + 0.14, screenH + 0.14, 0.075),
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
    ? wheelY + bodyH - 0.22
    : archetype === 'acrylic-z'
      ? bodyH - 0.14
      : topCenterY;
  topGroup.position.set(0, topBaseY, isWoodArchetype ? 0 : topCenterZ);
  topGroup.rotation.x = isWoodArchetype
    ? Math.atan2(0.44, bodyD * 0.92)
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

    const topThickness = input.materialCategory === 'acrylic' ? 0.085 : isVh1 ? vh1TopThickness : 0.1;
    const tShape =
      input.materialCategory === 'acrylic'
        ? createRoundedRectShape(topW, topD, 0.08)
        : isVh1
          ? // Exact 28" W x 19" sloped depth (1.78 shape + 0.12 front arch peak = 1.90)
            createReadingTopShape(2.8, 2.54, 1.78, 0.24)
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
    // For VH1, +0.06 local Z centers the 1.90 sloped span [-0.95, +0.95] so front apex = 47.0" & rear = 44.5"!
    const topMesh = new THREE.Mesh(tGeo, topBaseMat);
    topMesh.position.set(0, topThickness, isVh1 ? 0.06 : 0);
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
      } else if (isVh1) {
        const stopGeo = new THREE.BoxGeometry(2.26, 0.046, 0.048);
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
    // (Mounted upright in lecternRoot so it NEVER leans awkwardly backward!)
    const hasCrescentValance =
      archetype === 'vh1' ||
      archetype === 'h2' ||
      archetype === 'vh3' ||
      archetype === 'motorized-adjustable' ||
      archetype === 'ada-accessible';

    if (hasCrescentValance) {
      const valW = isVh1
        ? 2.24
        : archetype === 'motorized-adjustable'
          ? bodyW * 0.78
          : archetype === 'ada-accessible'
            ? bodyW * 0.8
            : bodyW * 0.88;
      const valFrontZ = isVh1
        ? -0.49
        : archetype === 'motorized-adjustable'
          ? -bodyD * 0.44
          : archetype === 'ada-accessible'
            ? -bodyD * 0.42
            : -bodyD * 0.45;
      const valTopY = isVh1
        ? topUndersideYAtZ(valFrontZ - 0.18) + 0.02
        : topUndersideYAtZ(valFrontZ) + 0.02;
      // On VH1, valance bottom apex lands at wheelY + 0.10 + 4.00 = 4.18 (exact 40" exposed front panel!)
      const vh1CenterDrop = Math.max(0.28, valTopY - (wheelY + 0.1 + 4.0));

      const valance = createVerticalCrescentValance(
        valW,
        valFrontZ,
        valTopY,
        isVh1 ? 0.14 : 0.15,
        isVh1 ? vh1CenterDrop : 0.38,
        isVh1 ? 0.18 : 0.16,
        isVh1 ? 0.075 : 0.085,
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
  const accBaseY = archetype === 'acrylic-z' ? 0.06 : 0.1;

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
      // Mount flush onto the tapered right 9"-deep fluted VH1 side extrusion
      shelf.position.set(1.19, wheelY + 3.38, -0.03);
    } else {
      shelf.position.set(Math.max(0.65, bodyW / 2) + 0.06, wheelY + bodyH * 0.72, 0.15);
    }
    lecternRoot.add(shelf);
  }

  if (acc.cupHolder && !isWaterTable) {
    const cup = createCupHolder();
    if (isVh1) {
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
    archetype !== 'octopod'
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

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.04), mats.chrome);
      handle.position.set(0.62, wheelY + 2.2, 0.435);
      lecternRoot.add(handle);
    } else {
      const doorW = bodyW * 0.72;
      const doorH = bodyH * 0.82;
      const door = new THREE.Mesh(
        new THREE.BoxGeometry(doorW, doorH, 0.05),
        input.materialCategory === 'wood' ? woodExtMat : mats.matteBlack
      );
      door.position.set(0, wheelY + bodyH * 0.46, bodyD * 0.36);
      door.castShadow = true;
      door.receiveShadow = true;
      lecternRoot.add(door);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.04), mats.chrome);
      handle.position.set(doorW * 0.36, wheelY + bodyH * 0.5, bodyD * 0.39);
      lecternRoot.add(handle);
    }
  }

  // =========================================================================
  // 5. 3D SIGNAGE / BRANDING SYSTEM (In-Place Zero-Flicker Resize & Vertical Shift)
  // =========================================================================
  let liveLogoScale = THREE.MathUtils.clamp(input.logoScale ?? 1, 0.55, 1.45);
  let liveLogoOffsetY = THREE.MathUtils.clamp(input.logoOffsetY ?? 0, -1, 1);
  const maxVerticalTravel = Math.min(0.68, fullPanelH * 0.24);

  const brandingGroup = new THREE.Group();
  brandingGroup.position.set(0, brandY, brandZ);
  brandingGroup.rotation.y = Math.PI; // Faces -Z (Audience Front)
  lecternRoot.add(brandingGroup);

  const style = input.brandingStyle;
  if (!hasDigitalScreen && style !== 'none') {
    const plaqueW = Math.min(2.0, brandMaxW + 0.22);
    const plaqueH = Math.min(1.18, brandMaxH);
    const hasBuiltInCsPlaque = archetype === 'cs1' || archetype === 'cs2';
    const isMovablePlaque =
      !hasBuiltInCsPlaque && (style === 'vinyl-magnetic' || style === 'vinyl-acrylic');

    const plaqueMoveGroup = new THREE.Group();
    plaqueMoveGroup.position.y = isMovablePlaque ? liveLogoOffsetY * maxVerticalTravel * 0.82 : 0;
    brandingGroup.add(plaqueMoveGroup);

    if (style === 'vinyl-magnetic' && !hasBuiltInCsPlaque) {
      const magMat = new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        roughness: 0.45,
        metalness: 0.05,
      });
      disposables.push(magMat);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(plaqueW, plaqueH, 0.025), magMat);
      plate.position.set(0, 0, 0.018);
      plate.castShadow = true;
      plate.receiveShadow = true;
      plaqueMoveGroup.add(plate);
    } else if (style === 'vinyl-acrylic' && !hasBuiltInCsPlaque) {
      const plaqueGeo = new THREE.BoxGeometry(plaqueW, plaqueH, 0.036);
      disposables.push(plaqueGeo);
      const plaque = new THREE.Mesh(plaqueGeo, mats.clearAcrylic);
      plaque.position.set(0, 0, 0.055);
      plaque.renderOrder = 3;
      plaqueMoveGroup.add(plaque);

      const plaqueEdges = createAcrylicEdgeLines(plaqueGeo, '#ffffff');
      plaqueEdges.position.copy(plaque.position);
      plaqueMoveGroup.add(plaqueEdges);

      const standoffGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.09, 18);
      disposables.push(standoffGeo);
      const sx = plaqueW * 0.43;
      const sy = plaqueH * 0.4;
      for (const ox of [-sx, sx]) {
        for (const oy of [-sy, sy]) {
          const pin = new THREE.Mesh(standoffGeo, mats.chrome);
          pin.rotation.x = Math.PI / 2;
          pin.position.set(ox, oy, 0.045);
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
        // Tapered trapezoidal vinyl panel wrap custom-cut to the 15"->21" VH1 front panel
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
        wrapMesh.position.set(0, wheelY + 0.1 + 2.02 - brandY, 0.014);
        brandingGroup.add(wrapMesh);
      } else {
        const wrapMesh = new THREE.Mesh(new THREE.PlaneGeometry(fullPanelW, fullPanelH), wrapMat);
        wrapMesh.position.set(0, wheelY + bodyH * 0.5 - brandY, 0.015);
        brandingGroup.add(wrapMesh);
      }
    }

    let logoMeshGroup: THREE.Group | null = null;
    let baseLw = 0;
    let baseLh = 0;

    const boundW = isMovablePlaque ? plaqueW * 0.9 : fullPanelW * 0.88;
    const boundH = isMovablePlaque ? plaqueH * 0.88 : fullPanelH * 0.65;

    const applyPhysicalLogoTransform = (nextScale: number, nextOffsetY: number) => {
      liveLogoScale = THREE.MathUtils.clamp(nextScale, 0.55, 1.45);
      liveLogoOffsetY = THREE.MathUtils.clamp(nextOffsetY, -1, 1);

      const shiftY = liveLogoOffsetY * maxVerticalTravel;
      const plaqueShiftY = isMovablePlaque ? shiftY * 0.82 : 0;
      plaqueMoveGroup.position.y = plaqueShiftY;

      if (!logoMeshGroup || baseLw <= 0 || baseLh <= 0) return;

      const maxScaleW = boundW / baseLw;
      const maxScaleH = boundH / baseLh;
      const effScale = Math.min(liveLogoScale, maxScaleW, maxScaleH);
      logoMeshGroup.scale.set(effScale, effScale, 1);

      const scaledH = baseLh * effScale;
      const logoY = hasBuiltInCsPlaque
        ? liveLogoOffsetY * Math.max(0.06, (plaqueH - scaledH) * 0.42)
        : isMovablePlaque
          ? plaqueShiftY
          : shiftY;
      logoMeshGroup.position.y = logoY;
    };

    logoTransformUpdaters.push(applyPhysicalLogoTransform);

    if (input.logoDataUrl) {
      const zOffset = hasBuiltInCsPlaque
        ? 0.022
        : style === 'vinyl-acrylic'
          ? 0.082
          : style === 'dimensional'
            ? 0.026
            : style === 'vinyl-magnetic'
              ? 0.036
              : style === 'vinyl-panel'
                ? 0.022
                : style === 'vinyl-direct'
                  ? 0.014
                  : 0.014;

      const cancelLogo = buildLogoCanvasTexture(
        input.logoDataUrl,
        {
          removeWhiteBg:
            style === 'dimensional' ||
            style === 'vinyl-direct' ||
            style === 'laser-engraved' ||
            style === 'vinyl-acrylic' ||
            hasBuiltInCsPlaque,
          laserMode: style === 'laser-engraved',
          maxAnisotropy: input.maxAnisotropy,
        },
        ({ texture, aspect }) => {
          disposables.push(texture);

          const baseMaxW =
            style === 'vinyl-panel' && !hasBuiltInCsPlaque ? fullPanelW * 0.78 : plaqueW * 0.76;
          const baseMaxH =
            style === 'vinyl-panel' && !hasBuiltInCsPlaque ? fullPanelH * 0.34 : plaqueH * 0.72;
          baseLw = baseMaxW;
          baseLh = baseLw / aspect;
          if (baseLh > baseMaxH) {
            baseLh = baseMaxH;
            baseLw = baseLh * aspect;
          }

          const planeGeo = new THREE.PlaneGeometry(baseLw, baseLh);
          disposables.push(planeGeo);

          logoMeshGroup = new THREE.Group();
          brandingGroup.add(logoMeshGroup);

          if (style === 'dimensional') {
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

          // Apply latest scale & vertical offset immediately on load
          applyPhysicalLogoTransform(liveLogoScale, liveLogoOffsetY);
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
