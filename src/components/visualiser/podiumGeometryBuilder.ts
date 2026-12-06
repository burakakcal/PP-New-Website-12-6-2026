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

function createBasePlateShape(width: number, depth: number, backCutout = 0.45): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, -depth / 2);
  shape.quadraticCurveTo(0, -depth / 2 - 0.1, width / 2, -depth / 2);
  shape.lineTo(width / 2, depth / 2);
  shape.quadraticCurveTo(0, depth / 2 - backCutout, -width / 2, depth / 2);
  shape.lineTo(-width / 2, -depth / 2);
  return shape;
}

function createAcrylicEdgeLines(geometry: THREE.BufferGeometry, color = '#cde5ff'): THREE.LineSegments {
  const edges = new THREE.EdgesGeometry(geometry, 26);
  const lineMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.48 });
  return new THREE.LineSegments(edges, lineMat);
}

/**
 * Builds a crisp aluminum column with distinct fluted silver grooves when Brushed Silver extrusion is selected.
 */
function createExtrusionColumn(
  w: number,
  h: number,
  d: number,
  extMat: THREE.Material,
  grooveMat: THREE.Material,
  isSilver: boolean
): THREE.Group {
  const col = new THREE.Group();
  const core = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), extMat);
  core.castShadow = true;
  core.receiveShadow = true;
  col.add(core);

  // Machined extrusion channels / flutes along front & side faces for distinct architectural profile
  if (isSilver) {
    const fluteGeo = new THREE.BoxGeometry(0.022, h * 0.995, 0.022);
    for (const fx of [-w * 0.28, w * 0.28]) {
      const frontFlute = new THREE.Mesh(fluteGeo, grooveMat);
      frontFlute.position.set(fx, 0, -d / 2 - 0.002);
      col.add(frontFlute);
    }
    const sideTrimGeo = new THREE.BoxGeometry(0.018, h * 0.995, d * 0.12);
    for (const side of [-1, 1]) {
      for (const fz of [-d * 0.24, d * 0.24]) {
        const flute = new THREE.Mesh(sideTrimGeo, grooveMat);
        flute.position.set(side * (w / 2 + 0.002), 0, fz);
        col.add(flute);
      }
    }
  }

  return col;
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

  // Geometry metrics per archetype (1 unit ≈ 10 inches; standard lectern ~4.8 units tall = 48")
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
    ? 2.2
    : isWide
      ? 3.35
      : archetype === 'vh1' || archetype === 'acrylic-column'
        ? 2.2
        : archetype === 'vh3' || archetype === 'cs1' || archetype === 'wood-concierge'
          ? 2.75
          : 2.55;

  const bodyH = isWaterTable ? 3.2 : archetype === 'ada-accessible' ? 4.45 : 4.85;
  const bodyD = isWaterTable ? 1.5 : isWide ? 1.7 : 1.55;
  const topW = isWaterTable ? 2.4 : bodyW + 0.75;
  const topD = isWaterTable ? 1.65 : isWide ? 2.3 : 2.1;
  const topSlope = isWaterTable ? 0 : 0.22;

  // Front branding surface position (audience side is -Z)
  let brandZ = -0.68;
  let brandY = isWaterTable ? 1.75 : bodyH * 0.56;
  let brandMaxW = Math.min(2.15, bodyW * 0.68);
  let brandMaxH = isWaterTable ? 1.2 : 1.35;
  let fullPanelW = bodyW - 0.25;
  let fullPanelH = bodyH - 0.35;
  const hasDigitalScreen = archetype === 'digital-cs2' || archetype === 'digital-h2w';

  // Root sits flush on y = 0 (ground plane)
  const lecternRoot = new THREE.Group();
  group.add(lecternRoot);

  // =========================================================================
  // 1. WHEELS / CASTERS & BASE PLATE
  // =========================================================================
  const wheelY = input.accessories.lockingCasters ? 0.14 : 0.08;
  if (input.materialCategory !== 'acrylic' && !isWaterTable) {
    if (input.accessories.lockingCasters) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const wheel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.11, 0.08, 18),
            mats.darkRubber
          );
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(sx * (bodyW * 0.42), 0.11, sz * (bodyD * 0.36));
          wheel.castShadow = true;
          lecternRoot.add(wheel);
        }
      }
    } else {
      // Standard tilt-back rear wheels (+Z) + front leveling feet (-Z)
      for (const sx of [-1, 1]) {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.08, 0.1, 18),
          mats.darkRubber
        );
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(sx * (bodyW * 0.44), 0.08, bodyD * 0.42);
        wheel.castShadow = true;
        lecternRoot.add(wheel);

        const foot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.05, 0.06, 14),
          mats.matteBlack
        );
        foot.position.set(sx * (bodyW * 0.44), 0.03, -bodyD * 0.4);
        lecternRoot.add(foot);
      }
    }
  }

  // =========================================================================
  // 2. ARCHETYPE-SPECIFIC BODY GEOMETRY
  // =========================================================================
  if (archetype === 'acrylic-z') {
    // Iconic Z-Shape Continuous Bent Clear Acrylic Lectern
    const zShape = new THREE.Shape();
    const t = 0.12;
    // Side profile (X = Z-axis depth, Y = height)
    zShape.moveTo(-0.85, 0);
    zShape.lineTo(0.85, 0);
    zShape.lineTo(0.85, t);
    zShape.lineTo(-0.55, t);
    zShape.lineTo(0.75, bodyH - 0.15);
    zShape.lineTo(-0.95, bodyH - 0.42);
    zShape.lineTo(-0.95, bodyH - 0.42 - t);
    zShape.lineTo(0.55, bodyH - 0.15 - t);
    zShape.lineTo(-0.85, t * 1.15);
    zShape.closePath();

    const zGeo = new THREE.ExtrudeGeometry(zShape, {
      depth: bodyW,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
    zGeo.center();
    disposables.push(zGeo);

    const zMesh = new THREE.Mesh(zGeo, mats.clearAcrylic);
    zMesh.rotation.y = Math.PI / 2;
    zMesh.position.set(0, bodyH / 2 + 0.05, 0);
    zMesh.castShadow = true;
    zMesh.renderOrder = 2;
    lecternRoot.add(zMesh);

    const edgeLines = createAcrylicEdgeLines(zGeo);
    edgeLines.rotation.y = Math.PI / 2;
    edgeLines.position.copy(zMesh.position);
    lecternRoot.add(edgeLines);

    // Optional frosted/brushed front accent insert panel mounted on diagonal face
    const accentGeo = new THREE.BoxGeometry(bodyW * 0.72, 2.6, 0.04);
    disposables.push(accentGeo);
    const accent = new THREE.Mesh(accentGeo, panelMat);
    accent.position.set(0, bodyH * 0.52, -0.04);
    accent.rotation.x = -0.29;
    lecternRoot.add(accent);

    brandZ = -0.14;
    brandY = bodyH * 0.54;
  } else if (
    archetype === 'acrylic-column' ||
    archetype === 'acrylic-flare' ||
    archetype === 'acrylic-gala' ||
    archetype === 'water-table-acrylic'
  ) {
    // Crystal-Clear Acrylic Collection (Column, Flare, Evening Gala, Acrylic Water Table)
    const baseGeo = new THREE.BoxGeometry(bodyW + 0.35, 0.14, bodyD + 0.15);
    disposables.push(baseGeo);
    const base = new THREE.Mesh(baseGeo, mats.clearAcrylic);
    base.position.set(0, 0.07, 0);
    base.renderOrder = 2;
    lecternRoot.add(base);
    const baseLines = createAcrylicEdgeLines(baseGeo);
    baseLines.position.copy(base.position);
    lecternRoot.add(baseLines);

    if (archetype === 'acrylic-flare') {
      // Flared trapezoidal acrylic column
      const colGeo = new THREE.CylinderGeometry(bodyW * 0.52, bodyW * 0.62, bodyH - 0.25, 4);
      disposables.push(colGeo);
      const col = new THREE.Mesh(colGeo, mats.clearAcrylic);
      col.rotation.y = Math.PI / 4;
      col.scale.set(1.0, 1.0, 0.55);
      col.position.set(0, bodyH / 2 + 0.05, 0);
      col.renderOrder = 2;
      lecternRoot.add(col);
      const lines = createAcrylicEdgeLines(colGeo);
      lines.rotation.copy(col.rotation);
      lines.scale.copy(col.scale);
      lines.position.copy(col.position);
      lecternRoot.add(lines);
    } else if (archetype === 'acrylic-gala') {
      // Twin curved clear side fins + floating center panel
      for (const side of [-1, 1]) {
        const finGeo = new THREE.BoxGeometry(0.12, bodyH - 0.22, bodyD * 0.82);
        disposables.push(finGeo);
        const fin = new THREE.Mesh(finGeo, mats.clearAcrylic);
        fin.position.set(side * (bodyW * 0.42), bodyH / 2 + 0.06, 0);
        fin.rotation.z = side * 0.06;
        fin.renderOrder = 2;
        lecternRoot.add(fin);
        const lines = createAcrylicEdgeLines(finGeo);
        lines.position.copy(fin.position);
        lines.rotation.copy(fin.rotation);
        lecternRoot.add(lines);
      }
    } else {
      // Classic Column Acrylic / Water Table Acrylic
      const sidePanelGeo = new THREE.BoxGeometry(0.11, bodyH - 0.22, bodyD * 0.62);
      disposables.push(sidePanelGeo);
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(sidePanelGeo, mats.clearAcrylic);
        wall.position.set(side * (bodyW * 0.42), bodyH / 2 + 0.06, 0);
        wall.renderOrder = 2;
        lecternRoot.add(wall);
        const lines = createAcrylicEdgeLines(sidePanelGeo);
        lines.position.copy(wall.position);
        lecternRoot.add(lines);
      }
      // Clear inner shelf
      const shelfGeo = new THREE.BoxGeometry(bodyW * 0.8, 0.06, bodyD * 0.55);
      disposables.push(shelfGeo);
      const shelf = new THREE.Mesh(shelfGeo, mats.clearAcrylic);
      shelf.position.set(0, bodyH * 0.58, 0.05);
      lecternRoot.add(shelf);
    }

    // Front customizable insert panel (frosted / smoked matte / brushed)
    const frontGeo = new THREE.BoxGeometry(bodyW * 0.82, bodyH - 0.35, 0.07);
    disposables.push(frontGeo);
    const front = new THREE.Mesh(frontGeo, panelMat);
    front.position.set(0, bodyH / 2 + 0.05, -bodyD * 0.31);
    front.castShadow = true;
    lecternRoot.add(front);
    const fLines = createAcrylicEdgeLines(frontGeo);
    fLines.position.copy(front.position);
    lecternRoot.add(fLines);

    brandZ = -bodyD * 0.31 - 0.055;
  } else if (
    archetype === 'ada-accessible' ||
    archetype === 'motorized-adjustable'
  ) {
    // Motorized Electric Height-Adjustable / ADA Wheelchair-Accessible Architecture
    const isWheelchair = archetype === 'ada-accessible';
    const baseShape = createBasePlateShape(bodyW + 0.35, bodyD + 0.25, 0.35);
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

    // Dual-stage electric lift columns (outer sleeve + polished inner telescoping actuator)
    const colOffsets = isWheelchair ? [-bodyW * 0.42, bodyW * 0.42] : [-bodyW * 0.36, bodyW * 0.36];
    for (const cx of colOffsets) {
      const outer = createExtrusionColumn(0.32, bodyH * 0.56, 0.52, frameMat, mats.silverGrooveDark, isSilverExt);
      outer.position.set(cx, wheelY + bodyH * 0.28 + 0.08, isWheelchair ? -0.35 : -0.1);
      lecternRoot.add(outer);

      const inner = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, bodyH * 0.44, 0.38),
        isSilverExt ? mats.chrome : mats.brushedSilverExtrusion
      );
      inner.position.set(cx, wheelY + bodyH * 0.75, isWheelchair ? -0.35 : -0.1);
      inner.castShadow = true;
      lecternRoot.add(inner);
    }

    // Front customizable modesty panel (leaves open knee clearance at bottom for ADA Accessible)
    const panelH = isWheelchair ? bodyH * 0.52 : bodyH * 0.84;
    const panelY = isWheelchair ? wheelY + bodyH * 0.72 : wheelY + bodyH * 0.5;
    const pShape = createCurvedPanelShape(bodyW * 0.84, -0.18, 0.04);
    const pGeo = new THREE.ExtrudeGeometry(pShape, { depth: panelH, bevelEnabled: false, curveSegments: 48 });
    disposables.push(pGeo);
    const panelMesh = new THREE.Mesh(pGeo, panelMat);
    panelMesh.position.set(0, panelY + panelH / 2, isWheelchair ? -0.62 : -0.46);
    panelMesh.rotation.x = Math.PI / 2;
    panelMesh.castShadow = true;
    panelMesh.receiveShadow = true;
    lecternRoot.add(panelMesh);

    // Side Motorized Up/Down Memory Control Keypad
    const keypadGroup = new THREE.Group();
    const keypadBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.06), mats.matteBlack);
    keypadGroup.add(keypadBox);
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
    keypadGroup.position.set(bodyW * 0.38, bodyH - 0.4, 0.55);
    lecternRoot.add(keypadGroup);

    brandZ = (isWheelchair ? -0.62 : -0.46) - 0.21;
    brandY = panelY + 0.1;
    fullPanelH = panelH * 0.92;
  } else if (archetype === 'octopod') {
    // Sculptural Angled Octopod Aluminum Pedestal
    const baseRing = new THREE.Mesh(
      new THREE.CylinderGeometry(1.38, 1.48, 0.12, 8),
      topBaseMat
    );
    baseRing.position.set(0, wheelY + 0.06, 0);
    baseRing.castShadow = true;
    baseRing.receiveShadow = true;
    lecternRoot.add(baseRing);

    // 4 angled architectural tubular aluminum struts meeting in an X/octagonal profile
    const strutGeo = new THREE.CylinderGeometry(0.085, 0.085, bodyH - 0.15, 16);
    disposables.push(strutGeo);
    const strutCoords: Array<[number, number, number, number]> = [
      [-0.78, -0.32, 0.11, -0.06],
      [0.78, -0.32, -0.11, -0.06],
      [-0.68, 0.38, 0.09, 0.06],
      [0.68, 0.38, -0.09, 0.06],
    ];
    for (const [sx, sz, rz, rx] of strutCoords) {
      const strut = new THREE.Mesh(strutGeo, frameMat);
      strut.position.set(sx, wheelY + bodyH / 2, sz);
      strut.rotation.set(rx, 0, rz);
      strut.castShadow = true;
      lecternRoot.add(strut);
    }

    // Floating center tapered front modesty panel
    const panelGeo = new THREE.BoxGeometry(1.65, bodyH * 0.72, 0.05);
    disposables.push(panelGeo);
    const panel = new THREE.Mesh(panelGeo, panelMat);
    panel.position.set(0, wheelY + bodyH * 0.52, -0.52);
    panel.castShadow = true;
    panel.receiveShadow = true;
    lecternRoot.add(panel);

    brandZ = -0.56;
    brandMaxW = 1.4;
    fullPanelW = 1.62;
    fullPanelH = bodyH * 0.7;
  } else if (
    archetype === 'wood-executive' ||
    archetype === 'wood-executive-ada' ||
    archetype === 'wood-collegiate' ||
    archetype === 'wood-empire' ||
    archetype === 'wood-concierge' ||
    archetype === 'wood-speaker'
  ) {
    // =========================================================================
    // AUTHENTIC SCULPTED ONE-PIECE CANADIAN HARDWOOD CABINETRY (ALL 6 WOOD SKUS)
    // =========================================================================
    // Primary wood finish uses the selected wood stain (panelMat), with optional contrasting black trim on Executive
    const bodyWoodMat = panelMat;
    const accentTrimMat =
      archetype === 'wood-executive' && input.extrusionId === 'black'
        ? mats.matteBlack
        : bodyWoodMat;

    // Helper: create a solid mitered side panel whose top edge slopes seamlessly at the exact reading desk angle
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
      // Center along extrusion depth & rotate so shape X maps to world Z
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
      // Iconic Curved-Front Executive Lectern (The Morgan School / Chickasaw Nation)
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

      // Curved Solid Plinth Base
      const plinthGeo = new THREE.ExtrudeGeometry(
        makeCurvedCabinetFootprint(bodyW + 0.16, bodyD + 0.14, curveDepth),
        { depth: 0.24, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.012, bevelThickness: 0.012 }
      );
      disposables.push(plinthGeo);
      const plinth = new THREE.Mesh(plinthGeo, accentTrimMat);
      plinth.rotation.x = Math.PI / 2;
      plinth.position.set(0, wheelY + 0.24, 0);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      lecternRoot.add(plinth);

      // For Executive Adjustable (1WEXAD): Recessed solid-wood telescoping pedestal base
      const upperStartY = isAda ? wheelY + 1.05 : wheelY + 0.2;
      if (isAda) {
        const pedGeo = new THREE.ExtrudeGeometry(
          makeCurvedCabinetFootprint(bodyW * 0.78, bodyD * 0.76, curveDepth * 0.75),
          { depth: 0.92, bevelEnabled: false, curveSegments: 36 }
        );
        disposables.push(pedGeo);
        const ped = new THREE.Mesh(pedGeo, bodyWoodMat);
        ped.rotation.x = Math.PI / 2;
        ped.position.set(0, wheelY + 1.12, 0.04);
        ped.castShadow = true;
        ped.receiveShadow = true;
        lecternRoot.add(ped);

        // Subtle rear-side electric height control keypad
        const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.05), mats.matteBlack);
        keypad.position.set(bodyW * 0.36, frontTopY - 0.85, backZ - 0.02);
        lecternRoot.add(keypad);
      }

      // Main Curved Executive Front Shell (continuous one-piece solid hardwood curve)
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

      // Solid Mitered Sloped Side Walls bridging seamlessly from curved front edge to back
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

      // Signature Curved Horizontal Accent Ledge (approx 77% height) wrapping front & sides
      const ledgeY = wheelY + bodyH * 0.77;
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

      // Interior Hardwood Presenter Shelves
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
      // Iconic Tapered V-Form Empire Lectern with Brushed Stainless Corner Inlays (Dept. of Interior)
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(bodyW * 0.94, 0.24, bodyD * 0.98),
        bodyWoodMat
      );
      plinth.position.set(0, wheelY + 0.12, 0);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      lecternRoot.add(plinth);

      // Tapered core body (narrower at base, flaring gracefully wider toward reading surface)
      const hCore = bodyH - 0.24;
      const coreGeo = new THREE.CylinderGeometry(bodyW * 0.68, bodyW * 0.52, hCore, 4, 1, false, Math.PI / 4);
      disposables.push(coreGeo);
      const coreMesh = new THREE.Mesh(coreGeo, mats.brushedSilverExtrusion);
      coreMesh.scale.set(1.0, 1.0, (bodyD * 0.84) / bodyW);
      coreMesh.position.set(0, wheelY + 0.24 + hCore / 2, 0);
      coreMesh.castShadow = true;
      coreMesh.receiveShadow = true;
      lecternRoot.add(coreMesh);

      // Proud Solid Hardwood Front Center Plank (tapered flush along the V-angle)
      const plankGeo = new THREE.BoxGeometry(bodyW * 0.62, hCore + 0.02, 0.12);
      disposables.push(plankGeo);
      const frontPlank = new THREE.Mesh(plankGeo, bodyWoodMat);
      frontPlank.position.set(0, wheelY + 0.24 + hCore / 2, -bodyD * 0.37);
      frontPlank.rotation.x = 0.045;
      frontPlank.castShadow = true;
      frontPlank.receiveShadow = true;
      lecternRoot.add(frontPlank);

      // Matching Angled Solid Hardwood Side Cheek Panels
      for (const side of [-1, 1]) {
        const cheek = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, hCore + 0.02, bodyD * 0.66),
          bodyWoodMat
        );
        cheek.position.set(side * (bodyW * 0.42), wheelY + 0.24 + hCore / 2, 0.04);
        cheek.rotation.z = side * -0.055;
        cheek.castShadow = true;
        cheek.receiveShadow = true;
        lecternRoot.add(cheek);
      }

      brandZ = -bodyD * 0.445;
      brandY = wheelY + bodyH * 0.62;
      brandMaxW = bodyW * 0.56;
    } else if (archetype === 'wood-collegiate') {
      // Classic Collegiate Solid Oak Cabinet (Double Stepped Cornice + Mitered Front & Side Picture Frames)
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

      // Continuous Solid Front Wall & Mitered Sloped Side Walls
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

      // Signature Double-Stepped Upper Cornice Reveal Bands (74% & 82% height)
      for (const cy of [wheelY + bodyH * 0.74, wheelY + bodyH * 0.82]) {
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

        // Matching side-wall picture frame rails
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

      // Interior Presenter Shelves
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
      // Contemporary Minimalist Hardwood Monolith: Concierge (1W-CONC) & Speaker's Lectern (1WSPEAK)
      const isFlared = archetype === 'wood-speaker';
      const toeKick = new THREE.Mesh(
        new THREE.BoxGeometry(bodyW * 0.86, 0.24, bodyD * 0.84),
        bodyWoodMat
      );
      toeKick.position.set(0, wheelY + 0.12, 0);
      toeKick.castShadow = true;
      lecternRoot.add(toeKick);

      const wallStartY = wheelY + 0.22;
      const wallH = frontTopY - wallStartY;

      // Crisp Mitered Front Face (gently flared backward on Speaker's Lectern)
      const frontWall = new THREE.Mesh(
        new THREE.BoxGeometry(bodyW, wallH, 0.14),
        bodyWoodMat
      );
      frontWall.position.set(0, wallStartY + wallH / 2, frontZ + 0.07);
      if (isFlared) frontWall.rotation.x = 0.032;
      frontWall.castShadow = true;
      frontWall.receiveShadow = true;
      lecternRoot.add(frontWall);

      // Flush Sloped Side Walls rising seamlessly to meet the angled reading deck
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

      // Interior Presenter Shelves
      for (const sy of [wheelY + bodyH * 0.58, wheelY + bodyH * 0.3]) {
        const sh = new THREE.Mesh(
          new THREE.BoxGeometry(bodyW - 0.24, 0.07, bodyD * 0.76),
          bodyWoodMat
        );
        sh.position.set(0, sy, 0.04);
        lecternRoot.add(sh);
      }

      brandZ = frontZ - (isFlared ? 0.05 : 0.02);
      brandY = wheelY + bodyH * 0.64;
    }

    // Integrated Flush Sloped Hardwood Reading Deck & Overhanging Cap (ZERO GAP on ALL 6 wood models!)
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

    // Subtle solid hardwood book/paper stop along presenter rear edge
    const woodStop = new THREE.Mesh(
      new THREE.BoxGeometry(capW - 0.18, 0.07, 0.05),
      accentTrimMat
    );
    woodStop.position.set(0, backTopY + 0.06, backZ + 0.04);
    woodStop.castShadow = true;
    lecternRoot.add(woodStop);
  } else {
    // =========================================================================
    // ALUMINUM ARCHITECTURAL FAMILIES: H2, VH1, VH3, CS1, CS2, H2W, DIGITAL, WATER TABLE
    // =========================================================================
    const baseShape = createBasePlateShape(bodyW + 0.35, bodyD + 0.15, isWaterTable ? 0.15 : 0.45);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.012,
      bevelThickness: 0.012,
    });
    disposables.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, topBaseMat);
    baseMesh.position.set(0, wheelY + 0.07, 0);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    lecternRoot.add(baseMesh);

    // Main Structural Side Extrusion Columns seated continuously from base up into top collar
    const colW = archetype === 'cs2' || archetype === 'digital-cs2' ? 0.34 : 0.26;
    const colD =
      archetype === 'cs1' || archetype === 'cs2' || archetype === 'digital-cs2' || archetype === 'h2w-media'
        ? bodyD * 0.88
        : bodyD * 0.78;
    const colH = bodyH + 0.04;

    for (const side of [-1, 1]) {
      const col = createExtrusionColumn(colW, colH, colD, frameMat, mats.silverGrooveDark, isSilverExt);
      col.position.set(side * (bodyW / 2 - colW / 2), wheelY + colH / 2 + 0.02, 0);
      lecternRoot.add(col);
    }

    // VH1 / VH3 architectural horizontal reveal accents
    if (archetype === 'vh1' || archetype === 'vh3') {
      const railGeo = new THREE.BoxGeometry(bodyW - colW * 1.4, 0.06, 0.06);
      disposables.push(railGeo);
      for (const ry of [0.65, bodyH - 0.45]) {
        const rail = new THREE.Mesh(railGeo, frameMat);
        rail.position.set(0, wheelY + ry, -colD * 0.42);
        lecternRoot.add(rail);
      }
    }

    // Interior Presenter Shelf (Crystal-Clear Acrylic on H2/VH1/VH3; Black Steel Rack Shelf on H2W Media/CS2)
    if (!isWaterTable) {
      const shelfShape = new THREE.Shape();
      const sw = bodyW - colW * 1.6;
      const sd = 0.98;
      shelfShape.moveTo(-sw / 2, -0.14);
      shelfShape.lineTo(sw / 2, -0.14);
      shelfShape.lineTo(sw / 2, sd / 2);
      shelfShape.quadraticCurveTo(0, sd / 2 - 0.28, -sw / 2, sd / 2);
      shelfShape.closePath();

      const shelfGeo = new THREE.ExtrudeGeometry(shelfShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.006,
        bevelThickness: 0.006,
      });
      disposables.push(shelfGeo);

      const shelfMat =
        archetype === 'h2w-media' || archetype === 'cs2' || archetype === 'digital-cs2'
          ? mats.matteBlack
          : mats.clearAcrylic;
      const shelf = new THREE.Mesh(shelfGeo, shelfMat);
      shelf.position.set(0, wheelY + bodyH * 0.6, 0.02);
      shelf.rotation.x = Math.PI / 2;
      shelf.receiveShadow = true;
      lecternRoot.add(shelf);

      // Second lower AV equipment shelf on wide / media / CS2 models
      if (isWide) {
        const rackShelf = new THREE.Mesh(shelfGeo, mats.matteBlack);
        rackShelf.position.set(0, wheelY + bodyH * 0.3, 0.02);
        rackShelf.rotation.x = Math.PI / 2;
        lecternRoot.add(rackShelf);
      }
    }

    // Signature Bowed Curved Front Panel — tucked physically into side columns & base/top (ZERO daylight slits)
    const panelCurve =
      archetype === 'h2' ||
      archetype === 'h2w' ||
      archetype === 'h2w-media' ||
      archetype === 'digital-h2w' ||
      archetype === 'water-table-aluminum'
        ? -0.25
        : archetype === 'vh3'
          ? -0.14
          : -0.05;

    const pW = bodyW - colW * 1.35;
    const pH = bodyH + 0.02;
    const pShape = createCurvedPanelShape(pW, panelCurve, 0.045);
    const pGeo = new THREE.ExtrudeGeometry(pShape, {
      depth: pH,
      bevelEnabled: false,
      curveSegments: 56,
    });
    disposables.push(pGeo);

    const panelFrontZ = -colD * 0.4;
    const frontPanel = new THREE.Mesh(pGeo, panelMat);
    frontPanel.position.set(0, wheelY + pH + 0.04, panelFrontZ);
    frontPanel.rotation.x = Math.PI / 2;
    frontPanel.castShadow = true;
    frontPanel.receiveShadow = true;
    lecternRoot.add(frontPanel);

    brandZ = panelFrontZ + panelCurve - 0.018;
    fullPanelW = pW * 0.92;
    fullPanelH = pH * 0.92;

    // Digital Display Integrated 43" 4K Vertical Monitor (CS2 Digital / H2W Digital)
    if (hasDigitalScreen) {
      const screenW = pW * 0.84;
      const screenH = pH * 0.78;
      const bezelZ = brandZ - 0.04;

      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(screenW + 0.14, screenH + 0.14, 0.09),
        mats.matteBlack
      );
      bezel.position.set(0, wheelY + bodyH * 0.52, bezelZ);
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
      screenPlane.position.set(0, wheelY + bodyH * 0.52, bezelZ - 0.048);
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
  // 3. TOP READING SURFACE, SOLID UNDER-TOP COLLAR, PAPER STOP & VALANCE
  // (Wood models & Z-Shape already have integral mitered sloped reading decks)
  // =========================================================================
  const isWoodArchetype =
    archetype === 'wood-executive' ||
    archetype === 'wood-executive-ada' ||
    archetype === 'wood-collegiate' ||
    archetype === 'wood-empire' ||
    archetype === 'wood-concierge' ||
    archetype === 'wood-speaker';

  const topGroup = new THREE.Group();
  const topBaseY = isWoodArchetype ? wheelY + bodyH - 0.22 : wheelY + bodyH + 0.02;
  topGroup.position.set(0, topBaseY, archetype === 'ada-accessible' ? 0.22 : isWoodArchetype ? 0 : 0.06);
  topGroup.rotation.x = isWoodArchetype ? Math.atan2(0.42, bodyD * 0.92) : topSlope;
  lecternRoot.add(topGroup);

  if (archetype !== 'acrylic-z' && !isWoodArchetype) {
    const tShape = createTrapezoidTopShape(topW, topW - 0.45, topD, isWaterTable ? 0.08 : 0.32);
    const tGeo = new THREE.ExtrudeGeometry(tShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    disposables.push(tGeo);

    const topMesh = new THREE.Mesh(tGeo, topBaseMat);
    topMesh.position.set(0, 0.09, 0);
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

    // Solid under-top wedge/apron collar joining the sloped reading top tightly to the body (ZERO gap!)
    if (!isWaterTable && input.materialCategory !== 'acrylic' && archetype !== 'octopod') {
      const collarW = bodyW * 0.98;
      const collarD = bodyD * 0.84;
      const underCollar = new THREE.Mesh(
        new THREE.BoxGeometry(collarW, 0.38, collarD),
        input.materialCategory === 'wood' ? woodExtMat : topBaseMat
      );
      underCollar.position.set(0, -0.17, -0.06);
      underCollar.castShadow = true;
      underCollar.receiveShadow = true;
      topGroup.add(underCollar);
    }

    // Brushed Aluminum Paper Stop Bar along presenter edge (+Z)
    if (!isWaterTable) {
      const stop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, topW - 0.65, 24),
        isSilverExt || input.materialCategory !== 'wood' ? mats.brushedSilverExtrusion : mats.chrome
      );
      stop.rotation.z = Math.PI / 2;
      stop.position.set(0, 0.12, topD / 2 - 0.1);
      stop.castShadow = true;
      topGroup.add(stop);
    }

    // Subtle front valance lip under the audience overhang
    if (input.materialCategory === 'aluminum' && !isWaterTable) {
      const valShape = createCurvedPanelShape(bodyW * 0.94, -0.24, 0.06);
      const valGeo = new THREE.ExtrudeGeometry(valShape, {
        depth: 0.36,
        bevelEnabled: false,
        curveSegments: 32,
      });
      disposables.push(valGeo);
      const valance = new THREE.Mesh(valGeo, topBaseMat);
      valance.position.set(0, 0.0, -topD * 0.28);
      valance.rotation.x = Math.PI / 2;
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
    light.position.set(0, 0.1, -topD * 0.38);
    topGroup.add(light);
  }

  // Gooseneck microphones & XLR Shock Mounts (supports 1 or 2 mics / shock mounts just like Podium-P!)
  const totalSockets = Math.max(acc.gooseneckCount, acc.xlrMountCount);
  if (totalSockets === 1) {
    const mount = acc.gooseneckCount >= 1 ? createAudiotechnicaGooseneck() : createXLRBaseOnly();
    mount.position.set(micSpread, 0.1, micZ);
    topGroup.add(mount);
  } else if (totalSockets >= 2) {
    const leftMount =
      acc.gooseneckCount >= 1 ? createAudiotechnicaGooseneck() : createXLRBaseOnly();
    leftMount.position.set(-micSpread, 0.1, micZ);
    topGroup.add(leftMount);

    const rightMount =
      acc.gooseneckCount >= 2 ? createAudiotechnicaGooseneck() : createXLRBaseOnly();
    rightMount.position.set(micSpread, 0.1, micZ);
    topGroup.add(rightMount);
  }

  if (acc.wirelessMic) {
    const handheld = createSennheiserMic();
    handheld.position.set(topW * 0.18, 0.16, topD * 0.14);
    handheld.rotation.set(0, 0.45, Math.PI / 2);
    topGroup.add(handheld);

    const rx = createSennheiserReceiver();
    rx.position.set(-topW * 0.2, 0.1, topD * 0.16);
    rx.rotation.y = 0.2;
    topGroup.add(rx);
  }

  if (acc.powerModule) {
    const pwr = createPowerAvModule();
    pwr.position.set(0, 0.095, -topD * 0.08);
    topGroup.add(pwr);
  }

  if (acc.sideShelf && !isWaterTable) {
    const shelf = createSideFoldingShelf('right', topBaseMat);
    shelf.position.set(bodyW / 2 + 0.04, wheelY + bodyH * 0.72, 0.15);
    lecternRoot.add(shelf);
  }

  if (acc.cupHolder && !isWaterTable) {
    const cup = createCupHolder();
    cup.position.set(-bodyW * 0.26, wheelY + bodyH * 0.61, 0.22);
    lecternRoot.add(cup);
  }

  // Rear Locking Compartment Door (+Z presenter side)
  if (acc.rearDoor && !isWaterTable && input.materialCategory !== 'acrylic') {
    const doorW = bodyW * 0.78;
    const doorH = bodyH * 0.86;
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(doorW, doorH, 0.05),
      input.materialCategory === 'wood' ? woodExtMat : mats.matteBlack
    );
    door.position.set(0, wheelY + bodyH * 0.48, bodyD * 0.36);
    door.castShadow = true;
    door.receiveShadow = true;
    lecternRoot.add(door);

    // Chrome flush lock handle
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.04), mats.chrome);
    handle.position.set(doorW * 0.36, wheelY + bodyH * 0.52, bodyD * 0.39);
    lecternRoot.add(handle);
  }

  // =========================================================================
  // 5. 3D SIGNAGE / BRANDING SYSTEM (Exact Podium-P Plaque / Standoffs / Dimensional / Wrap / Laser)
  // =========================================================================
  const brandingGroup = new THREE.Group();
  brandingGroup.position.set(0, brandY, brandZ);
  brandingGroup.rotation.y = Math.PI; // Faces -Z (Audience Front)
  lecternRoot.add(brandingGroup);

  const style = input.brandingStyle;
  if (!hasDigitalScreen && style !== 'none') {
    const plaqueW = Math.min(2.05, brandMaxW + 0.25);
    const plaqueH = Math.min(1.22, brandMaxH);

    // Backing Hardware / Plaques
    if (style === 'vinyl-magnetic') {
      const magMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45, metalness: 0.05 });
      disposables.push(magMat);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(plaqueW, plaqueH, 0.025), magMat);
      plate.position.set(0, 0, 0.018);
      plate.castShadow = true;
      plate.receiveShadow = true;
      brandingGroup.add(plate);
    } else if (style === 'vinyl-acrylic') {
      // Crystal-Clear Acrylic Plaque floating on 4 Brushed Chrome Standoffs (signature Podium Pros look!)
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
    } else if (style === 'vinyl-panel') {
      // Full-height Custom Graphic Panel Wrap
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
      const zOffset =
        style === 'vinyl-acrylic'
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
            style === 'dimensional' || style === 'laser-engraved' || style === 'vinyl-acrylic',
          laserMode: style === 'laser-engraved',
          maxAnisotropy: input.maxAnisotropy,
        },
        ({ texture, aspect }) => {
          disposables.push(texture);

          const maxW = style === 'vinyl-panel' ? fullPanelW * 0.78 : plaqueW * 0.76;
          const maxH = style === 'vinyl-panel' ? fullPanelH * 0.34 : plaqueH * 0.72;
          let lw = maxW;
          let lh = lw / aspect;
          if (lh > maxH) {
            lh = maxH;
            lw = lh * aspect;
          }

          const planeGeo = new THREE.PlaneGeometry(lw, lh);
          disposables.push(planeGeo);

          // Dimensional 3D Raised Depth + Cast Shadow Layers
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

            // Extruded metallic thickness layers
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

  // Exact 3D anchor coordinates cleanly spaced across distinct zones so pins never pile up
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
