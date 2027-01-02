import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  Upload,
  FileText,
  BookOpen,
  Sparkles,
  HelpCircle,
  Eye,
  Maximize2,
  Minimize2,
  Search,
  CheckCircle,
  Download,
  Trash2,
  Plus,
  RefreshCw,
  FolderOpen,
  ZoomIn,
  ZoomOut,
  ChevronRight,
  Flame,
  Zap,
  Bookmark,
  Check,
  X,
  Image as ImageIcon,
  Clock,
  Play,
  Pause,
  MessageSquare,
  Send,
  Brain,
  AlertCircle,
  Lightbulb,
  Award,
  Quote
} from 'lucide-react';
import {
  ACCEPTED_FILE_INPUT_ATTR,
  extractDocumentContent,
  fileToBase64,
  formatFileSize,
  getMimeTypeForFile,
  getUnsupportedFileMessage,
  isImageFile,
  sanitizeFriendlyFileError
} from '../services/pdfService.ts';
import {
  loadPersistedStudyFiles,
  savePersistedStudyFiles
} from '../services/studyFilesStorage.ts';
import { MedicalImageViewerModal } from '../components/MedicalImageViewerModal.tsx';
import confetti from 'canvas-confetti';
import { usePomodoro } from '../context/PomodoroContext.tsx';
import { apiUrl, resolvePublicUrl } from '../utils/api.ts';

export interface StudyFile {
  id: string;
  name: string;
  size: string;
  pageCount: number;
  uploadedAt: string;
  mimeType?: string;
  blobUrl?: string;
  blobUrls?: string[];
  text: string;
  summary: string;
  learningObjectives: string[];
  keyConcepts: Array<{ title: string; content: string; clinicalPearl: string }>;
  clinicalCorrelations: string[];
  mnemonics: Array<{ code: string; expansion: string; explanation: string }>;
  practiceQuestions: Array<{
    title: string;
    type: 'mcq' | 'short_answer';
    question: string;
    options?: string[];
    correctAnswerIndex?: number;
    shortAnswerKeywords?: string[];
    modelAnswer?: string;
    explanation: string;
    clinicalPearl: string;
    sourceSection?: string;
  }>;
  flashcards?: Array<{ front: string; back: string; mnemonic?: string }>;
  atlasExhibits?: Array<{ title: string; imageUrl: string; description: string; pinnedStructures: string[] }>;
  userNotes?: string;
  images?: Array<{ url: string; title: string; caption?: string }>;
  readerSource?: 'gemini-multimodal' | 'gemini-text' | 'raw-fallback';
  standardsApplied?: string[];
}

const SAMPLE_FILES: StudyFile[] = [
  {
    id: 'sample-cardio-notes',
    name: 'USMLE Rapid Review — Cardiac Hemodynamics & Coronary Circulation.pdf',
    size: '1.4 MB',
    pageCount: 14,
    uploadedAt: 'Today, 8:30 AM',
    mimeType: 'application/pdf',
    text: `CARDIAC CYCLE, CORONARY ANATOMY & HEMODYNAMICS\n\n1. Coronary Blood Flow:\nThe left anterior descending (LAD) artery supplies the anterior 2/3 of the interventricular septum, anterior LV wall, and cardiac apex. Occlusion produces anterior wall myocardial infarction and leads V1-V4 ST elevation. The right coronary artery (RCA) supplies the posterior descending artery (PDA) in 85% of people (right-dominant circulation) and gives branches to the AV node (90%) and SA node (60%). Occlusion produces inferior STEMI in leads II, III, and aVF with high risk of bradyarrhythmias.\n\n2. Pressure-Volume Loops:\n- Phase 1: Isovolumetric contraction (mitral valve closure to aortic valve opening; volume constant, pressure spikes).\n- Phase 2: Rapid ventricular ejection.\n- Phase 3: Isovolumetric relaxation (aortic valve closure to mitral opening; volume constant, pressure falls).\n- Phase 4: Ventricular filling.\n\n3. Auscultation & Murmurs:\n- Aortic Stenosis: Crescendo-decrescendo systolic murmur at right 2nd intercostal space, radiating to carotids. Associated with parvus et tardus pulse.\n- Mitral Regurgitation: Holosystolic blowing murmur at apex radiating to axilla.\n- Aortic Regurgitation: Early decrescendo diastolic murmur with wide pulse pressure and bounding pulses.`,
    summary:
      'High-yield preclinical review of coronary arterial territories, cardiac pressure-volume relationship, and heart murmurs for USMLE Step 1 and MBBS exams.',
    learningObjectives: [
      'Contrast LAD vs RCA arterial supply territories and identify ECG STEMI localization.',
      'Analyze ventricular pressure-volume loops during preload and afterload modifications.',
      'Differentiate systolic vs diastolic cardiac murmurs based on auscultation landmarks.'
    ],
    keyConcepts: [
      {
        title: 'Coronary Circulation & Dominance',
        content:
          'Left Anterior Descending (LAD) supplies anterior LV wall and apex. Right Coronary Artery (RCA) supplies SA node (60%), AV node (90%), and inferior wall in right-dominant hearts.',
        clinicalPearl:
          'Inferior STEMI (leads II, III, aVF) originates from RCA occlusion; never give nitrates if right ventricular involvement (V4R) is present due to profound hypotension.'
      },
      {
        title: 'Pressure-Volume Loop Phases',
        content:
          'Isovolumetric contraction begins with mitral closure (S1) and ends with aortic valve opening. Isovolumetric relaxation begins with aortic valve closure (S2).',
        clinicalPearl:
          'Aortic stenosis shifts the loop rightward and upward with marked increase in peak systolic pressure.'
      }
    ],
    clinicalCorrelations: [
      'Acute myocardial infarction presenting with reciprocal ST depressions and cardiac enzyme release (troponin I & T).',
      'Cardiogenic shock management requiring inotropes and preload maintenance.'
    ],
    mnemonics: [
      {
        code: 'RCA-INF',
        expansion: 'Right Coronary = Inferior STEMI = Leads II, III, aVF',
        explanation: 'Memory anchor for rapid ECG infarct vessel localization.'
      }
    ],
    practiceQuestions: [
      {
        title: 'ECG Localization & Coronary Occlusion',
        type: 'mcq',
        question:
          'A 58-year-old male presents to the emergency department with acute retrosternal chest pressure. An ECG reveals 3-mm ST elevation in leads II, III, and aVF with PR prolongation. Which coronary artery is most likely occluded?',
        options: [
          'Left Anterior Descending (LAD) artery',
          'Right Coronary Artery (RCA)',
          'Left Circumflex (LCx) artery',
          'Left Main Coronary trunk'
        ],
        correctAnswerIndex: 1,
        explanation:
          'Leads II, III, and aVF inspect the inferior myocardial wall, supplied by the Right Coronary Artery (RCA). RCA branches also supply the AV node, explaining the PR prolongation and heart block.',
        clinicalPearl: 'Inferior STEMI = RCA occlusion. Look for bradycardia and AV nodal conduction blocks.'
      },
      {
        title: 'Pressure Volume Loop Identification',
        type: 'mcq',
        question:
          'During which phase of the cardiac ventricular cycle does the mitral valve close while the aortic valve remains closed?',
        options: [
          'Isovolumetric relaxation',
          'Rapid ventricular ejection',
          'Isovolumetric contraction',
          'Diastolic ventricular filling'
        ],
        correctAnswerIndex: 2,
        explanation:
          'Isovolumetric contraction is the phase between mitral valve closure (S1) and aortic valve opening. Ventricular volume remains constant while ventricular pressure rises steeply.',
        clinicalPearl: 'The first heart sound (S1) marks the onset of isovolumetric contraction.'
      }
    ],
    images: [
      {
        url: resolvePublicUrl('/atlas/heart_coronary.jpg'),
        title: 'Coronary Arterial Territories & Cardiac Chambers',
        caption: 'Anatomical plate of LAD, LCx, and RCA territories corresponding to 12-lead ECG localization.'
      }
    ],
    flashcards: [
      {
        front: 'Which coronary artery supplies the inferior myocardial wall and AV node?',
        back: 'Right Coronary Artery (RCA)',
        mnemonic: 'RCA-INF: Right Coronary = Inferior STEMI'
      },
      {
        front: 'During which phase of the cardiac cycle is ventricular volume constant while pressure spikes?',
        back: 'Isovolumetric Contraction (mitral valve closure to aortic valve opening)',
        mnemonic: 'S1 marks onset'
      },
      {
        front: 'What murmur is characterized by a crescendo-decrescendo systolic ejection murmur at the right 2nd ICS radiating to the carotids?',
        back: 'Aortic Stenosis',
        mnemonic: 'Parvus et tardus pulse'
      }
    ],
    atlasExhibits: [
      {
        title: 'Coronary Arterial Territories & ECG Localization',
        imageUrl: resolvePublicUrl('/atlas/heart_coronary.jpg'),
        description:
          'Detailed anatomical plate of LAD, RCA, and circumflex arteries with corresponding 12-lead ECG infarct zones.',
        pinnedStructures: ['Left Anterior Descending (LAD)', 'Right Coronary Artery (RCA)', 'Posterior Descending Artery (PDA)', 'SA Nodal Branch']
      },
      {
        title: 'Thoracic Mediastinum & Great Vessels',
        imageUrl: resolvePublicUrl('/atlas/lungs_thorax.jpg'),
        description:
          'Thoracic relationships surrounding the pericardial sac, aortic arch, pulmonary trunk, and bronchial tree.',
        pinnedStructures: ['Aortic Arch', 'Pulmonary Trunk', 'Left Main Bronchus', 'Pericardial Reflection']
      }
    ]
  },
  {
    id: 'sample-anatomy-brachial',
    name: 'Clinical Neuroanatomy — Brachial Plexus & Upper Extremity Injuries.pdf',
    size: '2.1 MB',
    pageCount: 18,
    uploadedAt: 'Yesterday',
    mimeType: 'application/pdf',
    text: `BRACHIAL PLEXUS ANATOMY & CLINICAL DEFICITS\n\nRoots: C5, C6, C7, C8, T1 emerge between the anterior and middle scalene muscles.\nTrunks: Upper (C5-C6), Middle (C7), Lower (C8-T1).\nDivisions: 3 Anterior, 3 Posterior.\nCords: Lateral, Posterior, Medial (named relative to the axillary artery).\n\nTerminal Branches:\n1. Musculocutaneous (C5-C7): Biceps brachii, coracobrachialis, brachialis. Sensory to lateral forearm.\n2. Axillary (C5-C6): Deltoid and teres minor. Sensory over lateral shoulder. Injured in surgical neck fracture of humerus or anterior shoulder dislocation.\n3. Radial (C5-T1): Extensor muscles of arm and forearm. Sensory to posterior arm and dorsal web space of hand. Midshaft humerus fracture leads to wrist drop.\n4. Median (C5-T1): Pronators, finger flexors, thenar muscles. Supracondylar humerus fracture or carpal tunnel syndrome (Ape hand).\n5. Ulnar (C8-T1): Intrinsic hand muscles, hypothenar muscles. Medial epicondyle fracture or hook of hamate fracture (Claw hand).`,
    summary:
      'Comprehensive anatomical and board-tested clinical summary of the brachial plexus roots, trunks, cords, and peripheral nerve deficits.',
    learningObjectives: [
      'Trace root contributions from C5 through T1 into peripheral motor nerves.',
      'Map humeral fracture locations to their specific nerve injuries (surgical neck, midshaft, supracondylar).',
      'Diagnose Erb-Duchenne palsy (upper trunk) vs Klumpke palsy (lower trunk).'
    ],
    keyConcepts: [
      {
        title: 'Humeral Fracture Rules',
        content:
          'Surgical neck = Axillary nerve. Midshaft = Radial nerve. Supracondylar = Median nerve. Medial epicondyle = Ulnar nerve.',
        clinicalPearl:
          'Midshaft humeral fracture damages radial nerve in the radial groove, causing wrist drop and loss of sensation over dorsal first web space.'
      }
    ],
    clinicalCorrelations: [
      "Erb-Duchenne palsy (C5-C6): Waiter's tip deformity caused by lateral traction during delivery.",
      'Klumpke palsy (C8-T1): Total claw hand from upward traction on arm (grabbing a branch while falling).'
    ],
    mnemonics: [
      {
        code: 'ARM',
        expansion: 'Axillary = Surgical neck, Radial = Midshaft, Median = Supracondylar',
        explanation: 'Humeral fractures from proximal to distal damage nerves in order: A-R-M.'
      }
    ],
    practiceQuestions: [
      {
        title: 'Humeral Fracture Neuropathy',
        type: 'mcq',
        question:
          'A 24-year-old bicyclist falls onto an outstretched arm and sustains a displaced midshaft humeral fracture. Physical exam reveals inability to extend the wrist and numbness over the dorsal first web space. Which nerve is injured?',
        options: [
          'Axillary nerve',
          'Musculocutaneous nerve',
          'Radial nerve',
          'Median nerve'
        ],
        correctAnswerIndex: 2,
        explanation:
          'The radial nerve courses directly against the midshaft of the humerus in the radial (spiral) groove. Fractures here cause wrist drop and loss of dorsal hand sensation.',
        clinicalPearl: 'Midshaft humerus = Radial nerve injury = Wrist drop.'
      }
    ],
    images: [
      {
        url: resolvePublicUrl('/atlas/brachial_plexus.jpg'),
        title: 'Brachial Plexus Roots, Trunks, Cords & Branches',
        caption: 'Anatomical exposure of anterior rami C5-T1 emerging between scalene muscles into upper, middle, and lower trunks.'
      }
    ],
    atlasExhibits: [
      {
        title: 'Brachial Plexus Nerve Pathways',
        imageUrl: resolvePublicUrl('/atlas/brachial_plexus.jpg'),
        description: 'Roots (C5-T1), trunks, divisions, cords, and terminal branches relative to the axillary artery.',
        pinnedStructures: ['Upper Trunk (C5-C6)', 'Posterior Cord', 'Radial Nerve', 'Axillary Artery']
      }
    ]
  },
  {
    id: 'sample-path-necrosis',
    name: 'Robbins Pathology Atlas — Morphological Patterns of Tissue Necrosis.pdf',
    size: '1.9 MB',
    pageCount: 12,
    uploadedAt: 'Yesterday',
    mimeType: 'application/pdf',
    text: `CELLULAR INJURY & THE SIX PATTERNS OF TISSUE NECROSIS\n\n1. Coagulative Necrosis:\nPreservation of tissue architecture with eosinophilic "ghost cells" and lost nuclei. Caused by acute ischemia in all solid organs (heart, kidney, spleen) EXCEPT the brain!\n\n2. Liquefactive Necrosis:\nEnzymatic digestion of dead tissue into a viscous liquid mass (pus). Classic in ischemic brain infarcts (cerebral stroke) and pyogenic bacterial abscesses.\n\n3. Caseous Necrosis:\nYellow-white "cheesy" friable appearance. Granulomatous inflammation with amorphous granular debris and Langhans multinucleated giant cells. Pathognomonic for Mycobacterium tuberculosis and systemic fungi.\n\n4. Fat Necrosis:\nActivated lipases release free fatty acids that complex with calcium to form chalky-white calcium soaps (saponification). Classic in acute pancreatitis and traumatic breast fat injury.\n\n5. Fibrinoid Necrosis:\nImmune complex and fibrin deposition yielding bright pink smudgy arterial walls in malignant hypertension and Polyarteritis Nodosa (PAN).\n\n6. Gangrenous Necrosis:\nDry coagulative necrosis vs wet liquefactive bacterial superinfection of lower extremities in peripheral vascular disease and diabetes.`,
    summary:
      'High-yield Robbins & Cotran histopathology review of reversible vs irreversible cell injury and the six hallmark patterns of tissue necrosis.',
    learningObjectives: [
      'Differentiate coagulative necrosis in solid organs vs liquefactive necrosis in the brain.',
      'Identify histopathological hallmarks of caseous granulomas in tuberculosis.',
      'Explain the mechanism of calcium saponification in acute pancreatitis fat necrosis.'
    ],
    keyConcepts: [
      {
        title: 'The Brain Stroke Exception',
        content:
          'Ischemic infarction of all solid organs produces coagulative necrosis. The brain is the solitary exception: cerebral ischemia produces liquefactive necrosis due to rich lipid content and microglial hydrolytic enzymes.',
        clinicalPearl: 'Do not confuse myocardial infarction (coagulative) with cerebral stroke (liquefactive)!'
      },
      {
        title: 'Fat Necrosis & Saponification',
        content:
          'Pancreatic lipases liquefy peripancreatic adipocytes; liberated fatty acids combine with calcium to form insoluble calcium soaps.',
        clinicalPearl: 'Saponification consumes circulating ionized calcium, producing severe hypocalcemia in severe acute pancreatitis.'
      }
    ],
    clinicalCorrelations: [
      'Serum troponin I and CK-MB release following myocardial cell membrane rupture.',
      'Tuberculous Ghon complex on chest radiograph showing caseous hilar lymphadenopathy.'
    ],
    mnemonics: [
      {
        code: 'BAX Bakes Holes',
        expansion: 'BAX and BAK are pro-apoptotic; Bcl-2 keeps mitochondrial membranes intact',
        explanation: 'Molecular gatekeepers of the intrinsic mitochondrial apoptotic pathway.'
      }
    ],
    practiceQuestions: [
      {
        title: 'Histological Pattern Recognition',
        type: 'mcq',
        question:
          'A 64-year-old male dies following an acute thrombotic ischemic stroke of the middle cerebral artery. An autopsy of the brain reveals tissue softening and cystic cavitation. What pattern of necrosis is present?',
        options: [
          'Coagulative necrosis',
          'Liquefactive necrosis',
          'Caseous necrosis',
          'Fat necrosis'
        ],
        correctAnswerIndex: 1,
        explanation:
          'Ischemic brain infarcts uniquely produce liquefactive necrosis due to the high lipid content of cerebral tissue and release of hydrolytic lysosomal enzymes from microglia and neutrophils.',
        clinicalPearl: 'Brain infarction = Liquefactive necrosis. Solid organ infarction = Coagulative necrosis.'
      }
    ],
    images: [
      {
        url: resolvePublicUrl('/atlas/circle_of_willis.jpg'),
        title: 'Cerebral Vasculature & Ischemic Liquefactive Stroke Territory',
        caption: 'Circle of Willis and middle cerebral artery distribution responsible for cerebral infarction.'
      }
    ],
    atlasExhibits: [
      {
        title: 'Circle of Willis & Cerebral Infarction',
        imageUrl: resolvePublicUrl('/atlas/circle_of_willis.jpg'),
        description: 'Vascular anastomoses of the cerebral circulation where MCA occlusion induces liquefactive necrosis.',
        pinnedStructures: ['Middle Cerebral Artery (MCA)', 'Anterior Communicating Artery', 'Internal Carotid Artery', 'Basilar Artery']
      }
    ]
  }
];

