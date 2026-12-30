import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ATLAS_3D_STRUCTURES,
  AtlasRegion,
  AtlasStructure3D,
  AtlasSystem
} from '../data/anatomyAtlas3DData.ts';
import { ATLAS_PLATES, AtlasPlateKey } from '../data/atlasPlates.ts';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Search,
  Bot,
  Eye,
  EyeOff,
  Target,
  Sparkles,
  Maximize2,
  Minimize2,
  ChevronRight,
  ChevronLeft,
  FlipHorizontal2,
  Box,
  Layers,
  Timer,
  Stethoscope,
  BookmarkPlus,
  CheckCircle2,
  ScanSearch
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import confetti from 'canvas-confetti';

interface Props {
  initialSystem?: AtlasSystem;
  initialStructureId?: string;
  onOpenAi?: (prompt?: string, topicTitle?: string) => void;
  compact?: boolean;
}

type CalloutMode = 'pins' | 'leaders' | 'clean';

const SYSTEM_TABS: Array<{ id: AtlasSystem; label: string }> = [
  { id: 'muscular', label: 'Muscular' },
  { id: 'skeletal', label: 'Skeletal' },
  { id: 'nervous', label: 'Nervous' },
  { id: 'cardiovascular', label: 'Cardiovascular' }
];

const REGIONAL_QUICK_PLATES: Array<{ plateKey: AtlasPlateKey; label: string; system: AtlasSystem }> = [
  { plateKey: 'heart_coronary', label: 'Heart & Coronaries', system: 'cardiovascular' },
  { plateKey: 'brachial_plexus', label: 'Brachial Plexus', system: 'nervous' },
  { plateKey: 'circle_of_willis', label: 'Circle of Willis', system: 'cardiovascular' },
  { plateKey: 'femoral_triangle', label: 'Femoral Triangle', system: 'cardiovascular' },
  { plateKey: 'lungs_thorax', label: 'Thorax & Lungs', system: 'cardiovascular' }
];

const ANTERIOR_FULL_PLATES: AtlasPlateKey[] = [
  'muscular_anterior',
  'skeletal_anterior',
  'nervous_anterior',
  'cardiovascular_anterior'
];

