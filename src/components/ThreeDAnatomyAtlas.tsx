import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_LAB_STRUCTURES,
  LAB_SYSTEMS,
  LabLearningMode,
  LabStructure,
  LabSystemId,
  Z_ANATOMY_MODULE_URLS,
  findLabStructureByMeshName,
  getLabSystemMeta
} from '../data/anatomyLabCatalog.ts';
import { AtlasPlateKey } from '../data/atlasPlates.ts';
import { AtlasSystem } from '../data/anatomyAtlas3DData.ts';
import {
  AnatomyModelViewport,
  BoneFrameMode,
  CameraPresetId,
  CrossSectionAxis,
  GlbMeshInfo
} from './anatomy/AnatomyModelViewport.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import confetti from 'canvas-confetti';
import { apiUrl, isStaticOnlyHost } from '../utils/api.ts';
import {
  Search,
  RotateCcw,
  Eye,
  EyeOff,
  Crosshair,
  Upload,
  Stethoscope,
  GraduationCap,
  BookOpen,
  Compass,
  Mic,
  Bot,
  BookmarkPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  AlertTriangle,
  Scissors,
  X,
  Timer,
  Database,
  RefreshCcw,
  Maximize2,
  Minimize2,
  RotateCw,
  Play,
  Pause,
  Bone
} from 'lucide-react';

interface Props {
  initialSystem?: AtlasSystem;
  initialStructureId?: string;
  onOpenAi?: (prompt?: string, topicTitle?: string) => void;
  compact?: boolean;
}

const REGIONAL_PLATES: Array<{ plateKey: AtlasPlateKey; label: string; system: LabSystemId }> = [
  { plateKey: 'heart_coronary', label: 'Heart & Coronaries', system: 'cardiovascular' },
  { plateKey: 'brachial_plexus', label: 'Brachial Plexus', system: 'nervous' },
  { plateKey: 'circle_of_willis', label: 'Circle of Willis', system: 'cardiovascular' },
  { plateKey: 'femoral_triangle', label: 'Femoral Triangle', system: 'cardiovascular' },
  { plateKey: 'lungs_thorax', label: 'Thorax & Lungs', system: 'respiratory' }
];

const LEARNING_MODES: Array<{ id: LabLearningMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'study', label: 'Study', icon: BookOpen },
  { id: 'clinical', label: 'Clinical', icon: Stethoscope },
  { id: 'exam', label: 'Exam', icon: GraduationCap },
  { id: 'viva', label: 'Viva', icon: Mic }
];

const SYSTEM_ACTIVE_STYLE: Record<LabSystemId, string> = {
  skeletal: 'bg-amber-600 border-amber-400 text-white',
  muscular: 'bg-rose-600 border-rose-400 text-white',
  nervous: 'bg-yellow-600 border-yellow-400 text-white',
  cardiovascular: 'bg-red-600 border-red-400 text-white',
  respiratory: 'bg-sky-600 border-sky-400 text-white',
  digestive: 'bg-emerald-600 border-emerald-400 text-white',
  urinary: 'bg-cyan-600 border-cyan-400 text-white',
  reproductive: 'bg-fuchsia-600 border-fuchsia-400 text-white',
  lymphatic: 'bg-lime-600 border-lime-400 text-white',
  endocrine: 'bg-violet-600 border-violet-400 text-white'
};

const SYSTEM_BORDER_HOVER: Record<LabSystemId, string> = {
  skeletal: 'hover:border-amber-500/80',
  muscular: 'hover:border-rose-500/80',
  nervous: 'hover:border-yellow-500/80',
  cardiovascular: 'hover:border-red-500/80',
  respiratory: 'hover:border-sky-500/80',
  digestive: 'hover:border-emerald-500/80',
  urinary: 'hover:border-cyan-500/80',
  reproductive: 'hover:border-fuchsia-500/80',
  lymphatic: 'hover:border-lime-500/80',
  endocrine: 'hover:border-violet-500/80'
};

