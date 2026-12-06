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
  | 'komotex-black'
  | 'komotex-grey'
  | 'wood';

export type ExtrusionId = 'black' | 'silver' | 'thermo-walnut' | 'thermo-mahogany';

export type BrandingStyleId =
  | 'dimensional'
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
  gooseneckCount: number; // 0, 1, or 2
  xlrMountCount: number; // 0, 1, or 2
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

function createCurvedPanelShape(width: number, curveDepth: number, thickness: number): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.quadraticCurveTo(0, curveDepth, width / 2, 0);
  shape.lineTo(width / 2, thickness);
  shape.quadraticCurveTo(0, curveDepth + thickness, -width / 2, thickness);
  shape.lineTo(-width / 2, 0);
  return shape;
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
  backCutout = 0.08
): THREE.Shape {
  const hw = width / 2;
  const hd = depth / 2;
  const r = 0.12;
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

function createTrapezoidTopShape(
  audienceW: number,
  presenterW: number,
  depth: number,
  frontCurve: number
): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-presenterW / 2, depth / 2);
  shape.lineTo(presenterW / 2, depth / 2);
  shape.lineTo(audienceW / 2, -depth / 2);
  shape.quadraticCurveTo(0, -depth / 2 - frontCurve, -audienceW / 2, -depth / 2);
  shape.lineTo(-presenterW / 2, depth / 2);
  return shape;
}

/**
 * Creates a smooth curved-outward Podium Pros aluminum extrusion profile (D-arc outer flank),
 * matching real VH1, H2, VH3, H2W studio photographs (not blocky square boxes).
 */
function createCurvedSideExtrusion(
  w: number,
  h: number,
  d: number,
  side: -1 | 1,
  extMat: THREE.Material,
  seamMat: THREE.Material,
  hasCenterSeam: boolean,
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const grp = new THREE.Group();
  const s = new THREE.Shape();
  // Cross-section in X-Y (will rotate X by PI/2 so Y -> +Z depth, extrude down by h)
  // Inner face sits flush against the front/rear panel; outer flank curves smoothly outward.
  if (side === 1) {
    s.moveTo(-w * 0.45, -d / 2);
    s.lineTo(w * 0.18, -d / 2);
    s.quadraticCurveTo(w * 0.65, 0, w * 0.18, d / 2);
    s.lineTo(-w * 0.45, d / 2);
    s.closePath();
  } else {
    s.moveTo(w * 0.45, -d / 2);
    s.lineTo(-w * 0.18, -d / 2);
    s.quadraticCurveTo(-w * 0.65, 0, -w * 0.18, d / 2);
    s.lineTo(w * 0.45, d / 2);
    s.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: h,
    bevelEnabled: false,
    curveSegments: 24,
  });
  geo.translate(0, 0, -h / 2);
  disposables.push(geo);

  const mesh = new THREE.Mesh(geo, extMat);
  mesh.rotation.x = Math.PI / 2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  grp.add(mesh);

  // Authentic vertical mid-column architectural seam line visible on H2, VH3, H2W
  if (hasCenterSeam) {
    const seamGeo = new THREE.BoxGeometry(0.016, h * 0.996, 0.022);
    disposables.push(seamGeo);
    const seam = new THREE.Mesh(seamGeo, seamMat);
    seam.position.set(side * (w * 0.42), 0, 0);
    grp.add(seam);
  }

  return grp;
}

/**
 * Creates a tapered trapezoidal vertical panel (narrower at bottom, wider at top)
 * matching VH1 & VH3's real V-tapered aluminum front silhouette.
 */
function createTaperedFrontPanel(
  topW: number,
  botW: number,
  h: number,
  thickness: number,
  mat: THREE.Material,
  disposables: Array<{ dispose: () => void }>
): THREE.Mesh {
  const s = new THREE.Shape();
  s.moveTo(-botW / 2, -h / 2);
  s.lineTo(botW / 2, -h / 2);
  s.lineTo(topW / 2, h / 2);
  s.lineTo(-topW / 2, h / 2);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -thickness / 2);
  disposables.push(geo);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createAcrylicEdgeLines(geometry: THREE.BufferGeometry, color = '#cde5ff'): THREE.LineSegments {
  const edges = new THREE.EdgesGeometry(geometry, 26);
  const lineMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.52 });
  return new THREE.LineSegments(edges, lineMat);
}

/**
 * Adds 4 machined chrome corner feet used on all Podium Pros Acrylic lecterns.
 */
