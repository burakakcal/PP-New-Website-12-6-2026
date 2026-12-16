import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Link } from './Link';
import {
  buildPodium3D,
  type ActiveAccessories3D,
  type ExtrusionId,
  type PanelKind,
} from './visualiser/podiumGeometryBuilder';
import {
  createPodiumMaterialLibrary,
  type PodiumMaterialLibrary,
} from './visualiser/podiumMaterials';

interface FinishPreset {
  id: 'silver' | 'black' | 'walnut';
  label: string;
  sku: string;
  productName: string;
  panelKind: PanelKind;
  panelSwatchColor: string;
  extrusionId: ExtrusionId;
  logoUrl: string;
  fallbackImage: string;
  swatchStyle: React.CSSProperties;
}

const DEMO_LOGO_URL = '/assets/aistudio/sample-logo_7fae95f1.png';

const FINISH_PRESETS: FinishPreset[] = [
  {
    id: 'silver',
    label: 'Silver',
    sku: '1AL-VH1-S-BLK',
    productName: 'VH1 Standard Lectern',
    panelKind: 'brushed',
    panelSwatchColor: '#CFD6DF',
    extrusionId: 'silver',
    logoUrl: DEMO_LOGO_URL,
    fallbackImage: '/images/products/pf-vh1-front.webp',
    swatchStyle: {
      background: 'linear-gradient(135deg, #E2E8F0 0%, #94A3B8 55%, #CBD5E1 100%)',
    },
  },
  {
    id: 'black',
    label: 'Black',
    sku: '1AL-VH1-D',
    productName: 'VH1 Deluxe Lectern',
    panelKind: 'matte-black',
    panelSwatchColor: '#1B1F2B',
    extrusionId: 'black',
    logoUrl: DEMO_LOGO_URL,
    fallbackImage: '/images/catalog/cat-d0527cb5a4d2.webp',
    swatchStyle: {
      background: 'linear-gradient(135deg, #363C4E 0%, #141722 65%, #232838 100%)',
    },
  },
  {
    id: 'walnut',
    label: 'Walnut',
    sku: '1ALT-VH1-C-****',
    productName: 'VH1 Custom Wood Grain Lectern',
    panelKind: 'brushed',
    panelSwatchColor: '#CFD6DF',
    extrusionId: 'thermo-walnut',
    logoUrl: DEMO_LOGO_URL,
    fallbackImage: '/images/catalog/cat-e6e613393142.jpg',
    swatchStyle: {
      background: 'linear-gradient(135deg, #8B5E3C 0%, #4E311E 60%, #754C2E 100%)',
    },
  },
];

type StepFocus = 'finish' | 'logo' | 'accessories';

interface DemoScene {
  finishId: FinishPreset['id'];
  logoOn: boolean;
  accessoriesOn: boolean;
  activeStep: StepFocus;
}

const DEMO_SCENES: DemoScene[] = [
  { finishId: 'silver', logoOn: true, accessoriesOn: false, activeStep: 'logo' },
  { finishId: 'black', logoOn: true, accessoriesOn: false, activeStep: 'finish' },
  { finishId: 'black', logoOn: true, accessoriesOn: true, activeStep: 'accessories' },
  { finishId: 'walnut', logoOn: true, accessoriesOn: true, activeStep: 'finish' },
];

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
  grad.addColorStop(0, 'rgba(16, 17, 42, 0.32)');
  grad.addColorStop(0.55, 'rgba(16, 17, 42, 0.11)');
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
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 5.6), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.004;
  return mesh;
}

interface MiniPodium3DProps {
  finish: FinishPreset;
  logoOn: boolean;
  accessoriesOn: boolean;
  onUserInteract: () => void;
}

