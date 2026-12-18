import * as THREE from 'three';

export interface MaterialFactoryContext {
  isSoftwareGl: boolean;
  maxAnisotropy: number;
}

export interface WoodTextureCache {
  get(url: string, onLoad?: () => void): THREE.Texture | null;
  dispose(): void;
}

const BRUSHED_METAL_CANVAS_CACHE = new Map<
  string,
  { colorCanvas: HTMLCanvasElement; roughCanvas: HTMLCanvasElement }
>();
const KOMOTEX_CANVAS_CACHE = new Map<string, HTMLCanvasElement>();
const FALLBACK_WOOD_CANVAS_CACHE = new Map<string, HTMLCanvasElement>();
const HARDWOOD_CANVAS_CACHE = new Map<
  string,
  { colorCanvas: HTMLCanvasElement; bumpCanvas: HTMLCanvasElement }
>();
const LOGO_CANVAS_CACHE = new Map<
  string,
  { canvas: HTMLCanvasElement; aspect: number }
>();

/**
 * Procedural horizontal brushed aluminum albedo + roughness textures (cached backing canvases).
 */
function createBrushedMetalTextures(
  baseHex: string,
  grainStrength: number,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const cacheKey = `${baseHex}|${grainStrength}`;
  let pair = BRUSHED_METAL_CANVAS_CACHE.get(cacheKey);

  if (!pair) {
    const w = 256;
    const h = 256;

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = w;
    colorCanvas.height = h;
    const cctx = colorCanvas.getContext('2d')!;
    cctx.fillStyle = baseHex;
    cctx.fillRect(0, 0, w, h);

    // Subtle vertical sheen gradient
    const grad = cctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0.06)');
    grad.addColorStop(0.32, 'rgba(255,255,255,0.16)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.05)');
    grad.addColorStop(0.85, 'rgba(255,255,255,0.1)');
    grad.addColorStop(1, 'rgba(0,0,0,0.06)');
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, w, h);

    // Fine horizontal brushed striations
    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = w;
    roughCanvas.height = h;
    const rctx = roughCanvas.getContext('2d')!;
    rctx.fillStyle = '#484848';
    rctx.fillRect(0, 0, w, h);

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let y = 0; y < h; y++) {
      const v = rand();
      const alpha = v * grainStrength;
      cctx.fillStyle = v > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(15,20,30,${alpha * 0.8})`;
      cctx.fillRect(0, y, w, 1);

      const rv = Math.floor(55 + v * 58);
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.fillRect(0, y, w, 1);
    }

    pair = { colorCanvas, roughCanvas };
    BRUSHED_METAL_CANVAS_CACHE.set(cacheKey, pair);
  }

  const map = new THREE.CanvasTexture(pair.colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(pair.roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, roughnessMap };
}

/**
 * Procedural Komotex textured matte polymer micro-grain (fast ImageData + cached canvas).
 */
function createKomotexTexture(baseHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  let canvas = KOMOTEX_CANVAS_CACHE.get(baseHex);
  if (!canvas) {
    const size = 256;
    canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const clean = baseHex.replace('#', '');
    const br = parseInt(clean.slice(0, 2), 16) || 28;
    const bg = parseInt(clean.slice(2, 4), 16) || 31;
    const bb = parseInt(clean.slice(4, 6), 16) || 38;

    const img = ctx.createImageData(size, size);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = br;
      data[i + 1] = bg;
      data[i + 2] = bb;
      data[i + 3] = 255;
    }

    let seed = 4201;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 6500; i++) {
      const x = Math.floor(rand() * (size - 1));
      const y = Math.floor(rand() * (size - 1));
      const bright = rand() > 0.5;
      const delta = bright ? 15 : -18;
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const idx = ((y + dy) * size + (x + dx)) * 4;
          data[idx] = Math.max(0, Math.min(255, data[idx] + delta));
          data[idx + 1] = Math.max(0, Math.min(255, data[idx + 1] + delta));
          data[idx + 2] = Math.max(0, Math.min(255, data[idx + 2] + delta));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    KOMOTEX_CANVAS_CACHE.set(baseHex, canvas);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Procedural hardwood fallback texture (cached backing canvas).
 */
function createProceduralWoodTexture(baseHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  let canvas = FALLBACK_WOOD_CANVAS_CACHE.get(baseHex);
  if (!canvas) {
    const w = 256;
    const h = 256;
    canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);

    for (let x = 0; x < w; x += 2) {
      const wave = Math.sin(x * 0.12) * 0.5 + Math.sin(x * 0.38) * 0.3 + Math.cos(x * 0.06) * 0.2;
      ctx.fillStyle = wave > 0 ? `rgba(255,220,180,${wave * 0.07})` : `rgba(18,8,2,${-wave * 0.16})`;
      ctx.fillRect(x, 0, 2, h);
    }
    FALLBACK_WOOD_CANVAS_CACHE.set(baseHex, canvas);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export interface PodiumMaterialLibrary {
  matteBlack: THREE.MeshStandardMaterial;
  matteBlackExtrusion: THREE.MeshStandardMaterial;
  brushedSilverExtrusion: THREE.MeshPhysicalMaterial;
  silverGrooveDark: THREE.MeshStandardMaterial;
  brushedAluminumPanel: THREE.MeshPhysicalMaterial;
  matteBlackPanel: THREE.MeshStandardMaterial;
  komotexBlackPanel: THREE.MeshStandardMaterial;
  komotexGreyPanel: THREE.MeshStandardMaterial;
  frostedAcrylic: THREE.MeshPhysicalMaterial;
  clearAcrylic: THREE.MeshPhysicalMaterial;
  chrome: THREE.MeshStandardMaterial;
  darkRubber: THREE.MeshStandardMaterial;
  woodDefault: THREE.MeshPhysicalMaterial;
  createWoodMaterial(swatchHex: string, textureUrl?: string, onTextureReady?: () => void): THREE.MeshPhysicalMaterial;
  dispose(): void;
}

export function createPodiumMaterialLibrary(ctx: MaterialFactoryContext): PodiumMaterialLibrary {
  const ownedTextures: THREE.Texture[] = [];
  const ownedMaterials: THREE.Material[] = [];
  const woodMaterialCache = new Map<string, THREE.MeshPhysicalMaterial>();

  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMaterials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    ownedTextures.push(t);
    return t;
  };

  const brushedPanelTex = createBrushedMetalTextures('#ccd6e3', 0.18, ctx.maxAnisotropy);
  trackTex(brushedPanelTex.map);
  trackTex(brushedPanelTex.roughnessMap);

  const silverExtTex = createBrushedMetalTextures('#e8eff7', 0.09, ctx.maxAnisotropy);
  trackTex(silverExtTex.map);
  trackTex(silverExtTex.roughnessMap);

  const komoBlackTex = trackTex(createKomotexTexture('#1c1f26', ctx.maxAnisotropy));
  const komoGreyTex = trackTex(createKomotexTexture('#767f8c', ctx.maxAnisotropy));
  const defaultWoodTex = trackTex(createProceduralWoodTexture('#6b4428', ctx.maxAnisotropy));

  const matteBlack = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1b1e26',
      roughness: 0.54,
      metalness: 0.26,
      envMapIntensity: 1.05,
    })
  );

  const matteBlackExtrusion = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1f232d',
      roughness: 0.42,
      metalness: 0.44,
      envMapIntensity: 1.15,
    })
  );

  // Crisp bright satin anodized brushed silver extrusion matching real studio photos
  const brushedSilverExtrusion = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#eef3f9',
      map: silverExtTex.map,
      roughnessMap: silverExtTex.roughnessMap,
      roughness: 0.27,
      metalness: 0.68,
      clearcoat: 0.28,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.18,
    })
  );

  const silverGrooveDark = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#525e6f',
      roughness: 0.46,
      metalness: 0.62,
    })
  );

  const brushedAluminumPanel = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#d4dde9',
      map: brushedPanelTex.map,
      roughnessMap: brushedPanelTex.roughnessMap,
      roughness: 0.28,
      metalness: 0.72,
      clearcoat: 0.22,
      clearcoatRoughness: 0.26,
      envMapIntensity: 1.15,
    })
  );

  const matteBlackPanel = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#14171f',
      roughness: 0.65,
      metalness: 0.2,
      envMapIntensity: 0.9,
    })
  );

  const komotexBlackPanel = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#181b22',
      map: komoBlackTex,
      bumpMap: komoBlackTex,
      bumpScale: 0.01,
      roughness: 0.88,
      metalness: 0.06,
    })
  );

  const komotexGreyPanel = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#9aa4b2',
      map: komoGreyTex,
      bumpMap: komoGreyTex,
      bumpScale: 0.01,
      roughness: 0.84,
      metalness: 0.06,
    })
  );

  const frostedAcrylic = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#d8e7f6',
      transmission: ctx.isSoftwareGl ? 0 : 0.66,
      transparent: true,
      opacity: ctx.isSoftwareGl ? 0.56 : 0.88,
      roughness: 0.34,
      metalness: 0.02,
      ior: 1.49,
      thickness: 0.14,
      clearcoat: 0.3,
      clearcoatRoughness: 0.28,
      envMapIntensity: 1.12,
      depthWrite: false,
    })
  );

  const clearAcrylic = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#eef6ff',
      transmission: ctx.isSoftwareGl ? 0 : 0.9,
      transparent: true,
      opacity: ctx.isSoftwareGl ? 0.34 : 1,
      roughness: 0.05,
      metalness: 0.02,
      ior: 1.49,
      reflectivity: 0.9,
      thickness: 0.22,
      attenuationColor: new THREE.Color('#d8ecff'),
      attenuationDistance: 4.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.35,
      depthWrite: false,
    })
  );

  const chrome = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#e5ebf2',
      roughness: 0.14,
      metalness: 0.96,
    })
  );

  const darkRubber = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#202226',
      roughness: 0.92,
      metalness: 0.05,
    })
  );

  const woodDefault = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#7a5233',
      map: defaultWoodTex,
      roughness: 0.48,
      metalness: 0.04,
      clearcoat: 0.28,
      clearcoatRoughness: 0.35,
    })
  );

interface WoodStainPalette {
  base: [number, number, number];
  dark: [number, number, number];
  light: [number, number, number];
  poreStrength: number;
  ringContrast: number;
}

const WOOD_STAIN_PALETTES: Record<string, WoodStainPalette> = {
  'finish-black': {
    base: [32, 33, 37],
    dark: [17, 18, 21],
    light: [48, 50, 56],
    poreStrength: 0.18,
    ringContrast: 0.25,
  },
  'finish-brown-cherry': {
    base: [116, 60, 38],
    dark: [74, 34, 19],
    light: [146, 84, 56],
    poreStrength: 0.24,
    ringContrast: 0.42,
  },
  'finish-brown-mahogany': {
    base: [74, 42, 31],
    dark: [42, 21, 15],
    light: [102, 62, 46],
    poreStrength: 0.28,
    ringContrast: 0.4,
  },
  'finish-clear-maple': {
    base: [208, 188, 159],
    dark: [176, 150, 118],
    light: [226, 211, 188],
    poreStrength: 0.16,
    ringContrast: 0.34,
  },
  'finish-golden-oak-only': {
    base: [158, 116, 68],
    dark: [108, 74, 38],
    light: [188, 146, 94],
    poreStrength: 0.38,
    ringContrast: 0.56,
  },
  'finish-gunstock-walnut': {
    base: [96, 68, 47],
    dark: [58, 38, 24],
    light: [126, 92, 66],
    poreStrength: 0.3,
    ringContrast: 0.48,
  },
  'finish-pecan': {
    base: [138, 94, 58],
    dark: [94, 59, 32],
    light: [168, 120, 80],
    poreStrength: 0.32,
    ringContrast: 0.5,
  },
  'finish-regency-mahogany': {
    base: [92, 32, 26],
    dark: [52, 15, 12],
    light: [124, 48, 39],
    poreStrength: 0.26,
    ringContrast: 0.42,
  },
  'finish-rosewood': {
    base: [64, 30, 25],
    dark: [32, 13, 11],
    light: [94, 48, 39],
    poreStrength: 0.28,
    ringContrast: 0.5,
  },
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [96, 68, 47];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function resolveWoodPalette(swatchHex: string, textureUrl?: string): WoodStainPalette {
  if (textureUrl) {
    for (const [key, pal] of Object.entries(WOOD_STAIN_PALETTES)) {
      if (textureUrl.toLowerCase().includes(key)) return pal;
    }
  }
  const [r, g, b] = hexToRgb(swatchHex || '#5b3f2b');
  return {
    base: [r, g, b],
    dark: [Math.round(r * 0.58), Math.round(g * 0.54), Math.round(b * 0.5)],
    light: [
      Math.min(255, Math.round(r * 1.22 + 10)),
      Math.min(255, Math.round(g * 1.2 + 8)),
      Math.min(255, Math.round(b * 1.16 + 6)),
    ],
    poreStrength: 0.28,
    ringContrast: 0.45,
  };
}

/**
 * High-speed 512x512 procedural satin hardwood PBR albedo + pore bump map (module-cached).
 * Renders crisp architectural vertical veneer planks with organic cathedral grain,
 * fine fibrous wood pores, and zero main-thread stutter.
 */
function createProceduralHardwoodPBR(
  cacheKey: string,
  palette: WoodStainPalette,
  maxAnisotropy: number,
  seedOffset = 0
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  let pair = HARDWOOD_CANVAS_CACHE.get(cacheKey);

  if (!pair) {
    const w = 512;
    const h = 512;

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = w;
    colorCanvas.height = h;
    const cctx = colorCanvas.getContext('2d')!;
    const cImg = cctx.createImageData(w, h);
    const cData = cImg.data;

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = w;
    bumpCanvas.height = h;
    const bctx = bumpCanvas.getContext('2d')!;
    const bImg = bctx.createImageData(w, h);
    const bData = bImg.data;

    // Book-matched architectural veneer plank definitions (4 subtle vertical planks)
    const plankCount = 4;
    const plankW = w / plankCount;
    const plankSeeds = [
      { tone: 0.97, cx: 0.44, cy: 0.36, freq: 11.5 * Math.PI, phase: 0.7 + seedOffset },
      { tone: 1.02, cx: 0.56, cy: 0.64, freq: 13.0 * Math.PI, phase: 2.3 + seedOffset },
      { tone: 0.99, cx: 0.48, cy: 0.42, freq: 12.2 * Math.PI, phase: 4.1 + seedOffset },
      { tone: 1.01, cx: 0.52, cy: 0.58, freq: 11.8 * Math.PI, phase: 5.5 + seedOffset },
    ];

    // Ultra-fast integer bit-hash (replaces per-pixel Math.sin hash)
    const seedInt = (seedOffset * 7919) | 0;
    const fastHash = (x: number, y: number) => {
      let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + seedInt) | 0;
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) * 2.3283064365386963e-10;
    };

    const colFiber = new Float32Array(w);
    const colLocalX = new Float32Array(w);
    const colPlankIdx = new Uint8Array(w);
    const colSeamShade = new Float32Array(w);
    for (let x = 0; x < w; x++) {
      colFiber[x] =
        Math.sin(x * 0.42 + seedOffset) * 0.35 +
        Math.sin(x * 1.26 + seedOffset * 2.1) * 0.25 +
        (fastHash(x, 1) - 0.5) * 0.55;
      const pIdx = Math.min(plankCount - 1, (x / plankW) | 0);
      colPlankIdx[x] = pIdx;
      const lx = (x - pIdx * plankW) / plankW;
      colLocalX[x] = lx;
      const edgeDist = Math.min(lx, 1 - lx) * plankW;
      colSeamShade[x] = edgeDist < 1.2 ? 0.9 : 1.0;
    }

    const [br, bg, bb] = palette.base;
    const [dr, dg, db] = palette.dark;
    const [lr, lg, lb] = palette.light;
    const TWO_PI = Math.PI * 2;

    for (let y = 0; y < h; y++) {
      const ny = y / h;
      const yWave = Math.sin(ny * TWO_PI + seedOffset) * 0.045 + Math.sin(ny * Math.PI * 6 + 1.4) * 0.015;
      const nyTwoPi = ny * TWO_PI;
      const nySixPi = ny * Math.PI * 6;
      const py = y >> 2;

      for (let x = 0; x < w; x++) {
        const p = plankSeeds[colPlankIdx[x]];
        const localX = colLocalX[x];

        // Elongated cathedral arch grain (100% vertically periodic so tall cabinets tile with zero seam)
        const dx = (localX - p.cx) * 2.4 + yWave;
        const dy = Math.sin((ny - p.cy) * Math.PI) * 0.42;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const warp =
          Math.sin(nyTwoPi + localX * TWO_PI + p.phase) * 0.08 +
          Math.sin(nySixPi + p.phase) * 0.025;
        const g0 = 0.5 + 0.5 * Math.sin((dist + warp) * p.freq);
        const grain = g0 * g0;

        // Fine open wood pores (vertical micro-streaks)
        const fiber = colFiber[x];
        const porePulse = fastHash(x, py);
        const isPore = porePulse > 0.91 ? (porePulse - 0.91) * 9.0 : 0;

        const t = (grain - 0.5) * palette.ringContrast + fiber * 0.08;
        let r: number;
        let g: number;
        let b: number;
        if (t < 0) {
          const k = -t * 1.45 > 1 ? 1 : -t * 1.45;
          r = br + (dr - br) * k;
          g = bg + (dg - bg) * k;
          b = bb + (db - bb) * k;
        } else {
          const k = t * 1.25 > 1 ? 1 : t * 1.25;
          r = br + (lr - br) * k;
          g = bg + (lg - bg) * k;
          b = bb + (lb - bb) * k;
        }

        const shade = p.tone * colSeamShade[x] * (1 - isPore * palette.poreStrength);
        const idx = (y * w + x) * 4;
        const cr = (r * shade + 0.5) | 0;
        const cg = (g * shade + 0.5) | 0;
        const cb = (b * shade + 0.5) | 0;
        cData[idx] = cr < 0 ? 0 : cr > 255 ? 255 : cr;
        cData[idx + 1] = cg < 0 ? 0 : cg > 255 ? 255 : cg;
        cData[idx + 2] = cb < 0 ? 0 : cb > 255 ? 255 : cb;
        cData[idx + 3] = 255;

        const bump = (138 + grain * 18 + fiber * 10 - isPore * 62 + 0.5) | 0;
        const bv = bump < 0 ? 0 : bump > 255 ? 255 : bump;
        bData[idx] = bv;
        bData[idx + 1] = bv;
        bData[idx + 2] = bv;
        bData[idx + 3] = 255;
      }
    }

    cctx.putImageData(cImg, 0, 0);
    bctx.putImageData(bImg, 0, 0);
    pair = { colorCanvas, bumpCanvas };
    HARDWOOD_CANVAS_CACHE.set(cacheKey, pair);
  }

  const map = new THREE.CanvasTexture(pair.colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(pair.bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

  const createWoodMaterial = (
    swatchHex: string,
    textureUrl?: string,
    _onTextureReady?: () => void
  ): THREE.MeshPhysicalMaterial => {
    const key = `${swatchHex}|${textureUrl || ''}`;
    const cached = woodMaterialCache.get(key);
    if (cached) return cached;

    const palette = resolveWoodPalette(swatchHex, textureUrl);
    const seed = key.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 17;
    const { map, bumpMap } = createProceduralHardwoodPBR(key, palette, ctx.maxAnisotropy, seed);
    trackTex(map);
    trackTex(bumpMap);

    const mat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        map,
        bumpMap,
        bumpScale: 0.014,
        roughness: 0.44,
        metalness: 0.02,
        clearcoat: 0.16,
        clearcoatRoughness: 0.4,
      })
    );
    woodMaterialCache.set(key, mat);
    return mat;
  };

  return {
    matteBlack,
    matteBlackExtrusion,
    brushedSilverExtrusion,
    silverGrooveDark,
    brushedAluminumPanel,
    matteBlackPanel,
    komotexBlackPanel,
    komotexGreyPanel,
    frostedAcrylic,
    clearAcrylic,
    chrome,
    darkRubber,
    woodDefault,
    createWoodMaterial,
    dispose() {
      ownedMaterials.forEach((m) => m.dispose());
      ownedTextures.forEach((t) => t.dispose());
    },
  };
}

/**
 * Loads a user-uploaded JPEG/PNG logo into a crisp Three.js CanvasTexture.
 * Automatically removes uniform white JPEG backgrounds when requested so logos
 * mount cleanly onto brushed aluminum, matte black, frosted, and wood panels.
 */
export function buildLogoCanvasTexture(
  logoUrl: string,
  options: {
    removeWhiteBg: boolean;
    laserMode: boolean;
    maxAnisotropy: number;
  },
  onReady: (result: { texture: THREE.CanvasTexture; aspect: number }) => void
): () => void {
  const makeTex = (canvas: HTMLCanvasElement) => {
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = options.maxAnisotropy;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    return texture;
  };

  const cacheKey = `${logoUrl}|${options.removeWhiteBg ? 1 : 0}|${options.laserMode ? 1 : 0}`;
  const cached = LOGO_CANVAS_CACHE.get(cacheKey);
  if (cached) {
    // Instant zero-flicker synchronous hit (skips Image decode & pixel scan completely)
    onReady({ texture: makeTex(cached.canvas), aspect: cached.aspect });
    return () => {};
  }

  let cancelled = false;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (cancelled) return;
    const natW = img.naturalWidth || 512;
    const natH = img.naturalHeight || 512;
    const maxDim = 768;
    const scale = Math.min(1, maxDim / Math.max(natW, natH));
    const w = Math.max(32, Math.round(natW * scale));
    const h = Math.max(32, Math.round(natH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, w, h);

    if (options.removeWhiteBg || options.laserMode) {
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;

      // Detect whether image has a uniform near-white rectangular backdrop
      const sampleIdx = [
        0,
        (w - 1) * 4,
        (h - 1) * w * 4,
        ((h - 1) * w + (w - 1)) * 4,
      ];
      let whiteCorners = 0;
      for (const idx of sampleIdx) {
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];
        if (a > 240 && r > 235 && g > 235 && b > 235) whiteCorners++;
      }
      const stripWhite = options.removeWhiteBg && whiteCorners >= 3;

      if (stripWhite || options.laserMode) {
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a === 0) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          if (stripWhite) {
            const lum = (r + g + b) / 3;
            const sat = Math.max(r, g, b) - Math.min(r, g, b);
            if (lum > 242 && sat < 18) {
              data[i + 3] = 0;
              continue;
            } else if (lum > 224 && sat < 24) {
              const fade = (242 - lum) / 18;
              data[i + 3] = Math.round(a * Math.max(0, Math.min(1, fade)));
            }
          }

          if (options.laserMode && data[i + 3] > 0) {
            // Etched silver/charcoal metallic tone
            const lum = Math.round(r * 0.299 + g * 0.587 + b * 0.114);
            const etched = Math.round(92 + (lum / 255) * 90);
            data[i] = etched;
            data[i + 1] = etched + 3;
            data[i + 2] = etched + 6;
            data[i + 3] = Math.round(data[i + 3] * 0.78);
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }
    }

    const aspect = natW / natH;
    if (LOGO_CANVAS_CACHE.size >= 16) {
      const oldestKey = LOGO_CANVAS_CACHE.keys().next().value;
      if (oldestKey) LOGO_CANVAS_CACHE.delete(oldestKey);
    }
    LOGO_CANVAS_CACHE.set(cacheKey, { canvas, aspect });

    onReady({ texture: makeTex(canvas), aspect });
  };
  img.src = logoUrl;

  return () => {
    cancelled = true;
  };
}

/**
 * Generates an illuminated 4K vertical digital display canvas for Digital Display podiums
 * (CS2 Digital / H2W Digital), automatically featuring the uploaded client logo if provided.
 */
export interface DigitalScreenController {
  cancel: () => void;
  updateTransform: (logoScale: number, logoOffsetY: number) => void;
}

export function buildDigitalScreenTexture(
  productName: string,
  logoUrl: string | null,
  maxAnisotropy: number,
  onReady: (texture: THREE.CanvasTexture) => void,
  logoScale = 1,
  logoOffsetY = 0
): DigitalScreenController {
  let cancelled = false;
  let currentScale = logoScale;
  let currentOffsetY = logoOffsetY;
  let loadedLogoImg: HTMLImageElement | undefined;
  let texture: THREE.CanvasTexture | null = null;
  let readyFired = false;

  const w = 640;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const drawBase = (logoImg?: HTMLImageElement) => {
    if (cancelled) return;
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0c162d');
    bg.addColorStop(0.5, '#132a52');
    bg.addColorStop(1, '#0b1224');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle architectural accent glow
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, 20, w * 0.5, h * 0.44, w * 0.65);
    glow.addColorStop(0, 'rgba(36, 144, 227, 0.32)');
    glow.addColorStop(1, 'rgba(36, 144, 227, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Top bar accent
    ctx.fillStyle = '#2490E3';
    ctx.fillRect(56, 72, 92, 6);

    ctx.fillStyle = 'rgba(248, 249, 250, 0.72)';
    ctx.font = '600 22px Montserrat, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('4K COMMERCIAL DIGITAL DISPLAY', 56, 118);

    if (logoImg) {
      // Render white frosted badge & centered logo with live size & vertical height adjustments
      const clampedScale = Math.max(0.55, Math.min(1.45, currentScale));
      const clampedOffset = Math.max(-1, Math.min(1, currentOffsetY));
      const boxW = Math.min(w * 0.88, w * 0.74 * Math.min(1.15, 0.85 + clampedScale * 0.22));
      const boxH = Math.min(h * 0.46, h * 0.34 * Math.min(1.22, 0.8 + clampedScale * 0.26));
      const bx = (w - boxW) / 2;
      // Note: positive logoOffsetY moves UP (smaller canvas y)
      const baseCenterY = h * 0.45 - clampedOffset * 135;
      const by = Math.max(150, Math.min(h - 190 - boxH, baseCenterY - boxH / 2));

      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 24);
      ctx.fill();

      const baseScale = Math.min((boxW - 64) / logoImg.naturalWidth, (boxH - 64) / logoImg.naturalHeight);
      const finalScale = Math.min(
        baseScale * Math.min(1.3, clampedScale),
        (boxW - 24) / logoImg.naturalWidth,
        (boxH - 24) / logoImg.naturalHeight
      );
      const dw = logoImg.naturalWidth * finalScale;
      const dh = logoImg.naturalHeight * finalScale;
      ctx.drawImage(logoImg, bx + (boxW - dw) / 2, by + (boxH - dh) / 2, dw, dh);
    } else {
      // Clean editorial event graphic placeholder
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.strokeRect(56, 260, w - 112, 340);

      ctx.fillStyle = '#F8F9FA';
      ctx.font = '700 44px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('YOUR BRAND', w / 2, 415);
      ctx.fillStyle = '#2490E3';
      ctx.font = '600 26px Montserrat, sans-serif';
      ctx.fillText('LIVE ON STAGE', w / 2, 466);
    }

    ctx.fillStyle = 'rgba(248, 249, 250, 0.85)';
    ctx.font = '600 24px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(productName.toUpperCase(), w / 2, h - 132);

    ctx.fillStyle = 'rgba(248, 249, 250, 0.45)';
    ctx.font = '500 18px Montserrat, sans-serif';
    ctx.fillText('HDMI / USB-C PLUG & PLAY SIGNAGE', w / 2, h - 92);

    if (!texture) {
      texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = maxAnisotropy;
    }
    texture.needsUpdate = true;
    if (!readyFired) {
      readyFired = true;
      onReady(texture);
    }
  };

  if (logoUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedLogoImg = img;
      drawBase(img);
    };
    img.onerror = () => drawBase();
    img.src = logoUrl;
  } else {
    drawBase();
  }

  return {
    cancel: () => {
      cancelled = true;
    },
    updateTransform: (nextScale: number, nextOffsetY: number) => {
      currentScale = nextScale;
      currentOffsetY = nextOffsetY;
      if (loadedLogoImg && !cancelled) {
        drawBase(loadedLogoImg);
      }
    },
  };
}
