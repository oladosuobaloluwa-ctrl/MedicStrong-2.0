import React, { useRef, useState } from 'react';
import { MedicalDiagram, MedicalDiagramLabel } from '../types/index.ts';
import { Info, ZoomIn, ZoomOut, Eye, Sparkles, HelpCircle, CheckCircle2, RotateCcw, Maximize2, Tag, BookOpen, Layers, Target, Trophy, Award, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext.tsx';
import { BONE_ATLAS_PLATES } from '../data/boneAtlasData.ts';
import { ATLAS_PLATES } from '../data/atlasPlates.ts';

function resolveRealisticPicture(diagram: MedicalDiagram): string | null {
  const t = (diagram.type || '').toLowerCase();
  const id = (diagram.id || '').toLowerCase();
  const title = (diagram.title || '').toLowerCase();

  if (t === 'heart' || id.includes('heart') || title.includes('coronary')) {
    return ATLAS_PLATES.heart_coronary.src;
  }
  if (t === 'brachial_plexus' || id.includes('brachial')) {
    return ATLAS_PLATES.brachial_plexus.src;
  }
  if (t === 'femoral_triangle' || id.includes('femoral-triangle')) {
    return ATLAS_PLATES.femoral_triangle.src;
  }
  if (t === 'lungs' || t === 'thorax' || title.includes('pulmonary') || title.includes('bronch')) {
    return ATLAS_PLATES.lungs_thorax.src;
  }
  if (t === 'circle_of_willis' || t === 'cavernous_sinus' || title.includes('circle of willis')) {
    return ATLAS_PLATES.circle_of_willis.src;
  }
  if (t === 'lumbosacral_plexus' || t === 'cervical_triangles' || title.includes('plexus') || title.includes('nerve')) {
    return ATLAS_PLATES.nervous_anterior.src;
  }
  if (t === 'trendelenburg_biomechanics' || title.includes('glute') || title.includes('posterior')) {
    return ATLAS_PLATES.muscular_posterior.src;
  }
  if (title.includes('muscle') || title.includes('muscular') || t === 'muscular') {
    return ATLAS_PLATES.muscular_anterior.src;
  }
  if (
    t === 'clavicle' ||
    t.includes('scapula') ||
    t.includes('vertebr') ||
    t.includes('humerus') ||
    t.includes('femur') ||
    t.includes('pelvis') ||
    t.includes('skull') ||
    t.includes('radius') ||
    t.includes('tibia') ||
    BONE_ATLAS_PLATES.some(p => p.type === diagram.type || p.id === diagram.id)
  ) {
    return t.includes('scapula') || t.includes('vertebr')
      ? ATLAS_PLATES.skeletal_posterior.src
      : ATLAS_PLATES.skeletal_anterior.src;
  }
  return null;
}

interface Props {
  diagram: MedicalDiagram;
}

export const MedicalDiagramViewer: React.FC<Props> = ({ diagram }) => {
  const { user, refreshUser } = useAuth();
  const realisticPictureSrc = resolveRealisticPicture(diagram);
  const [selectedLabel, setSelectedLabel] = useState<MedicalDiagramLabel | null>(
    diagram.labels.length > 0 ? diagram.labels[0] : null
  );
  const [hoveredLabelId, setHoveredLabelId] = useState<string | null>(null);
  const [isQuizMode, setIsQuizMode] = useState(false);
  const [revealedQuizPins, setRevealedQuizPins] = useState<Record<string, boolean>>({});
  const [showAllLabelsOnDiagram, setShowAllLabelsOnDiagram] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Zoom and Pan states (Mouse + Touch Pinch-to-Zoom)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);

  const handleZoomIn = () => setZoom(z => Math.min(z + 0.25, 3.5));
  const handleZoomOut = () => setZoom(z => Math.max(z - 0.25, 0.75));
  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    setZoom(z => Math.min(Math.max(z + delta, 0.75), 3.5));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchStartZoomRef.current = zoom;
      setIsDragging(false);
    } else if (e.touches.length === 1) {
      pinchStartDistRef.current = null;
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX - pan.x, y: e.touches[0].clientY - pan.y });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const nextZoom = Math.min(Math.max(pinchStartZoomRef.current * (dist / pinchStartDistRef.current), 0.75), 3.5);
      setZoom(nextZoom);
    } else if (e.touches.length === 1 && isDragging) {
      setPan({ x: e.touches[0].clientX - dragStart.x, y: e.touches[0].clientY - dragStart.y });
    }
  };

  const handleTouchEnd = () => {
    pinchStartDistRef.current = null;
    setIsDragging(false);
  };

  const [isLabelQuizMode, setIsLabelQuizMode] = useState(false);
  const [labelQuizQueue, setLabelQuizQueue] = useState<MedicalDiagramLabel[]>([]);
  const [currentQuizTargetIndex, setCurrentQuizTargetIndex] = useState(0);
  const [labelQuizScore, setLabelQuizScore] = useState(0);
  const [labelQuizFeedback, setLabelQuizFeedback] = useState<{ status: 'correct' | 'incorrect'; message: string } | null>(null);
  const [labelQuizCompleted, setLabelQuizCompleted] = useState(false);

  const startLabelQuiz = () => {
    const shuffled = [...diagram.labels].sort(() => Math.random() - 0.5);
    setLabelQuizQueue(shuffled);
    setCurrentQuizTargetIndex(0);
    setLabelQuizScore(0);
    setLabelQuizFeedback(null);
    setLabelQuizCompleted(false);
    setIsLabelQuizMode(true);
    setIsQuizMode(false);
    if (shuffled.length > 0) {
      setSelectedLabel(shuffled[0]);
    }
  };

  const handlePinpointClick = async (lbl: MedicalDiagramLabel) => {
    setSelectedLabel(lbl);
    if (!isLabelQuizMode || labelQuizCompleted) return;

    const target = labelQuizQueue[currentQuizTargetIndex];
    if (!target) return;

    if (lbl.id === target.id) {
      setLabelQuizScore(s => s + 1);
      setLabelQuizFeedback({
        status: 'correct',
        message: `Correct! You identified ${target.name}. (+15 XP)`
      });
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.6 } });

      if (user?.id) {
        try {
          await fetch('/api/user/add-xp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id, xpToAdd: 15 })
          });
          refreshUser();
        } catch (e) {
          console.error('Error awarding XP:', e);
        }
      }

      setTimeout(() => {
        setLabelQuizFeedback(null);
        if (currentQuizTargetIndex + 1 < labelQuizQueue.length) {
          setCurrentQuizTargetIndex(i => i + 1);
        } else {
          setLabelQuizCompleted(true);
          confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 } });
        }
      }, 1300);
    } else {
      setLabelQuizFeedback({
        status: 'incorrect',
        message: `Not quite! That is ${lbl.name}. Find ${target.name} on the diagram.`
      });
    }
  };

  const handlePinClick = (lbl: MedicalDiagramLabel) => {
    setSelectedLabel(lbl);
    if (isQuizMode && !revealedQuizPins[lbl.id]) {
      // In quiz mode, do not auto-reveal until student clicks reveal
    }
  };

  const handleRevealPin = (lblId: string) => {
    setRevealedQuizPins(prev => ({ ...prev, [lblId]: true }));
    confetti({ particleCount: 25, spread: 45, origin: { y: 0.7 } });
  };

  const resetQuiz = () => {
    setRevealedQuizPins({});
  };

  const isCurrentPinRevealed = selectedLabel ? revealedQuizPins[selectedLabel.id] : false;

  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden text-slate-100 shadow-xl transition-all w-full max-w-full min-w-0 ${
      isFullscreen ? 'fixed inset-2 sm:inset-4 z-50 flex flex-col bg-slate-950 border-teal-500/50' : ''
    }`}>
      {/* Diagram Header */}
      <div className="px-5 py-3.5 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-black tracking-widest text-teal-400 bg-teal-950/80 px-2 py-0.5 rounded border border-teal-800/60">
              Interactive Textbook Plate
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              {diagram.category}
            </span>
          </div>
          <h4 className="text-base sm:text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>{diagram.title}</span>
          </h4>
        </div>

        {/* Action Controls: Study vs Quiz Mode, Show Labels, Fullscreen */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Quiz Active Recall Mode Switch */}
          <button
            type="button"
            onClick={() => {
              setIsQuizMode(!isQuizMode);
              if (!isQuizMode) resetQuiz();
            }}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
              isQuizMode
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md ring-2 ring-amber-400/30'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white hover:bg-slate-750'
            }`}
            title="Toggle Active Recall Quiz Mode to test identification of structures"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{isQuizMode ? 'Quiz Active (Hide Names)' : 'Test Yourself Mode'}</span>
          </button>

          {/* Label the Structure Quiz Mode Button */}
          <button
            type="button"
            onClick={() => {
              if (isLabelQuizMode) {
                setIsLabelQuizMode(false);
              } else {
                startLabelQuiz();
              }
            }}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
              isLabelQuizMode
                ? 'bg-teal-500 text-slate-950 border-teal-400 shadow-md ring-2 ring-teal-400/30'
                : 'bg-slate-800 text-teal-300 border-slate-700 hover:text-white hover:bg-slate-750'
            }`}
            title="Interactive Label the Structure Quiz: Click on requested muscles and bones on the diagram"
          >
            <Target className="w-3.5 h-3.5" />
            <span>{isLabelQuizMode ? 'Exit Pinpoint Quiz' : '🎯 Label the Structure Quiz'}</span>
          </button>

          {/* Toggle All Labels Overlay */}
          <button
            type="button"
            onClick={() => setShowAllLabelsOnDiagram(!showAllLabelsOnDiagram)}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer border ${
              showAllLabelsOnDiagram
                ? 'bg-teal-500/20 text-teal-300 border-teal-500/50'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
            }`}
            title="Show textbook anatomical callout flags directly on the diagram"
          >
            <Tag className="w-3.5 h-3.5" />
            <span>{showAllLabelsOnDiagram ? 'Hide Callouts' : 'Show Callouts'}</span>
          </button>

          {/* Fullscreen Expand */}
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="min-h-[40px] min-w-[40px] p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer flex items-center justify-center"
            title={isFullscreen ? 'Exit Fullscreen' : 'Expand High-Resolution Model'}
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Label the Structure Quiz Banner */}
      {isLabelQuizMode && (
        <div className="px-5 py-3 bg-gradient-to-r from-teal-950/80 via-slate-900 to-teal-950/80 border-b border-teal-800/60 flex flex-wrap items-center justify-between gap-3 text-xs text-teal-200">
          <div className="flex items-center gap-2">
            <span className="font-extrabold flex items-center gap-1 text-teal-300">
              <Target className="w-4 h-4 text-teal-400" /> Label the Structure Quiz:
            </span>
            <span>
              {labelQuizCompleted
                ? `Quiz Completed! You mastered all ${labelQuizQueue.length} structures.`
                : `Find and click on: "${labelQuizQueue[currentQuizTargetIndex]?.name}" on the diagram`}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-bold text-teal-300 bg-teal-900/60 px-2.5 py-1 rounded-lg border border-teal-700">
              Score: {labelQuizScore} / {labelQuizQueue.length}
            </span>
            <button
              onClick={startLabelQuiz}
              className="text-[11px] underline hover:text-teal-100 flex items-center gap-1 cursor-pointer font-bold"
            >
              <RotateCcw className="w-3 h-3" /> Restart Quiz
            </button>
          </div>
        </div>
      )}

      {/* Label Quiz Feedback Toast if active */}
      {labelQuizFeedback && (
        <div className={`px-5 py-2 text-xs font-bold text-center border-b ${
          labelQuizFeedback.status === 'correct'
            ? 'bg-emerald-950/90 text-emerald-300 border-emerald-800/80'
            : 'bg-rose-950/90 text-rose-300 border-rose-800/80'
        }`}>
          {labelQuizFeedback.message}
        </div>
      )}

      {/* Quiz Mode Banner if active */}
      {isQuizMode && (
        <div className="px-5 py-2.5 bg-gradient-to-r from-amber-950/60 via-slate-900 to-amber-950/60 border-b border-amber-800/40 flex items-center justify-between text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <span className="font-bold flex items-center gap-1 text-amber-400">
              <Sparkles className="w-3.5 h-3.5" /> Active Recall Drill:
            </span>
            <span>Click any hotspot pin (?) and mentally identify the structure and clinical defect before clicking reveal.</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-semibold text-amber-300">
              {Object.keys(revealedQuizPins).length}/{diagram.labels.length} Mastered
            </span>
            <button
              onClick={resetQuiz}
              className="text-[11px] underline hover:text-amber-100 flex items-center gap-1 cursor-pointer font-bold"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
        </div>
      )}

      <div className={`grid grid-cols-1 lg:grid-cols-12 min-w-0 ${isFullscreen ? 'flex-1 overflow-auto' : 'min-h-[380px] sm:min-h-[420px]'}`}>
        {/* Interactive Diagram Canvas */}
        <div className="lg:col-span-7 min-w-0 relative bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-3 sm:p-6 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-slate-800 select-none overflow-hidden">
          {/* Zoom & Pan Toolbar Overlay */}
          <div className="absolute top-4 right-4 z-20 flex items-center gap-1 bg-slate-900/90 border border-slate-700/80 rounded-xl p-1 shadow-lg backdrop-blur-md">
            <button
              type="button"
              onClick={handleZoomIn}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer"
              title="Zoom In (+)"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer"
              title="Zoom Out (-)"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-teal-300 hover:text-teal-200 transition-colors cursor-pointer font-mono"
              title="Reset Zoom & Pan"
            >
              {Math.round(zoom * 100)}%
            </button>
          </div>

          {/* Anatomical Plate Render with Zoom, Pan & Pinch-to-Zoom */}
          <div
            className={`relative w-full max-w-[540px] aspect-[4/3] rounded-xl overflow-hidden border border-slate-800/90 flex items-center justify-center p-2 shadow-inner cursor-grab active:cursor-grabbing touch-none ${
              realisticPictureSrc ? 'bg-white' : 'bg-slate-950/80'
            }`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div
              className="w-full h-full flex items-center justify-center transition-transform duration-75 ease-out"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: 'center center'
              }}
            >
            {realisticPictureSrc ? (
              <img
                src={realisticPictureSrc}
                alt={diagram.title}
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-contain rounded-lg bg-white pointer-events-none select-none"
              />
            ) : (
              <>
            {/* SVG 0: Clavicle & Pectoral Girdle */}
            {diagram.type === 'clavicle' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <defs>
                  <linearGradient id="boneGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#cbd5e1" />
                    <stop offset="50%" stopColor="#f1f5f9" />
                    <stop offset="100%" stopColor="#94a3b8" />
                  </linearGradient>
                </defs>
                <rect width="400" height="300" fill="#090d16" />
                {/* Manubrium / Sternum on Left */}
                <path d="M 40 100 L 70 100 L 70 200 L 40 200 Z" fill="#334155" stroke="#475569" strokeWidth="2" rx="6" />
                <text x="55" y="155" fill="#94a3b8" fontSize="9" fontWeight="800" textAnchor="middle" transform="rotate(-90 55,155)">MANUBRIUM</text>
                
                {/* Scapula & Acromion on Right */}
                <path d="M 320 80 C 350 100, 360 180, 330 220 L 300 180 Z" fill="#1e293b" stroke="#334155" strokeWidth="2" />
                <text x="330" y="150" fill="#94a3b8" fontSize="9" fontWeight="800" textAnchor="middle">SCAPULA & ACROMION</text>

                {/* The Clavicle Bone S-Shaped Strut */}
                <path d="M 70 120 C 130 90, 220 150, 305 115 C 315 110, 315 125, 305 130 C 220 165, 130 110, 70 140 Z" fill="url(#boneGrad)" stroke="#e2e8f0" strokeWidth="2.5" />
                <text x="180" y="110" fill="#f8fafc" fontSize="10" fontWeight="800" textAnchor="middle">CLAVICLE (S-Shaped Strut)</text>

                {/* Fracture Line Indicator at junction of middle & lateral thirds */}
                <line x1="240" y1="110" x2="250" y2="150" stroke="#f43f5e" strokeWidth="4" strokeLinecap="round" />
                <circle cx="245" cy="130" r="14" fill="#9f1239" fillOpacity="0.7" stroke="#f43f5e" strokeWidth="2" />
                <text x="245" y="133" fill="#ffffff" fontSize="8" fontWeight="900" textAnchor="middle">FRACTURE</text>

                {/* SCM Muscle pulling medial fragment UP */}
                <path d="M 120 100 Q 140 50, 160 30" fill="none" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" />
                <text x="145" y="45" fill="#fef08a" fontSize="8.5" fontWeight="800">SCM pulls UP</text>

                {/* Pectoralis Major & Arm Weight pulling lateral fragment DOWN */}
                <path d="M 280 140 Q 300 200, 330 230" fill="none" stroke="#f43f5e" strokeWidth="5" strokeLinecap="round" />
                <text x="310" y="215" fill="#fecdd3" fontSize="8.5" fontWeight="800">Arm weight pulls DOWN</text>

                {/* Underlying Subclavian Vessels & Brachial Plexus */}
                <path d="M 100 155 Q 180 170, 280 155" fill="none" stroke="#ef4444" strokeWidth="3.5" />
                <path d="M 100 165 Q 180 180, 280 165" fill="none" stroke="#3b82f6" strokeWidth="3.5" />
                <path d="M 100 175 Q 180 190, 280 175" fill="none" stroke="#34d399" strokeWidth="3.5" />
                <text x="190" y="195" fill="#38bdf8" fontSize="8.5" fontWeight="800" textAnchor="middle">Subclavian Artery, Vein & Brachial Plexus (Protected by Subclavius)</text>
              </svg>
            )}

            {/* SVG 1: Heart & Coronary Circulation */}
            {diagram.type === 'heart' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <defs>
                  <linearGradient id="lvGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#991b1b" stopOpacity="0.9" />
                  </linearGradient>
                  <linearGradient id="rvGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.85" />
                  </linearGradient>
                  <linearGradient id="aortaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#f87171" />
                    <stop offset="100%" stopColor="#b91c1c" />
                  </linearGradient>
                  <radialGradient id="pericardiumGrad" cx="50%" cy="50%" r="60%">
                    <stop offset="60%" stopColor="#1e293b" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#0f172a" stopOpacity="0.9" />
                  </radialGradient>
                </defs>
                <rect width="400" height="300" fill="url(#pericardiumGrad)" />
                {/* Superior Vena Cava */}
                <path d="M 120 40 L 120 120" stroke="#3b82f6" strokeWidth="22" strokeLinecap="round" />
                {/* Aorta Arch */}
                <path d="M 160 110 C 160 30, 250 30, 240 120 L 210 120 C 210 50, 180 50, 180 110 Z" fill="url(#aortaGrad)" stroke="#7f1d1d" strokeWidth="2" />
                {/* Brachiocephalic, Carotid, Subclavian branches */}
                <line x1="185" y1="50" x2="180" y2="25" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
                <line x1="200" y1="45" x2="200" y2="20" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
                <line x1="215" y1="48" x2="225" y2="25" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
                {/* Pulmonary Trunk bifurcation */}
                <path d="M 140 120 C 140 70, 200 70, 180 110" fill="none" stroke="#2563eb" strokeWidth="20" strokeLinecap="round" />
                {/* Right Atrium */}
                <path d="M 100 120 C 80 160, 90 200, 130 210 L 140 140 Z" fill="#1e40af" stroke="#1d4ed8" strokeWidth="2" opacity="0.9" />
                {/* Left Atrium & Auricle */}
                <path d="M 230 110 C 260 130, 260 170, 220 180 Z" fill="#991b1b" stroke="#b91c1c" strokeWidth="2" opacity="0.8" />
                {/* Left Ventricle Cone (Thick Myocardium) */}
                <path d="M 190 120 C 285 150, 285 255, 200 280 C 170 280, 180 210, 190 120 Z" fill="url(#lvGrad)" stroke="#b91c1c" strokeWidth="3" />
                {/* Right Ventricle */}
                <path d="M 120 140 C 105 200, 135 260, 200 280 C 180 210, 170 160, 120 140 Z" fill="url(#rvGrad)" stroke="#1d4ed8" strokeWidth="3" />
                {/* Interventricular Septum Guide */}
                <path d="M 180 140 Q 175 210 200 280" fill="none" stroke="#fca5a5" strokeWidth="2" strokeDasharray="3,3" />
                {/* Left Anterior Descending Artery (LAD - Widowmaker) */}
                <path d="M 195 125 Q 185 190 200 280" fill="none" stroke="#fef08a" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M 190 170 Q 220 190 240 210" fill="none" stroke="#fef08a" strokeWidth="2.5" />
                {/* Right Coronary Artery (RCA) & Marginals */}
                <path d="M 145 135 Q 120 180 145 240" fill="none" stroke="#fef08a" strokeWidth="3.5" />
                <path d="M 130 190 Q 110 210 120 230" fill="none" stroke="#fef08a" strokeWidth="2" />
                {/* Internal Chamber Indicators */}
                <text x="235" y="215" fill="#fecaca" fontSize="11" fontWeight="700" opacity="0.9">LV Wall (8-12mm)</text>
                <text x="115" y="215" fill="#bfdbfe" fontSize="11" fontWeight="700" opacity="0.9">RV Wall (3-5mm)</text>
              </svg>
            )}

            {/* SVG 2: Brachial Plexus (C5-T1) */}
            {diagram.type === 'brachial_plexus' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Region Background Bands */}
                <rect x="10" y="20" width="80" height="260" fill="#0f172a" rx="6" />
                <rect x="95" y="20" width="70" height="260" fill="#1e293b" rx="6" opacity="0.4" />
                <rect x="170" y="20" width="70" height="260" fill="#0f172a" rx="6" opacity="0.4" />
                <rect x="245" y="20" width="70" height="260" fill="#1e293b" rx="6" opacity="0.4" />
                <rect x="320" y="20" width="75" height="260" fill="#0f172a" rx="6" opacity="0.4" />
                <text x="50" y="35" fill="#94a3b8" fontSize="9" fontWeight="800" textAnchor="middle">ROOTS</text>
                <text x="130" y="35" fill="#94a3b8" fontSize="9" fontWeight="800" textAnchor="middle">TRUNKS</text>
                <text x="205" y="35" fill="#94a3b8" fontSize="9" fontWeight="800" textAnchor="middle">DIVISIONS</text>
                <text x="280" y="35" fill="#94a3b8" fontSize="9" fontWeight="800" textAnchor="middle">CORDS</text>
                <text x="357" y="35" fill="#94a3b8" fontSize="9" fontWeight="800" textAnchor="middle">BRANCHES</text>

                {/* Roots */}
                <path d="M 40 60 L 115 80" stroke="#38bdf8" strokeWidth="4" />
                <path d="M 40 100 L 115 85" stroke="#38bdf8" strokeWidth="4" />
                <path d="M 40 150 L 115 150" stroke="#38bdf8" strokeWidth="4" />
                <path d="M 40 200 L 115 210" stroke="#38bdf8" strokeWidth="4" />
                <path d="M 40 240 L 115 215" stroke="#38bdf8" strokeWidth="4" />
                <text x="22" y="64" fill="#bae6fd" fontSize="11" fontWeight="800">C5</text>
                <text x="22" y="104" fill="#bae6fd" fontSize="11" fontWeight="800">C6</text>
                <text x="22" y="154" fill="#bae6fd" fontSize="11" fontWeight="800">C7</text>
                <text x="22" y="204" fill="#bae6fd" fontSize="11" fontWeight="800">C8</text>
                <text x="22" y="244" fill="#bae6fd" fontSize="11" fontWeight="800">T1</text>

                {/* Trunks */}
                <path d="M 115 82 L 175 82" stroke="#34d399" strokeWidth="6" />
                <path d="M 115 150 L 175 150" stroke="#34d399" strokeWidth="6" />
                <path d="M 115 212 L 175 212" stroke="#34d399" strokeWidth="6" />
                <text x="125" y="72" fill="#6ee7b7" fontSize="9" fontWeight="700">Superior</text>
                <text x="125" y="142" fill="#6ee7b7" fontSize="9" fontWeight="700">Middle</text>
                <text x="125" y="204" fill="#6ee7b7" fontSize="9" fontWeight="700">Inferior</text>

                {/* Divisions crossover */}
                <path d="M 175 82 L 245 75" stroke="#fbbf24" strokeWidth="3" />
                <path d="M 175 82 L 245 150" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="3,2" />
                <path d="M 175 150 L 245 75" stroke="#fbbf24" strokeWidth="3" />
                <path d="M 175 150 L 245 150" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="3,2" />
                <path d="M 175 212 L 245 150" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="3,2" />
                <path d="M 175 212 L 245 220" stroke="#fbbf24" strokeWidth="3" />

                {/* Cords */}
                <path d="M 245 75 L 315 70" stroke="#f472b6" strokeWidth="5.5" />
                <path d="M 245 150 L 315 150" stroke="#a78bfa" strokeWidth="5.5" />
                <path d="M 245 220 L 315 225" stroke="#f87171" strokeWidth="5.5" />
                <text x="255" y="65" fill="#fbcfe8" fontSize="9" fontWeight="700">Lateral</text>
                <text x="255" y="140" fill="#ddd6fe" fontSize="9" fontWeight="700">Posterior</text>
                <text x="255" y="212" fill="#fecaca" fontSize="9" fontWeight="700">Medial</text>

                {/* 5 Terminal Branches */}
                <path d="M 315 70 L 385 52" stroke="#f472b6" strokeWidth="3.5" />
                <path d="M 315 70 L 350 110" stroke="#ec4899" strokeWidth="3" />
                <path d="M 315 150 L 385 130" stroke="#a78bfa" strokeWidth="3.5" />
                <path d="M 315 150 L 385 165" stroke="#8b5cf6" strokeWidth="4.5" />
                <path d="M 315 225 L 350 185" stroke="#f87171" strokeWidth="3" />
                <path d="M 350 110 L 385 195" stroke="#fb7185" strokeWidth="4" />
                <path d="M 350 185 L 385 195" stroke="#fb7185" strokeWidth="4" />
                <path d="M 315 225 L 385 245" stroke="#ef4444" strokeWidth="4" />

                <text x="335" y="48" fill="#fbcfe8" fontSize="8.5" fontWeight="700">Musculocutan.</text>
                <text x="345" y="125" fill="#ddd6fe" fontSize="8.5" fontWeight="700">Axillary</text>
                <text x="345" y="160" fill="#c4b5fd" fontSize="9" fontWeight="800">Radial</text>
                <text x="345" y="195" fill="#fecdd3" fontSize="9" fontWeight="800">Median</text>
                <text x="345" y="255" fill="#fca5a5" fontSize="9" fontWeight="800">Ulnar</text>
              </svg>
            )}

            {/* SVG 3: The Nephron & Diuretic Target Sites */}
            {diagram.type === 'nephron' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Corticomedullary border line */}
                <line x1="10" y1="125" x2="390" y2="125" stroke="#334155" strokeDasharray="4,4" strokeWidth="1.5" />
                <rect x="15" y="105" width="80" height="18" fill="#1e293b" rx="4" opacity="0.8" />
                <text x="55" y="118" fill="#38bdf8" fontSize="9.5" fontWeight="800" textAnchor="middle">RENAL CORTEX</text>
                <rect x="15" y="130" width="85" height="18" fill="#1e293b" rx="4" opacity="0.8" />
                <text x="57" y="143" fill="#a855f7" fontSize="9.5" fontWeight="800" textAnchor="middle">RENAL MEDULLA</text>

                {/* Glomerulus & Afferent/Efferent */}
                <circle cx="80" cy="75" r="26" fill="#ef4444" fillOpacity="0.25" stroke="#ef4444" strokeWidth="2.5" />
                <path d="M 68 65 Q 80 85 92 65 Q 80 55 68 75" fill="none" stroke="#ef4444" strokeWidth="3" />
                <path d="M 50 75 L 68 75" stroke="#ef4444" strokeWidth="4" />
                <path d="M 92 75 L 110 65" stroke="#ef4444" strokeWidth="3" />
                {/* Bowman's capsule wrap */}
                <path d="M 60 55 C 45 75, 45 105, 85 110 C 105 110, 115 90, 110 65" fill="none" stroke="#38bdf8" strokeWidth="4.5" />
                {/* PCT Coils */}
                <path d="M 110 65 Q 140 45 160 75 T 180 105 T 200 85" fill="none" stroke="#38bdf8" strokeWidth="4.5" />
                <text x="145" y="52" fill="#7dd3fc" fontSize="9" fontWeight="700">PCT (SGLT2 / CA)</text>
                {/* Loop of Henle Descending */}
                <path d="M 200 85 L 200 245 Q 215 265 230 245 L 230 85" fill="none" stroke="#34d399" strokeWidth="4.5" />
                <text x="140" y="210" fill="#6ee7b7" fontSize="8.5" fontWeight="600">Thin Descending (H2O permeable)</text>
                {/* Thick Ascending Limb (Loop of Henle - NKCC2) */}
                <path d="M 230 220 L 230 85" fill="none" stroke="#10b981" strokeWidth="8" />
                <text x="245" y="175" fill="#34d399" fontSize="9" fontWeight="800">TAL (NKCC2 / Furosemide)</text>
                {/* DCT (NCCT / Thiazide) */}
                <path d="M 230 85 Q 260 55 285 85 T 315 75" fill="none" stroke="#f59e0b" strokeWidth="4.5" />
                <text x="260" y="55" fill="#fbbf24" fontSize="9" fontWeight="800">DCT (NCCT / Thiazides)</text>
                {/* Cortical & Medullary Collecting Duct */}
                <path d="M 325 35 L 325 280" fill="none" stroke="#8b5cf6" strokeWidth="8" strokeLinecap="round" />
                <path d="M 315 75 L 325 80" stroke="#f59e0b" strokeWidth="4" />
                <text x="338" y="70" fill="#c4b5fd" fontSize="9" fontWeight="800">Cortical CD (Aldosterone/ENaC)</text>
                <text x="338" y="230" fill="#a78bfa" fontSize="9" fontWeight="800">Medullary CD (ADH/Aquaporin-2)</text>
              </svg>
            )}

            {/* SVG 4: The Cardiac Cycle & Normal Electrocardiogram */}
            {diagram.type === 'ecg' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <pattern id="ecgGrid2" width="16" height="16" patternUnits="userSpaceOnUse">
                  <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#1e293b" strokeWidth="1" />
                </pattern>
                <rect width="400" height="300" fill="url(#ecgGrid2)" />
                {/* Isoelectric line */}
                <line x1="15" y1="160" x2="385" y2="160" stroke="#334155" strokeWidth="1.5" strokeDasharray="3,3" />
                {/* Complex */}
                <path
                  d="M 20 160 L 60 160 Q 80 125 100 160 L 140 160 L 150 178 L 170 45 L 185 210 L 195 160 L 240 160 Q 275 115 310 160 L 380 160"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Annotations */}
                <rect x="70" y="105" width="22" height="18" fill="#0284c7" rx="4" />
                <text x="81" y="118" fill="#ffffff" fontSize="11" fontWeight="900" textAnchor="middle">P</text>
                <rect x="135" y="185" width="20" height="18" fill="#dc2626" rx="4" />
                <text x="145" y="198" fill="#ffffff" fontSize="10" fontWeight="900" textAnchor="middle">Q</text>
                <rect x="158" y="25" width="24" height="20" fill="#16a34a" rx="4" />
                <text x="170" y="39" fill="#ffffff" fontSize="13" fontWeight="900" textAnchor="middle">R</text>
                <rect x="180" y="215" width="20" height="18" fill="#dc2626" rx="4" />
                <text x="190" y="228" fill="#ffffff" fontSize="10" fontWeight="900" textAnchor="middle">S</text>
                <rect x="278" y="95" width="22" height="18" fill="#d97706" rx="4" />
                <text x="289" y="108" fill="#ffffff" fontSize="11" fontWeight="900" textAnchor="middle">T</text>
                <text x="200" y="275" fill="#94a3b8" fontSize="10" fontWeight="600" textAnchor="middle">
                  PR Interval (120-200ms) · QRS Duration (80-120ms) · QT Interval (360-440ms)
                </text>
              </svg>
            )}

            {/* SVG 5: Glycolysis & Metabolic Checkpoints */}
            {diagram.type === 'glycolysis' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                <rect x="20" y="25" width="115" height="32" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                <text x="77" y="46" fill="#e2e8f0" fontSize="11" fontWeight="700" textAnchor="middle">Glucose (6C)</text>
                <line x1="77" y1="57" x2="77" y2="95" stroke="#f43f5e" strokeWidth="2" />
                <text x="150" y="80" fill="#f43f5e" fontSize="9" fontWeight="700">Hexokinase (-1 ATP)</text>
                <rect x="20" y="95" width="115" height="32" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
                <text x="77" y="116" fill="#cbd5e1" fontSize="10" fontWeight="600" textAnchor="middle">Glucose-6-P</text>
                <line x1="77" y1="127" x2="77" y2="160" stroke="#64748b" strokeWidth="1.5" />
                <rect x="20" y="160" width="115" height="32" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
                <text x="77" y="181" fill="#cbd5e1" fontSize="10" fontWeight="600" textAnchor="middle">Fructose-6-P</text>
                <line x1="135" y1="176" x2="200" y2="176" stroke="#f43f5e" strokeWidth="3" />
                <text x="168" y="168" fill="#f43f5e" fontSize="8.5" fontWeight="800" textAnchor="middle">PFK-1 (Rate-Limiting)</text>
                <rect x="200" y="160" width="135" height="32" rx="6" fill="#3f121d" stroke="#f43f5e" strokeWidth="2.5" />
                <text x="267" y="181" fill="#fecdd3" fontSize="10" fontWeight="800" textAnchor="middle">Fructose-1,6-BP</text>
                <path d="M 267 192 L 267 225 L 180 225 L 180 250" fill="none" stroke="#64748b" strokeWidth="1.5" />
                <rect x="120" y="250" width="120" height="32" rx="6" fill="#064e3b" stroke="#10b981" strokeWidth="2" />
                <text x="180" y="271" fill="#a7f3d0" fontSize="11" fontWeight="800" textAnchor="middle">2x Pyruvate (+2 ATP)</text>
              </svg>
            )}

            {/* SVG 6: Cavernous Sinus Coronal Anatomy */}
            {diagram.type === 'cavernous_sinus' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Sphenoid Bone base */}
                <path d="M 40 260 C 120 280, 280 280, 360 260 L 360 280 L 40 280 Z" fill="#334155" />
                <text x="200" y="275" fill="#94a3b8" fontSize="10" fontWeight="700" textAnchor="middle">Sphenoid Sinus / Bone</text>
                {/* Sella Turcica indentation */}
                <path d="M 140 100 C 140 160, 260 160, 260 100" fill="none" stroke="#475569" strokeWidth="3" />
                {/* Pituitary Gland in Sella */}
                <ellipse cx="200" cy="115" rx="35" ry="25" fill="#f43f5e" fillOpacity="0.4" stroke="#f43f5e" strokeWidth="2.5" />
                <text x="200" y="118" fill="#fecdd3" fontSize="10" fontWeight="800" textAnchor="middle">Pituitary (Hypophysis)</text>
                {/* Cavernous Sinus Venous Cavity (Left & Right) */}
                <path d="M 60 70 C 60 40, 140 40, 140 100 C 140 200, 70 200, 60 140 Z" fill="#1e3a8a" fillOpacity="0.5" stroke="#3b82f6" strokeWidth="2" />
                <text x="95" y="60" fill="#93c5fd" fontSize="9" fontWeight="700">Cavernous Sinus</text>
                {/* Internal Carotid Artery (ICA) in center of sinus */}
                <circle cx="100" cy="135" r="22" fill="#ef4444" fillOpacity="0.8" stroke="#f87171" strokeWidth="3" />
                <text x="100" y="139" fill="#ffffff" fontSize="9" fontWeight="900" textAnchor="middle">ICA</text>
                {/* CN VI (Abducens) directly inferolateral to ICA in lumen */}
                <circle cx="124" cy="150" r="8" fill="#eab308" stroke="#fef08a" strokeWidth="2" />
                <text x="124" y="153" fill="#000000" fontSize="7" fontWeight="900" textAnchor="middle">VI</text>
                {/* Lateral Wall Cranial Nerves: III, IV, V1, V2 */}
                <circle cx="62" cy="80" r="7.5" fill="#eab308" stroke="#fef08a" strokeWidth="1.5" />
                <text x="62" y="83" fill="#000000" fontSize="7" fontWeight="900" textAnchor="middle">III</text>
                <circle cx="62" cy="110" r="7.5" fill="#eab308" stroke="#fef08a" strokeWidth="1.5" />
                <text x="62" y="113" fill="#000000" fontSize="7" fontWeight="900" textAnchor="middle">IV</text>
                <circle cx="62" cy="140" r="7.5" fill="#eab308" stroke="#fef08a" strokeWidth="1.5" />
                <text x="62" y="143" fill="#000000" fontSize="6.5" fontWeight="900" textAnchor="middle">V1</text>
                <circle cx="62" cy="170" r="7.5" fill="#eab308" stroke="#fef08a" strokeWidth="1.5" />
                <text x="62" y="173" fill="#000000" fontSize="6.5" fontWeight="900" textAnchor="middle">V2</text>
                <text x="35" y="125" fill="#cbd5e1" fontSize="8" fontWeight="700" transform="rotate(-90 35,125)">LATERAL WALL</text>
                {/* Right side mirror indication */}
                <path d="M 260 100 C 260 40, 340 40, 340 70 C 330 140, 330 200, 260 200 Z" fill="#1e3a8a" fillOpacity="0.25" stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="3,3" />
                <text x="300" y="130" fill="#64748b" fontSize="9" fontWeight="600" textAnchor="middle">Contralateral Sinus</text>
              </svg>
            )}

            {/* SVG 7: Autonomic Receptors & G-Protein Cascades */}
            {diagram.type === 'autonomic_receptors' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* 3 Pathway Columns: Gq, Gs, Gi */}
                {/* Column 1: Gq */}
                <rect x="15" y="20" width="115" height="260" rx="8" fill="#1e293b" stroke="#ef4444" strokeWidth="1.5" opacity="0.9" />
                <text x="72" y="40" fill="#fca5a5" fontSize="12" fontWeight="900" textAnchor="middle">Gq PROTEIN</text>
                <text x="72" y="55" fill="#f87171" fontSize="9" fontWeight="700" textAnchor="middle">α1 · M1 · M3</text>
                <line x1="72" y1="65" x2="72" y2="90" stroke="#ef4444" strokeWidth="2" />
                <rect x="25" y="90" width="95" height="28" rx="5" fill="#991b1b" />
                <text x="72" y="108" fill="#ffffff" fontSize="9" fontWeight="800" textAnchor="middle">Phospholipase C (PLC)</text>
                <line x1="72" y1="120" x2="72" y2="145" stroke="#ef4444" strokeWidth="2" />
                <text x="72" y="160" fill="#fca5a5" fontSize="10" fontWeight="800" textAnchor="middle">↑ IP3 + DAG</text>
                <line x1="72" y1="170" x2="72" y2="195" stroke="#ef4444" strokeWidth="2" />
                <rect x="25" y="195" width="95" height="35" rx="5" fill="#450a0a" stroke="#ef4444" strokeWidth="1" />
                <text x="72" y="210" fill="#ffffff" fontSize="9" fontWeight="800" textAnchor="middle">↑ Ca2+ Surge</text>
                <text x="72" y="223" fill="#fecaca" fontSize="7.5" fontWeight="600" textAnchor="middle">Smooth Muscle Contraction</text>

                {/* Column 2: Gs */}
                <rect x="142" y="20" width="115" height="260" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="1.5" opacity="0.9" />
                <text x="200" y="40" fill="#6ee7b7" fontSize="12" fontWeight="900" textAnchor="middle">Gs PROTEIN</text>
                <text x="200" y="55" fill="#34d399" fontSize="9" fontWeight="700" textAnchor="middle">β1 · β2 · D1 · H2</text>
                <line x1="200" y1="65" x2="200" y2="90" stroke="#10b981" strokeWidth="2" />
                <rect x="152" y="90" width="95" height="28" rx="5" fill="#065f46" />
                <text x="200" y="108" fill="#ffffff" fontSize="9" fontWeight="800" textAnchor="middle">Adenylyl Cyclase (AC)</text>
                <line x1="200" y1="120" x2="200" y2="145" stroke="#10b981" strokeWidth="2" />
                <text x="200" y="160" fill="#6ee7b7" fontSize="10" fontWeight="800" textAnchor="middle">↑ cAMP → PKA</text>
                <line x1="200" y1="170" x2="200" y2="195" stroke="#10b981" strokeWidth="2" />
                <rect x="152" y="195" width="95" height="35" rx="5" fill="#064e3b" stroke="#10b981" strokeWidth="1" />
                <text x="200" y="210" fill="#ffffff" fontSize="9" fontWeight="800" textAnchor="middle">Heart: ↑ HR & Inotropy</text>
                <text x="200" y="223" fill="#a7f3d0" fontSize="7.5" fontWeight="600" textAnchor="middle">Lungs: Bronchodilation</text>

                {/* Column 3: Gi */}
                <rect x="270" y="20" width="115" height="260" rx="8" fill="#1e293b" stroke="#3b82f6" strokeWidth="1.5" opacity="0.9" />
                <text x="327" y="40" fill="#93c5fd" fontSize="12" fontWeight="900" textAnchor="middle">Gi PROTEIN</text>
                <text x="327" y="55" fill="#60a5fa" fontSize="9" fontWeight="700" textAnchor="middle">α2 · M2 · D2</text>
                <line x1="327" y1="65" x2="327" y2="90" stroke="#3b82f6" strokeWidth="2" />
                <rect x="280" y="90" width="95" height="28" rx="5" fill="#1e40af" />
                <text x="327" y="108" fill="#ffffff" fontSize="9" fontWeight="800" textAnchor="middle">Inhibits AC</text>
                <line x1="327" y1="120" x2="327" y2="145" stroke="#3b82f6" strokeWidth="2" />
                <text x="327" y="160" fill="#93c5fd" fontSize="10" fontWeight="800" textAnchor="middle">↓ cAMP → ↓ PKA</text>
                <line x1="327" y1="170" x2="327" y2="195" stroke="#3b82f6" strokeWidth="2" />
                <rect x="280" y="195" width="95" height="35" rx="5" fill="#172554" stroke="#3b82f6" strokeWidth="1" />
                <text x="327" y="210" fill="#ffffff" fontSize="9" fontWeight="800" textAnchor="middle">↓ Sympathetic Outflow</text>
                <text x="327" y="223" fill="#bfdbfe" fontSize="7.5" fontWeight="600" textAnchor="middle">Heart: Bradycardia (M2)</text>
              </svg>
            )}

            {/* SVG 8: Morphological Patterns of Tissue Necrosis */}
            {diagram.type === 'cellular_necrosis' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* 4 Histology Micrograph Panels */}
                {/* Panel 1: Coagulative */}
                <rect x="15" y="20" width="175" height="115" rx="6" fill="#881337" fillOpacity="0.5" stroke="#f43f5e" strokeWidth="1.5" />
                <text x="102" y="38" fill="#fecdd3" fontSize="10" fontWeight="900" textAnchor="middle">COAGULATIVE NECROSIS</text>
                <text x="102" y="52" fill="#fda4af" fontSize="8" fontWeight="600" textAnchor="middle">Solid organ infarcts (Heart, Kidney)</text>
                {/* Ghost cells sketch */}
                <rect x="30" y="62" width="22" height="15" fill="none" stroke="#f43f5e" strokeWidth="1.5" rx="2" />
                <rect x="58" y="62" width="24" height="15" fill="none" stroke="#f43f5e" strokeWidth="1.5" rx="2" />
                <rect x="88" y="62" width="22" height="15" fill="none" stroke="#f43f5e" strokeWidth="1.5" rx="2" />
                <rect x="116" y="62" width="25" height="15" fill="none" stroke="#f43f5e" strokeWidth="1.5" rx="2" />
                <text x="102" y="100" fill="#ffffff" fontSize="8.5" fontWeight="800" textAnchor="middle">"Ghost Cells" (Lost Nuclei)</text>
                <text x="102" y="115" fill="#fca5a5" fontSize="7.5" textAnchor="middle">Preserved Cell Boundaries</text>

                {/* Panel 2: Liquefactive */}
                <rect x="210" y="20" width="175" height="115" rx="6" fill="#1e3a8a" fillOpacity="0.5" stroke="#3b82f6" strokeWidth="1.5" />
                <text x="297" y="38" fill="#bfdbfe" fontSize="10" fontWeight="900" textAnchor="middle">LIQUEFACTIVE NECROSIS</text>
                <text x="297" y="52" fill="#93c5fd" fontSize="8" fontWeight="600" textAnchor="middle">Brain Stroke & Bacterial Abscess</text>
                {/* Pus / fluid cystic cavity */}
                <ellipse cx="297" cy="80" rx="45" ry="20" fill="#172554" stroke="#60a5fa" strokeWidth="2" strokeDasharray="3,2" />
                <text x="297" y="82" fill="#93c5fd" fontSize="8.5" fontWeight="800" textAnchor="middle">Liquid Pus / Cystic Cavity</text>
                <text x="297" y="115" fill="#dbeafe" fontSize="7.5" textAnchor="middle">Neutrophil Enzymatic Digestion</text>

                {/* Panel 3: Caseous */}
                <rect x="15" y="150" width="175" height="125" rx="6" fill="#78350f" fillOpacity="0.5" stroke="#d97706" strokeWidth="1.5" />
                <text x="102" y="168" fill="#fde68a" fontSize="10" fontWeight="900" textAnchor="middle">CASEOUS NECROSIS</text>
                <text x="102" y="182" fill="#fcd34d" fontSize="8" fontWeight="600" textAnchor="middle">Tuberculosis & Systemic Fungi</text>
                <circle cx="102" cy="215" r="22" fill="#451a03" stroke="#f59e0b" strokeWidth="2" />
                <text x="102" y="215" fill="#fef3c7" fontSize="8" fontWeight="800" textAnchor="middle">"Cheesy" Debris</text>
                <text x="102" y="255" fill="#fde68a" fontSize="7.5" textAnchor="middle">Langhans Giant Cells & Granuloma</text>

                {/* Panel 4: Fat & Fibrinoid */}
                <rect x="210" y="150" width="175" height="125" rx="6" fill="#4c1d95" fillOpacity="0.4" stroke="#a855f7" strokeWidth="1.5" />
                <text x="297" y="168" fill="#e9d5ff" fontSize="10" fontWeight="900" textAnchor="middle">FAT & FIBRINOID NECROSIS</text>
                <text x="297" y="182" fill="#d8b4fe" fontSize="8" fontWeight="600" textAnchor="middle">Pancreatitis / Malignant HTN</text>
                <circle cx="265" cy="215" r="15" fill="#ffffff" fillOpacity="0.2" stroke="#e9d5ff" strokeWidth="2" />
                <text x="265" y="218" fill="#ffffff" fontSize="7.5" fontWeight="800" textAnchor="middle">Saponify</text>
                <rect x="305" y="203" width="55" height="24" rx="4" fill="#831843" stroke="#f472b6" strokeWidth="2" />
                <text x="332" y="217" fill="#fdf2f8" fontSize="7.5" fontWeight="800" textAnchor="middle">Pink Artery</text>
                <text x="297" y="255" fill="#ddd6fe" fontSize="7.5" textAnchor="middle">Calcium Soaps (Fat) · PAN / HTN (Fibrinoid)</text>
              </svg>
            )}

            {/* SVG 9: Femoral Triangle & NAVeL Contents */}
            {diagram.type === 'femoral_triangle' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Inguinal Ligament (Superior Boundary) */}
                <line x1="40" y1="50" x2="360" y2="50" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
                <text x="200" y="42" fill="#fbbf24" fontSize="10" fontWeight="900" textAnchor="middle">INGUINAL LIGAMENT (ASIS → Pubic Tubercle)</text>

                {/* Sartorius Muscle (Lateral Boundary) */}
                <path d="M 60 55 L 180 270" stroke="#ef4444" strokeWidth="16" strokeLinecap="round" opacity="0.4" />
                <text x="85" y="160" fill="#f87171" fontSize="9" fontWeight="800" transform="rotate(55 85,160)">Sartorius (Lateral)</text>

                {/* Adductor Longus (Medial Boundary) */}
                <path d="M 340 55 L 220 270" stroke="#ef4444" strokeWidth="16" strokeLinecap="round" opacity="0.4" />
                <text x="290" y="160" fill="#f87171" fontSize="9" fontWeight="800" transform="rotate(-55 290,160)">Adductor Longus (Medial)</text>

                {/* Triangle Floor */}
                <polygon points="100,65 300,65 200,240" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
                <text x="200" y="90" fill="#64748b" fontSize="8.5" fontWeight="700" textAnchor="middle">Floor: Pectineus & Iliopsoas</text>

                {/* NAVeL Components (Lateral to Medial) */}
                {/* N: Femoral Nerve */}
                <line x1="140" y1="55" x2="160" y2="210" stroke="#eab308" strokeWidth="7" strokeLinecap="round" />
                <text x="135" y="130" fill="#fef08a" fontSize="10" fontWeight="900">Nerve</text>

                {/* Femoral Sheath (Wraps A, V, eL - NOT Nerve!) */}
                <rect x="172" y="60" width="105" height="145" rx="8" fill="#3b82f6" fillOpacity="0.1" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3,3" />
                <text x="225" y="75" fill="#38bdf8" fontSize="8" fontWeight="800" textAnchor="middle">FEMORAL SHEATH</text>

                {/* A: Femoral Artery */}
                <line x1="190" y1="55" x2="195" y2="215" stroke="#ef4444" strokeWidth="9" strokeLinecap="round" />
                <text x="187" y="130" fill="#ffffff" fontSize="9.5" fontWeight="900" textAnchor="middle">Artery</text>

                {/* V: Femoral Vein */}
                <line x1="225" y1="55" x2="215" y2="215" stroke="#3b82f6" strokeWidth="11" strokeLinecap="round" />
                <text x="225" y="130" fill="#ffffff" fontSize="9.5" fontWeight="900" textAnchor="middle">Vein</text>

                {/* e: Empty space / Femoral Canal */}
                <rect x="246" y="85" width="18" height="50" rx="3" fill="#64748b" fillOpacity="0.4" stroke="#94a3b8" strokeWidth="1" />
                <text x="255" y="115" fill="#e2e8f0" fontSize="8" fontWeight="800" textAnchor="middle">Canal</text>

                {/* L: Deep Inguinal Lymphatics (Cloquet) */}
                <circle cx="255" cy="155" r="7" fill="#10b981" stroke="#34d399" strokeWidth="1.5" />
                <text x="255" y="158" fill="#042f2e" fontSize="7" fontWeight="900" textAnchor="middle">L</text>

                <text x="200" y="278" fill="#38bdf8" fontSize="9" fontWeight="800" textAnchor="middle">
                  Apex: Sartorius crosses Adductor Longus → Adductor (Hunter) Canal
                </text>
              </svg>
            )}

            {/* SVG 10: Thoracic Lungs, Pleura & Tracheobronchial Tree */}
            {diagram.type === 'lungs' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Trachea & Cartilaginous Rings */}
                <rect x="188" y="20" width="24" height="65" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                <line x1="190" y1="32" x2="210" y2="32" stroke="#67e8f9" strokeWidth="1.5" />
                <line x1="190" y1="44" x2="210" y2="44" stroke="#67e8f9" strokeWidth="1.5" />
                <line x1="190" y1="56" x2="210" y2="56" stroke="#67e8f9" strokeWidth="1.5" />
                <line x1="190" y1="68" x2="210" y2="68" stroke="#67e8f9" strokeWidth="1.5" />
                <text x="200" y="15" fill="#7dd3fc" fontSize="9" fontWeight="800" textAnchor="middle">Trachea (T4/T5 Carina)</text>

                {/* Carina bifurcation */}
                {/* Right Bronchus: Shorter, wider, more vertical (Aspiration Risk) */}
                <path d="M 195 85 L 140 125" stroke="#38bdf8" strokeWidth="8" strokeLinecap="round" />
                <text x="135" y="98" fill="#f87171" fontSize="8" fontWeight="800">Right: Vertical/Wide (Aspirate!)</text>

                {/* Left Bronchus: Longer, narrower, more horizontal */}
                <path d="M 205 85 L 265 130" stroke="#38bdf8" strokeWidth="5.5" strokeLinecap="round" />
                <text x="250" y="100" fill="#93c5fd" fontSize="8" fontWeight="800">Left: Horizontal/Long</text>

                {/* Right Lung (3 Lobes) */}
                <path d="M 60 110 C 60 70, 160 70, 160 120 C 165 200, 175 250, 70 250 C 45 250, 45 160, 60 110 Z" fill="#0369a1" fillOpacity="0.4" stroke="#38bdf8" strokeWidth="2.5" />
                {/* Horizontal Fissure (4th rib) */}
                <line x1="60" y1="150" x2="160" y2="150" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3,2" />
                {/* Oblique Fissure (6th rib) */}
                <line x1="60" y1="210" x2="165" y2="150" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3,2" />
                <text x="110" y="130" fill="#e0f2fe" fontSize="8.5" fontWeight="800">Superior Lobe</text>
                <text x="110" y="175" fill="#e0f2fe" fontSize="8.5" fontWeight="800">Middle Lobe</text>
                <text x="110" y="230" fill="#e0f2fe" fontSize="8.5" fontWeight="800">Inferior Lobe</text>

                {/* Left Lung (2 Lobes + Cardiac Notch & Lingula) */}
                <path d="M 340 110 C 340 70, 240 70, 240 120 C 235 165, 265 185, 240 215 C 240 250, 325 250, 340 250 C 355 250, 355 160, 340 110 Z" fill="#0369a1" fillOpacity="0.4" stroke="#38bdf8" strokeWidth="2.5" />
                {/* Cardiac notch indicator */}
                <text x="235" y="175" fill="#f43f5e" fontSize="7.5" fontWeight="900" textAnchor="end">Cardiac Notch ♥</text>
                {/* Oblique Fissure */}
                <line x1="245" y1="130" x2="345" y2="210" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3,2" />
                <text x="290" y="135" fill="#e0f2fe" fontSize="8.5" fontWeight="800">Superior Lobe</text>
                <text x="290" y="235" fill="#e0f2fe" fontSize="8.5" fontWeight="800">Inferior Lobe</text>
                <text x="250" y="228" fill="#fde047" fontSize="7.5" fontWeight="800">Lingula</text>

                {/* Diaphragm dome at base */}
                <path d="M 40 270 Q 110 230 200 250 Q 290 230 360 270" fill="none" stroke="#a855f7" strokeWidth="3.5" />
                <text x="200" y="278" fill="#c084fc" fontSize="9" fontWeight="800" textAnchor="middle">Diaphragm (Phrenic Nerve C3, C4, C5)</text>
              </svg>
            )}

            {/* SVG 11: Inguinal Canal & Hesselbach's Triangle */}
            {diagram.type === 'inguinal' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Inguinal Ligament */}
                <line x1="30" y1="230" x2="370" y2="230" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
                <text x="200" y="248" fill="#fbbf24" fontSize="10" fontWeight="900" textAnchor="middle">Inguinal Ligament (Poupart)</text>

                {/* Inferior Epigastric Artery & Vein (Key Landmark) */}
                <path d="M 190 230 L 190 40" stroke="#ef4444" strokeWidth="4" />
                <text x="180" y="75" fill="#fca5a5" fontSize="8.5" fontWeight="800" textAnchor="end">Inferior Epigastric Vessels</text>

                {/* Deep (Internal) Inguinal Ring: LATERAL to Inf Epigastric */}
                <ellipse cx="270" cy="150" rx="22" ry="32" fill="#1e3a8a" fillOpacity="0.6" stroke="#3b82f6" strokeWidth="2.5" />
                <text x="270" y="145" fill="#93c5fd" fontSize="8.5" fontWeight="800" textAnchor="middle">DEEP RING</text>
                <text x="270" y="160" fill="#bfdbfe" fontSize="7" textAnchor="middle">(Transversalis Fascia)</text>

                {/* Superficial (External) Inguinal Ring: MEDIAL */}
                <ellipse cx="100" cy="210" rx="20" ry="25" fill="#047857" fillOpacity="0.5" stroke="#10b981" strokeWidth="2.5" />
                <text x="100" y="205" fill="#6ee7b7" fontSize="8.5" fontWeight="800" textAnchor="middle">SUPERFICIAL</text>
                <text x="100" y="218" fill="#a7f3d0" fontSize="7" textAnchor="middle">RING</text>

                {/* Inguinal Canal Path (Spermatic cord in males / Round lig in females) */}
                <path d="M 270 150 Q 180 180 100 210" fill="none" stroke="#fef08a" strokeWidth="6" strokeDasharray="6,3" />
                <text x="185" y="180" fill="#fef08a" fontSize="9" fontWeight="900" textAnchor="middle">Inguinal Canal Path</text>

                {/* Hesselbach Triangle (Medial to Inf Epigastrics) */}
                <polygon points="120,225 185,225 185,110" fill="#dc2626" fillOpacity="0.25" stroke="#ef4444" strokeWidth="2" />
                <text x="155" y="160" fill="#fecaca" fontSize="8" fontWeight="900" textAnchor="middle">Hesselbach</text>
                <text x="155" y="172" fill="#fecaca" fontSize="7" textAnchor="middle">Triangle</text>

                {/* Hernia Clinical Rules */}
                <rect x="235" y="60" width="145" height="40" rx="6" fill="#1e293b" stroke="#3b82f6" strokeWidth="1.5" />
                <text x="307" y="76" fill="#93c5fd" fontSize="8.5" fontWeight="900" textAnchor="middle">INDIRECT HERNIA (Lateral)</text>
                <text x="307" y="90" fill="#cbd5e1" fontSize="7.5" textAnchor="middle">Enters deep ring into scrotum (Processus)</text>

                <rect x="20" y="60" width="145" height="40" rx="6" fill="#1e293b" stroke="#ef4444" strokeWidth="1.5" />
                <text x="92" y="76" fill="#fca5a5" fontSize="8.5" fontWeight="900" textAnchor="middle">DIRECT HERNIA (Medial)</text>
                <text x="92" y="90" fill="#cbd5e1" fontSize="7.5" textAnchor="middle">Through Hesselbach floor (Weak fascia)</text>
              </svg>
            )}

            {/* SVG 12: Circle of Willis & Cerebral Arterial Ring */}
            {diagram.type === 'circle_of_willis' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Anterior Communicating Artery (ACom) */}
                <line x1="170" y1="50" x2="230" y2="50" stroke="#ef4444" strokeWidth="3" />
                <text x="200" y="42" fill="#fca5a5" fontSize="8" fontWeight="800" textAnchor="middle">ACom (Berry Aneurysm!)</text>

                {/* Anterior Cerebral Arteries (ACA - A1) */}
                <line x1="170" y1="50" x2="150" y2="105" stroke="#ef4444" strokeWidth="4.5" />
                <line x1="230" y1="50" x2="250" y2="105" stroke="#ef4444" strokeWidth="4.5" />
                {/* ACA A2 going up */}
                <line x1="170" y1="50" x2="160" y2="20" stroke="#ef4444" strokeWidth="4.5" />
                <line x1="230" y1="50" x2="240" y2="20" stroke="#ef4444" strokeWidth="4.5" />
                <text x="145" y="35" fill="#f87171" fontSize="8" fontWeight="700">ACA (Leg & Foot)</text>

                {/* Internal Carotid Arteries (ICA) */}
                <circle cx="150" cy="110" r="10" fill="#dc2626" stroke="#f87171" strokeWidth="2" />
                <circle cx="250" cy="110" r="10" fill="#dc2626" stroke="#f87171" strokeWidth="2" />
                <text x="125" y="113" fill="#ffffff" fontSize="8.5" fontWeight="900" textAnchor="end">Left ICA</text>
                <text x="275" y="113" fill="#ffffff" fontSize="8.5" fontWeight="900">Right ICA</text>

                {/* Middle Cerebral Arteries (MCA - M1) branching laterally */}
                <path d="M 140 110 L 40 110" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
                <path d="M 260 110 L 360 110" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
                <text x="70" y="98" fill="#fca5a5" fontSize="8.5" fontWeight="800">MCA (Face & Arm, Aphasia)</text>

                {/* Posterior Communicating Arteries (PCom) */}
                <line x1="150" y1="118" x2="165" y2="175" stroke="#ef4444" strokeWidth="3" />
                <line x1="250" y1="118" x2="235" y2="175" stroke="#ef4444" strokeWidth="3" />
                <text x="140" y="150" fill="#f87171" fontSize="7.5" fontWeight="800">PCom (CN III Palsy)</text>

                {/* Posterior Cerebral Arteries (PCA - P1) */}
                <line x1="165" y1="175" x2="200" y2="190" stroke="#ef4444" strokeWidth="4.5" />
                <line x1="235" y1="175" x2="200" y2="190" stroke="#ef4444" strokeWidth="4.5" />
                <path d="M 165 175 L 85 195" stroke="#ef4444" strokeWidth="4.5" />
                <path d="M 235 175 L 315 195" stroke="#ef4444" strokeWidth="4.5" />
                <text x="325" y="200" fill="#f87171" fontSize="8" fontWeight="800">PCA (Vision / Occipital)</text>

                {/* Basilar Artery & Pons */}
                <line x1="200" y1="190" x2="200" y2="250" stroke="#b91c1c" strokeWidth="7" strokeLinecap="round" />
                <text x="210" y="225" fill="#fca5a5" fontSize="9" fontWeight="900">Basilar Artery (Pons)</text>

                {/* Vertebral Arteries */}
                <line x1="200" y1="250" x2="170" y2="285" stroke="#991b1b" strokeWidth="5.5" strokeLinecap="round" />
                <line x1="200" y1="250" x2="230" y2="285" stroke="#991b1b" strokeWidth="5.5" strokeLinecap="round" />
                <text x="200" y="295" fill="#cbd5e1" fontSize="8" fontWeight="700" textAnchor="middle">Vertebral Arteries (from Subclavian)</text>
              </svg>
            )}

            {/* SVG 13: Spirometry Pulmonary Volumes & Capacities */}
            {diagram.type === 'spirometry' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Volume Scale on Y-Axis */}
                <line x1="50" y1="30" x2="50" y2="260" stroke="#475569" strokeWidth="2" />
                <text x="42" y="40" fill="#94a3b8" fontSize="8" textAnchor="end">6000ml (TLC)</text>
                <text x="42" y="120" fill="#94a3b8" fontSize="8" textAnchor="end">3500ml</text>
                <text x="42" y="160" fill="#94a3b8" fontSize="8" textAnchor="end">3000ml</text>
                <text x="42" y="210" fill="#94a3b8" fontSize="8" textAnchor="end">1200ml (RV)</text>

                {/* Spirometry Waveform */}
                {/* Normal Quiet Breathing (TV) */}
                <path d="M 60 140 Q 80 120 100 140 T 140 140 T 180 140" fill="none" stroke="#38bdf8" strokeWidth="3" />
                {/* Max Inspiration (IRV) */}
                <path d="M 180 140 Q 210 35 240 140" fill="none" stroke="#10b981" strokeWidth="3.5" />
                {/* Max Expiration (ERV) */}
                <path d="M 240 140 Q 260 210 280 140" fill="none" stroke="#f59e0b" strokeWidth="3.5" />
                {/* Recovery to TV */}
                <path d="M 280 140 Q 300 120 320 140 T 360 140" fill="none" stroke="#38bdf8" strokeWidth="3" />

                {/* Shaded Residual Volume (Cannot be measured by spirometry!) */}
                <rect x="52" y="212" width="330" height="48" fill="#450a0a" fillOpacity="0.4" stroke="#ef4444" strokeWidth="1" strokeDasharray="3,3" />
                <text x="210" y="240" fill="#fca5a5" fontSize="9" fontWeight="900" textAnchor="middle">
                  RESIDUAL VOLUME (RV = ~1200ml) · CANNOT be measured by spirometry!
                </text>

                {/* Callout Brackets */}
                <text x="120" y="115" fill="#38bdf8" fontSize="8.5" fontWeight="800">TV (500ml)</text>
                <text x="210" y="60" fill="#34d399" fontSize="8.5" fontWeight="800">IRV (~3000ml)</text>
                <text x="280" y="195" fill="#fbbf24" fontSize="8.5" fontWeight="800">ERV (~1100ml)</text>
                <text x="200" y="280" fill="#93c5fd" fontSize="9.5" fontWeight="800" textAnchor="middle">
                  Vital Capacity (VC = TV + IRV + ERV = ~4700ml)
                </text>
              </svg>
            )}

            {/* SVG 14: Gluconeogenesis & Cori Cycle */}
            {diagram.type === 'gluconeogenesis' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Glucose at top */}
                <rect x="140" y="20" width="120" height="28" rx="6" fill="#047857" stroke="#10b981" strokeWidth="2" />
                <text x="200" y="38" fill="#a7f3d0" fontSize="10.5" fontWeight="900" textAnchor="middle">GLUCOSE (Free)</text>

                {/* Bypass 1: Glucose-6-Phosphatase */}
                <line x1="200" y1="48" x2="200" y2="85" stroke="#10b981" strokeWidth="2.5" />
                <text x="210" y="70" fill="#34d399" fontSize="8" fontWeight="800">1. Glucose-6-Phosphatase (ER)</text>

                <rect x="140" y="85" width="120" height="26" rx="5" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
                <text x="200" y="102" fill="#e2e8f0" fontSize="9.5" fontWeight="700" textAnchor="middle">Glucose-6-Phosphate</text>

                {/* Bypass 2: Fructose-1,6-bisphosphatase-1 (Rate-Limiting) */}
                <line x1="200" y1="111" x2="200" y2="150" stroke="#f43f5e" strokeWidth="3" />
                <text x="210" y="135" fill="#fb7185" fontSize="8" fontWeight="900">2. FBPase-1 (Rate-Limiting!)</text>

                <rect x="135" y="150" width="130" height="26" rx="5" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
                <text x="200" y="167" fill="#e2e8f0" fontSize="9.5" fontWeight="700" textAnchor="middle">Fructose-1,6-BP</text>

                {/* Bypass 3: PEPCK */}
                <line x1="200" y1="176" x2="200" y2="215" stroke="#38bdf8" strokeWidth="2.5" />
                <text x="210" y="200" fill="#7dd3fc" fontSize="8" fontWeight="800">3. PEPCK (requires GTP)</text>

                <rect x="140" y="215" width="120" height="26" rx="5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="200" y="232" fill="#e2e8f0" fontSize="9.5" fontWeight="700" textAnchor="middle">Oxaloacetate (OAA)</text>

                {/* Bypass 4: Pyruvate Carboxylase in Mitochondria */}
                <line x1="200" y1="241" x2="200" y2="270" stroke="#f59e0b" strokeWidth="2.5" />
                <text x="210" y="258" fill="#fbbf24" fontSize="8" fontWeight="800">4. Pyruvate Carboxylase (Biotin)</text>

                <rect x="140" y="270" width="120" height="24" rx="5" fill="#451a03" stroke="#f59e0b" strokeWidth="1.5" />
                <text x="200" y="286" fill="#fde68a" fontSize="9.5" fontWeight="900" textAnchor="middle">PYRUVATE (Mito)</text>
              </svg>
            )}

            {/* SVG 15: Celiac Trunk & Mesenteric Vasculature */}
            {diagram.type === 'celiac_trunk' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Abdominal Aorta */}
                <rect x="185" y="10" width="30" height="280" rx="4" fill="#dc2626" stroke="#ef4444" strokeWidth="2" opacity="0.85" />
                <text x="200" y="25" fill="#fecaca" fontSize="9" fontWeight="900" textAnchor="middle">Abdominal Aorta</text>

                {/* Celiac Trunk (T12) */}
                <circle cx="200" cy="75" r="9" fill="#fee2e2" stroke="#ef4444" strokeWidth="2.5" />
                <path d="M 200 75 L 140 60" stroke="#f87171" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M 200 75 L 290 65" stroke="#f87171" strokeWidth="5.5" strokeLinecap="round" />
                <path d="M 200 75 L 185 40" stroke="#f87171" strokeWidth="3.5" strokeLinecap="round" />

                <text x="175" y="38" fill="#fca5a5" fontSize="8.5" fontWeight="800">Left Gastric</text>
                <text x="120" y="55" fill="#fca5a5" fontSize="8.5" fontWeight="800">Common Hepatic</text>
                <text x="300" y="65" fill="#fca5a5" fontSize="8.5" fontWeight="800">Splenic Artery (Tortuous)</text>

                {/* Gastroduodenal & Proper Hepatic */}
                <path d="M 140 60 L 120 100" stroke="#ef4444" strokeWidth="3.5" />
                <path d="M 140 60 L 100 40" stroke="#ef4444" strokeWidth="3.5" />
                <text x="85" y="105" fill="#fecdd3" fontSize="7.5" fontWeight="700">Gastroduodenal</text>
                <text x="80" y="35" fill="#fecdd3" fontSize="7.5" fontWeight="700">Proper Hepatic</text>

                {/* Foregut boundary label */}
                <rect x="20" y="50" width="60" height="18" rx="4" fill="#1e293b" />
                <text x="50" y="62" fill="#38bdf8" fontSize="8" fontWeight="800" textAnchor="middle">FOREGUT (T12)</text>

                {/* Superior Mesenteric Artery (SMA - L1) */}
                <circle cx="200" cy="140" r="9" fill="#fee2e2" stroke="#ef4444" strokeWidth="2.5" />
                <path d="M 200 140 C 215 170, 240 210, 250 240" fill="none" stroke="#f97316" strokeWidth="5" strokeLinecap="round" />
                <path d="M 220 180 L 290 170" stroke="#f97316" strokeWidth="3.5" />
                <path d="M 235 210 L 310 210" stroke="#f97316" strokeWidth="3" />
                <text x="260" y="145" fill="#fdba74" fontSize="9" fontWeight="900">SMA (L1 Midgut)</text>
                <text x="300" y="165" fill="#fed7aa" fontSize="7.5">Middle Colic</text>
                <text x="320" y="205" fill="#fed7aa" fontSize="7.5">Ileocolic / Right Colic</text>
                <rect x="20" y="130" width="60" height="18" rx="4" fill="#1e293b" />
                <text x="50" y="142" fill="#fb923c" fontSize="8" fontWeight="800" textAnchor="middle">MIDGUT (L1)</text>

                {/* Inferior Mesenteric Artery (IMA - L3) */}
                <circle cx="200" cy="225" r="8" fill="#fee2e2" stroke="#ef4444" strokeWidth="2.5" />
                <path d="M 200 225 L 140 260" stroke="#a855f7" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M 160 245 L 115 230" stroke="#a855f7" strokeWidth="3" />
                <text x="140" y="225" fill="#d8b4fe" fontSize="9" fontWeight="900">IMA (L3 Hindgut)</text>
                <text x="100" y="222" fill="#e9d5ff" fontSize="7.5">Left Colic</text>
                <text x="125" y="280" fill="#e9d5ff" fontSize="7.5">Superior Rectal</text>
                <rect x="20" y="220" width="60" height="18" rx="4" fill="#1e293b" />
                <text x="50" y="232" fill="#c084fc" fontSize="8" fontWeight="800" textAnchor="middle">HINDGUT (L3)</text>
              </svg>
            )}

            {/* SVG 16: Cervical Triangles of the Neck */}
            {diagram.type === 'cervical_triangles' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Mandible (Superior boundary) */}
                <path d="M 80 40 L 280 40 L 320 80" fill="none" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
                <text x="180" y="32" fill="#cbd5e1" fontSize="9" fontWeight="800" textAnchor="middle">Inferior Border of Mandible</text>

                {/* Anterior Midline of Neck */}
                <line x1="80" y1="40" x2="80" y2="260" stroke="#64748b" strokeWidth="2.5" strokeDasharray="4,4" />
                <text x="65" y="150" fill="#94a3b8" fontSize="8" fontWeight="700" transform="rotate(-90 65,150)">Anterior Midline of Neck</text>

                {/* Clavicle (Inferior boundary) */}
                <line x1="80" y1="260" x2="360" y2="260" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
                <text x="220" y="278" fill="#cbd5e1" fontSize="9" fontWeight="800" textAnchor="middle">Clavicle</text>

                {/* Trapezius Muscle (Posterior boundary) */}
                <path d="M 330 90 L 360 260" stroke="#64748b" strokeWidth="12" strokeLinecap="round" opacity="0.4" />
                <text x="360" y="170" fill="#94a3b8" fontSize="8" fontWeight="700">Trapezius</text>

                {/* Sternocleidomastoid Muscle (SCM - Key Diagonal Divider) */}
                <polygon points="310,75 330,85 110,265 90,255" fill="#ef4444" fillOpacity="0.4" stroke="#f87171" strokeWidth="2.5" />
                <text x="210" y="170" fill="#fecaca" fontSize="9.5" fontWeight="900" transform="rotate(-40 210,170)">Sternocleidomastoid (CN XI)</text>

                {/* Carotid Triangle (Contains Carotid Sheath: CCA, IJV, Vagus) */}
                <polygon points="110,95 210,165 140,195" fill="#dc2626" fillOpacity="0.3" stroke="#ef4444" strokeWidth="1.5" />
                <text x="150" y="150" fill="#fca5a5" fontSize="8.5" fontWeight="900" textAnchor="middle">Carotid Triangle</text>
                <text x="150" y="162" fill="#fee2e2" fontSize="7" textAnchor="middle">Carotid Sheath (CCA, IJV, CN X)</text>

                {/* Submandibular (Digastric) Triangle */}
                <polygon points="120,48 270,48 190,95" fill="#3b82f6" fillOpacity="0.3" stroke="#60a5fa" strokeWidth="1.5" />
                <text x="195" y="65" fill="#bfdbfe" fontSize="8.5" fontWeight="800" textAnchor="middle">Submandibular Triangle</text>
                <text x="195" y="76" fill="#dbeafe" fontSize="7" textAnchor="middle">Submandibular Gland, CN XII</text>

                {/* Posterior Triangle (Occipital + Supraclavicular) */}
                <polygon points="315,90 230,185 345,255" fill="#047857" fillOpacity="0.3" stroke="#10b981" strokeWidth="1.5" />
                <text x="295" y="175" fill="#a7f3d0" fontSize="8.5" fontWeight="900" textAnchor="middle">Posterior Triangle</text>
                <text x="295" y="188" fill="#d1fae5" fontSize="7" textAnchor="middle">CN XI, Trunks of Brachial Plexus</text>

                {/* Muscular Triangle */}
                <polygon points="85,150 140,195 90,250" fill="#78350f" fillOpacity="0.4" stroke="#f59e0b" strokeWidth="1.5" />
                <text x="105" y="200" fill="#fde68a" fontSize="7.5" fontWeight="800">Muscular</text>
                <text x="105" y="210" fill="#fef3c7" fontSize="6.5">Thyroid / Straps</text>
              </svg>
            )}

            {/* SVG 17: Acid-Base Davenport Diagram & ABG Matrix */}
            {diagram.type === 'acid_base' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Axes */}
                <line x1="50" y1="260" x2="380" y2="260" stroke="#64748b" strokeWidth="2" />
                <line x1="50" y1="260" x2="50" y2="20" stroke="#64748b" strokeWidth="2" />
                <text x="215" y="285" fill="#cbd5e1" fontSize="9" fontWeight="800" textAnchor="middle">Arterial pH (Acidity ← 7.40 → Alkalinity)</text>
                <text x="25" y="140" fill="#cbd5e1" fontSize="9" fontWeight="800" transform="rotate(-90 25,140)">Plasma [HCO3-] (mEq/L)</text>

                {/* Normal Setpoint Crosshair */}
                <line x1="210" y1="30" x2="210" y2="260" stroke="#334155" strokeDasharray="3,3" strokeWidth="1.5" />
                <line x1="50" y1="140" x2="380" y2="140" stroke="#334155" strokeDasharray="3,3" strokeWidth="1.5" />
                <circle cx="210" cy="140" r="14" fill="#10b981" fillOpacity="0.3" stroke="#34d399" strokeWidth="2.5" />
                <text x="210" y="143" fill="#ffffff" fontSize="8" fontWeight="900" textAnchor="middle">Normal (7.40 / 24)</text>

                {/* 4 Diagnostic Quadrants */}
                {/* 1. Metabolic Acidosis (MUDPILES) */}
                <rect x="70" y="160" width="120" height="85" rx="6" fill="#881337" fillOpacity="0.4" stroke="#f43f5e" strokeWidth="1.5" />
                <text x="130" y="180" fill="#fecdd3" fontSize="9" fontWeight="900" textAnchor="middle">METABOLIC ACIDOSIS</text>
                <text x="130" y="195" fill="#fda4af" fontSize="7.5" textAnchor="middle">↓ pH · ↓ HCO3-</text>
                <text x="130" y="210" fill="#fecdd3" fontSize="7" textAnchor="middle">Compensatory Hyperventilation</text>
                <text x="130" y="222" fill="#ffe4e6" fontSize="7" fontWeight="700" textAnchor="middle">(Winter's: PCO2 = 1.5×HCO3 + 8)</text>

                {/* 2. Metabolic Alkalosis */}
                <rect x="235" y="45" width="130" height="80" rx="6" fill="#047857" fillOpacity="0.4" stroke="#10b981" strokeWidth="1.5" />
                <text x="300" y="65" fill="#a7f3d0" fontSize="9" fontWeight="900" textAnchor="middle">METABOLIC ALKALOSIS</text>
                <text x="300" y="80" fill="#6ee7b7" fontSize="7.5" textAnchor="middle">↑ pH · ↑ HCO3-</text>
                <text x="300" y="95" fill="#d1fae5" fontSize="7" textAnchor="middle">Vomiting / Loop Diuretics</text>
                <text x="300" y="108" fill="#a7f3d0" fontSize="7" textAnchor="middle">Hypoventilation compensation</text>

                {/* 3. Respiratory Acidosis */}
                <rect x="70" y="45" width="125" height="80" rx="6" fill="#78350f" fillOpacity="0.4" stroke="#f59e0b" strokeWidth="1.5" />
                <text x="132" y="65" fill="#fde68a" fontSize="9" fontWeight="900" textAnchor="middle">RESPIRATORY ACIDOSIS</text>
                <text x="132" y="80" fill="#fcd34d" fontSize="7.5" textAnchor="middle">↓ pH · ↑ PaCO2</text>
                <text x="132" y="95" fill="#fef3c7" fontSize="7" textAnchor="middle">COPD, Hypoventilation, Opioids</text>
                <text x="132" y="108" fill="#fde68a" fontSize="7" textAnchor="middle">Renal HCO3- retention</text>

                {/* 4. Respiratory Alkalosis */}
                <rect x="235" y="160" width="130" height="85" rx="6" fill="#1e3a8a" fillOpacity="0.4" stroke="#3b82f6" strokeWidth="1.5" />
                <text x="300" y="180" fill="#bfdbfe" fontSize="9" fontWeight="900" textAnchor="middle">RESPIRATORY ALKALOSIS</text>
                <text x="300" y="195" fill="#93c5fd" fontSize="7.5" textAnchor="middle">↑ pH · ↓ PaCO2</text>
                <text x="300" y="210" fill="#dbeafe" fontSize="7" textAnchor="middle">Panic Attack, High Altitude, PE</text>
                <text x="300" y="222" fill="#bfdbfe" fontSize="7" textAnchor="middle">Renal HCO3- excretion</text>
              </svg>
            )}

            {/* SVG 18: Plasmodium Falciparum Malaria Life Cycle */}
            {diagram.type === 'malaria_lifecycle' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Divide: Mosquito (Sexual) vs Human (Asexual) */}
                <line x1="200" y1="15" x2="200" y2="285" stroke="#334155" strokeDasharray="4,4" strokeWidth="1.5" />
                <text x="100" y="25" fill="#f59e0b" fontSize="9" fontWeight="900" textAnchor="middle">HUMAN HOST (Asexual Schizogony)</text>
                <text x="300" y="25" fill="#38bdf8" fontSize="9" fontWeight="900" textAnchor="middle">ANOPHELES MOSQUITO (Sporogony)</text>

                {/* Liver Stage (Exoerythrocytic) */}
                <rect x="20" y="45" width="160" height="55" rx="6" fill="#451a03" stroke="#f59e0b" strokeWidth="1.5" />
                <text x="100" y="62" fill="#fef3c7" fontSize="8.5" fontWeight="800" textAnchor="middle">1. Hepatic Schizogony (Liver)</text>
                <text x="100" y="75" fill="#fde68a" fontSize="7" textAnchor="middle">Sporozoites invade hepatocytes</text>
                <text x="100" y="87" fill="#fed7aa" fontSize="7" textAnchor="middle">(P. vivax/ovale: Dormant Hypnozoites)</text>

                {/* Blood Stage (Erythrocytic Cycle) */}
                {/* Erythrocyte boundary */}
                <circle cx="100" cy="180" r="45" fill="#dc2626" fillOpacity="0.25" stroke="#ef4444" strokeWidth="2" />
                <text x="100" y="150" fill="#fca5a5" fontSize="8" fontWeight="800" textAnchor="middle">Red Blood Cell</text>

                {/* Ring Form Trophozoite (Headphone ring) */}
                <circle cx="85" cy="175" r="9" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
                <circle cx="82" cy="168" r="3" fill="#dc2626" />
                <circle cx="88" cy="168" r="3" fill="#dc2626" />
                <text x="85" y="196" fill="#7dd3fc" fontSize="7" fontWeight="800" textAnchor="middle">Ring Stage</text>

                {/* Schizont Rupture & Merozoites */}
                <circle cx="125" cy="180" r="14" fill="#7f1d1d" stroke="#f87171" strokeWidth="1.5" />
                <circle cx="120" cy="176" r="2.5" fill="#fde047" />
                <circle cx="128" cy="176" r="2.5" fill="#fde047" />
                <circle cx="124" cy="184" r="2.5" fill="#fde047" />
                <text x="125" y="206" fill="#fecaca" fontSize="7" fontWeight="700" textAnchor="middle">Schizont (Merozoites)</text>

                <text x="100" y="245" fill="#f87171" fontSize="8" fontWeight="800" textAnchor="middle">
                  Rupture causes Tertian Fever Paroxysms
                </text>

                {/* Gametocytes in P. falciparum (Crescent shaped) */}
                <path d="M 230 140 C 230 110, 270 110, 275 140 C 265 130, 245 130, 230 140 Z" fill="#a855f7" stroke="#c084fc" strokeWidth="1.5" />
                <text x="255" y="160" fill="#e9d5ff" fontSize="8" fontWeight="800" textAnchor="middle">Crescent Gametocyte</text>
                <text x="255" y="172" fill="#d8b4fe" fontSize="7" textAnchor="middle">(P. falciparum hallmark)</text>

                {/* Mosquito Gut & Salivary Glands */}
                <rect x="220" y="200" width="160" height="55" rx="6" fill="#1e3a8a" stroke="#3b82f6" strokeWidth="1.5" />
                <text x="300" y="218" fill="#bfdbfe" fontSize="8.5" fontWeight="800" textAnchor="middle">Mosquito Midgut & Salivary Gland</text>
                <text x="300" y="232" fill="#93c5fd" fontSize="7" textAnchor="middle">Ookinete → Oocyst → Sporozoites</text>
                <text x="300" y="244" fill="#dbeafe" fontSize="7" textAnchor="middle">Transmitted during blood meal</text>
              </svg>
            )}

            {/* SVG 19: Antimicrobial Targets & Bacterial Mechanics */}
            {diagram.type === 'antimicrobial_targets' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Bacterial Cell Wall (Capsule, Peptidoglycan) */}
                <rect x="30" y="30" width="340" height="235" rx="30" fill="#042f2e" stroke="#14b8a6" strokeWidth="4" />
                <text x="200" y="24" fill="#2dd4bf" fontSize="9.5" fontWeight="900" textAnchor="middle">
                  BACTERIAL CELL PHARMACOLOGICAL TARGETS
                </text>

                {/* Target 1: Cell Wall Synthesis (Beta-Lactams, Vancomycin) */}
                <rect x="45" y="45" width="145" height="45" rx="6" fill="#134e4a" stroke="#2dd4bf" strokeWidth="1.5" />
                <text x="117" y="62" fill="#5eead4" fontSize="8.5" fontWeight="900" textAnchor="middle">1. CELL WALL SYNTHESIS</text>
                <text x="117" y="74" fill="#99f6e4" fontSize="7" textAnchor="middle">Penicillins · Cephalosporins (PBP)</text>
                <text x="117" y="84" fill="#ccfbf1" fontSize="7" textAnchor="middle">Vancomycin (D-Ala-D-Ala block)</text>

                {/* Target 2: 30S Ribosomal Subunit ("Buy AT 30") */}
                <rect x="45" y="105" width="145" height="45" rx="6" fill="#1e3a8a" stroke="#3b82f6" strokeWidth="1.5" />
                <text x="117" y="122" fill="#93c5fd" fontSize="8.5" fontWeight="900" textAnchor="middle">2. 30S RIBOSOME ("Buy AT 30")</text>
                <text x="117" y="134" fill="#bfdbfe" fontSize="7" textAnchor="middle">Aminoglycosides (Misread mRNA)</text>
                <text x="117" y="144" fill="#dbeafe" fontSize="7" textAnchor="middle">Tetracyclines (Block tRNA binding)</text>

                {/* Target 3: 50S Ribosomal Subunit ("CELL at 50") */}
                <rect x="210" y="105" width="145" height="45" rx="6" fill="#581c87" stroke="#a855f7" strokeWidth="1.5" />
                <text x="282" y="122" fill="#d8b4fe" fontSize="8.5" fontWeight="900" textAnchor="middle">3. 50S RIBOSOME ("CELL at 50")</text>
                <text x="282" y="134" fill="#e9d5ff" fontSize="7" textAnchor="middle">Chloramphenicol · Erythromycin</text>
                <text x="282" y="144" fill="#f3e8ff" fontSize="7" textAnchor="middle">Linezolid · Clindamycin</text>

                {/* Target 4: DNA Gyrase / Topoisomerase IV (Fluoroquinolones) */}
                <rect x="45" y="165" width="145" height="45" rx="6" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1.5" />
                <text x="117" y="182" fill="#fca5a5" fontSize="8.5" fontWeight="900" textAnchor="middle">4. DNA GYRASE (TOPO II)</text>
                <text x="117" y="194" fill="#fecdd3" fontSize="7" textAnchor="middle">Fluoroquinolones (Ciprofloxacin)</text>
                <text x="117" y="204" fill="#ffe4e6" fontSize="7" textAnchor="middle">Inhibit DNA replication & unwind</text>

                {/* Target 5: Folate Metabolism (Sulfonamides & Trimethoprim) */}
                <rect x="210" y="165" width="145" height="45" rx="6" fill="#78350f" stroke="#f59e0b" strokeWidth="1.5" />
                <text x="282" y="182" fill="#fde68a" fontSize="8.5" fontWeight="900" textAnchor="middle">5. FOLATE SYNTHESIS (TMP-SMX)</text>
                <text x="282" y="194" fill="#fef08a" fontSize="7" textAnchor="middle">Sulfas: Dihydropteroate synthase</text>
                <text x="282" y="204" fill="#fef9c3" fontSize="7" textAnchor="middle">Trimethoprim: DHFR inhibition</text>

                {/* Antimalarials: Artemisinin & Chloroquine */}
                <rect x="80" y="222" width="240" height="35" rx="6" fill="#1e293b" stroke="#f97316" strokeWidth="1.5" />
                <text x="200" y="236" fill="#fdba74" fontSize="8.5" fontWeight="900" textAnchor="middle">ANTIMALARIALS (Artemisinin & Chloroquine)</text>
                <text x="200" y="248" fill="#fed7aa" fontSize="7.5" textAnchor="middle">Endoperoxide free-radicals (ACT) · Heme polymerase block</text>
              </svg>
            )}

            {/* SVG 20: Lipoprotein Metabolism (Chylomicron, VLDL, LDL, HDL) */}
            {diagram.type === 'lipoproteins' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Intestine (Exogenous) */}
                <rect x="15" y="30" width="105" height="50" rx="6" fill="#451a03" stroke="#f59e0b" strokeWidth="1.5" />
                <text x="67" y="48" fill="#fde68a" fontSize="8.5" fontWeight="800" textAnchor="middle">Small Intestine</text>
                <text x="67" y="60" fill="#fef3c7" fontSize="7" textAnchor="middle">Dietary Fats → Chylomicron</text>
                <text x="67" y="70" fill="#fed7aa" fontSize="6.5" textAnchor="middle">(Apo B-48 hallmark)</text>

                {/* Liver (Endogenous) */}
                <rect x="15" y="150" width="105" height="50" rx="6" fill="#881337" stroke="#f43f5e" strokeWidth="1.5" />
                <text x="67" y="168" fill="#fecdd3" fontSize="8.5" fontWeight="800" textAnchor="middle">Liver (Hepatocyte)</text>
                <text x="67" y="180" fill="#fda4af" fontSize="7" textAnchor="middle">Secretes VLDL (Apo B-100)</text>
                <text x="67" y="190" fill="#ffe4e6" fontSize="6.5" textAnchor="middle">LDL-Receptor mediated uptake</text>

                {/* Peripheral Capillary Bed (LPL) */}
                <rect x="155" y="80" width="90" height="135" rx="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="200" y="100" fill="#7dd3fc" fontSize="9" fontWeight="900" textAnchor="middle">CAPILLARY BED</text>
                <circle cx="200" cy="130" r="14" fill="#0369a1" stroke="#38bdf8" strokeWidth="2" />
                <text x="200" y="133" fill="#ffffff" fontSize="7.5" fontWeight="900" textAnchor="middle">LPL</text>
                <text x="200" y="160" fill="#e0f2fe" fontSize="7" textAnchor="middle">Lipoprotein Lipase</text>
                <text x="200" y="172" fill="#bae6fd" fontSize="6.5" textAnchor="middle">Activated by Apo C-II</text>
                <text x="200" y="195" fill="#a7f3d0" fontSize="7" fontWeight="700" textAnchor="middle">FFA to Muscle & Fat</text>

                {/* LDL & Atherosclerosis */}
                <rect x="275" y="30" width="110" height="55" rx="6" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1.5" />
                <text x="330" y="48" fill="#fca5a5" fontSize="8.5" fontWeight="900" textAnchor="middle">LDL ("Bad" Cholesterol)</text>
                <text x="330" y="60" fill="#fecdd3" fontSize="7" textAnchor="middle">Delivers cholesterol to cells</text>
                <text x="330" y="72" fill="#ffe4e6" fontSize="6.5" textAnchor="middle">Oxidized LDL → Atheroma</text>

                {/* HDL & Reverse Cholesterol Transport */}
                <rect x="275" y="150" width="110" height="55" rx="6" fill="#065f46" stroke="#10b981" strokeWidth="1.5" />
                <text x="330" y="168" fill="#a7f3d0" fontSize="8.5" fontWeight="900" textAnchor="middle">HDL ("Good" Cholesterol)</text>
                <text x="330" y="180" fill="#6ee7b7" fontSize="7" textAnchor="middle">Apo A-I & LCAT esterification</text>
                <text x="330" y="192" fill="#d1fae5" fontSize="6.5" textAnchor="middle">Reverse transport to liver</text>

                <text x="200" y="260" fill="#cbd5e1" fontSize="8" fontWeight="700" textAnchor="middle">
                  Apo E mediates hepatic re-uptake of Chylomicron remnants, VLDL & IDL
                </text>
              </svg>
            )}

            {/* SVG 21: Compact Bone Haversian System (Osteon) */}
            {diagram.type === 'bone_haversian' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Concentric Lamellae Rings */}
                <circle cx="200" cy="150" r="120" fill="none" stroke="#334155" strokeWidth="18" opacity="0.6" />
                <circle cx="200" cy="150" r="95" fill="none" stroke="#475569" strokeWidth="16" opacity="0.7" />
                <circle cx="200" cy="150" r="70" fill="none" stroke="#64748b" strokeWidth="14" opacity="0.8" />
                <circle cx="200" cy="150" r="45" fill="none" stroke="#94a3b8" strokeWidth="12" opacity="0.9" />

                {/* Central Haversian Canal */}
                <circle cx="200" cy="150" r="28" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2.5" />
                {/* Central vessels: Artery, Vein, Nerve */}
                <circle cx="192" cy="145" r="7" fill="#ef4444" stroke="#f87171" strokeWidth="1" />
                <circle cx="208" cy="145" r="8" fill="#3b82f6" stroke="#60a5fa" strokeWidth="1" />
                <circle cx="200" cy="160" r="5" fill="#eab308" stroke="#fef08a" strokeWidth="1" />
                <text x="200" y="120" fill="#e2e8f0" fontSize="8" fontWeight="800" textAnchor="middle">Haversian Canal (VAN)</text>

                {/* Lacunae with Osteocytes embedded in rings */}
                <ellipse cx="245" cy="150" rx="6" ry="3.5" fill="#10b981" stroke="#34d399" strokeWidth="1.5" />
                <ellipse cx="155" cy="150" rx="6" ry="3.5" fill="#10b981" stroke="#34d399" strokeWidth="1.5" />
                <ellipse cx="200" cy="95" rx="3.5" ry="6" fill="#10b981" stroke="#34d399" strokeWidth="1.5" />
                <ellipse cx="200" cy="205" rx="3.5" ry="6" fill="#10b981" stroke="#34d399" strokeWidth="1.5" />
                <ellipse cx="265" cy="100" rx="5" ry="5" fill="#10b981" stroke="#34d399" strokeWidth="1.5" />
                <ellipse cx="135" cy="200" rx="5" ry="5" fill="#10b981" stroke="#34d399" strokeWidth="1.5" />

                <text x="260" y="145" fill="#a7f3d0" fontSize="8" fontWeight="800">Lacuna (Osteocyte)</text>

                {/* Canaliculi (Spider web interconnects) */}
                <line x1="245" y1="150" x2="275" y2="150" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />
                <text x="300" y="152" fill="#6ee7b7" fontSize="7.5">Canaliculi (Gap Junctions)</text>

                <text x="200" y="285" fill="#94a3b8" fontSize="8.5" fontWeight="700" textAnchor="middle">
                  Concentric Lamellae of Mineralized Type I Collagen & Hydroxyapatite
                </text>
              </svg>
            )}

            {/* SVG 22: Action Potential & Conductance Map */}
            {diagram.type === 'action_potential' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Voltage Scale Y-Axis */}
                <line x1="50" y1="20" x2="50" y2="260" stroke="#64748b" strokeWidth="2" />
                <line x1="50" y1="260" x2="380" y2="260" stroke="#64748b" strokeWidth="2" />
                <text x="40" y="55" fill="#cbd5e1" fontSize="8" textAnchor="end">+30 mV</text>
                <text x="40" y="125" fill="#cbd5e1" fontSize="8" textAnchor="end">0 mV</text>
                <text x="40" y="170" fill="#f59e0b" fontSize="8" fontWeight="800" textAnchor="end">-55 mV</text>
                <text x="40" y="200" fill="#38bdf8" fontSize="8" fontWeight="800" textAnchor="end">-70 mV</text>
                <text x="40" y="240" fill="#a855f7" fontSize="8" textAnchor="end">-90 mV</text>

                {/* 0 mV and Resting lines */}
                <line x1="50" y1="125" x2="380" y2="125" stroke="#334155" strokeDasharray="2,2" strokeWidth="1" />
                <line x1="50" y1="170" x2="380" y2="170" stroke="#f59e0b" strokeDasharray="3,3" strokeWidth="1.5" />
                <text x="360" y="165" fill="#fbbf24" fontSize="7.5" fontWeight="800" textAnchor="end">Threshold (-55 mV)</text>
                <line x1="50" y1="200" x2="380" y2="200" stroke="#38bdf8" strokeDasharray="3,3" strokeWidth="1.5" />
                <text x="360" y="195" fill="#7dd3fc" fontSize="7.5" fontWeight="800" textAnchor="end">Resting Vm (-70 mV)</text>

                {/* Action Potential Trace */}
                <path
                  d="M 50 200 L 100 200 L 125 170 Q 155 40 180 50 Q 210 65 240 220 Q 265 240 290 200 L 370 200"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* Key annotations */}
                <rect x="110" y="70" width="85" height="28" rx="4" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1" />
                <text x="152" y="84" fill="#fecdd3" fontSize="7.5" fontWeight="900" textAnchor="middle">Phase 0: Depol</text>
                <text x="152" y="94" fill="#fee2e2" fontSize="6.5" textAnchor="middle">↑ Na+ influx (Nav1.x)</text>

                <rect x="220" y="70" width="85" height="28" rx="4" fill="#1e3a8a" stroke="#3b82f6" strokeWidth="1" />
                <text x="262" y="84" fill="#bfdbfe" fontSize="7.5" fontWeight="900" textAnchor="middle">Phase 1-2: Repol</text>
                <text x="262" y="94" fill="#dbeafe" fontSize="6.5" textAnchor="middle">↑ K+ efflux (Kv)</text>

                <rect x="235" y="245" width="115" height="24" rx="4" fill="#581c87" stroke="#a855f7" strokeWidth="1" />
                <text x="292" y="260" fill="#e9d5ff" fontSize="7.5" fontWeight="800" textAnchor="middle">Hyperpolarization (to EK)</text>
              </svg>
            )}

            {/* SVG 23: Virchow Triad & Thrombosis */}
            {diagram.type === 'virchow_triad' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                {/* Large Triangle */}
                <polygon points="200,40 70,240 330,240" fill="#1e293b" stroke="#dc2626" strokeWidth="3" opacity="0.8" />

                {/* Vertex 1: Endothelial Injury */}
                <circle cx="200" cy="40" r="28" fill="#991b1b" stroke="#f87171" strokeWidth="2.5" />
                <text x="200" y="38" fill="#ffffff" fontSize="8" fontWeight="900" textAnchor="middle">ENDOTHELIAL</text>
                <text x="200" y="48" fill="#fee2e2" fontSize="7.5" fontWeight="900" textAnchor="middle">INJURY</text>
                <text x="200" y="80" fill="#fca5a5" fontSize="7.5" textAnchor="middle">Atheroma, HTN, Vasculitis (vWF exposure)</text>

                {/* Vertex 2: Stasis / Abnormal Flow */}
                <circle cx="70" cy="240" r="28" fill="#1e40af" stroke="#60a5fa" strokeWidth="2.5" />
                <text x="70" y="238" fill="#ffffff" fontSize="8" fontWeight="900" textAnchor="middle">STASIS /</text>
                <text x="70" y="248" fill="#dbeafe" fontSize="7.5" fontWeight="900" textAnchor="middle">TURBULENCE</text>
                <text x="70" y="280" fill="#bfdbfe" fontSize="7.5" textAnchor="middle">Bedrest, AFib, Aneurysm</text>

                {/* Vertex 3: Hypercoagulability */}
                <circle cx="330" cy="240" r="28" fill="#78350f" stroke="#fbbf24" strokeWidth="2.5" />
                <text x="330" y="238" fill="#ffffff" fontSize="8" fontWeight="900" textAnchor="middle">HYPER-</text>
                <text x="330" y="248" fill="#fef3c7" fontSize="7.5" fontWeight="900" textAnchor="middle">COAGULABLE</text>
                <text x="330" y="280" fill="#fde68a" fontSize="7.5" textAnchor="middle">Factor V Leiden, OCP, Cancer</text>

                {/* Central Result: Thrombosis & Lines of Zahn */}
                <rect x="140" y="140" width="120" height="45" rx="6" fill="#450a0a" stroke="#ef4444" strokeWidth="2" />
                <text x="200" y="158" fill="#fecaca" fontSize="9" fontWeight="900" textAnchor="middle">THROMBOSIS</text>
                <text x="200" y="172" fill="#ffe4e6" fontSize="7.5" textAnchor="middle">Lines of Zahn (Fibrin/RBC)</text>
              </svg>
            )}

            {/* SVG 25: Citric Acid / Krebs (TCA) Cycle */}
            {diagram.type === 'krebs_cycle' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <defs>
                  <radialGradient id="krebsMitoGrad" cx="50%" cy="50%" r="55%">
                    <stop offset="0%" stopColor="#0f172a" />
                    <stop offset="100%" stopColor="#020617" />
                  </radialGradient>
                </defs>
                <rect width="400" height="300" fill="url(#krebsMitoGrad)" />
                
                {/* Mitochondrial Matrix Background Header */}
                <rect x="10" y="8" width="380" height="20" rx="4" fill="#042f2e" stroke="#14b8a6" strokeWidth="1" opacity="0.6" />
                <text x="200" y="21" fill="#5eead4" fontSize="8" fontWeight="800" textAnchor="middle" letterSpacing="0.05em">
                  MITOCHONDRIAL MATRIX · THE CITRIC ACID (KREBS) CYCLE
                </text>

                {/* Central Circle Track */}
                <circle cx="200" cy="155" r="95" fill="none" stroke="#334155" strokeWidth="3" strokeDasharray="6,4" />
                <path d="M 295 155 A 95 95 0 0 1 200 250" fill="none" stroke="#10b981" strokeWidth="3.5" />
                <path d="M 200 250 A 95 95 0 0 1 105 155" fill="none" stroke="#0ea5e9" strokeWidth="3.5" />
                <path d="M 105 155 A 95 95 0 0 1 200 60" fill="none" stroke="#f59e0b" strokeWidth="3.5" />
                <path d="M 200 60 A 95 95 0 0 1 295 155" fill="none" stroke="#ec4899" strokeWidth="3.5" />

                {/* Acetyl-CoA Input Arrow */}
                <rect x="160" y="32" width="80" height="20" rx="5" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
                <text x="200" y="45" fill="#a7f3d0" fontSize="8" fontWeight="800" textAnchor="middle">Acetyl-CoA (2C)</text>
                <path d="M 200 52 L 200 65" stroke="#34d399" strokeWidth="2" />

                {/* Center Hub: Energy Yield Badge */}
                <circle cx="200" cy="155" r="42" fill="#090d16" stroke="#38bdf8" strokeWidth="2" />
                <text x="200" y="142" fill="#38bdf8" fontSize="8" fontWeight="900" textAnchor="middle">NET YIELD</text>
                <text x="200" y="154" fill="#f8fafc" fontSize="7.5" fontWeight="700" textAnchor="middle">3 NADH + 1 FADH₂</text>
                <text x="200" y="165" fill="#f8fafc" fontSize="7.5" fontWeight="700" textAnchor="middle">+ 1 GTP + 2 CO₂</text>
                <text x="200" y="177" fill="#34d399" fontSize="8" fontWeight="900" textAnchor="middle">~10 ATP / Turn</text>

                {/* Step 1: Citrate (Top Right) */}
                <rect x="245" y="72" width="70" height="22" rx="4" fill="#1e293b" stroke="#ec4899" strokeWidth="1.5" />
                <text x="280" y="86" fill="#fbcfe8" fontSize="8" fontWeight="800" textAnchor="middle">Citrate (6C)</text>
                <text x="245" y="65" fill="#f472b6" fontSize="6.5" fontWeight="700">① Citrate Synthase</text>

                {/* Step 2: Isocitrate (Right) */}
                <rect x="285" y="125" width="72" height="22" rx="4" fill="#1e293b" stroke="#ec4899" strokeWidth="1.5" />
                <text x="321" y="139" fill="#fbcfe8" fontSize="8" fontWeight="800" textAnchor="middle">Isocitrate (6C)</text>
                {/* Poison Tag */}
                <rect x="295" y="150" width="70" height="13" rx="3" fill="#450a0a" stroke="#ef4444" strokeWidth="1" />
                <text x="330" y="159" fill="#fecaca" fontSize="6" fontWeight="800" textAnchor="middle">⚠️ Fluoroacetate blocks</text>

                {/* Step 3: alpha-Ketoglutarate (Bottom Right) */}
                <rect x="250" y="195" width="90" height="24" rx="4" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
                <text x="295" y="209" fill="#a7f3d0" fontSize="8" fontWeight="800" textAnchor="middle">α-Ketoglutarate (5C)</text>
                <text x="295" y="228" fill="#34d399" fontSize="6.5" fontWeight="800" textAnchor="middle">⚡ RATE-LIMITING (IDH)</text>

                {/* Step 4: Succinyl-CoA (Bottom) */}
                <rect x="155" y="240" width="90" height="22" rx="4" fill="#1e293b" stroke="#10b981" strokeWidth="1.5" />
                <text x="200" y="254" fill="#a7f3d0" fontSize="8" fontWeight="800" textAnchor="middle">Succinyl-CoA (4C)</text>
                {/* Arsenite Tag */}
                <text x="200" y="272" fill="#f87171" fontSize="6" fontWeight="700" textAnchor="middle">⚠️ Arsenite inhibits α-KGDH</text>

                {/* Step 5: Succinate (Bottom Left) */}
                <rect x="65" y="215" width="75" height="22" rx="4" fill="#1e293b" stroke="#0ea5e9" strokeWidth="1.5" />
                <text x="102" y="229" fill="#bae6fd" fontSize="8" fontWeight="800" textAnchor="middle">Succinate (4C)</text>
                <text x="102" y="245" fill="#fbbf24" fontSize="6" fontWeight="800" textAnchor="middle">Produces GTP (ATP)</text>

                {/* Step 6: Fumarate (Left) */}
                <rect x="40" y="155" width="75" height="22" rx="4" fill="#1e293b" stroke="#0ea5e9" strokeWidth="1.5" />
                <text x="77" y="169" fill="#bae6fd" fontSize="8" fontWeight="800" textAnchor="middle">Fumarate (4C)</text>
                <text x="77" y="185" fill="#38bdf8" fontSize="6" fontWeight="800" textAnchor="middle">ETC Complex II link</text>

                {/* Step 7: L-Malate (Top Left) */}
                <rect x="65" y="90" width="70" height="22" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
                <text x="100" y="104" fill="#fef3c7" fontSize="8" fontWeight="800" textAnchor="middle">L-Malate (4C)</text>

                {/* Step 8: Oxaloacetate (Top) */}
                <rect x="120" y="55" width="90" height="22" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
                <text x="165" y="69" fill="#fef3c7" fontSize="8" fontWeight="800" textAnchor="middle">Oxaloacetate (4C)</text>
              </svg>
            )}

            {/* SVG 26: Electron Transport Chain & Oxidative Phosphorylation */}
            {diagram.type === 'electron_transport' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                
                {/* Intermembrane Space (High [H+], Acidic) */}
                <rect x="0" y="20" width="400" height="70" fill="#450a0a" opacity="0.35" />
                <text x="15" y="38" fill="#fca5a5" fontSize="8.5" fontWeight="800">INTERMEMBRANE SPACE (High [H⁺] · pH ~6.8 · Positive Voltage)</text>
                {/* Protons floating */}
                <text x="70" y="60" fill="#f87171" fontSize="10" fontWeight="900">H⁺</text>
                <text x="140" y="55" fill="#f87171" fontSize="10" fontWeight="900">H⁺</text>
                <text x="210" y="65" fill="#f87171" fontSize="10" fontWeight="900">H⁺</text>
                <text x="280" y="55" fill="#f87171" fontSize="10" fontWeight="900">H⁺</text>
                <text x="350" y="62" fill="#f87171" fontSize="10" fontWeight="900">H⁺</text>

                {/* Inner Mitochondrial Membrane (Lipid Bilayer) */}
                <rect x="0" y="90" width="400" height="75" fill="#1e293b" stroke="#475569" strokeWidth="1" />
                <text x="15" y="103" fill="#94a3b8" fontSize="7.5" fontWeight="700">INNER MITOCHONDRIAL MEMBRANE (Cardiolipin-rich)</text>

                {/* Mitochondrial Matrix (Low [H+], Basic) */}
                <rect x="0" y="165" width="400" height="135" fill="#042f2e" opacity="0.3" />
                <text x="15" y="285" fill="#5eead4" fontSize="8.5" fontWeight="800">MITOCHONDRIAL MATRIX (NADH, FADH₂, Krebs enzymes · pH ~7.8)</text>

                {/* Complex I */}
                <rect x="45" y="80" width="45" height="95" rx="6" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="2" />
                <text x="67" y="125" fill="#ffffff" fontSize="8" fontWeight="900" textAnchor="middle">I</text>
                <text x="67" y="137" fill="#93c5fd" fontSize="6" fontWeight="700" textAnchor="middle">NADH DH</text>
                <text x="67" y="72" fill="#f87171" fontSize="8" fontWeight="900" textAnchor="middle">↑ 4 H⁺</text>
                <text x="67" y="195" fill="#ef4444" fontSize="6.5" fontWeight="800" textAnchor="middle">⛔ Rotenone</text>

                {/* Complex II */}
                <rect x="110" y="110" width="38" height="65" rx="6" fill="#78350f" stroke="#fbbf24" strokeWidth="2" />
                <text x="129" y="140" fill="#ffffff" fontSize="8" fontWeight="900" textAnchor="middle">II</text>
                <text x="129" y="152" fill="#fef08a" fontSize="6" fontWeight="700" textAnchor="middle">Succinate DH</text>
                <text x="129" y="102" fill="#94a3b8" fontSize="6.5" fontWeight="700" textAnchor="middle">(0 H⁺)</text>

                {/* Mobile Shuttle: Coenzyme Q */}
                <circle cx="170" cy="125" r="14" fill="#065f46" stroke="#34d399" strokeWidth="2" />
                <text x="170" y="128" fill="#ffffff" fontSize="7.5" fontWeight="900" textAnchor="middle">CoQ</text>

                {/* Complex III */}
                <rect x="200" y="80" width="45" height="95" rx="6" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="2" />
                <text x="222" y="125" fill="#ffffff" fontSize="8" fontWeight="900" textAnchor="middle">III</text>
                <text x="222" y="137" fill="#93c5fd" fontSize="6" fontWeight="700" textAnchor="middle">Cyt bc₁</text>
                <text x="222" y="72" fill="#f87171" fontSize="8" fontWeight="900" textAnchor="middle">↑ 4 H⁺</text>
                <text x="222" y="195" fill="#ef4444" fontSize="6.5" fontWeight="800" textAnchor="middle">⛔ Antimycin</text>

                {/* Mobile Shuttle: Cytochrome c */}
                <circle cx="265" cy="80" r="12" fill="#831843" stroke="#f472b6" strokeWidth="2" />
                <text x="265" y="83" fill="#ffffff" fontSize="7" fontWeight="900" textAnchor="middle">Cyt c</text>

                {/* Complex IV */}
                <rect x="295" y="80" width="45" height="95" rx="6" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="2" />
                <text x="317" y="125" fill="#ffffff" fontSize="8" fontWeight="900" textAnchor="middle">IV</text>
                <text x="317" y="137" fill="#93c5fd" fontSize="6" fontWeight="700" textAnchor="middle">Cyt Oxidase</text>
                <text x="317" y="72" fill="#f87171" fontSize="8" fontWeight="900" textAnchor="middle">↑ 2 H⁺</text>
                <text x="317" y="195" fill="#ef4444" fontSize="6.5" fontWeight="900" textAnchor="middle">⛔ Cyanide / CO</text>

                {/* Complex V / ATP Synthase */}
                <path d="M 355 90 L 375 90 L 375 135 L 385 145 L 385 175 L 345 175 L 345 145 L 355 135 Z" fill="#064e3b" stroke="#10b981" strokeWidth="2" />
                <text x="365" y="120" fill="#ffffff" fontSize="7.5" fontWeight="900" textAnchor="middle">F₀</text>
                <text x="365" y="165" fill="#ffffff" fontSize="8" fontWeight="900" textAnchor="middle">F₁ ATP</text>
                <text x="365" y="75" fill="#34d399" fontSize="8" fontWeight="900" textAnchor="middle">↓ H⁺</text>
                <text x="365" y="195" fill="#ef4444" fontSize="6.5" fontWeight="800" textAnchor="middle">⛔ Oligomycin</text>
                <text x="365" y="210" fill="#34d399" fontSize="7.5" fontWeight="900" textAnchor="middle">ADP+Pi→ATP</text>
              </svg>
            )}

            {/* SVG 27: Urea Cycle & Hepatic Nitrogen Disposal */}
            {diagram.type === 'urea_cycle' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                
                {/* Left Half: Mitochondrial Matrix */}
                <rect x="10" y="15" width="180" height="270" rx="8" fill="#0f2922" stroke="#10b981" strokeWidth="1.5" />
                <text x="100" y="32" fill="#34d399" fontSize="8.5" fontWeight="900" textAnchor="middle">MITOCHONDRIAL MATRIX</text>

                {/* Right Half: Cytosol */}
                <rect x="210" y="15" width="180" height="270" rx="8" fill="#1e1b4b" stroke="#818cf8" strokeWidth="1.5" />
                <text x="300" y="32" fill="#a5b4fc" fontSize="8.5" fontWeight="900" textAnchor="middle">CYTOSOL</text>

                {/* Mitochondrial Membrane Channel in middle */}
                <line x1="195" y1="20" x2="195" y2="280" stroke="#64748b" strokeWidth="4" strokeDasharray="8,6" />
                <text x="195" y="145" fill="#f8fafc" fontSize="7" fontWeight="800" textAnchor="middle" transform="rotate(-90 195 145)">INNER MITOCHONDRIAL MEMBRANE</text>

                {/* Step 1: CPS-I */}
                <rect x="25" y="55" width="150" height="36" rx="5" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
                <text x="100" y="68" fill="#ecfdf5" fontSize="7.5" fontWeight="800" textAnchor="middle">CO₂ + NH₄⁺ + 2 ATP</text>
                <text x="100" y="82" fill="#fef08a" fontSize="7" fontWeight="900" textAnchor="middle">① CPS-I (RATE-LIMITING · NAG)</text>

                {/* Carbamoyl Phosphate */}
                <rect x="40" y="110" width="120" height="22" rx="4" fill="#022c22" stroke="#34d399" strokeWidth="1.5" />
                <text x="100" y="124" fill="#6ee7b7" fontSize="7.5" fontWeight="800" textAnchor="middle">Carbamoyl Phosphate</text>

                {/* Step 2: OTC */}
                <rect x="25" y="150" width="150" height="32" rx="5" fill="#450a0a" stroke="#f87171" strokeWidth="2" />
                <text x="100" y="164" fill="#fecaca" fontSize="7.5" fontWeight="800" textAnchor="middle">② Ornithine Transcarbamylase</text>
                <text x="100" y="176" fill="#fca5a5" fontSize="6.5" fontWeight="800" textAnchor="middle">⚠️ OTC Deficiency (High Orotic Acid)</text>

                {/* Citrulline Transfer Arrow across membrane */}
                <path d="M 160 205 L 240 205" stroke="#38bdf8" strokeWidth="3" />
                <text x="200" y="198" fill="#38bdf8" fontSize="7.5" fontWeight="900" textAnchor="middle">Citrulline Transporter</text>

                {/* Step 3: Argininosuccinate (Cytosol) */}
                <rect x="235" y="65" width="135" height="32" rx="5" fill="#312e81" stroke="#818cf8" strokeWidth="1.5" />
                <text x="302" y="78" fill="#e0e7ff" fontSize="7.5" fontWeight="800" textAnchor="middle">③ ASS + Aspartate (2nd N)</text>
                <text x="302" y="90" fill="#c7d2fe" fontSize="7" fontWeight="700" textAnchor="middle">Argininosuccinate</text>

                {/* Step 4: Argininosuccinate Lyase */}
                <rect x="235" y="125" width="135" height="32" rx="5" fill="#312e81" stroke="#818cf8" strokeWidth="1.5" />
                <text x="302" y="138" fill="#e0e7ff" fontSize="7.5" fontWeight="800" textAnchor="middle">④ ASL → Cleaves Fumarate</text>
                <text x="302" y="150" fill="#c7d2fe" fontSize="7" fontWeight="700" textAnchor="middle">Arginine Generated</text>

                {/* Step 5: Arginase & UREA Output */}
                <rect x="230" y="215" width="145" height="42" rx="6" fill="#14532d" stroke="#22c55e" strokeWidth="2.5" />
                <text x="302" y="230" fill="#bbf7d0" fontSize="8" fontWeight="900" textAnchor="middle">⑤ ARGINASE</text>
                <text x="302" y="246" fill="#ffffff" fontSize="9" fontWeight="900" textAnchor="middle">UREA EXCRETED (Kidney)</text>
              </svg>
            )}

            {/* SVG 28: Cardiac Cycle & Wiggers Diagram */}
            {diagram.type === 'wiggers_diagram' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                
                {/* Vertical Phase Guidelines */}
                <line x1="80" y1="20" x2="80" y2="280" stroke="#334155" strokeWidth="1" strokeDasharray="3,3" />
                <line x1="140" y1="20" x2="140" y2="280" stroke="#334155" strokeWidth="1" strokeDasharray="3,3" />
                <line x1="220" y1="20" x2="220" y2="280" stroke="#334155" strokeWidth="1" strokeDasharray="3,3" />
                <line x1="280" y1="20" x2="280" y2="280" stroke="#334155" strokeWidth="1" strokeDasharray="3,3" />

                {/* Phase Titles Top */}
                <text x="50" y="15" fill="#94a3b8" fontSize="6.5" fontWeight="700" textAnchor="middle">Diastole</text>
                <text x="110" y="15" fill="#f87171" fontSize="6.5" fontWeight="800" textAnchor="middle">Isovol. Contraction</text>
                <text x="180" y="15" fill="#38bdf8" fontSize="6.5" fontWeight="800" textAnchor="middle">Rapid Ejection</text>
                <text x="250" y="15" fill="#fbbf24" fontSize="6.5" fontWeight="800" textAnchor="middle">Isovol. Relaxation</text>
                <text x="340" y="15" fill="#34d399" fontSize="6.5" fontWeight="800" textAnchor="middle">Rapid Filling</text>

                {/* Pressure Traces (0 - 120 mmHg) */}
                {/* Aortic Pressure (Red) */}
                <path d="M 20 90 L 80 90 L 140 90 Q 180 35 220 70 L 225 65 L 240 75 Q 320 85 390 90" fill="none" stroke="#ef4444" strokeWidth="2.5" />
                <text x="245" y="60" fill="#fca5a5" fontSize="7" fontWeight="800">Dicrotic Notch (Aortic valve closes)</text>

                {/* Left Ventricular Pressure (Purple) */}
                <path d="M 20 120 L 80 120 Q 100 115 140 45 Q 180 30 220 70 Q 250 120 280 120 Q 340 120 390 120" fill="none" stroke="#c084fc" strokeWidth="3" />
                
                {/* Left Atrial Pressure (Blue dashed) */}
                <path d="M 20 115 Q 50 110 80 115 Q 110 112 140 115 Q 180 110 220 115 Q 260 112 300 115" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3,2" />

                <text x="20" y="45" fill="#c084fc" fontSize="8" fontWeight="800">120 mmHg</text>
                <text x="20" y="90" fill="#ef4444" fontSize="8" fontWeight="800">80 mmHg</text>

                {/* Ventricular Volume Curve (Green) */}
                <line x1="20" y1="170" x2="390" y2="170" stroke="#1e293b" strokeWidth="1" />
                <text x="25" y="165" fill="#34d399" fontSize="7.5" fontWeight="800">LV VOLUME (EDV 120 mL → ESV 50 mL)</text>
                <path d="M 20 180 L 80 180 L 140 180 Q 180 215 220 220 L 280 220 Q 330 185 390 180" fill="none" stroke="#10b981" strokeWidth="2.5" />

                {/* ECG Trace (Bottom) */}
                <line x1="20" y1="235" x2="390" y2="235" stroke="#1e293b" strokeWidth="1" />
                <text x="25" y="232" fill="#f59e0b" fontSize="7.5" fontWeight="800">SURFACE ECG & HEART SOUNDS</text>
                <path d="M 30 250 Q 50 245 70 250 L 78 250 L 80 255 L 85 235 L 90 260 L 95 250 L 160 250 Q 185 242 210 250 L 390 250" fill="none" stroke="#fbbf24" strokeWidth="2" />
                <text x="50" y="260" fill="#fde68a" fontSize="7" fontWeight="700">P</text>
                <text x="85" y="230" fill="#fde68a" fontSize="8" fontWeight="900">QRS</text>
                <text x="185" y="240" fill="#fde68a" fontSize="7" fontWeight="700">T</text>

                {/* Phonocardiogram Badges */}
                <rect x="75" y="265" width="26" height="18" rx="4" fill="#042f2e" stroke="#10b981" strokeWidth="1.5" />
                <text x="88" y="277" fill="#6ee7b7" fontSize="8" fontWeight="900" textAnchor="middle">S1</text>

                <rect x="215" y="265" width="26" height="18" rx="4" fill="#450a0a" stroke="#f87171" strokeWidth="1.5" />
                <text x="228" y="277" fill="#fca5a5" fontSize="8" fontWeight="900" textAnchor="middle">S2</text>

                <rect x="290" y="265" width="26" height="18" rx="4" fill="#1e1b4b" stroke="#818cf8" strokeWidth="1.5" />
                <text x="303" y="277" fill="#c7d2fe" fontSize="8" fontWeight="900" textAnchor="middle">S3</text>

                <rect x="35" y="265" width="26" height="18" rx="4" fill="#3f2c06" stroke="#fbbf24" strokeWidth="1.5" />
                <text x="48" y="277" fill="#fde68a" fontSize="8" fontWeight="900" textAnchor="middle">S4</text>
              </svg>
            )}

            {/* SVG 29: Nephron Countercurrent Multiplier */}
            {diagram.type === 'nephron_countercurrent' && (
              <svg viewBox="0 0 400 300" className="w-full h-full text-slate-400">
                <rect width="400" height="300" fill="#090d16" />
                
                {/* Horizontal Osmolality Layers */}
                <rect x="0" y="20" width="400" height="80" fill="#0f172a" opacity="0.6" />
                <text x="15" y="35" fill="#94a3b8" fontSize="8" fontWeight="800">CORTEX (300 mOsm/kg · Isotonic)</text>

                <rect x="0" y="100" width="400" height="90" fill="#1e1b4b" opacity="0.4" />
                <text x="15" y="115" fill="#a5b4fc" fontSize="8" fontWeight="800">OUTER MEDULLA (600 mOsm/kg)</text>

                <rect x="0" y="190" width="400" height="110" fill="#450a0a" opacity="0.45" />
                <text x="15" y="205" fill="#fca5a5" fontSize="8" fontWeight="800">INNER MEDULLA & PAPILLA (Up to 1200 mOsm/kg · Hypertonic)</text>

                {/* Glomerulus */}
                <circle cx="65" cy="50" r="16" fill="#991b1b" stroke="#f87171" strokeWidth="2" />
                <text x="65" y="53" fill="#ffffff" fontSize="7" fontWeight="900" textAnchor="middle">Glom</text>

                {/* Proximal Convoluted Tubule */}
                <path d="M 81 50 Q 110 35 125 55 Q 140 75 145 100" fill="none" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
                <text x="125" y="42" fill="#fef3c7" fontSize="7" fontWeight="800">PCT (SGLT2 · 65% Na/H₂O)</text>

                {/* Thin Descending Limb (Water Out) */}
                <path d="M 145 100 L 145 260" fill="none" stroke="#38bdf8" strokeWidth="4.5" />
                <text x="110" y="180" fill="#38bdf8" fontSize="7.5" fontWeight="900">H₂O OUT</text>
                <text x="105" y="192" fill="#bae6fd" fontSize="6.5" fontWeight="700">(AQP1 permeable)</text>

                {/* Hairpin Turn at 1200 mOsm */}
                <path d="M 145 260 Q 175 285 205 260" fill="none" stroke="#ec4899" strokeWidth="5" />
                <text x="175" y="280" fill="#fbcfe8" fontSize="8" fontWeight="900" textAnchor="middle">1200 mOsm</text>

                {/* Thick Ascending Limb (Impermeable to water, pumps NKCC2) */}
                <path d="M 205 260 L 205 100" fill="none" stroke="#ef4444" strokeWidth="7" />
                <text x="215" y="175" fill="#f87171" fontSize="7.5" fontWeight="900">Na⁺ K⁺ 2Cl⁻ OUT</text>
                <text x="215" y="187" fill="#fca5a5" fontSize="6.5" fontWeight="700">NKCC2 (Loop Diuretics)</text>
                <text x="215" y="198" fill="#cbd5e1" fontSize="6" fontWeight="700">Impermeable to H₂O!</text>

                {/* Distal Convoluted Tubule */}
                <path d="M 205 100 Q 235 60 270 70" fill="none" stroke="#a855f7" strokeWidth="5.5" strokeLinecap="round" />
                <text x="245" y="55" fill="#e9d5ff" fontSize="7.5" fontWeight="800">DCT (NCC · Thiazides)</text>

                {/* Collecting Duct */}
                <path d="M 330 35 L 330 280" fill="none" stroke="#10b981" strokeWidth="9" />
                <text x="345" y="90" fill="#a7f3d0" fontSize="7.5" fontWeight="900">COLLECTING DUCT</text>
                <text x="345" y="102" fill="#d1fae5" fontSize="6.5" fontWeight="700">ENaC (Aldosterone)</text>
                <text x="345" y="150" fill="#38bdf8" fontSize="7.5" fontWeight="900">ADH (V₂ → AQP2)</text>
                <text x="345" y="162" fill="#bae6fd" fontSize="6.5" fontWeight="700">Concentrates Urine</text>
              </svg>
            )}

              </>
            )}

            {/* Interactive Hotspot Pins */}
            {diagram.labels.map((lbl, idx) => {
              const isSelected = selectedLabel?.id === lbl.id;
              const isHovered = hoveredLabelId === lbl.id;
              const isRevealedInQuiz = revealedQuizPins[lbl.id];

              return (
                <div
                  key={lbl.id}
                  style={{ left: `${lbl.x}%`, top: `${lbl.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group z-10"
                >
                  <button
                    onClick={() => isLabelQuizMode ? handlePinpointClick(lbl) : handlePinClick(lbl)}
                    onMouseEnter={() => setHoveredLabelId(lbl.id)}
                    onMouseLeave={() => setHoveredLabelId(null)}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all duration-200 cursor-pointer shadow-lg active:scale-95 ${
                      isLabelQuizMode
                        ? 'bg-slate-900 text-teal-300 border border-teal-500/80 hover:bg-teal-500 hover:text-slate-950 hover:scale-110'
                        : isSelected
                        ? isQuizMode
                          ? 'bg-amber-400 text-slate-950 scale-125 ring-4 ring-amber-400/50 z-30'
                          : 'bg-teal-400 text-slate-950 scale-125 ring-4 ring-teal-400/50 z-30'
                        : isHovered
                        ? 'bg-amber-400 text-slate-950 scale-110 ring-2 ring-amber-300 z-20'
                        : isQuizMode
                        ? isRevealedInQuiz
                          ? 'bg-emerald-500 text-white border border-emerald-300 ring-2 ring-emerald-500/40'
                          : 'bg-slate-800 text-amber-300 border border-amber-500/60 hover:border-amber-400'
                        : 'bg-slate-900 text-teal-300 border border-teal-500/80 hover:border-teal-300'
                    }`}
                    title={isQuizMode && !isRevealedInQuiz ? `Hotspot ${idx + 1}: Click to inspect` : lbl.name}
                    aria-label={lbl.name}
                  >
                    {isLabelQuizMode ? '?' : isQuizMode ? (isRevealedInQuiz ? '✓' : '?') : idx + 1}
                  </button>

                  {/* Textbook Callout Overlay directly on diagram if showAllLabelsOnDiagram is enabled */}
                  {showAllLabelsOnDiagram && !isQuizMode && !isLabelQuizMode && (
                    <div className="absolute left-8 top-1/2 -translate-y-1/2 whitespace-nowrap bg-slate-950/95 border border-teal-500/60 px-2 py-0.5 rounded text-[10px] font-bold text-teal-200 shadow-md pointer-events-none z-20">
                      {idx + 1}. {lbl.name}
                    </div>
                  )}
                </div>
              );
            })}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-400 font-medium">
            <span className="flex items-center gap-1 text-teal-400 font-bold">
              <Eye className="w-3.5 h-3.5" /> {diagram.labels.length} Pinpoints
            </span>
            <span>·</span>
            <span>{isLabelQuizMode ? 'Click the correct pinpoint pin for the requested structure' : 'Click any hotspot to examine textbook anatomy & clinical pearls'}</span>
          </div>
        </div>

        {/* Hotspot Structure Clinical Details Panel */}
        <div className="lg:col-span-5 min-w-0 p-4 sm:p-5 flex flex-col justify-between bg-slate-900/95 border-t lg:border-t-0 border-slate-800">
          {isLabelQuizMode ? (
            labelQuizCompleted ? (
              <div className="py-8 px-4 text-center space-y-4 my-auto">
                <div className="w-16 h-16 mx-auto rounded-full bg-teal-500/20 border border-teal-500/50 flex items-center justify-center text-teal-300 shadow-lg">
                  <Trophy className="w-8 h-8 text-teal-400 animate-bounce" />
                </div>
                <div className="space-y-1">
                  <h5 className="text-xl font-black text-white">Pinpoint Quiz Mastered!</h5>
                  <p className="text-xs text-slate-300">
                    You successfully identified all {labelQuizQueue.length} structures and earned <strong className="text-teal-400">+{labelQuizQueue.length * 15} XP</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startLabelQuiz}
                  className="w-full py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-black rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again (New Shuffle)</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4 my-auto">
                <div className="bg-teal-950/40 border border-teal-600/50 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-black tracking-widest text-teal-400 bg-teal-900/80 px-2 py-0.5 rounded border border-teal-700">
                      🎯 Active Pinpoint Target
                    </span>
                    <span className="text-xs font-bold text-teal-300">
                      Target {currentQuizTargetIndex + 1} of {labelQuizQueue.length}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-slate-400">Find and click on:</div>
                    <div className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                      <Target className="w-5 h-5 text-teal-400 shrink-0" />
                      <span>{labelQuizQueue[currentQuizTargetIndex]?.name}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed pt-1 border-t border-teal-900/60">
                    Inspect the anatomical diagram on the left, use zoom and pan to examine fine details, and click the matching hotspot pin (?) to test your identification skills.
                  </p>
                </div>
              </div>
            )
          ) : selectedLabel ? (
            <div className="space-y-4">
              {/* Header: Structure title or Quiz prompt */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2 text-xs text-teal-400 font-bold">
                    <span className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-300 flex items-center justify-center text-[10px] font-mono">
                      {diagram.labels.findIndex(l => l.id === selectedLabel.id) + 1}
                    </span>
                    <span>ANATOMICAL SPECIMEN</span>
                  </div>
                  {isQuizMode && isCurrentPinRevealed && (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Mastered
                    </span>
                  )}
                </div>

                {isQuizMode && !isCurrentPinRevealed ? (
                  <div className="bg-amber-950/40 border border-amber-600/50 rounded-xl p-4 space-y-3">
                    <div className="text-sm font-bold text-amber-200 flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-amber-400" />
                      <span>Active Recall Challenge:</span>
                    </div>
                    <p className="text-xs text-amber-100/90 leading-relaxed">
                      What anatomical structure is pinpoint #{diagram.labels.findIndex(l => l.id === selectedLabel.id) + 1}? What is its primary physiological role and clinical exam defect?
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRevealPin(selectedLabel.id)}
                      className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-lg transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Reveal Structure & Board Rationale</span>
                    </button>
                  </div>
                ) : (
                  <h5 className="text-lg font-black text-white leading-snug tracking-tight">
                    {selectedLabel.name}
                  </h5>
                )}
              </div>

              {/* Description & Significance (shown if study mode OR quiz pin is revealed) */}
              {(!isQuizMode || isCurrentPinRevealed) && (
                <div className="space-y-3 animate-fadeIn">
                  <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                      Anatomical Description & Course
                    </div>
                    <p className="font-medium text-slate-200 leading-relaxed">{selectedLabel.description}</p>
                  </div>

                  <div className="bg-amber-950/30 border border-amber-800/60 rounded-xl p-3.5 space-y-1.5 shadow-xs">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
                      <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                      <span className="uppercase tracking-wide">Preclinical Board & Clinical Pearl</span>
                    </div>
                    <p className="text-xs text-amber-100 leading-relaxed">
                      {selectedLabel.clinicalSignificance}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400 text-xs">
              Select a numbered pin on the diagram to inspect its anatomy and board-yield significance.
            </div>
          )}

          {/* Hotspots quick picker strip */}
          <div className="pt-4 border-t border-slate-800/90 mt-4 space-y-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Quick Structure Select ({diagram.labels.length})</span>
              {isQuizMode && (
                <span className="text-amber-400 font-bold">
                  {Object.keys(revealedQuizPins).length} revealed
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
              {diagram.labels.map((l, i) => {
                const isRevealed = revealedQuizPins[l.id];
                return (
                  <button
                    key={l.id}
                    onClick={() => handlePinClick(l)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg transition-all text-left flex items-center gap-1.5 cursor-pointer ${
                      selectedLabel?.id === l.id
                        ? 'bg-teal-500 text-slate-950 font-bold shadow-xs'
                        : isQuizMode
                        ? isRevealed
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/80'
                          : 'bg-slate-800/80 text-amber-300 hover:bg-slate-700'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-75">#{i + 1}</span>
                    <span>{isQuizMode && !isRevealed ? `Structure ${i + 1}` : l.name}</span>
                  </button>
                );
              })}
            </div>

            <p className="text-[10px] text-slate-500 pt-1 flex items-center justify-between">
              <span>{diagram.credit}</span>
              <span className="text-teal-400/80 font-mono">Netter/Robbins Reference</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

