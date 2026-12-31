import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  LabStructure,
  LabSystemId,
  findLabStructureByMeshName,
  getLabSystemMeta
} from '../../data/anatomyLabCatalog.ts';
import { ATLAS_PLATES, AtlasPlateKey } from '../../data/atlasPlates.ts';
import {
  createStudioBackdropTexture,
  createTurntableRingTexture,
  isSoftwareGlRenderer,
  loadAtlasPlateTexture
} from '../../utils/atlasTexture3D.ts';
import { buildSolidAnatomicalFigure, SolidFigureAssets } from '../../utils/atlasVolume3D.ts';
import { Upload, AlertTriangle } from 'lucide-react';

export type CameraPresetId =
  | 'anterior'
  | 'posterior'
  | 'left'
  | 'right'
  | 'superior'
  | 'inferior'
  | 'iso';

export type CrossSectionAxis = 'none' | 'axial' | 'sagittal' | 'coronal';

export interface GlbMeshInfo {
  uuid: string;
  name: string;
  visible: boolean;
  mappedStructureId?: string;
}

interface Props {
  activeSystem: LabSystemId;
  viewMode: 'specimen' | 'regional' | 'glb';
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
  clipAxis: CrossSectionAxis;
  clipOffset: number; // -1 .. 1
  cameraPresetTrigger: { preset: CameraPresetId; seq: number } | null;
  rotateStepTrigger?: { deltaRad: number; seq: number } | null;
  autoRotate?: boolean;
  focusPinTrigger: { struct: LabStructure; seq: number } | null;
  onSelectStructure: (struct: LabStructure) => void;
  onSelectGlbMesh: (mesh: GlbMeshInfo) => void;
  onGlbMeshesLoaded: (meshes: GlbMeshInfo[]) => void;
  onGlbError: (msg: string | null) => void;
  onRequestUploadGlb: () => void;
}

const BODY_W = 2.95;
const BODY_H = 3.95;
const REGIONAL_W = 4.15;
const REGIONAL_H = 3.12;

function getPresetCamera(preset: CameraPresetId): {
  pos: [number, number, number];
  target: [number, number, number];
} {
  switch (preset) {
    case 'anterior':
      return { pos: [0, 0.08, 4.95], target: [0, 0, 0] };
    case 'posterior':
      return { pos: [0, 0.08, -4.95], target: [0, 0, 0] };
    case 'left':
      return { pos: [-4.8, 0.16, 0.15], target: [0, 0, 0] };
    case 'right':
      return { pos: [4.8, 0.16, 0.15], target: [0, 0, 0] };
    case 'superior':
      return { pos: [0, 5.2, 0.65], target: [0, 0.15, 0] };
    case 'inferior':
      return { pos: [0, -4.5, 2.2], target: [0, -0.2, 0] };
    case 'iso':
    default:
      return { pos: [1.9, 0.45, 4.65], target: [0, 0, 0] };
  }
}

