import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { Topic, Subject, MedicalDiagram, TopicImage, TextbookFigure } from '../types/index.ts';
import { INITIAL_SUBJECTS, INITIAL_QUESTIONS, MEDICAL_DIAGRAMS } from '../server/data.ts';
import { MedicalDiagramViewer } from '../components/MedicalDiagramViewer.tsx';
import { ATLAS_PLATES } from '../data/atlasPlates.ts';
import { apiUrl, isStaticOnlyHost } from '../utils/api.ts';

const ThreeDAnatomyAtlas = lazy(() =>
  import('../components/ThreeDAnatomyAtlas.tsx').then(m => ({ default: m.ThreeDAnatomyAtlas }))
);
const AddImageModal = lazy(() =>
  import('../components/AddImageModal.tsx').then(m => ({ default: m.AddImageModal }))
);
const MedicalImageViewerModal = lazy(() =>
  import('../components/MedicalImageViewerModal.tsx').then(m => ({ default: m.MedicalImageViewerModal }))
);
const PdfStudyCenterModal = lazy(() =>
  import('../components/PdfStudyCenterModal.tsx').then(m => ({ default: m.PdfStudyCenterModal }))
);
import {
  ArrowLeft,
  CheckCircle,
  HelpCircle,
  Clock,
  Sparkles,
  BookOpen,
  Award,
  Layers,
  ChevronRight,
  Brain,
  Image as ImageIcon,
  Plus,
  Upload,
  Maximize2,
  FileText,
  Play,
  Pause,
  Flame,
  Volume2,
  VolumeX,
  Zap,
  GitBranch,
  Table as TableIcon,
  AlertTriangle,
  Stethoscope,
  Highlighter,
  Eye,
  EyeOff,
  Share2,
  Bookmark,
  Tag,
  WifiOff,
  Download,
  Database
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { usePomodoro } from '../context/PomodoroContext.tsx';
import {
  cacheTopicMaterials,
  getCachedTopicMaterials,
  isTopicCached,
  getCachedTopicsIndex,
  CachedTopicEntry
} from '../services/offlineCacheService.ts';

interface Props {
  topicId: string;
  onBack: () => void;
  onTakeQuiz: (subjectId: string, topicId: string) => void;
  onOpenAi?: (prompt?: string, topicTitle?: string) => void;
}

export const TopicDetailView: React.FC<Props> = ({ topicId, onBack, onTakeQuiz, onOpenAi }) => {
  const { user, refreshUser, celebrateBadges } = useAuth();
  const pomodoro = usePomodoro();
  const [data, setData] = useState<{
    topic: Topic;
    subject: Subject;
    diagram: MedicalDiagram | null;
    questionsCount: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Active study resource tabs: Summary, Details, Visuals, Quiz, Mnemonics & Tips
  const [activeTab, setActiveTab] = useState<'summary' | 'details' | 'visuals' | 'quiz' | 'mnemonics'>('summary');
  const [deepDiveData, setDeepDiveData] = useState<any | null>(null);
  const [deepDiveLoading, setDeepDiveLoading] = useState(false);
  const [mnemonicsData, setMnemonicsData] = useState<any | null>(null);
  const [mnemonicsLoading, setMnemonicsLoading] = useState(false);
  const [anatomyVisualsData, setAnatomyVisualsData] = useState<any | null>(null);
  const [anatomyVisualsLoading, setAnatomyVisualsLoading] = useState(false);

  // Service Worker Offline Caching State
  const [isSavedOffline, setIsSavedOffline] = useState(false);
  const [isCachingAll, setIsCachingAll] = useState(false);
  const [cachedSuccessMessage, setCachedSuccessMessage] = useState<string | null>(null);
  const [showOfflineLibraryModal, setShowOfflineLibraryModal] = useState(false);
  const [cachedTopicsList, setCachedTopicsList] = useState<Array<{ topicId: string; topicTitle: string; subjectName?: string; cachedAt: string; hasAnatomyVisuals: boolean }>>([]);

  const fetchDeepDive = async () => {
    setDeepDiveLoading(true);
    try {
      const res = await fetch(`/api/topics/${topicId}/deep-dive`);
      if (res.ok) {
        const json = await res.json();
        setDeepDiveData(json.deepDive);
        if (data) {
          await cacheTopicMaterials({
            topicId,
            topicTitle: data.topic.title,
            subjectName: data.subject.name,
            topicData: data,
            anatomyVisualsData,
            deepDiveData: json.deepDive,
            mnemonicsData
          });
          setIsSavedOffline(true);
          setCachedTopicsList(getCachedTopicsIndex());
        }
      }
    } catch (err) {
      console.warn('Network issue fetching deep dive, falling back to offline cache:', err);
      const cached = await getCachedTopicMaterials(topicId);
      if (cached?.deepDiveData) {
        setDeepDiveData(cached.deepDiveData);
      }
    } finally {
      setDeepDiveLoading(false);
    }
  };

  const fetchMnemonics = async () => {
    setMnemonicsLoading(true);
    try {
      const res = await fetch(`/api/topics/${topicId}/mnemonics`);
      if (res.ok) {
        const json = await res.json();
        setMnemonicsData(json.mnemonics);
        if (data) {
          await cacheTopicMaterials({
            topicId,
            topicTitle: data.topic.title,
            subjectName: data.subject.name,
            topicData: data,
            anatomyVisualsData,
            deepDiveData,
            mnemonicsData: json.mnemonics
          });
          setIsSavedOffline(true);
          setCachedTopicsList(getCachedTopicsIndex());
        }
      }
    } catch (err) {
      console.warn('Network issue fetching mnemonics, falling back to offline cache:', err);
      const cached = await getCachedTopicMaterials(topicId);
      if (cached?.mnemonicsData) {
        setMnemonicsData(cached.mnemonicsData);
      }
    } finally {
      setMnemonicsLoading(false);
    }
  };

  const fetchAnatomyVisuals = async () => {
    setAnatomyVisualsLoading(true);
    try {
      const res = await fetch(`/api/topics/${topicId}/anatomy-visuals`);
      if (res.ok) {
        const json = await res.json();
        setAnatomyVisualsData(json.anatomyVisuals);
        if (data) {
          await cacheTopicMaterials({
            topicId,
            topicTitle: data.topic.title,
            subjectName: data.subject.name,
            topicData: data,
            anatomyVisualsData: json.anatomyVisuals,
            deepDiveData,
            mnemonicsData
          });
          setIsSavedOffline(true);
          setCachedTopicsList(getCachedTopicsIndex());
        }
      }
    } catch (err) {
      console.warn('Network issue fetching anatomy visuals, falling back to offline cache:', err);
      const cached = await getCachedTopicMaterials(topicId);
      if (cached?.anatomyVisualsData) {
        setAnatomyVisualsData(cached.anatomyVisualsData);
      }
    } finally {
      setAnatomyVisualsLoading(false);
    }
  };

  const handleCacheEverythingOffline = async () => {
    if (!data) return;
    setIsCachingAll(true);
    setCachedSuccessMessage(null);
    try {
      // 1. Fetch Anatomy Visuals if not loaded
      let visuals = anatomyVisualsData;
      if (!visuals) {
        try {
          const vRes = await fetch(`/api/topics/${topicId}/anatomy-visuals`);
          if (vRes.ok) {
            const vJson = await vRes.json();
            visuals = vJson.anatomyVisuals;
            setAnatomyVisualsData(visuals);
          }
        } catch {}
      }

      // 2. Fetch Deep Dive if not loaded
      let deepDive = deepDiveData;
      if (!deepDive) {
        try {
          const dRes = await fetch(`/api/topics/${topicId}/deep-dive`);
          if (dRes.ok) {
            const dJson = await dRes.json();
            deepDive = dJson.deepDive;
            setDeepDiveData(deepDive);
          }
        } catch {}
      }

      // 3. Fetch Mnemonics if not loaded
      let mnemonics = mnemonicsData;
      if (!mnemonics) {
        try {
          const mRes = await fetch(`/api/topics/${topicId}/mnemonics`);
          if (mRes.ok) {
            const mJson = await mRes.json();
            mnemonics = mJson.mnemonics;
            setMnemonicsData(mnemonics);
          }
        } catch {}
      }

      // 4. Save entire package into Cache Storage & local persistence
      await cacheTopicMaterials({
        topicId,
        topicTitle: data.topic.title,
        subjectName: data.subject.name,
        topicData: data,
        anatomyVisualsData: visuals,
        deepDiveData: deepDive,
        mnemonicsData: mnemonics
      });

      setIsSavedOffline(true);
      setCachedTopicsList(getCachedTopicsIndex());
      setCachedSuccessMessage('All materials (Textbook, SVG Anatomy Visuals, OINA, and Mnemonics) cached in Service Worker for offline study!');
      setTimeout(() => setCachedSuccessMessage(null), 6000);
    } catch (err) {
      console.error('Offline caching error:', err);
    } finally {
      setIsCachingAll(false);
    }
  };

  // Modals for image upload, PDF hub, and lightbox viewer
  const [isAddImageOpen, setIsAddImageOpen] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [viewingImage, setViewingImage] = useState<{ url: string; title?: string; caption?: string; category?: string } | null>(null);

  // Active Recall & Learning aids state
  const [revealedVignette, setRevealedVignette] = useState(false);
  const [isHighlightMode, setIsHighlightMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [revealedPearls, setRevealedPearls] = useState<Record<number, boolean>>({});

  // Elaborate Interactive Medical Atlas Studio state
  const [selectedDiagramId, setSelectedDiagramId] = useState<string>('diagram-heart-coronary');
  const [atlasCategoryFilter, setAtlasCategoryFilter] = useState<string>('all');
  const [atlasSearchTerm, setAtlasSearchTerm] = useState<string>('');

  useEffect(() => {
    setIsSavedOffline(isTopicCached(topicId));
    setCachedTopicsList(getCachedTopicsIndex());

    const fetchTopic = async () => {
      // 1. Instant render from offline cache if previously viewed
      const cached = await getCachedTopicMaterials(topicId);
      if (cached && cached.topicData) {
        setData(cached.topicData);
        if (cached.anatomyVisualsData) setAnatomyVisualsData(cached.anatomyVisualsData);
        if (cached.deepDiveData) setDeepDiveData(cached.deepDiveData);
        if (cached.mnemonicsData) setMnemonicsData(cached.mnemonicsData);
        setIsSavedOffline(true);
        setLoading(false);
      } else {
        setLoading(true);
      }

      const buildLocalTopicFallback = () => {
        for (const subj of INITIAL_SUBJECTS) {
          const foundTopic = subj.topics.find(t => t.id === topicId);
          if (foundTopic) {
            const matchedDiagram =
              MEDICAL_DIAGRAMS.find(d => d.id === foundTopic.diagramId) ||
              MEDICAL_DIAGRAMS.find(d =>
                d.category.toLowerCase().includes(subj.name.toLowerCase().slice(0, 4))
              ) ||
              MEDICAL_DIAGRAMS[0];
            return {
              topic: foundTopic,
              subject: subj,
              diagram: matchedDiagram,
              questionsCount: INITIAL_QUESTIONS.filter(q => q.topicId === topicId).length
            };
          }
        }
        return null;
      };

      try {
        if (isStaticOnlyHost()) {
          const localFallback = buildLocalTopicFallback();
          if (localFallback) {
            setData(localFallback);
            if (localFallback.diagram?.id) setSelectedDiagramId(localFallback.diagram.id);
          }
          setLoading(false);
          return;
        }

        const res = await fetch(apiUrl(`/api/topics/${topicId}`));
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const result = await res.json();
          setData(result);
          if (result.topic?.title) {
            pomodoro.setActiveTopicTag(result.topic.title);
          }
          if (result.diagram?.id) {
            setSelectedDiagramId(result.diagram.id);
          } else if (result.topic?.diagramId) {
            setSelectedDiagramId(result.topic.diagramId);
          } else {
            const fallback =
              MEDICAL_DIAGRAMS.find(d =>
                d.category.toLowerCase().includes(result.subject?.name?.toLowerCase().slice(0, 4) || '')
              ) || MEDICAL_DIAGRAMS[0];
            if (fallback) setSelectedDiagramId(fallback.id);
          }

          // Automatically cache into Service Worker & persistent storage
          await cacheTopicMaterials({
            topicId,
            topicTitle: result.topic?.title,
            subjectName: result.subject?.name,
            topicData: result,
            anatomyVisualsData: cached?.anatomyVisualsData,
            deepDiveData: cached?.deepDiveData,
            mnemonicsData: cached?.mnemonicsData
          });
          setIsSavedOffline(true);
          setCachedTopicsList(getCachedTopicsIndex());
        } else if (!cached) {
          const localFallback = buildLocalTopicFallback();
          if (localFallback) {
            setData(localFallback);
            if (localFallback.diagram?.id) setSelectedDiagramId(localFallback.diagram.id);
          }
        }
      } catch (err) {
        console.warn('Network unavailable, continuing with offline curriculum/cache:', err);
        if (!cached) {
          const retryCache = await getCachedTopicMaterials(topicId);
          if (retryCache && retryCache.topicData) {
            setData(retryCache.topicData);
            if (retryCache.anatomyVisualsData) setAnatomyVisualsData(retryCache.anatomyVisualsData);
            if (retryCache.deepDiveData) setDeepDiveData(retryCache.deepDiveData);
            if (retryCache.mnemonicsData) setMnemonicsData(retryCache.mnemonicsData);
            setIsSavedOffline(true);
          } else {
            const localFallback = buildLocalTopicFallback();
            if (localFallback) {
              setData(localFallback);
              if (localFallback.diagram?.id) setSelectedDiagramId(localFallback.diagram.id);
            }
          }
        }
      } finally {
        setLoading(false);
      }
    };
    fetchTopic();

    // Cancel speech when unmounting or switching topics
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [topicId]);

  const handleToggleSpeech = (textToRead: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  if (loading || !data) {
    return (
      <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 shadow-sm space-y-4 max-w-2xl mx-auto my-12">
        <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-base font-bold text-slate-800">Opening Medical Textbook Chapter...</p>
        <p className="text-xs text-slate-500">Compiling high-yield anatomical diagrams, clinical vignettes, and board pearls.</p>
      </div>
    );
  }

  const { topic, subject, diagram, questionsCount } = data;
  const isCompleted = user?.completedTopicIds.includes(topic.id);
  const isInProgress = user?.inProgressTopicIds.includes(topic.id);

  const handleStatusChange = async (newStatus: 'not_started' | 'in_progress' | 'completed') => {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/topics/${topic.id}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          status: newStatus
        })
      });

      if (res.ok) {
        const resData = await res.json();
        await refreshUser();
        if (newStatus === 'completed') {
          if (resData.newlyUnlockedBadges && resData.newlyUnlockedBadges.length > 0) {
            celebrateBadges(resData.newlyUnlockedBadges);
          } else if (resData.xpAwarded > 0) {
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
          }
        }
      }
    } catch (err) {
      console.error('Error updating status:', err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Fallback fast-grab points if custom/uploaded topic without pre-seeded fastGrabPoints
  const fastGrabBullets = topic.fastGrabPoints && topic.fastGrabPoints.length > 0
    ? topic.fastGrabPoints
    : [
        `Core Focus: ${topic.title} is a foundational preclinical topic under ${subject.name}.`,
        ...(topic.learningObjectives.slice(0, 3).map(lo => `Objective: ${lo}`))
      ];

  const speechContent = `${topic.title}. ${topic.summary}. High yield points: ${fastGrabBullets.join('. ')}`;

  return (
    <div className="space-y-6 pb-24 animate-fadeIn w-full max-w-5xl min-w-0 mx-auto overflow-x-clip">
      {/* Top Breadcrumb & Chapter Study Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <button
          onClick={onBack}
          className="min-h-[44px] flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to {subject.name} Syllabus</span>
        </button>

        {/* Study Tools, Offline Caching Controls & Topic Completion Pill */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Offline Caching Status Badge */}
          {isSavedOffline ? (
            <span
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80 flex items-center gap-1.5 shadow-2xs"
              title="This topic and its anatomy visuals are cached in Service Worker for offline review"
            >
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>Cached Offline</span>
            </span>
          ) : (
            <span
              className="px-2.5 py-1.5 rounded-xl text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200 flex items-center gap-1.5"
              title="View tabs or click Save Offline to cache this topic"
            >
              <WifiOff className="w-3.5 h-3.5 text-slate-400" />
              <span>Not Cached</span>
            </span>
          )}

          {/* Save Everything for Offline Button */}
          <button
            type="button"
            onClick={handleCacheEverythingOffline}
            disabled={isCachingAll}
            className={`min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
              isCachingAll
                ? 'bg-[#EFF6FF] text-[#1E3A8A] border-[#1D4ED8]/40'
                : 'bg-white text-slate-700 border-[#E2E8F0] hover:bg-[#F8FAFC] hover:text-slate-900 shadow-2xs'
            }`}
            title="Download complete topic, textbook, high-yield SVG anatomy visuals, OINA cards, and mnemonics into Service Worker cache for offline study"
          >
            <Download className={`w-3.5 h-3.5 text-teal-600 ${isCachingAll ? 'animate-bounce' : ''}`} />
            <span>{isCachingAll ? 'Caching All Materials...' : isSavedOffline ? 'Re-sync Offline' : 'Save Offline'}</span>
          </button>

          {/* Offline Library Modal Trigger */}
          <button
            type="button"
            onClick={() => {
              setCachedTopicsList(getCachedTopicsIndex());
              setShowOfflineLibraryModal(true);
            }}
            className="min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer border border-slate-200"
            title="View all topics and anatomy visuals cached for offline study"
          >
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            <span>Offline Library ({cachedTopicsList.length})</span>
          </button>

          {/* Highlighter Tool */}
          <button
            type="button"
            onClick={() => setIsHighlightMode(!isHighlightMode)}
            className={`min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
              isHighlightMode
                ? 'bg-amber-100 text-amber-900 border-amber-300 ring-2 ring-amber-300/40'
                : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 shadow-2xs'
            }`}
            title="Toggle Highlighter on Key Concepts"
          >
            <Highlighter className="w-3.5 h-3.5 text-amber-500" />
            <span>{isHighlightMode ? 'Highlighter On' : 'Highlighter'}</span>
          </button>

          {/* Read Aloud Audio Assistant */}
          <button
            type="button"
            onClick={() => handleToggleSpeech(speechContent)}
            className={`min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
              isSpeaking
                ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-md'
                : 'bg-white text-slate-600 border-[#E2E8F0] hover:text-slate-900 shadow-2xs'
            }`}
            title="Listen to Chapter Summary & High-Yield Pearls"
          >
            {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-teal-600" />}
            <span>{isSpeaking ? 'Stop Audio' : 'Listen Notes'}</span>
          </button>

          {/* Progress Status Buttons */}
          <div className="flex items-center flex-wrap gap-1 p-1 bg-slate-100 rounded-xl max-w-full">
            <button
              onClick={() => handleStatusChange('in_progress')}
              disabled={updatingStatus}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                isInProgress
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              In Progress
            </button>
            <button
              onClick={() => handleStatusChange('completed')}
              disabled={updatingStatus}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                isCompleted
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{isCompleted ? 'Completed ✓' : 'Mark Done (+20 XP)'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Caching Confirmation Toast / Banner */}
      {cachedSuccessMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 flex items-center justify-between text-xs font-semibold animate-fadeIn shadow-sm">
          <div className="flex items-center gap-2.5">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{cachedSuccessMessage}</span>
          </div>
          <button
            onClick={() => setCachedSuccessMessage(null)}
            className="text-emerald-700 hover:text-emerald-900 text-xs font-bold px-2 py-0.5"
          >
            ✕
          </button>
        </div>
      )}

      {/* Offline Active Alert Banner */}
      {typeof navigator !== 'undefined' && !navigator.onLine && (
        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-2.5">
            <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Offline Study Mode Active:</strong> You are studying from the Service Worker cache. Previously viewed topic chapters, anatomy SVG diagrams, and OINA cards are fully accessible.
            </span>
          </div>
          <span className="text-[10px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
            Cached
          </span>
        </div>
      )}

      {/* Pomodoro Focus Session Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-teal-950 p-4 sm:p-5 rounded-2xl text-white border border-teal-900/80 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/40 text-teal-400 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-teal-400">
                Focused Study Block
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                pomodoro.mode === 'focus' ? 'bg-teal-500/20 text-teal-300' : 'bg-amber-500/20 text-amber-300'
              }`}>
                {pomodoro.mode === 'focus' ? 'Deep Focus' : 'Break'}
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Concentrated textbook mastery: <strong>{topic.title}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="text-left sm:text-right">
            <span className="font-mono text-xl sm:text-2xl font-black text-white tracking-tight">
              {String(Math.floor(pomodoro.timeLeft / 60)).padStart(2, '0')}:
              {String(pomodoro.timeLeft % 60).padStart(2, '0')}
            </span>
            <div className="text-[10px] text-slate-400">
              Cycle {pomodoro.currentCycle}/4 · {pomodoro.completedPomodorosToday} done today
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={pomodoro.isRunning ? pomodoro.pauseTimer : pomodoro.startTimer}
              className={`px-4 py-2 rounded-xl font-bold text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                pomodoro.isRunning
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-teal-400 hover:bg-teal-300 text-slate-950'
              }`}
            >
              {pomodoro.isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{pomodoro.isRunning ? 'Pause' : 'Start Focus'}</span>
            </button>

            <button
              type="button"
              onClick={pomodoro.toggleExpanded}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer text-xs font-bold"
              title="Expand Full Pomodoro Timer"
            >
              Timer
            </button>
          </div>
        </div>
      </div>

      {/* Textbook Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-black text-teal-700 uppercase tracking-wider bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200/60">
              {subject.name}
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-600 font-bold">Chapter {topic.order}</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-500 flex items-center gap-1 font-semibold">
              <Clock className="w-3.5 h-3.5" /> {topic.estimatedMinutes} mins
            </span>
            <span className="text-slate-300">/</span>
            <span className="capitalize font-black text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-lg border border-amber-200/70 text-[11px]">
              {topic.difficulty} Preclinical Yield
            </span>
          </div>

          {/* Questions available badge */}
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            <HelpCircle className="w-3.5 h-3.5 text-teal-600" />
            <span>{questionsCount} Board Questions</span>
          </div>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight">
            {topic.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mt-2.5 max-w-4xl font-normal">
            {topic.summary}
          </p>
        </div>

        {/* 5 Primary Topic Resource Tabs */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-2xl flex-wrap w-full lg:w-auto">
            <button
              onClick={() => setActiveTab('summary')}
              className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'summary'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Zap className={`w-4 h-4 ${activeTab === 'summary' ? 'text-white' : 'text-teal-600'}`} />
              <span>Summary</span>
            </button>

            <button
              onClick={() => setActiveTab('details')}
              className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'details'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className={`w-4 h-4 ${activeTab === 'details' ? 'text-white' : 'text-teal-600'}`} />
              <span>Details</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('visuals');
                if (!anatomyVisualsData && !anatomyVisualsLoading) {
                  fetchAnatomyVisuals();
                }
              }}
              className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'visuals'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className={`w-4 h-4 ${activeTab === 'visuals' ? 'text-white' : 'text-teal-600'}`} />
              <span>Visuals</span>
            </button>

            <button
              onClick={() => setActiveTab('quiz')}
              className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'quiz'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HelpCircle className={`w-4 h-4 ${activeTab === 'quiz' ? 'text-white' : 'text-teal-600'}`} />
              <span>Quiz</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('mnemonics');
                if (!mnemonicsData && !mnemonicsLoading) {
                  fetchMnemonics();
                }
              }}
              className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'mnemonics'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${activeTab === 'mnemonics' ? 'text-white' : 'text-teal-600'}`} />
              <span>Mnemonics & Tips</span>
            </button>
          </div>

          {/* Quick Action CTAs */}
          <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto">
            {onOpenAi && (
              <button
                onClick={() => onOpenAi(undefined, topic.title)}
                className="min-h-[44px] px-3.5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                title="Open Socratic AI Preclinical Professor"
              >
                <Brain className="w-4 h-4 fill-current text-slate-950" />
                <span>Socratic AI Tutor</span>
              </button>
            )}

            <button
              onClick={() => onTakeQuiz(subject.id, topic.id)}
              className="min-h-[44px] px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-teal-400" />
              <span>Practice Questions ({questionsCount}) →</span>
            </button>

            <button
              onClick={() => setIsAddImageOpen(true)}
              className="min-h-[44px] px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
              title="Add high-yield clinical image or diagram"
            >
              <Plus className="w-3.5 h-3.5 text-teal-600" />
              <span>Add Image</span>
            </button>

            <button
              onClick={() => setIsPdfModalOpen(true)}
              className="min-h-[44px] px-3.5 py-2 bg-teal-50 hover:bg-teal-100 text-teal-900 font-bold text-xs rounded-xl border border-teal-200/80 transition-colors flex items-center gap-1 cursor-pointer"
              title="Upload supplementary lecture PDF"
            >
              <Upload className="w-3.5 h-3.5 text-teal-700" />
              <span>PDF Hub</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: SUMMARY                                                 */}
      {/* ============================================================== */}
      {activeTab === 'summary' && (
        <div className="space-y-6 animate-fadeIn">
          {/* 30-SECOND HIGH-YIELD FAST-GRAB CARD */}
          <div className="bg-gradient-to-br from-amber-500/10 via-amber-50/50 to-teal-50/40 rounded-3xl p-6 sm:p-7 border border-amber-300/60 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shadow-xs">
                  <Zap className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <span>⚡ 30-Second Fast-Grab / Memory Anchors</span>
                    <span className="text-[10px] font-bold bg-amber-200/70 text-amber-950 px-2 py-0.5 rounded-full uppercase">
                      Rapid Absorption
                    </span>
                  </h3>
                  <p className="text-xs text-slate-600">
                    Core mental anchors designed for 60-second visual retention before patient rounds and board exams.
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleToggleSpeech(fastGrabBullets.join('. '))}
                className="text-xs font-bold text-amber-900 hover:text-amber-950 bg-amber-100/90 hover:bg-amber-200 px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isSpeaking ? 'Mute' : 'Listen Bullets'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {fastGrabBullets.map((bullet, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl border transition-all text-xs leading-relaxed flex items-start gap-3 shadow-2xs ${
                    isHighlightMode
                      ? 'bg-yellow-100/90 border-yellow-300 text-slate-950 font-semibold'
                      : 'bg-white border-amber-200/70 text-slate-800'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="font-medium text-slate-900">{bullet}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Preclinical Learning Objectives */}
          <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-teal-700" />
              <span>Core Medical Objectives & Competencies</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {topic.learningObjectives.map((obj, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700 bg-white p-3 rounded-xl border border-slate-200/80">
                  <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed font-medium">{obj}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: DETAILS                                                 */}
      {/* ============================================================== */}
      {activeTab === 'details' && (
        <div className="space-y-7 animate-fadeIn">
          {/* Dedicated Anatomy Visuals & OINA Prompt Callout */}
          <div className="bg-gradient-to-r from-[#0F172A] via-[#0F172A] to-[#0B1120] p-5 rounded-2xl border border-[#1D4ED8]/50 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1D4ED8]/30 text-[#93C5FD] flex items-center justify-center font-black shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-sm font-extrabold text-white flex items-center gap-2 flex-wrap">
                  <span>Anatomy Visuals & OINA Picture Studio</span>
                  <span className="text-[10px] bg-[#1D4ED8]/40 text-[#BFDBFE] px-2 py-0.5 rounded-lg uppercase font-bold border border-[#3B82F6]/40">
                    Picture Atlas
                  </span>
                </h4>
                <p className="text-xs text-[#DBEAFE]/90">
                  Explore high-resolution anatomical pictures with pinch-to-zoom, muscle attachments (Origin, Insertion, Nerve, Action), and bone landmarks.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setActiveTab('visuals');
                if (!anatomyVisualsData && !anatomyVisualsLoading) {
                  fetchAnatomyVisuals();
                }
              }}
              className="px-4 py-2.5 min-h-[44px] bg-[#3B82F6] hover:bg-[#2563EB] text-[#0F172A] font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Launch Anatomy Visuals & OINA</span>
            </button>
          </div>

          {/* Primary Interactive Medical Diagram / Atlas Plate (Prominently at the top so students see the structure they are learning) */}
          {diagram && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-teal-600" />
                  <span>Interactive Anatomical Atlas Plate & Vector Model (See Structure)</span>
                </h3>
                <span className="text-[11px] text-teal-800 font-bold bg-teal-100 px-2.5 py-0.5 rounded-lg border border-teal-300">
                  🎯 Click Hotspots or Test Yourself Mode
                </span>
              </div>
              <MedicalDiagramViewer diagram={diagram} />
            </div>
          )}

          {/* Textbook Numbered Figure Plates */}
          {topic.figures && topic.figures.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-teal-700" />
                  <span>Textbook Figure Plates ({topic.figures.length})</span>
                </h3>
                <span className="text-xs text-slate-500 font-medium">Click figure plate to inspect high-resolution details</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {topic.figures.map(fig => (
                  <div
                    key={fig.id}
                    className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
                  >
                    {/* Figure Plate Card */}
                    <div
                      onClick={() => {
                        if (fig.diagramType) {
                          const matched = MEDICAL_DIAGRAMS.find(d => d.type === fig.diagramType);
                          if (matched) {
                            setSelectedDiagramId(matched.id);
                          }
                        }
                        setActiveTab('visuals');
                      }}
                      className="relative p-6 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col justify-between overflow-hidden cursor-pointer group min-h-[160px]"
                    >
                      <div className="flex items-center justify-between z-10">
                        <div className="bg-teal-500/20 text-teal-300 border border-teal-500/40 px-2.5 py-1 rounded-lg text-[10px] font-black tracking-wide">
                          {fig.figureNumber} · Anatomical Plate
                        </div>
                        <span className="text-[11px] font-bold text-teal-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          <span>Inspect in Atlas</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      <div className="my-auto py-3 z-10">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                          {fig.subtitle || 'Anatomical Architecture'}
                        </span>
                        <h4 className="text-sm font-black text-white group-hover:text-teal-300 transition-colors mt-0.5">
                          {fig.title}
                        </h4>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 z-10">
                        <span className="text-teal-400 font-semibold flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5" />
                          <span>Interactive Vector Hotspot Model Available</span>
                        </span>
                        <span className="text-slate-500 text-[10px]">Click to view</span>
                      </div>

                      <div className="absolute inset-0 bg-teal-500/0 group-hover:bg-teal-500/5 transition-colors pointer-events-none" />
                    </div>

                    {/* Figure details */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-teal-700 tracking-wider">
                          {fig.subtitle || 'Anatomical Schematic'}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                          {fig.title}
                        </h4>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {fig.caption}
                        </p>
                      </div>

                      {/* Callout tags */}
                      {fig.highYieldCallouts && fig.highYieldCallouts.length > 0 && (
                        <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1">
                          {fig.highYieldCallouts.map((co, cIdx) => (
                            <span
                              key={cIdx}
                              className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium"
                            >
                              • {co}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Preclinical Learning Objectives */}
          <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-teal-700" />
              <span>Core Medical Objectives & Competencies</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {topic.learningObjectives.map((obj, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700 bg-white p-3 rounded-xl border border-slate-200/80">
                  <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed font-medium">{obj}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Pathophysiology Cascade Flowchart */}
          {topic.pathophysiologyFlowchart && (
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-teal-600" />
                  <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                    {topic.pathophysiologyFlowchart.title}
                  </h3>
                </div>
                <span className="text-[10px] uppercase font-bold bg-teal-50 text-teal-800 px-2.5 py-1 rounded-full border border-teal-200/60">
                  Step-by-Step Cascade
                </span>
              </div>

              {/* Flowchart Steps */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 relative">
                {topic.pathophysiologyFlowchart.steps.map((st, sIdx) => (
                  <div
                    key={st.stepNumber}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col justify-between space-y-3 relative group hover:border-teal-500/60 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-mono text-xs font-black flex items-center justify-center">
                          {st.stepNumber}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Stage {sIdx + 1}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 leading-snug">
                        {st.trigger}
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                        {st.mechanism}
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-teal-50/70 border border-teal-200/60 text-[11px] text-teal-950 font-semibold leading-relaxed">
                      <span className="text-teal-700 font-bold block text-[10px] uppercase">Bedside Finding:</span>
                      {st.clinicalSign}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* High-Yield Differential Comparison Table */}
          {topic.comparisonTable && (
            <div className="bg-white rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-xs space-y-4 min-w-0 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <TableIcon className="w-5 h-5 text-teal-600 shrink-0" />
                  <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                    {topic.comparisonTable.title}
                  </h3>
                </div>
                <span className="text-[10px] uppercase font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full shrink-0">
                  Differential Matrix
                </span>
              </div>

              <div className="w-full max-w-full overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full min-w-[540px] text-left text-xs">
                  <thead className="bg-slate-900 text-white font-black text-[11px] uppercase tracking-wider">
                    <tr>
                      {topic.comparisonTable.headers.map((h, i) => (
                        <th key={i} className="py-3 px-4 first:rounded-tl-2xl last:rounded-tr-2xl">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {topic.comparisonTable.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className={rIdx % 2 === 0 ? 'bg-white hover:bg-slate-50/70' : 'bg-slate-50/50 hover:bg-slate-50'}
                      >
                        <td className="py-3 px-4 font-bold text-slate-900 border-r border-slate-100">
                          {row.entity}
                        </td>
                        {row.columns.map((col, cIdx) => (
                          <td key={cIdx} className="py-3 px-4 text-slate-700 leading-relaxed font-normal">
                            {col}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Clinical Case in Point (Vignette) */}
          {topic.clinicalVignette && (
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-md space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-teal-500/20 text-teal-400 border border-teal-500/40 flex items-center justify-center">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-teal-400">
                      Case in Point · Clinical Vignette
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      {topic.clinicalVignette.chiefComplaint}
                    </h3>
                  </div>
                </div>

                <span className="text-xs bg-slate-800 text-teal-300 px-3 py-1 rounded-full font-bold border border-slate-700">
                  {topic.clinicalVignette.patientAgeGender}
                </span>
              </div>

              <div className="bg-slate-900/80 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-3">
                <div className="text-xs text-slate-300 leading-relaxed">
                  <strong className="text-white block mb-1">Presentation & Physical Exam:</strong>
                  {topic.clinicalVignette.historyAndExam}
                </div>

                <div className="text-xs text-teal-200/90 leading-relaxed pt-2 border-t border-slate-800">
                  <strong className="text-teal-400 block mb-1">Clinical Findings:</strong>
                  {topic.clinicalVignette.findings}
                </div>
              </div>

              {/* Active Recall Diagnosis Reveal Button */}
              <div>
                {!revealedVignette ? (
                  <button
                    onClick={() => {
                      setRevealedVignette(true);
                      confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
                    }}
                    className="w-full py-3 bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                  >
                    <Eye className="w-4 h-4 text-slate-950" />
                    <span>Reveal Board Diagnosis & Pathophysiology Takeaway</span>
                  </button>
                ) : (
                  <div className="p-4 sm:p-5 rounded-2xl bg-teal-950/60 border border-teal-500/60 space-y-2 animate-fadeIn">
                    <div className="flex items-center justify-between text-xs font-black text-teal-400 uppercase tracking-wide">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4 text-teal-400" />
                        <span>USMLE / Board-Style High-Yield Takeaway:</span>
                      </span>
                      <button
                        onClick={() => setRevealedVignette(false)}
                        className="text-[11px] text-slate-400 hover:text-white underline cursor-pointer"
                      >
                        Hide
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm text-teal-100 leading-relaxed font-medium">
                      {topic.clinicalVignette.boardTakeaway}
                    </p>
                  </div>
                )}

                {onOpenAi && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAi(
                        `Guide me step-by-step through working up this clinical vignette using Socratic questions (do NOT spoil the final diagnosis immediately): "${topic.clinicalVignette!.patientAgeGender} presenting with ${topic.clinicalVignette!.chiefComplaint}. History & Exam: ${topic.clinicalVignette!.historyAndExam} Findings: ${topic.clinicalVignette!.findings}"`,
                        topic.title
                      )
                    }
                    className="w-full min-h-[44px] mt-2.5 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-teal-300 font-bold text-xs rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Brain className="w-4 h-4 text-teal-400" />
                    <span>Work Up & Discuss Case with Socratic AI Professor →</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Examiner Traps & Common Confusion Box */}
          {topic.examinerTraps && topic.examinerTraps.length > 0 && (
            <div className="bg-rose-50/70 border border-rose-300/80 rounded-3xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center font-black">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <h3 className="text-sm sm:text-base font-black text-rose-950 tracking-tight">
                  ⚠️ Board Examiner Traps & Classic Misconceptions
                </h3>
              </div>

              <div className="space-y-2.5">
                {topic.examinerTraps.map((trap, tIdx) => (
                  <div
                    key={tIdx}
                    className="p-3.5 rounded-2xl bg-white border border-rose-200/80 text-xs text-rose-950 leading-relaxed flex items-start gap-3 shadow-2xs font-medium"
                  >
                    <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">
                      !
                    </span>
                    <span>{trap}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Foundational Medical Concepts with Pearls */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-wider">
              Foundational Chapter Concepts ({(topic.keyConcepts || []).length})
            </h3>
            <div className="space-y-4">
              {(topic.keyConcepts || []).map((concept, idx) => {
                const isPearlRevealed = revealedPearls[idx];
                return (
                  <div key={idx} className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-3.5">
                    <h4 className="text-base font-black text-slate-900 flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-teal-50 text-teal-700 font-mono text-xs font-black flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span>{concept.title}</span>
                    </h4>

                    <p className={`text-xs sm:text-sm text-slate-700 leading-relaxed font-normal ${
                      isHighlightMode ? 'bg-yellow-100/60 p-2 rounded-xl text-slate-950 font-medium' : ''
                    }`}>
                      {concept.content}
                    </p>

                    {concept.clinicalPearl && (
                      <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200/80 flex items-start gap-3 text-xs text-amber-950 shadow-2xs">
                        <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-black text-amber-900 block mb-0.5">
                            Board & Clinical Pearl:
                          </strong>
                          <span className="leading-relaxed font-medium">{concept.clinicalPearl}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Clinical Vignette Correlations */}
          {topic.clinicalCorrelations && topic.clinicalCorrelations.length > 0 && (
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-3.5">
              <h3 className="text-xs font-black text-rose-800 uppercase tracking-wider flex items-center gap-2">
                <span>High-Yield Clinical Correlations & Vignette Hooks</span>
              </h3>
              <div className="space-y-2.5">
                {topic.clinicalCorrelations.map((corr, i) => (
                  <div key={i} className="p-3.5 rounded-2xl bg-rose-50/40 border border-rose-100 text-xs text-slate-800 leading-relaxed flex items-start gap-3">
                    <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 mt-1.5" />
                    <span className="font-medium">{corr}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* High-Yield Mnemonics */}
          {topic.mnemonics && topic.mnemonics.length > 0 && (
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <Brain className="w-5 h-5 text-teal-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Memory Anchors & Mnemonics
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {topic.mnemonics.map((mnem, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-1.5">
                    <div className="text-xs font-black text-amber-400 font-mono tracking-wide">
                      "{mnem.code}"
                    </div>
                    <div className="text-xs font-bold text-teal-300">
                      {mnem.expansion}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-normal">
                      {mnem.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: VISUALS (INTERACTIVE ATLAS & DIAGRAMS)                  */}
      {/* ============================================================== */}
      {activeTab === 'visuals' && (() => {
        const currentDiagram = MEDICAL_DIAGRAMS.find(d => d.id === selectedDiagramId) || data.diagram || MEDICAL_DIAGRAMS[0];

        // Filter diagrams by category
        const filteredDiagrams = MEDICAL_DIAGRAMS.filter(d => {
          if (atlasCategoryFilter === 'all') return true;
          if (atlasCategoryFilter === 'anatomy') return d.category.toLowerCase().includes('anatomy');
          if (atlasCategoryFilter === 'physiology') return d.category.toLowerCase().includes('physiology');
          if (atlasCategoryFilter === 'biochemistry') return d.category.toLowerCase().includes('biochemistry');
          if (atlasCategoryFilter === 'pharmacology') return d.category.toLowerCase().includes('pharmacology');
          if (atlasCategoryFilter === 'pathology') return d.category.toLowerCase().includes('pathology') || d.category.toLowerCase().includes('histology');
          if (atlasCategoryFilter === 'microbiology') return d.category.toLowerCase().includes('microbiology') || d.category.toLowerCase().includes('parasitology');
          return true;
        }).filter(d => {
          if (!atlasSearchTerm.trim()) return true;
          const term = atlasSearchTerm.toLowerCase();
          return d.title.toLowerCase().includes(term) || d.description.toLowerCase().includes(term);
        });

        const topicTitleLower = topic.title.toLowerCase();
        const default3DSystem =
          topicTitleLower.includes('plexus') || topicTitleLower.includes('nerve') || topicTitleLower.includes('neuro')
            ? 'nervous'
            : topicTitleLower.includes('clavicle') || topicTitleLower.includes('bone') || topicTitleLower.includes('femur') || topicTitleLower.includes('osteology')
            ? 'skeletal'
            : 'muscular';

        return (
          <div className="space-y-6 animate-fadeIn">
            {/* Interactive 3D Pinch-to-Zoom Human Body Atlas */}
            <Suspense
              fallback={
                <div className="min-h-[340px] rounded-3xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center text-white">
                  <div className="w-8 h-8 border-3 border-sky-400 border-t-transparent rounded-full animate-spin mb-3" />
                  <p className="text-xs font-semibold text-sky-200">Loading 3D Anatomy Atlas...</p>
                </div>
              }
            >
              <ThreeDAnatomyAtlas
                initialSystem={default3DSystem}
                onOpenAi={onOpenAi}
                compact
              />
            </Suspense>

            {/* Atlas Studio Header & Plate Switcher */}
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-7 border border-slate-800 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-500/40">
                      {currentDiagram.category}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      Plate {MEDICAL_DIAGRAMS.findIndex(d => d.id === currentDiagram.id) + 1} of {MEDICAL_DIAGRAMS.length}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    {currentDiagram.title}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
                    {currentDiagram.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onTakeQuiz(topic.subjectId, topic.id)}
                    className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-black rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Practice Quiz ({questionsCount} Qs)</span>
                  </button>
                </div>
              </div>

              {/* Atlas Plate Filter & Search Ribbon */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-teal-400" />
                    <span>Browse Anatomical &amp; Diagnostic Plate Catalog ({MEDICAL_DIAGRAMS.length} Plates):</span>
                  </div>

                  {/* Search filter */}
                  <input
                    type="text"
                    value={atlasSearchTerm}
                    onChange={e => setAtlasSearchTerm(e.target.value)}
                    placeholder="Search structures or plates..."
                    className="text-xs px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900 text-white placeholder-slate-500 outline-none focus:border-teal-400 w-full sm:w-56"
                  />
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
                  {[
                    { id: 'all', label: `All Plates (${MEDICAL_DIAGRAMS.length})` },
                    { id: 'anatomy', label: 'Gross Anatomy' },
                    { id: 'physiology', label: 'Physiology & ABG' },
                    { id: 'biochemistry', label: 'Biochemistry' },
                    { id: 'pharmacology', label: 'Pharmacology' },
                    { id: 'pathology', label: 'Pathology & Histology' },
                    { id: 'microbiology', label: 'Microbiology & Malaria' }
                  ].map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setAtlasCategoryFilter(cat.id)}
                      className={`px-3 py-1 rounded-lg shrink-0 font-bold transition-all cursor-pointer ${
                        atlasCategoryFilter === cat.id
                          ? 'bg-teal-500 text-slate-950 shadow-xs'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Plates Selector Carousel */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 pt-1 max-h-48 overflow-y-auto pr-1">
                  {filteredDiagrams.map(diag => {
                    const isSelected = diag.id === currentDiagram.id;
                    const isTopicNative = diag.id === topic.diagramId;

                    return (
                      <button
                        key={diag.id}
                        onClick={() => setSelectedDiagramId(diag.id)}
                        className={`p-2.5 rounded-xl text-left transition-all border flex flex-col justify-between group cursor-pointer ${
                          isSelected
                            ? 'bg-teal-950/80 border-teal-400 ring-2 ring-teal-500/40'
                            : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 hover:bg-slate-800/80'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[9px] font-mono font-bold text-teal-400">
                              {diag.type.toUpperCase().slice(0, 10)}
                            </span>
                            {isTopicNative && (
                              <span className="w-2 h-2 rounded-full bg-[#3B82F6]" title="Primary Module Plate" />
                            )}
                          </div>
                          <div className={`text-xs font-bold line-clamp-2 leading-tight ${isSelected ? 'text-white' : 'text-slate-200 group-hover:text-teal-300'}`}>
                            {diag.title}
                          </div>
                        </div>
                        <div className="mt-2 text-[10px] text-slate-400 font-medium flex items-center justify-between">
                          <span>{diag.labels.length} Landmarks</span>
                          {isSelected && <span className="text-teal-400 font-bold">Active</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Interactive Vector Model & Active Recall Mode */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-teal-700" />
                  <span>Interactive Anatomical Dissection Plate · {currentDiagram.title}</span>
                </h3>
                <span className="text-[11px] text-teal-800 font-bold bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
                  {currentDiagram.credit}
                </span>
              </div>

              {/* Render the core interactive diagram viewer */}
              <MedicalDiagramViewer diagram={currentDiagram} />
            </div>

            {/* Comprehensive Structure & Clinical Landmark Directory */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-slate-900 tracking-tight">
                    Anatomical & Pathological Structure Directory
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Click any landmark below or on the diagram pins above to inspect high-yield clinical correlations and board exam pearls.
                  </p>
                </div>
                <span className="text-xs font-bold bg-slate-100 text-slate-800 px-3 py-1 rounded-full">
                  {currentDiagram.labels.length} Identified Structures
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                {currentDiagram.labels.map((lbl, idx) => (
                  <div
                    key={lbl.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 hover:border-teal-500/60 transition-all flex flex-col justify-between space-y-2 group"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="w-6 h-6 rounded-full bg-slate-900 text-teal-300 font-mono text-xs font-black flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <h4 className="text-xs font-black text-slate-900 group-hover:text-teal-700 transition-colors">
                          {lbl.name}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed font-normal">
                        {lbl.description}
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-teal-50/80 border border-teal-200/60 text-[11px] text-teal-950 font-medium leading-relaxed">
                      <strong className="text-teal-800 font-bold block mb-0.5">Clinical & Board Exam Correlation:</strong>
                      {lbl.clinicalSignificance}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ============================================================== */}
      {/* DEEP DIVE AI MASTERCLASS (DETAILS TAB)                         */}
      {/* ============================================================== */}
      {activeTab === 'details' && (
        <div className="space-y-6 animate-fadeIn">
          {deepDiveLoading ? (
            <div className="bg-white rounded-3xl p-16 text-center border border-[#E2E8F0] shadow-sm space-y-4">
              <div className="w-12 h-12 border-4 border-[#1D4ED8] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-base font-bold text-slate-900">Generating Comprehensive AI Textbook Deep Dive...</p>
              <p className="text-xs text-slate-500">Synthesizing clinical correlations, molecular pathways, and board examiner traps.</p>
            </div>
          ) : deepDiveData ? (
            <div className="space-y-6">
              {/* Deep Dive Header Card */}
              <div className="bg-gradient-to-br from-[#0F172A] via-[#0F172A] to-[#0B1120] rounded-3xl p-6 sm:p-8 text-white border border-[#1D4ED8]/50 shadow-xl">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-1 bg-[#1D4ED8]/40 border border-[#3B82F6]/50 text-[#BFDBFE] text-xs font-black uppercase tracking-wider rounded-xl">
                      AI Textbook Masterclass
                    </span>
                    <span className="text-xs text-[#93C5FD] font-semibold">Exhaustive Preclinical Monograph</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight">{deepDiveData.title}</h2>
                  <p className="text-sm sm:text-base text-[#E6F2EB] leading-relaxed font-normal">
                    {deepDiveData.comprehensiveOverview}
                  </p>
                  <div className="pt-2 flex items-center gap-3 flex-wrap">
                    <button
                      onClick={() => handleToggleSpeech(deepDiveData.comprehensiveOverview + ' ' + (deepDiveData.subsections?.map((s:any) => s.subtitle + '. ' + s.content).join(' ') || ''))}
                      className="px-4 py-2.5 min-h-[44px] bg-[#1D4ED8] hover:bg-[#2563EB] text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{isSpeaking ? 'Stop Audio Narration' : 'Listen to Full Masterclass'}</span>
                    </button>
                    <button
                      onClick={fetchDeepDive}
                      className="px-4 py-2.5 min-h-[44px] bg-white/10 hover:bg-white/20 text-[#DBEAFE] font-bold text-xs rounded-xl transition-colors border border-[#3B82F6]/30 cursor-pointer"
                    >
                      Regenerate Deep Dive
                    </button>
                  </div>
                </div>
              </div>

              {/* OINA (Origin, Insertion, Innervation, Action) Master Plate */}
              {deepDiveData.oinaData && (
                <div className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white rounded-3xl p-6 sm:p-8 border border-[#1D4ED8]/50 shadow-xl space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-[#1D4ED8]/30 border border-[#3B82F6]/40 text-[#93C5FD] text-xs font-black uppercase tracking-wider rounded-xl">
                        Musculoskeletal OINA Master Plate
                      </span>
                    </div>
                    <Layers className="w-5 h-5 text-[#93C5FD]" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div className="bg-[#1F2C24] p-4 rounded-2xl border border-[#2E4035] space-y-1">
                      <span className="text-[11px] font-black text-[#93C5FD] uppercase tracking-wider">Origin</span>
                      <p className="text-slate-200 font-medium">{deepDiveData.oinaData.origin}</p>
                    </div>
                    <div className="bg-[#1F2C24] p-4 rounded-2xl border border-[#2E4035] space-y-1">
                      <span className="text-[11px] font-black text-[#93C5FD] uppercase tracking-wider">Insertion</span>
                      <p className="text-slate-200 font-medium">{deepDiveData.oinaData.insertion}</p>
                    </div>
                    <div className="bg-[#1F2C24] p-4 rounded-2xl border border-[#2E4035] space-y-1">
                      <span className="text-[11px] font-black text-[#E8B86D] uppercase tracking-wider">Innervation</span>
                      <p className="text-slate-200 font-medium">{deepDiveData.oinaData.innervation}</p>
                    </div>
                    <div className="bg-[#1F2C24] p-4 rounded-2xl border border-[#2E4035] space-y-1">
                      <span className="text-[11px] font-black text-[#E8B86D] uppercase tracking-wider">Action & Biomechanics</span>
                      <p className="text-slate-200 font-medium">{deepDiveData.oinaData.action}</p>
                    </div>
                  </div>
                  {deepDiveData.oinaData.bloodSupply && (
                    <div className="bg-[#233329] p-4 rounded-2xl border border-[#365341] flex items-center gap-3">
                      <Zap className="w-4 h-4 text-[#E8B86D] shrink-0" />
                      <div>
                        <span className="text-[10px] font-bold text-[#93C5FD] uppercase">Arterial Blood Supply: </span>
                        <span className="text-xs text-[#E6F2EB] font-semibold">{deepDiveData.oinaData.bloodSupply}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Biochemical Metabolic Pathway Table */}
              {deepDiveData.biochemicalPathway && deepDiveData.biochemicalPathway.length > 0 && (
                <div className="bg-white rounded-3xl p-4 sm:p-8 border border-slate-200 shadow-sm space-y-5 min-w-0 overflow-hidden">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 font-bold flex items-center justify-center shrink-0">
                      <TableIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900">Biochemical Metabolic Pathway & Enzymatic Cascade</h3>
                      <p className="text-xs text-slate-500">Step-by-step substrate conversion, enzymes, cofactors, and allosteric regulation.</p>
                    </div>
                  </div>
                  <div className="w-full max-w-full overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full min-w-[600px] text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-black text-slate-600 uppercase tracking-wider bg-slate-50">
                          <th className="p-3">Step</th>
                          <th className="p-3">Substrate</th>
                          <th className="p-3">Enzyme</th>
                          <th className="p-3">Product</th>
                          <th className="p-3">Cofactors / Energy</th>
                          <th className="p-3">Regulation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                        {deepDiveData.biochemicalPathway.map((p: any, pIdx: number) => (
                          <tr key={pIdx} className="hover:bg-slate-50/80 transition-colors">
                            <td className="p-3 font-bold text-teal-700">#{p.stepNumber || pIdx + 1}</td>
                            <td className="p-3 font-semibold text-slate-900">{p.substrate}</td>
                            <td className="p-3 font-mono text-xs bg-slate-100 rounded px-1">{p.enzyme}</td>
                            <td className="p-3 font-semibold text-teal-900">{p.product}</td>
                            <td className="p-3 text-slate-600">{p.cofactorsAndEnergy}</td>
                            <td className="p-3 text-amber-800 font-medium">{p.regulation}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Anatomical Diagram Annotations Card */}
              {deepDiveData.diagramAnnotations && deepDiveData.diagramAnnotations.length > 0 && (
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] font-bold flex items-center justify-center">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">{deepDiveData.diagramTitle || 'Anatomical Structure & Landmark Atlas'}</h3>
                      <p className="text-xs text-slate-500">Key structural landmarks, bony attachments, and clinical significance.</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {deepDiveData.diagramAnnotations.map((ann: any, aIdx: number) => (
                      <div key={aIdx} className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-[#1D4ED8] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                            {aIdx + 1}
                          </span>
                          <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">{ann.label}</h4>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium pl-7">{ann.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Subsections */}
              <div className="space-y-5">
                {deepDiveData.subsections?.map((sec: any, idx: number) => (
                  <div key={idx} className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] font-black text-xs flex items-center justify-center border border-[#1D4ED8]/25">
                        {idx + 1}
                      </div>
                      <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">{sec.subtitle}</h3>
                    </div>
                    <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal whitespace-pre-line">
                      {sec.content}
                    </p>
                    {sec.clinicalCorrelation && (
                      <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3">
                        <Stethoscope className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-black text-amber-900 uppercase tracking-wider">Clinical Pathology Correlation</h4>
                          <p className="text-xs sm:text-sm text-amber-950 mt-1 font-medium">{sec.clinicalCorrelation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Pathophysiology & Management Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Pathophysiology Flow */}
                {deepDiveData.pathophysiologySteps && deepDiveData.pathophysiologySteps.length > 0 && (
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                        <GitBranch className="w-4 h-4" />
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900">Pathophysiology Step-by-Step</h3>
                    </div>
                    <div className="space-y-3">
                      {deepDiveData.pathophysiologySteps.map((step: string, sIdx: number) => (
                        <div key={sIdx} className="flex items-start gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200/60">
                          <span className="w-5 h-5 rounded-full bg-teal-600 text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                            {sIdx + 1}
                          </span>
                          <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Board Examiner Traps */}
                {deepDiveData.boardExaminerTraps && deepDiveData.boardExaminerTraps.length > 0 && (
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900">Board Examiner Traps & Pitfalls</h3>
                    </div>
                    <div className="space-y-3">
                      {deepDiveData.boardExaminerTraps.map((trap: string, tIdx: number) => (
                        <div key={tIdx} className="flex items-start gap-3 p-3 bg-rose-50/60 rounded-2xl border border-rose-200/70">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-1" />
                          <p className="text-xs sm:text-sm text-rose-950 font-medium leading-relaxed">{trap}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* High-Yield Clinical Case Vignette */}
              {deepDiveData.highYieldCaseVignette && (
                <div className="bg-gradient-to-br from-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 border border-teal-500/40 shadow-xl space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-teal-500/20 border border-teal-400/40 text-teal-300 text-xs font-black uppercase tracking-wider rounded-xl">
                        High-Yield Board Clinical Vignette
                      </span>
                    </div>
                    <Stethoscope className="w-5 h-5 text-teal-400" />
                  </div>
                  <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 space-y-3">
                    <p className="text-xs font-bold text-teal-400 uppercase tracking-wider">Patient Presentation</p>
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
                      {deepDiveData.highYieldCaseVignette.presentation}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <p className="text-sm font-bold text-white">{deepDiveData.highYieldCaseVignette.question}</p>
                    <details className="group bg-teal-950/80 p-4 rounded-2xl border border-teal-800/80 cursor-pointer">
                      <summary className="text-xs font-black text-teal-300 uppercase tracking-wider select-none flex items-center justify-between">
                        <span>Reveal Board Examination Answer & Rationale</span>
                        <ChevronRight className="w-4 h-4 group-open:rotate-90 transition-transform" />
                      </summary>
                      <div className="mt-3 pt-3 border-t border-teal-800/60 text-xs sm:text-sm text-teal-100 font-medium leading-relaxed">
                        {deepDiveData.highYieldCaseVignette.answer}
                      </div>
                    </details>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 shadow-sm space-y-4">
              <p className="text-base font-bold text-slate-800">Failed to load Deep Dive Masterclass.</p>
              <button
                onClick={fetchDeepDive}
                className="px-4 py-2.5 min-h-[44px] bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      )}

      {/* Mnemonics & Memory Aids Tab View */}
      {activeTab === 'mnemonics' && (
        <div className="space-y-6 animate-fadeIn">
          {mnemonicsLoading ? (
            <div className="bg-white rounded-3xl p-16 text-center border border-[#E2E8F0] shadow-sm space-y-4">
              <div className="w-12 h-12 border-4 border-[#8C4A27] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-base font-bold text-slate-900">Crafting High-Yield Mnemonics & Memory Aids...</p>
              <p className="text-xs text-slate-500">Generating unforgettable acronyms for anatomy origins/insertions, nerve roots, and biochemical pathways.</p>
            </div>
          ) : mnemonicsData ? (
            <div className="space-y-6">
              {/* Mnemonics Hero Card */}
              <div className="bg-gradient-to-br from-[#3D2316] via-[#261812] to-[#1A1512] rounded-3xl p-6 sm:p-8 text-white border border-[#8C4A27]/40 shadow-xl">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-1 bg-[#8C4A27]/40 border border-[#C67B52]/50 text-[#F5D0BC] text-xs font-black uppercase tracking-wider rounded-xl">
                      High-Yield Memory Aids
                    </span>
                    <span className="text-xs text-[#E5B89F] font-semibold">Anatomy OINA & Biochemistry Mnemonics</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight">{mnemonicsData.topicTitle}</h2>
                  <div className="bg-white/10 p-5 rounded-2xl border border-[#C67B52]/40 space-y-2">
                    <span className="text-[11px] font-black text-[#E5B89F] uppercase tracking-widest">Catchy Core Mnemonic</span>
                    <p className="text-lg sm:text-2xl font-black text-[#FAF3E3] font-mono tracking-wide">
                      {mnemonicsData.catchyMnemonic}
                    </p>
                  </div>
                  <div className="pt-2 flex items-center gap-3">
                    <button
                      onClick={fetchMnemonics}
                      className="px-4 py-2.5 min-h-[44px] bg-[#8C4A27] hover:bg-[#9E5329] text-white font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Regenerate Mnemonics</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Acronym Breakdown Grid */}
              {mnemonicsData.breakdown && mnemonicsData.breakdown.length > 0 && (
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#FBF2EB] text-[#8C4A27] font-bold flex items-center justify-center">
                      <Bookmark className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">Letter-by-Letter Breakdown & Associations</h3>
                      <p className="text-xs text-slate-500">Unforgettable mnemonics specifically tailored for high-yield exam recall.</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {mnemonicsData.breakdown.map((item: any, bIdx: number) => (
                      <div key={bIdx} className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-4">
                        <span className="w-10 h-10 rounded-2xl bg-[#8C4A27] text-white font-black text-lg flex items-center justify-center shrink-0 shadow-sm">
                          {item.mnemonicLetter}
                        </span>
                        <div className="space-y-1">
                          <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">{item.term}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed font-medium">{item.explanation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Anatomy OINA & Biochemical Pathway Memory Hooks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {mnemonicsData.anatomyOINAHighYield && (
                  <div className="bg-gradient-to-br from-[#0F172A] to-[#0B1120] text-white rounded-3xl p-6 sm:p-7 border border-[#1D4ED8]/40 shadow-xl space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#1D4ED8]/30 text-[#93C5FD] flex items-center justify-center font-bold">
                        <Layers className="w-4 h-4" />
                      </div>
                      <h3 className="text-base font-extrabold text-white">Anatomy Origin, Insertion & Innervation Hook</h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#DBEAFE] font-medium leading-relaxed">
                      {mnemonicsData.anatomyOINAHighYield}
                    </p>
                  </div>
                )}

                {mnemonicsData.biochemicalPathwayMemory && (
                  <div className="bg-gradient-to-br from-[#0F172A] to-[#0B1120] text-white rounded-3xl p-6 sm:p-7 border border-[#1D4ED8]/40 shadow-xl space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#B45309]/25 text-[#F6C884] flex items-center justify-center font-bold">
                        <Zap className="w-4 h-4" />
                      </div>
                      <h3 className="text-base font-extrabold text-white">Biochemical Pathway & Rate-Limiting Hook</h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#DBEAFE] font-medium leading-relaxed">
                      {mnemonicsData.biochemicalPathwayMemory}
                    </p>
                  </div>
                )}
              </div>

              {/* Clinical Pearl */}
              {mnemonicsData.clinicalPearl && (
                <div className="bg-amber-50/80 border border-amber-300/80 rounded-3xl p-6 sm:p-7 flex items-start gap-4 shadow-sm">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shrink-0 shadow-sm">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-black text-amber-900 uppercase tracking-wider">Board Exam Clinical Pearl & Pitfall</h4>
                    <p className="text-xs sm:text-sm text-amber-950 font-semibold leading-relaxed">{mnemonicsData.clinicalPearl}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 shadow-sm space-y-4">
              <p className="text-base font-bold text-slate-800">Failed to load Mnemonics & Memory Aids.</p>
              <button
                onClick={fetchMnemonics}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      )}

      {/* Dedicated Anatomy Visuals & OINA Studio Panel (Visuals Tab) */}
      {activeTab === 'visuals' && (
        <div className="space-y-6 animate-fadeIn">
          {anatomyVisualsLoading ? (
            <div className="bg-white rounded-3xl p-16 text-center border border-[#E2E8F0] shadow-sm space-y-4">
              <div className="w-12 h-12 border-4 border-[#1D4ED8] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-base font-bold text-slate-900">Loading High-Resolution Anatomical Plate &amp; OINA...</p>
              <p className="text-xs text-slate-500">Preparing textbook osteology, muscle attachments, and innervation pathways.</p>
            </div>
          ) : anatomyVisualsData ? (
            <div className="space-y-6">
              {/* Header Hero Card */}
              <div className="bg-gradient-to-br from-[#0F172A] via-[#0F172A] to-[#0B1120] rounded-3xl p-6 sm:p-8 text-white border border-[#1D4ED8]/40 shadow-xl">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-1 bg-[#1D4ED8]/40 border border-[#3B82F6]/50 text-[#BFDBFE] text-xs font-black uppercase tracking-wider rounded-xl">
                      Anatomy Visuals &amp; OINA Studio
                    </span>
                    <span className="px-2.5 py-0.5 bg-[#1F2C24] text-[#DBEAFE] text-xs font-bold rounded-lg uppercase">
                      {anatomyVisualsData.category || 'Anatomical Structure'}
                    </span>
                    <span className="text-xs text-[#93C5FD] font-semibold">High-Resolution Textbook Plate</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight">{anatomyVisualsData.structureName}</h2>
                  <p className="text-sm sm:text-base text-[#E6F2EB] leading-relaxed font-normal">
                    {anatomyVisualsData.anatomicalOverview}
                  </p>
                  <div className="pt-2 flex items-center gap-3 flex-wrap">
                    <button
                      onClick={() => handleToggleSpeech(anatomyVisualsData.anatomicalOverview + ' ' + (anatomyVisualsData.oina ? `Origin: ${anatomyVisualsData.oina.origin}. Insertion: ${anatomyVisualsData.oina.insertion}. Nerve: ${anatomyVisualsData.oina.nerve}. Action: ${anatomyVisualsData.oina.action}` : ''))}
                      className="px-4 py-2.5 min-h-[44px] bg-[#1D4ED8] hover:bg-[#2563EB] text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{isSpeaking ? 'Stop Audio' : 'Listen to Anatomical Overview'}</span>
                    </button>
                    <button
                      onClick={fetchAnatomyVisuals}
                      className="px-4 py-2.5 min-h-[44px] bg-white/10 hover:bg-white/20 text-[#DBEAFE] font-bold text-xs rounded-xl transition-colors border border-[#3B82F6]/30 cursor-pointer flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Refresh OINA Notes</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* High-Resolution Medical Illustration Picture */}
              {(() => {
                const nameLower = `${anatomyVisualsData.structureName || ''} ${topic.title || ''}`.toLowerCase();
                const plate =
                  nameLower.includes('heart') || nameLower.includes('coronary') || nameLower.includes('cardiac')
                    ? ATLAS_PLATES.heart_coronary
                    : nameLower.includes('brachial')
                    ? ATLAS_PLATES.brachial_plexus
                    : nameLower.includes('femoral')
                    ? ATLAS_PLATES.femoral_triangle
                    : nameLower.includes('lung') || nameLower.includes('thorax') || nameLower.includes('respirat')
                    ? ATLAS_PLATES.lungs_thorax
                    : nameLower.includes('brain') || nameLower.includes('willis') || nameLower.includes('cranial')
                    ? ATLAS_PLATES.circle_of_willis
                    : nameLower.includes('nerve') || nameLower.includes('plexus') || nameLower.includes('neuro')
                    ? ATLAS_PLATES.nervous_anterior
                    : nameLower.includes('clavicle') || nameLower.includes('bone') || nameLower.includes('femur') || nameLower.includes('humerus') || nameLower.includes('osteolog')
                    ? ATLAS_PLATES.skeletal_anterior
                    : nameLower.includes('glute') || nameLower.includes('back') || nameLower.includes('trapez')
                    ? ATLAS_PLATES.muscular_posterior
                    : ATLAS_PLATES.muscular_anterior;

                return (
                  <div className="bg-white rounded-3xl p-4 sm:p-6 border border-[#E2E8F0] shadow-md space-y-3 min-w-0 overflow-hidden">
                    <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0] flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[#1D4ED8] shrink-0" />
                        <span className="text-xs font-black uppercase tracking-wider text-[#0F172A]">
                          {plate.title}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#475569] font-medium">
                        {plate.subtitle}
                      </span>
                    </div>
                    <div className="w-full flex items-center justify-center bg-white rounded-2xl p-2 max-h-[560px] overflow-hidden">
                      <img
                        src={plate.src}
                        alt={plate.title}
                        referrerPolicy="no-referrer"
                        className="max-h-[520px] w-auto object-contain rounded-xl"
                      />
                    </div>
                  </div>
                );
              })()}

              {/* Structured OINA (Origin, Insertion, Nerve, Action) Master Plate */}
              {anatomyVisualsData.oina && (
                <div className="bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0B1120] rounded-3xl p-6 sm:p-8 text-white border border-[#1D4ED8]/40 shadow-xl space-y-6">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-[#1D4ED8]/30 text-[#93C5FD] flex items-center justify-center font-black">
                        <Layers className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg sm:text-xl font-extrabold text-white">
                          OINA Musculoskeletal Master Plate: {anatomyVisualsData.oina.muscleName || anatomyVisualsData.structureName}
                        </h3>
                        <p className="text-xs text-[#BFDBFE]">Origin, Insertion, Innervation, Action, and Physical Examination Maneuver</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Origin (O) */}
                    <div className="bg-[#1E293B] p-5 rounded-2xl border border-[#1D4ED8]/50 space-y-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-xl bg-[#1D4ED8] text-white font-black text-sm flex items-center justify-center shadow-sm">
                          O
                        </span>
                        <h4 className="text-sm font-extrabold text-[#93C5FD] uppercase tracking-wider">Origin (Fixed Anchor)</h4>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed pl-10">
                        {anatomyVisualsData.oina.origin}
                      </p>
                    </div>

                    {/* Insertion (I) */}
                    <div className="bg-[#1E293B] p-5 rounded-2xl border border-emerald-500/40 space-y-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-xl bg-emerald-700 text-white font-black text-sm flex items-center justify-center shadow-sm">
                          I
                        </span>
                        <h4 className="text-sm font-extrabold text-emerald-300 uppercase tracking-wider">Insertion (Movable Leverage)</h4>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed pl-10">
                        {anatomyVisualsData.oina.insertion}
                      </p>
                    </div>

                    {/* Nerve (N) */}
                    <div className="bg-[#1E293B] p-5 rounded-2xl border border-amber-500/40 space-y-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-black text-sm flex items-center justify-center shadow-sm">
                          N
                        </span>
                        <h4 className="text-sm font-extrabold text-amber-300 uppercase tracking-wider">Nerve Innervation & Roots</h4>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed pl-10">
                        {anatomyVisualsData.oina.nerve}
                      </p>
                    </div>

                    {/* Action (A) */}
                    <div className="bg-[#1E293B] p-5 rounded-2xl border border-[#8C4A27]/50 space-y-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-xl bg-[#8C4A27] text-white font-black text-sm flex items-center justify-center shadow-sm">
                          A
                        </span>
                        <h4 className="text-sm font-extrabold text-[#E5B89F] uppercase tracking-wider">Action & Biomechanics</h4>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed pl-10">
                        {anatomyVisualsData.oina.action}
                      </p>
                    </div>
                  </div>

                  {/* Physical Examination Testing Maneuver & Arterial Supply */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                    {anatomyVisualsData.oina.clinicalTestingManeuver && (
                      <div className="bg-[#1E293B] p-4 rounded-2xl border border-[#1D4ED8]/70 flex items-start gap-3">
                        <Stethoscope className="w-5 h-5 text-[#93C5FD] shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <span className="text-[11px] font-black uppercase tracking-wider text-[#93C5FD]">
                            Manual Muscle Testing (MMT) & Clinical Exam
                          </span>
                          <p className="text-xs text-[#E6F2EB] font-medium leading-relaxed">
                            {anatomyVisualsData.oina.clinicalTestingManeuver}
                          </p>
                        </div>
                      </div>
                    )}

                    {anatomyVisualsData.oina.arterialSupply && (
                      <div className="bg-[#2D2118] p-4 rounded-2xl border border-[#8C4A27]/70 flex items-start gap-3">
                        <Zap className="w-5 h-5 text-[#E8B86D] shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <span className="text-[11px] font-black uppercase tracking-wider text-[#F6C884]">
                            Arterial Blood Supply & Collaterals
                          </span>
                          <p className="text-xs text-[#FAF3E3] font-medium leading-relaxed">
                            {anatomyVisualsData.oina.arterialSupply}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Bone Osteology & Landmarks Card */}
              {anatomyVisualsData.boneOsteology && anatomyVisualsData.boneOsteology.majorLandmarks && (
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-800 font-black flex items-center justify-center">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {anatomyVisualsData.boneOsteology.boneName || 'Bone Osteology & Structural Framework'}
                      </h3>
                      <p className="text-xs text-slate-500">{anatomyVisualsData.boneOsteology.classification || 'Skeletal Architecture'}</p>
                    </div>
                  </div>

                  {/* Major Landmarks Badges */}
                  <div className="space-y-2">
                    <span className="text-xs font-black text-slate-600 uppercase tracking-wider">Major Bony Landmarks & Impressions</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {anatomyVisualsData.boneOsteology.majorLandmarks.map((lm: string, idx: number) => (
                        <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 font-semibold flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span>{lm}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Ossification & Fracture Vulnerability */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {anatomyVisualsData.boneOsteology.ossification && (
                      <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200/80 space-y-1">
                        <span className="text-[11px] font-black text-amber-900 uppercase tracking-wider">Embryological Ossification Timeline</span>
                        <p className="text-xs text-amber-950 font-medium leading-relaxed">{anatomyVisualsData.boneOsteology.ossification}</p>
                      </div>
                    )}
                    {anatomyVisualsData.boneOsteology.fractureVulnerability && (
                      <div className="p-4 bg-rose-50/70 rounded-2xl border border-rose-200/80 space-y-1">
                        <span className="text-[11px] font-black text-rose-900 uppercase tracking-wider">Fracture Vulnerability & Biomechanics</span>
                        <p className="text-xs text-rose-950 font-medium leading-relaxed">{anatomyVisualsData.boneOsteology.fractureVulnerability}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Anatomical Landmark Directory */}
              {anatomyVisualsData.landmarks && anatomyVisualsData.landmarks.length > 0 && (
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] font-black flex items-center justify-center">
                      <Tag className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">Anatomical Landmark Directory & Clinical Correlation</h3>
                      <p className="text-xs text-slate-500">Key morphological features, nerve relations, and board-tested signs.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {anatomyVisualsData.landmarks.map((landmark: any, lIdx: number) => (
                      <div key={lIdx} className="p-4 bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-slate-900">{landmark.name}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[#EFF6FF] text-[#1E3A8A] uppercase">
                            {landmark.type}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 font-medium leading-relaxed">{landmark.description}</p>
                        {landmark.clinicalRelevance && (
                          <div className="pt-2 border-t border-[#E2E8F0] text-[11px] text-[#1E3A8A] font-semibold">
                            🩺 {landmark.clinicalRelevance}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* High-Yield Board Pearls */}
              {anatomyVisualsData.highYieldBoardPearls && anatomyVisualsData.highYieldBoardPearls.length > 0 && (
                <div className="bg-gradient-to-r from-[#FAF3E3] via-[#FAF3E3]/70 to-white border border-amber-300 rounded-3xl p-6 sm:p-7 space-y-3">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-600" />
                    <h4 className="text-sm font-black text-amber-950 uppercase tracking-wider">High-Yield Board Examination Pearls</h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {anatomyVisualsData.highYieldBoardPearls.map((pearl: string, pIdx: number) => (
                      <div key={pIdx} className="p-3.5 bg-white/95 rounded-2xl border border-amber-200/90 text-xs text-amber-950 font-medium leading-relaxed shadow-xs flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                          ★
                        </span>
                        <span>{pearl}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-16 text-center border border-[#E2E8F0] shadow-sm space-y-4">
              <p className="text-base font-bold text-slate-800">Failed to load Anatomy Visuals & OINA Studio.</p>
              <button
                onClick={fetchAnatomyVisuals}
                className="px-4 py-2.5 min-h-[44px] bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 4: QUIZ                                                    */}
      {/* ============================================================== */}
      {activeTab === 'quiz' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-teal-50 text-teal-800 font-bold text-xs rounded-xl border border-teal-200">
                  {subject.name} · Chapter {topic.order}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {questionsCount} Multiple Choice Questions
                </span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {topic.title} · Practice Quiz Runner
              </h2>
              <p className="text-xs text-slate-600">
                Board-style high-yield clinical vignettes and recall questions with instant step-by-step explanations.
              </p>
            </div>

            <button
              onClick={() => onTakeQuiz(subject.id, topic.id)}
              className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white font-black text-xs rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer shrink-0"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Start Quiz Arena ({questionsCount} Questions) →</span>
            </button>
          </div>

          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-600" />
                <span>Active Recall & Self-Testing Modes</span>
              </h3>
              <span className="text-xs font-bold text-teal-700 bg-teal-100 px-2.5 py-0.5 rounded-lg">
                +20 XP per Completed Quiz
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Test your mastery of <strong>{topic.title}</strong> using timed USMLE Step 1 vignettes, clinical reasoning paths, and instant explanation breakdowns.
            </p>
            <div className="pt-2">
              <button
                onClick={() => onTakeQuiz(subject.id, topic.id)}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Launch Quiz Arena Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* BOTTOM COMPLETION & TEST YOURSELF CTA                          */}
      {/* ============================================================== */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 rounded-3xl p-8 text-center text-white border border-slate-800 shadow-lg space-y-4">
        <span className="text-[10px] uppercase font-black tracking-widest text-teal-400 bg-teal-950/80 px-3 py-1 rounded-full border border-teal-800/60">
          Chapter Solidification
        </span>
        <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight">
          Ready to verify your mastery of {topic.title}?
        </h4>
        <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
          Test your diagnostic acumen with clinical vignettes, anatomical hot-spot questions, and short answers to earn XP and level up.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => onTakeQuiz(subject.id, topic.id)}
            className="px-8 py-3.5 bg-teal-400 hover:bg-teal-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow-md inline-flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <HelpCircle className="w-4 h-4 text-slate-950" />
            <span>Launch Chapter Quiz ({questionsCount} Questions) →</span>
          </button>

          {!isCompleted && (
            <button
              onClick={() => handleStatusChange('completed')}
              disabled={updatingStatus}
              className="px-5 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition-colors border border-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Mark Chapter Completed (+20 XP)</span>
            </button>
          )}
        </div>
      </div>

      <Suspense fallback={null}>
        {isAddImageOpen && (
          <AddImageModal
            isOpen={isAddImageOpen}
            onClose={() => setIsAddImageOpen(false)}
            topicId={topic.id}
            topicTitle={topic.title}
            onImageAdded={newImg => {
              setData(prev => {
                if (!prev) return prev;
                const updatedImages = [...(prev.topic.images || []), newImg];
                return {
                  ...prev,
                  topic: { ...prev.topic, images: updatedImages }
                };
              });
            }}
          />
        )}

        {viewingImage && (
          <MedicalImageViewerModal
            isOpen={!!viewingImage}
            onClose={() => setViewingImage(null)}
            imageUrl={viewingImage.url}
            title={viewingImage.title}
            caption={viewingImage.caption}
            category={viewingImage.category}
          />
        )}

        {isPdfModalOpen && (
          <PdfStudyCenterModal
            isOpen={isPdfModalOpen}
            onClose={() => setIsPdfModalOpen(false)}
            onOpenGeneratedTopic={() => {
              window.location.reload();
            }}
            onLaunchQuizOnPdf={(sId, tId) => {
              onTakeQuiz(sId, tId);
            }}
          />
        )}
      </Suspense>

      {/* Offline Medical Study Library Modal */}
      {showOfflineLibraryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="w-full max-w-xl rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-900 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Offline Medical Library
                  </h3>
                  <p className="text-xs text-slate-500">
                    {cachedTopicsList.length} topic{cachedTopicsList.length === 1 ? '' : 's'} stored in Service Worker & local cache
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowOfflineLibraryModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto space-y-2.5 pr-1">
              <div className="bg-teal-50/80 border border-teal-200/80 rounded-2xl p-3 text-xs text-teal-900 flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Full Offline Accessibility</p>
                  <p className="text-teal-800/90 text-[11px] mt-0.5">
                    All listed topics and their high-yield SVG anatomy diagrams, OINA plates, and textbook notes can be reviewed anytime without wifi or cellular data.
                  </p>
                </div>
              </div>

              {cachedTopicsList.length === 0 ? (
                <div className="text-center py-12 text-slate-400 space-y-2">
                  <WifiOff className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-sm font-bold text-slate-600">No Offline Topics Yet</p>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    Open any topic or tap "Save Offline" in the top bar to cache it into your offline medical library.
                  </p>
                </div>
              ) : (
                cachedTopicsList.map(item => (
                  <div
                    key={item.topicId}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      item.topicId === topicId
                        ? 'bg-teal-50/50 border-teal-300 ring-2 ring-teal-400/20'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {item.topicTitle}
                        </span>
                        {item.topicId === topicId && (
                          <span className="text-[10px] bg-teal-600 text-white px-2 py-0.5 rounded-md font-bold">
                            Current Topic
                          </span>
                        )}
                        {item.hasAnatomyVisuals && (
                          <span className="text-[10px] bg-[#EFF6FF] text-[#1E3A8A] border border-[#1D4ED8]/25 px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                            <Layers className="w-3 h-3 text-[#1D4ED8]" />
                            Anatomy Visuals
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                        <span>{item.subjectName || 'Preclinical'}</span>
                        <span>•</span>
                        <span>Cached: {new Date(item.cachedAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.topicId !== topicId && (
                        <button
                          onClick={() => {
                            setShowOfflineLibraryModal(false);
                            // Navigate to topic by calling window hash or triggering topic selection
                            window.location.hash = `#topic-${item.topicId}`;
                            window.location.reload();
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          Review Offline →
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <span>Service Worker Cache Active</span>
              <button
                onClick={() => setShowOfflineLibraryModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