function addAcrylicCornerFeet(
  parent: THREE.Group,
  baseW: number,
  baseD: number,
  chromeMat: THREE.Material,
  rubberMat: THREE.Material,
  disposables: Array<{ dispose: () => void }>
): void {
  const capGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.035, 16);
  const padGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16);
  disposables.push(capGeo, padGeo);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const fx = sx * (baseW * 0.41);
      const fz = sz * (baseD * 0.4);
      const pad = new THREE.Mesh(padGeo, rubberMat);
      pad.position.set(fx, 0.02, fz);
      parent.add(pad);
      const cap = new THREE.Mesh(capGeo, chromeMat);
      cap.position.set(fx, 0.175, fz);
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

  const archetype = resolveArchetype(input.sku, input.materialCategory);
  const isSilverExt = input.extrusionId === 'silver';
  const isMahoganyExt = input.extrusionId === 'thermo-mahogany';
  const isWoodExt =
    input.extrusionId === 'thermo-walnut' ||
    isMahoganyExt ||
    input.materialCategory === 'wood';

  const woodExtMat = mats.createWoodMaterial(
    input.materialCategory === 'wood'
      ? input.panelSwatchColor
      : isMahoganyExt
        ? '#4E1F1B'
        : '#5A3A24',
    input.materialCategory === 'wood'
      ? input.panelTextureUrl
      : isMahoganyExt
        ? '/images/collections/wood/finish-regency-mahogany.webp'
        : '/images/collections/wood/finish-gunstock-walnut.webp',
    input.onAsyncTextureReady
  );

  // Resolve primary frame/column & top/base materials
  const frameMat: THREE.Material =
    input.materialCategory === 'acrylic'
      ? mats.clearAcrylic
      : isSilverExt
        ? mats.brushedSilverExtrusion
        : isWoodExt
          ? woodExtMat
          : mats.matteBlackExtrusion;

  const seamMat: THREE.Material = isSilverExt ? mats.silverGrooveDark : mats.darkRubber;

  const topBaseMat: THREE.Material =
    input.materialCategory === 'acrylic'
      ? mats.clearAcrylic
      : input.materialCategory === 'wood'
        ? woodExtMat
        : isWoodExt
          ? woodExtMat
          : mats.matteBlack;

  // Resolve customizable front panel material
  let panelMat: THREE.Material = mats.brushedAluminumPanel;
  switch (input.panelKind) {
    case 'brushed':
      panelMat = mats.brushedAluminumPanel;
      break;
    case 'matte-black':
      panelMat = mats.matteBlackPanel;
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

  // Real-world proportions per archetype (1 unit ≈ 10 inches)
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

  const bodyW = isWaterTable
    ? 2.0
    : archetype === 'ada-accessible'
      ? 3.75
      : isWide
        ? 3.25
        : archetype === 'vh1' || archetype === 'acrylic-column' || archetype === 'acrylic-fs'
          ? 2.15
          : archetype === 'cs1' || archetype === 'octopod'
            ? 2.35
            : archetype === 'vh3' || archetype === 'wood-concierge'
              ? 2.55
              : 2.45;

  const bodyH = isWaterTable ? 3.2 : archetype === 'ada-accessible' ? 4.45 : 4.82;
  const bodyD = isWaterTable
    ? 1.45
    : archetype === 'ada-accessible'
      ? 1.85
      : archetype === 'cs1' || archetype === 'cs2' || archetype === 'digital-cs2'
        ? 1.35
        : isWide
          ? 1.65
          : 1.48;

  const topW = isWaterTable
    ? 2.25
    : archetype === 'ada-accessible'
      ? 4.3
      : archetype === 'octopod'
        ? 3.05
        : bodyW + 0.72;
  const topD = isWaterTable ? 1.6 : isWide ? 2.25 : 2.05;
  const topSlope = isWaterTable ? 0 : 0.21;

  // Front branding surface position (audience side is -Z)
  let brandZ = -0.68;
  let brandY = isWaterTable ? 1.75 : bodyH * 0.56;
  let brandMaxW = Math.min(2.15, bodyW * 0.68);
  let brandMaxH = isWaterTable ? 1.2 : 1.35;
  let fullPanelW = bodyW - 0.35;
  let fullPanelH = bodyH - 0.35;
  const hasDigitalScreen = archetype === 'digital-cs2' || archetype === 'digital-h2w';

  // Root sits flush on y = 0 (ground plane)
  const lecternRoot = new THREE.Group();
  group.add(lecternRoot);

  // =========================================================================
  // 1. WHEELS / CASTERS & LEVELING FEET
  // =========================================================================
  const hasFourCasters = input.accessories.lockingCasters || archetype === 'ada-accessible';
  const wheelY = hasFourCasters ? 0.16 : 0.08;

  if (input.materialCategory !== 'acrylic' && !isWaterTable) {
    if (hasFourCasters) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const casterBracket = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.07, 0.08),
            mats.chrome
          );
          casterBracket.position.set(sx * (bodyW * 0.43), 0.13, sz * (bodyD * 0.38));
          lecternRoot.add(casterBracket);

          const wheel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.095, 0.095, 0.065, 18),
            mats.darkRubber
          );
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(sx * (bodyW * 0.43), 0.095, sz * (bodyD * 0.38));
          wheel.castShadow = true;
          lecternRoot.add(wheel);
        }
      }
    } else {
      // Real Podium Pros tilt-back grey-rubber rear wheels (+Z) + front leveling feet (-Z)
      const wheelMat = new THREE.MeshStandardMaterial({ color: '#6b7280', roughness: 0.72, metalness: 0.1 });
      disposables.push(wheelMat);
      for (const sx of [-1, 1]) {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.085, 20),
          wheelMat
        );
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(sx * (bodyW * 0.44), 0.11, bodyD * 0.44);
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
          new THREE.CylinderGeometry(0.055, 0.055, 0.07, 14),
          mats.darkRubber
        );
        foot.position.set(sx * (bodyW * 0.44), 0.035, -bodyD * 0.4);
        lecternRoot.add(foot);
      }
      // Front center leveling glide (visible in VH1/H2/Octopod photos)
      const centerFoot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.07, 14),
        mats.darkRubber
      );
      centerFoot.position.set(0, 0.035, -bodyD * 0.54);
      lecternRoot.add(centerFoot);
    }
  }

  // =========================================================================
  // 2. ARCHETYPE-SPECIFIC BODY GEOMETRY (MATCHED TO REAL STUDIO PHOTOS)
  // =========================================================================

  // --- A. ACRYLIC Z-SHAPE (cat-e1a95fd78c85.jpg) ---
  if (archetype === 'acrylic-z') {
    const t = 0.095;
    const zBaseW = bodyW + 0.25;
    const zBaseD = 1.85;

    // Continuous single-sheet bent clear acrylic Z-profile (base -> slanted front -> reading top)
    const zShape = new THREE.Shape();
    zShape.moveTo(-0.88, 0.04);
    zShape.lineTo(0.88, 0.04);
    zShape.lineTo(0.88, 0.04 + t);
    zShape.lineTo(-0.56, 0.04 + t);
    // Diagonal slanted front sheet leaning gracefully back-to-front
    zShape.lineTo(0.68, bodyH - 0.14);
    // Top angled reading surface extending back toward presenter
    zShape.lineTo(-0.92, bodyH - 0.52);
    zShape.lineTo(-0.92, bodyH - 0.52 - t);
    zShape.lineTo(0.5, bodyH - 0.14 - t);
    zShape.lineTo(-0.88, 0.04 + t * 1.15);
    zShape.closePath();

    const zGeo = new THREE.ExtrudeGeometry(zShape, {
      depth: zBaseW,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.012,
      bevelThickness: 0.012,
    });
    zGeo.translate(0, 0, -zBaseW / 2);
    disposables.push(zGeo);

    const zMesh = new THREE.Mesh(zGeo, mats.clearAcrylic);
    zMesh.rotation.y = Math.PI / 2;
    zMesh.castShadow = true;
    zMesh.renderOrder = 2;
    lecternRoot.add(zMesh);

    const edgeLines = createAcrylicEdgeLines(zGeo);
    edgeLines.rotation.y = Math.PI / 2;
    lecternRoot.add(edgeLines);

    // Real Z-Shape triangular vertical center support spine underneath the slanted sheet
    const spineShape = new THREE.Shape();
    spineShape.moveTo(-0.52, 0.04 + t);
    spineShape.lineTo(0.45, 0.04 + t);
    spineShape.lineTo(0.35, bodyH - 0.42);
    spineShape.closePath();
    const spineGeo = new THREE.ExtrudeGeometry(spineShape, { depth: 0.08, bevelEnabled: false });
    spineGeo.translate(0, 0, -0.04);
    disposables.push(spineGeo);
    const spine = new THREE.Mesh(spineGeo, mats.clearAcrylic);
    spine.rotation.y = Math.PI / 2;
    spine.renderOrder = 2;
    lecternRoot.add(spine);
    const spineLines = createAcrylicEdgeLines(spineGeo);
    spineLines.rotation.y = Math.PI / 2;
    lecternRoot.add(spineLines);

    // Curved triangular side gusset fins under top reading overhang (exact photo detail)
    const gussetShape = new THREE.Shape();
    gussetShape.moveTo(-0.82, bodyH - 0.56);
    gussetShape.lineTo(0.38, bodyH - 0.25);
    gussetShape.quadraticCurveTo(0.05, bodyH - 1.25, -0.42, bodyH - 1.55);
    gussetShape.closePath();
    const gussetGeo = new THREE.ExtrudeGeometry(gussetShape, { depth: 0.07, bevelEnabled: false });
    gussetGeo.translate(0, 0, -0.035);
    disposables.push(gussetGeo);
    for (const side of [-1, 1]) {
      const g = new THREE.Mesh(gussetGeo, mats.clearAcrylic);
      g.rotation.y = Math.PI / 2;
      g.position.x = side * (zBaseW * 0.44);
      g.renderOrder = 2;
      lecternRoot.add(g);
      const gl = createAcrylicEdgeLines(gussetGeo);
      gl.rotation.y = Math.PI / 2;
      gl.position.copy(g.position);
      lecternRoot.add(gl);
    }

    addAcrylicCornerFeet(lecternRoot, zBaseW, zBaseD, mats.chrome, mats.darkRubber, disposables);

    // Optional tinted/frosted front panel insert when user switches away from clear/frosted
    if (input.panelKind !== 'frosted') {
      const accentGeo = new THREE.BoxGeometry(zBaseW * 0.72, 2.35, 0.035);
      disposables.push(accentGeo);
      const accent = new THREE.Mesh(accentGeo, panelMat);
      accent.position.set(0, bodyH * 0.54, -0.08);
      accent.rotation.x = -0.27;
      lecternRoot.add(accent);
    }

    brandZ = -0.24;
    brandY = bodyH * 0.56;
  }

  // --- B. ACRYLIC COLLECTION: COLUMN, COLUMN FS, COLUMN FLARE, EVENING GALA, WATER TABLE ---
  else if (
    archetype === 'acrylic-column' ||
    archetype === 'acrylic-fs' ||
    archetype === 'acrylic-flare' ||
    archetype === 'acrylic-gala' ||
    archetype === 'water-table-acrylic'
  ) {
    const baseW = bodyW + 0.45;
    const baseD = bodyD + 0.35;
    const baseShape = createRoundedRectShape(baseW, baseD, 0.12);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.01,
      bevelThickness: 0.01,
    });
    disposables.push(baseGeo);
    const base = new THREE.Mesh(baseGeo, mats.clearAcrylic);
    base.rotation.x = Math.PI / 2;
    base.position.set(0, 0.15, 0);
    base.renderOrder = 2;
    lecternRoot.add(base);
    const baseLines = createAcrylicEdgeLines(baseGeo);
    baseLines.rotation.copy(base.rotation);
    baseLines.position.copy(base.position);
    lecternRoot.add(baseLines);

    addAcrylicCornerFeet(lecternRoot, baseW, baseD, mats.chrome, mats.darkRubber, disposables);

    const colStartY = 0.15;
    const colH = bodyH - 0.12;
    const coreW = bodyW * 0.66;
    const coreD = bodyD * 0.54;

    if (archetype === 'acrylic-gala') {
      // Real Evening Gala (cat-aa97ddf0b9c7.jpg): Sculptural triangular V-wedge clear acrylic prism
      // Narrow vertical spine at the front (-Z) fanning out into wide angled side walls toward the rear (+Z)
      const frontEdgeZ = -bodyD * 0.46;
      const rearEdgeZ = bodyD * 0.42;
      const wedgeH = colH;
      const wedgeWallLen = Math.hypot(bodyW * 0.46, rearEdgeZ - frontEdgeZ);
      const wedgeAngle = Math.atan2(bodyW * 0.46, rearEdgeZ - frontEdgeZ);

      const wallGeo = new THREE.BoxGeometry(0.09, wedgeH, wedgeWallLen);
      disposables.push(wallGeo);
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(wallGeo, mats.clearAcrylic);
        wall.position.set(
          side * (bodyW * 0.24),
          colStartY + wedgeH / 2,
          (frontEdgeZ + rearEdgeZ) / 2
        );
        wall.rotation.y = side * wedgeAngle;
        wall.renderOrder = 2;
        lecternRoot.add(wall);
        const wl = createAcrylicEdgeLines(wallGeo);
        wl.position.copy(wall.position);
        wl.rotation.copy(wall.rotation);
        lecternRoot.add(wl);
      }

      // Narrow translucent front spine strip connecting the two V walls
      const spineGeo = new THREE.BoxGeometry(0.16, wedgeH, 0.08);
      disposables.push(spineGeo);
      const spine = new THREE.Mesh(spineGeo, mats.clearAcrylic);
      spine.position.set(0, colStartY + wedgeH / 2, frontEdgeZ);
      spine.renderOrder = 2;
      lecternRoot.add(spine);

      // Top black AV interface housing cap seen in real photo
      const avCap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.36), mats.matteBlack);
      avCap.position.set(0, bodyH + 0.18, -0.35);
      lecternRoot.add(avCap);

      brandZ = frontEdgeZ - 0.08;
    } else if (archetype === 'acrylic-flare') {
      // Real Column Flare (cat-dd6668645767.jpg): Center clear rectangular U-column + curved flared left & right wings
      const wallGeo = new THREE.BoxGeometry(0.085, colH, coreD);
      disposables.push(wallGeo);
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(wallGeo, mats.clearAcrylic);
        wall.position.set(side * (coreW / 2), colStartY + colH / 2, 0);
        wall.renderOrder = 2;
        lecternRoot.add(wall);
        const wl = createAcrylicEdgeLines(wallGeo);
        wl.position.copy(wall.position);
        lecternRoot.add(wl);

        // Iconic outward-sweeping curved flare wing attached to each flank
        const wingShape = new THREE.Shape();
        wingShape.moveTo(0, 0);
        wingShape.lineTo(0.06, 0);
        wingShape.quadraticCurveTo(0.18, colH * 0.48, 0.56, colH * 0.78);
        wingShape.lineTo(0.56, colH);
        wingShape.lineTo(0, colH);
        wingShape.closePath();

        const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
          depth: 0.085,
          bevelEnabled: false,
          curveSegments: 28,
        });
        wingGeo.translate(0, 0, -0.0425);
        disposables.push(wingGeo);

        const wing = new THREE.Mesh(wingGeo, mats.clearAcrylic);
        wing.position.set(side * (coreW / 2), colStartY, -coreD * 0.38);
        if (side === -1) wing.scale.x = -1;
        wing.renderOrder = 2;
        lecternRoot.add(wing);
        const wingLines = createAcrylicEdgeLines(wingGeo);
        wingLines.position.copy(wing.position);
        wingLines.scale.copy(wing.scale);
        lecternRoot.add(wingLines);
      }

      // Front clear/customizable acrylic face
      const frontGeo = new THREE.BoxGeometry(coreW + 0.08, colH, 0.085);
      disposables.push(frontGeo);
      const front = new THREE.Mesh(
        frontGeo,
        input.panelKind === 'frosted' ? mats.clearAcrylic : panelMat
      );
      front.position.set(0, colStartY + colH / 2, -coreD / 2);
      front.renderOrder = 2;
      lecternRoot.add(front);
      const fl = createAcrylicEdgeLines(frontGeo);
      fl.position.copy(front.position);
      lecternRoot.add(fl);

      // Top black AV bar cap seen in real photo
      const avCap = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.34), mats.matteBlack);
      avCap.position.set(0, bodyH + 0.18, -0.32);
      lecternRoot.add(avCap);

      brandZ = -coreD / 2 - 0.06;
    } else if (archetype === 'acrylic-fs') {
      // Real Column FS (cat-a14ba5a8de03.jpg): Straight front clear column + gracefully curved rear-sweeping side walls
      const fsSideShape = new THREE.Shape();
      fsSideShape.moveTo(-coreD * 0.5, 0);
      fsSideShape.lineTo(coreD * 0.35, 0);
      fsSideShape.quadraticCurveTo(coreD * 0.65, colH * 0.55, coreD * 1.15, colH * 0.86);
      fsSideShape.lineTo(coreD * 1.15, colH);
      fsSideShape.lineTo(-coreD * 0.5, colH);
      fsSideShape.closePath();

      const fsGeo = new THREE.ExtrudeGeometry(fsSideShape, {
        depth: 0.085,
        bevelEnabled: false,
        curveSegments: 28,
      });
      fsGeo.translate(0, 0, -0.0425);
      disposables.push(fsGeo);

      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(fsGeo, mats.clearAcrylic);
        wall.rotation.y = -Math.PI / 2;
        wall.position.set(side * (coreW / 2), colStartY, 0);
        wall.renderOrder = 2;
        lecternRoot.add(wall);
        const wl = createAcrylicEdgeLines(fsGeo);
        wl.rotation.copy(wall.rotation);
        wl.position.copy(wall.position);
        lecternRoot.add(wl);
      }

      const frontGeo = new THREE.BoxGeometry(coreW + 0.08, colH, 0.085);
      disposables.push(frontGeo);
      const front = new THREE.Mesh(
        frontGeo,
        input.panelKind === 'frosted' ? mats.clearAcrylic : panelMat
      );
      front.position.set(0, colStartY + colH / 2, -coreD * 0.5);
      front.renderOrder = 2;
      lecternRoot.add(front);
      const fl = createAcrylicEdgeLines(frontGeo);
      fl.position.copy(front.position);
      lecternRoot.add(fl);

      const avCap = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.14, 0.34), mats.matteBlack);
      avCap.position.set(0, bodyH + 0.18, -0.32);
      lecternRoot.add(avCap);

      brandZ = -coreD * 0.5 - 0.06;
    } else {
      // Real Column Acrylic (cat-6495232722a5.jpg) & Acrylic Water Table: Clean 3-sided U-channel clear acrylic column
      const sidePanelGeo = new THREE.BoxGeometry(0.085, colH, coreD);
      disposables.push(sidePanelGeo);
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(sidePanelGeo, mats.clearAcrylic);
        wall.position.set(side * (coreW / 2), colStartY + colH / 2, 0);
        wall.renderOrder = 2;
        lecternRoot.add(wall);
        const lines = createAcrylicEdgeLines(sidePanelGeo);
        lines.position.copy(wall.position);
        lecternRoot.add(lines);
      }

      const frontGeo = new THREE.BoxGeometry(coreW + 0.08, colH, 0.085);
      disposables.push(frontGeo);
      const front = new THREE.Mesh(
        frontGeo,
        input.panelKind === 'frosted' ? mats.clearAcrylic : panelMat
      );
      front.position.set(0, colStartY + colH / 2, -coreD / 2);
      front.renderOrder = 2;
      lecternRoot.add(front);
      const fLines = createAcrylicEdgeLines(frontGeo);
      fLines.position.copy(front.position);
      lecternRoot.add(fLines);

      if (!isWaterTable) {
        const shelfGeo = new THREE.BoxGeometry(coreW - 0.05, 0.06, coreD * 0.85);
        disposables.push(shelfGeo);
        const shelf = new THREE.Mesh(shelfGeo, mats.clearAcrylic);
        shelf.position.set(0, bodyH * 0.6, 0.04);
        shelf.renderOrder = 2;
        lecternRoot.add(shelf);
      }

      brandZ = -coreD / 2 - 0.06;
    }
  }

  // --- C. ALUMINUM MOTORIZED ACCESSIBLE (cat-8591299c92bf.jpg) ---
  else if (archetype === 'ada-accessible') {
    // Extra-wide architectural ADA curved-front cabinet on 4 casters with telescoping mid-shroud
    const baseShape = createArchedFrontBaseShape(bodyW + 0.3, bodyD + 0.2, 0.22, 0.36);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
    disposables.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, topBaseMat);
    baseMesh.position.set(0, wheelY + 0.11, 0);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    // Lower twin curved structural side columns rising from base into upper shroud
    const lowerColH = bodyH * 0.48;
    const colW = 0.42;
    const colD = bodyD * 0.72;
    for (const side of [-1, 1] as const) {
      const col = createCurvedSideExtrusion(
        colW,
        lowerColH,
        colD,
        side,
        frameMat,
        seamMat,
        true,
        disposables
      );
      col.position.set(side * (bodyW * 0.42), wheelY + 0.08 + lowerColH / 2, -0.08);
      lecternRoot.add(col);
    }

    // Lower recessed modesty back plate between the twin columns
    const lowPanelGeo = new THREE.BoxGeometry(bodyW * 0.74, lowerColH, 0.06);
    disposables.push(lowPanelGeo);
    const lowPanel = new THREE.Mesh(lowPanelGeo, frameMat);
    lowPanel.position.set(0, wheelY + 0.08 + lowerColH / 2, -0.18);
    lowPanel.castShadow = true;
    lowPanel.receiveShadow = true;
    lecternRoot.add(lowPanel);

    // Iconic wide wrap-around curved mid-height telescoping shroud (exact cat-8591299c92bf.jpg signature!)
    const shroudH = bodyH * 0.38;
    const shroudBotY = wheelY + bodyH * 0.42;
    const shroudW = bodyW + 0.18;
    const shroudShape = createCurvedPanelShape(shroudW, -0.26, 0.06);
    const shroudGeo = new THREE.ExtrudeGeometry(shroudShape, {
      depth: shroudH,
      bevelEnabled: false,
      curveSegments: 48,
    });
    disposables.push(shroudGeo);
    const shroud = new THREE.Mesh(shroudGeo, panelMat);
    shroud.rotation.x = Math.PI / 2;
    shroud.position.set(0, shroudBotY + shroudH, -bodyD * 0.34);
    shroud.castShadow = true;
    shroud.receiveShadow = true;
    lecternRoot.add(shroud);

    // Fluted curved left & right outer cheek wraps of the telescoping shroud
    for (const side of [-1, 1] as const) {
      const sideShroud = createCurvedSideExtrusion(
        0.48,
        shroudH,
        bodyD * 0.84,
        side,
        frameMat,
        seamMat,
        true,
        disposables
      );
      sideShroud.position.set(side * (shroudW * 0.45), shroudBotY + shroudH / 2, -0.02);
      lecternRoot.add(sideShroud);
    }

    // Crisp horizontal top & bottom brushed aluminum trim bands framing the wrap-around shroud
    const rimShape = createCurvedPanelShape(shroudW + 0.1, -0.29, bodyD * 0.9);
    const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.01,
      bevelThickness: 0.01,
      curveSegments: 42,
    });
    disposables.push(rimGeo);
    for (const ry of [shroudBotY + 0.05, shroudBotY + shroudH + 0.03]) {
      const rim = new THREE.Mesh(rimGeo, frameMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, ry, -bodyD * 0.36);
      rim.castShadow = true;
      lecternRoot.add(rim);
    }

    // Telescoping upper throat columns rising from shroud into the reading top
    const throatH = bodyH * 0.24;
    const throatShape = createCurvedPanelShape(bodyW * 0.84, -0.18, bodyD * 0.68);
    const throatGeo = new THREE.ExtrudeGeometry(throatShape, {
      depth: throatH,
      bevelEnabled: false,
      curveSegments: 36,
    });
    disposables.push(throatGeo);
    const throat = new THREE.Mesh(throatGeo, frameMat);
    throat.rotation.x = Math.PI / 2;
    throat.position.set(0, wheelY + bodyH + 0.04, -bodyD * 0.26);
    throat.castShadow = true;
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
    keypadGroup.position.set(bodyW * 0.4, bodyH - 0.38, 0.58);
    lecternRoot.add(keypadGroup);

    brandZ = -bodyD * 0.34 - 0.28;
    brandY = shroudBotY + shroudH * 0.5;
    brandMaxW = bodyW * 0.62;
    brandMaxH = shroudH * 0.72;
    fullPanelW = bodyW * 0.78;
    fullPanelH = shroudH * 0.88;
  }

  // --- D. ALUMINUM MOTORIZED ADJUSTABLE (cat-8b6cddba71ca.jpg) ---
  else if (archetype === 'motorized-adjustable') {
    // Arched-front black base plate with rear tilt wheels
    const baseShape = createArchedFrontBaseShape(bodyW + 0.35, bodyD + 0.2, 0.26, 0.08);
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

    // Lower curved-front rounded barrel body (~68% height) matching cat-8b6cddba71ca.jpg
    const lowerH = bodyH * 0.67;
    const lowerColW = 0.34;
    const lowerD = bodyD * 0.76;
    for (const side of [-1, 1] as const) {
      const col = createCurvedSideExtrusion(
        lowerColW,
        lowerH,
        lowerD,
        side,
        frameMat,
        seamMat,
        true,
        disposables
      );
      col.position.set(side * (bodyW * 0.44), wheelY + 0.08 + lowerH / 2, 0);
      lecternRoot.add(col);
    }

    const lowerPanelW = bodyW * 0.84;
    const lowerFrontShape = createCurvedPanelShape(lowerPanelW, -0.34, 0.055);
    const lowerFrontGeo = new THREE.ExtrudeGeometry(lowerFrontShape, {
      depth: lowerH,
      bevelEnabled: false,
      curveSegments: 48,
    });
    disposables.push(lowerFrontGeo);
    const lowerFront = new THREE.Mesh(lowerFrontGeo, panelMat);
    lowerFront.rotation.x = Math.PI / 2;
    lowerFront.position.set(0, wheelY + 0.08 + lowerH, -lowerD * 0.44);
    lowerFront.castShadow = true;
    lowerFront.receiveShadow = true;
    lecternRoot.add(lowerFront);

    // Signature Matte Black Curved Collar Flange Ring at top of lower barrel
    const collarShape = createArchedFrontBaseShape(bodyW + 0.24, lowerD + 0.26, 0.38, 0.06);
    const collarGeo = new THREE.ExtrudeGeometry(collarShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.012,
      bevelThickness: 0.012,
    });
    disposables.push(collarGeo);
    const collar = new THREE.Mesh(collarGeo, topBaseMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, wheelY + 0.08 + lowerH + 0.09, -0.04);
    collar.castShadow = true;
    collar.receiveShadow = true;
    lecternRoot.add(collar);

    // Upper narrower telescoping curved aluminum column rising smoothly out of the black collar
    const upperH = bodyH * 0.35;
    const upperW = bodyW * 0.72;
    const upperD = lowerD * 0.76;
    const upperBotY = wheelY + 0.08 + lowerH + 0.06;
    for (const side of [-1, 1] as const) {
      const uCol = createCurvedSideExtrusion(
        0.26,
        upperH,
        upperD,
        side,
        frameMat,
        seamMat,
        true,
        disposables
      );
      uCol.position.set(side * (upperW * 0.44), upperBotY + upperH / 2, 0.02);
      lecternRoot.add(uCol);
    }
    const upperFrontShape = createCurvedPanelShape(upperW * 0.84, -0.22, 0.05);
    const upperFrontGeo = new THREE.ExtrudeGeometry(upperFrontShape, {
      depth: upperH,
      bevelEnabled: false,
      curveSegments: 36,
    });
    disposables.push(upperFrontGeo);
    const upperFront = new THREE.Mesh(upperFrontGeo, frameMat);
    upperFront.rotation.x = Math.PI / 2;
    upperFront.position.set(0, upperBotY + upperH, -upperD * 0.42);
    upperFront.castShadow = true;
    lecternRoot.add(upperFront);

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
    keypadGroup.position.set(upperW * 0.34, bodyH - 0.38, upperD * 0.5);
    lecternRoot.add(keypadGroup);

    brandZ = -lowerD * 0.44 - 0.36;
    brandY = wheelY + lowerH * 0.56;
    brandMaxW = lowerPanelW * 0.72;
    fullPanelW = lowerPanelW * 0.9;
    fullPanelH = lowerH * 0.9;
  }

  // --- E. OCTOPOD LECTERN (cat-ecad77c063a4.jpg) ---
  else if (archetype === 'octopod') {
    // Exact real Octopod photo: Wide curved-front black base + SINGLE sleek split-oval/cylindrical central aluminum column!
    const baseShape = createArchedFrontBaseShape(2.65, 1.75, 0.32, 0.05);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
    disposables.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, topBaseMat);
    baseMesh.position.set(0, wheelY + 0.1, 0);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    // Iconic central oval-cylindrical column formed by two joined brushed aluminum half-shells
    const colH = bodyH + 0.04;
    const colGeo = new THREE.CylinderGeometry(0.56, 0.56, colH, 40);
    disposables.push(colGeo);
    const centerCol = new THREE.Mesh(colGeo, frameMat);
    centerCol.scale.set(1.0, 1.0, 0.78);
    centerCol.position.set(0, wheelY + 0.08 + colH / 2, 0);
    centerCol.castShadow = true;
    centerCol.receiveShadow = true;
    lecternRoot.add(centerCol);

    // Signature vertical center seam groove running top-to-bottom down the front & rear of the Octopod column
    const seamGeo = new THREE.BoxGeometry(0.022, colH * 0.996, 0.9);
    disposables.push(seamGeo);
    const centerSeam = new THREE.Mesh(seamGeo, seamMat);
    centerSeam.position.set(0, wheelY + 0.08 + colH / 2, 0);
    lecternRoot.add(centerSeam);

    brandZ = -0.455;
    brandY = wheelY + bodyH * 0.58;
    brandMaxW = 1.05;
    fullPanelW = 1.1;
    fullPanelH = bodyH * 0.85;
  }

  // --- F. CS1, CS2 & CS2 DIGITAL (cat-2bffa6b2ee66.jpg, cat-6c4d16e6f93c.jpg, cat-531c1510cf52.jpg) ---
  else if (archetype === 'cs1' || archetype === 'cs2' || archetype === 'digital-cs2') {
    const isCs1 = archetype === 'cs1';
    const baseShape = isCs1
      ? createArchedFrontBaseShape(bodyW + 0.5, bodyD + 0.35, 0.26, 0.05)
      : createRoundedRectShape(bodyW + 0.55, bodyD + 0.42, 0.14);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
    disposables.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, topBaseMat);
    baseMesh.position.set(0, wheelY + 0.1, 0);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    // Signature CS-Line TWIN CYLINDRICAL ALUMINUM COLUMNS with crisp vertical extrusion grooves
    const cylRadius = isCs1 ? 0.28 : 0.32;
    const colH = bodyH + 0.02;
    const colSpan = bodyW / 2 - cylRadius * 0.85;
    const cylGeo = new THREE.CylinderGeometry(cylRadius, cylRadius, colH, 32);
    const grooveGeo = new THREE.BoxGeometry(0.022, colH * 0.996, 0.024);
    disposables.push(cylGeo, grooveGeo);

    for (const side of [-1, 1]) {
      const cx = side * colSpan;
      const cyl = new THREE.Mesh(cylGeo, frameMat);
      cyl.position.set(cx, wheelY + 0.08 + colH / 2, 0);
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      lecternRoot.add(cyl);

      // Vertical architectural groove lines visible on front & side of CS cylindrical columns
      for (const ang of [0.35, Math.PI - 0.35]) {
        const g = new THREE.Mesh(grooveGeo, seamMat);
        g.position.set(
          cx + Math.cos(ang) * (cylRadius - 0.004) * side,
          wheelY + 0.08 + colH / 2,
          -Math.sin(ang) * (cylRadius - 0.004)
        );
        lecternRoot.add(g);
      }
    }

    // Recessed FLAT center panel framed cleanly between the two cylindrical columns + top/bottom horizontal rails
    const innerW = colSpan * 2 - cylRadius * 1.1;
    const panelH = colH - 0.24;
    const panelGeo = new THREE.BoxGeometry(innerW, panelH, 0.07);
    disposables.push(panelGeo);
    const centerPanel = new THREE.Mesh(panelGeo, panelMat);
    centerPanel.position.set(0, wheelY + 0.2 + panelH / 2, 0);
    centerPanel.castShadow = true;
    centerPanel.receiveShadow = true;
    lecternRoot.add(centerPanel);

    // Top & bottom aluminum tie rails framing the recessed center panel
    const railGeo = new THREE.BoxGeometry(innerW + 0.08, 0.14, 0.14);
    disposables.push(railGeo);
    for (const ry of [wheelY + 0.17, wheelY + colH - 0.02]) {
      const rail = new THREE.Mesh(railGeo, frameMat);
      rail.position.set(0, ry, 0);
      rail.castShadow = true;
      lecternRoot.add(rail);
    }

    // Open black presenter shelf protruding behind the cylindrical columns (+Z), visible in CS1/CS2 studio photos
    const rearShelfGeo = new THREE.BoxGeometry(innerW + 0.25, 0.08, 0.92);
    disposables.push(rearShelfGeo);
    const rearShelf = new THREE.Mesh(rearShelfGeo, mats.matteBlack);
    rearShelf.position.set(0, wheelY + bodyH * 0.56, 0.42);
    rearShelf.castShadow = true;
    rearShelf.receiveShadow = true;
    lecternRoot.add(rearShelf);

    // Iconic CS1 / CS2 Floating Clear Acrylic Front Sign Plaque on 4 Chrome Standoffs bolted into the columns!
    if (!hasDigitalScreen) {
      const plaqueW = colSpan * 2 + cylRadius * 1.1;
      const plaqueH = bodyH * 0.34;
      const plaqueY = wheelY + bodyH * 0.72;
      const plaqueZ = -cylRadius - 0.09;

      const csPlaqueGeo = new THREE.BoxGeometry(plaqueW, plaqueH, 0.04);
      disposables.push(csPlaqueGeo);
      const csPlaque = new THREE.Mesh(csPlaqueGeo, mats.clearAcrylic);
      csPlaque.position.set(0, plaqueY, plaqueZ);
      csPlaque.renderOrder = 3;
      lecternRoot.add(csPlaque);
      const csLines = createAcrylicEdgeLines(csPlaqueGeo, '#ffffff');
      csLines.position.copy(csPlaque.position);
      lecternRoot.add(csLines);

      const pinGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.14, 20);
      disposables.push(pinGeo);
      for (const sx of [-colSpan, colSpan]) {
        for (const sy of [plaqueY - plaqueH * 0.36, plaqueY + plaqueH * 0.36]) {
          const pin = new THREE.Mesh(pinGeo, mats.chrome);
          pin.rotation.x = Math.PI / 2;
          pin.position.set(sx, sy, plaqueZ + 0.04);
          pin.castShadow = true;
          lecternRoot.add(pin);
        }
      }

      brandZ = plaqueZ - 0.03;
      brandY = plaqueY;
      brandMaxW = plaqueW * 0.74;
      brandMaxH = plaqueH * 0.78;
    } else {
      // CS2 Digital Display (cat-531c1510cf52.jpg): Tall slim-bezel portrait monitor spanning across the front of both columns
      // Leaves bottom ~12% of the cylindrical columns & silver lower tie-bar exposed above the black base!
      const screenW = colSpan * 2 + cylRadius * 0.55;
      const screenH = bodyH * 0.84;
      const screenY = wheelY + bodyH * 0.56;
      const bezelZ = -cylRadius - 0.08;

      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(screenW + 0.12, screenH + 0.12, 0.12),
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
      screenPlane.position.set(0, screenY, bezelZ - 0.062);
      screenPlane.rotation.y = Math.PI;
      lecternRoot.add(screenPlane);

      const cancelDigital = buildDigitalScreenTexture(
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
        }
      );
      cancelCallbacks.push(cancelDigital);
      brandZ = bezelZ - 0.06;
    }

    fullPanelW = innerW * 0.94;
    fullPanelH = panelH * 0.94;
  }

  // --- G. WOOD CABINETRY COLLECTION (ALL 6 REAL WOOD MODELS) ---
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

    const makeSlopedSideWall = (
      thickness: number,
      bottomY: number,
      frontTopY: number,
      backTopY: number,
      frontZ: number,
      backZ: number,
      mat: THREE.Material,
      xPos: number
    ) => {
      const s = new THREE.Shape();
      s.moveTo(frontZ, bottomY);
      s.lineTo(backZ, bottomY);
      s.lineTo(backZ, backTopY);
      s.lineTo(frontZ, frontTopY);
      s.closePath();
      const geo = new THREE.ExtrudeGeometry(s, {
        depth: thickness,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.008,
        bevelThickness: 0.008,
      });
      geo.translate(0, 0, -thickness / 2);
      disposables.push(geo);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.y = -Math.PI / 2;
      mesh.position.x = xPos;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    const frontTopY = wheelY + bodyH;
    const backTopY = wheelY + bodyH - 0.42;
    const frontZ = -bodyD * 0.46;
    const backZ = bodyD * 0.46;

    if (archetype === 'wood-executive' || archetype === 'wood-executive-ada') {
      // Real Executive (cat-cd5af09b6e27.jpg) & Executive Adjustable (cat-55ff7005aeda.jpg)
      const isAda = archetype === 'wood-executive-ada';
      const curveDepth = -0.22;

      const makeCurvedCabinetFootprint = (w: number, d: number, bow: number) => {
        const sh = new THREE.Shape();
        sh.moveTo(-w / 2, d / 2);
        sh.lineTo(w / 2, d / 2);
        sh.lineTo(w / 2, -d / 2);
        sh.quadraticCurveTo(0, -d / 2 + bow, -w / 2, -d / 2);
        sh.closePath();
        return sh;
      };

      // Curved Solid Plinth Base (slightly narrower than top for graceful Executive taper)
      const plinthGeo = new THREE.ExtrudeGeometry(
        makeCurvedCabinetFootprint(bodyW + 0.06, bodyD + 0.1, curveDepth),
        { depth: 0.24, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.012, bevelThickness: 0.012 }
      );
      disposables.push(plinthGeo);
      const plinth = new THREE.Mesh(plinthGeo, accentTrimMat);
      plinth.rotation.x = Math.PI / 2;
      plinth.position.set(0, wheelY + 0.24, 0);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      lecternRoot.add(plinth);

      const upperStartY = isAda ? wheelY + 1.05 : wheelY + 0.2;
      if (isAda) {
        const pedGeo = new THREE.ExtrudeGeometry(
          makeCurvedCabinetFootprint(bodyW * 0.76, bodyD * 0.76, curveDepth * 0.75),
          { depth: 0.92, bevelEnabled: false, curveSegments: 36 }
        );
        disposables.push(pedGeo);
        const ped = new THREE.Mesh(pedGeo, bodyWoodMat);
        ped.rotation.x = Math.PI / 2;
        ped.position.set(0, wheelY + 1.12, 0.04);
        ped.castShadow = true;
        ped.receiveShadow = true;
        lecternRoot.add(ped);

        const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.05), mats.matteBlack);
        keypad.position.set(bodyW * 0.36, frontTopY - 0.85, backZ - 0.02);
        lecternRoot.add(keypad);
      }

      // Main Curved Executive Front Shell
      const shellH = frontTopY - upperStartY;
      const shellShape = createCurvedPanelShape(bodyW, curveDepth, 0.12);
      const shellGeo = new THREE.ExtrudeGeometry(shellShape, {
        depth: shellH,
        bevelEnabled: false,
        curveSegments: 48,
      });
      disposables.push(shellGeo);
      const frontShell = new THREE.Mesh(shellGeo, bodyWoodMat);
      frontShell.rotation.x = Math.PI / 2;
      frontShell.position.set(0, frontTopY, frontZ);
      frontShell.castShadow = true;
      frontShell.receiveShadow = true;
      lecternRoot.add(frontShell);

      // Solid Mitered Sloped Side Walls
      for (const side of [-1, 1]) {
        lecternRoot.add(
          makeSlopedSideWall(
            0.14,
            upperStartY,
            frontTopY,
            backTopY,
            frontZ,
            backZ,
            bodyWoodMat,
            side * (bodyW / 2 - 0.07)
          )
        );
      }

      // Signature Curved Horizontal Accent Ledge (~78% height) wrapping front & sides
      const ledgeY = wheelY + bodyH * 0.78;
      const ledgeGeo = new THREE.ExtrudeGeometry(
        makeCurvedCabinetFootprint(bodyW + 0.18, bodyD + 0.14, curveDepth * 1.08),
        { depth: 0.09, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.01, bevelThickness: 0.01 }
      );
      disposables.push(ledgeGeo);
      const ledge = new THREE.Mesh(ledgeGeo, accentTrimMat);
      ledge.rotation.x = Math.PI / 2;
      ledge.position.set(0, ledgeY, 0);
      ledge.castShadow = true;
      lecternRoot.add(ledge);

      for (const sy of [wheelY + bodyH * 0.56, wheelY + bodyH * 0.3]) {
        if (sy > upperStartY + 0.2) {
          const sh = new THREE.Mesh(
            new THREE.BoxGeometry(bodyW - 0.24, 0.07, bodyD * 0.76),
            bodyWoodMat
          );
          sh.position.set(0, sy, 0.06);
          lecternRoot.add(sh);
        }
      }

      brandZ = frontZ + curveDepth - 0.025;
      brandY = wheelY + bodyH * 0.48;
      fullPanelW = bodyW * 0.84;
      fullPanelH = shellH * 0.62;
    } else if (archetype === 'wood-empire') {
      // Real Empire Lectern (cat-be132c6448ab.jpg): Dramatic V-tapered hardwood + chamfered brushed stainless corners
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(bodyW * 0.88, 0.22, bodyD * 0.94),
        bodyWoodMat
      );
      plinth.position.set(0, wheelY + 0.11, 0);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      lecternRoot.add(plinth);

      // Tapered 8-sided chamfered brushed-stainless structural core (revealing crisp metallic corner chamfers!)
      const hCore = bodyH - 0.22;
      const coreGeo = new THREE.CylinderGeometry(
        bodyW * 0.68,
        bodyW * 0.48,
        hCore,
        8,
        1,
        false,
        Math.PI / 8
      );
      disposables.push(coreGeo);
      const coreMesh = new THREE.Mesh(coreGeo, mats.brushedSilverExtrusion);
      coreMesh.scale.set(1.0, 1.0, (bodyD * 0.86) / bodyW);
      coreMesh.position.set(0, wheelY + 0.22 + hCore / 2, 0);
      coreMesh.castShadow = true;
      coreMesh.receiveShadow = true;
      lecternRoot.add(coreMesh);

      // Tapered solid hardwood vertical front center plank
      const frontPlank = createTaperedFrontPanel(
        bodyW * 0.62,
        bodyW * 0.44,
        hCore + 0.02,
        0.1,
        bodyWoodMat,
        disposables
      );
      frontPlank.position.set(0, wheelY + 0.22 + hCore / 2, -bodyD * 0.37);
      frontPlank.rotation.x = 0.055;
      lecternRoot.add(frontPlank);

      // Matching V-tapered solid hardwood left & right cheek panels
      for (const side of [-1, 1]) {
        const cheek = createTaperedFrontPanel(
          bodyD * 0.62,
          bodyD * 0.44,
          hCore + 0.02,
          0.11,
          bodyWoodMat,
          disposables
        );
        cheek.rotation.y = Math.PI / 2;
        cheek.rotation.z = side * -0.075;
        cheek.position.set(side * (bodyW * 0.41), wheelY + 0.22 + hCore / 2, 0.03);
        lecternRoot.add(cheek);
      }

      brandZ = -bodyD * 0.45;
      brandY = wheelY + bodyH * 0.63;
      brandMaxW = bodyW * 0.52;
    } else if (archetype === 'wood-collegiate') {
      // Real Collegiate Solid Oak Cabinet (cat-231e4ddcc6a5.jpg)
      const toeKick = new THREE.Mesh(
        new THREE.BoxGeometry(bodyW - 0.14, 0.2, bodyD - 0.14),
        bodyWoodMat
      );
      toeKick.position.set(0, wheelY + 0.1, 0);
      toeKick.castShadow = true;
      lecternRoot.add(toeKick);

      const baseTrim = new THREE.Mesh(
        new THREE.BoxGeometry(bodyW + 0.08, 0.09, bodyD + 0.08),
        bodyWoodMat
      );
      baseTrim.position.set(0, wheelY + 0.24, 0);
      baseTrim.castShadow = true;
      lecternRoot.add(baseTrim);

      const wallStartY = wheelY + 0.26;
      const frontWall = new THREE.Mesh(
        new THREE.BoxGeometry(bodyW, frontTopY - wallStartY, 0.14),
        bodyWoodMat
      );
      frontWall.position.set(0, (frontTopY + wallStartY) / 2, frontZ + 0.07);
      frontWall.castShadow = true;
      frontWall.receiveShadow = true;
      lecternRoot.add(frontWall);

      for (const side of [-1, 1]) {
        lecternRoot.add(
          makeSlopedSideWall(
            0.14,
            wallStartY,
            frontTopY,
            backTopY,
            frontZ,
            backZ,
            bodyWoodMat,
            side * (bodyW / 2 - 0.07)
          )
        );
      }

      // Signature Double-Stepped Upper Cornice Reveal Bands (74% & 83% height)
      for (const cy of [wheelY + bodyH * 0.74, wheelY + bodyH * 0.83]) {
        const band = new THREE.Mesh(
          new THREE.BoxGeometry(bodyW + 0.12, 0.08, bodyD + 0.1),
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
      const mZ = frontZ - 0.02;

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

        const sX = side * (bodyW / 2 + 0.02);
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

      for (const sy of [wheelY + bodyH * 0.58, wheelY + bodyH * 0.3]) {
        const sh = new THREE.Mesh(
          new THREE.BoxGeometry(bodyW - 0.24, 0.07, bodyD * 0.72),
          bodyWoodMat
        );
        sh.position.set(0, sy, 0.04);
        lecternRoot.add(sh);
      }

      brandZ = frontZ - 0.03;
      brandY = fMid;
    } else {
      // Real Concierge (cat-098bcea08309.jpg) & Speaker's Lectern (cat-42670df438d6.jpg)
      const isSpeaker = archetype === 'wood-speaker';
      const toeKick = new THREE.Mesh(
        new THREE.BoxGeometry(bodyW * 0.84, 0.24, bodyD * 0.82),
        bodyWoodMat
      );
      toeKick.position.set(0, wheelY + 0.12, 0);
      toeKick.castShadow = true;
      lecternRoot.add(toeKick);

      const wallStartY = wheelY + 0.22;
      const wallH = frontTopY - wallStartY;

      if (isSpeaker) {
        // Speaker's Lectern: Gentle V-tapered monolithic hardwood front & angled mitered sides
        const frontWall = createTaperedFrontPanel(
          bodyW,
          bodyW * 0.86,
          wallH,
          0.14,
          bodyWoodMat,
          disposables
        );
        frontWall.position.set(0, wallStartY + wallH / 2, frontZ + 0.07);
        frontWall.rotation.x = 0.035;
        lecternRoot.add(frontWall);

        for (const side of [-1, 1]) {
          const sWall = makeSlopedSideWall(
            0.14,
            wallStartY,
            frontTopY,
            backTopY,
            frontZ,
            backZ,
            bodyWoodMat,
            side * (bodyW * 0.465 - 0.06)
          );
          sWall.rotation.z = side * -0.028;
          lecternRoot.add(sWall);
        }

        // Raised perimeter collar rim around the Speaker's sloped reading tray (seen in cat-42670df438d6.jpg)
        const frontRim = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.04, 0.14, 0.08), bodyWoodMat);
        frontRim.position.set(0, frontTopY + 0.05, frontZ + 0.04);
        frontRim.castShadow = true;
        lecternRoot.add(frontRim);
      } else {
        // Concierge: Crisp vertical straight-sided minimalist hardwood monolith
        const frontWall = new THREE.Mesh(
          new THREE.BoxGeometry(bodyW, wallH, 0.14),
          bodyWoodMat
        );
        frontWall.position.set(0, wallStartY + wallH / 2, frontZ + 0.07);
        frontWall.castShadow = true;
        frontWall.receiveShadow = true;
        lecternRoot.add(frontWall);

        for (const side of [-1, 1]) {
          lecternRoot.add(
            makeSlopedSideWall(
              0.14,
              wallStartY,
              frontTopY,
              backTopY,
              frontZ,
              backZ,
              bodyWoodMat,
              side * (bodyW / 2 - 0.07)
            )
          );
        }
      }

      for (const sy of [wheelY + bodyH * 0.58, wheelY + bodyH * 0.3]) {
        const sh = new THREE.Mesh(
          new THREE.BoxGeometry(bodyW - 0.28, 0.07, bodyD * 0.74),
          bodyWoodMat
        );
        sh.position.set(0, sy, 0.04);
        lecternRoot.add(sh);
      }

      brandZ = frontZ - (isSpeaker ? 0.055 : 0.02);
      brandY = wheelY + bodyH * 0.66;
    }

    // Integrated Flush Sloped Hardwood Reading Deck & Overhanging Cap (ZERO GAP on ALL 6 wood models)
    const deskSlope = Math.atan2(frontTopY - backTopY, backZ - frontZ);
    const deskLen = Math.hypot(frontTopY - backTopY, backZ - frontZ) + 0.18;
    const deskMidY = (frontTopY + backTopY) / 2 + 0.02;
    const deskMidZ = (frontZ + backZ) / 2;
    const capW =
      archetype === 'wood-concierge' || archetype === 'wood-speaker'
        ? bodyW + 0.02
        : bodyW + 0.22;

    const readingDeck = new THREE.Mesh(
      new THREE.BoxGeometry(capW, 0.09, deskLen),
      accentTrimMat
    );
    readingDeck.position.set(0, deskMidY, deskMidZ);
    readingDeck.rotation.x = deskSlope;
    readingDeck.castShadow = true;
    readingDeck.receiveShadow = true;
    lecternRoot.add(readingDeck);

    const woodStop = new THREE.Mesh(
      new THREE.BoxGeometry(capW - 0.18, 0.07, 0.05),
      accentTrimMat
    );
    woodStop.position.set(0, backTopY + 0.06, backZ + 0.04);
    woodStop.castShadow = true;
    lecternRoot.add(woodStop);
  }

  // --- H. ALUMINUM ARCHITECTURAL FAMILIES: VH1, H2, VH3, H2W, H2W MEDIA, H2W DIGITAL, WATER TABLE ---
  else {
    const isTaperedV = archetype === 'vh1' || archetype === 'vh3';
    const isH2WFamily =
      archetype === 'h2w' || archetype === 'h2w-media' || archetype === 'digital-h2w';
    const hasSideCenterSeam =
      archetype === 'h2' || archetype === 'vh3' || isH2WFamily;

    // Real base plate shape: Rounded rectangle on H2W family; arched-front crescent base on VH1 / H2 / VH3
    const baseShape = isH2WFamily
      ? createRoundedRectShape(bodyW + 0.44, bodyD + 0.28, 0.14)
      : createArchedFrontBaseShape(
          (isTaperedV ? bodyW * 0.86 : bodyW) + 0.42,
          bodyD + 0.2,
          isWaterTable ? 0.12 : 0.26,
          0.08
        );
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.085,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    disposables.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, topBaseMat);
    baseMesh.position.set(0, wheelY + 0.085, 0);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    // Smooth curved-outward aluminum side extrusions (VH1 & VH3 angled inward in V-taper!)
    const colW = isH2WFamily ? 0.34 : archetype === 'vh1' ? 0.26 : 0.32;
    const colD =
      archetype === 'vh3' || isH2WFamily
        ? bodyD * 0.88
        : archetype === 'h2'
          ? bodyD * 0.82
          : bodyD * 0.72;
    const colH = bodyH + 0.04;
    const taperAngle = archetype === 'vh1' ? 0.068 : archetype === 'vh3' ? 0.056 : 0;

    // Top width vs bottom width for VH1/VH3 V-taper
    const midSpan = isTaperedV ? bodyW * 0.42 : bodyW / 2 - colW * 0.35;

    for (const side of [-1, 1] as const) {
      const col = createCurvedSideExtrusion(
        colW,
        colH,
        colD,
        side,
        frameMat,
        seamMat,
        hasSideCenterSeam,
        disposables
      );
      col.position.set(side * midSpan, wheelY + 0.06 + colH / 2, 0);
      if (isTaperedV) {
        col.rotation.z = side * -taperAngle;
      }
      lecternRoot.add(col);
    }

    // Top & bottom crisp horizontal aluminum frame rails (exact detail visible on H2, VH1, VH3, H2W photos!)
    const topInnerW = isTaperedV ? bodyW * 0.88 : bodyW - colW * 0.9;
    const botInnerW = isTaperedV ? bodyW * 0.64 : bodyW - colW * 0.9;
    const panelFrontZ = -colD * 0.43;

    const topRailH = isH2WFamily ? 0.22 : 0.14;
    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(topInnerW, topRailH, 0.1),
      frameMat
    );
    topRail.position.set(0, wheelY + bodyH - topRailH / 2 + 0.02, panelFrontZ + 0.03);
    topRail.castShadow = true;
    lecternRoot.add(topRail);

    const botRailH = isH2WFamily ? 0.2 : 0.14;
    const botRail = new THREE.Mesh(
      new THREE.BoxGeometry(botInnerW, botRailH, 0.1),
      frameMat
    );
    botRail.position.set(0, wheelY + 0.08 + botRailH / 2, panelFrontZ + 0.03);
    botRail.castShadow = true;
    lecternRoot.add(botRail);

    // Front Panel: V-tapered flush architectural panel on VH1/VH3; crisp flush/gently bowed panel on H2/H2W
    const pH = bodyH - topRailH - botRailH + 0.06;
    const pCenterY = wheelY + 0.08 + botRailH + pH / 2 - 0.02;

    if (isTaperedV) {
      const frontPanel = createTaperedFrontPanel(
        topInnerW + 0.06,
        botInnerW + 0.06,
        pH,
        0.055,
        panelMat,
        disposables
      );
      frontPanel.position.set(0, pCenterY, panelFrontZ + 0.02);
      lecternRoot.add(frontPanel);
      brandZ = panelFrontZ - 0.015;
      fullPanelW = (topInnerW + botInnerW) * 0.46;
      fullPanelH = pH * 0.94;
    } else {
      const pW = topInnerW + 0.08;
      const panelCurve = isH2WFamily ? -0.05 : -0.09;
      const pShape = createCurvedPanelShape(pW, panelCurve, 0.05);
      const pGeo = new THREE.ExtrudeGeometry(pShape, {
        depth: pH,
        bevelEnabled: false,
        curveSegments: 48,
      });
      disposables.push(pGeo);
      const frontPanel = new THREE.Mesh(pGeo, panelMat);
      frontPanel.position.set(0, pCenterY + pH / 2, panelFrontZ + 0.02);
      frontPanel.rotation.x = Math.PI / 2;
      frontPanel.castShadow = true;
      frontPanel.receiveShadow = true;
      lecternRoot.add(frontPanel);
      brandZ = panelFrontZ + panelCurve - 0.015;
      fullPanelW = pW * 0.92;
      fullPanelH = pH * 0.94;
    }

    // Interior Presenter Shelf (Crystal-Clear Acrylic on H2/VH1/VH3; Black Steel AV Shelves on H2W / H2W Media)
    if (!isWaterTable) {
      const sw = botInnerW * 0.94;
      const sd = colD * 0.72;
      const shelfMat =
        archetype === 'h2w-media' || archetype === 'h2w' || archetype === 'digital-h2w'
          ? mats.matteBlack
          : mats.clearAcrylic;

      const shelf = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.055, sd), shelfMat);
      shelf.position.set(0, wheelY + bodyH * 0.6, 0.05);
      shelf.receiveShadow = true;
      lecternRoot.add(shelf);

      if (isWide) {
        const rackShelf = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.055, sd), mats.matteBlack);
        rackShelf.position.set(0, wheelY + bodyH * 0.3, 0.05);
        lecternRoot.add(rackShelf);
      }
    }

    // H2W Digital Display (cat-0bf981d680c3.jpg): Recessed 43" 4K portrait display cleanly framed inside H2W top & bottom aluminum rails
    if (hasDigitalScreen) {
      const screenW = topInnerW * 0.92;
      const screenH = pH * 0.94;
      const bezelZ = brandZ - 0.025;

      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(screenW + 0.14, screenH + 0.14, 0.08),
        mats.matteBlack
      );
      bezel.position.set(0, pCenterY, bezelZ);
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
      screenPlane.position.set(0, pCenterY, bezelZ - 0.042);
      screenPlane.rotation.y = Math.PI;
      lecternRoot.add(screenPlane);

      const cancelDigital = buildDigitalScreenTexture(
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
        }
      );
      cancelCallbacks.push(cancelDigital);
    }
  }

  // =========================================================================
  // 3. TOP READING SURFACE, UNDER-TOP COLLAR, PAPER STOP & CRESCENT VALANCE
  // =========================================================================
  const isWoodArchetype =
    archetype === 'wood-executive' ||
    archetype === 'wood-executive-ada' ||
    archetype === 'wood-collegiate' ||
    archetype === 'wood-empire' ||
    archetype === 'wood-concierge' ||
    archetype === 'wood-speaker';

  const topGroup = new THREE.Group();
  const topBaseY = isWoodArchetype ? wheelY + bodyH - 0.22 : wheelY + bodyH + 0.04;
  topGroup.position.set(
    0,
    topBaseY,
    archetype === 'ada-accessible' ? 0.14 : isWoodArchetype ? 0 : 0.05
  );
  topGroup.rotation.x = isWoodArchetype ? Math.atan2(0.42, bodyD * 0.92) : topSlope;
  lecternRoot.add(topGroup);

  if (archetype !== 'acrylic-z' && !isWoodArchetype) {
    const isH2WOrCs =
      archetype === 'cs1' ||
      archetype === 'cs2' ||
      archetype === 'digital-cs2' ||
      archetype === 'h2w' ||
      archetype === 'h2w-media' ||
      archetype === 'digital-h2w';

    const tShape =
      input.materialCategory === 'acrylic'
        ? createRoundedRectShape(topW, topD, 0.1)
        : createTrapezoidTopShape(
            topW,
            isH2WOrCs ? topW - 0.22 : topW - 0.42,
            topD,
            isWaterTable ? 0.06 : isH2WOrCs ? 0.14 : 0.28
          );

    const tGeo = new THREE.ExtrudeGeometry(tShape, {
      depth: input.materialCategory === 'acrylic' ? 0.09 : 0.11,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    disposables.push(tGeo);

    const topMesh = new THREE.Mesh(tGeo, topBaseMat);
    topMesh.position.set(0, 0.1, 0);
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

    // Solid under-top collar joining the sloped reading top tightly to the chassis (ZERO daylight gap)
    if (
      !isWaterTable &&
      input.materialCategory !== 'acrylic' &&
      archetype !== 'octopod' &&
      !isH2WOrCs
    ) {
      const collarW = archetype === 'motorized-adjustable' ? bodyW * 0.72 : bodyW * 0.92;
      const collarD = bodyD * 0.72;
      const underCollar = new THREE.Mesh(
        new THREE.BoxGeometry(collarW, 0.28, collarD),
        topBaseMat
      );
      underCollar.position.set(0, -0.12, -0.04);
      underCollar.castShadow = true;
      underCollar.receiveShadow = true;
      topGroup.add(underCollar);
    }

    // Paper Stop Bar along presenter rear edge (+Z)
    if (!isWaterTable) {
      if (input.materialCategory === 'acrylic') {
        const acrylicStopGeo = new THREE.BoxGeometry(topW - 0.2, 0.1, 0.065);
        disposables.push(acrylicStopGeo);
        const stop = new THREE.Mesh(acrylicStopGeo, mats.clearAcrylic);
        stop.position.set(0, 0.14, topD / 2 - 0.06);
        stop.renderOrder = 2;
        topGroup.add(stop);
      } else {
        const stop = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.032, topW - 0.6, 24),
          isSilverExt ? mats.brushedSilverExtrusion : mats.chrome
        );
        stop.rotation.z = Math.PI / 2;
        stop.position.set(0, 0.13, topD / 2 - 0.1);
        stop.castShadow = true;
        topGroup.add(stop);
      }
    }

    // Authentic Curved Matte-Black Crescent Valance Apron under the front lip ONLY on models that have it in real photos:
    // VH1, H2, VH3, Motorized Adjustable, Motorized Accessible! (NOT on CS1, CS2, H2W, Octopod!)
    const hasCrescentValance =
      archetype === 'vh1' ||
      archetype === 'h2' ||
      archetype === 'vh3' ||
      archetype === 'motorized-adjustable' ||
      archetype === 'ada-accessible';

    if (hasCrescentValance) {
      const valW = bodyW * 0.88;
      const valShape = new THREE.Shape();
      valShape.moveTo(-valW / 2, 0);
      valShape.lineTo(valW / 2, 0);
      valShape.lineTo(valW / 2, -0.14);
      valShape.quadraticCurveTo(0, -0.44, -valW / 2, -0.14);
      valShape.closePath();

      const valGeo = new THREE.ExtrudeGeometry(valShape, {
        depth: 0.09,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.012,
        bevelThickness: 0.012,
        curveSegments: 32,
      });
      disposables.push(valGeo);
      const valance = new THREE.Mesh(valGeo, topBaseMat);
      valance.position.set(0, 0.0, -topD * 0.37);
      valance.castShadow = true;
      topGroup.add(valance);
    }
  }

  // =========================================================================
  // 4. 3D ACCESSORIES ON READING SURFACE, SIDES & REAR
  // =========================================================================
  const acc = input.accessories;
  const micZ = -topD * 0.34;
  const micSpread = Math.min(0.95, topW * 0.28);

  if (acc.ledLight) {
    const light = createLedReadingLight();
    light.position.set(0, 0.11, -topD * 0.38);
    topGroup.add(light);
  }

  const totalSockets = Math.max(acc.gooseneckCount, acc.xlrMountCount);
  if (totalSockets === 1) {
    const mount = acc.gooseneckCount >= 1 ? createAudiotechnicaGooseneck() : createXLRBaseOnly();
    mount.position.set(micSpread, 0.11, micZ);
    topGroup.add(mount);
  } else if (totalSockets >= 2) {
    const leftMount =
      acc.gooseneckCount >= 1 ? createAudiotechnicaGooseneck() : createXLRBaseOnly();
    leftMount.position.set(-micSpread, 0.11, micZ);
    topGroup.add(leftMount);

    const rightMount =
      acc.gooseneckCount >= 2 ? createAudiotechnicaGooseneck() : createXLRBaseOnly();
    rightMount.position.set(micSpread, 0.11, micZ);
    topGroup.add(rightMount);
  }

  if (acc.wirelessMic) {
    const handheld = createSennheiserMic();
    handheld.position.set(topW * 0.18, 0.17, topD * 0.14);
    handheld.rotation.set(0, 0.45, Math.PI / 2);
    topGroup.add(handheld);

    const rx = createSennheiserReceiver();
    rx.position.set(-topW * 0.2, 0.11, topD * 0.16);
    rx.rotation.y = 0.2;
    topGroup.add(rx);
  }

  if (acc.powerModule) {
    const pwr = createPowerAvModule();
    pwr.position.set(0, 0.105, -topD * 0.08);
    topGroup.add(pwr);
  }

  if (acc.sideShelf && !isWaterTable) {
    const shelf = createSideFoldingShelf('right', topBaseMat);
    shelf.position.set(bodyW / 2 + 0.06, wheelY + bodyH * 0.72, 0.15);
    lecternRoot.add(shelf);
  }

  if (acc.cupHolder && !isWaterTable) {
    const cup = createCupHolder();
    cup.position.set(-bodyW * 0.26, wheelY + bodyH * 0.61, 0.22);
    lecternRoot.add(cup);
  }

  // Rear Locking Compartment Door (+Z presenter side)
  if (
    acc.rearDoor &&
    !isWaterTable &&
    input.materialCategory !== 'acrylic' &&
    archetype !== 'octopod'
  ) {
    const doorW = bodyW * 0.74;
    const doorH = bodyH * 0.84;
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(doorW, doorH, 0.05),
      input.materialCategory === 'wood' ? woodExtMat : mats.matteBlack
    );
    door.position.set(0, wheelY + bodyH * 0.48, bodyD * 0.36);
    door.castShadow = true;
    door.receiveShadow = true;
    lecternRoot.add(door);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.04), mats.chrome);
    handle.position.set(doorW * 0.36, wheelY + bodyH * 0.52, bodyD * 0.39);
    lecternRoot.add(handle);
  }

  // =========================================================================
  // 5. 3D SIGNAGE / BRANDING SYSTEM
  // =========================================================================
  const brandingGroup = new THREE.Group();
  brandingGroup.position.set(0, brandY, brandZ);
  brandingGroup.rotation.y = Math.PI; // Faces -Z (Audience Front)
  lecternRoot.add(brandingGroup);

  const style = input.brandingStyle;
  if (!hasDigitalScreen && style !== 'none') {
    const plaqueW = Math.min(2.05, brandMaxW + 0.25);
    const plaqueH = Math.min(1.22, brandMaxH);

    // Backing Hardware / Plaques (avoid duplicating plaque on CS1/CS2 which already have built-in acrylic sign plaque)
    const hasBuiltInCsPlaque = archetype === 'cs1' || archetype === 'cs2';

    if (style === 'vinyl-magnetic' && !hasBuiltInCsPlaque) {
      const magMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45, metalness: 0.05 });
      disposables.push(magMat);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(plaqueW, plaqueH, 0.025), magMat);
      plate.position.set(0, 0, 0.018);
      plate.castShadow = true;
      plate.receiveShadow = true;
      brandingGroup.add(plate);
    } else if (style === 'vinyl-acrylic' && !hasBuiltInCsPlaque) {
      const plaqueGeo = new THREE.BoxGeometry(plaqueW, plaqueH, 0.036);
      disposables.push(plaqueGeo);
      const plaque = new THREE.Mesh(plaqueGeo, mats.clearAcrylic);
      plaque.position.set(0, 0, 0.055);
      plaque.renderOrder = 3;
      brandingGroup.add(plaque);

      const plaqueEdges = createAcrylicEdgeLines(plaqueGeo, '#ffffff');
      plaqueEdges.position.copy(plaque.position);
      brandingGroup.add(plaqueEdges);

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
          brandingGroup.add(pin);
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
      const wrapMesh = new THREE.Mesh(new THREE.PlaneGeometry(fullPanelW, fullPanelH), wrapMat);
      wrapMesh.position.set(0, wheelY + bodyH * 0.5 - brandY, 0.015);
      brandingGroup.add(wrapMesh);
    }

    // Uploaded Client Logo Mesh (JPEG/PNG with smart white-background alpha knockout)
    if (input.logoDataUrl) {
      const zOffset = hasBuiltInCsPlaque
        ? 0.025
        : style === 'vinyl-acrylic'
          ? 0.082
          : style === 'dimensional'
            ? 0.048
            : style === 'vinyl-magnetic'
              ? 0.036
              : style === 'vinyl-panel'
                ? 0.025
                : 0.018;

      const cancelLogo = buildLogoCanvasTexture(
        input.logoDataUrl,
        {
          removeWhiteBg:
            style === 'dimensional' ||
            style === 'laser-engraved' ||
            style === 'vinyl-acrylic' ||
            hasBuiltInCsPlaque,
          laserMode: style === 'laser-engraved',
          maxAnisotropy: input.maxAnisotropy,
        },
        ({ texture, aspect }) => {
          disposables.push(texture);

          const maxW = style === 'vinyl-panel' && !hasBuiltInCsPlaque ? fullPanelW * 0.78 : plaqueW * 0.76;
          const maxH = style === 'vinyl-panel' && !hasBuiltInCsPlaque ? fullPanelH * 0.34 : plaqueH * 0.72;
          let lw = maxW;
          let lh = lw / aspect;
          if (lh > maxH) {
            lh = maxH;
            lw = lh * aspect;
          }

          const planeGeo = new THREE.PlaneGeometry(lw, lh);
          disposables.push(planeGeo);

          if (style === 'dimensional') {
            const shadowMat = new THREE.MeshBasicMaterial({
              color: '#000000',
              map: texture,
              transparent: true,
              opacity: 0.38,
              alphaTest: 0.04,
              depthWrite: false,
            });
            disposables.push(shadowMat);
            const shadowPlane = new THREE.Mesh(planeGeo, shadowMat);
            shadowPlane.position.set(0.025, -0.028, zOffset - 0.032);
            brandingGroup.add(shadowPlane);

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
              layer.position.set(0, 0, zOffset - step * 0.008);
              brandingGroup.add(layer);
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
          brandingGroup.add(logoPlane);

          input.onAsyncTextureReady();
        }
      );
      cancelCallbacks.push(cancelLogo);
    }
  }

  // Exact 3D anchor coordinates cleanly spaced across distinct zones
  const anchors: AnchorPoints3D = {
    mic: new THREE.Vector3(micSpread * 1.05, topBaseY + 0.55, -topD * 0.28),
    micLeft: new THREE.Vector3(-micSpread * 1.05, topBaseY + 0.55, -topD * 0.28),
    light: new THREE.Vector3(0, topBaseY + 0.78, -topD * 0.38),
    power: new THREE.Vector3(0, topBaseY + 0.16, topD * 0.16),
    shelf: new THREE.Vector3(bodyW * 0.62, wheelY + bodyH * 0.68, 0.15),
    door: new THREE.Vector3(0, wheelY + bodyH * 0.44, bodyD * 0.48),
    wheels: new THREE.Vector3(bodyW * 0.54, 0.32, bodyD * 0.4),
    branding: new THREE.Vector3(0, brandY, brandZ - 0.18),
    topCenter: new THREE.Vector3(0, topBaseY + 0.12, 0),
  };

  return {
    group,
    archetype,
    anchors,
    height: topBaseY + 0.3,
    dispose() {
      cancelCallbacks.forEach((fn) => fn());
      disposables.forEach((d) => d.dispose());
    },
  };
}