export const AnatomyModelViewport: React.FC<Props> = ({
  activeSystem,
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
  clipAxis,
  clipOffset,
  cameraPresetTrigger,
  rotateStepTrigger = null,
  autoRotate = false,
  focusPinTrigger,
  onSelectStructure,
  onSelectGlbMesh,
  onGlbMeshesLoaded,
  onGlbError,
  onRequestUploadGlb
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [loadingMsg, setLoadingMsg] = useState<string>('Initializing 3D Anatomy Lab...');

  const systemMeta = getLabSystemMeta(activeSystem);
  const showMissingGlbOverlay = viewMode === 'specimen' && !systemMeta.hasLocalPlate;

  const propsRef = useRef({
    activeSystem,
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
    pos: new THREE.Vector3(1.9, 0.45, 4.65),
    target: new THREE.Vector3(0, 0, 0),
    active: false
  });
  const specimenSamplerRef = useRef<((xPct: number, yPct: number, isBack: boolean) => number) | null>(
    null
  );

  // Sync latest React props into mutable ref without rebuilding WebGL context
  useEffect(() => {
    propsRef.current = {
      activeSystem,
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
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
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
    if (!s.pin || !s.plateKey) return;

    if (viewMode === 'regional' || s.plateKey === 'lungs_thorax' || !s.plateKey.includes('anterior') && !s.plateKey.includes('posterior')) {
      const tx = (s.pin.x / 100 - 0.5) * REGIONAL_W;
      const ty = (0.5 - s.pin.y / 100) * REGIONAL_H;
      cameraGoalRef.current = {
        pos: new THREE.Vector3(tx * 0.72, ty * 0.72 + 0.08, 2.8),
        target: new THREE.Vector3(tx, ty, 0),
        active: true
      };
    } else {
      const isBack = s.plateKey.includes('posterior');
      const tx = ((isBack ? 1 - s.pin.x / 100 : s.pin.x / 100) - 0.5) * BODY_W;
      const ty = (0.5 - s.pin.y / 100) * BODY_H;
      const surfZ = specimenSamplerRef.current
        ? specimenSamplerRef.current(s.pin.x, s.pin.y, isBack)
        : isBack
        ? -0.22
        : 0.22;
      const sign = isBack ? -1 : 1;
      cameraGoalRef.current = {
        pos: new THREE.Vector3(tx + sign * 0.42, ty + 0.14, surfZ + sign * 2.15),
        target: new THREE.Vector3(tx, ty, surfZ),
        active: true
      };
    }
    requestRenderRef.current();
  }, [focusPinTrigger, viewMode]);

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

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(39, width / height, 0.08, 80);
    camera.position.set(1.9, 0.45, 4.65);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !softwareGl;
    controls.dampingFactor = 0.08;
    controls.enableRotate = true;
    controls.rotateSpeed = 0.85;
    controls.autoRotate = Boolean(propsRef.current.autoRotate);
    controls.autoRotateSpeed = 1.65;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.minDistance = 0.7;
    controls.maxDistance = 14.0;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN
    };
    cameraRef.current = camera;
    controlsRef.current = controls;

    // Sculptural 4-point laboratory lighting
    const hemi = new THREE.HemisphereLight(0xeef6ff, 0x1e293b, 0.95);
    const frontKey = new THREE.DirectionalLight(0xfffaf2, 1.55);
    frontKey.position.set(3.8, 5.2, 6.0);
    const backKey = new THREE.DirectionalLight(0xdbeafe, 1.45);
    backKey.position.set(-3.8, 4.8, -6.0);
    const rimLeft = new THREE.DirectionalLight(0x60a5fa, 0.75);
    rimLeft.position.set(-6.0, 2.0, 0.4);
    const rimRight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    rimRight.position.set(6.0, 1.6, -0.4);
    scene.add(hemi, frontKey, backKey, rimLeft, rimRight);

    // Unified Medical Lab Pedestal Stage (single clean dark-navy disk + royal-blue accent ring)
    const plinthGeo = new THREE.CylinderGeometry(1.48, 1.64, 0.16, 64);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x132038,
      metalness: 0.45,
      roughness: 0.34
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -BODY_H / 2 - 0.09;
    scene.add(plinth);

    const ringGeo = new THREE.TorusGeometry(1.5, 0.016, 12, 72);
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

    // Active Cross-Section Clipping Plane (active for GLB/glTF & sculpted meshes)
    const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);

    // Scene containers (mutually exclusive — ZERO overlapping stacked pancakes!)
    const specimenGroup = new THREE.Group();
    const regionalGroup = new THREE.Group();
    const glbGroup = new THREE.Group();
    const pinGroup = new THREE.Group();
    scene.add(specimenGroup, regionalGroup, glbGroup, pinGroup);

    // Regional high-res slab (used for Heart, Brachial Plexus, Circle of Willis, Femoral Triangle, Thorax/Lungs)
    const regFrameGeo = new THREE.BoxGeometry(REGIONAL_W + 0.14, REGIONAL_H + 0.14, 0.14);
    const regFrameMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.45,
      roughness: 0.3
    });
    const regFrame = new THREE.Mesh(regFrameGeo, regFrameMat);
    regFrame.position.z = -0.072;
    regionalGroup.add(regFrame);

    const regEdgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(REGIONAL_W + 0.16, REGIONAL_H + 0.16, 0.15));
    const regEdgeMat = new THREE.LineBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0.9 });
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

    // Specimen figure cache (ONE displayed at a time — clean single-body medical lab!)
    const specimenCache = new Map<LabSystemId, SolidFigureAssets>();
    let loadingSystem: LabSystemId | null = null;
    let currentDisplayedSystem: LabSystemId | null = null;

    const showSpecimenSystem = (sys: LabSystemId) => {
      const meta = getLabSystemMeta(sys);
      if (!meta.hasLocalPlate || meta.localPlateKind !== 'full_body_3d' || !meta.anteriorPlate || !meta.posteriorPlate) {
        specimenGroup.children.forEach(c => (c.visible = false));
        specimenSamplerRef.current = null;
        setLoadingMsg('');
        return;
      }

      if (currentDisplayedSystem === sys && specimenCache.has(sys)) {
        const cached = specimenCache.get(sys)!;
        specimenSamplerRef.current = cached.sampleSurfaceZ;
        specimenGroup.children.forEach(c => (c.visible = c === cached.group));
        return;
      }

      specimenGroup.children.forEach(c => (c.visible = false));
      const existing = specimenCache.get(sys);
      if (existing) {
        existing.group.visible = true;
        currentDisplayedSystem = sys;
        specimenSamplerRef.current = existing.sampleSurfaceZ;
        setLoadingMsg('');
        requestRender();
        return;
      }

      if (loadingSystem === sys) return;
      loadingSystem = sys;
      setLoadingMsg(`Loading 3D ${meta.label} specimen...`);

      buildSolidAnatomicalFigure({
        anteriorSrc: ATLAS_PLATES[meta.anteriorPlate].src,
        posteriorSrc: ATLAS_PLATES[meta.posteriorPlate].src,
        width: BODY_W,
        height: BODY_H,
        isSkeletal: sys === 'skeletal',
        isNervous: sys === 'nervous',
        isVascular: sys === 'cardiovascular',
        maxAnisotropy: maxAniso,
        initialOpacity: 1,
        solidMode: true
      })
        .then(assets => {
          if (disposed) {
            assets.geometries.forEach(g => g.dispose());
            assets.textures.forEach(t => t.dispose());
            assets.frontMat.dispose();
            assets.backMat.dispose();
            assets.sideMat.dispose();
            return;
          }
          specimenCache.set(sys, assets);
          specimenGroup.add(assets.group);
          if (propsRef.current.activeSystem === sys && propsRef.current.viewMode === 'specimen') {
            specimenGroup.children.forEach(c => (c.visible = c === assets.group));
            currentDisplayedSystem = sys;
            specimenSamplerRef.current = assets.sampleSurfaceZ;
          } else {
            assets.group.visible = false;
          }
          if (loadingSystem === sys) loadingSystem = null;
          setLoadingMsg('');
          requestRender();
        })
        .catch(() => {
          if (!disposed) {
            loadingSystem = null;
            setLoadingMsg('');
          }
        });
    };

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

    // GLB / glTF loader pipeline
    const gltfLoader = new GLTFLoader();
    let loadedGlbUrl: string | null = null;
    let glbRoot: THREE.Object3D | null = null;
    let glbMeshes: THREE.Mesh[] = [];
    const glbOriginalColors = new Map<string, { color: THREE.Color; emissive: THREE.Color; emissiveIntensity: number; opacity: number; transparent: boolean }>();

    const clearGlb = () => {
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

    const ensureGlbLoaded = (url: string) => {
      if (loadedGlbUrl === url) return;
      loadedGlbUrl = url;
      clearGlb();
      setLoadingMsg('Loading GLB/glTF 3D anatomical meshes...');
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
          root.position.set(-center.x * scale, -box.min.y * scale - BODY_H / 2 + 0.02, -center.z * scale);

          const discovered: GlbMeshInfo[] = [];
          root.traverse(obj => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              const cloneMat = (mesh.material as THREE.MeshStandardMaterial)?.clone?.();
              if (cloneMat) {
                mesh.material = cloneMat;
                glbOriginalColors.set(mesh.uuid, {
                  color: cloneMat.color ? cloneMat.color.clone() : new THREE.Color(0xffffff),
                  emissive: cloneMat.emissive ? cloneMat.emissive.clone() : new THREE.Color(0x000000),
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
            pos: new THREE.Vector3(1.9, 0.45, 4.75),
            target: new THREE.Vector3(0, 0, 0),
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

    // Pin markers pool (for single-specimen & regional modes)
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

    // Pointer picking (distinguish drag vs tap cleanly for Android touch!)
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
          clipPlane.constant = p.clipOffset * 2.1;
        } else if (p.clipAxis === 'sagittal') {
          clipPlane.normal.set(-1, 0, 0);
          clipPlane.constant = p.clipOffset * 1.5;
        } else {
          clipPlane.normal.set(0, 0, -1);
          clipPlane.constant = p.clipOffset * 0.9;
        }
      }

      const isSpecimen = p.viewMode === 'specimen';
      const isRegional = p.viewMode === 'regional';
      const isGlb = p.viewMode === 'glb';

      // Color-code pedestal glow ring & regional border to clearly differentiate the active system
      const activeSysColor = getLabSystemMeta(p.activeSystem).colorHex;
      ringMat.color.setHex(activeSysColor);
      ringMat.emissive.setHex(activeSysColor);
      ringMat.emissiveIntensity = 0.72;
      regEdgeMat.color.setHex(activeSysColor);

      controls.autoRotate = Boolean(p.autoRotate);

      specimenGroup.visible = isSpecimen;
      regionalGroup.visible = isRegional;
      glbGroup.visible = isGlb;
      pinGroup.visible = !isGlb && p.showPins;

      if (isSpecimen) {
        showSpecimenSystem(p.activeSystem);
        const curAssets = specimenCache.get(p.activeSystem);
        if (curAssets) {
          const planes = clippingActive ? [clipPlane] : [];
          curAssets.frontMat.clippingPlanes = planes;
          curAssets.backMat.clippingPlanes = planes;
          curAssets.sideMat.clippingPlanes = planes;
        }
      } else if (isRegional) {
        ensureRegionalPlate(p.regionalPlateKey);
      } else if (isGlb && p.glbUrl) {
        ensureGlbLoaded(p.glbUrl);
        glbMeshes.forEach(mesh => {
          mesh.visible = !p.glbHiddenUuids.has(mesh.uuid);
          const orig = glbOriginalColors.get(mesh.uuid);
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if (!mat || !orig) return;
          mat.clippingPlanes = clippingActive ? [clipPlane] : [];
          const isSelected = p.selectedGlbUuid === mesh.uuid;
          if (isSelected) {
            mat.emissive.setHex(0x2563eb);
            mat.emissiveIntensity = 0.6;
            mat.opacity = 1;
            mat.transparent = false;
          } else {
            mat.emissive.copy(orig.emissive);
            mat.emissiveIntensity = orig.emissiveIntensity;
            const dimOthers = Boolean(p.selectedGlbUuid);
            mat.opacity = dimOthers ? Math.min(orig.opacity, 0.42) : orig.opacity;
            mat.transparent = dimOthers || orig.transparent;
          }
        });
      }

      // Sync structure pins on specimen/regional view
      if (!isGlb) {
        const pinned = p.structuresInView.filter(s => {
          if (!s.pin || !s.plateKey) return false;
          if (p.hiddenStructureIds.has(s.id)) return false;
          if (p.isolatedStructureId && s.id !== p.isolatedStructureId) return false;
          if (isRegional) return s.plateKey === p.regionalPlateKey;
          const sysMeta = getLabSystemMeta(p.activeSystem);
          return (
            s.system === p.activeSystem &&
            (s.plateKey === sysMeta.anteriorPlate || s.plateKey === sysMeta.posteriorPlate)
          );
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
          if (isRegional) {
            const px = (pin.x / 100 - 0.5) * REGIONAL_W;
            const py = (0.5 - pin.y / 100) * REGIONAL_H;
            slot.mesh.position.set(px, py, 0.06);
          } else {
            const isBack = Boolean(struct.plateKey?.includes('posterior'));
            const px = ((isBack ? 1 - pin.x / 100 : pin.x / 100) - 0.5) * BODY_W;
            const py = (0.5 - pin.y / 100) * BODY_H;
            const surfZ = specimenSamplerRef.current
              ? specimenSamplerRef.current(pin.x, pin.y, isBack)
              : isBack
              ? -0.22
              : 0.22;
            slot.mesh.position.set(px, py, surfZ + (isBack ? -0.045 : 0.045));
          }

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
      }

      // Smooth damped camera preset transitions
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
          camera.position.distanceTo(g.pos) < 0.025 &&
          controls.target.distanceTo(g.target) < 0.025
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

      clearGlb();
      specimenCache.forEach(a => {
        a.geometries.forEach(g => g.dispose());
        a.textures.forEach(t => t.dispose());
        a.frontMat.dispose();
        a.backMat.dispose();
        a.sideMat.dispose();
      });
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
      backdropTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="relative w-full h-[460px] sm:h-[580px] bg-[#060B16] select-none overflow-hidden">
      <div ref={hostRef} className="w-full h-full touch-none cursor-grab active:cursor-grabbing" />

      {/* Minimal static active-system badge (no backdrop-blur over WebGL, no pulsating dots) */}
      <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1.5 rounded-lg bg-[#0B1222]/90 border border-[#1E293B] text-white text-[11px] font-bold flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${systemMeta.swatch}`} />
        <span>
          {viewMode === 'glb'
            ? 'GLB 3D Model · Tap any mesh · Drag 360°'
            : `${systemMeta.label} System · Drag to rotate 360°`}
        </span>
      </div>

      {loadingMsg && (
        <div className="pointer-events-none absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-[#1D4ED8] text-white text-[11px] font-bold">
          {loadingMsg}
        </div>
      )}

      {/* Honest placeholder overlay when a visceral system needs an external GLB asset */}
      {showMissingGlbOverlay && (
        <div className="absolute inset-0 flex items-center justify-center p-5 bg-[#060B16]/90">
          <div className="max-w-md w-full rounded-2xl bg-[#0F172A] border border-[#1D4ED8]/50 p-5 text-center space-y-3 text-white">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#1D4ED8]/20 text-[#60A5FA]">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold">
              {systemMeta.label} 3D Mesh Asset Needed
            </h3>
            <p className="text-xs text-[#CBD5E1] leading-relaxed">
              No external <span className="font-mono text-[#93C5FD]">{systemMeta.expectedGlbPath}</span>{' '}
              model is bundled yet—so we do not render fake shapes as human organs. All MBBS notes,
              relations, clinical correlations, and viva questions for this system are ready in the
              side panel.
            </p>
            <button
              type="button"
              onClick={onRequestUploadGlb}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Load Local .GLB / .GLTF Anatomical Model</span>
            </button>
          </div>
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
