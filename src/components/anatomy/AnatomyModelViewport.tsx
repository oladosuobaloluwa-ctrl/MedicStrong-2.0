import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  LabStructure,
  LabSystemId,
  ZAnatomyModuleId,
  Z_ANATOMY_MODULE_URLS,
  classifyVisceralStructure,
  findLabStructureByMeshName,
  getLabSystemMeta,
  getRequiredModulesForSystem
} from '../../data/anatomyLabCatalog.ts';
import { ATLAS_PLATES, AtlasPlateKey } from '../../data/atlasPlates.ts';
import {
  createStudioBackdropTexture,
  createTurntableRingTexture,
  isSoftwareGlRenderer,
  loadAtlasPlateTexture
} from '../../utils/atlasTexture3D.ts';
import { resolvePublicUrl } from '../../utils/api.ts';
import { AlertTriangle } from 'lucide-react';

export type CameraPresetId =
  | 'anterior'
  | 'posterior'
  | 'left'
  | 'right'
  | 'superior'
  | 'inferior'
  | 'iso';

export type CrossSectionAxis = 'none' | 'axial' | 'sagittal' | 'coronal';
export type BoneFrameMode = 'off' | 'ghost' | 'solid';

export interface GlbMeshInfo {
  uuid: string;
  name: string;
  visible: boolean;
  mappedStructureId?: string;
  system?: LabSystemId;
  moduleId?: ZAnatomyModuleId;
}

interface LoadedZAnatomyModule {
  moduleId: ZAnatomyModuleId;
  root: THREE.Group;
  meshes: THREE.Mesh[];
  uniqueMaterials: Set<THREE.Material>;
}

interface Props {
  activeSystem: LabSystemId;
  showAllSystems: boolean;
  boneFrameMode: BoneFrameMode;
  viewMode: 'zanatomy' | 'regional' | 'glb';
  regionalPlateKey: AtlasPlateKey;
  structuresInView: LabStructure[];
  selectedStructure: LabStructure | null;
  hiddenStructureIds: Set<string>;
  isolatedStructureId: string | null;
  showPins: boolean;
  examHideNames: boolean;
  glbUrl: string | null;
  glbHiddenUuids: Set<string>;
  selectedGlbUuid: string | null;
  isolatedGlbUuid?: string | null;
  clipAxis: CrossSectionAxis;
  clipOffset: number; // -1 .. 1
  cameraPresetTrigger: { preset: CameraPresetId; seq: number } | null;
  rotateStepTrigger?: { deltaRad: number; seq: number } | null;
  autoRotate?: boolean;
  focusPinTrigger: { struct: LabStructure; seq: number } | null;
  focusZaTrigger?: { zaKey: string; seq: number } | null;
  onSelectStructure: (struct: LabStructure) => void;
  onSelectGlbMesh: (mesh: GlbMeshInfo) => void;
  onGlbMeshesLoaded: (meshes: GlbMeshInfo[]) => void;
  onGlbError: (msg: string | null) => void;
}

const BODY_H = 3.95;
const Z_SCALE = 2.22; // 1.72 m Z-Anatomy stature -> 3.82 scene units
const REGIONAL_W = 4.15;
const REGIONAL_H = 3.12;

function getPresetCamera(preset: CameraPresetId): {
  pos: [number, number, number];
  target: [number, number, number];
} {
  switch (preset) {
    case 'anterior':
      return { pos: [0, 0.06, 5.1], target: [0, -0.04, 0] };
    case 'posterior':
      return { pos: [0, 0.06, -5.1], target: [0, -0.04, 0] };
    case 'left':
      return { pos: [-5.0, 0.14, 0.15], target: [0, -0.04, 0] };
    case 'right':
      return { pos: [5.0, 0.14, 0.15], target: [0, -0.04, 0] };
    case 'superior':
      return { pos: [0, 5.3, 0.65], target: [0, 0.08, 0] };
    case 'inferior':
      return { pos: [0, -4.6, 2.25], target: [0, -0.15, 0] };
    case 'iso':
    default:
      return { pos: [1.85, 0.42, 4.75], target: [0, -0.04, 0] };
  }
}

function resolveZaName(obj: THREE.Object3D, stopAt: THREE.Object3D): string {
  let cur: THREE.Object3D | null = obj;
  while (cur && cur !== stopAt) {
    const za = (cur.userData as { za_name?: unknown } | undefined)?.za_name;
    if (typeof za === 'string' && za.trim().length > 0) {
      return za.trim();
    }
    cur = cur.parent;
  }
  return obj.name || 'Unnamed Structure';
}

function inferModuleSystem(moduleId: ZAnatomyModuleId, zaName: string): LabSystemId {
  if (moduleId === 'visceral') return classifyVisceralStructure(zaName);
  if (moduleId === 'joints') return 'skeletal';
  return moduleId;
}