export const FilesReaderView: React.FC<{
  onLaunchQuizFromTopic?: (subjectId: string, topicId: string) => void;
}> = () => {
  const { user, awardXp } = useAuth();
  const pomodoro = usePomodoro();

  // Library of study files (persisted in IndexedDB with localStorage fallback)
  const [studyFiles, setStudyFiles] = useState<StudyFile[]>(SAMPLE_FILES);
  const hasHydratedRef = useRef(false);

  const [activeFileId, setActiveFileId] = useState<string>(SAMPLE_FILES[0].id);
  const [activeTab, setActiveTab] = useState<
    'reader' | 'notes' | 'quiz' | 'ai_tutor' | 'search' | 'personal_notes' | 'flashcards' | 'atlas'
  >('reader');
  const [mobileReaderPane, setMobileReaderPane] = useState<'reading' | 'companion'>('reading');

  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [highlightedText, setHighlightedText] = useState<string>('');

  const [aiCompanionData, setAiCompanionData] = useState<{
    title: string;
    region?: string;
    description: string;
    pinnedStructures: string[];
    imageUrl: string;
    clinicalCorrelation?: string;
  } | null>(null);
  const [isScanningAnatomy, setIsScanningAnatomy] = useState(false);
  const [lastScannedText, setLastScannedText] = useState('');

  // Upload State
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reading Options
  const [readerDisplayMode, setReaderDisplayMode] = useState<'formatted' | 'native'>('formatted');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [readingTheme, setReadingTheme] = useState<'clean' | 'sepia' | 'dark'>('clean');
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');

  // Paste Modal State
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteContent, setPasteContent] = useState('');

  // Document Search
  const [searchQuery, setSearchQuery] = useState('');

  // Quiz State
  const [quizAnswers, setQuizAnswers] = useState<{ [idx: number]: number }>({});
  const [shortAnswers, setShortAnswers] = useState<{ [idx: number]: string }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [questionCountOpt, setQuestionCountOpt] = useState<3 | 5 | 8>(5);
  const [questionStyleOpt, setQuestionStyleOpt] = useState<'mix' | 'mcq' | 'short_answer'>('mix');
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [questionGenError, setQuestionGenError] = useState<string | null>(null);

  // Interactive File Questioner & Q&A Tutor State
  const [tutorSubMode, setTutorSubMode] = useState<'viva' | 'chat'>('viva');
  const [vivaDifficulty, setVivaDifficulty] = useState<'foundational' | 'challenging' | 'board_level'>('challenging');
  const [vivaFocusExcerpt, setVivaFocusExcerpt] = useState('');
  const [currentVivaQuestion, setCurrentVivaQuestion] = useState<{
    question: string;
    topicTag?: string;
    sourceQuoteFromFile?: string;
    hint?: string;
    clinicalRelevance?: string;
    expectedKeyPoints?: string[];
  } | null>(null);
  const [vivaStudentAnswer, setVivaStudentAnswer] = useState('');
  const [vivaShowHint, setVivaShowHint] = useState(false);
  const [vivaShowSource, setVivaShowSource] = useState(false);
  const [vivaEvaluation, setVivaEvaluation] = useState<{
    score: number;
    verdict: string;
    whatWasCorrect: string;
    missingMedicalKeywords: string[];
    modelTextbookAnswer: string;
    fileEvidenceQuote: string;
    examinerFeedback: string;
    xpAwarded?: number;
  } | null>(null);
  const [vivaHistory, setVivaHistory] = useState<string[]>([]);
  const [vivaStats, setVivaStats] = useState({ answered: 0, totalScore: 0 });
  const [isLoadingViva, setIsLoadingViva] = useState(false);
  const [vivaError, setVivaError] = useState<string | null>(null);

  const [chatHistoryByFile, setChatHistoryByFile] = useState<
    Record<string, Array<{ role: 'user' | 'assistant'; content: string }>>
  >({});
  const [chatInput, setChatInput] = useState('');
  const [chatFocusExcerpt, setChatFocusExcerpt] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [readerNotice, setReaderNotice] = useState<string | null>(null);

  // Lightbox Image
  const [inspectImage, setInspectImage] = useState<{ url: string; title: string; caption?: string } | null>(null);

  // Hydrate persisted study files from IndexedDB once on mount
  useEffect(() => {
    let active = true;
    loadPersistedStudyFiles<StudyFile>().then(loaded => {
      if (!active) return;
      if (Array.isArray(loaded) && loaded.length > 0) {
        setStudyFiles(loaded);
        setActiveFileId(prevId => (loaded.some(f => f.id === prevId) ? prevId : loaded[0].id));
      }
      hasHydratedRef.current = true;
    });
    return () => {
      active = false;
    };
  }, []);

  // Save to IndexedDB whenever files change after hydration
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    savePersistedStudyFiles(studyFiles).catch(err => {
      console.warn('Failed persisting study files:', err);
    });
  }, [studyFiles]);

  const activeFile = studyFiles.find(f => f.id === activeFileId) || studyFiles[0] || SAMPLE_FILES[0];

  const scanAnatomyWithAI = async (textToScan?: string) => {
    const activeText = textToScan || highlightedText || activeFile.text.slice(0, 2500);
    if (!activeText || activeText === lastScannedText) return;

    setIsScanningAnatomy(true);
    setLastScannedText(activeText);

    try {
      const res = await fetch(apiUrl('/api/gemini/anatomy-companion'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          textSnippet: activeText.slice(0, 3000),
          highlightedText: textToScan || highlightedText,
          documentTitle: activeFile.name
        })
      });

      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const data = await res.json();
        if (data.companion) {
          setAiCompanionData({
            title: data.companion.title,
            region: data.companion.region,
            description: data.companion.description,
            pinnedStructures: data.companion.pinnedLandmarks || data.companion.pinnedStructures || [],
            imageUrl: resolvePublicUrl(data.companion.imageUrl || '/atlas/heart_coronary.jpg'),
            clinicalCorrelation: data.companion.clinicalCorrelation
          });
        }
      }
    } catch (err) {
      console.warn('AI anatomy scanning error:', err);
    } finally {
      setIsScanningAnatomy(false);
    }
  };

  useEffect(() => {
    if (activeFile?.text) {
      scanAnatomyWithAI(highlightedText || activeFile.text.slice(0, 2000));
    }
  }, [activeFileId, highlightedText]);

  const handleTextSelection = () => {
    try {
      const sel = window.getSelection()?.toString().trim();
      if (sel && sel.length >= 2 && sel !== highlightedText) {
        setHighlightedText(sel);
        scanAnatomyWithAI(sel);
      }
    } catch {
      // non-fatal
    }
  };

  const getAnatomyCompanionMatch = (): {
    title: string;
    region?: string;
    description: string;
    pinnedStructures: string[];
    imageUrl: string;
    clinicalCorrelation?: string;
  } => {
    if (aiCompanionData) {
      return aiCompanionData;
    }

    const query = highlightedText.toLowerCase();
    if (!query) {
      const atlas0 = activeFile.atlasExhibits?.[0];
      return {
        title: atlas0?.title || 'Preclinical Anatomical Reference Plate',
        imageUrl: resolvePublicUrl(atlas0?.imageUrl || '/atlas/heart_coronary.jpg'),
        description:
          atlas0?.description ||
          'Highlight any text in the reader to match anatomical landmarks and study plates.',
        pinnedStructures: atlas0?.pinnedStructures || ['Primary Landmark', 'Vascular Supply', 'Neural Pathway']
      };
    }

    const matchedAtlas = activeFile.atlasExhibits?.find(
      a =>
        a.title.toLowerCase().includes(query) ||
        a.description.toLowerCase().includes(query) ||
        a.pinnedStructures.some(p => p.toLowerCase().includes(query))
    );
    if (matchedAtlas) return { ...matchedAtlas, imageUrl: resolvePublicUrl(matchedAtlas.imageUrl) };

    const matchedConcept = activeFile.keyConcepts?.find(
      kc => kc.title.toLowerCase().includes(query) || kc.content.toLowerCase().includes(query)
    );
    if (matchedConcept) {
      return {
        title: `Anatomy Match: ${matchedConcept.title}`,
        imageUrl: resolvePublicUrl('/atlas/brachial_plexus.jpg'),
        description: matchedConcept.content,
        pinnedStructures: [matchedConcept.title, 'Clinical Relevance', 'High-Yield Pearl']
      };
    }

    return {
      title: `Live Atlas Match: "${highlightedText.length > 22 ? highlightedText.slice(0, 22) + '...' : highlightedText}"`,
      imageUrl: resolvePublicUrl('/atlas/lungs_thorax.jpg'),
      description: `Anatomical plate matched to your selection: "${highlightedText}". Review structural boundaries, innervations, and clinical correlations.`,
      pinnedStructures: ['Highlighted Focus', 'Anatomical Relations', 'Board Exam Pearl']
    };
  };

  const companionMatch = getAnatomyCompanionMatch();

  const processMultiplePhotos = async (files: File[]) => {
    const totalBytes = files.reduce((sum, f) => sum + f.size, 0);
    if (totalBytes > 34 * 1024 * 1024) {
      setUploadError(
        'Selected photos exceed 34 MB combined. Please choose fewer photos at once.'
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    setReaderNotice(null);
    setUploadProgressText(`Preparing ${files.length} photos for Gemini reading...`);

    const blobUrls: string[] = [];
    for (const f of files) {
      try {
        blobUrls.push(URL.createObjectURL(f));
      } catch {
        // non-fatal
      }
    }

    const batchName = `${files.length} Study Photos (${files[0].name})`;
    const resolvedMime = getMimeTypeForFile(files[0]);

    try {
      const encodedImages = await Promise.all(
        files.map(async f => ({
          fileName: f.name,
          mimeType: getMimeTypeForFile(f),
          data: await fileToBase64(f)
        }))
      );

      setUploadProgressText(
        `Gemini is reading all ${files.length} photos directly to USMLE & Nigerian/MDCN standards...`
      );

      const uploadController = new AbortController();
      const uploadTimer = setTimeout(() => uploadController.abort(), 110000);
      let res: Response;
      try {
        res = await fetch(apiUrl('/api/topics/upload-pdf'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: batchName,
            fileSize: formatFileSize(totalBytes),
            pageCount: files.length,
            images: encodedImages,
            userId: user?.id
          }),
          signal: uploadController.signal
        });
      } finally {
        clearTimeout(uploadTimer);
      }

      const resData = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 413) {
          throw new Error('Selected photos exceed the upload limit. Please select fewer photos at once.');
        }
        throw new Error(
          sanitizeFriendlyFileError(
            resData.error,
            `We could not finish reading these photos right now (HTTP ${res.status}).`
          )
        );
      }

      const finalExtractedText = (resData.extractedText || '').trim();
      if (finalExtractedText.length < 20) {
        throw new Error(
          'Could not extract readable text from these photos. Please upload clearer photos and try again.'
        );
      }

      const newStudyFile: StudyFile = {
        id: `file-${Date.now().toString(36)}`,
        name: batchName,
        size: formatFileSize(totalBytes),
        pageCount: resData.pageCount || files.length,
        uploadedAt: 'Just now',
        mimeType: resolvedMime,
        blobUrl: blobUrls[0],
        blobUrls,
        text: finalExtractedText,
        summary:
          resData.topic?.summary ||
          `Extracted textbook notes from ${files.length} photos. Use the tabs above to search, quiz yourself, or ask Gemini.`,
        learningObjectives: resData.topic?.learningObjectives || [],
        keyConcepts: resData.topic?.keyConcepts || [],
        clinicalCorrelations: resData.topic?.clinicalCorrelations || [],
        mnemonics: resData.topic?.mnemonics || [],
        practiceQuestions: Array.isArray(resData.generatedQuestions) ? resData.generatedQuestions : [],
        flashcards: resData.topic?.flashcards || [],
        atlasExhibits: resData.topic?.atlasExhibits || [],
        readerSource: resData.readerSource,
        standardsApplied: Array.isArray(resData.standardsApplied) ? resData.standardsApplied : undefined
      };

      setStudyFiles(prev => [newStudyFile, ...prev]);
      setActiveFileId(newStudyFile.id);
      setQuizSubmitted(false);
      setQuizAnswers({});
      setShortAnswers({});
      setCurrentVivaQuestion(null);
      setVivaEvaluation(null);
      setVivaHistory([]);
      setAiCompanionData(null);
      setLastScannedText('');
      setActiveTab('reader');
      setMobileReaderPane('reading');

      if (user?.id) {
        void awardXp(50, { actionLabel: 'save your photo study XP' });
      }
      try {
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      } catch {
        // non-fatal
      }
    } catch (err: any) {
      for (const u of blobUrls) {
        if (u && u.startsWith('blob:')) URL.revokeObjectURL(u);
      }
      const friendly =
        err?.name === 'AbortError'
          ? 'Reading these photos took too long. Please try again with fewer photos at once.'
          : sanitizeFriendlyFileError(err?.message, 'We could not finish reading these photos. Please try again.');
      setUploadError(friendly);
    } finally {
      setIsUploading(false);
      setUploadProgressText('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const processFile = async (file: File) => {
    if (!file) return;

    const unsupportedMsg = getUnsupportedFileMessage(file);
    if (unsupportedMsg) {
      setUploadError(unsupportedMsg);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setUploadError('File size exceeds the 50 MB limit. Please upload a file under 50 MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const lowerName = file.name.toLowerCase();

    setIsUploading(true);
    setUploadError(null);
    setReaderNotice(null);
    setUploadProgressText(`Preparing ${file.name}...`);

    try {
      let blobUrl = '';
      try {
        blobUrl = URL.createObjectURL(file);
      } catch {
        // non-fatal
      }

      const isPdfOrImage =
        lowerName.endsWith('.pdf') ||
        file.type === 'application/pdf' ||
        isImageFile(file);

      setUploadProgressText(`Reading ${file.name}...`);
      let localResult: Awaited<ReturnType<typeof extractDocumentContent>> = {
        text: '',
        pageCount: 1,
        isImageOrScanned: isPdfOrImage,
        fileType: lowerName.endsWith('.pdf')
          ? 'pdf'
          : lowerName.endsWith('.pptx')
          ? 'pptx'
          : isImageFile(file)
          ? 'image'
          : 'text',
        mimeType: getMimeTypeForFile(file),
        sizeBytes: file.size
      };
      let localExtractionError: string | null = null;
      try {
        localResult = await extractDocumentContent(file, {
          skipBase64OverBytes: 0
        });
      } catch (extractErr: any) {
        localExtractionError = sanitizeFriendlyFileError(
          extractErr?.message,
          `Could not extract readable text from ${file.name}.`
        );
        if (!isPdfOrImage) {
          if (blobUrl && blobUrl.startsWith('blob:')) {
            URL.revokeObjectURL(blobUrl);
          }
          setUploadError(localExtractionError);
          return;
        }
      }
      const resolvedMime = localResult.mimeType || getMimeTypeForFile(file);

      setUploadProgressText(`Gemini is reading ${file.name} to USMLE & Nigerian/MDCN standards...`);

      let finalExtractedText = localResult.text || '';
      let finalPageCount = localResult.pageCount || 1;
      let finalReaderSource: StudyFile['readerSource'] = undefined;
      let finalStandardsApplied: string[] | undefined = undefined;
      let generatedSummary = '';
      let generatedObjectives: string[] = [];
      let generatedConcepts: any[] = [];
      let generatedCorrelations: string[] = [];
      let generatedMnemonics: any[] = [];
      let generatedQuestions: any[] = [];
      let generatedFlashcards: any[] = [];
      let generatedAtlas: any[] = [];
      let backendErrorMsg: string | null = null;

      try {
        const uploadController = new AbortController();
        const uploadTimer = setTimeout(() => uploadController.abort(), 110000);
        let res: Response;
        try {
          if (file.size > 0) {
            res = await fetch(apiUrl('/api/topics/upload-raw'), {
              method: 'POST',
              headers: {
                'Content-Type': 'application/octet-stream',
                'x-file-name': encodeURIComponent(file.name),
                'x-mime-type': resolvedMime,
                'x-user-id': user?.id || '',
                'x-page-count': String(localResult.pageCount || 1)
              },
              body: file,
              signal: uploadController.signal
            });
          } else {
            res = await fetch(apiUrl('/api/topics/upload-pdf'), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                fileName: file.name,
                fileSize: formatFileSize(file.size),
                mimeType: resolvedMime,
                pageCount: localResult.pageCount || 1,
                fileData: localResult.base64Data,
                pdfText: localResult.text,
                userId: user?.id
              }),
              signal: uploadController.signal
            });
          }
        } finally {
          clearTimeout(uploadTimer);
        }

        const resData = await res.json().catch(() => ({}));
        if (res.ok) {
          const usedGeminiReader =
            resData.readerSource === 'gemini-multimodal' || resData.readerSource === 'gemini-text';
          if (
            resData.extractedText &&
            resData.extractedText.trim().length > 0 &&
            (usedGeminiReader || resData.extractedText.trim().length > finalExtractedText.trim().length)
          ) {
            finalExtractedText = resData.extractedText;
          }
          if (resData.readerSource) {
            finalReaderSource = resData.readerSource;
          }
          if (Array.isArray(resData.standardsApplied)) {
            finalStandardsApplied = resData.standardsApplied;
          }
          if (resData.pageCount) {
            finalPageCount = resData.pageCount;
          }
          if (resData.topic) {
            generatedSummary = resData.topic.summary;
            generatedObjectives = resData.topic.learningObjectives || [];
            generatedConcepts = resData.topic.keyConcepts || [];
            generatedCorrelations = resData.topic.clinicalCorrelations || [];
            generatedMnemonics = resData.topic.mnemonics || [];
            generatedFlashcards = resData.topic.flashcards || [];
            generatedAtlas = resData.topic.atlasExhibits || [];
          }
          if (resData.generatedQuestions && Array.isArray(resData.generatedQuestions)) {
            generatedQuestions = resData.generatedQuestions;
          }
        } else if (res.status === 413) {
          backendErrorMsg = 'This file is too large (max 50 MB). Try splitting it into smaller chapters.';
        } else {
          backendErrorMsg = sanitizeFriendlyFileError(
            resData.error,
            `We could not finish processing this file right now (HTTP ${res.status}).`
          );
        }
      } catch (err: any) {
        backendErrorMsg =
          err?.name === 'AbortError'
            ? 'Upload timed out waiting for AI reading. Please retry or try a smaller section.'
            : sanitizeFriendlyFileError(err?.message, 'Network error while reaching the AI file reader.');
      }

      const hasExtractedText = !localExtractionError && finalExtractedText.trim().length >= 20;

      if (backendErrorMsg || !hasExtractedText) {
        if (blobUrl && blobUrl.startsWith('blob:')) {
          URL.revokeObjectURL(blobUrl);
        }
        setUploadError(
          backendErrorMsg ||
            localExtractionError ||
            `Could not extract readable text from "${file.name}". Please verify the file contents and upload again.`
        );
        return;
      }

      const newStudyFile: StudyFile = {
        id: `file-${Date.now().toString(36)}`,
        name: file.name,
        size: formatFileSize(file.size),
        pageCount: finalPageCount,
        uploadedAt: 'Just now',
        mimeType: resolvedMime,
        blobUrl:
          blobUrl ||
          (localResult.base64Data ? `data:${resolvedMime};base64,${localResult.base64Data}` : undefined),
        text: finalExtractedText,
        summary:
          generatedSummary ||
          `Extracted document text from ${file.name}. Use the tabs above to search, quiz yourself, or ask Gemini.`,
        learningObjectives: generatedObjectives,
        keyConcepts: generatedConcepts,
        clinicalCorrelations: generatedCorrelations,
        mnemonics: generatedMnemonics,
        practiceQuestions: generatedQuestions,
        flashcards: generatedFlashcards,
        atlasExhibits: generatedAtlas,
        readerSource: finalReaderSource,
        standardsApplied: finalStandardsApplied
      };

      setStudyFiles(prev => [newStudyFile, ...prev]);
      setActiveFileId(newStudyFile.id);
      setQuizSubmitted(false);
      setQuizAnswers({});
      setShortAnswers({});
      setCurrentVivaQuestion(null);
      setVivaEvaluation(null);
      setVivaHistory([]);
      setAiCompanionData(null);
      setLastScannedText('');
      setActiveTab('reader');
      setMobileReaderPane('reading');

      if (!backendErrorMsg) {
        if (user?.id) {
          void awardXp(50, { actionLabel: 'save your study file upload XP' });
        }
        try {
          confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
        } catch {
          // non-fatal
        }
      }
    } catch (err: any) {
      console.error('File upload error:', err);
      setUploadError(
        sanitizeFriendlyFileError(err?.message, 'Failed to process file. Please check the file and retry.')
      );
    } finally {
      setIsUploading(false);
      setUploadProgressText('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const processSelectedFiles = (files: File[]) => {
    if (!files || files.length === 0) return;

    for (const file of files) {
      const unsupportedMsg = getUnsupportedFileMessage(file);
      if (unsupportedMsg) {
        setUploadError(unsupportedMsg);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
    }

    if (files.length === 1) {
      processFile(files[0]);
      return;
    }

    if (!files.every(isImageFile)) {
      setUploadError(
        'To upload multiple files at once, select photos (JPG, PNG, WEBP, HEIC). Upload PDF, PPTX, DOCX, TXT, MD, or CSV files one at a time.'
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    processMultiplePhotos(files);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) processSelectedFiles(files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length > 0) processSelectedFiles(files);
  };

  const handlePasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteContent.trim()) return;

    setIsUploading(true);
    setUploadError(null);
    const title = pasteTitle.trim() || 'Preclinical Clinical Notes & Pearls';
    setUploadProgressText(`Synthesizing medical guide from "${title}"...`);

    try {
      let generatedSummary = '';
      let generatedObjectives: string[] = [];
      let generatedConcepts: any[] = [];
      let generatedCorrelations: string[] = [];
      let generatedMnemonics: any[] = [];
      let generatedQuestions: any[] = [];
      let generatedFlashcards: any[] = [];
      let generatedAtlas: any[] = [];
      let backendErrorMsg: string | null = null;

      try {
        const res = await fetch(apiUrl('/api/topics/upload-pdf'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: title,
            fileSize: `${(pasteContent.length / 1024).toFixed(1)} KB`,
            pageCount: Math.max(1, Math.ceil(pasteContent.length / 1800)),
            pdfText: pasteContent.slice(0, 120000),
            userId: user?.id
          })
        });

        const resData = await res.json().catch(() => ({}));
        if (res.ok) {
          if (resData.topic) {
            generatedSummary = resData.topic.summary;
            generatedObjectives = resData.topic.learningObjectives || [];
            generatedConcepts = resData.topic.keyConcepts || [];
            generatedCorrelations = resData.topic.clinicalCorrelations || [];
            generatedMnemonics = resData.topic.mnemonics || [];
            generatedFlashcards = resData.topic.flashcards || [];
            generatedAtlas = resData.topic.atlasExhibits || [];
          }
          if (resData.generatedQuestions && Array.isArray(resData.generatedQuestions)) {
            generatedQuestions = resData.generatedQuestions;
          }
        } else {
          backendErrorMsg = resData.error || `AI synthesis failed (HTTP ${res.status}).`;
        }
      } catch (err: any) {
        backendErrorMsg = err?.message || 'Network error calling AI service.';
      }

      if (backendErrorMsg) {
        setUploadError(`${backendErrorMsg} Your pasted notes were saved in the Document Reader.`);
      }

      const newStudyFile: StudyFile = {
        id: `file-paste-${Date.now().toString(36)}`,
        name: title,
        size: `${(pasteContent.length / 1024).toFixed(1)} KB`,
        pageCount: Math.max(1, Math.ceil(pasteContent.length / 1800)),
        uploadedAt: 'Just now',
        mimeType: 'text/plain',
        text: pasteContent,
        summary:
          generatedSummary ||
          `Pasted notes for ${title}. Explore the reader tabs to quiz yourself or ask questions.`,
        learningObjectives: generatedObjectives,
        keyConcepts: generatedConcepts,
        clinicalCorrelations: generatedCorrelations,
        mnemonics: generatedMnemonics,
        practiceQuestions: generatedQuestions,
        flashcards: generatedFlashcards,
        atlasExhibits: generatedAtlas
      };

      setStudyFiles(prev => [newStudyFile, ...prev]);
      setActiveFileId(newStudyFile.id);
      setQuizSubmitted(false);
      setQuizAnswers({});
      setShortAnswers({});
      setCurrentVivaQuestion(null);
      setVivaEvaluation(null);
      setVivaHistory([]);
      setAiCompanionData(null);
      setLastScannedText('');
      setActiveTab('reader');
      setIsPasteModalOpen(false);
      setPasteTitle('');
      setPasteContent('');

      if (!backendErrorMsg) {
        if (user?.id) {
          void awardXp(50, { actionLabel: 'save your pasted notes XP' });
        }
        try {
          confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
        } catch {
          // non-fatal
        }
      }
    } catch (err: any) {
      console.error('Paste upload error:', err);
      setUploadError(err?.message || 'Failed to process pasted notes.');
    } finally {
      setIsUploading(false);
      setUploadProgressText('');
    }
  };

  const handleDeleteFile = (fileId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (studyFiles.length <= 1) {
      setReaderNotice('Keep at least one study document in your library.');
      return;
    }
    const updated = studyFiles.filter(f => f.id !== fileId);
    setStudyFiles(updated);
    if (activeFileId === fileId) {
      setActiveFileId(updated[0].id);
    }
  };

  const handleUpdateNotes = (notes: string) => {
    setStudyFiles(prev =>
      prev.map(f => (f.id === activeFileId ? { ...f, userNotes: notes } : f))
    );
  };

  const handleGenerateMoreQuestions = async (focusExcerpt?: string) => {
    if (!activeFile?.text || activeFile.text.trim().length < 20) {
      setQuestionGenError('This document needs readable text before questions can be generated.');
      return;
    }
    setIsGeneratingQuestions(true);
    setQuestionGenError(null);

    try {
      const res = await fetch(apiUrl('/api/study-files/generate-questions'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: activeFile.name,
          documentText: activeFile.text,
          existingQuestions: activeFile.practiceQuestions.map(q => q.question),
          count: questionCountOpt,
          questionStyle: questionStyleOpt,
          focusExcerpt: focusExcerpt || undefined
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setQuestionGenError(data.error || `Failed to generate questions (HTTP ${res.status}).`);
        return;
      }

      if (Array.isArray(data.questions) && data.questions.length > 0) {
        setStudyFiles(prev =>
          prev.map(f =>
            f.id === activeFile.id
              ? { ...f, practiceQuestions: [...f.practiceQuestions, ...data.questions] }
              : f
          )
        );
        setQuizSubmitted(false);
        setActiveTab('quiz');
      } else {
        setQuestionGenError('No new questions were returned. Try another section or format.');
      }
    } catch (err: any) {
      setQuestionGenError(err?.message || 'Network error generating questions.');
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const requestVivaQuestion = async (overrideExcerpt?: string) => {
    const excerptToUse = overrideExcerpt !== undefined ? overrideExcerpt : vivaFocusExcerpt;
    if (!activeFile?.text || activeFile.text.trim().length < 20) {
      setVivaError('This file does not contain enough readable text to quiz you on.');
      return;
    }

    setIsLoadingViva(true);
    setVivaError(null);
    setVivaEvaluation(null);
    setVivaStudentAnswer('');
    setVivaShowHint(false);
    setVivaShowSource(false);

    try {
      const res = await fetch(apiUrl('/api/study-files/socratic-quiz'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: activeFile.name,
          documentText: activeFile.text,
          action: 'generate_question',
          previousQuestions: vivaHistory,
          focusExcerpt: excerptToUse || undefined,
          difficulty: vivaDifficulty
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setVivaError(data.error || `Could not generate a file question (HTTP ${res.status}).`);
        return;
      }

      if (data.question?.question) {
        setCurrentVivaQuestion(data.question);
        setVivaHistory(prev => [...prev, data.question.question]);
      } else {
        setVivaError('Received an empty question response. Please try again.');
      }
    } catch (err: any) {
      setVivaError(err?.message || 'Network error requesting a question from the file.');
    } finally {
      setIsLoadingViva(false);
    }
  };

  const submitVivaAnswer = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentVivaQuestion || !vivaStudentAnswer.trim()) return;

    setIsLoadingViva(true);
    setVivaError(null);

    try {
      const res = await fetch(apiUrl('/api/study-files/socratic-quiz'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: activeFile.name,
          documentText: activeFile.text,
          action: 'evaluate_answer',
          questionPrompt: currentVivaQuestion.question,
          studentAnswer: vivaStudentAnswer.trim(),
          focusExcerpt: vivaFocusExcerpt || undefined,
          userId: user?.id
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setVivaError(data.error || `Could not evaluate your answer (HTTP ${res.status}).`);
        return;
      }

      if (data.evaluation) {
        setVivaEvaluation(data.evaluation);
        setVivaStats(prev => ({
          answered: prev.answered + 1,
          totalScore: prev.totalScore + (Number(data.evaluation.score) || 0)
        }));
        const vivaXp = Number(data.evaluation.xpAwarded) || 0;
        if (user?.id && vivaXp > 0) {
          void awardXp(vivaXp, { actionLabel: 'save your viva session XP' });
        }
        if ((Number(data.evaluation.score) || 0) >= 8) {
          try {
            confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
          } catch {
            // non-fatal
          }
        }
      }
    } catch (err: any) {
      setVivaError(err?.message || 'Network error evaluating your answer.');
    } finally {
      setIsLoadingViva(false);
    }
  };

  const sendFileChatQuestion = async (customPrompt?: string) => {
    const queryText = (customPrompt ?? chatInput).trim();
    if (!queryText) return;

    const existingMsgs = chatHistoryByFile[activeFile.id] || [];
    const nextMsgs = [...existingMsgs, { role: 'user' as const, content: queryText }];
    setChatHistoryByFile(prev => ({ ...prev, [activeFile.id]: nextMsgs }));
    if (!customPrompt) setChatInput('');
    setIsSendingChat(true);
    setChatError(null);

    try {
      const res = await fetch(apiUrl('/api/study-files/ask-question'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: activeFile.name,
          documentText: activeFile.text,
          question: queryText,
          history: existingMsgs,
          selectedExcerpt: chatFocusExcerpt || undefined
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setChatError(data.error || `AI response failed (HTTP ${res.status}).`);
        return;
      }

      setChatHistoryByFile(prev => ({
        ...prev,
        [activeFile.id]: [
          ...(prev[activeFile.id] || nextMsgs),
          { role: 'assistant', content: data.reply || 'No response generated.' }
        ]
      }));
    } catch (err: any) {
      setChatError(err?.message || 'Network error contacting Gemini file tutor.');
    } finally {
      setIsSendingChat(false);
    }
  };

  const searchResults = searchQuery.trim()
    ? activeFile.text
        .split('\n')
        .filter(line => line.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`space-y-5 pb-20 relative w-full max-w-full min-w-0 ${
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#F8FAFC] dark:bg-[#0B1120] p-3 sm:p-5 overflow-y-auto'
          : ''
      }`}
    >
      {/* Drag & Drop Visual Overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/90 backdrop-blur-xs flex flex-col items-center justify-center text-white border-4 border-dashed border-[#3B82F6] p-8 pointer-events-none">
          <Upload className="w-14 h-14 text-[#60A5FA] mb-4" />
          <h2 className="text-xl sm:text-2xl font-black mb-2 text-center">Drop your study files here</h2>
          <p className="text-xs sm:text-sm text-[#DBEAFE] text-center">
            PDF, PPTX, DOCX, TXT, MD, CSV, or photos (JPG, PNG, WEBP, HEIC — one or several at once)
          </p>
        </div>
      )}

      {/* Compact Mobile-First Upload Hero */}
      <div className="bg-[#0F172A] dark:bg-[#192820] rounded-2xl p-5 sm:p-7 text-white border border-[#1D4ED8]/40 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#93C5FD]">
              Gemini File Reader · USMLE &amp; MDCN Standards
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Read & Question Your Files
            </h1>
            <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
              Upload PDF, PPTX, DOCX, TXT, MD, CSV, or photos (JPG, PNG, WEBP, HEIC — select several photos at once). Gemini reads scanned PDFs and photos directly to USMLE Step 1/2 CK and Nigerian/MDCN MBBS standards.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0 w-full md:w-auto">
            <input
              type="file"
              ref={fileInputRef}
              multiple
              onChange={handleFileUpload}
              accept={ACCEPTED_FILE_INPUT_ATTR}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#FAF3E3] hover:bg-white text-[#0F172A] font-black text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Reading File...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Upload Files or Photos</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsPasteModalOpen(true)}
              disabled={isUploading}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <FileText className="w-4 h-4 text-[#93C5FD]" />
              <span>Paste Notes</span>
            </button>
          </div>
        </div>

        {isUploading && (
          <div className="mt-4 p-3.5 bg-white/10 border border-white/20 rounded-xl text-[#DBEAFE] text-xs flex items-center gap-2.5">
            <RefreshCw className="w-4 h-4 animate-spin text-[#93C5FD] shrink-0" />
            <span className="font-semibold">{uploadProgressText}</span>
          </div>
        )}

        {uploadError && (
          <div className="mt-4 p-3.5 bg-[#8C4A27] border border-[#E07A5F]/50 rounded-xl text-white text-xs flex items-center justify-between gap-2">
            <span>{uploadError}</span>
            <button
              type="button"
              onClick={() => setUploadError(null)}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-white/15 font-bold cursor-pointer"
              aria-label="Dismiss error"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Library Shelf (Horizontal swipeable strip on mobile, 3-column grid on desktop) */}
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 sm:p-5 border border-[#E2E8F0] dark:border-[#334155] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] uppercase tracking-wider">
            <FolderOpen className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
            <span>Your Library ({studyFiles.length})</span>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-2.5 text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add File</span>
          </button>
        </div>

        <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-3 overflow-x-auto md:overflow-visible pb-1 md:pb-0 snap-x snap-mandatory">
          {studyFiles.map(file => {
            const isActive = file.id === activeFile.id;
            return (
              <div
                key={file.id}
                onClick={() => {
                  setActiveFileId(file.id);
                  setQuizSubmitted(false);
                  setQuizAnswers({});
                  setShortAnswers({});
                  setCurrentVivaQuestion(null);
                  setVivaEvaluation(null);
                  setVivaHistory([]);
                  setAiCompanionData(null);
                  setLastScannedText('');
                  setReaderNotice(null);
                }}
                className={`min-w-[260px] sm:min-w-[280px] md:min-w-0 snap-start p-3.5 rounded-xl border text-left transition-all cursor-pointer relative flex flex-col justify-between ${
                  isActive
                    ? 'border-[#1D4ED8] dark:border-[#3B82F6] bg-[#EFF6FF] dark:bg-[#1E293B] ring-1 ring-[#1D4ED8]/20'
                    : 'border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#0F172A] hover:border-[#C5BFA8] dark:hover:border-[#405246]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-[#1D4ED8] text-white'
                            : 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#475569] dark:text-[#94A3B8]'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[11px] font-bold text-[#1D4ED8] dark:text-[#60A5FA] truncate">
                        {file.pageCount}p · {file.size}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={e => handleDeleteFile(file.id, e)}
                      title="Remove file"
                      aria-label={`Remove ${file.name}`}
                      className="min-w-[36px] min-h-[36px] -mr-1 -mt-1 flex items-center justify-center rounded-lg text-[#475569] dark:text-[#9AA89D] hover:text-[#8C4A27] dark:hover:text-[#E07A5F] hover:bg-[#EFF6FF] dark:hover:bg-[#334155] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className="text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] line-clamp-2 leading-snug">
                    {file.name}
                  </h3>

                  <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] line-clamp-2 leading-relaxed">
                    {file.summary}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#E2E8F0]/70 dark:border-[#334155] flex items-center justify-between text-[11px]">
                  <span className="text-[#475569] dark:text-[#9AA89D] font-medium">{file.uploadedAt}</span>
                  <span
                    className={`font-bold flex items-center gap-1 ${
                      isActive
                        ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                        : 'text-[#0F172A] dark:text-[#CBD5E1]'
                    }`}
                  >
                    <span>{isActive ? 'Reading' : 'Open'}</span>
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Reader & Study Workspace */}
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] shadow-sm overflow-hidden flex flex-col">
        {/* Document Reading Header */}
        <div className="p-3.5 sm:p-4 bg-[#0F172A] dark:bg-[#142019] text-white flex flex-wrap items-center justify-between gap-3 border-b border-[#334155]">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-lg bg-[#FAF3E3] text-[#0F172A] flex items-center justify-center font-bold shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-white truncate">
                {activeFile.name}
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#CBD5E1]">
                <span>{activeFile.pageCount} Pages</span>
                <span>·</span>
                <span>{activeFile.size}</span>
                <span>·</span>
                <span className="text-[#93C5FD] font-semibold">
                  {activeFile.practiceQuestions.length} Quiz Qs
                </span>
                {activeFile.readerSource === 'gemini-multimodal' && (
                  <>
                    <span>·</span>
                    <span className="text-[#FAF3E3] font-semibold">Gemini PDF · USMLE + MDCN</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Focus Timer */}
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 border border-white/15 text-xs">
              <button
                type="button"
                onClick={pomodoro.toggleExpanded}
                className="min-h-[36px] px-1 flex items-center gap-1.5 text-[#CBD5E1] hover:text-white cursor-pointer"
                title="Open Focus Timer"
              >
                <Clock className={`w-3.5 h-3.5 ${pomodoro.isRunning ? 'text-[#93C5FD]' : 'text-[#CBD5E1]'}`} />
                <span className="font-mono font-bold text-white">
                  {String(Math.floor(pomodoro.timeLeft / 60)).padStart(2, '0')}:
                  {String(pomodoro.timeLeft % 60).padStart(2, '0')}
                </span>
              </button>
              <button
                type="button"
                onClick={pomodoro.isRunning ? pomodoro.pauseTimer : pomodoro.startTimer}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded hover:bg-white/15 text-[#93C5FD] cursor-pointer"
                title={pomodoro.isRunning ? 'Pause Focus' : 'Start Focus'}
              >
                {pomodoro.isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              </button>
            </div>

            {/* Zoom */}
            <div className="flex items-center bg-white/10 rounded-lg p-0.5 border border-white/15 text-xs">
              <button
                type="button"
                onClick={() => setZoomLevel(prev => Math.max(75, prev - 15))}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center hover:bg-white/15 rounded text-white cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-[11px] font-mono text-[#93C5FD]">{zoomLevel}%</span>
              <button
                type="button"
                onClick={() => setZoomLevel(prev => Math.min(175, prev + 15))}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center hover:bg-white/15 rounded text-white cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="min-h-[40px] px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Reading'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Workspace Tabs (44px+ touch targets) */}
        <div className="border-b border-[#E2E8F0] dark:border-[#334155] px-2 sm:px-4 bg-[#EFF6FF] dark:bg-[#1E293B] flex items-center gap-1 overflow-x-auto">
          {[
            { id: 'reader', label: 'Reader', icon: Eye },
            { id: 'ai_tutor', label: 'Ask & Quiz Me', icon: Brain },
            { id: 'notes', label: 'Study Notes', icon: Sparkles },
            { id: 'quiz', label: `Quiz (${activeFile.practiceQuestions.length})`, icon: HelpCircle },
            { id: 'flashcards', label: `Cards (${activeFile.flashcards?.length || 0})`, icon: Zap },
            { id: 'search', label: 'Search', icon: Search },
            { id: 'personal_notes', label: 'My Notes', icon: Bookmark },
            { id: 'atlas', label: `Atlas (${activeFile.atlasExhibits?.length || 0})`, icon: ImageIcon }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`min-h-[44px] px-3.5 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#1D4ED8] dark:border-[#60A5FA] text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#0F172A]'
                    : 'border-transparent text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    active ? 'text-[#1D4ED8] dark:text-[#60A5FA]' : 'text-[#475569] dark:text-[#9AA89D]'
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Document Reader */}
        {activeTab === 'reader' && (
          <div>
            {/* Mobile Sub-Pane Switcher (Eliminates mobile double-pane stack & scroll traps) */}
            <div className="lg:hidden p-2.5 bg-[#F8FAFC] dark:bg-[#151C18] border-b border-[#E2E8F0] dark:border-[#334155] flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileReaderPane('reading')}
                className={`flex-1 min-h-[44px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  mobileReaderPane === 'reading'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9] border border-[#E2E8F0] dark:border-[#334155]'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Document Text</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileReaderPane('companion')}
                className={`flex-1 min-h-[44px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  mobileReaderPane === 'companion'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9] border border-[#E2E8F0] dark:border-[#334155]'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Companion & Pearls</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC] dark:bg-[#0B1120] w-full max-w-full min-w-0">
              {/* Left Main Pane: Document Viewer */}
              <div
                className={`lg:col-span-8 p-3 sm:p-5 flex-col min-w-0 ${
                  mobileReaderPane === 'reading' ? 'flex' : 'hidden lg:flex'
                }`}
              >
                {/* Mode & Theme Sub-Bar */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 p-2 bg-white dark:bg-[#0F172A] rounded-xl border border-[#E2E8F0] dark:border-[#334155] text-xs">
                  <div className="flex items-center gap-1 bg-[#EFF6FF] dark:bg-[#1E293B] p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setReaderDisplayMode('formatted')}
                      className={`min-h-[38px] px-3 py-1.5 rounded-md font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                        readerDisplayMode === 'formatted'
                          ? 'bg-[#1D4ED8] text-white'
                          : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Text Reader</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!activeFile.blobUrl) {
                          setReaderNotice(
                            'Original binary preview is available for files uploaded in this browser session. Full extracted text is displayed below.'
                          );
                        } else {
                          setReaderNotice(null);
                          setReaderDisplayMode('native');
                        }
                      }}
                      className={`min-h-[38px] px-3 py-1.5 rounded-md font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                        readerDisplayMode === 'native' && activeFile.blobUrl
                          ? 'bg-[#1D4ED8] text-white'
                          : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Original File</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-[#EFF6FF] dark:bg-[#1E293B] p-1 rounded-lg">
                      {(['sm', 'base', 'lg'] as const).map(sz => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setFontSize(sz)}
                          className={`min-w-[34px] min-h-[34px] px-2 rounded text-[11px] font-bold cursor-pointer ${
                            fontSize === sz
                              ? 'bg-[#0F172A] text-white'
                              : 'text-[#475569] dark:text-[#94A3B8]'
                          }`}
                        >
                          {sz.toUpperCase()}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setReadingTheme('clean')}
                        title="Crisp Paper"
                        aria-label="Crisp paper theme"
                        className={`w-7 h-7 rounded-full border-2 bg-white cursor-pointer ${
                          readingTheme === 'clean' ? 'border-[#1D4ED8] scale-110' : 'border-[#D1C9B8]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setReadingTheme('sepia')}
                        title="Warm Parchment"
                        aria-label="Warm parchment theme"
                        className={`w-7 h-7 rounded-full border-2 bg-[#FAF3E3] cursor-pointer ${
                          readingTheme === 'sepia' ? 'border-[#B45309] scale-110' : 'border-[#E6D6B8]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setReadingTheme('dark')}
                        title="Woodland Night"
                        aria-label="Woodland night theme"
                        className={`w-7 h-7 rounded-full border-2 bg-[#0F172A] cursor-pointer ${
                          readingTheme === 'dark' ? 'border-[#60A5FA] scale-110' : 'border-[#334155]'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Reader Paper Canvas */}
                <div
                  className={`w-full flex-1 rounded-2xl border min-h-[420px] flex flex-col transition-colors ${
                    readingTheme === 'sepia'
                      ? 'bg-[#FAF3E3] border-[#E3D3B3] text-[#2C2416]'
                      : readingTheme === 'dark'
                      ? 'bg-[#171F1A] border-[#334155] text-[#E8E5DC]'
                      : 'bg-white border-[#E2E8F0] text-[#0F172A]'
                  }`}
                >
                  {readerDisplayMode === 'formatted' || !activeFile.blobUrl ? (
                    <div className="p-4 sm:p-7 space-y-4 leading-relaxed">
                      {/* Quick Action Header Inside Reader */}
                      <div className="p-3.5 rounded-xl flex flex-wrap items-center justify-between gap-2.5 bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#BFDBFE] dark:border-[#334155] text-[#0F172A] dark:text-[#DBEAFE]">
                        <div className="flex items-center gap-2 min-w-0">
                          <Sparkles className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                          <span className="text-xs font-semibold truncate">
                            Reading <strong>{activeFile.name}</strong> ({activeFile.pageCount}p)
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setTutorSubMode('viva');
                              setActiveTab('ai_tutor');
                              if (!currentVivaQuestion) requestVivaQuestion('');
                            }}
                            className="min-h-[38px] text-[11px] font-bold px-3 py-1 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white cursor-pointer transition-colors"
                          >
                            Quiz Me on File
                          </button>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="min-h-[38px] text-[11px] font-bold px-3 py-1 rounded-lg bg-white dark:bg-[#0F172A] border border-[#BFDBFE] dark:border-[#334155] text-[#0F172A] dark:text-[#DBEAFE] cursor-pointer"
                          >
                            + New File
                          </button>
                        </div>
                      </div>

                      {readerNotice && (
                        <div className="p-3 rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#78350F] text-xs flex items-center justify-between gap-2">
                          <span>{readerNotice}</span>
                          <button
                            type="button"
                            onClick={() => setReaderNotice(null)}
                            className="min-w-[32px] min-h-[32px] font-bold cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      )}

                      {highlightedText && (
                        <div className="p-3.5 rounded-xl bg-[#0F172A] text-white flex flex-wrap items-center justify-between gap-2.5 shadow-sm">
                          <div className="text-xs text-[#DBEAFE] truncate max-w-full sm:max-w-sm">
                            <span className="font-bold text-[#93C5FD]">Selected:</span> "
                            {highlightedText.slice(0, 75)}
                            {highlightedText.length > 75 ? '...' : ''}"
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setVivaFocusExcerpt(highlightedText);
                                setTutorSubMode('viva');
                                setActiveTab('ai_tutor');
                                requestVivaQuestion(highlightedText);
                              }}
                              className="min-h-[38px] px-3 py-1 rounded-lg bg-[#FAF3E3] text-[#0F172A] font-bold text-[11px] cursor-pointer flex items-center gap-1"
                            >
                              <Brain className="w-3.5 h-3.5" />
                              <span>Quiz Me on Selection</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setChatFocusExcerpt(highlightedText);
                                setTutorSubMode('chat');
                                setActiveTab('ai_tutor');
                              }}
                              className="min-h-[38px] px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold text-[11px] cursor-pointer flex items-center gap-1"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Ask AI</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleGenerateMoreQuestions(highlightedText)}
                              className="min-h-[38px] px-3 py-1 rounded-lg bg-[#B45309] hover:bg-[#92400E] text-white font-bold text-[11px] cursor-pointer"
                            >
                              + Quiz Qs
                            </button>
                          </div>
                        </div>
                      )}

                      <div
                        onMouseUp={handleTextSelection}
                        onTouchEnd={handleTextSelection}
                        className={`whitespace-pre-line font-serif rounded-xl p-4 sm:p-7 border select-text ${
                          readingTheme === 'sepia'
                            ? 'bg-[#FDF8EC] border-[#E3D3B3] text-[#2C2416]'
                            : readingTheme === 'dark'
                            ? 'bg-[#1D2721] border-[#334155] text-[#ECE9E0]'
                            : 'bg-[#FDFCFA] border-[#ECE6D8] text-[#0F172A]'
                        }`}
                        style={{
                          fontSize: `${Math.round(
                            (zoomLevel / 100) * (fontSize === 'sm' ? 13 : fontSize === 'lg' ? 18 : 15)
                          )}px`,
                          lineHeight: '1.78'
                        }}
                      >
                        {activeFile.text}
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col">
                      <div className="p-3 bg-[#0F172A] text-white text-xs flex flex-wrap items-center justify-between gap-2 border-b border-[#334155]">
                        <span className="text-[#CBD5E1] truncate max-w-[220px] sm:max-w-md">
                          Original File: {activeFile.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <a
                            href={activeFile.blobUrl}
                            download={activeFile.name}
                            className="min-h-[38px] px-3 py-1 rounded-lg bg-[#FAF3E3] text-[#0F172A] font-bold text-[11px] inline-flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download / Open</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => setReaderDisplayMode('formatted')}
                            className="min-h-[38px] px-3 py-1 rounded-lg bg-white/15 text-white font-bold text-[11px] cursor-pointer"
                          >
                            Text Reader
                          </button>
                        </div>
                      </div>

                      {activeFile.mimeType?.startsWith('image/') ? (
                        <div className="p-4 flex flex-col items-center gap-4 bg-[#F8FAFC] dark:bg-[#0B1120] min-h-[420px]">
                          {(activeFile.blobUrls && activeFile.blobUrls.length > 0
                            ? activeFile.blobUrls
                            : activeFile.blobUrl
                            ? [activeFile.blobUrl]
                            : []
                          ).map((imgUrl, idx) => (
                            <div
                              key={`${activeFile.id}-img-${idx}`}
                              className="w-full flex flex-col items-center"
                            >
                              <img
                                src={imgUrl}
                                alt={`${activeFile.name} (${idx + 1})`}
                                onError={e => {
                                  const imgEl = e.currentTarget;
                                  imgEl.style.display = 'none';
                                  const fallback = imgEl.nextElementSibling as HTMLElement | null;
                                  if (fallback) fallback.style.display = 'block';
                                }}
                                className="max-w-full max-h-[620px] object-contain rounded-xl border border-[#E2E8F0]"
                              />
                              <div
                                style={{ display: 'none' }}
                                className="p-6 text-center rounded-xl border border-[#E2E8F0] bg-white dark:bg-[#1E293B] space-y-2 max-w-md"
                              >
                                <p className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                                  Photo format preview unavailable in this browser
                                </p>
                                <p className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                                  Gemini already read your HEIC/photo directly. Switch to Text Reader to view the transcribed notes.
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <object
                          data={activeFile.blobUrl}
                          type={activeFile.mimeType || 'application/pdf'}
                          className="w-full flex-1 min-h-[520px] bg-white"
                        >
                          <div className="p-8 text-center space-y-4">
                            <FileText className="w-10 h-10 text-[#1D4ED8] mx-auto" />
                            <div className="space-y-1 max-w-md mx-auto">
                              <p className="text-sm font-bold text-[#0F172A]">
                                Inline preview is not supported on this mobile browser for {activeFile.name}.
                              </p>
                              <p className="text-xs text-[#475569]">
                                Switch to the Text Reader to read the extracted pages or download the original file directly.
                              </p>
                            </div>
                            <div className="flex flex-wrap justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => setReaderDisplayMode('formatted')}
                                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D4ED8] text-white font-bold text-xs cursor-pointer"
                              >
                                Switch to Text Reader
                              </button>
                              <a
                                href={activeFile.blobUrl}
                                download={activeFile.name}
                                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-[#0F172A] font-bold text-xs inline-flex items-center gap-1.5"
                              >
                                <Download className="w-4 h-4" />
                                <span>Download Original</span>
                              </a>
                            </div>
                          </div>
                        </object>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Pane: Anatomy Companion & Highlights */}
              <div
                className={`lg:col-span-4 p-4 sm:p-5 bg-white dark:bg-[#0F172A] lg:border-l border-[#E2E8F0] dark:border-[#334155] space-y-5 lg:max-h-[760px] lg:overflow-y-auto ${
                  mobileReaderPane === 'companion' ? 'block' : 'hidden lg:block'
                }`}
              >
                {/* Anatomy Companion Box */}
                <div className="p-4 rounded-2xl bg-[#0F172A] text-white border border-[#1D4ED8]/50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-[#93C5FD] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#FCD34D]" />
                      <span>Anatomy Companion</span>
                    </h4>
                    {highlightedText && (
                      <button
                        type="button"
                        onClick={() => setHighlightedText('')}
                        className="text-[11px] text-[#93C5FD] hover:text-white underline cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-[#CBD5E1] leading-relaxed">
                    {isScanningAnatomy
                      ? 'Scanning visible page content for anatomical landmarks...'
                      : highlightedText
                      ? `Matched to selection: "${
                          highlightedText.length > 35 ? highlightedText.slice(0, 35) + '...' : highlightedText
                        }"`
                      : 'Matched from your document content. Highlight any passage to explore landmarks.'}
                  </p>

                  {companionMatch.region && (
                    <div className="text-[11px] font-bold text-[#FCD34D] uppercase tracking-wide">
                      Region · {companionMatch.region}
                    </div>
                  )}

                  <div
                    onClick={() =>
                      setInspectImage({
                        url: companionMatch.imageUrl,
                        title: companionMatch.title,
                        caption: companionMatch.description
                      })
                    }
                    className="group cursor-pointer rounded-xl overflow-hidden border border-white/20 bg-[#0B1120] relative"
                  >
                    <img
                      src={companionMatch.imageUrl}
                      alt={companionMatch.title}
                      className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-3">
                      <span className="text-[10px] font-bold text-[#93C5FD] uppercase tracking-wide flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        <span>Tap to Inspect Plate</span>
                      </span>
                      <h5 className="text-xs font-black text-white truncate">{companionMatch.title}</h5>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#CBD5E1] leading-relaxed bg-black/20 p-2.5 rounded-xl border border-white/10">
                    {companionMatch.description}
                  </p>

                  {companionMatch.clinicalCorrelation && (
                    <div className="p-2.5 rounded-xl bg-[#B45309]/25 border border-[#F59E0B]/40 text-[11px] text-[#FEF3C7] space-y-0.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#FCD34D] block">
                        Clinical Pearl
                      </span>
                      <p className="leading-relaxed">{companionMatch.clinicalCorrelation}</p>
                    </div>
                  )}

                  {companionMatch.pinnedStructures && companionMatch.pinnedStructures.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#93C5FD] block">
                        Landmarks
                      </span>
                      <p className="text-[11px] text-[#CBD5E1]">
                        {companionMatch.pinnedStructures.join(' · ')}
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => scanAnatomyWithAI(activeFile.text.slice(0, 3000))}
                    disabled={isScanningAnatomy}
                    className="w-full min-h-[42px] py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-[#DBEAFE] border border-white/15 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isScanningAnatomy ? 'animate-spin' : ''}`} />
                    <span>Rescan Page With Gemini</span>
                  </button>
                </div>

                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA] mb-2">
                    Document Summary
                  </h4>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed bg-[#F8FAFC] dark:bg-[#1E293B] p-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
                    {activeFile.summary}
                  </p>
                </div>

                {activeFile.learningObjectives?.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                      <span>Learning Objectives</span>
                    </h4>
                    <ul className="space-y-1.5">
                      {activeFile.learningObjectives.map((obj, i) => (
                        <li
                          key={i}
                          className="text-xs text-[#0F172A] dark:text-[#E8E5DC] flex items-start gap-2 bg-[#EFF6FF] dark:bg-[#1E293B] p-2.5 rounded-lg border border-[#D4E5DA] dark:border-[#334155]"
                        >
                          <span className="font-bold text-[#1D4ED8] dark:text-[#60A5FA] shrink-0">{i + 1}.</span>
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeFile.keyConcepts?.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#92400E] dark:text-[#FBBF24] flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F59E0B]" />
                      <span>Board Exam Pearls</span>
                    </h4>
                    {activeFile.keyConcepts.map((kc, i) => (
                      <div
                        key={i}
                        className="p-3 bg-[#FEF8EB] dark:bg-[#262118] border border-[#F3DFB6] dark:border-[#4A3B22] rounded-xl space-y-1 text-xs"
                      >
                        <div className="font-bold text-[#78350F] dark:text-[#FDE68A]">{kc.title}</div>
                        <p className="text-[#4A3D28] dark:text-[#CBD5E1] text-[11px] leading-relaxed">
                          {kc.content}
                        </p>
                        {kc.clinicalPearl && (
                          <div className="mt-1 pt-1.5 border-t border-[#F3DFB6] dark:border-[#4A3B22] text-[11px] font-bold text-[#92400E] dark:text-[#FBBF24]">
                            ★ {kc.clinicalPearl}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {activeFile.images && activeFile.images.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#E2E8F0] dark:border-[#334155]">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                      <span>Visual Exhibits</span>
                    </h4>
                    {activeFile.images.map((img, i) => (
                      <div
                        key={i}
                        onClick={() => setInspectImage(img)}
                        className="group cursor-pointer rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#334155] hover:border-[#1D4ED8] transition-all"
                      >
                        <img
                          src={img.url}
                          alt={img.title}
                          className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="p-2.5 bg-[#0F172A] text-white text-[11px] font-bold truncate">
                          {img.title}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTutorSubMode('viva');
                      setActiveTab('ai_tutor');
                      if (!currentVivaQuestion) requestVivaQuestion('');
                    }}
                    className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-black text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Brain className="w-4 h-4" />
                    <span>Let This File Ask You Questions</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('quiz')}
                    className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] hover:bg-[#E2E8F0] dark:hover:bg-[#334155] text-[#0F172A] dark:text-[#F1F5F9] font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                    <span>Practice Quiz ({activeFile.practiceQuestions.length} Qs)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: High-Yield Study Notes */}
        {activeTab === 'notes' && (
          <div className="p-4 sm:p-8 space-y-6 max-w-4xl mx-auto w-full">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                Preclinical Study Synthesis
              </div>
              <h3 className="text-lg sm:text-xl font-black text-[#0F172A] dark:text-[#F1F5F9]">
                Core Medical Concepts & Pathology Breakdown
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                {activeFile.summary}
              </p>
            </div>

            <div className="space-y-4">
              {activeFile.keyConcepts.map((concept, idx) => (
                <div
                  key={idx}
                  className="p-4 sm:p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] space-y-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-black flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <h4 className="font-bold text-sm text-[#0F172A] dark:text-[#F1F5F9]">{concept.title}</h4>
                  </div>
                  <p className="text-xs sm:text-sm text-[#3A453D] dark:text-[#CBD5E1] leading-relaxed whitespace-pre-line sm:pl-8">
                    {concept.content}
                  </p>
                  {concept.clinicalPearl && (
                    <div className="sm:ml-8 p-3 rounded-xl bg-[#EFF6FF] dark:bg-[#19261E] border border-[#BFDBFE] dark:border-[#334155] text-xs font-bold text-[#0F172A] dark:text-[#93C5FD] flex items-start gap-2">
                      <Zap className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" />
                      <span>{concept.clinicalPearl}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {activeFile.mnemonics && activeFile.mnemonics.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-[#E2E8F0] dark:border-[#334155]">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#8C4A27] dark:text-[#E07A5F] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>High-Yield Mnemonics</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeFile.mnemonics.map((m, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl border border-[#E8D5C4] dark:border-[#4A3828] bg-[#FDF7F2] dark:bg-[#241E19] space-y-1"
                    >
                      <div className="font-extrabold text-sm text-[#8C4A27] dark:text-[#F4A261] font-mono tracking-wider">
                        {m.code}
                      </div>
                      <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{m.expansion}</div>
                      <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">{m.explanation}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: File Practice Quiz */}
        {activeTab === 'quiz' && (
          <div className="p-4 sm:p-8 space-y-6 max-w-3xl mx-auto w-full">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0] dark:border-[#334155]">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  Practice Questions on {activeFile.name}
                </h3>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                  Questions grounded directly inside your uploaded document.
                </p>
              </div>
              <span className="text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                {activeFile.practiceQuestions.length} Questions
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                  <span>Generate Fresh Questions From This File</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <select
                    value={questionCountOpt}
                    onChange={e => setQuestionCountOpt(Number(e.target.value) as 3 | 5 | 8)}
                    className="min-h-[44px] text-xs px-3 py-1.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    <option value={3}>+3 Questions</option>
                    <option value={5}>+5 Questions</option>
                    <option value={8}>+8 Questions</option>
                  </select>
                  <select
                    value={questionStyleOpt}
                    onChange={e => setQuestionStyleOpt(e.target.value as 'mix' | 'mcq' | 'short_answer')}
                    className="min-h-[44px] text-xs px-3 py-1.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    <option value="mix">Mix (MCQ + Short)</option>
                    <option value="mcq">MCQ Only</option>
                    <option value="short_answer">Short Answer Only</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleGenerateMoreQuestions()}
                    disabled={isGeneratingQuestions}
                    className="min-h-[44px] flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingQuestions ? 'animate-spin' : ''}`} />
                    <span>{isGeneratingQuestions ? 'Reading File...' : 'Generate From File'}</span>
                  </button>
                </div>
              </div>
              {questionGenError && (
                <div className="p-3 rounded-xl bg-[#FDF2EE] dark:bg-[#3A1F18] border border-[#E07A5F]/40 text-[#8C4A27] dark:text-[#F4A261] text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{questionGenError}</span>
                </div>
              )}
            </div>

            <div className="space-y-5">
              {activeFile.practiceQuestions.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-[#CBD5E1] dark:border-[#334155] text-center">
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                    No questions generated yet. Tap <strong>Generate From File</strong> above to create questions from your file.
                  </p>
                </div>
              ) : (
                activeFile.practiceQuestions.map((q, qIdx) => {
                  const isShortAnswer = q.type === 'short_answer';
                  const userSelected = quizAnswers[qIdx];
                  const userShortText = shortAnswers[qIdx] || '';
                  const keywords = q.shortAnswerKeywords || [];
                  const matchedKeywords = keywords.filter(kw =>
                    userShortText.toLowerCase().includes(kw.toLowerCase())
                  );
                  const isCorrect = isShortAnswer
                    ? userShortText.trim().length > 0 &&
                      (keywords.length === 0 || matchedKeywords.length >= Math.ceil(keywords.length / 2))
                    : userSelected === q.correctAnswerIndex;

                  return (
                    <div
                      key={qIdx}
                      className="p-4 sm:p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] space-y-4"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                        <span>
                          Question {qIdx + 1} of {activeFile.practiceQuestions.length}
                        </span>
                        <span className="uppercase tracking-wider text-[10px] font-mono">
                          {isShortAnswer ? 'SHORT ANSWER' : 'MCQ'}
                        </span>
                      </div>

                      <p className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed">
                        {q.question}
                      </p>

                      {q.sourceSection && (
                        <div className="text-[11px] text-[#0F172A] dark:text-[#DBEAFE] bg-[#EFF6FF] dark:bg-[#19261E] border border-[#BFDBFE] dark:border-[#334155] rounded-lg px-3 py-1.5 flex items-start gap-1.5">
                          <Quote className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" />
                          <span>
                            <strong>From File:</strong> {q.sourceSection}
                          </span>
                        </div>
                      )}

                      {isShortAnswer ? (
                        <div className="space-y-2">
                          <textarea
                            rows={3}
                            disabled={quizSubmitted}
                            value={userShortText}
                            onChange={e => setShortAnswers(prev => ({ ...prev, [qIdx]: e.target.value }))}
                            placeholder="Type your answer based on your file..."
                            className="w-full p-3 text-xs rounded-xl border border-[#CBD5E1] dark:border-[#334155] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#0F172A] disabled:opacity-75"
                          />
                          {quizSubmitted && q.modelAnswer && (
                            <div className="p-3 rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] text-xs space-y-1">
                              <span className="font-bold text-[#0F172A] dark:text-[#F1F5F9] block">
                                Model Answer From File:
                              </span>
                              <p className="text-[#475569] dark:text-[#94A3B8] leading-relaxed">{q.modelAnswer}</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        q.options && (
                          <div className="space-y-2">
                            {q.options.map((opt, optIdx) => {
                              const isSelected = userSelected === optIdx;
                              let btnClass =
                                'border-[#E2E8F0] dark:border-[#334155] hover:border-[#1D4ED8] bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9]';

                              if (quizSubmitted) {
                                if (optIdx === q.correctAnswerIndex) {
                                  btnClass =
                                    'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E3A2B] text-[#0F172A] dark:text-[#DBEAFE] font-bold';
                                } else if (isSelected) {
                                  btnClass =
                                    'border-[#8C4A27] bg-[#FDF2EE] dark:bg-[#3A1F18] text-[#8C4A27] dark:text-[#F4A261]';
                                }
                              } else if (isSelected) {
                                btnClass =
                                  'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E3A2B] text-[#0F172A] dark:text-[#DBEAFE] font-bold';
                              }

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  onClick={() => {
                                    if (!quizSubmitted) {
                                      setQuizAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
                                    }
                                  }}
                                  className={`w-full min-h-[46px] p-3.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between cursor-pointer ${btnClass}`}
                                >
                                  <span>{opt}</span>
                                  {quizSubmitted && optIdx === q.correctAnswerIndex && (
                                    <Check className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 ml-2" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )
                      )}

                      {quizSubmitted && (
                        <div
                          className={`p-3.5 rounded-xl text-xs space-y-1.5 ${
                            isCorrect
                              ? 'bg-[#EFF6FF] dark:bg-[#1E3A2B] border border-[#BFDBFE] dark:border-[#334155] text-[#0F172A] dark:text-[#DBEAFE]'
                              : 'bg-[#FEF8EB] dark:bg-[#262118] border border-[#F3DFB6] dark:border-[#4A3B22] text-[#78350F] dark:text-[#FDE68A]'
                          }`}
                        >
                          <div className="font-bold flex items-center gap-1.5">
                            {isCorrect ? (
                              <CheckCircle className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                            ) : (
                              <X className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" />
                            )}
                            <span>{isCorrect ? 'Correct' : 'Review Explanation'}</span>
                          </div>
                          <p className="leading-relaxed">{q.explanation}</p>
                          {q.clinicalPearl && (
                            <div className="font-bold mt-1 text-[11px]">★ Pearl: {q.clinicalPearl}</div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {activeFile.practiceQuestions.length > 0 && (
              <div className="pt-2 flex justify-end">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={() => setQuizSubmitted(true)}
                    className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs cursor-pointer"
                  >
                    Check Answers & Review
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setQuizSubmitted(false);
                      setQuizAnswers({});
                      setShortAnswers({});
                    }}
                    className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E40AF] text-white font-bold text-xs cursor-pointer"
                  >
                    Retake File Quiz
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3.5: Ask File / Interactive AI Questioner */}
        {activeTab === 'ai_tutor' && (
          <div className="p-4 sm:p-8 space-y-5 max-w-4xl mx-auto w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0] dark:border-[#334155]">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-2">
                  <Brain className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                  <span className="truncate">Interactive Examiner & Q&A</span>
                </h3>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                  Let <strong>{activeFile.name}</strong> quiz you directly from its text, or ask Gemini anything inside it.
                </p>
              </div>

              <div className="flex items-center bg-[#EFF6FF] dark:bg-[#1E293B] p-1 rounded-xl border border-[#E2E8F0] dark:border-[#334155] text-xs">
                <button
                  type="button"
                  onClick={() => setTutorSubMode('viva')}
                  className={`flex-1 sm:flex-initial min-h-[42px] px-3.5 py-2 rounded-lg font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    tutorSubMode === 'viva'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  <Brain className="w-3.5 h-3.5" />
                  <span>File Quizzes You</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTutorSubMode('chat')}
                  className={`flex-1 sm:flex-initial min-h-[42px] px-3.5 py-2 rounded-lg font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    tutorSubMode === 'chat'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Ask Gemini</span>
                </button>
              </div>
            </div>

            {tutorSubMode === 'viva' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#0F172A] text-white">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-[#CBD5E1] font-semibold">Difficulty:</span>
                      <select
                        value={vivaDifficulty}
                        onChange={e =>
                          setVivaDifficulty(e.target.value as 'foundational' | 'challenging' | 'board_level')
                        }
                        className="min-h-[40px] bg-white/10 text-white border border-white/20 rounded-lg px-2.5 py-1 text-xs font-bold"
                      >
                        <option value="foundational" className="text-[#0F172A]">
                          Foundational Recall
                        </option>
                        <option value="challenging" className="text-[#0F172A]">
                          Challenging Mechanism
                        </option>
                        <option value="board_level" className="text-[#0F172A]">
                          Board / Clinical Vignette
                        </option>
                      </select>
                    </div>
                    {vivaStats.answered > 0 && (
                      <div className="px-3 py-1 rounded-lg bg-white/10 text-[#93C5FD] text-xs font-bold flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5" />
                        <span>
                          Answered: {vivaStats.answered} · Avg {(vivaStats.totalScore / vivaStats.answered).toFixed(1)}/10
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => requestVivaQuestion()}
                    disabled={isLoadingViva}
                    className="w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF3E3] hover:bg-white text-[#0F172A] font-black text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingViva ? 'animate-spin' : ''}`} />
                    <span>{currentVivaQuestion ? 'Next Question From File' : 'Ask Me a Question'}</span>
                  </button>
                </div>

                {vivaFocusExcerpt && (
                  <div className="p-3 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#BFDBFE] dark:border-[#334155] text-xs text-[#0F172A] dark:text-[#DBEAFE] flex items-center justify-between gap-3">
                    <div className="truncate">
                      <span className="font-bold">Focused Passage:</span> "{vivaFocusExcerpt.slice(0, 120)}
                      {vivaFocusExcerpt.length > 120 ? '...' : ''}"
                    </div>
                    <button
                      type="button"
                      onClick={() => setVivaFocusExcerpt('')}
                      className="min-h-[36px] px-2 text-[#1D4ED8] dark:text-[#60A5FA] font-bold shrink-0 cursor-pointer"
                    >
                      Use Whole File
                    </button>
                  </div>
                )}

                {vivaError && (
                  <div className="p-3.5 rounded-xl bg-[#FDF2EE] dark:bg-[#3A1F18] border border-[#E07A5F]/40 text-[#8C4A27] dark:text-[#F4A261] text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{vivaError}</span>
                  </div>
                )}

                {!currentVivaQuestion && !isLoadingViva && (
                  <div className="p-8 sm:p-10 rounded-2xl border-2 border-dashed border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-center space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] dark:bg-[#0F172A] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center mx-auto">
                      <Brain className="w-6 h-6" />
                    </div>
                    <div className="space-y-1 max-w-md mx-auto">
                      <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                        Ready to Be Quizzed by Your File?
                      </h4>
                      <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                        Gemini reads <strong>{activeFile.name}</strong> and asks questions grounded inside it, then grades your response with missing medical terms.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => requestVivaQuestion()}
                      className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs cursor-pointer"
                    >
                      Start Questioning From File →
                    </button>
                  </div>
                )}

                {isLoadingViva && !currentVivaQuestion && (
                  <div className="p-10 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-center space-y-2">
                    <RefreshCw className="w-6 h-6 text-[#1D4ED8] dark:text-[#60A5FA] animate-spin mx-auto" />
                    <p className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                      Reading your file to craft a targeted question...
                    </p>
                  </div>
                )}

                {currentVivaQuestion && (
                  <div className="p-4 sm:p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                        {currentVivaQuestion.topicTag || 'Question From Your File'}
                      </span>
                      <div className="flex items-center gap-3">
                        {currentVivaQuestion.hint && (
                          <button
                            type="button"
                            onClick={() => setVivaShowHint(!vivaShowHint)}
                            className="min-h-[36px] text-xs font-bold text-[#B45309] dark:text-[#F59E0B] flex items-center gap-1 cursor-pointer"
                          >
                            <Lightbulb className="w-3.5 h-3.5" />
                            <span>{vivaShowHint ? 'Hide Hint' : 'Hint'}</span>
                          </button>
                        )}
                        {currentVivaQuestion.sourceQuoteFromFile && (
                          <button
                            type="button"
                            onClick={() => setVivaShowSource(!vivaShowSource)}
                            className="min-h-[36px] text-xs font-bold text-[#475569] dark:text-[#94A3B8] flex items-center gap-1 cursor-pointer"
                          >
                            <Quote className="w-3.5 h-3.5" />
                            <span>{vivaShowSource ? 'Hide Quote' : 'Source'}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed">
                      {currentVivaQuestion.question}
                    </p>

                    {vivaShowHint && currentVivaQuestion.hint && (
                      <div className="p-3 rounded-xl bg-[#FEF8EB] dark:bg-[#262118] border border-[#F3DFB6] dark:border-[#4A3B22] text-xs text-[#78350F] dark:text-[#FDE68A]">
                        <strong>Hint:</strong> {currentVivaQuestion.hint}
                      </div>
                    )}

                    {vivaShowSource && currentVivaQuestion.sourceQuoteFromFile && (
                      <div className="p-3 rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] text-xs text-[#475569] dark:text-[#94A3B8] font-mono">
                        <strong>Passage:</strong> "{currentVivaQuestion.sourceQuoteFromFile}"
                      </div>
                    )}

                    <form onSubmit={submitVivaAnswer} className="space-y-3 pt-1">
                      <textarea
                        rows={4}
                        value={vivaStudentAnswer}
                        onChange={e => setVivaStudentAnswer(e.target.value)}
                        disabled={isLoadingViva}
                        placeholder="Write your answer using concepts and terms from your file..."
                        className="w-full p-3.5 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] dark:border-[#334155] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#0F172A]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                          {currentVivaQuestion.clinicalRelevance}
                        </span>
                        <button
                          type="submit"
                          disabled={isLoadingViva || !vivaStudentAnswer.trim()}
                          className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {isLoadingViva ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>Grading...</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>Submit Answer</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>

                    {vivaEvaluation && (
                      <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-[#0F172A] text-white space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/15">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`px-3 py-1 rounded-lg text-xs font-black ${
                                vivaEvaluation.score >= 7
                                  ? 'bg-[#3B82F6] text-[#0D2117]'
                                  : vivaEvaluation.score >= 4
                                  ? 'bg-[#F59E0B] text-[#261802]'
                                  : 'bg-[#E07A5F] text-white'
                              }`}
                            >
                              Score: {vivaEvaluation.score}/10 — {vivaEvaluation.verdict}
                            </span>
                            {vivaEvaluation.xpAwarded && (
                              <span className="text-xs font-bold text-[#93C5FD]">
                                +{vivaEvaluation.xpAwarded} XP
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => requestVivaQuestion()}
                            className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#FAF3E3] hover:bg-white text-[#0F172A] font-black text-xs cursor-pointer"
                          >
                            Next Question →
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-xl bg-white/10 border border-white/10 space-y-1">
                            <span className="font-bold text-[#93C5FD] block">What You Got Right:</span>
                            <p className="text-[#E8E5DC] leading-relaxed">{vivaEvaluation.whatWasCorrect}</p>
                          </div>
                          <div className="p-3 rounded-xl bg-white/10 border border-white/10 space-y-1">
                            <span className="font-bold text-[#FCD34D] block">Missing Key Points:</span>
                            <p className="text-[#E8E5DC]">
                              {vivaEvaluation.missingMedicalKeywords?.length > 0
                                ? vivaEvaluation.missingMedicalKeywords.join(' · ')
                                : 'Great coverage!'}
                            </p>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-black/25 border border-white/10 text-xs space-y-1">
                          <span className="font-bold text-[#93C5FD] block">Model Answer Grounded in File:</span>
                          <p className="text-[#F1F5F9] leading-relaxed">{vivaEvaluation.modelTextbookAnswer}</p>
                        </div>

                        {vivaEvaluation.fileEvidenceQuote && (
                          <div className="p-3 rounded-xl bg-black/20 border border-white/10 text-[11px] text-[#CBD5E1] font-mono">
                            <span className="text-[#93C5FD] font-bold">Evidence: </span>"
                            {vivaEvaluation.fileEvidenceQuote}"
                          </div>
                        )}

                        <p className="text-xs text-[#CBD5E1] leading-relaxed">
                          <strong className="text-white">Examiner Feedback:</strong> {vivaEvaluation.examinerFeedback}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {tutorSubMode === 'chat' && (
              <div className="space-y-4">
                {chatFocusExcerpt && (
                  <div className="p-3 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#BFDBFE] dark:border-[#334155] text-xs text-[#0F172A] dark:text-[#DBEAFE] flex items-center justify-between gap-3">
                    <div className="truncate">
                      <span className="font-bold">Focused Passage:</span> "{chatFocusExcerpt.slice(0, 120)}
                      {chatFocusExcerpt.length > 120 ? '...' : ''}"
                    </div>
                    <button
                      type="button"
                      onClick={() => setChatFocusExcerpt('')}
                      className="min-h-[36px] px-2 font-bold text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {[
                    'Ask me 3 rapid-fire questions from this file',
                    'Explain the main mechanism step by step',
                    'What exam traps appear in this file?'
                  ].map((promptText, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => sendFileChatQuestion(promptText)}
                      disabled={isSendingChat}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#1E293B] hover:bg-[#EFF6FF] dark:hover:bg-[#334155] border border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#F1F5F9] text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
                    >
                      {promptText}
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#151C18] p-4 min-h-[280px] max-h-[440px] overflow-y-auto space-y-3">
                  {(chatHistoryByFile[activeFile.id] || []).length === 0 ? (
                    <div className="text-center py-10 text-xs text-[#475569] dark:text-[#94A3B8] space-y-2">
                      <MessageSquare className="w-8 h-8 text-[#1D4ED8] dark:text-[#60A5FA] mx-auto opacity-80" />
                      <p className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        Ask Gemini anything about <strong>{activeFile.name}</strong>
                      </p>
                      <p>Answers cite passages and concepts directly from your uploaded document.</p>
                    </div>
                  ) : (
                    (chatHistoryByFile[activeFile.id] || []).map((msg, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                          msg.role === 'user'
                            ? 'bg-[#1D4ED8] text-white ml-6 sm:ml-16'
                            : 'bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#F1F5F9] mr-4 sm:mr-12'
                        }`}
                      >
                        <div
                          className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${
                            msg.role === 'user'
                              ? 'text-[#DBEAFE]'
                              : 'text-[#1D4ED8] dark:text-[#60A5FA]'
                          }`}
                        >
                          {msg.role === 'user' ? 'You' : 'Gemini File Tutor'}
                        </div>
                        {msg.content}
                      </div>
                    ))
                  )}

                  {isSendingChat && (
                    <div className="p-3 rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] text-xs text-[#475569] dark:text-[#94A3B8] flex items-center gap-2 mr-12">
                      <RefreshCw className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] animate-spin" />
                      <span>Reading your file to answer...</span>
                    </div>
                  )}
                </div>

                {chatError && (
                  <div className="p-3 rounded-xl bg-[#FDF2EE] dark:bg-[#3A1F18] border border-[#E07A5F]/40 text-[#8C4A27] dark:text-[#F4A261] text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{chatError}</span>
                  </div>
                )}

                <form
                  onSubmit={e => {
                    e.preventDefault();
                    sendFileChatQuestion();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    disabled={isSendingChat}
                    placeholder={`Ask about ${activeFile.name}...`}
                    className="flex-1 min-h-[46px] text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9]"
                  />
                  <button
                    type="submit"
                    disabled={isSendingChat || !chatInput.trim()}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Ask</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Full Text Search */}
        {activeTab === 'search' && (
          <div className="p-4 sm:p-8 space-y-5 max-w-4xl mx-auto w-full">
            <div className="space-y-2">
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Search Document Text
              </h3>
              <div className="relative">
                <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="Search for any anatomy, syndrome, drug, or enzyme..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full min-h-[46px] text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>
            </div>

            {searchQuery ? (
              <div className="space-y-2">
                <div className="text-xs text-[#475569] dark:text-[#94A3B8] font-semibold">
                  Found {searchResults.length} matching lines:
                </div>
                {searchResults.map((line, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl text-xs text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed font-mono"
                  >
                    {line}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-[#475569] dark:text-[#94A3B8] text-center py-8">
                Type above to find matching passages in <strong>{activeFile.name}</strong>.
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Personal Study Notes */}
        {activeTab === 'personal_notes' && (
          <div className="p-4 sm:p-8 space-y-4 max-w-4xl mx-auto w-full">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Personal Study Notes · {activeFile.name}
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Jot down mnemonics or clinical reflections while reading. Saved automatically to this device.
              </p>
            </div>

            <textarea
              rows={11}
              value={activeFile.userNotes || ''}
              onChange={e => handleUpdateNotes(e.target.value)}
              placeholder="Write your notes here..."
              className="w-full p-4 text-xs sm:text-sm font-mono rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]"
            />
          </div>
        )}

        {/* TAB 6: Flashcards */}
        {activeTab === 'flashcards' && (
          <div className="p-4 sm:p-8 space-y-5 max-w-3xl mx-auto w-full">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0] dark:border-[#334155]">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  Active Recall Flashcards
                </h3>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                  Generated directly from {activeFile.name}.
                </p>
              </div>
              <span className="text-xs font-bold text-[#B45309] dark:text-[#F59E0B]">
                Card {flashcardIndex + 1} of {activeFile.flashcards?.length || 1}
              </span>
            </div>

            {activeFile.flashcards && activeFile.flashcards.length > 0 ? (
              <div className="space-y-5">
                <div
                  onClick={() => setIsFlipped(!isFlipped)}
                  className={`w-full min-h-[260px] sm:min-h-[300px] p-6 sm:p-8 rounded-3xl border-2 cursor-pointer transition-all duration-300 flex flex-col justify-between ${
                    isFlipped
                      ? 'bg-[#0F172A] border-[#1D4ED8] text-white'
                      : 'bg-[#FAF3E3] dark:bg-[#1E293B] border-[#E3D3B3] dark:border-[#334155] text-[#0F172A] dark:text-[#F1F5F9]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[11px] font-extrabold uppercase tracking-wider ${
                        isFlipped ? 'text-[#93C5FD]' : 'text-[#1D4ED8] dark:text-[#60A5FA]'
                      }`}
                    >
                      {isFlipped ? 'Back · Answer' : 'Front · Recall Prompt'}
                    </span>
                    <span className="text-xs font-mono opacity-70">Tap to flip</span>
                  </div>

                  <div className="my-auto py-6 text-center space-y-3">
                    <p className="text-base sm:text-xl font-bold leading-relaxed">
                      {isFlipped
                        ? activeFile.flashcards[flashcardIndex].back
                        : activeFile.flashcards[flashcardIndex].front}
                    </p>
                    {isFlipped && activeFile.flashcards[flashcardIndex].mnemonic && (
                      <div className="inline-block mt-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-[#DBEAFE] text-xs font-bold">
                        ★ Mnemonic: {activeFile.flashcards[flashcardIndex].mnemonic}
                      </div>
                    )}
                  </div>

                  <div className="text-center text-xs opacity-75">
                    {isFlipped ? 'Review the explanation & proceed' : 'Recall the answer before flipping'}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFlipped(false);
                      setFlashcardIndex(prev =>
                        prev > 0 ? prev - 1 : (activeFile.flashcards?.length || 1) - 1
                      );
                    }}
                    className="min-h-[46px] px-4 sm:px-5 py-2.5 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] font-bold text-xs cursor-pointer"
                  >
                    ← Prev
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsFlipped(false)}
                      className="min-h-[46px] px-4 py-2 rounded-xl bg-[#FEF3C7] dark:bg-[#3A2E14] text-[#92400E] dark:text-[#FCD34D] font-bold text-xs cursor-pointer"
                    >
                      Hard
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsFlipped(false);
                        setFlashcardIndex(prev => (prev + 1) % (activeFile.flashcards?.length || 1));
                      }}
                      className="min-h-[46px] px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs cursor-pointer"
                    >
                      Got It / Next →
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-[#475569] dark:text-[#94A3B8] text-xs">
                No flashcards generated for this document yet.
              </div>
            )}
          </div>
        )}

        {/* TAB 7: Atlas Exhibits */}
        {activeTab === 'atlas' && (
          <div className="p-4 sm:p-8 space-y-6 max-w-4xl mx-auto w-full">
            <div className="space-y-1.5 pb-4 border-b border-[#E2E8F0] dark:border-[#334155]">
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Anatomical & Histological Atlas Plates
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Paired anatomical illustrations and landmark checklists for {activeFile.name}.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {activeFile.atlasExhibits && activeFile.atlasExhibits.length > 0 ? (
                activeFile.atlasExhibits.map((atlas, idx) => (
                  <div
                    key={idx}
                    className="bg-[#FFFFFF] dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden flex flex-col justify-between group"
                  >
                    <div>
                      <div
                        onClick={() =>
                          setInspectImage({
                            url: atlas.imageUrl,
                            title: atlas.title,
                            caption: atlas.description
                          })
                        }
                        className="relative overflow-hidden cursor-pointer h-48 bg-[#0B1120]"
                      >
                        <img
                          src={atlas.imageUrl}
                          alt={atlas.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end p-3">
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#FAF3E3] text-[#0F172A]">
                            Tap to Inspect Plate
                          </span>
                        </div>
                      </div>

                      <div className="p-4 space-y-1.5">
                        <h4 className="text-sm font-black text-[#0F172A] dark:text-[#F1F5F9]">{atlas.title}</h4>
                        <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                          {atlas.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 py-3 bg-[#EFF6FF]/60 dark:bg-[#0F172A] border-t border-[#E2E8F0] dark:border-[#334155] space-y-1">
                      <span className="text-[10px] font-bold text-[#475569] dark:text-[#9AA89D] uppercase tracking-wider block">
                        Landmarks
                      </span>
                      <p className="text-[11px] font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                        {atlas.pinnedStructures.join(' · ')}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-12 text-[#475569] dark:text-[#94A3B8] text-xs">
                  No atlas exhibits linked to this document.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Paste Medical Notes Modal */}
      {isPasteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#0F172A] rounded-t-3xl sm:rounded-3xl max-w-xl w-full shadow-xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-5 bg-[#0F172A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-black text-sm sm:text-base text-white">Paste Notes or Slides</h3>
                  <p className="text-[11px] text-[#CBD5E1]">
                    Turns pasted lecture text into summaries, objectives, and quiz questions
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPasteModalOpen(false)}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer flex items-center justify-center"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePasteSubmit} className="p-5 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1">
                  Document Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Krebs Cycle Regulation, Brachial Plexus Lesions"
                  value={pasteTitle}
                  onChange={e => setPasteTitle(e.target.value)}
                  className="w-full min-h-[44px] text-xs sm:text-sm p-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1">
                  Paste Study Text
                </label>
                <textarea
                  rows={8}
                  required
                  placeholder="Paste your lecture text, textbook paragraphs, or clinical case notes..."
                  value={pasteContent}
                  onChange={e => setPasteContent(e.target.value)}
                  className="w-full text-xs sm:text-sm p-3.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] font-mono text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsPasteModalOpen(false)}
                  className="w-1/3 min-h-[46px] py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] text-[#475569] dark:text-[#94A3B8] text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading || !pasteContent.trim()}
                  className="flex-1 min-h-[46px] py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-black text-xs cursor-pointer disabled:opacity-50"
                >
                  {isUploading ? 'Synthesizing...' : 'Generate Study Guide →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Image Inspection */}
      {inspectImage && (
        <MedicalImageViewerModal
          isOpen={!!inspectImage}
          onClose={() => setInspectImage(null)}
          imageUrl={inspectImage.url}
          title={inspectImage.title}
          caption={inspectImage.caption}
        />
      )}
    </div>
  );
};
