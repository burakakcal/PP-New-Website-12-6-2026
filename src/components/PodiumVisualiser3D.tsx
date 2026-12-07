import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Box, Camera, Check, ChevronLeft, ChevronRight, Download, Image as ImageIcon, Plus, RotateCcw } from 'lucide-react';
import type { ProductRealPhoto } from '../lib/productPhotos';
import {
  buildPodium3D,
  type ActiveAccessories3D,
  type AnchorPoints3D,
  type BrandingStyleId,
  type ExtrusionId,
  type PanelKind,
} from './visualiser/podiumGeometryBuilder';
import { createPodiumMaterialLibrary, type PodiumMaterialLibrary } from './visualiser/podiumMaterials';

export type VisualiserView = 'front' | 'top' | 'back';

export interface PanelOption {
  id: string;
  label: string;
  kind: PanelKind;
  swatchColor: string;
  textureImg?: string;
  optionSku?: string;
  deltaCad: number;
}

export interface ExtrusionOption {
  id: ExtrusionId;
  label: string;
  color: string;
  accent: string;
  deltaCad: number;
}

export interface VisualHotspot {
  id: string;
  optionName: string;
  shortLabel: string;
  optionSku: string;
  category: 'mic' | 'light' | 'power' | 'shelf' | 'door' | 'wheels' | 'case' | 'branding';
  view: VisualiserView;
  x: number;
  y: number;
  priceCad: number;
  included: boolean;
  detail: string;
}

export type { BrandingStyleId, ExtrusionId, PanelKind };

interface PodiumVisualiser3DProps {
  sku: string;
  productName: string;
  productImageUrl: string;
  productPhotos?: ProductRealPhoto[];
  materialCategory: 'aluminum' | 'wood' | 'acrylic';
  view: VisualiserView;
  onViewChange: (v: VisualiserView) => void;
  frontPanel: PanelOption;
  extrusion: ExtrusionOption;
  brandingStyle: BrandingStyleId;
  logoDataUrl: string | null;
  hotspots: VisualHotspot[];
  selectedAccessoryIds: string[];
  showHotspots: boolean;
  activeStep?: number;
  onHotspotClick: (hs: VisualHotspot) => void;
  onRegisterExport?: (fn: () => string | null) => void;
}