export const AnatomyModelViewport: React.FC<Props> = ({
  activeSystem,
  showAllSystems,
  boneFrameMode,
  viewMode,
  regionalPlateKey,
  structuresInView,
  selectedStructure,
  hiddenStructureIds,
  isolatedStructureId,
  showPins,
  examHideNames,
  glbUrl,
  glbHiddenUuids,
  selectedGlbUuid,
  isolatedGlbUuid = null,
  clipAxis,
  clipOffset,
  cameraPresetTrigger,
  rotateStepTrigger = null,
  autoRotate = false,
  focusPinTrigger,
  focusZaTrigger = null,
  onSelectStructure,
  onSelectGlbMesh,
  onGlbMeshesLoaded,
  onGlbError
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [loadingMsg, setLoadingMsg] = useState<string>('Loading 3D Anatomy Lab...');
  const [loadErrorMsg, setLoadErrorMsg] = useState<string | null>(null);

  const systemMeta = getLabSystemMeta(activeSystem);

  const propsRef = useRef({
    activeSystem,
    showAllSystems,
    boneFrameMode,
    viewMode,
    regionalPlateKey,
    structuresInView,
    selectedStructure,
    hiddenStructureIds,
    isolatedStructureId,
    showPins,
    examHideNames,
    glbUrl,
    glbHiddenUuids,
    selectedGlbUuid,
    isolatedGlbUuid,
    clipAxis,
    clipOffset,
    autoRotate,
    onSelectStructure,
    onSelectGlbMesh,
    onGlbMeshesLoaded,
    onGlbError
  });

  const requestRenderRef = useRef<() => void>(() => {});
  const cameraGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(1.85, 0.42, 4.75),
    target: new THREE.Vector3(0, -0.04, 0),
    active: false
  });
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const focusMeshTargetFnRef = useRef<((opts: { zaKey?: string; struct?: LabStructure }) => boolean) | null>(
    null
  );
  const pendingFocusRef = useRef<{ zaKey?: string; struct?: LabStructure } | null>(null);

  // Sync latest React props into mutable ref without rebuilding WebGL context
  useEffect(() => {
    propsRef.current = {
      activeSystem,
      showAllSystems,
      boneFrameMode,
      viewMode,
      regionalPlateKey,
      structuresInView,
      selectedStructure,
      hiddenStructureIds,
      isolatedStructureId,
      showPins,
      examHideNames,
      glbUrl,
      glbHiddenUuids,
      selectedGlbUuid,
      isolatedGlbUuid,
      clipAxis,
      clipOffset,
      autoRotate,
      onSelectStructure,
      onSelectGlbMesh,
      onGlbMeshesLoaded,
      onGlbError
    };
    requestRenderRef.current();
  });

  // Respond to -90° / +90° rotation step buttons
  useEffect(() => {
    if (!rotateStepTrigger || !cameraRef.current || !controlsRef.current) return;
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    const basePos = cameraGoalRef.current.active ? cameraGoalRef.current.pos : cam.position;
    const baseTarget = cameraGoalRef.current.active ? cameraGoalRef.current.target : ctrl.target;
    const offset = basePos.clone().sub(baseTarget);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotateStepTrigger.deltaRad);
    cameraGoalRef.current = {
      pos: baseTarget.clone().add(offset),
      target: baseTarget.clone(),
      active: true
    };
    requestRenderRef.current();
  }, [rotateStepTrigger]);

  // Respond to camera preset clicks
  useEffect(() => {
    if (!cameraPresetTrigger) return;
    const { pos, target } = getPresetCamera(cameraPresetTrigger.preset);
    cameraGoalRef.current = {
      pos: new THREE.Vector3(pos[0], pos[1], pos[2]),
      target: new THREE.Vector3(target[0], target[1], target[2]),
      active: true
    };
    requestRenderRef.current();
  }, [cameraPresetTrigger]);

  // Respond to structure focus / search jumps
  useEffect(() => {
    if (!focusPinTrigger) return;
    const s = focusPinTrigger.struct;

    if (viewMode === 'regional') {
      if (!s.pin) return;
      const tx = (s.pin.x / 100 - 0.5) * REGIONAL_W;
      const ty = (0.5 - s.pin.y / 100) * REGIONAL_H;
      cameraGoalRef.current = {
        pos: new THREE.Vector3(tx * 0.72, ty * 0.72 + 0.08, 2.8),
        target: new THREE.Vector3(tx, ty, 0),
        active: true
      };
      requestRenderRef.current();
      return;
    }

    if (viewMode === 'zanatomy') {
      const ok = focusMeshTargetFnRef.current?.({ struct: s });
      if (!ok) {
        pendingFocusRef.current = { struct: s };
      }
      requestRenderRef.current();
    }
  }, [focusPinTrigger, viewMode]);

  // Respond to direct Z-Anatomy mesh focus (by structure key)
  useEffect(() => {
    if (!focusZaTrigger || viewMode !== 'zanatomy') return;
    const ok = focusMeshTargetFnRef.current?.({ zaKey: focusZaTrigger.zaKey });
    if (!ok) {
      pendingFocusRef.current = { zaKey: focusZaTrigger.zaKey };
    }
    requestRenderRef.current();
  }, [focusZaTrigger, viewMode]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglError('WebGL is unavailable on this browser or Android WebView.');
      return;
    }

    const softwareGl = isSoftwareGlRenderer(renderer);
    renderer.setPixelRatio(softwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.localClippingEnabled = true;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    host.appendChild(renderer.domElement);

    const width = Math.max(100, host.clientWidth || 640);
    const height = Math.max(100, host.clientHeight || 520);
    renderer.setSize(width, height, false);

    // Deep Navy Medical Laboratory Studio Scene
    const scene = new THREE.Scene();
    const backdropTex = createStudioBackdropTexture(true);
    scene.background = backdropTex;

    let pmrem: THREE.PMREMGenerator | null = null;
    let envTex: THREE.Texture | null = null;
    try {
      pmrem = new THREE.PMREMGenerator(renderer);
      envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
    } catch (envErr) {
      console.warn('[3D Atlas] PMREM environment skipped:', envErr);
    }

    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      if (!disposed) {
        setWebglError('3D graphics context was paused by the browser. Tap Reload to restore the atlas.');
      }
    };
    const handleContextRestored = () => {
      if (!disposed) {
        setWebglError(null);
        requestRenderRef.current();
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const camera = new THREE.PerspectiveCamera(39, width / height, 0.05, 80);
    camera.position.set(1.85, 0.42, 4.75);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -0.04, 0);
    controls.enableDamping = !softwareGl;
    controls.dampingFactor = 0.08;
    controls.enableRotate = true;
    controls.rotateSpeed = 0.85;
    controls.autoRotate = Boolean(propsRef.current.autoRotate);
    controls.autoRotateSpeed = 1.65;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.minDistance = 0.35;
    controls.maxDistance = 13.0;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN
    };
    cameraRef.current = camera;
    controlsRef.current = controls;

    // 4-point clinical laboratory lighting for crisp anatomical relief
    const hemi = new THREE.HemisphereLight(0xeef6ff, 0x1e293b, 0.92);
    const frontKey = new THREE.DirectionalLight(0xfffaf2, 1.55);
    frontKey.position.set(3.8, 5.2, 6.0);
    const backKey = new THREE.DirectionalLight(0xdbeafe, 1.45);
    backKey.position.set(-3.8, 4.8, -6.0);
    const rimLeft = new THREE.DirectionalLight(0x93c5fd, 0.85);
    rimLeft.position.set(-6.0, 2.0, 0.4);
    const rimRight = new THREE.DirectionalLight(0xbae6fd, 0.82);
    rimRight.position.set(6.0, 1.6, -0.4);
    scene.add(hemi, frontKey, backKey, rimLeft, rimRight);

    // Medical Lab Turntable Pedestal Stage
    const plinthGeo = new THREE.CylinderGeometry(1.42, 1.58, 0.16, 64);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x132038,
      metalness: 0.45,
      roughness: 0.34
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -BODY_H / 2 - 0.09;
    scene.add(plinth);

    const ringGeo = new THREE.TorusGeometry(1.44, 0.016, 12, 72);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.65,
      metalness: 0.6,
      roughness: 0.25
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -BODY_H / 2 - 0.005;
    scene.add(ring);

    const floorTex = createTurntableRingTexture(true);
    const floorGeo = new THREE.PlaneGeometry(5.2, 5.2);
    const floorMat = new THREE.MeshBasicMaterial({
      map: floorTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.78
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -BODY_H / 2 - 0.175;
    scene.add(floorMesh);

    // Cross-section clipping plane
    const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);

    // Scene containers
    const zAnatomyGroup = new THREE.Group();
    zAnatomyGroup.scale.setScalar(Z_SCALE);
    zAnatomyGroup.position.set(0, -BODY_H / 2 + 0.015, 0);

    const regionalGroup = new THREE.Group();
    const glbGroup = new THREE.Group();
    const pinGroup = new THREE.Group();
    scene.add(zAnatomyGroup, regionalGroup, glbGroup, pinGroup);

    // Regional high-res slab (dissection plates)
    const regFrameGeo = new THREE.BoxGeometry(REGIONAL_W + 0.14, REGIONAL_H + 0.14, 0.14);
    const regFrameMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.45,
      roughness: 0.3
    });
    const regFrame = new THREE.Mesh(regFrameGeo, regFrameMat);
    regFrame.position.z = -0.072;
    regionalGroup.add(regFrame);

    const regEdgeGeo = new THREE.EdgesGeometry(
      new THREE.BoxGeometry(REGIONAL_W + 0.16, REGIONAL_H + 0.16, 0.15)
    );
    const regEdgeMat = new THREE.LineBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.9
    });
    const regEdges = new THREE.LineSegments(regEdgeGeo, regEdgeMat);
    regEdges.position.z = -0.072;
    regionalGroup.add(regEdges);

    const regFaceGeo = new THREE.PlaneGeometry(REGIONAL_W, REGIONAL_H);
    const regFaceMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.42,
      clearcoat: 0.16,
      clearcoatRoughness: 0.42,
      side: THREE.FrontSide
    });
    const regFace = new THREE.Mesh(regFaceGeo, regFaceMat);
    regFace.position.z = 0.004;
    regionalGroup.add(regFace);

    const regBackMat = new THREE.MeshStandardMaterial({
      color: 0x162238,
      roughness: 0.55,
      metalness: 0.25
    });
    const regBack = new THREE.Mesh(regFaceGeo, regBackMat);
    regBack.rotation.y = Math.PI;
    regBack.position.z = -0.145;
    regionalGroup.add(regBack);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Shared DRACOLoader + GLTFLoader for bundled Z-Anatomy GLBs & custom user GLBs
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(resolvePublicUrl('/draco/'));
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    // Ghost material for optional skeletal wireframe/translucent reference behind soft organs
    const ghostBoneMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0x1e293b,
      emissiveIntensity: 0.18,
      roughness: 0.72,
      metalness: 0.05,
      transparent: true,
      opacity: 0.14,
      depthWrite: false
    });

    // Cached Z-Anatomy modules
    const zModules = new Map<ZAnatomyModuleId, LoadedZAnatomyModule>();
    const zLoadingInFlight = new Set<ZAnatomyModuleId>();
    const highlightedMeshes = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
    let lastDiscoveredSignature = '';

    const emitDiscoveredZMeshes = () => {
      const p = propsRef.current;
      const seenKeys = new Map<string, GlbMeshInfo>();
      const reqMods = getRequiredModulesForSystem(
        p.showAllSystems ? 'all' : p.activeSystem,
        p.boneFrameMode
      );

      reqMods.forEach(modId => {
        const mod = zModules.get(modId);
        if (!mod) return;
        const isGhostBone =
          !p.showAllSystems &&
          p.activeSystem !== 'skeletal' &&
          modId === 'skeletal' &&
          p.boneFrameMode === 'ghost';
        if (isGhostBone) return;

        mod.meshes.forEach(mesh => {
          const ud = mesh.userData as {
            zaKey?: string;
            zaName?: string;
            anatomySystem?: LabSystemId;
            mappedStructureId?: string;
          };
          const key = ud.zaKey || `${modId}::${mesh.uuid}`;
          const sys = ud.anatomySystem || 'muscular';
          if (!p.showAllSystems && sys !== p.activeSystem && !(modId === 'skeletal' && p.boneFrameMode === 'solid')) {
            return;
          }
          if (!seenKeys.has(key)) {
            seenKeys.set(key, {
              uuid: key,
              name: ud.zaName || 'Unnamed Structure',
              visible: !p.glbHiddenUuids.has(key),
              mappedStructureId: ud.mappedStructureId,
              system: sys,
              moduleId: modId
            });
          }
        });
      });

      const list = Array.from(seenKeys.values()).sort((a, b) => a.name.localeCompare(b.name));
      const sig = `${p.activeSystem}|${p.showAllSystems}|${p.boneFrameMode}|${list.length}|${reqMods.join(',')}`;
      if (sig !== lastDiscoveredSignature) {
        lastDiscoveredSignature = sig;
        p.onGlbMeshesLoaded(list);
      }
    };

    const loadZAnatomyModule = (moduleId: ZAnatomyModuleId) => {
      if (zModules.has(moduleId) || zLoadingInFlight.has(moduleId)) return;
      zLoadingInFlight.add(moduleId);
      setLoadErrorMsg(null);
      setLoadingMsg(`Loading 3D ${moduleId} meshes...`);

      gltfLoader.load(
        Z_ANATOMY_MODULE_URLS[moduleId],
        gltf => {
          zLoadingInFlight.delete(moduleId);
          if (disposed) {
            gltf.scene.traverse(obj => {
              if ((obj as THREE.Mesh).isMesh) {
                const m = obj as THREE.Mesh;
                m.geometry?.dispose();
                const mats = Array.isArray(m.material) ? m.material : [m.material];
                mats.forEach(mat => mat?.dispose?.());
              }
            });
            return;
          }

          const root = gltf.scene;
          root.updateMatrixWorld(true);

          // Flatten nested za_name nodes so hiding/isolating a parent never hides unrelated child organs
          const toDetach: THREE.Object3D[] = [];
          root.traverse(obj => {
            if (obj === root) return;
            const ud = obj.userData as { za_name?: unknown } | undefined;
            if (typeof ud?.za_name === 'string' && obj.parent !== root) {
              toDetach.push(obj);
            }
          });
          toDetach.forEach(node => {
            root.attach(node);
          });

          const meshes: THREE.Mesh[] = [];
          const uniqueMaterials = new Set<THREE.Material>();

          root.traverse(obj => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              const zaName = resolveZaName(mesh, root);
              const anatomySystem = inferModuleSystem(moduleId, zaName);
              const mapped = findLabStructureByMeshName(zaName);
              const zaKey = `${moduleId}::${zaName}`;

              mesh.userData = {
                ...mesh.userData,
                zaKey,
                zaName,
                moduleId,
                anatomySystem,
                mappedStructureId: mapped?.id,
                baseMaterial: mesh.material,
                isGhost: false
              };

              if (Array.isArray(mesh.material)) {
                mesh.material.forEach(mat => uniqueMaterials.add(mat));
              } else if (mesh.material) {
                uniqueMaterials.add(mesh.material);
              }
              meshes.push(mesh);
            }
          });

          zModules.set(moduleId, { moduleId, root, meshes, uniqueMaterials });
          zAnatomyGroup.add(root);

          if (zLoadingInFlight.size === 0) {
            setLoadingMsg('');
          }

          lastDiscoveredSignature = '';
          emitDiscoveredZMeshes();

          if (pendingFocusRef.current) {
            const pending = pendingFocusRef.current;
            if (focusMeshTargetFnRef.current?.(pending)) {
              pendingFocusRef.current = null;
            }
          }
          requestRender();
        },
        undefined,
        () => {
          zLoadingInFlight.delete(moduleId);
          if (!disposed) {
            if (zLoadingInFlight.size === 0) setLoadingMsg('');
            setLoadErrorMsg(
              `Failed to load 3D ${moduleId} module (${Z_ANATOMY_MODULE_URLS[moduleId]}). Check network or reload.`
            );
          }
        }
      );
    };

    const focusMeshTarget = (opts: { zaKey?: string; struct?: LabStructure }): boolean => {
      const box = new THREE.Box3();
      const tmpBox = new THREE.Box3();
      let matched = 0;

      zAnatomyGroup.updateMatrixWorld(true);
      zModules.forEach(mod => {
        if (!mod.root.visible) return;
        mod.meshes.forEach(mesh => {
          if (!mesh.visible) return;
          const ud = mesh.userData as {
            zaKey?: string;
            zaName?: string;
            mappedStructureId?: string;
            isGhost?: boolean;
          };
          if (ud.isGhost) return;

          const byZaKey = opts.zaKey && ud.zaKey === opts.zaKey;
          const byStruct =
            opts.struct &&
            (ud.mappedStructureId === opts.struct.id ||
              (ud.zaName && findLabStructureByMeshName(ud.zaName)?.id === opts.struct.id));

          if (byZaKey || byStruct) {
            tmpBox.setFromObject(mesh);
            if (!tmpBox.isEmpty()) {
              box.union(tmpBox);
              matched += 1;
            }
          }
        });
      });

      if (matched === 0 || box.isEmpty()) return false;

      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);
      const radius = Math.max(0.28, size.length() * 0.5);
      const dist = THREE.MathUtils.clamp(radius * 2.95, 0.85, 4.4);

      // Keep camera viewing from current horizontal azimuth side cleanly
      const dir = camera.position.clone().sub(controls.target);
      dir.y = 0;
      if (dir.lengthSq() < 0.01) dir.set(0.35, 0, 1);
      dir.normalize();
      const goalPos = new THREE.Vector3(
        center.x + dir.x * dist,
        center.y + Math.min(0.45, dist * 0.16),
        center.z + dir.z * dist
      );

      cameraGoalRef.current = {
        pos: goalPos,
        target: center,
        active: true
      };
      return true;
    };
    focusMeshTargetFnRef.current = focusMeshTarget;

    // Regional texture loader
    let loadedRegionalKey: AtlasPlateKey | null = null;
    const ensureRegionalPlate = (key: AtlasPlateKey) => {
      if (loadedRegionalKey === key) return;
      loadedRegionalKey = key;
      setLoadingMsg(`Loading ${ATLAS_PLATES[key].title}...`);
      loadAtlasPlateTexture(ATLAS_PLATES[key].src, { keyOutWhite: false, maxAnisotropy: maxAniso })
        .then(tex => {
          if (disposed || loadedRegionalKey !== key) return;
          regFaceMat.map = tex;
          regFaceMat.bumpMap = tex;
          regFaceMat.bumpScale = 0.022;
          regFaceMat.needsUpdate = true;
          setLoadingMsg('');
          requestRender();
        })
        .catch(() => {
          if (!disposed) setLoadingMsg('');
        });
    };

    // Custom user GLB / glTF loader pipeline
    let loadedGlbUrl: string | null = null;
    let glbRoot: THREE.Object3D | null = null;
    let glbMeshes: THREE.Mesh[] = [];
    const glbOriginalColors = new Map<
      string,
      {
        color: THREE.Color;
        emissive: THREE.Color;
        emissiveIntensity: number;
        opacity: number;
        transparent: boolean;
      }
    >();

    const clearCustomGlb = () => {
      if (glbRoot) {
        glbGroup.remove(glbRoot);
        glbRoot.traverse(obj => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry?.dispose();
            const mats = Array.isArray(m.material) ? m.material : [m.material];
            mats.forEach(mat => mat?.dispose?.());
          }
        });
        glbRoot = null;
      }
      glbMeshes = [];
      glbOriginalColors.clear();
    };

    const ensureCustomGlbLoaded = (url: string) => {
      if (loadedGlbUrl === url) return;
      loadedGlbUrl = url;
      clearCustomGlb();
      setLoadingMsg('Loading custom GLB/glTF anatomical meshes...');
      propsRef.current.onGlbError(null);

      gltfLoader.load(
        url,
        gltf => {
          if (disposed || loadedGlbUrl !== url) return;
          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const scale = 3.75 / maxDim;
          root.scale.setScalar(scale);
          root.position.set(
            -center.x * scale,
            -box.min.y * scale - BODY_H / 2 + 0.02,
            -center.z * scale
          );

          const discovered: GlbMeshInfo[] = [];
          root.traverse(obj => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              const cloneMat = (mesh.material as THREE.MeshStandardMaterial)?.clone?.();
              if (cloneMat) {
                mesh.material = cloneMat;
                glbOriginalColors.set(mesh.uuid, {
                  color: cloneMat.color ? cloneMat.color.clone() : new THREE.Color(0xffffff),
                  emissive: cloneMat.emissive
                    ? cloneMat.emissive.clone()
                    : new THREE.Color(0x000000),
                  emissiveIntensity: cloneMat.emissiveIntensity ?? 0,
                  opacity: cloneMat.opacity ?? 1,
                  transparent: Boolean(cloneMat.transparent)
                });
              }
              glbMeshes.push(mesh);
              const friendlyName = mesh.name || `Structure_${discovered.length + 1}`;
              const mapped = findLabStructureByMeshName(friendlyName);
              discovered.push({
                uuid: mesh.uuid,
                name: friendlyName,
                visible: true,
                mappedStructureId: mapped?.id
              });
            }
          });

          glbRoot = root;
          glbGroup.add(root);
          propsRef.current.onGlbMeshesLoaded(discovered);
          setLoadingMsg('');
          cameraGoalRef.current = {
            pos: new THREE.Vector3(1.85, 0.42, 4.75),
            target: new THREE.Vector3(0, -0.04, 0),
            active: true
          };
          requestRender();
        },
        undefined,
        () => {
          if (disposed) return;
          setLoadingMsg('');
          propsRef.current.onGlbError(
            'Could not parse this 3D file. Please choose a valid .glb or .gltf anatomical model.'
          );
        }
      );
    };

    // Pin markers pool (for regional dissection plate view)
    const pinGeo = new THREE.SphereGeometry(0.056, 16, 16);
    const haloGeo = new THREE.RingGeometry(0.078, 0.116, 24);
    const pinPool: Array<{
      mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
      halo: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
      struct: LabStructure | null;
    }> = [];

    const ensurePinPoolSize = (needed: number) => {
      while (pinPool.length < needed) {
        const mat = new THREE.MeshStandardMaterial({
          color: 0x2563eb,
          emissive: 0x1d4ed8,
          emissiveIntensity: 0.5,
          roughness: 0.25,
          metalness: 0.25
        });
        const mesh = new THREE.Mesh(pinGeo, mat);
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.92
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        mesh.add(halo);
        mesh.visible = false;
        pinGroup.add(mesh);
        pinPool.push({ mesh, halo, struct: null });
      }
    };

    // Raycaster pointer picking (cleanly distinguishes camera orbit drag vs structure tap)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const handleDown = (ev: PointerEvent) => {
      downPos = { x: ev.clientX, y: ev.clientY };
      cameraGoalRef.current.active = false;
    };

    const handleUp = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) > 9) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const p = propsRef.current;

      if (p.viewMode === 'zanatomy') {
        const pickable: THREE.Mesh[] = [];
        zModules.forEach(mod => {
          if (!mod.root.visible) return;
          mod.meshes.forEach(m => {
            const ud = m.userData as { isGhost?: boolean };
            if (m.visible && !ud.isGhost) pickable.push(m);
          });
        });
        const hits = raycaster.intersectObjects(pickable, false);
        if (hits.length > 0) {
          const hitMesh = hits[0].object as THREE.Mesh;
          const ud = hitMesh.userData as {
            zaKey?: string;
            zaName?: string;
            moduleId?: ZAnatomyModuleId;
            anatomySystem?: LabSystemId;
            mappedStructureId?: string;
          };
          const zaName = ud.zaName || 'Unnamed Structure';
          const mapped = ud.mappedStructureId
            ? findLabStructureByMeshName(zaName)
            : findLabStructureByMeshName(zaName);

          p.onSelectGlbMesh({
            uuid: ud.zaKey || hitMesh.uuid,
            name: zaName,
            visible: true,
            mappedStructureId: mapped?.id,
            system: ud.anatomySystem,
            moduleId: ud.moduleId
          });
          if (mapped) {
            p.onSelectStructure(mapped);
          }
        }
        return;
      }

      if (p.viewMode === 'glb' && glbMeshes.length > 0) {
        const visibleMeshes = glbMeshes.filter(m => m.visible);
        const hits = raycaster.intersectObjects(visibleMeshes, false);
        if (hits.length > 0) {
          const hitMesh = hits[0].object as THREE.Mesh;
          const mapped = findLabStructureByMeshName(hitMesh.name);
          p.onSelectGlbMesh({
            uuid: hitMesh.uuid,
            name: hitMesh.name || 'Unnamed Structure',
            visible: hitMesh.visible,
            mappedStructureId: mapped?.id
          });
          if (mapped) p.onSelectStructure(mapped);
        }
        return;
      }

      const activePinMeshes = pinPool.filter(x => x.mesh.visible && x.struct).map(x => x.mesh);
      const hits = raycaster.intersectObjects(activePinMeshes, false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const found = pinPool.find(x => x.mesh === hitObj);
        if (found?.struct) p.onSelectStructure(found.struct);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handleDown);
    renderer.domElement.addEventListener('pointerup', handleUp);

    let rafId = 0;
    let needsRender = true;
    let lastTime = performance.now();

    const syncZAnatomyState = (
      p: typeof propsRef.current,
      clippingActive: boolean
    ) => {
      const targetSys: LabSystemId | 'all' = p.showAllSystems ? 'all' : p.activeSystem;
      const reqMods = getRequiredModulesForSystem(targetSys, p.boneFrameMode);
      const reqSet = new Set<ZAnatomyModuleId>(reqMods);

      reqMods.forEach(mId => loadZAnatomyModule(mId));

      // Clear previous temporary highlight clones before updating
      highlightedMeshes.forEach((origMat, mesh) => {
        const curMat = mesh.material;
        mesh.material = origMat;
        if (curMat && !Array.isArray(curMat) && curMat !== ghostBoneMat) {
          curMat.dispose();
        } else if (Array.isArray(curMat)) {
          curMat.forEach(cm => cm !== ghostBoneMat && cm.dispose());
        }
      });
      highlightedMeshes.clear();

      const planes = clippingActive ? [clipPlane] : [];
      ghostBoneMat.clippingPlanes = planes;

      zModules.forEach((mod, modId) => {
        const modNeeded = reqSet.has(modId);
        mod.root.visible = modNeeded;
        if (!modNeeded) return;

        // Keep clipping planes synced on shared module materials
        mod.uniqueMaterials.forEach(mat => {
          mat.clippingPlanes = planes;
        });

        const isGhostBoneMod =
          !p.showAllSystems &&
          p.activeSystem !== 'skeletal' &&
          modId === 'skeletal' &&
          p.boneFrameMode === 'ghost';

        mod.meshes.forEach(mesh => {
          const ud = mesh.userData as {
            zaKey?: string;
            anatomySystem?: LabSystemId;
            mappedStructureId?: string;
            baseMaterial?: THREE.Material | THREE.Material[];
            isGhost?: boolean;
          };

          const zaKey = ud.zaKey || mesh.uuid;
          const sys = ud.anatomySystem || 'muscular';

          // System isolation filter inside visceral.glb (e.g. Respiratory vs Digestive vs Urinary)
          let matchesSystem = true;
          if (!p.showAllSystems) {
            if (modId === 'skeletal') {
              matchesSystem = p.activeSystem === 'skeletal' || p.boneFrameMode !== 'off';
            } else if (modId === 'joints') {
              matchesSystem = p.activeSystem === 'skeletal';
            } else {
              matchesSystem = sys === p.activeSystem;
            }
          }

          if (!matchesSystem) {
            mesh.visible = false;
            return;
          }

          // Hide / Isolate filtering (only hide skeletal bones if user is viewing skeletal/all)
          if (isGhostBoneMod) {
            mesh.visible = !p.isolatedGlbUuid && !p.isolatedStructureId;
            if (mesh.material !== ghostBoneMat) {
              mesh.material = ghostBoneMat;
            }
            ud.isGhost = true;
            return;
          }

          ud.isGhost = false;
          if (ud.baseMaterial && mesh.material !== ud.baseMaterial) {
            mesh.material = ud.baseMaterial;
          }

          const isHidden =
            p.glbHiddenUuids.has(zaKey) ||
            (ud.mappedStructureId ? p.hiddenStructureIds.has(ud.mappedStructureId) : false);

          const isoMatch = p.isolatedGlbUuid
            ? zaKey === p.isolatedGlbUuid
            : p.isolatedStructureId
            ? ud.mappedStructureId === p.isolatedStructureId
            : true;

          mesh.visible = !isHidden && isoMatch;
          if (!mesh.visible) return;

          // Selection Highlight (only allocate temporary highlight material for selected mesh)
          const isSelected =
            (p.selectedGlbUuid && zaKey === p.selectedGlbUuid) ||
            (!p.selectedGlbUuid &&
              ud.mappedStructureId &&
              p.selectedStructure?.id === ud.mappedStructureId);

          if (isSelected && ud.baseMaterial) {
            const origMat = ud.baseMaterial;
            const cloneOne = (m: THREE.Material) => {
              const c = m.clone() as THREE.MeshStandardMaterial;
              if (c.emissive) {
                c.emissive.setHex(0x2563eb);
                c.emissiveIntensity = 0.78;
              }
              c.clippingPlanes = planes;
              return c;
            };
            if (Array.isArray(origMat)) {
              highlightedMeshes.set(mesh, origMat);
              mesh.material = origMat.map(cloneOne);
            } else {
              highlightedMeshes.set(mesh, origMat);
              mesh.material = cloneOne(origMat);
            }
          }
        });
      });

      emitDiscoveredZMeshes();
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const p = propsRef.current;

      // Cross-section clipping plane configuration
      const clippingActive = p.clipAxis !== 'none';
      if (clippingActive) {
        if (p.clipAxis === 'axial') {
          clipPlane.normal.set(0, -1, 0);
          clipPlane.constant = p.clipOffset * 1.95;
        } else if (p.clipAxis === 'sagittal') {
          clipPlane.normal.set(-1, 0, 0);
          clipPlane.constant = p.clipOffset * 0.85;
        } else {
          clipPlane.normal.set(0, 0, -1);
          clipPlane.constant = p.clipOffset * 0.45;
        }
      }

      const isZAnatomy = p.viewMode === 'zanatomy';
      const isRegional = p.viewMode === 'regional';
      const isCustomGlb = p.viewMode === 'glb';

      // Pedestal ring & regional border color accent matches active system (royal blue for Full Body)
      const activeSysColor = p.showAllSystems
        ? 0x2563eb
        : getLabSystemMeta(p.activeSystem).colorHex;
      ringMat.color.setHex(activeSysColor);
      ringMat.emissive.setHex(activeSysColor);
      ringMat.emissiveIntensity = 0.72;
      regEdgeMat.color.setHex(activeSysColor);

      controls.autoRotate = Boolean(p.autoRotate);

      zAnatomyGroup.visible = isZAnatomy;
      regionalGroup.visible = isRegional;
      glbGroup.visible = isCustomGlb;
      pinGroup.visible = isRegional && p.showPins;

      if (isZAnatomy) {
        syncZAnatomyState(p, clippingActive);
      } else if (isRegional) {
        ensureRegionalPlate(p.regionalPlateKey);

        // Sync structure pins on regional dissection plate
        const pinned = p.structuresInView.filter(s => {
          if (!s.pin || !s.plateKey) return false;
          if (p.hiddenStructureIds.has(s.id)) return false;
          if (p.isolatedStructureId && s.id !== p.isolatedStructureId) return false;
          return s.plateKey === p.regionalPlateKey;
        });

        ensurePinPoolSize(pinned.length);
        pinPool.forEach((slot, idx) => {
          if (idx >= pinned.length) {
            slot.mesh.visible = false;
            slot.struct = null;
            return;
          }
          const struct = pinned[idx];
          slot.struct = struct;
          slot.mesh.visible = true;

          const pin = struct.pin!;
          const px = (pin.x / 100 - 0.5) * REGIONAL_W;
          const py = (0.5 - pin.y / 100) * REGIONAL_H;
          slot.mesh.position.set(px, py, 0.06);

          const isSelected = p.selectedStructure?.id === struct.id;
          const sysColor = getLabSystemMeta(struct.system).colorHex;
          slot.mesh.scale.setScalar(isSelected ? 1.55 : 0.96);
          slot.halo.visible = isSelected;
          slot.halo.quaternion.copy(camera.quaternion);
          slot.mesh.material.color.setHex(
            p.examHideNames ? 0x2563eb : isSelected ? 0xffffff : sysColor
          );
          slot.mesh.material.emissive.setHex(
            p.examHideNames ? 0x1d4ed8 : isSelected ? 0x3b82f6 : sysColor
          );
          slot.mesh.material.emissiveIntensity = isSelected ? 0.95 : 0.42;
        });
      } else if (isCustomGlb && p.glbUrl) {
        ensureCustomGlbLoaded(p.glbUrl);
        glbMeshes.forEach(mesh => {
          mesh.visible = !p.glbHiddenUuids.has(mesh.uuid);
          const orig = glbOriginalColors.get(mesh.uuid);
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if (!mat || !orig) return;
          mat.clippingPlanes = clippingActive ? [clipPlane] : [];
          const isSelected = p.selectedGlbUuid === mesh.uuid;
          if (isSelected) {
            mat.emissive.setHex(0x2563eb);
            mat.emissiveIntensity = 0.65;
            mat.opacity = 1;
            mat.transparent = false;
          } else {
            mat.emissive.copy(orig.emissive);
            mat.emissiveIntensity = orig.emissiveIntensity;
            mat.opacity = orig.opacity;
            mat.transparent = orig.transparent;
          }
        });
      }

      // Smooth damped camera preset / focus transitions
      let keepAnimating = false;
      if (cameraGoalRef.current.active) {
        const g = cameraGoalRef.current;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, g.pos.x, 7.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, g.pos.y, 7.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, g.pos.z, 7.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, g.target.x, 7.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, g.target.y, 7.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, g.target.z, 7.5, dt);
        if (
          camera.position.distanceTo(g.pos) < 0.02 &&
          controls.target.distanceTo(g.target) < 0.02
        ) {
          cameraGoalRef.current.active = false;
        } else {
          keepAnimating = true;
        }
      }

      if (controls.update()) keepAnimating = true;
      if (p.autoRotate) keepAnimating = true;
      renderer.render(scene, camera);

      if (keepAnimating || needsRender) {
        needsRender = false;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const requestRender = () => {
      needsRender = true;
      if (!rafId && !disposed) rafId = window.requestAnimationFrame(renderFrame);
    };
    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    const ro = new ResizeObserver(entries => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(100, entry.contentRect.width);
      const h = Math.max(100, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    });
    ro.observe(host);

    requestRender();

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handleDown);
      renderer.domElement.removeEventListener('pointerup', handleUp);

      highlightedMeshes.forEach((origMat, mesh) => {
        const curMat = mesh.material;
        mesh.material = origMat;
        if (curMat && !Array.isArray(curMat) && curMat !== ghostBoneMat) {
          curMat.dispose();
        }
      });
      highlightedMeshes.clear();

      zModules.forEach(mod => {
        mod.meshes.forEach(m => m.geometry?.dispose());
        mod.uniqueMaterials.forEach(mat => mat.dispose());
      });
      zModules.clear();

      clearCustomGlb();
      dracoLoader.dispose();
      ghostBoneMat.dispose();

      plinthGeo.dispose();
      plinthMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      floorTex.dispose();
      regFrameGeo.dispose();
      regFrameMat.dispose();
      regEdgeGeo.dispose();
      regEdgeMat.dispose();
      regFaceGeo.dispose();
      regFaceMat.dispose();
      regBackMat.dispose();
      pinGeo.dispose();
      haloGeo.dispose();
      pinPool.forEach(x => {
        x.mesh.material.dispose();
        x.halo.material.dispose();
      });
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      backdropTex.dispose();
      envTex?.dispose();
      pmrem?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="relative w-full h-[460px] sm:h-[580px] bg-[#060B16] select-none overflow-hidden">
      <div ref={hostRef} className="w-full h-full touch-none cursor-grab active:cursor-grabbing" />

      {/* Minimal static active-system badge (no backdrop-blur over WebGL, no pulsating dots) */}
      <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1.5 rounded-lg bg-[#0B1222]/90 border border-[#1E293B] text-white text-[11px] font-bold flex items-center gap-2">
        <span
          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
            showAllSystems ? 'bg-[#2563EB]' : systemMeta.swatch
          }`}
        />
        <span>
          {viewMode === 'glb'
            ? 'Custom GLB · Tap any mesh · Drag 360°'
            : viewMode === 'regional'
            ? `${ATLAS_PLATES[regionalPlateKey].title} · Tap any pin`
            : showAllSystems
            ? 'Full Body 3D Atlas · Tap any structure'
            : `${systemMeta.label} System · Tap any 3D structure`}
        </span>
      </div>

      {loadingMsg && (
        <div className="pointer-events-none absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-[#1D4ED8] text-white text-[11px] font-bold">
          {loadingMsg}
        </div>
      )}

      {loadErrorMsg && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 px-3 py-2 rounded-xl bg-rose-950/90 border border-rose-700 text-rose-200 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{loadErrorMsg}</span>
        </div>
      )}

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center p-6 bg-[#060B16] text-white text-center text-sm">
          <p>{webglError}</p>
        </div>
      )}
    </div>
  );
};