export const ThreeDAnatomyAtlas: React.FC<Props> = ({
  initialSystem = 'muscular',
  initialStructureId,
  onOpenAi,
  compact = false
}) => {
  const { user, refreshUser } = useAuth();
  const stageRef = useRef<HTMLDivElement>(null);
  const plateBoxRef = useRef<HTMLDivElement>(null);

  const [system, setSystem] = useState<AtlasSystem>(initialSystem);
  const [viewSide, setViewSide] = useState<'anterior' | 'posterior'>('anterior');
  const [activePlateKey, setActivePlateKey] = useState<AtlasPlateKey>(() => {
    if (initialSystem === 'skeletal') return 'skeletal_anterior';
    if (initialSystem === 'nervous') return 'nervous_anterior';
    if (initialSystem === 'cardiovascular') return 'cardiovascular_anterior';
    return 'muscular_anterior';
  });

  const [regionFilter, setRegionFilter] = useState<AtlasRegion | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialStructureId && ATLAS_3D_STRUCTURES.some(s => s.id === initialStructureId)) {
      return initialStructureId;
    }
    return ATLAS_3D_STRUCTURES.find(s => s.system === initialSystem)?.id || ATLAS_3D_STRUCTURES[0].id;
  });

  // Advanced Visual Modes
  const [calloutMode, setCalloutMode] = useState<CalloutMode>('pins');
  const [enable3DTilt, setEnable3DTilt] = useState(true);
  const [enableLoupe, setEnableLoupe] = useState(false);
  const [loupePos, setLoupePos] = useState<{ xPct: number; yPct: number; clientX: number; clientY: number } | null>(null);
  const [showLayerMixer, setShowLayerMixer] = useState(false);
  const [layerOpacity, setLayerOpacity] = useState({
    muscular: initialSystem === 'muscular' ? 1 : 0,
    skeletal: initialSystem === 'skeletal' ? 1 : 0,
    nervous: initialSystem === 'nervous' ? 1 : 0,
    cardiovascular: initialSystem === 'cardiovascular' ? 1 : 0
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [flashcardSavedId, setFlashcardSavedId] = useState<string | null>(null);

  // Zoom, Pan & 3D Tilt state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [isAnimatingFocus, setIsAnimatingFocus] = useState(false);

  // Pointer/Touch gesture refs
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef(1);

  // Quiz & OSPE Practical Exam modes
  const [quizMode, setQuizMode] = useState<'none' | 'pinpoint' | 'ospe'>('none');
  const [quizQueue, setQuizQueue] = useState<AtlasStructure3D[]>([]);
  const [quizTargetIdx, setQuizTargetIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [ospeOptions, setOspeOptions] = useState<AtlasStructure3D[]>([]);
  const [ospeAnswered, setOspeAnswered] = useState<string | null>(null);
  const [ospeSeconds, setOspeSeconds] = useState(30);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const activePlate = ATLAS_PLATES[activePlateKey] || ATLAS_PLATES.muscular_anterior;
  const isAnteriorBodyPlate = ANTERIOR_FULL_PLATES.includes(activePlateKey);

  // Sync base layer opacity when changing primary plate
  useEffect(() => {
    if (!showLayerMixer) {
      setLayerOpacity({
        muscular: activePlateKey === 'muscular_anterior' ? 1 : 0,
        skeletal: activePlateKey === 'skeletal_anterior' ? 1 : 0,
        nervous: activePlateKey === 'nervous_anterior' ? 1 : 0,
        cardiovascular: activePlateKey === 'cardiovascular_anterior' ? 1 : 0
      });
    }
  }, [activePlateKey, showLayerMixer]);

  // All structures belonging to current plate
  const platePins = useMemo(
    () => ATLAS_3D_STRUCTURES.filter(s => s.plateKey === activePlateKey),
    [activePlateKey]
  );

  // Directory list filtered by search and region
  const directoryStructures = useMemo(() => {
    const base = ATLAS_3D_STRUCTURES.filter(s => {
      if (system === 'muscular' || system === 'skeletal') {
        return s.system === system || s.plateKey === activePlateKey;
      }
      return s.system === system || s.plateKey === activePlateKey;
    });

    return base.filter(s => {
      if (regionFilter !== 'All' && s.region !== regionFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.region.toLowerCase().includes(q) ||
          s.clinicalCorrelation.toLowerCase().includes(q) ||
          s.innervationOrRoots.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [system, activePlateKey, regionFilter, searchQuery]);

  const selectedStructure = useMemo(
    () => ATLAS_3D_STRUCTURES.find(s => s.id === selectedId) || platePins[0] || ATLAS_3D_STRUCTURES[0],
    [selectedId, platePins]
  );

  // Leader callouts split neatly into Left & Right vertical-sorted columns for zero overlap
  const leaderColumns = useMemo(() => {
    const sorted = [...platePins].sort((a, b) => a.pin.y - b.pin.y);
    const left: Array<{ struct: AtlasStructure3D; idx: number; labelY: number }> = [];
    const right: Array<{ struct: AtlasStructure3D; idx: number; labelY: number }> = [];

    sorted.forEach((struct, i) => {
      const origIdx = platePins.findIndex(p => p.id === struct.id);
      if (struct.pin.x < 49) {
        left.push({ struct, idx: origIdx, labelY: struct.pin.y });
      } else if (struct.pin.x > 51) {
        right.push({ struct, idx: origIdx, labelY: struct.pin.y });
      } else {
        // Alternate midline structures cleanly left/right
        if (i % 2 === 0) left.push({ struct, idx: origIdx, labelY: struct.pin.y });
        else right.push({ struct, idx: origIdx, labelY: struct.pin.y });
      }
    });

    const spreadColumn = (col: typeof left) => {
      const minGap = Math.min(8.2, 82 / Math.max(1, col.length));
      for (let i = 0; i < col.length; i++) {
        col[i].labelY = Math.max(8, Math.min(92, col[i].labelY));
        if (i > 0 && col[i].labelY - col[i - 1].labelY < minGap) {
          col[i].labelY = Math.min(93, col[i - 1].labelY + minGap);
        }
      }
      for (let i = col.length - 2; i >= 0; i--) {
        if (col[i + 1].labelY - col[i].labelY < minGap) {
          col[i].labelY = Math.max(7, col[i + 1].labelY - minGap);
        }
      }
    };

    spreadColumn(left);
    spreadColumn(right);
    return { left, right };
  }, [platePins]);

  // OSPE Countdown Timer
  useEffect(() => {
    if (quizMode !== 'ospe' || ospeAnswered) return;
    if (ospeSeconds <= 0) return;
    const id = window.setInterval(() => {
      setOspeSeconds(s => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [quizMode, ospeAnswered, ospeSeconds]);

  // Sync plate if initialStructureId changes
  useEffect(() => {
    if (!initialStructureId) return;
    const found = ATLAS_3D_STRUCTURES.find(s => s.id === initialStructureId);
    if (found) {
      setSystem(found.system);
      setActivePlateKey(found.plateKey);
      setSelectedId(found.id);
    }
  }, [initialStructureId]);

  const resetView = () => {
    setIsAnimatingFocus(true);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setTilt({ rx: 0, ry: 0 });
    window.setTimeout(() => setIsAnimatingFocus(false), 380);
  };

  function sysCanFlip(sys: AtlasSystem) {
    return sys === 'muscular' || sys === 'skeletal';
  }

  const getPlateKeyForSystemSide = (sys: AtlasSystem, side: 'anterior' | 'posterior'): AtlasPlateKey => {
    if (sys === 'muscular') return side === 'posterior' ? 'muscular_posterior' : 'muscular_anterior';
    if (sys === 'skeletal') return side === 'posterior' ? 'skeletal_posterior' : 'skeletal_anterior';
    if (sys === 'nervous') return 'nervous_anterior';
    return 'cardiovascular_anterior';
  };

  const handleSwitchSystem = (nextSys: AtlasSystem) => {
    setSystem(nextSys);
    setQuizMode('none');
    setQuizFeedback(null);
    setRegionFilter('All');
    const nextSide = sysCanFlip(nextSys) ? viewSide : 'anterior';
    if (!sysCanFlip(nextSys)) setViewSide('anterior');
    const nextPlate = getPlateKeyForSystemSide(nextSys, nextSide);
    setActivePlateKey(nextPlate);
    if (nextSide === 'posterior') setShowLayerMixer(false);
    const first =
      ATLAS_3D_STRUCTURES.find(s => s.plateKey === nextPlate) ||
      ATLAS_3D_STRUCTURES.find(s => s.system === nextSys);
    if (first) setSelectedId(first.id);
    resetView();
  };

  const handleFlipView = (nextSide: 'anterior' | 'posterior') => {
    setViewSide(nextSide);
    const nextPlate = getPlateKeyForSystemSide(system, nextSide);
    setActivePlateKey(nextPlate);
    if (nextSide === 'posterior') setShowLayerMixer(false);
    const first = ATLAS_3D_STRUCTURES.find(s => s.plateKey === nextPlate);
    if (first) setSelectedId(first.id);
    resetView();
  };

  const handleOpenRegionalPlate = (plateKey: AtlasPlateKey, plateSys: AtlasSystem) => {
    setSystem(plateSys);
    setViewSide('anterior');
    setShowLayerMixer(false);
    setQuizMode('none');
    setActivePlateKey(plateKey);
    const first = ATLAS_3D_STRUCTURES.find(s => s.plateKey === plateKey);
    if (first) setSelectedId(first.id);
    resetView();
  };

  const applyDissectionPreset = (preset: 'muscle' | 'bone_nerve' | 'neurovascular' | 'all_layers') => {
    setViewSide('anterior');
    setShowLayerMixer(true);
    if (preset === 'muscle') {
      setActivePlateKey('muscular_anterior');
      setSystem('muscular');
      setLayerOpacity({ muscular: 1, skeletal: 0.25, nervous: 0, cardiovascular: 0 });
    } else if (preset === 'bone_nerve') {
      setActivePlateKey('skeletal_anterior');
      setSystem('skeletal');
      setLayerOpacity({ muscular: 0.14, skeletal: 0.95, nervous: 0.95, cardiovascular: 0 });
    } else if (preset === 'neurovascular') {
      setActivePlateKey('cardiovascular_anterior');
      setSystem('cardiovascular');
      setLayerOpacity({ muscular: 0.12, skeletal: 0.35, nervous: 0.9, cardiovascular: 0.95 });
    } else {
      setActivePlateKey('muscular_anterior');
      setSystem('muscular');
      setLayerOpacity({ muscular: 0.48, skeletal: 0.85, nervous: 0.9, cardiovascular: 0.85 });
    }
  };

  const zoomToStructure = (struct: AtlasStructure3D, overrideZoom?: number) => {
    setSelectedId(struct.id);
    if (struct.system !== system) {
      setSystem(struct.system);
    }
    const needsPlateSwitch = struct.plateKey !== activePlateKey;
    if (needsPlateSwitch) {
      setActivePlateKey(struct.plateKey);
      if (struct.plateKey.includes('posterior')) {
        setViewSide('posterior');
        setShowLayerMixer(false);
      } else {
        setViewSide('anterior');
      }
    }

    const applyZoom = () => {
      const box = plateBoxRef.current;
      const targetZoom = overrideZoom || Math.min(4.2, Math.max(2.2, struct.zoomLevel || 2.6));
      if (!box) {
        setIsAnimatingFocus(true);
        setZoom(targetZoom);
        setTilt({ rx: 0, ry: 0 });
        window.setTimeout(() => setIsAnimatingFocus(false), 450);
        return;
      }
      const w = box.clientWidth;
      const h = box.clientHeight;
      const dx = (0.5 - struct.pin.x / 100) * w * targetZoom;
      const dy = (0.5 - struct.pin.y / 100) * h * targetZoom;
      setIsAnimatingFocus(true);
      setTilt({ rx: 0, ry: 0 });
      setZoom(targetZoom);
      setPan({ x: dx, y: dy });
      window.setTimeout(() => setIsAnimatingFocus(false), 480);
    };

    if (needsPlateSwitch) {
      window.setTimeout(applyZoom, 90);
    } else {
      applyZoom();
    }
  };

  const stepStructure = (dir: -1 | 1) => {
    if (platePins.length === 0) return;
    const idx = platePins.findIndex(p => p.id === selectedStructure?.id);
    const nextIdx = (idx === -1 ? 0 : idx + dir + platePins.length) % platePins.length;
    zoomToStructure(platePins[nextIdx]);
  };

  const awardXp = async (xp: number) => {
    if (!user?.id) return;
    try {
      await fetch('/api/user/add-xp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, xpToAdd: xp })
      });
      refreshUser();
    } catch {
      // ignore offline
    }
  };

  const handlePinTap = async (struct: AtlasStructure3D) => {
    if (quizMode !== 'pinpoint') {
      zoomToStructure(struct);
      return;
    }

    setSelectedId(struct.id);
    const target = quizQueue[quizTargetIdx];
    if (!target) return;

    if (struct.id === target.id) {
      const nextScore = quizScore + 1;
      setQuizScore(nextScore);
      setQuizFeedback({ ok: true, msg: `Spot on! ${target.name} (+15 XP)` });
      confetti({ particleCount: 30, spread: 55, origin: { y: 0.65 } });
      awardXp(15);
      window.setTimeout(() => {
        setQuizFeedback(null);
        if (quizTargetIdx + 1 < quizQueue.length) {
          setQuizTargetIdx(i => i + 1);
        } else {
          setQuizFeedback({
            ok: true,
            msg: `Pinpoint Round Complete! Score: ${nextScore}/${quizQueue.length}`
          });
        }
      }, 1150);
    } else {
      setQuizFeedback({ ok: false, msg: `That is ${struct.name}. Find ${target.name}.` });
    }
  };

  const startPinpointQuiz = () => {
    if (quizMode === 'pinpoint') {
      setQuizMode('none');
      setQuizFeedback(null);
      return;
    }
    const pool = [...platePins].sort(() => Math.random() - 0.5).slice(0, Math.min(8, platePins.length));
    setQuizQueue(pool);
    setQuizTargetIdx(0);
    setQuizScore(0);
    setQuizFeedback(null);
    setCalloutMode('pins');
    setQuizMode('pinpoint');
    resetView();
  };

  const loadOspeStation = (pool: AtlasStructure3D[], idx: number) => {
    const target = pool[idx];
    if (!target) return;
    const distractors = ATLAS_3D_STRUCTURES.filter(
      s => s.id !== target.id && (s.system === target.system || s.plateKey === target.plateKey)
    )
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const opts = [target, ...distractors].sort(() => Math.random() - 0.5);
    setOspeOptions(opts);
    setOspeAnswered(null);
    setOspeSeconds(30);
    zoomToStructure(target, Math.max(2.6, target.zoomLevel));
  };

  const startOspeQuiz = () => {
    if (quizMode === 'ospe') {
      setQuizMode('none');
      setQuizFeedback(null);
      resetView();
      return;
    }
    const pool = [...platePins].sort(() => Math.random() - 0.5).slice(0, Math.min(6, platePins.length));
    setQuizQueue(pool);
    setQuizTargetIdx(0);
    setQuizScore(0);
    setQuizFeedback(null);
    setCalloutMode('pins');
    setQuizMode('ospe');
    loadOspeStation(pool, 0);
  };

  const handleOspeSelect = (chosen: AtlasStructure3D) => {
    if (ospeAnswered) return;
    const target = quizQueue[quizTargetIdx];
    if (!target) return;
    setOspeAnswered(chosen.id);
    if (chosen.id === target.id) {
      setQuizScore(s => s + 1);
      setQuizFeedback({ ok: true, msg: `Correct OSPE ID! (+25 XP)` });
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
      awardXp(25);
    } else {
      setQuizFeedback({ ok: false, msg: `Pinned landmark is ${target.name}.` });
    }
  };

  const handleSaveFlashcard = async (struct: AtlasStructure3D) => {
    setFlashcardSavedId(struct.id);
    try {
      await fetch('/api/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'guest',
          subjectId: 'anatomy',
          front: `Identify Origin, Insertion/Relations, Nerve Supply & Clinical Defect of: ${struct.name}`,
          back: `Origin/Location: ${struct.originOrLocation}\nInsertion/Relations: ${struct.insertionOrRelations}\nInnervation: ${struct.innervationOrRoots}\nClinical Pearl: ${struct.clinicalCorrelation}`,
          tags: [struct.system, struct.region, '3D-Atlas']
        })
      });
    } catch {
      // ignore if offline
    }
    window.setTimeout(() => setFlashcardSavedId(null), 2200);
  };

  // Gesture handlers
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setIsAnimatingFocus(false);
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    setZoom(z => {
      const next = Math.min(4.5, Math.max(0.85, Number((z + delta).toFixed(2))));
      if (next <= 1.02) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    isDraggingRef.current = true;
    setIsAnimatingFocus(false);
    dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handlePointerMove = (e: React.MouseEvent) => {
    if (enableLoupe && plateBoxRef.current && stageRef.current) {
      const pRect = plateBoxRef.current.getBoundingClientRect();
      const sRect = stageRef.current.getBoundingClientRect();
      const xPct = ((e.clientX - pRect.left) / pRect.width) * 100;
      const yPct = ((e.clientY - pRect.top) / pRect.height) * 100;
      if (xPct >= 0 && xPct <= 100 && yPct >= 0 && yPct <= 100) {
        setLoupePos({
          xPct,
          yPct,
          clientX: e.clientX - sRect.left,
          clientY: e.clientY - sRect.top
        });
      } else {
        setLoupePos(null);
      }
    } else if (loupePos) {
      setLoupePos(null);
    }

    if (enable3DTilt && stageRef.current && !isDraggingRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      const dampen = zoom > 1.3 ? 0.3 : 1;
      setTilt({
        rx: Number((-ny * 5 * dampen).toFixed(2)),
        ry: Number((nx * 7 * dampen).toFixed(2))
      });
    }
    if (!isDraggingRef.current) return;
    setPan({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y
    });
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handlePointerLeave = () => {
    isDraggingRef.current = false;
    setTilt({ rx: 0, ry: 0 });
    setLoupePos(null);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsAnimatingFocus(false);
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchStartZoomRef.current = zoom;
      isDraggingRef.current = false;
    } else if (e.touches.length === 1) {
      pinchStartDistRef.current = null;
      isDraggingRef.current = true;
      dragStartRef.current = {
        x: e.touches[0].clientX - pan.x,
        y: e.touches[0].clientY - pan.y
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const nextZoom = Math.min(
        4.5,
        Math.max(0.85, pinchStartZoomRef.current * (dist / pinchStartDistRef.current))
      );
      setZoom(nextZoom);
      if (nextZoom <= 1.02) setPan({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && isDraggingRef.current) {
      setPan({
        x: e.touches[0].clientX - dragStartRef.current.x,
        y: e.touches[0].clientY - dragStartRef.current.y
      });
    }
  };

  const handleTouchEnd = () => {
    pinchStartDistRef.current = null;
    isDraggingRef.current = false;
  };

  return (
    <div
      className={`rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] overflow-hidden shadow-sm transition-all ${
        isFullscreen ? 'fixed inset-2 sm:inset-4 z-50 flex flex-col shadow-2xl' : ''
      }`}
    >
      {/* Top Toolbar */}
      <div className="px-4 py-3.5 bg-[#0F172A] text-white border-b border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#1D4ED8] text-white">
              Dissection Studio
            </span>
            <span className="text-[11px] text-[#93C5FD] font-semibold">
              Multi-Layer Peel · 3D Tilt · Pinch-to-Zoom · OSPE Spotter
            </span>
          </div>
          <h3 className="text-sm sm:text-base font-extrabold text-white truncate mt-0.5">
            {showLayerMixer && isAnteriorBodyPlate ? 'Multi-System Anatomical Dissection Overlay' : activePlate.title}
          </h3>
        </div>

        {/* System Switcher */}
        <div className="flex flex-wrap items-center gap-1.5">
          {SYSTEM_TABS.map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSwitchSystem(tab.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                system === tab.id &&
                !['heart_coronary', 'brachial_plexus', 'circle_of_willis', 'femoral_triangle', 'lungs_thorax'].includes(
                  activePlateKey
                )
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-[#1E293B] text-[#CBD5E1] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Regional Plates + Layer Dissection Strip */}
      <div className="px-4 py-2 bg-[#F8FAFC] dark:bg-[#0B1120] border-b border-[#E2E8F0] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] shrink-0">
            Regional:
          </span>
          {REGIONAL_QUICK_PLATES.map(rp => {
            const active = activePlateKey === rp.plateKey;
            return (
              <button
                key={rp.plateKey}
                type="button"
                onClick={() => handleOpenRegionalPlate(rp.plateKey, rp.system)}
                className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer border transition-colors ${
                  active
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : 'bg-white dark:bg-[#0F172A] text-[#334155] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8]'
                }`}
              >
                {rp.label}
              </button>
            );
          })}
        </div>

        {isAnteriorBodyPlate && (
          <button
            type="button"
            onClick={() => setShowLayerMixer(m => !m)}
            className={`min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
              showLayerMixer
                ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                : 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] border-[#BFDBFE] dark:border-[#334155]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{showLayerMixer ? 'Hide Layer Mixer' : 'Peel Layers (Overlay)'}</span>
          </button>
        )}
      </div>

      {/* Expandable Multi-Layer Dissection Mixer */}
      {showLayerMixer && isAnteriorBodyPlate && (
        <div className="px-4 py-3 bg-[#EFF6FF] dark:bg-[#1E293B] border-b border-[#BFDBFE] dark:border-[#334155] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#1E3A8A] dark:text-[#93C5FD]">
              Dissection Depth Presets:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'muscle' as const, label: 'Superficial Muscle' },
                { id: 'bone_nerve' as const, label: 'Bone + Nerves' },
                { id: 'neurovascular' as const, label: 'Neurovascular' },
                { id: 'all_layers' as const, label: 'All 4 Systems' }
              ].map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyDissectionPreset(preset.id)}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white border border-[#BFDBFE] dark:border-[#334155] hover:border-[#1D4ED8] text-[11px] font-bold cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(
              [
                { key: 'muscular', label: 'Muscular' },
                { key: 'skeletal', label: 'Skeletal' },
                { key: 'nervous', label: 'Nervous' },
                { key: 'cardiovascular', label: 'Vascular' }
              ] as const
            ).map(layer => (
              <label key={layer.key} className="space-y-1 text-[11px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                <div className="flex items-center justify-between">
                  <span>{layer.label}</span>
                  <span className="font-mono text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                    {Math.round(layerOpacity[layer.key] * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={layerOpacity[layer.key]}
                  onChange={e =>
                    setLayerOpacity(prev => ({ ...prev, [layer.key]: parseFloat(e.target.value) }))
                  }
                  className="w-full accent-[#1D4ED8] cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Active Quiz / OSPE Banner */}
      {quizMode === 'pinpoint' && (
        <div className="px-4 py-2.5 bg-[#EFF6FF] dark:bg-[#1E293B] border-b border-[#BFDBFE] dark:border-[#334155] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#0F172A] dark:text-[#F8FAFC] font-semibold">
            <Target className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
            <span>
              Pinpoint Spotter — Tap:{' '}
              <strong className="text-[#1D4ED8] dark:text-[#93C5FD]">
                {quizQueue[quizTargetIdx]?.name}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-3">
            {quizFeedback && (
              <span
                className={`font-bold ${
                  quizFeedback.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {quizFeedback.msg}
              </span>
            )}
            <span className="font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
              {quizScore}/{quizQueue.length}
            </span>
          </div>
        </div>
      )}

      {quizMode === 'ospe' && (
        <div className="px-4 py-2.5 bg-[#0F172A] text-white border-b border-[#1E293B] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-500 text-[#0F172A] font-black text-[10px] uppercase">
              OSPE Station {quizTargetIdx + 1}/{quizQueue.length}
            </span>
            <span className="font-semibold text-[#CBD5E1]">
              Identify the highlighted zoomed structure below
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`font-mono font-bold inline-flex items-center gap-1 tabular-nums ${
                ospeSeconds <= 8 ? 'text-rose-400' : 'text-[#93C5FD]'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              {ospeSeconds}s
            </span>
            <span className="font-mono font-bold text-emerald-400 tabular-nums">
              Score: {quizScore}/{quizQueue.length}
            </span>
          </div>
        </div>
      )}

      {/* Main Split: High-Res Interactive Plate Stage + Clinical Inspector */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 ${isFullscreen ? 'flex-1 min-h-0' : ''}`}>
        {/* Plate Canvas Column */}
        <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120]">
          {/* Controls Strip */}
          <div className="px-3.5 py-2.5 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {sysCanFlip(system) &&
                ['muscular_anterior', 'muscular_posterior', 'skeletal_anterior', 'skeletal_posterior'].includes(
                  activePlateKey
                ) && (
                  <div className="flex items-center p-0.5 rounded-xl bg-[#F1F5F9] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155]">
                    <button
                      type="button"
                      onClick={() => handleFlipView('anterior')}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                        viewSide === 'anterior'
                          ? 'bg-[#1D4ED8] text-white'
                          : 'text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      Anterior
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFlipView('posterior')}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors inline-flex items-center gap-1 ${
                        viewSide === 'posterior'
                          ? 'bg-[#1D4ED8] text-white'
                          : 'text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      <FlipHorizontal2 className="w-3 h-3" />
                      <span>Posterior</span>
                    </button>
                  </div>
                )}

              {/* Callout Mode Switch */}
              <div className="flex items-center p-0.5 rounded-xl bg-[#F1F5F9] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155]">
                {(
                  [
                    { id: 'pins', label: 'Pins' },
                    { id: 'leaders', label: 'Textbook Labels' },
                    { id: 'clean', label: 'Clean' }
                  ] as const
                ).map(mode => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setCalloutMode(mode.id)}
                    className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                      calloutMode === mode.id
                        ? 'bg-[#0F172A] dark:bg-[#1D4ED8] text-white'
                        : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setEnable3DTilt(t => !t)}
                className={`min-h-[34px] px-2 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer border ${
                  enable3DTilt
                    ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] border-[#BFDBFE] dark:border-[#3B82F6]/40'
                    : 'bg-white dark:bg-[#0F172A] text-[#475569] dark:text-[#94A3B8] border-[#E2E8F0] dark:border-[#334155]'
                }`}
                title="Toggle 3D Perspective Tilt"
              >
                <Box className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">3D</span>
              </button>

              <button
                type="button"
                onClick={() => setEnableLoupe(l => !l)}
                className={`min-h-[34px] px-2 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer border ${
                  enableLoupe
                    ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] border-[#BFDBFE] dark:border-[#3B82F6]/40'
                    : 'bg-white dark:bg-[#0F172A] text-[#475569] dark:text-[#94A3B8] border-[#E2E8F0] dark:border-[#334155]'
                }`}
                title="2.5x Optical Magnifier Lens"
              >
                <ScanSearch className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Loupe</span>
              </button>
            </div>

            {/* Zoom + Exam Modes + Fullscreen */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setIsAnimatingFocus(true);
                  setZoom(z => Math.min(4.5, Number((z + 0.35).toFixed(2))));
                  window.setTimeout(() => setIsAnimatingFocus(false), 260);
                }}
                className="min-h-[34px] min-w-[34px] rounded-lg bg-[#F1F5F9] dark:bg-[#1E293B] text-[#0F172A] dark:text-white flex items-center justify-center cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAnimatingFocus(true);
                  setZoom(z => {
                    const next = Math.max(0.85, Number((z - 0.35).toFixed(2)));
                    if (next <= 1.02) setPan({ x: 0, y: 0 });
                    return next;
                  });
                  window.setTimeout(() => setIsAnimatingFocus(false), 260);
                }}
                className="min-h-[34px] min-w-[34px] rounded-lg bg-[#F1F5F9] dark:bg-[#1E293B] text-[#0F172A] dark:text-white flex items-center justify-center cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={resetView}
                className="min-h-[34px] px-2 rounded-lg bg-[#F1F5F9] dark:bg-[#1E293B] text-[11px] font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA] inline-flex items-center gap-1 cursor-pointer tabular-nums"
                title="Reset Zoom"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{Math.round(zoom * 100)}%</span>
              </button>
              <button
                type="button"
                onClick={startPinpointQuiz}
                className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                  quizMode === 'pinpoint' ? 'bg-amber-500 text-[#0F172A]' : 'bg-[#1D4ED8] text-white'
                }`}
                title="Pinpoint Spotter Quiz"
              >
                <Target className="w-3.5 h-3.5" />
                <span>Pin Quiz</span>
              </button>
              <button
                type="button"
                onClick={startOspeQuiz}
                className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                  quizMode === 'ospe' ? 'bg-amber-500 text-[#0F172A]' : 'bg-[#0F172A] dark:bg-[#334155] text-white'
                }`}
                title="Timed OSPE Practical Exam"
              >
                <Timer className="w-3.5 h-3.5" />
                <span>OSPE</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(f => !f)}
                className="min-h-[34px] min-w-[34px] rounded-lg bg-[#F1F5F9] dark:bg-[#1E293B] text-[#0F172A] dark:text-white flex items-center justify-center cursor-pointer"
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Crisp White Clinical Viewport Stage */}
          <div
            ref={stageRef}
            onWheel={handleWheel}
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerLeave}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className={`relative w-full overflow-hidden select-none touch-none bg-white flex items-center justify-center cursor-grab active:cursor-grabbing ${
              isFullscreen ? 'flex-1 min-h-[420px]' : compact ? 'h-[460px] sm:h-[560px]' : 'h-[500px] sm:h-[640px]'
            }`}
            style={{ perspective: '1400px' }}
          >
            {/* Transform Layer (Zoom + Pan + 3D Tilt) */}
            <div
              ref={plateBoxRef}
              className={`relative flex items-center justify-center ${
                activePlate.aspectRatio === '3/4'
                  ? calloutMode === 'leaders'
                    ? 'h-[92%] w-[94%]'
                    : 'h-[94%] aspect-[3/4] max-w-[94%]'
                  : 'w-[94%] aspect-[4/3] max-h-[94%]'
              }`}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom}) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transformOrigin: 'center center',
                transition: isAnimatingFocus ? 'transform 440ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
                willChange: 'transform'
              }}
            >
              {/* Inner Artwork Frame */}
              <div
                className={`relative h-full w-full flex items-center justify-center ${
                  calloutMode === 'leaders' && activePlate.aspectRatio === '3/4' ? 'px-[18%] sm:px-[24%]' : ''
                }`}
              >
                <div className="relative w-full h-full flex items-center justify-center bg-white">
                  {showLayerMixer && isAnteriorBodyPlate ? (
                    <>
                      {/* Base White Studio Backdrop + Blended Stacked High-Res Layers */}
                      {layerOpacity.skeletal > 0.01 && (
                        <img
                          src={ATLAS_PLATES.skeletal_anterior.src}
                          alt="Skeletal Layer"
                          referrerPolicy="no-referrer"
                          draggable={false}
                          style={{ opacity: layerOpacity.skeletal }}
                          className="absolute inset-0 w-full h-full object-contain mix-blend-multiply pointer-events-none select-none"
                        />
                      )}
                      {layerOpacity.muscular > 0.01 && (
                        <img
                          src={ATLAS_PLATES.muscular_anterior.src}
                          alt="Muscular Layer"
                          referrerPolicy="no-referrer"
                          draggable={false}
                          style={{ opacity: layerOpacity.muscular }}
                          className="absolute inset-0 w-full h-full object-contain mix-blend-multiply pointer-events-none select-none"
                        />
                      )}
                      {layerOpacity.cardiovascular > 0.01 && (
                        <img
                          src={ATLAS_PLATES.cardiovascular_anterior.src}
                          alt="Cardiovascular Layer"
                          referrerPolicy="no-referrer"
                          draggable={false}
                          style={{ opacity: layerOpacity.cardiovascular }}
                          className="absolute inset-0 w-full h-full object-contain mix-blend-multiply pointer-events-none select-none"
                        />
                      )}
                      {layerOpacity.nervous > 0.01 && (
                        <img
                          src={ATLAS_PLATES.nervous_anterior.src}
                          alt="Nervous Layer"
                          referrerPolicy="no-referrer"
                          draggable={false}
                          style={{ opacity: layerOpacity.nervous }}
                          className="absolute inset-0 w-full h-full object-contain mix-blend-multiply pointer-events-none select-none"
                        />
                      )}
                    </>
                  ) : (
                    <img
                      src={activePlate.src}
                      alt={activePlate.title}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="w-full h-full object-contain pointer-events-none select-none rounded-lg"
                    />
                  )}

                  {/* OSPE Spotlight Dimmer around pinned landmark */}
                  {quizMode === 'ospe' && quizQueue[quizTargetIdx] && (
                    <div
                      className="pointer-events-none absolute inset-0 z-10"
                      style={{
                        background: `radial-gradient(circle 68px at ${quizQueue[quizTargetIdx].pin.x}% ${quizQueue[quizTargetIdx].pin.y}%, transparent 55%, rgba(15,23,42,0.45) 100%)`
                      }}
                    />
                  )}

                  {/* MODE A: Interactive Pin Markers directly on specimen */}
                  {calloutMode === 'pins' &&
                    platePins.map((pinStruct, idx) => {
                      const isOspeTarget = quizMode === 'ospe' && quizQueue[quizTargetIdx]?.id === pinStruct.id;
                      if (quizMode === 'ospe' && !isOspeTarget) return null;

                      const isSel = pinStruct.id === selectedStructure?.id && quizMode === 'none';
                      const invScale = 1 / Math.max(1, Math.min(2.4, zoom * 0.72));
                      return (
                        <div
                          key={pinStruct.id}
                          style={{
                            left: `${pinStruct.pin.x}%`,
                            top: `${pinStruct.pin.y}%`,
                            transform: `translate(-50%, -50%) scale(${invScale})`
                          }}
                          className="absolute z-20"
                        >
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              handlePinTap(pinStruct);
                            }}
                            aria-label={pinStruct.name}
                            className="group flex items-center gap-1 cursor-pointer"
                          >
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shadow-md border-2 transition-transform ${
                                isOspeTarget
                                  ? 'bg-amber-500 text-[#0F172A] border-white ring-4 ring-amber-400/50 animate-pulse'
                                  : quizMode === 'pinpoint'
                                  ? 'bg-[#0F172A] text-[#93C5FD] border-white hover:scale-110'
                                  : isSel
                                  ? 'bg-[#1D4ED8] text-white border-white ring-4 ring-[#1D4ED8]/35 scale-115'
                                  : 'bg-[#0F172A]/90 text-white border-white hover:bg-[#1D4ED8] hover:scale-110'
                              }`}
                            >
                              {quizMode !== 'none' ? '?' : idx + 1}
                            </span>
                            {isSel && quizMode === 'none' && (
                              <span className="hidden sm:inline-block px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap bg-[#1D4ED8] text-white shadow-md">
                                {pinStruct.name.split('(')[0].trim()}
                              </span>
                            )}
                          </button>
                        </div>
                      );
                    })}
                </div>

                {/* MODE B: Textbook Marginal Leader Callouts (Left & Right Columns + Clean Hairline Pointers) */}
                {calloutMode === 'leaders' && quizMode === 'none' && (
                  <>
                    {/* Subtle Hairline Pointer Connectors (UI lines connecting marginal label to pin dot) */}
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 w-full h-full z-10"
                    >
                      {leaderColumns.left.map(({ struct, labelY }) => {
                        const isSel = struct.id === selectedStructure?.id;
                        const pinX =
                          activePlate.aspectRatio === '3/4' ? 24 + struct.pin.x * 0.52 : struct.pin.x;
                        return (
                          <g key={`l-${struct.id}`}>
                            <polyline
                              points={`21,${labelY} ${(21 + pinX) / 2},${struct.pin.y} ${pinX},${struct.pin.y}`}
                              fill="none"
                              stroke={isSel ? '#1D4ED8' : '#64748B'}
                              strokeWidth={isSel ? 0.36 : 0.22}
                              strokeOpacity={isSel ? 1 : 0.75}
                            />
                            <circle
                              cx={pinX}
                              cy={struct.pin.y}
                              r={isSel ? 0.7 : 0.45}
                              fill={isSel ? '#1D4ED8' : '#0F172A'}
                            />
                          </g>
                        );
                      })}
                      {leaderColumns.right.map(({ struct, labelY }) => {
                        const isSel = struct.id === selectedStructure?.id;
                        const pinX =
                          activePlate.aspectRatio === '3/4' ? 24 + struct.pin.x * 0.52 : struct.pin.x;
                        return (
                          <g key={`r-${struct.id}`}>
                            <polyline
                              points={`79,${labelY} ${(79 + pinX) / 2},${struct.pin.y} ${pinX},${struct.pin.y}`}
                              fill="none"
                              stroke={isSel ? '#1D4ED8' : '#64748B'}
                              strokeWidth={isSel ? 0.36 : 0.22}
                              strokeOpacity={isSel ? 1 : 0.75}
                            />
                            <circle
                              cx={pinX}
                              cy={struct.pin.y}
                              r={isSel ? 0.7 : 0.45}
                              fill={isSel ? '#1D4ED8' : '#0F172A'}
                            />
                          </g>
                        );
                      })}
                    </svg>

                    {/* Left Marginal Labels */}
                    {leaderColumns.left.map(({ struct, labelY }) => {
                      const isSel = struct.id === selectedStructure?.id;
                      return (
                        <button
                          key={`lbl-l-${struct.id}`}
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            zoomToStructure(struct);
                          }}
                          style={{ top: `${labelY}%`, left: '1.5%', transform: 'translateY(-50%)' }}
                          className={`absolute z-20 max-w-[20%] text-right px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-bold leading-tight truncate cursor-pointer transition-colors ${
                            isSel
                              ? 'bg-[#1D4ED8] text-white shadow-sm'
                              : 'bg-white/95 text-[#0F172A] hover:text-[#1D4ED8]'
                          }`}
                        >
                          {struct.name.split('(')[0].trim()}
                        </button>
                      );
                    })}

                    {/* Right Marginal Labels */}
                    {leaderColumns.right.map(({ struct, labelY }) => {
                      const isSel = struct.id === selectedStructure?.id;
                      return (
                        <button
                          key={`lbl-r-${struct.id}`}
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            zoomToStructure(struct);
                          }}
                          style={{ top: `${labelY}%`, right: '1.5%', transform: 'translateY(-50%)' }}
                          className={`absolute z-20 max-w-[20%] text-left px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-bold leading-tight truncate cursor-pointer transition-colors ${
                            isSel
                              ? 'bg-[#1D4ED8] text-white shadow-sm'
                              : 'bg-white/95 text-[#0F172A] hover:text-[#1D4ED8]'
                          }`}
                        >
                          {struct.name.split('(')[0].trim()}
                        </button>
                      );
                    })}
                  </>
                )}
              </div>
            </div>

            {/* Live 2.5x Optical Loupe Lens */}
            {enableLoupe && loupePos && (
              <div
                className="pointer-events-none absolute z-30 w-32 h-32 rounded-full border-4 border-[#1D4ED8] shadow-2xl bg-white overflow-hidden"
                style={{
                  left: `${loupePos.clientX}px`,
                  top: `${loupePos.clientY}px`,
                  transform: 'translate(-50%, -115%)',
                  backgroundImage: `url(${activePlate.src})`,
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '360% 360%',
                  backgroundPosition: `${loupePos.xPct}% ${loupePos.yPct}%`
                }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-2.5 h-2.5 rounded-full border border-[#1D4ED8]/70" />
                </div>
              </div>
            )}

            {/* Bottom Navigation & Caption Bar */}
            <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 z-20 pointer-events-none">
              <span className="px-2.5 py-1 rounded-lg bg-white/92 border border-[#E2E8F0] text-[10px] font-semibold text-[#475569] shadow-2xs">
                Pinch to zoom · Drag to pan · Tap marker or label to focus
              </span>
              {quizMode === 'none' && platePins.length > 1 && (
                <div className="pointer-events-auto flex items-center gap-1 bg-white/95 border border-[#E2E8F0] rounded-xl p-0.5 shadow-xs">
                  <button
                    type="button"
                    onClick={() => stepStructure(-1)}
                    className="min-h-[30px] px-2 rounded-lg text-[11px] font-bold text-[#0F172A] hover:bg-[#EFF6FF] inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepStructure(1)}
                    className="min-h-[30px] px-2 rounded-lg text-[11px] font-bold text-[#1D4ED8] hover:bg-[#EFF6FF] inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: OSPE Practical Station OR Clinical Inspector + Directory */}
        <div className="lg:col-span-5 flex flex-col justify-between p-4 sm:p-5 space-y-4 bg-white dark:bg-[#0F172A] max-h-[680px] overflow-y-auto">
          {quizMode === 'ospe' && quizQueue[quizTargetIdx] ? (
            <div className="space-y-4 my-auto">
              <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                  Practical Exam Prompt
                </span>
                <h4 className="text-base font-black text-[#0F172A] dark:text-white">
                  What anatomical structure is pinned inside the spotlight?
                </h4>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                  Clue — Innervation/Roots:{' '}
                  <strong className="text-[#0F172A] dark:text-white">
                    {quizQueue[quizTargetIdx].innervationOrRoots}
                  </strong>
                </p>
              </div>

              <div className="space-y-2">
                {ospeOptions.map(opt => {
                  const isTarget = opt.id === quizQueue[quizTargetIdx].id;
                  const isPicked = opt.id === ospeAnswered;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!!ospeAnswered}
                      onClick={() => handleOspeSelect(opt)}
                      className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-left text-xs font-bold border transition-colors cursor-pointer ${
                        !ospeAnswered
                          ? 'bg-[#F8FAFC] dark:bg-[#0B1120] border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-white hover:border-[#1D4ED8]'
                          : isTarget
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200'
                          : isPicked
                          ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200'
                          : 'bg-[#F8FAFC] dark:bg-[#0B1120] border-[#E2E8F0] dark:border-[#1E293B] text-[#64748B]'
                      }`}
                    >
                      {opt.name}
                    </button>
                  );
                })}
              </div>

              {ospeAnswered && (
                <div className="p-3.5 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#BFDBFE] dark:border-[#334155] space-y-2 text-xs">
                  <div className="font-bold text-[#1D4ED8] dark:text-[#93C5FD]">
                    {quizFeedback?.msg}
                  </div>
                  <p className="text-[#0F172A] dark:text-[#E2E8F0] leading-relaxed">
                    {quizQueue[quizTargetIdx].clinicalCorrelation}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (quizTargetIdx + 1 < quizQueue.length) {
                        const nextIdx = quizTargetIdx + 1;
                        setQuizTargetIdx(nextIdx);
                        setQuizFeedback(null);
                        loadOspeStation(quizQueue, nextIdx);
                      } else {
                        setQuizMode('none');
                        resetView();
                      }
                    }}
                    className="w-full min-h-[40px] rounded-xl bg-[#1D4ED8] text-white font-bold cursor-pointer"
                  >
                    {quizTargetIdx + 1 < quizQueue.length ? 'Next OSPE Station →' : 'Finish OSPE Drill'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              {selectedStructure && (
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2 border-b border-[#E2E8F0] dark:border-[#1E293B] pb-3">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA]">
                          {selectedStructure.system} · {selectedStructure.region}
                        </span>
                        <span className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8] uppercase">
                          {selectedStructure.viewSide} view
                        </span>
                      </div>
                      <h4 className="text-lg font-black text-[#0F172A] dark:text-[#F8FAFC] mt-1 leading-tight">
                        {selectedStructure.name}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => zoomToStructure(selectedStructure)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold shrink-0 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>Focus</span>
                    </button>
                  </div>

                  {/* Structured Clinical Cards */}
                  <div className="grid grid-cols-1 gap-2 text-xs">
                    <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                        Origin / Anatomical Location
                      </span>
                      <p className="text-[#0F172A] dark:text-[#E2E8F0] font-medium mt-0.5 leading-relaxed">
                        {selectedStructure.originOrLocation}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#0F172A] dark:text-[#93C5FD]">
                        Insertion / Key Relations
                      </span>
                      <p className="text-[#334155] dark:text-[#CBD5E1] font-medium mt-0.5 leading-relaxed">
                        {selectedStructure.insertionOrRelations}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                          Innervation / Roots
                        </span>
                        <p className="text-[#0F172A] dark:text-[#E2E8F0] font-medium mt-0.5 leading-relaxed">
                          {selectedStructure.innervationOrRoots}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                        <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                          Blood Supply
                        </span>
                        <p className="text-[#0F172A] dark:text-[#E2E8F0] font-medium mt-0.5 leading-relaxed">
                          {selectedStructure.bloodSupply}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                        Action / Function
                      </span>
                      <p className="text-[#0F172A] dark:text-[#E2E8F0] font-medium mt-0.5 leading-relaxed">
                        {selectedStructure.actionOrFunction}
                      </p>
                    </div>

                    {selectedStructure.lesionTest && (
                      <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                          <Stethoscope className="w-3.5 h-3.5" />
                          <span>Bedside Examination / Testing</span>
                        </div>
                        <p className="text-[#0F172A] dark:text-[#E2E8F0] font-medium mt-1 leading-relaxed">
                          {selectedStructure.lesionTest}
                        </p>
                      </div>
                    )}

                    <div className="p-3 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#BFDBFE] dark:border-[#3B82F6]/40">
                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#1D4ED8] dark:text-[#93C5FD]">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Clinical Correlation</span>
                      </div>
                      <p className="text-[#0F172A] dark:text-[#F8FAFC] font-medium mt-1 leading-relaxed">
                        {selectedStructure.clinicalCorrelation}
                      </p>
                    </div>
                  </div>

                  {/* Quick Study Actions: Save Flashcard + Ask Socratic AI */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveFlashcard(selectedStructure)}
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#1E293B] hover:border-[#1D4ED8] text-[#0F172A] dark:text-white border border-[#E2E8F0] dark:border-[#334155] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {flashcardSavedId === selectedStructure.id ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Saved to Flashcards</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                          <span>Save Flashcard</span>
                        </>
                      )}
                    </button>

                    {onOpenAi && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAi(
                            `Using the Socratic method, quiz me step-by-step on ${selectedStructure.name} (relations, nerve roots, and clinical lesion findings).`,
                            selectedStructure.name
                          )
                        }
                        className="min-h-[42px] px-3 py-2 rounded-xl bg-[#0F172A] dark:bg-[#1D4ED8] hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Bot className="w-4 h-4 text-[#93C5FD]" />
                        <span>Socratic AI Drill</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Search & Tap-to-Zoom Directory */}
              <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                    Zoom to Structure ({directoryStructures.length})
                  </span>
                  <select
                    value={regionFilter}
                    onChange={e => setRegionFilter(e.target.value as AtlasRegion | 'All')}
                    className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    <option value="All">All Regions</option>
                    <option value="Head & Neck">Head &amp; Neck</option>
                    <option value="Thorax & Abdomen">Thorax &amp; Abdomen</option>
                    <option value="Back & Gluteals">Back &amp; Gluteals</option>
                    <option value="Upper Limb">Upper Limb</option>
                    <option value="Lower Limb">Lower Limb</option>
                  </select>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search muscle, bone, nerve, vessel..."
                    className="w-full min-h-[38px] pl-8 pr-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 max-h-44 overflow-y-auto pr-1">
                  {directoryStructures.map(struct => {
                    const active = struct.id === selectedStructure?.id;
                    return (
                      <button
                        key={struct.id}
                        type="button"
                        onClick={() => zoomToStructure(struct)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-xl text-left text-xs font-bold flex items-center justify-between gap-2 cursor-pointer border transition-colors ${
                          active
                            ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                            : 'bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#E2E8F0] border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8]'
                        }`}
                      >
                        <span className="truncate">{struct.name}</span>
                        <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-[#64748B]'}`} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