const _camPosTarget = new THREE.Vector3();
const _orbitTarget = new THREE.Vector3();
const _projVec = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowPlane(): THREE.Mesh {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 14, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(16, 17, 42, 0.36)');
  grad.addColorStop(0.55, 'rgba(16, 17, 42, 0.14)');
  grad.addColorStop(1, 'rgba(16, 17, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.8), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.004;
  return mesh;
}

function getCameraPreset(view: VisualiserView, podiumHeight: number): { pos: [number, number, number]; target: [number, number, number] } {
  const midY = podiumHeight * 0.5;
  if (view === 'back') {
    return { pos: [5.4, midY + 2.2, 9.4], target: [0, midY, 0] };
  }
  if (view === 'top') {
    return { pos: [0.1, podiumHeight + 6.4, 3.2], target: [0, podiumHeight - 0.3, 0] };
  }
  // Commercial 3/4 Front Studio Hero Perspective (-Z faces audience, comfortable ~72% vertical frame)
  return { pos: [-4.1, midY + 0.95, -10.5], target: [0, midY, 0] };
}

function computeActiveAccessories3D(
  hotspots: VisualHotspot[],
  selectedIds: string[]
): ActiveAccessories3D {
  const active = hotspots.filter((h) => h.included || selectedIds.includes(h.id));
  const labels = active.map((h) => `${h.shortLabel} ${h.optionName}`.toLowerCase());

  const hasDualMic = labels.some((l) => l.includes('dual') || l.includes('2 ') || l.includes('two'));
  const hasGooseneck = labels.some(
    (l) => l.includes('gooseneck') || (l.includes('mic') && !l.includes('wireless') && !l.includes('mount only'))
  );
  const hasXlr = labels.some((l) => l.includes('xlr') || l.includes('shock'));
  const hasWireless = labels.some((l) => l.includes('wireless') || l.includes('sennheiser') || l.includes('handheld'));
  const hasLed = labels.some((l) => l.includes('light') || l.includes('led') || l.includes('lamp'));
  const hasPower = labels.some((l) => l.includes('power') || l.includes('usb') || l.includes('hdmi') || l.includes('grommet'));
  const hasSideShelf = labels.some((l) => l.includes('shelf') || l.includes('side') || l.includes('tray'));
  const hasCup = labels.some((l) => l.includes('cup') || l.includes('water') || l.includes('glass'));
  const hasDoor = labels.some((l) => l.includes('door') || l.includes('lock') || l.includes('cabinet'));
  const hasCasters = labels.some((l) => l.includes('caster') || l.includes('wheel'));

  return {
    gooseneckCount: hasGooseneck ? (hasDualMic ? 2 : 1) : 0,
    xlrMountCount: hasXlr ? (hasDualMic ? 2 : 1) : 0,
    wirelessMic: hasWireless,
    ledLight: hasLed,
    powerModule: hasPower,
    sideShelf: hasSideShelf,
    cupHolder: hasCup,
    rearDoor: hasDoor,
    lockingCasters: hasCasters,
  };
}

interface ProjectedPin {
  hotspot: VisualHotspot;
  xPct: number;
  yPct: number;
  visible: boolean;
}

export const PodiumVisualiser3D: React.FC<PodiumVisualiser3DProps> = ({
  sku,
  productName,
  productImageUrl,
  productPhotos,
  materialCategory,
  view,
  onViewChange,
  frontPanel,
  extrusion,
  brandingStyle,
  logoDataUrl,
  hotspots,
  selectedAccessoryIds,
  showHotspots,
  activeStep,
  onHotspotClick,
  onRegisterExport,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [stageMode, setStageMode] = useState<'3d' | 'photo'>('3d');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [projectedPins, setProjectedPins] = useState<ProjectedPin[]>([]);
  const hasMountedConfigEffectRef = useRef(false);

  const galleryPhotos: ProductRealPhoto[] =
    productPhotos && productPhotos.length > 0
      ? productPhotos
      : [{ url: productImageUrl, caption: `${productName} — Studio Photo`, kind: 'studio' }];

  const safePhotoIdx = Math.min(activePhotoIdx, Math.max(0, galleryPhotos.length - 1));
  const currentPhoto = galleryPhotos[safePhotoIdx] || galleryPhotos[0];

  useEffect(() => {
    setActivePhotoIdx(0);
  }, [sku]);

  // Whenever the user advances/changes steps or modifies ANY configuration option,
  // automatically return from static photo gallery back to the live 3D render!
  const accessoryKey = selectedAccessoryIds.join('|');
  useEffect(() => {
    if (!hasMountedConfigEffectRef.current) {
      hasMountedConfigEffectRef.current = true;
      return;
    }
    setStageMode('3d');
    runtimeRef.current?.requestRender();
  }, [
    activeStep,
    sku,
    frontPanel.id,
    frontPanel.kind,
    frontPanel.swatchColor,
    extrusion.id,
    brandingStyle,
    logoDataUrl,
    accessoryKey,
  ]);

  // Persistent Three.js runtime refs (stable across React prop updates)
  const runtimeRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    mats: PodiumMaterialLibrary;
    isSoftwareGl: boolean;
    podiumHolder: THREE.Group;
    currentDispose: (() => void) | null;
    anchors: AnchorPoints3D | null;
    podiumHeight: number;
    animatingCamera: boolean;
    requestRender: () => void;
    projectHotspotsNow: () => void;
  } | null>(null);

  // Keep latest hotspot list in ref for projection without tearing down WebGL
  const hotspotsRef = useRef(hotspots);
  hotspotsRef.current = hotspots;
  const showHotspotsRef = useRef(showHotspots);
  showHotspotsRef.current = showHotspots;

  // 1. Initialize WebGLRenderer, RoomEnvironment, Studio Lighting & OrbitControls ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 560;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F3F6FA');
    scene.fog = new THREE.Fog('#F3F6FA', 24, 52);

    // Mandatory Studio Reflection Environment (zero external HDR fetches)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    const initialPreset = getCameraPreset('front', 5.0);
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 4.5;
    controls.maxDistance = 20;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.target.set(...initialPreset.target);
    controls.update();

    // Commercial 3-Point Product Studio Lighting (Crisp Key + Soft Cool Fill + Sculpting Rim)
    const hemi = new THREE.HemisphereLight('#ffffff', '#d8e2ee', 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fffaf2', 1.55);
    keyLight.position.set(-5.8, 9.8, -6.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#e2efff', 0.84);
    rimLight.position.set(6.8, 6.8, 7.6);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#f8fbff', 0.68);
    fillLight.position.set(5.4, 5.2, -6.5);
    scene.add(fillLight);

    // Ground Contact Shadow Plane (prevents floating)
    const shadowPlane = createContactShadowPlane();
    scene.add(shadowPlane);

    const podiumHolder = new THREE.Group();
    scene.add(podiumHolder);

    const mats = createPodiumMaterialLibrary({
      isSoftwareGl,
      maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    });

    // On-demand render scheduler with Software-WebGL fence pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    const projectHotspotsNow = () => {
      const rt = runtimeRef.current;
      if (!rt || !rt.anchors || !showHotspotsRef.current) {
        setProjectedPins([]);
        return;
      }
      const nextPins: ProjectedPin[] = [];
      const seenOffsets: Record<string, number> = {};

      for (const hs of hotspotsRef.current) {
        const baseAnchor =
          hs.category === 'mic'
            ? (seenOffsets.mic || 0) % 2 === 1
              ? rt.anchors.micLeft
              : rt.anchors.mic
            : hs.category === 'light'
              ? rt.anchors.light
              : hs.category === 'power'
                ? rt.anchors.power
                : hs.category === 'shelf'
                  ? rt.anchors.shelf
                  : hs.category === 'door'
                    ? rt.anchors.door
                    : hs.category === 'wheels' || hs.category === 'case'
                      ? rt.anchors.wheels
                      : rt.anchors.branding;

        const idx = seenOffsets[hs.category] || 0;
        seenOffsets[hs.category] = idx + 1;

        _projVec.copy(baseAnchor);
        // Gentle spread if multiple accessories share a category
        if (idx > 0 && hs.category !== 'mic') {
          _projVec.x += (idx % 2 === 1 ? 0.35 : -0.35) * Math.ceil(idx / 2);
          _projVec.y += idx * 0.14;
        }

        _projVec.project(camera);
        const visible = _projVec.z >= -1 && _projVec.z <= 1;
        const xPct = (_projVec.x * 0.5 + 0.5) * 100;
        const yPct = (-_projVec.y * 0.5 + 0.5) * 100;

        if (visible && xPct > 5 && xPct < 95 && yPct > 6 && yPct < 90) {
          nextPins.push({ hotspot: hs, xPct, yPct, visible: true });
        }
      }
      setProjectedPins(nextPins);
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 60);
        return;
      }
      gl.flush();
      const poll = () => {
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        const rt = runtimeRef.current;
        let stillMoving = false;
        if (rt && rt.animatingCamera) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPosTarget.x, 7.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPosTarget.y, 7.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPosTarget.z, 7.5, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _orbitTarget.x, 7.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _orbitTarget.y, 7.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _orbitTarget.z, 7.5, dt);

          if (
            camera.position.distanceTo(_camPosTarget) < 0.03 &&
            controls.target.distanceTo(_orbitTarget) < 0.02
          ) {
            camera.position.copy(_camPosTarget);
            controls.target.copy(_orbitTarget);
            rt.animatingCamera = false;
          } else {
            stillMoving = true;
          }
        }

        const damped = controls.update();
        if (damped && !isSoftwareGl) stillMoving = true;

        renderer.render(scene, camera);
        projectHotspotsNow();

        const done = () => {
          renderBusy = false;
          if (renderDirty || stillMoving) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    // Cancel scripted camera animation if the user grabs & orbits manually
    const onControlStart = () => {
      if (runtimeRef.current) runtimeRef.current.animatingCamera = false;
    };
    const onControlChange = () => requestRender();
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    runtimeRef.current = {
      renderer,
      scene,
      camera,
      controls,
      mats,
      isSoftwareGl,
      podiumHolder,
      currentDispose: null,
      anchors: null,
      podiumHeight: 5.0,
      animatingCamera: false,
      requestRender,
      projectHotspotsNow,
    };

    if (onRegisterExport) {
      onRegisterExport(() => {
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL('image/png');
      });
    }

    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      runtimeRef.current?.currentDispose?.();
      mats.dispose();
      envTex.dispose();
      (shadowPlane.material as THREE.MeshBasicMaterial).map?.dispose();
      (shadowPlane.material as THREE.MeshBasicMaterial).dispose();
      shadowPlane.geometry.dispose();
      renderer.dispose();
      runtimeRef.current = null;
    };
  }, []);

  // 2. Rebuild 3D Podium Geometry whenever model, panel, extrusion, branding, logo, or accessories change
  useEffect(() => {
    const rt = runtimeRef.current;
    if (!rt) return;

    rt.currentDispose?.();
    rt.podiumHolder.clear();

    const activeAcc = computeActiveAccessories3D(hotspots, selectedAccessoryIds);
    const built = buildPodium3D(
      {
        sku,
        productName,
        materialCategory,
        panelKind: frontPanel.kind,
        panelSwatchColor: frontPanel.swatchColor,
        panelTextureUrl: frontPanel.textureImg,
        extrusionId: extrusion.id,
        brandingStyle,
        logoDataUrl,
        accessories: activeAcc,
        maxAnisotropy: rt.renderer.capabilities.getMaxAnisotropy(),
        onAsyncTextureReady: () => rt.requestRender(),
      },
      rt.mats
    );

    rt.podiumHolder.add(built.group);
    rt.currentDispose = built.dispose;
    rt.anchors = built.anchors;
    rt.podiumHeight = built.height;

    rt.requestRender();
  }, [
    sku,
    productName,
    materialCategory,
    frontPanel.id,
    frontPanel.kind,
    frontPanel.swatchColor,
    frontPanel.textureImg,
    extrusion.id,
    brandingStyle,
    logoDataUrl,
    hotspots,
    selectedAccessoryIds,
  ]);

  // 3. Smoothly damp camera when switching Front / Top / Back views
  useEffect(() => {
    const rt = runtimeRef.current;
    if (!rt) return;
    const preset = getCameraPreset(view, rt.podiumHeight);
    _camPosTarget.set(...preset.pos);
    _orbitTarget.set(...preset.target);
    rt.animatingCamera = true;
    rt.requestRender();
  }, [view, sku]);

  // Re-project hotspots whenever Step 4 toggles showHotspots
  useEffect(() => {
    runtimeRef.current?.projectHotspotsNow();
  }, [showHotspots, selectedAccessoryIds]);

  const handleResetOrbit = () => {
    const rt = runtimeRef.current;
    if (!rt) return;
    const preset = getCameraPreset(view, rt.podiumHeight);
    _camPosTarget.set(...preset.pos);
    _orbitTarget.set(...preset.target);
    rt.animatingCamera = true;
    rt.requestRender();
  };

  const handleDownloadPng = () => {
    const rt = runtimeRef.current;
    if (!rt) return;
    rt.renderer.render(rt.scene, rt.camera);
    const dataUrl = rt.renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `podium-pros-${sku.toLowerCase()}-${view}.png`;
    a.click();
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Main 3D & Studio Photo Visualiser Stage */}
      <div className="relative bg-[#F3F6FA] pp-radius border border-[#D8E0EA] overflow-hidden shadow-sm">
        {/* Top Minimal Header Strip (Solid/RGBA, NO backdrop-blur over WebGL) */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-white/95 border-b border-[#D8E0EA]/80">
          <div className="min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#136EB4] block">
              {sku} · {stageMode === '3d' ? 'Interactive 3D Visualiser' : 'Studio Product Photo'}
            </span>
            <span className="text-xs font-semibold text-[#10112A] truncate block">
              {frontPanel.label} · {extrusion.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* 3D / Studio Photo Mode Toggle */}
            <div className="inline-flex rounded-lg border border-[#D8E0EA] bg-[#EEF2F6] p-0.5">
              <button
                type="button"
                onClick={() => setStageMode('3d')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  stageMode === '3d'
                    ? 'bg-[#10112A] text-white'
                    : 'text-[#10112A]/75 hover:text-[#10112A]'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                3D Live
              </button>
              <button
                type="button"
                onClick={() => setStageMode('photo')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  stageMode === 'photo'
                    ? 'bg-[#10112A] text-white'
                    : 'text-[#10112A]/75 hover:text-[#10112A]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Real Photos ({galleryPhotos.length})
              </button>
            </div>

            {stageMode === '3d' && (
              <>
                <button
                  type="button"
                  onClick={handleResetOrbit}
                  title="Reset camera angle"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white border border-[#D8E0EA] text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  title="Download configured PNG mockup"
                  className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-white border border-[#D8E0EA] text-xs font-semibold text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Save PNG</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Viewport Container (Isolated WebGL Mount) */}
        <div className="relative h-[460px] sm:h-[520px] w-full bg-[#F3F6FA] select-none">
          {/* Dedicated Empty Ref Container for WebGLRenderer */}
          <div
            ref={mountRef}
            className={`absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing ${
              stageMode === 'photo' ? 'invisible pointer-events-none' : ''
            }`}
          />

          {/* Authentic Real Studio & Venue Photo Gallery Viewer */}
          {stageMode === 'photo' && currentPhoto && (
            <div className="absolute inset-0 z-10 bg-[#FDFDFE] flex flex-col items-center justify-center p-6 sm:p-8">
              <div className="relative w-full h-full flex items-center justify-center">
                <img
                  src={currentPhoto.url}
                  alt={currentPhoto.caption}
                  className={
                    currentPhoto.kind === 'venue'
                      ? 'max-h-full max-w-full rounded-xl object-contain shadow-sm'
                      : 'max-h-full max-w-full object-contain mix-blend-multiply'
                  }
                />

                {galleryPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous real photo"
                      onClick={() =>
                        setActivePhotoIdx((i) => (i - 1 + galleryPhotos.length) % galleryPhotos.length)
                      }
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-[#D8E0EA] text-[#10112A] hover:border-[#136EB4] hover:text-[#136EB4] shadow-sm flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next real photo"
                      onClick={() => setActivePhotoIdx((i) => (i + 1) % galleryPhotos.length)}
                      className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-[#D8E0EA] text-[#10112A] hover:border-[#136EB4] hover:text-[#136EB4] shadow-sm flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                <span className="px-3 py-1 rounded-md bg-white/95 border border-[#D8E0EA] text-xs font-semibold text-[#10112A] shadow-sm truncate">
                  {currentPhoto.caption} ({safePhotoIdx + 1}/{galleryPhotos.length})
                </span>
                <button
                  type="button"
                  onClick={() => setStageMode('3d')}
                  className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#10112A] text-white text-xs font-semibold hover:bg-[#136EB4] transition-colors shadow-sm cursor-pointer shrink-0"
                >
                  <Box className="w-3.5 h-3.5" />
                  Back to 3D Live
                </button>
              </div>
            </div>
          )}

          {/* Drag-to-Orbit Hint (Bottom Left, Static, Clean) */}
          {stageMode === '3d' && (
            <div className="absolute bottom-3 left-3 z-10 pointer-events-none px-2.5 py-1 rounded-md bg-white/90 border border-[#D8E0EA] text-[11px] font-medium text-[#10112A]/70">
              Drag to orbit 360° · Scroll to zoom
            </div>
          )}

          {/* 3D Projected Clickable Accessory Hotspots (Step 4) */}
          {stageMode === '3d' && showHotspots && (
            <div className="absolute inset-0 z-10 pointer-events-none">
              {projectedPins.map(({ hotspot: hs, xPct, yPct }) => {
                const isSelected = hs.included || selectedAccessoryIds.includes(hs.id);
                return (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => onHotspotClick(hs)}
                    style={{ left: `${xPct}%`, top: `${yPct}%` }}
                    aria-label={`${hs.shortLabel} (${isSelected ? 'Selected' : 'Add'})`}
                    className="group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none cursor-pointer"
                  >
                    <span
                      className={`flex items-center justify-center w-7 h-7 rounded-full border-2 border-white shadow-md transition-transform group-hover:scale-110 ${
                        isSelected
                          ? 'bg-[#136EB4] text-white'
                          : 'bg-[#10112A] text-white hover:bg-[#2490E3]'
                      }`}
                    >
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-8 whitespace-nowrap rounded-md bg-[#10112A] text-white text-[11px] font-semibold px-2.5 py-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                      {hs.shortLabel}
                      {hs.included ? ' (Included)' : ` (+$${hs.priceCad})`}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 3 Bottom View Buttons: Front, Top, Back (Client Commitment) */}
        <div className="flex items-center justify-center gap-2 px-4 py-3 bg-white border-t border-[#D8E0EA]">
          {(['front', 'top', 'back'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                setStageMode('3d');
                onViewChange(v);
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                view === v && stageMode === '3d'
                  ? 'bg-[#10112A] text-[#F8F9FA] shadow-sm'
                  : 'bg-[#EEF2F6] text-[#10112A] hover:bg-[#D8E0EA]/70'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              {v} View
            </button>
          ))}
        </div>

        {/* Always-Visible Real Product Photography Strip (Click Any Photo for Full Studio View) */}
        <div className="px-4 py-3 bg-[#F8F9FA] border-t border-[#D8E0EA]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#10112A]/75 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-[#136EB4]" />
              Real Product Photography ({galleryPhotos.length})
            </span>
            <span className="text-[11px] text-[#10112A]/60">
              {stageMode === 'photo' ? 'Viewing real studio photo' : 'Click any photo to inspect'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto pb-0.5">
            {/* Quick 3D Live Thumbnail Tile */}
            <button
              type="button"
              onClick={() => setStageMode('3d')}
              className={`shrink-0 w-16 h-16 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                stageMode === '3d'
                  ? 'bg-[#10112A] text-white border-[#10112A] ring-2 ring-[#136EB4]/40'
                  : 'bg-white text-[#10112A] border-[#D8E0EA] hover:border-[#2490E3]'
              }`}
              title="Switch to Interactive 3D Visualiser"
            >
              <Box className="w-4 h-4" />
              <span className="text-[10px] font-bold leading-none">3D Live</span>
            </button>

            {galleryPhotos.map((photo, idx) => {
              const isSelected = stageMode === 'photo' && safePhotoIdx === idx;
              return (
                <button
                  key={`${photo.url}-${idx}`}
                  type="button"
                  onClick={() => {
                    setActivePhotoIdx(idx);
                    setStageMode('photo');
                  }}
                  title={photo.caption}
                  className={`relative shrink-0 w-16 h-16 rounded-lg bg-white border overflow-hidden p-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#136EB4] ring-2 ring-[#136EB4]'
                      : 'border-[#D8E0EA] hover:border-[#2490E3]'
                  }`}
                >
                  <img
                    src={photo.url}
                    alt={photo.caption}
                    className={
                      photo.kind === 'venue'
                        ? 'w-full h-full object-cover rounded'
                        : 'w-full h-full object-contain'
                    }
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