export const ThreeDAnatomyAtlas: React.FC<Props> = ({
  initialSystem = 'muscular',
  initialStructureId,
  onOpenAi
}) => {
  const { user, refreshUser } = useAuth();
  const rootRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<LabLearningMode>('explore');
  const [activeSystem, setActiveSystem] = useState<LabSystemId>(initialSystem);
  const [showAllSystems, setShowAllSystems] = useState<boolean>(false);
  const [boneFrameMode, setBoneFrameMode] = useState<BoneFrameMode>('ghost');
  const [viewMode, setViewMode] = useState<'zanatomy' | 'regional' | 'glb'>('zanatomy');
  const [regionalPlateKey, setRegionalPlateKey] = useState<AtlasPlateKey>('heart_coronary');
  const [showPins, setShowPins] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);

  // Selection, hide/isolate/restore state
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialStructureId && ALL_LAB_STRUCTURES.some(s => s.id === initialStructureId)) {
      return initialStructureId;
    }
    return ALL_LAB_STRUCTURES.find(s => s.system === initialSystem)?.id || ALL_LAB_STRUCTURES[0].id;
  });
  const [hiddenStructureIds, setHiddenStructureIds] = useState<Set<string>>(() => new Set());
  const [isolatedStructureId, setIsolatedStructureId] = useState<string | null>(null);

  // Cross-section clipping plane
  const [clipAxis, setClipAxis] = useState<CrossSectionAxis>('none');
  const [clipOffset, setClipOffset] = useState<number>(0);

  // Z-Anatomy & custom GLB mesh state
  const [glbUrl, setGlbUrl] = useState<string | null>(null);
  const [glbFileName, setGlbFileName] = useState<string | null>(null);
  const [glbMeshes, setGlbMeshes] = useState<GlbMeshInfo[]>([]);
  const [glbHiddenUuids, setGlbHiddenUuids] = useState<Set<string>>(() => new Set());
  const [selectedGlbMesh, setSelectedGlbMesh] = useState<GlbMeshInfo | null>(null);
  const [isolatedGlbUuid, setIsolatedGlbUuid] = useState<string | null>(null);
  const [meshFilterQuery, setMeshFilterQuery] = useState<string>('');
  const [glbError, setGlbError] = useState<string | null>(null);
  const [showAssetModal, setShowAssetModal] = useState<boolean>(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Camera & focus triggers
  const seqRef = useRef(1);
  const [cameraPresetTrigger, setCameraPresetTrigger] = useState<{
    preset: CameraPresetId;
    seq: number;
  } | null>(null);
  const [rotateStepTrigger, setRotateStepTrigger] = useState<{
    deltaRad: number;
    seq: number;
  } | null>(null);
  const [focusPinTrigger, setFocusPinTrigger] = useState<{
    struct: LabStructure;
    seq: number;
  } | null>(null);
  const [focusZaTrigger, setFocusZaTrigger] = useState<{
    zaKey: string;
    seq: number;
  } | null>(null);

  // Exam (OSPE + Pinpoint) state
  const [examKind, setExamKind] = useState<'none' | 'pinpoint' | 'ospe'>('none');
  const [examQueue, setExamQueue] = useState<LabStructure[]>([]);
  const [examIdx, setExamIdx] = useState(0);
  const [examScore, setExamScore] = useState(0);
  const [examOptions, setExamOptions] = useState<LabStructure[]>([]);
  const [examAnswered, setExamAnswered] = useState<string | null>(null);
  const [examSeconds, setExamSeconds] = useState(30);
  const [examFeedback, setExamFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Viva state
  const [vivaIdx, setVivaIdx] = useState(0);
  const [vivaShowAnswer, setVivaShowAnswer] = useState(false);
  const [vivaStats, setVivaStats] = useState({ mastered: 0, review: 0 });
  const [flashcardSavedId, setFlashcardSavedId] = useState<string | null>(null);

  // Revoke object URL on unmount / change
  useEffect(() => {
    return () => {
      if (glbUrl && glbUrl.startsWith('blob:')) {
        URL.revokeObjectURL(glbUrl);
      }
    };
  }, [glbUrl]);

  // OSPE timer
  useEffect(() => {
    if (examKind !== 'ospe' || examAnswered || examSeconds <= 0) return;
    const id = window.setInterval(() => setExamSeconds(s => (s > 0 ? s - 1 : 0)), 1000);
    return () => window.clearInterval(id);
  }, [examKind, examAnswered, examSeconds]);

  const selectedStructure = useMemo(
    () => ALL_LAB_STRUCTURES.find(s => s.id === selectedId) || ALL_LAB_STRUCTURES[0],
    [selectedId]
  );

  const structuresInSystem = useMemo(() => {
    return ALL_LAB_STRUCTURES.filter(s => s.system === activeSystem);
  }, [activeSystem]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { curated: [] as LabStructure[], meshes: [] as GlbMeshInfo[] };
    const curated = ALL_LAB_STRUCTURES.filter(
      s =>
        s.name.toLowerCase().includes(q) ||
        s.system.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q) ||
        s.nerveSupply.toLowerCase().includes(q) ||
        s.bloodSupply.toLowerCase().includes(q) ||
        s.clinicalCorrelations.toLowerCase().includes(q)
    ).slice(0, 8);
    const curatedIds = new Set(curated.map(c => c.id));
    const meshes = glbMeshes
      .filter(
        m =>
          m.name.toLowerCase().includes(q) &&
          (!m.mappedStructureId || !curatedIds.has(m.mappedStructureId))
      )
      .slice(0, 12);
    return { curated, meshes };
  }, [searchQuery, glbMeshes]);

  const vivaDeck = useMemo(() => {
    const list: Array<{ struct: LabStructure; q: string; a: string }> = [];
    const pool = ALL_LAB_STRUCTURES.filter(s => s.system === activeSystem);
    (pool.length > 0 ? pool : ALL_LAB_STRUCTURES).forEach(struct => {
      struct.vivaPrompts.forEach(vp => {
        list.push({ struct, q: vp.question, a: vp.modelAnswer });
      });
    });
    return list;
  }, [activeSystem]);

  const currentViva = vivaDeck[vivaIdx % Math.max(1, vivaDeck.length)];

  const triggerPreset = useCallback((preset: CameraPresetId) => {
    setAutoRotate(false);
    seqRef.current += 1;
    setCameraPresetTrigger({ preset, seq: seqRef.current });
  }, []);

  const triggerRotateStep = useCallback((deltaRad: number) => {
    setAutoRotate(false);
    seqRef.current += 1;
    setRotateStepTrigger({ deltaRad, seq: seqRef.current });
  }, []);

  const locateAndFocusStructure = useCallback(
    (struct: LabStructure) => {
      setSelectedId(struct.id);
      setActiveSystem(struct.system);
      setShowAllSystems(false);
      setSelectedGlbMesh(null);
      setIsolatedGlbUuid(null);
      setHiddenStructureIds(prev => {
        if (!prev.has(struct.id)) return prev;
        const next = new Set(prev);
        next.delete(struct.id);
        return next;
      });
      setIsolatedStructureId(prev => (prev && prev !== struct.id ? null : prev));

      if (viewMode === 'regional') {
        const isRegionalPlate =
          struct.plateKey && REGIONAL_PLATES.some(r => r.plateKey === struct.plateKey);
        if (isRegionalPlate && struct.plateKey) {
          setRegionalPlateKey(struct.plateKey);
        } else {
          setViewMode('zanatomy');
        }
      }

      seqRef.current += 1;
      setFocusPinTrigger({ struct, seq: seqRef.current });
    },
    [viewMode]
  );

  const focusZAnatomyMesh = useCallback((mesh: GlbMeshInfo) => {
    setSelectedGlbMesh(mesh);
    setIsolatedGlbUuid(prev => (prev && prev !== mesh.uuid ? null : prev));
    setGlbHiddenUuids(prev => {
      if (!prev.has(mesh.uuid)) return prev;
      const next = new Set(prev);
      next.delete(mesh.uuid);
      return next;
    });
    if (mesh.system) {
      setActiveSystem(mesh.system);
      setShowAllSystems(false);
    }
    const mapped = mesh.mappedStructureId
      ? ALL_LAB_STRUCTURES.find(s => s.id === mesh.mappedStructureId)
      : findLabStructureByMeshName(mesh.name);
    if (mapped) {
      setSelectedId(mapped.id);
    }
    setViewMode('zanatomy');
    seqRef.current += 1;
    setFocusZaTrigger({ zaKey: mesh.uuid, seq: seqRef.current });
  }, []);

  const handleViewportSelectStructure = useCallback(
    (struct: LabStructure) => {
      if (examKind === 'pinpoint') {
        const target = examQueue[examIdx];
        if (!target) return;
        if (struct.id === target.id) {
          setExamScore(sc => sc + 1);
          setExamFeedback({ ok: true, msg: `Correct — ${target.name}!` });
          confetti({ particleCount: 55, spread: 60, origin: { y: 0.7 } });
          locateAndFocusStructure(struct);
          window.setTimeout(() => {
            setExamFeedback(null);
            if (examIdx + 1 < examQueue.length) setExamIdx(i => i + 1);
            else setExamKind('none');
          }, 1250);
        } else {
          setExamFeedback({
            ok: false,
            msg: `That is ${struct.name}. Find ${target.name} (${target.region}).`
          });
          locateAndFocusStructure(struct);
        }
        return;
      }
      locateAndFocusStructure(struct);
      if (mode === 'explore') setMode('study');
    },
    [examKind, examQueue, examIdx, locateAndFocusStructure, mode]
  );

  const handleViewportSelectMesh = useCallback(
    (mesh: GlbMeshInfo) => {
      setSelectedGlbMesh(mesh);
      const mapped = mesh.mappedStructureId
        ? ALL_LAB_STRUCTURES.find(s => s.id === mesh.mappedStructureId)
        : findLabStructureByMeshName(mesh.name);

      if (examKind === 'pinpoint') {
        const target = examQueue[examIdx];
        if (!target) return;
        if (mapped && mapped.id === target.id) {
          setExamScore(sc => sc + 1);
          setExamFeedback({ ok: true, msg: `Correct — ${target.name} (${mesh.name})!` });
          confetti({ particleCount: 55, spread: 60, origin: { y: 0.7 } });
          setSelectedId(mapped.id);
          window.setTimeout(() => {
            setExamFeedback(null);
            if (examIdx + 1 < examQueue.length) setExamIdx(i => i + 1);
            else setExamKind('none');
          }, 1250);
        } else {
          setExamFeedback({
            ok: false,
            msg: `That is ${mesh.name}. Locate ${target.name} (${target.region}).`
          });
        }
        return;
      }

      if (mapped) {
        setSelectedId(mapped.id);
        setActiveSystem(mapped.system);
      } else if (mesh.system) {
        setActiveSystem(mesh.system);
      }
      if (mode === 'explore') setMode('study');
    },
    [examKind, examQueue, examIdx, mode]
  );

  const handleSelectSystem = (sysId: LabSystemId) => {
    setActiveSystem(sysId);
    setShowAllSystems(false);
    setIsolatedStructureId(null);
    setIsolatedGlbUuid(null);
    setSelectedGlbMesh(null);
    setExamKind('none');
    setVivaIdx(0);
    setVivaShowAnswer(false);

    if (viewMode === 'regional') {
      setViewMode('zanatomy');
      triggerPreset('iso');
    } else if (viewMode !== 'glb') {
      setViewMode('zanatomy');
    }

    const first = ALL_LAB_STRUCTURES.find(s => s.system === sysId);
    if (first) setSelectedId(first.id);
  };

  const handleToggleHide = (id: string) => {
    setHiddenStructureIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleRestoreAll = () => {
    setHiddenStructureIds(new Set());
    setIsolatedStructureId(null);
    setGlbHiddenUuids(new Set());
    setSelectedGlbMesh(null);
    setIsolatedGlbUuid(null);
    setClipAxis('none');
    setClipOffset(0);
    triggerPreset('iso');
  };

  const handleGlbFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (glbUrl && glbUrl.startsWith('blob:')) {
      URL.revokeObjectURL(glbUrl);
    }
    const url = URL.createObjectURL(file);
    setGlbUrl(url);
    setGlbFileName(file.name);
    setGlbHiddenUuids(new Set());
    setSelectedGlbMesh(null);
    setIsolatedGlbUuid(null);
    setGlbError(null);
    setViewMode('glb');
    setShowAssetModal(false);
    e.target.value = '';
  };

  const startExam = (kind: 'pinpoint' | 'ospe') => {
    const pool = ALL_LAB_STRUCTURES.filter(s => s.meshKeywords.length > 0);
    const sysPool = pool.filter(s => s.system === activeSystem);
    const source = sysPool.length >= 4 ? sysPool : pool;
    const shuffled = [...source].sort(() => Math.random() - 0.5).slice(0, 6);
    setExamQueue(shuffled);
    setExamIdx(0);
    setExamScore(0);
    setExamFeedback(null);
    setExamAnswered(null);
    setExamSeconds(30);
    setShowPins(true);
    setShowAllSystems(false);
    setExamKind(kind);

    if (shuffled[0]) {
      setViewMode('zanatomy');
      if (kind === 'ospe') {
        const distractors = ALL_LAB_STRUCTURES.filter(
          x => x.id !== shuffled[0].id && x.system === shuffled[0].system
        )
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);
        setExamOptions([shuffled[0], ...distractors].sort(() => Math.random() - 0.5));
        locateAndFocusStructure(shuffled[0]);
      } else {
        setActiveSystem(shuffled[0].system);
        triggerPreset('anterior');
      }
    }
  };

  const advanceOspe = () => {
    const next = examIdx + 1;
    if (next >= examQueue.length) {
      setExamKind('none');
      return;
    }
    setExamIdx(next);
    const target = examQueue[next];
    const pool = ALL_LAB_STRUCTURES.filter(
      x => x.id !== target.id && x.system === target.system
    );
    const distractors = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    setExamOptions([target, ...distractors].sort(() => Math.random() - 0.5));
    setExamAnswered(null);
    setExamSeconds(30);
    locateAndFocusStructure(target);
  };

  const handleSaveFlashcard = async (struct: LabStructure) => {
    if (!user) return;
    if (isStaticOnlyHost()) {
      setFlashcardSavedId(struct.id);
      window.setTimeout(() => setFlashcardSavedId(null), 2200);
      return;
    }
    try {
      const res = await fetch(apiUrl('/api/flashcards/create'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          front: `Identify & explain clinical significance: ${struct.name} (${struct.region})`,
          back: `${struct.definition}\n\nNerve: ${struct.nerveSupply}\nBlood: ${struct.bloodSupply}\n\nClinical: ${struct.clinicalCorrelations}`,
          subjectId: 'subj-anatomy',
          topicId: 'topic-brachial-plexus'
        })
      });
      if (res.ok) {
        setFlashcardSavedId(struct.id);
        await refreshUser?.();
        window.setTimeout(() => setFlashcardSavedId(null), 2200);
      }
    } catch {
      // silent
    }
  };

  const stepStructure = (dir: -1 | 1) => {
    const pool = structuresInSystem.length > 0 ? structuresInSystem : ALL_LAB_STRUCTURES;
    const idx = pool.findIndex(s => s.id === selectedStructure.id);
    const next = pool[(idx + dir + pool.length) % pool.length];
    if (next) locateAndFocusStructure(next);
  };

  const toggleFullscreen = () => {
    const next = !isFullscreen;
    setIsFullscreen(next);
    if (next && rootRef.current?.requestFullscreen) {
      rootRef.current.requestFullscreen().catch(() => {});
    } else if (!next && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  };

  const currentExamTarget = examQueue[examIdx];
  const activeSystemMeta = getLabSystemMeta(activeSystem);

  return (
    <div
      ref={rootRef}
      className={`${
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#060B16] p-3 sm:p-5 overflow-y-auto'
          : 'rounded-2xl bg-[#060B16] border border-[#1E293B] p-3 sm:p-5'
      } text-white space-y-4`}
    >
      {/* Hidden GLB/glTF file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        className="hidden"
        onChange={handleGlbFilePicked}
      />

      {/* TOP MEDICAL LABORATORY HEADER: 5 Modes + Search + GLB Assets */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#1E293B] pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {LEARNING_MODES.map(item => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMode(item.id);
                  if (item.id !== 'exam') setExamKind('none');
                }}
                className={`min-h-[42px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-[#0F172A] text-[#CBD5E1] border border-[#1E293B] hover:border-[#2563EB]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search + Asset Manager + Fullscreen */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-72">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search median nerve, femur, liver..."
              value={searchQuery}
              onFocus={() => setShowSearchResults(true)}
              onChange={e => {
                setSearchQuery(e.target.value);
                setShowSearchResults(true);
              }}
              className="w-full min-h-[42px] pl-9 pr-8 rounded-xl bg-[#0F172A] border border-[#1E293B] text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-[#2563EB]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setShowSearchResults(false);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {showSearchResults && (searchResults.curated.length > 0 || searchResults.meshes.length > 0) && (
              <div className="absolute left-0 right-0 top-[46px] z-40 rounded-xl bg-[#0F172A] border border-[#2563EB]/60 shadow-2xl max-h-80 overflow-y-auto divide-y divide-[#1E293B]">
                {searchResults.curated.map(res => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => {
                      locateAndFocusStructure(res);
                      setMode('study');
                      setSearchQuery(res.name);
                      setShowSearchResults(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-[#172554] transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-white">{res.name}</div>
                    <div className="text-[10px] text-[#93C5FD] capitalize">
                      {res.system} · {res.region} · Full MBBS Notes
                    </div>
                  </button>
                ))}
                {searchResults.meshes.map(mesh => (
                  <button
                    key={mesh.uuid}
                    type="button"
                    onClick={() => {
                      focusZAnatomyMesh(mesh);
                      setMode('study');
                      setSearchQuery(mesh.name);
                      setShowSearchResults(false);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#172554] transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-white">{mesh.name}</div>
                    <div className="text-[10px] text-emerald-300 capitalize">
                      {mesh.system || '3D Mesh'} · 3D Anatomical Mesh
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowAssetModal(true)}
            className="min-h-[42px] px-3 rounded-xl bg-[#0F172A] border border-[#1E3A8A] text-[#93C5FD] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 hover:bg-[#172554]"
          >
            <Database className="w-4 h-4" />
            <span className="hidden sm:inline">{glbFileName ? 'Custom GLB' : '3D Assets'}</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen anatomy lab"
            className="min-w-[42px] min-h-[42px] rounded-xl bg-[#0F172A] border border-[#1E293B] text-[#CBD5E1] flex items-center justify-center cursor-pointer shrink-0 hover:border-[#2563EB]"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 10 COLOR-CODED ANATOMICAL SYSTEMS + FULL BODY COMPOSITE */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => {
              setShowAllSystems(true);
              setViewMode('zanatomy');
              setIsolatedStructureId(null);
              setIsolatedGlbUuid(null);
              triggerPreset('iso');
            }}
            className={`min-h-[42px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 shrink-0 cursor-pointer border transition-colors ${
              showAllSystems && viewMode === 'zanatomy'
                ? 'bg-[#1D4ED8] border-[#60A5FA] text-white'
                : 'bg-[#0F172A] border-[#1E293B] text-[#E2E8F0] hover:border-[#2563EB]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Full Body</span>
          </button>

          {LAB_SYSTEMS.map(sys => {
            const active = activeSystem === sys.id && !showAllSystems && viewMode === 'zanatomy';
            return (
              <button
                key={sys.id}
                type="button"
                onClick={() => handleSelectSystem(sys.id)}
                className={`min-h-[42px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 shrink-0 cursor-pointer border transition-colors ${
                  active
                    ? SYSTEM_ACTIVE_STYLE[sys.id]
                    : `bg-[#0F172A] border-[#1E293B] text-[#E2E8F0] ${SYSTEM_BORDER_HOVER[sys.id]}`
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    active ? 'bg-white' : sys.swatch
                  }`}
                />
                <span>{sys.label}</span>
              </button>
            );
          })}

          {glbUrl && (
            <button
              type="button"
              onClick={() => setViewMode('glb')}
              className={`min-h-[42px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer border ${
                viewMode === 'glb'
                  ? 'bg-emerald-600 border-emerald-400 text-white'
                  : 'bg-[#0F172A] border-emerald-700 text-emerald-300'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Custom GLB</span>
            </button>
          )}
        </div>

        {/* Active System Identity Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-3 h-3 rounded-full shrink-0 ${
                showAllSystems ? 'bg-[#2563EB]' : activeSystemMeta.swatch
              }`}
            />
            <div className="min-w-0">
              <span className="text-xs font-extrabold text-white">
                {showAllSystems ? 'Complete Human Body (All 10 Systems)' : `${activeSystemMeta.label} System`}
              </span>
              <span className="hidden sm:inline text-xs text-[#94A3B8] ml-2">
                — {showAllSystems ? 'Integrated multi-system 3D human anatomy with independent structure selection.' : activeSystemMeta.summary}
              </span>
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#93C5FD] tabular-nums shrink-0">
            {glbMeshes.length > 0 ? `${glbMeshes.length} 3D meshes` : `${structuresInSystem.length} structures`}
          </span>
        </div>
      </div>

      {/* REGIONAL DISSECTION PLATES BAR */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] shrink-0 mr-1">
          Regional Plates:
        </span>
        {REGIONAL_PLATES.map(rp => (
          <button
            key={rp.plateKey}
            type="button"
            onClick={() => {
              setViewMode('regional');
              setRegionalPlateKey(rp.plateKey);
              setActiveSystem(rp.system);
              setShowAllSystems(false);
              const first = ALL_LAB_STRUCTURES.find(s => s.plateKey === rp.plateKey);
              if (first) setSelectedId(first.id);
              triggerPreset('anterior');
            }}
            className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer transition-colors ${
              viewMode === 'regional' && regionalPlateKey === rp.plateKey
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#0F172A] border border-[#1E293B] text-[#CBD5E1] hover:border-[#2563EB]'
            }`}
          >
            {rp.label}
          </button>
        ))}
      </div>

      {glbError && (
        <div className="px-3.5 py-2.5 rounded-xl bg-rose-950/60 border border-rose-700 text-rose-200 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{glbError}</span>
        </div>
      )}

      {/* MAIN LAB WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT: UNIFIED 3D VIEWPORT */}
        <div className="lg:col-span-8 rounded-2xl border border-[#1E293B] bg-[#0B1222] overflow-hidden">
          {/* Active Exam Banner */}
          {examKind !== 'none' && currentExamTarget && (
            <div className="px-4 py-2.5 bg-[#1D4ED8] text-white flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span>
                {examKind === 'pinpoint'
                  ? `Tap on 3D Model (${examIdx + 1}/${examQueue.length}): ${currentExamTarget.name}`
                  : `OSPE Station ${examIdx + 1}/${examQueue.length} — Identify highlighted structure`}
              </span>
              <div className="flex items-center gap-3 tabular-nums">
                {examKind === 'ospe' && (
                  <span className="inline-flex items-center gap-1">
                    <Timer className="w-3.5 h-3.5" />
                    {examSeconds}s
                  </span>
                )}
                <span>Score: {examScore}</span>
                <button
                  type="button"
                  onClick={() => {
                    setExamKind('none');
                    setExamFeedback(null);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 cursor-pointer"
                >
                  Exit
                </button>
              </div>
            </div>
          )}

          {/* Camera Views + Rotation Controls Bar */}
          <div className="px-3 py-2 bg-[#0F172A] border-b border-[#1E293B] flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {(
                [
                  ['anterior', 'Front'],
                  ['posterior', 'Back'],
                  ['left', 'Left'],
                  ['right', 'Right'],
                  ['superior', 'Top'],
                  ['inferior', 'Bottom'],
                  ['iso', '3/4']
                ] as Array<[CameraPresetId, string]>
              ).map(([preset, label]) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => triggerPreset(preset)}
                  className="min-h-[34px] px-2.5 rounded-lg bg-[#060B16] border border-[#1E293B] text-[11px] font-bold text-[#E2E8F0] hover:border-[#2563EB] cursor-pointer shrink-0"
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 flex-wrap">
              <button
                type="button"
                onClick={() => triggerRotateStep(-Math.PI / 2)}
                title="Rotate left 90°"
                aria-label="Rotate left 90 degrees"
                className="min-h-[34px] px-2 rounded-lg bg-[#060B16] border border-[#1E293B] text-[11px] font-bold text-[#E2E8F0] hover:border-[#2563EB] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">90°</span>
              </button>
              <button
                type="button"
                onClick={() => triggerRotateStep(Math.PI / 2)}
                title="Rotate right 90°"
                aria-label="Rotate right 90 degrees"
                className="min-h-[34px] px-2 rounded-lg bg-[#060B16] border border-[#1E293B] text-[11px] font-bold text-[#E2E8F0] hover:border-[#2563EB] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">90°</span>
              </button>
              <button
                type="button"
                onClick={() => setAutoRotate(v => !v)}
                className={`min-h-[34px] px-2.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  autoRotate
                    ? 'bg-[#1D4ED8] border-[#3B82F6] text-white'
                    : 'bg-[#060B16] border-[#1E293B] text-[#93C5FD] hover:border-[#2563EB]'
                }`}
              >
                {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>Spin 360°</span>
              </button>
              {viewMode === 'zanatomy' && !showAllSystems && activeSystem !== 'skeletal' && (
                <button
                  type="button"
                  onClick={() =>
                    setBoneFrameMode(m => (m === 'ghost' ? 'solid' : m === 'solid' ? 'off' : 'ghost'))
                  }
                  title="Toggle translucent bone reference frame"
                  className={`min-h-[34px] px-2.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                    boneFrameMode !== 'off'
                      ? 'bg-[#172554] border-[#2563EB] text-[#93C5FD]'
                      : 'bg-[#060B16] border-[#1E293B] text-[#94A3B8]'
                  }`}
                >
                  <Bone className="w-3.5 h-3.5" />
                  <span>
                    Bones: {boneFrameMode === 'ghost' ? 'Ghost' : boneFrameMode === 'solid' ? 'Solid' : 'Off'}
                  </span>
                </button>
              )}
              {viewMode === 'regional' && (
                <button
                  type="button"
                  onClick={() => setShowPins(v => !v)}
                  className="min-h-[34px] px-2.5 rounded-lg bg-[#060B16] border border-[#1E293B] text-[11px] font-bold text-[#CBD5E1] inline-flex items-center gap-1 cursor-pointer"
                >
                  {showPins ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>Pins</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setAutoRotate(false);
                  handleRestoreAll();
                }}
                title="Restore all structures & reset view"
                className="min-h-[34px] px-2.5 rounded-lg bg-[#060B16] border border-[#1E293B] text-[11px] font-bold text-[#93C5FD] inline-flex items-center gap-1 cursor-pointer hover:border-[#2563EB]"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>
          </div>

          <AnatomyModelViewport
            activeSystem={activeSystem}
            showAllSystems={showAllSystems}
            boneFrameMode={boneFrameMode}
            viewMode={viewMode}
            regionalPlateKey={regionalPlateKey}
            structuresInView={structuresInSystem}
            selectedStructure={selectedStructure}
            hiddenStructureIds={hiddenStructureIds}
            isolatedStructureId={isolatedStructureId}
            showPins={showPins}
            examHideNames={examKind !== 'none'}
            glbUrl={glbUrl}
            glbHiddenUuids={glbHiddenUuids}
            selectedGlbUuid={selectedGlbMesh?.uuid ?? null}
            isolatedGlbUuid={isolatedGlbUuid}
            clipAxis={viewMode === 'zanatomy' || viewMode === 'glb' ? clipAxis : 'none'}
            clipOffset={clipOffset}
            cameraPresetTrigger={cameraPresetTrigger}
            rotateStepTrigger={rotateStepTrigger}
            autoRotate={autoRotate}
            focusPinTrigger={focusPinTrigger}
            focusZaTrigger={focusZaTrigger}
            onSelectStructure={handleViewportSelectStructure}
            onSelectGlbMesh={handleViewportSelectMesh}
            onGlbMeshesLoaded={setGlbMeshes}
            onGlbError={setGlbError}
          />

          {examFeedback && (
            <div
              className={`px-4 py-2.5 text-xs font-bold text-white ${
                examFeedback.ok ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
            >
              {examFeedback.msg}
            </div>
          )}

          {/* Cross-Section Slicer (active on all 3D anatomical meshes & custom GLB) */}
          {viewMode === 'zanatomy' || viewMode === 'glb' ? (
            <div className="px-4 py-3 bg-[#0F172A] border-t border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-[#94A3B8] inline-flex items-center gap-1 mr-1">
                  <Scissors className="w-3.5 h-3.5 text-[#60A5FA]" />
                  <span>Cross-Section:</span>
                </span>
                {(['none', 'axial', 'sagittal', 'coronal'] as CrossSectionAxis[]).map(ax => (
                  <button
                    key={ax}
                    type="button"
                    onClick={() => setClipAxis(ax)}
                    className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold capitalize cursor-pointer ${
                      clipAxis === ax
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-[#060B16] border border-[#1E293B] text-[#CBD5E1]'
                    }`}
                  >
                    {ax === 'none' ? 'Off' : ax}
                  </button>
                ))}
              </div>

              {clipAxis !== 'none' && (
                <div className="flex items-center gap-2 flex-1 min-w-[160px] max-w-xs">
                  <input
                    type="range"
                    min="-1"
                    max="1"
                    step="0.02"
                    value={clipOffset}
                    onChange={e => setClipOffset(parseFloat(e.target.value))}
                    className="w-full accent-[#2563EB] cursor-pointer"
                  />
                  <span className="text-[11px] font-bold text-[#93C5FD] tabular-nums w-10 text-right">
                    {Math.round(clipOffset * 100)}%
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="px-4 py-2.5 bg-[#0F172A] border-t border-[#1E293B] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
              <span>Drag with one finger/mouse to rotate 360° · Pinch or scroll to zoom · Tap any pin to inspect</span>
              <span className="font-bold text-[#CBD5E1]">
                {activeSystemMeta.label} · Regional Dissection
              </span>
            </div>
          )}

          {/* OSPE Multiple-Choice Station Answer Panel */}
          {examKind === 'ospe' && currentExamTarget && (
            <div className="p-4 border-t border-[#1E293B] bg-[#0B1222] space-y-3">
              <div className="text-xs font-bold text-[#93C5FD]">
                Clinical Clue: {currentExamTarget.clinicalCorrelations.slice(0, 160)}...
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {examOptions.map(opt => {
                  const chosen = examAnswered === opt.id;
                  const correct = opt.id === currentExamTarget.id;
                  let cls = 'bg-[#0F172A] border-[#1E293B] text-white hover:border-[#2563EB]';
                  if (examAnswered) {
                    if (correct) cls = 'bg-emerald-600 border-emerald-400 text-white';
                    else if (chosen) cls = 'bg-rose-600 border-rose-400 text-white';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(examAnswered)}
                      onClick={() => {
                        setExamAnswered(opt.id);
                        if (opt.id === currentExamTarget.id) {
                          setExamScore(sc => sc + 1);
                          confetti({ particleCount: 50, spread: 55, origin: { y: 0.7 } });
                        }
                      }}
                      className={`min-h-[46px] px-3.5 rounded-xl border text-left text-xs font-bold cursor-pointer ${cls}`}
                    >
                      {opt.name}
                    </button>
                  );
                })}
              </div>
              {examAnswered && (
                <button
                  type="button"
                  onClick={advanceOspe}
                  className="min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                >
                  {examIdx + 1 < examQueue.length ? 'Next Station →' : 'Finish Exam'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: MODE-SPECIFIC MEDICAL LAB PANEL */}
        <div className="lg:col-span-4 space-y-4">
          {/* VIVA MODE */}
          {mode === 'viva' && currentViva && (
            <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-4 space-y-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold uppercase tracking-wide text-[#60A5FA] inline-flex items-center gap-1.5">
                  <Mic className="w-4 h-4" />
                  Viva Voce Station
                </span>
                <span className="tabular-nums font-bold text-[#94A3B8]">
                  {vivaIdx + 1}/{vivaDeck.length} · ✓{vivaStats.mastered}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#060B16] border border-[#1E3A8A] space-y-1.5">
                <div className="text-[10px] font-bold uppercase text-[#93C5FD]">
                  {currentViva.struct.system} · {currentViva.struct.name}
                </div>
                <p className="text-sm font-bold text-white leading-snug">{currentViva.q}</p>
              </div>

              {!vivaShowAnswer ? (
                <button
                  type="button"
                  onClick={() => {
                    setVivaShowAnswer(true);
                    locateAndFocusStructure(currentViva.struct);
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
                >
                  Reveal Examiner Model Answer
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-[#172554]/60 border border-[#2563EB]/40 text-xs text-[#E2E8F0] leading-relaxed">
                    {currentViva.a}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setVivaStats(st => ({ ...st, review: st.review + 1 }));
                        setVivaShowAnswer(false);
                        setVivaIdx(i => (i + 1) % vivaDeck.length);
                      }}
                      className="min-h-[42px] rounded-xl bg-[#060B16] border border-amber-500/50 text-amber-300 text-xs font-bold cursor-pointer"
                    >
                      Needs Review
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVivaStats(st => ({ ...st, mastered: st.mastered + 1 }));
                        setVivaShowAnswer(false);
                        setVivaIdx(i => (i + 1) % vivaDeck.length);
                      }}
                      className="min-h-[42px] rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Mastered →
                    </button>
                  </div>
                </div>
              )}

              {onOpenAi && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenAi(
                      `Conduct an MBBS oral viva voce on ${currentViva.struct.name}: ask one follow-up question at a time on its relations, nerve/blood supply, and surgical importance.`,
                      currentViva.struct.name
                    )
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#1E3A8A] text-[#93C5FD] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#172554]"
                >
                  <Bot className="w-4 h-4" />
                  <span>Continue Oral Viva with AI</span>
                </button>
              )}
            </div>
          )}

          {/* EXAM MODE LAUNCHER */}
          {mode === 'exam' && examKind === 'none' && (
            <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-4 space-y-3">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#60A5FA]" />
                <span>3D Practical Anatomy Exam</span>
              </h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Test identification directly on the 3D specimen using clinical vignettes or timed
                OSPE stations for <strong className="text-white">{activeSystemMeta.label}</strong>.
              </p>
              <button
                type="button"
                onClick={() => startExam('pinpoint')}
                className="w-full min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
              >
                Start Pinpoint Identification (6 Structures)
              </button>
              <button
                type="button"
                onClick={() => startExam('ospe')}
                className="w-full min-h-[44px] rounded-xl bg-[#060B16] border border-[#2563EB] text-[#93C5FD] text-xs font-bold cursor-pointer"
              >
                Start Timed OSPE Exam (30s / station)
              </button>
            </div>
          )}

          {/* CLINICAL MODE */}
          {mode === 'clinical' && (
            <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-4 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#60A5FA] flex items-center gap-1.5">
                <Stethoscope className="w-4 h-4" />
                Clinical Correlations — {activeSystemMeta.label}
              </h3>
              <div className="max-h-[340px] overflow-y-auto space-y-2 pr-1">
                {structuresInSystem.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => locateAndFocusStructure(s)}
                    className={`w-full p-3 rounded-xl border text-left cursor-pointer space-y-1 transition-colors ${
                      selectedStructure.id === s.id
                        ? 'bg-[#172554]/70 border-[#2563EB]'
                        : 'bg-[#060B16] border-[#1E293B] hover:border-[#2563EB]'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-white">{s.name}</div>
                    <p className="text-[11px] text-[#CBD5E1] leading-snug line-clamp-3">
                      {s.clinicalCorrelations}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STUDY / EXPLORE INSPECTOR */}
          {(mode === 'study' || mode === 'explore') && (
            <>
              {/* Dedicated 3D Structure Card when user taps one of the 2,750+ Z-Anatomy meshes not yet mapped to the 70 curated MBBS cards */}
              {selectedGlbMesh && !selectedGlbMesh.mappedStructureId ? (
                <div className="rounded-2xl bg-[#0F172A] border border-[#2563EB]/60 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#60A5FA]">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            getLabSystemMeta(selectedGlbMesh.system || activeSystem).swatch
                          }`}
                        />
                        <span className="capitalize">
                          {selectedGlbMesh.system || activeSystem} System
                        </span>
                        {selectedGlbMesh.name.endsWith('.l') && <span>· Left Side</span>}
                        {selectedGlbMesh.name.endsWith('.r') && <span>· Right Side</span>}
                      </div>
                      <h3 className="text-base font-extrabold text-white leading-snug mt-0.5">
                        {selectedGlbMesh.name.replace(/\.(l|r)$/i, '')}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedGlbMesh(null)}
                      aria-label="Close selected 3D mesh card"
                      className="min-w-[32px] min-h-[32px] rounded-lg bg-[#060B16] border border-[#1E293B] flex items-center justify-center cursor-pointer text-[#94A3B8] hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setIsolatedGlbUuid(prev =>
                          prev === selectedGlbMesh.uuid ? null : selectedGlbMesh.uuid
                        )
                      }
                      className={`min-h-[38px] rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer border ${
                        isolatedGlbUuid === selectedGlbMesh.uuid
                          ? 'bg-[#1D4ED8] border-[#3B82F6] text-white'
                          : 'bg-[#060B16] border-[#1E293B] text-[#CBD5E1]'
                      }`}
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      <span>
                        {isolatedGlbUuid === selectedGlbMesh.uuid ? 'Isolated' : 'Isolate'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setGlbHiddenUuids(prev => {
                          const next = new Set(prev);
                          if (next.has(selectedGlbMesh.uuid)) next.delete(selectedGlbMesh.uuid);
                          else next.add(selectedGlbMesh.uuid);
                          return next;
                        })
                      }
                      className="min-h-[38px] rounded-xl bg-[#060B16] border border-[#1E293B] text-[#CBD5E1] text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {glbHiddenUuids.has(selectedGlbMesh.uuid) ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Reveal</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hide</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleRestoreAll}
                      className="min-h-[38px] rounded-xl bg-[#060B16] border border-[#1E293B] text-[#93C5FD] text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <RefreshCcw className="w-3.5 h-3.5" />
                      <span>Restore</span>
                    </button>
                  </div>

                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    Selected directly on the 3D Z-Anatomy human model. Use Isolate or Hide above to
                    dissect surrounding layers, or launch Socratic AI for a complete MBBS breakdown
                    (relations, neurovascular supply, origin/insertion, and clinical testing).
                  </p>

                  {onOpenAi && (
                    <button
                      type="button"
                      onClick={() => {
                        const cleanName = selectedGlbMesh.name.replace(/\.(l|r)$/i, '');
                        onOpenAi(
                          `Teach me ${cleanName} (${selectedGlbMesh.system || activeSystem} system) at university MBBS depth: definition, exact anatomical location & relations, attachments/components, blood supply, nerve supply, surgical/clinical correlations, and high-yield viva points.`,
                          cleanName
                        );
                      }}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Bot className="w-4 h-4" />
                      <span>Study this structure with Socratic AI</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#60A5FA]">
                        <span className={`w-2 h-2 rounded-full ${activeSystemMeta.swatch}`} />
                        <span className="capitalize">{selectedStructure.system}</span>
                        <span>·</span>
                        <span>{selectedStructure.region}</span>
                        {selectedGlbMesh?.name.endsWith('.l') && <span>· Left</span>}
                        {selectedGlbMesh?.name.endsWith('.r') && <span>· Right</span>}
                      </div>
                      <h3 className="text-base font-extrabold text-white leading-snug mt-0.5">
                        {selectedStructure.name}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => stepStructure(-1)}
                        aria-label="Previous structure"
                        className="min-w-[36px] min-h-[36px] rounded-lg bg-[#060B16] border border-[#1E293B] flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepStructure(1)}
                        aria-label="Next structure"
                        className="min-w-[36px] min-h-[36px] rounded-lg bg-[#060B16] border border-[#1E293B] flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Isolate / Hide / Restore row */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedGlbMesh) {
                          setIsolatedGlbUuid(prev =>
                            prev === selectedGlbMesh.uuid ? null : selectedGlbMesh.uuid
                          );
                        } else {
                          setIsolatedStructureId(prev =>
                            prev === selectedStructure.id ? null : selectedStructure.id
                          );
                        }
                      }}
                      className={`min-h-[38px] rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer border ${
                        isolatedStructureId === selectedStructure.id ||
                        (selectedGlbMesh && isolatedGlbUuid === selectedGlbMesh.uuid)
                          ? 'bg-[#1D4ED8] border-[#3B82F6] text-white'
                          : 'bg-[#060B16] border-[#1E293B] text-[#CBD5E1]'
                      }`}
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      <span>
                        {isolatedStructureId === selectedStructure.id ||
                        (selectedGlbMesh && isolatedGlbUuid === selectedGlbMesh.uuid)
                          ? 'Isolated'
                          : 'Isolate'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedGlbMesh) {
                          setGlbHiddenUuids(prev => {
                            const next = new Set(prev);
                            if (next.has(selectedGlbMesh.uuid)) next.delete(selectedGlbMesh.uuid);
                            else next.add(selectedGlbMesh.uuid);
                            return next;
                          });
                        } else {
                          handleToggleHide(selectedStructure.id);
                        }
                      }}
                      className="min-h-[38px] rounded-xl bg-[#060B16] border border-[#1E293B] text-[#CBD5E1] text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {(selectedGlbMesh
                        ? glbHiddenUuids.has(selectedGlbMesh.uuid)
                        : hiddenStructureIds.has(selectedStructure.id)) ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Reveal</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hide</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleRestoreAll}
                      className="min-h-[38px] rounded-xl bg-[#060B16] border border-[#1E293B] text-[#93C5FD] text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <RefreshCcw className="w-3.5 h-3.5" />
                      <span>All</span>
                    </button>
                  </div>

                  {/* Detailed 12-Field MBBS Reference */}
                  <div className="max-h-[390px] overflow-y-auto space-y-2 pr-1 text-xs">
                    <InfoBlock label="Definition" text={selectedStructure.definition} />
                    <InfoBlock label="Location" text={selectedStructure.location} />
                    <InfoBlock label="Anatomical Relations" text={selectedStructure.relations} />
                    <InfoBlock
                      label="Structure & Components"
                      text={selectedStructure.structureComponents}
                    />
                    {selectedStructure.origin && (
                      <InfoBlock label="Origin" text={selectedStructure.origin} />
                    )}
                    {selectedStructure.insertion && (
                      <InfoBlock label="Insertion" text={selectedStructure.insertion} />
                    )}
                    <InfoBlock label="Function" text={selectedStructure.functionText} />
                    <InfoBlock label="Blood Supply" text={selectedStructure.bloodSupply} accent="red" />
                    <InfoBlock label="Nerve Supply" text={selectedStructure.nerveSupply} accent="blue" />
                    <InfoBlock label="Clinical Anatomy" text={selectedStructure.clinicalAnatomy} />
                    <InfoBlock
                      label="Clinical Correlations"
                      text={selectedStructure.clinicalCorrelations}
                      accent="blue"
                    />

                    {selectedStructure.examPoints.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-700/50 space-y-1">
                        <div className="text-[10px] font-bold uppercase tracking-wide text-amber-300">
                          Important Exam Points
                        </div>
                        <ul className="list-disc pl-4 space-y-0.5 text-[#FDE68A]">
                          {selectedStructure.examPoints.map((pt, i) => (
                            <li key={i}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selectedStructure.neighbourIds.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <div className="text-[10px] font-bold uppercase tracking-wide text-[#94A3B8]">
                          Neighbouring Structures
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedStructure.neighbourIds.map(nid => {
                            const n = ALL_LAB_STRUCTURES.find(x => x.id === nid);
                            if (!n) return null;
                            return (
                              <button
                                key={nid}
                                type="button"
                                onClick={() => locateAndFocusStructure(n)}
                                className="px-2.5 py-1 rounded-lg bg-[#172554] text-[#93C5FD] text-[11px] font-bold hover:bg-[#1D4ED8] hover:text-white cursor-pointer"
                              >
                                {n.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* AI Tutor & Flashcard */}
                  <div className="flex items-center gap-2 pt-1">
                    {onOpenAi && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAi(
                            `Teach me ${selectedStructure.name} using Socratic MBBS questioning: relations, nerve supply (${selectedStructure.nerveSupply}), blood supply, and clinical lesion presentation.`,
                            selectedStructure.name
                          )
                        }
                        className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Bot className="w-4 h-4" />
                        <span>Socratic AI</span>
                      </button>
                    )}
                    {user && (
                      <button
                        type="button"
                        onClick={() => void handleSaveFlashcard(selectedStructure)}
                        className="min-h-[42px] px-3 rounded-xl bg-[#060B16] border border-[#1E293B] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        {flashcardSavedId === selectedStructure.id ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span>Saved</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-4 h-4" />
                            <span>Card</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* 3D MESH HIERARCHY EXPLORER (All active Z-Anatomy or custom GLB meshes) */}
          {(viewMode === 'zanatomy' || viewMode === 'glb') && glbMeshes.length > 0 && (
            <div className="rounded-2xl bg-[#0F172A] border border-[#1E3A8A]/70 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#93C5FD]">
                  3D Anatomical Meshes ({glbMeshes.length})
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setGlbHiddenUuids(new Set());
                    setIsolatedGlbUuid(null);
                    setSelectedGlbMesh(null);
                  }}
                  className="text-[11px] font-bold text-[#60A5FA] hover:text-white cursor-pointer"
                >
                  Show All
                </button>
              </div>
              <input
                type="text"
                value={meshFilterQuery}
                onChange={e => setMeshFilterQuery(e.target.value)}
                placeholder="Filter loaded 3D meshes..."
                className="w-full min-h-[34px] px-3 rounded-lg bg-[#060B16] border border-[#1E293B] text-[11px] text-white placeholder-[#64748B] focus:outline-none focus:border-[#2563EB]"
              />
              <div className="max-h-52 overflow-y-auto space-y-1 pr-1">
                {glbMeshes
                  .filter(
                    m =>
                      !meshFilterQuery.trim() ||
                      m.name.toLowerCase().includes(meshFilterQuery.trim().toLowerCase())
                  )
                  .slice(0, 120)
                  .map(m => {
                    const hidden = glbHiddenUuids.has(m.uuid);
                    const active = selectedGlbMesh?.uuid === m.uuid;
                    return (
                      <div
                        key={m.uuid}
                        className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs ${
                          active
                            ? 'bg-[#172554] border-[#2563EB]'
                            : 'bg-[#060B16] border-[#1E293B]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            viewMode === 'zanatomy'
                              ? focusZAnatomyMesh(m)
                              : setSelectedGlbMesh(m)
                          }
                          className="truncate font-bold text-left flex-1 cursor-pointer"
                        >
                          {m.name}
                        </button>
                        <button
                          type="button"
                          aria-label={hidden ? `Reveal ${m.name}` : `Hide ${m.name}`}
                          onClick={() =>
                            setGlbHiddenUuids(prev => {
                              const next = new Set(prev);
                              if (next.has(m.uuid)) next.delete(m.uuid);
                              else next.add(m.uuid);
                              return next;
                            })
                          }
                          className="text-[#94A3B8] hover:text-white cursor-pointer"
                        >
                          {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Curated MBBS Structures for Active System */}
          <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#94A3B8]">
                {activeSystemMeta.label} High-Yield MBBS List
              </h4>
              <span className="text-[11px] font-bold text-[#60A5FA] tabular-nums">
                {structuresInSystem.length}
              </span>
            </div>
            <div className="max-h-52 overflow-y-auto space-y-1 pr-1">
              {structuresInSystem.map(s => {
                const active = s.id === selectedStructure.id && !selectedGlbMesh;
                const hidden = hiddenStructureIds.has(s.id);
                return (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs transition-colors ${
                      active
                        ? 'bg-[#172554] border-[#2563EB] text-white'
                        : 'bg-[#060B16] border-[#1E293B] text-[#CBD5E1] hover:border-[#2563EB]'
                    } ${hidden ? 'opacity-50' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => locateAndFocusStructure(s)}
                      className="text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="font-bold truncate">{s.name}</div>
                      <div className="text-[10px] text-[#94A3B8] truncate">{s.region}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleHide(s.id)}
                      aria-label={hidden ? `Reveal ${s.name}` : `Hide ${s.name}`}
                      className="text-[#94A3B8] hover:text-white cursor-pointer shrink-0"
                    >
                      {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 3D ASSETS, BUNDLED Z-ANATOMY LICENSE & CUSTOM GLB LOADER MODAL */}
      {showAssetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="max-w-2xl w-full max-h-[88vh] overflow-y-auto rounded-2xl bg-[#0F172A] border border-[#1E3A8A] p-5 space-y-4 text-white">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold">
                  3D Anatomical Meshes &amp; Attribution
                </h3>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  All 10 systems use genuine multi-mesh 3D human anatomy (.glb) with independent
                  structure selection, hide/isolate dissection, and cross-section slicing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAssetModal(false)}
                className="min-w-[36px] min-h-[36px] rounded-lg bg-[#060B16] border border-[#1E293B] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full min-h-[48px] rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>
                {glbFileName ? `Replace Custom File (${glbFileName})` : 'Load Custom Local .GLB / .GLTF Model'}
              </span>
            </button>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#93C5FD]">
                Bundled Multi-Mesh Anatomy Modules (Ready Offline)
              </div>
              <div className="divide-y divide-[#1E293B] rounded-xl border border-[#1E293B] overflow-hidden">
                {(Object.entries(Z_ANATOMY_MODULE_URLS) as Array<[string, string]>).map(
                  ([modId, path]) => (
                    <div key={modId} className="p-3 bg-[#060B16] text-xs flex items-center justify-between gap-2">
                      <div>
                        <div className="font-mono font-bold text-[#93C5FD]">{path}</div>
                        <div className="text-[11px] text-[#CBD5E1] capitalize">
                          {modId === 'visceral'
                            ? 'Respiratory, Digestive, Urinary, Reproductive & Endocrine Organs'
                            : `${modId} 3D Anatomical Module`}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400 shrink-0">Bundled</span>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#060B16] border border-[#1E293B] text-[11px] text-[#94A3B8] space-y-1">
              <div className="font-bold text-[#E2E8F0]">Open-Source Anatomical Mesh Attribution</div>
              <p>
                Derived from <strong className="text-white">Z-Anatomy</strong> (The open source
                atlas of anatomy, <span className="text-[#93C5FD]">CC BY-SA 4.0</span>) and{' '}
                <strong className="text-white">BodyParts3D</strong> (The Database Center for Life
                Science, <span className="text-[#93C5FD]">CC BY-SA 2.1 Japan</span>).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const InfoBlock: React.FC<{ label: string; text: string; accent?: 'blue' | 'red' }> = ({
  label,
  text,
  accent
}) => {
  const cls =
    accent === 'blue'
      ? 'bg-[#172554]/50 border-[#1E3A8A]'
      : accent === 'red'
      ? 'bg-rose-950/30 border-rose-900/60'
      : 'bg-[#060B16] border-[#1E293B]';
  const titleCls =
    accent === 'blue'
      ? 'text-[#60A5FA]'
      : accent === 'red'
      ? 'text-rose-400'
      : 'text-[#94A3B8]';
  return (
    <div className={`p-2.5 rounded-xl border ${cls}`}>
      <div className={`text-[10px] font-bold uppercase tracking-wide ${titleCls}`}>{label}</div>
      <p className="text-[#E2E8F0] mt-0.5 leading-relaxed">{text}</p>
    </div>
  );
};
