import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  buildPodium3D,
  type ActiveAccessories3D,
  type ExtrusionId,
  type PanelKind,
} from './podiumGeometryBuilder';
import {
  createPodiumMaterialLibrary,
  type PodiumMaterialLibrary,
} from './podiumMaterials';

export interface MiniPodiumFinishPreset {
  id: 'silver' | 'black' | 'walnut';
  label: string;
  sku: string;
  productName: string;
  panelKind: PanelKind;
  panelSwatchColor: string;
  extrusionId: ExtrusionId;
  logoUrl: string;
  fallbackImage: string;
}

export interface MiniPodium3DCanvasProps {
  finish: MiniPodiumFinishPreset;
  logoOn: boolean;
  accessoriesOn: boolean;
  onUserInteract: () => void;
}

let cachedIsSoftwareGl: boolean | null = null;
function detectSoftwareGl(): boolean {
  if (cachedIsSoftwareGl !== null) return cachedIsSoftwareGl;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) {
      cachedIsSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedIsSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedIsSoftwareGl;
  } catch {
    cachedIsSoftwareGl = true;
    return true;
  }
}

let cachedContactShadowCanvas: HTMLCanvasElement | null = null;
function createContactShadowPlane(): THREE.Mesh {
  if (!cachedContactShadowCanvas) {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(16, 17, 42, 0.32)');
    grad.addColorStop(0.55, 'rgba(16, 17, 42, 0.11)');
    grad.addColorStop(1, 'rgba(16, 17, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    cachedContactShadowCanvas = canvas;
  }

  const tex = new THREE.CanvasTexture(cachedContactShadowCanvas);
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

export const MiniPodium3DCanvas: React.FC<MiniPodium3DCanvasProps> = ({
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
    requestRender: (updateShadow?: boolean) => void;
  } | null>(null);

  // 1. Initialize studio Three.js scene once when scrolled near viewport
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
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;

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

    const hemi = new THREE.HemisphereLight('#ffffff', '#d8e2ee', 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fffaf2', 1.55);
    keyLight.position.set(-5.8, 9.8, -6.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(512, 512);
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
      maxAnisotropy: Math.min(4, renderer.capabilities.getMaxAnisotropy()),
    });

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 60);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) return;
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

    const requestRender = (updateShadow = false) => {
      if (disposed) return;
      if (updateShadow && renderer.shadowMap.enabled) {
        renderer.shadowMap.needsUpdate = true;
      }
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

  // 2. Rebuild the real 3D lectern on config changes (uses module-cached wood & logo textures)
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
        logoScale: 1.0,
        logoOffsetY: 0,
        accessories,
        maxAnisotropy: Math.min(4, rt.renderer.capabilities.getMaxAnisotropy()),
        onAsyncTextureReady: () => rt.requestRender(),
      },
      rt.mats
    );

    rt.podiumHolder.add(built.group);
    rt.podiumHolder.rotation.y = yawRef.current;
    rt.currentDispose = built.dispose;

    const targetY = built.height * 0.54;
    rt.camera.position.set(-1.15, targetY + 0.45, -10.8);
    rt.camera.lookAt(0, targetY, 0);
    rt.requestRender(true);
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
    runtimeRef.current.requestRender(true);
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

export default MiniPodium3DCanvas;