const MiniPodium3D: React.FC<MiniPodium3DProps> = ({
  finish,
  logoOn,
  accessoriesOn,
  onUserInteract,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef<{ active: boolean; startX: number; startYaw: number }>({
    active: false,
    startX: 0,
    startYaw: 0,
  });
  const yawRef = useRef(0);

  const runtimeRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    mats: PodiumMaterialLibrary;
    podiumHolder: THREE.Group;
    currentDispose: (() => void) | null;
    requestRender: () => void;
  } | null>(null);

  // 1. Initialize studio Three.js scene once (exact same lighting & RoomEnvironment as /configure/)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    let lastWidth = Math.max(1, Math.round(container.clientWidth || 320));
    let lastHeight = Math.max(1, Math.round(container.clientHeight || 280));
    renderer.setSize(lastWidth, lastHeight, false);
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F5F7FA');
    scene.fog = new THREE.Fog('#F5F7FA', 24, 52);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, lastWidth / lastHeight, 0.1, 100);
    camera.position.set(-1.15, 3.1, -10.8);
    camera.lookAt(0, 2.75, 0);

    // Match the 3-point commercial studio lighting from PodiumVisualiser3D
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

    const shadowPlane = createContactShadowPlane();
    scene.add(shadowPlane);

    const podiumHolder = new THREE.Group();
    scene.add(podiumHolder);

    const mats = createPodiumMaterialLibrary({
      isSoftwareGl,
      maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    });

    // Coalesced on-demand renderer with Software-WebGL fence pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    let resizeRafId = 0;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      const w = Math.max(1, Math.round(entry.contentRect.width));
      const h = Math.max(1, Math.round(entry.contentRect.height));
      if (w === lastWidth && h === lastHeight) return;
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        if (disposed) return;
        lastWidth = w;
        lastHeight = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      });
    });
    resizeObserver.observe(container);

    runtimeRef.current = {
      renderer,
      scene,
      camera,
      mats,
      podiumHolder,
      currentDispose: null,
      requestRender,
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(resizeRafId);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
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

  // 2. Rebuild the real 3D lectern + upper-third mounted logo + accessories on config changes
  useEffect(() => {
    const rt = runtimeRef.current;
    if (!rt) return;

    rt.currentDispose?.();
    rt.podiumHolder.clear();

    const accessories: ActiveAccessories3D = {
      gooseneckCount: accessoriesOn ? 1 : 0,
      xlrMountCount: 0,
      wirelessMic: false,
      ledLight: accessoriesOn,
      powerModule: false,
      sideShelf: false,
      cupHolder: false,
      rearDoor: false,
      lockingCasters: false,
    };

    const built = buildPodium3D(
      {
        sku: finish.sku,
        productName: finish.productName,
        materialCategory: 'aluminum',
        panelKind: finish.panelKind,
        panelSwatchColor: finish.panelSwatchColor,
        extrusionId: finish.extrusionId,
        brandingStyle: logoOn ? 'dimensional' : 'none',
        logoDataUrl: logoOn ? finish.logoUrl : null,
        // Authentic upper-third lectern logo placement sized for the 1:1 circular emblem
        logoScale: 1.05,
        logoOffsetY: 0.84,
        accessories,
        maxAnisotropy: rt.renderer.capabilities.getMaxAnisotropy(),
        onAsyncTextureReady: () => rt.requestRender(),
      },
      rt.mats
    );

    rt.podiumHolder.add(built.group);
    rt.podiumHolder.rotation.y = yawRef.current;
    rt.currentDispose = built.dispose;

    // Frame full lectern cleanly including top gooseneck mic & LED light without clipping
    const targetY = built.height * 0.54;
    rt.camera.position.set(-1.15, targetY + 0.45, -10.8);
    rt.camera.lookAt(0, targetY, 0);
    rt.requestRender();
  }, [finish, logoOn, accessoriesOn]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startYaw: yawRef.current,
    };
    setIsDragging(true);
    onUserInteract();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !runtimeRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const nextYaw = dragRef.current.startYaw + dx * 0.012;
    yawRef.current = nextYaw;
    runtimeRef.current.podiumHolder.rotation.y = nextYaw;
    runtimeRef.current.requestRender();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  if (webglFailed) {
    return (
      <img
        src={finish.fallbackImage}
        alt={`${finish.productName} in ${finish.label}`}
        loading="lazy"
        className="w-full h-full object-contain mix-blend-multiply select-none"
      />
    );
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`flex flex-col w-full h-full touch-pan-y select-none bg-[#F5F7FA] ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <div
        ref={mountRef}
        role="img"
        aria-label={`Interactive 3D preview of ${finish.productName} in ${finish.label}${
          logoOn ? ' with custom logo' : ''
        }${accessoriesOn ? ' and microphone and light' : ''}`}
        className="relative flex-1 min-h-0 w-full overflow-hidden"
      />
      <div className="shrink-0 py-1.5 px-2 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#10112A]/75 border-t border-[#E6ECF2]/80 bg-[#F5F7FA]">
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
          <path d="M16 16h5v5" />
        </svg>
        <span>Drag to rotate in 3D</span>
      </div>
    </div>
  );
};

export interface ConfiguratorPromoCardProps {
  href?: string;
  initialFocus?: 'finish' | 'logo';
  compact?: boolean;
  className?: string;
}

export const ConfiguratorPromoCard: React.FC<ConfiguratorPromoCardProps> = ({
  href = '/configure/',
  initialFocus = 'finish',
  compact = false,
  className = '',
}) => {
  const initialIndex = initialFocus === 'logo' ? 0 : 1;

  const [sceneIdx, setSceneIdx] = useState(initialIndex);
  const [userControlled, setUserControlled] = useState(false);
  const [manualState, setManualState] = useState<DemoScene>(DEMO_SCENES[initialIndex]);

  useEffect(() => {
    if (userControlled) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % DEMO_SCENES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [userControlled]);

  const current = userControlled ? manualState : DEMO_SCENES[sceneIdx];
  const activeFinish =
    FINISH_PRESETS.find((f) => f.id === current.finishId) || FINISH_PRESETS[0];

  const selectFinish = (finishId: FinishPreset['id']) => {
    setUserControlled(true);
    setManualState({ ...current, finishId, activeStep: 'finish' });
  };

  const toggleLogo = () => {
    setUserControlled(true);
    setManualState({ ...current, logoOn: !current.logoOn, activeStep: 'logo' });
  };

  const toggleAccessories = () => {
    setUserControlled(true);
    setManualState({
      ...current,
      accessoriesOn: !current.accessoriesOn,
      activeStep: 'accessories',
    });
  };

  const pauseDemo = () => {
    if (!userControlled) {
      setUserControlled(true);
      setManualState(current);
    }
  };

  return (
    <div
      className={`relative pp-radius overflow-hidden bg-[#136EB4] text-white grid grid-cols-1 ${
        compact
          ? 'md:grid-cols-[0.82fr_1.18fr] min-h-[340px]'
          : 'md:aspect-[2000/725] md:grid-cols-[0.94fr_1.06fr]'
      } ${className}`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 18% 0%, rgba(255,255,255,0.12) 0%, rgba(19,110,180,0) 56%), radial-gradient(circle at 82% 100%, rgba(16,17,42,0.22) 0%, rgba(19,110,180,0) 60%)',
      }}
    >
      {/* Left: Editorial headline, plain-language value prop, and primary CTA */}
      <div
        className={`relative z-10 flex flex-col justify-center md:justify-end ${
          compact ? 'p-5 sm:p-7' : 'p-[clamp(24px,3.2vw,56px)]'
        }`}
      >
        <div className="max-w-lg">
          <h2
            className={`${
              compact ? 'text-[clamp(22px,2vw,32px)]' : 'text-pp-45'
            } font-semibold leading-tight pp-balance text-white`}
          >
            Create a podium as distinctive as your brand.
          </h2>
          <p
            className={`mt-2 ${
              compact ? 'text-[14px] sm:text-[15px]' : 'text-pp-20'
            } font-medium text-white/92`}
          >
            Choose your finish, preview your logo, and add accessories in 3D.
          </p>
          <div className={compact ? 'mt-4' : 'mt-5'}>
            <Link href={href} className={`pp-btn-light ${compact ? 'text-sm px-5 py-2.5' : ''}`}>
              Build Your Podium
            </Link>
          </div>
        </div>
      </div>

      {/* Right: Self-explanatory inset 3D Configurator Preview */}
      <div
        className={`relative flex items-stretch ${
          compact ? 'p-3 sm:p-4 md:pl-0 min-h-[260px]' : 'p-3 sm:p-4 md:p-5 md:pl-0 min-h-[290px]'
        } md:min-h-0`}
      >
        <div className="w-full h-full rounded-[14px] overflow-hidden bg-white text-[#10112A] border border-white/25 shadow-[0_18px_40px_rgba(10,38,71,0.28)] grid grid-cols-1 sm:grid-cols-[1.02fr_0.98fr]">
          {/* 3D Podium Studio Stage */}
          <div
            className={`relative bg-[#F5F7FA] ${
              compact ? 'h-[220px]' : 'h-[250px]'
            } sm:h-full min-h-0 min-w-0`}
          >
            <MiniPodium3D
              finish={activeFinish}
              logoOn={current.logoOn}
              accessoriesOn={current.accessoriesOn}
              onUserInteract={pauseDemo}
            />
          </div>

          {/* 3-Step Self-Explanatory Configurator Controls */}
          <div
            className={`flex flex-col justify-center divide-y divide-[#EEF2F6] ${
              compact ? 'px-3.5 py-3' : 'px-4 sm:px-5 py-3.5 sm:py-4'
            } bg-white min-w-0`}
          >
            {/* Step 1: Finish */}
            <div
              className={`${compact ? 'pb-2.5' : 'pb-3'} transition-colors ${
                current.activeStep === 'finish' ? 'opacity-100' : 'opacity-90'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[12px] font-semibold text-[#10112A] whitespace-nowrap">
                  <span
                    className={`mr-1.5 font-bold ${
                      current.activeStep === 'finish' ? 'text-[#136EB4]' : 'text-[#10112A]/40'
                    }`}
                  >
                    1.
                  </span>
                  Finish
                </span>
                <span className="text-[11px] font-semibold text-[#136EB4]">
                  {activeFinish.label}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {FINISH_PRESETS.map((preset) => {
                  const selected = preset.id === activeFinish.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => selectFinish(preset.id)}
                      aria-label={`Select ${preset.label} finish`}
                      aria-pressed={selected}
                      title={preset.label}
                      className={`${
                        compact ? 'w-7 h-7' : 'w-8 h-8'
                      } rounded-full p-0.5 transition-all cursor-pointer ${
                        selected
                          ? 'ring-2 ring-[#136EB4] ring-offset-2 ring-offset-white scale-105'
                          : 'ring-1 ring-[#D8E0EA] hover:ring-[#2490E3]'
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full border border-black/10"
                        style={preset.swatchStyle}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Custom Logo */}
            <div className={compact ? 'py-2.5' : 'py-3'}>
              <button
                type="button"
                role="switch"
                aria-checked={current.logoOn}
                onClick={toggleLogo}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer group"
              >
                <div className="min-w-0">
                  <span className="block text-[12px] font-semibold text-[#10112A] group-hover:text-[#136EB4] transition-colors whitespace-nowrap">
                    <span
                      className={`mr-1.5 font-bold ${
                        current.activeStep === 'logo' ? 'text-[#136EB4]' : 'text-[#10112A]/40'
                      }`}
                    >
                      2.
                    </span>
                    Your Logo
                  </span>
                  <span className="block text-[11px] text-[#10112A]/60 whitespace-nowrap">
                    {current.logoOn ? 'Front logo on' : 'No logo'}
                  </span>
                </div>
                <span
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
                    current.logoOn ? 'bg-[#136EB4]' : 'bg-[#CBD5E1]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                      current.logoOn ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
              </button>
            </div>

            {/* Step 3: Accessories */}
            <div className={compact ? 'pt-2.5' : 'pt-3'}>
              <button
                type="button"
                role="switch"
                aria-checked={current.accessoriesOn}
                onClick={toggleAccessories}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer group"
              >
                <div className="min-w-0">
                  <span className="block text-[12px] font-semibold text-[#10112A] group-hover:text-[#136EB4] transition-colors whitespace-nowrap">
                    <span
                      className={`mr-1.5 font-bold ${
                        current.activeStep === 'accessories'
                          ? 'text-[#136EB4]'
                          : 'text-[#10112A]/40'
                      }`}
                    >
                      3.
                    </span>
                    Accessories
                  </span>
                  <span className="block text-[11px] text-[#10112A]/60 whitespace-nowrap">
                    {current.accessoriesOn ? 'Mic & light on' : 'Mic & light'}
                  </span>
                </div>
                <span
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
                    current.accessoriesOn ? 'bg-[#136EB4]' : 'bg-[#CBD5E1]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                      current.accessoriesOn ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ConfiguratorPromoBannerProps {
  href?: string;
  initialFocus?: 'finish' | 'logo';
  sectionClassName?: string;
}

export const ConfiguratorPromoBanner: React.FC<ConfiguratorPromoBannerProps> = ({
  href = '/configure/',
  initialFocus = 'finish',
  sectionClassName = 'pp-inset pb-[clamp(44px,5vw,84px)]',
}) => {
  return (
    <section className={sectionClassName}>
      <ConfiguratorPromoCard href={href} initialFocus={initialFocus} />
    </section>
  );
};
