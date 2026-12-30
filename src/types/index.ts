export type Difficulty = 'simple' | 'medium' | 'hard' | 'difficult';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  university: string;
  levelOfStudy: string; // e.g. "Year 2 Preclinical", "Year 1 MBBS"
  targetExam?: string; // e.g. "USMLE Step 1", "Preclinical MBBS Finals"
  xp: number;
  level: number;
  levelTitle: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string; // YYYY-MM-DD
  activityDays: string[]; // ['2026-10-01', '2026-10-02', ...]
  quizzesTaken: number;
  quizzesWon: number;
  totalQuestionsAnswered: number;
  correctAnswers: number;
  rank: number;
  achievements: string[];
  role: 'student' | 'admin';
  completedTopicIds: string[];
  inProgressTopicIds: string[];
  friendsCount: number;
  bio?: string;
}

export interface MedicalDiagramLabel {
  id: string;
  name: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  description: string;
  clinicalSignificance: string;
}

export interface MedicalDiagram {
  id: string;
  title: string;
  category: string;
  type: 'heart' | 'brachial_plexus' | 'nephron' | 'ecg' | 'glycolysis' | 'histology' | 'autonomic_receptors' | 'cellular_necrosis' | 'cavernous_sinus' | 'respiratory_gas_exchange' | 'femoral_triangle' | 'lungs' | 'inguinal' | 'circle_of_willis' | 'spirometry' | 'gluconeogenesis' | 'celiac_trunk' | 'cervical_triangles' | 'acid_base' | 'malaria_lifecycle' | 'antimicrobial_targets' | 'lipoproteins' | 'bone_haversian' | 'action_potential' | 'virchow_triad' | 'clavicle' | 'scapula' | 'humerus' | 'radius_ulna' | 'carpal_hand' | 'femur' | 'pelvis' | 'tibia_fibula' | 'vertebral_column' | 'sternum_ribs' | 'skull_cranium' | string;
  description: string;
  labels: MedicalDiagramLabel[];
  credit: string;
}

export interface TopicMnemonic {
  code: string;
  expansion: string;
  explanation: string;
}

export interface KeyConcept {
  title: string;
  content: string;
  clinicalPearl?: string;
  clinicalPrecision?: string;
}

export interface TopicImage {
  id: string;
  url: string;
  title: string;
  caption?: string;
  type?: 'histology' | 'anatomy' | 'radiology' | 'pathology' | 'ecg' | 'clinical';
  uploadedBy?: string;
}

export interface PdfSourceInfo {
  fileName: string;
  pageCount?: number;
  uploadedAt: string;
  fileSize?: string;
  previewUrl?: string;
}

export interface TextbookFigure {
  id: string;
  figureNumber: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  diagramType?: MedicalDiagram['type'] | string;
  caption: string;
  highYieldCallouts: string[];
}

export interface PathophysiologyStep {
  stepNumber: number;
  trigger: string;
  mechanism: string;
  clinicalSign: string;
}

export interface ComparisonTableRow {
  entity: string;
  columns: string[];
}

export interface ComparisonTable {
  title: string;
  headers: string[];
  rows: ComparisonTableRow[];
}

export interface ClinicalVignette {
  patientAgeGender: string;
  chiefComplaint: string;
  historyAndExam: string;
  findings: string;
  boardTakeaway: string;
}

export interface Topic {
  id: string;
  subjectId: string;
  title: string;
  order: number;
  difficulty: Difficulty;
  estimatedMinutes: number;
  learningObjectives: string[];
  summary: string;
  fastGrabPoints?: string[];
  keyConcepts?: KeyConcept[];
  clinicalCorrelations?: string[];
  mnemonics?: TopicMnemonic[];
  diagramId?: string;
  quizQuestionsCount: number;
  images?: TopicImage[];
  pdfSource?: PdfSourceInfo;
  clinicalVignette?: ClinicalVignette;
  pathophysiologyFlowchart?: {
    title: string;
    steps: PathophysiologyStep[];
  };
  comparisonTable?: ComparisonTable;
  examinerTraps?: string[];
  figures?: TextbookFigure[];
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  description: string;
  iconName: string;
  color: string;
  gradient: string;
  topicsCount: number;
  topics: Topic[];
}

export type QuestionType = 'mcq' | 'true_false' | 'image_based' | 'clinical_vignette' | 'short_answer' | 'essay' | 'identify_object';

export type QuestionDivision = 'basic' | 'clinical' | 'obj' | 'short_answer' | 'identify_object' | 'theory';

export interface EssayRubricItem {
  criteria: string;
  points: number;
}

export interface Question {
  id: string;
  subjectId: string;
  topicId: string;
  topicTitle: string;
  title: string;
  type: QuestionType;
  division?: QuestionDivision;
  question: string;
  clinicalVignette?: string;
  options?: string[]; // for mcq, true_false, clinical_vignette, obj
  correctAnswerIndex?: number; // for mcq, obj
  shortAnswerKeywords?: string[]; // keywords or accepted synonyms for short_answer
  modelAnswer?: string; // comprehensive model answer for short_answer and essay
  identifyTarget?: {
    structureName: string;
    landmarkPin: string;
    region: string;
    actionOrFunction?: string;
  };
  essayRubric?: EssayRubricItem[]; // rubric breakdown for essay
  maxScore?: number;
  imageUrl?: string; // high-resolution medical imaging, histology, or diagram
  imageCaption?: string;
  explanation: string;
  clinicalPearl: string;
  difficulty: Difficulty;
  diagramId?: string;
  isOfficial: boolean;
  creatorName?: string;
  source?: string;
}

export interface QuizAttemptAnswer {
  questionId: string;
  selectedOption?: number;
  textAnswer?: string;
  isCorrect: boolean;
  pointsEarned?: number;
  maxPoints?: number;
  feedback?: string;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  userName: string;
  quizTitle: string;
  subjectId: string;
  topicId: string;
  difficulty: Difficulty;
  score: number;
  totalQuestions: number;
  accuracy: number;
  xpEarned: number;
  timestamp: string;
  answers: QuizAttemptAnswer[];
}

export interface LiveParticipant {
  id: string;
  name: string;
  avatar: string;
  university: string;
  score: number;
  accuracy: number;
  answersCount: number;
  isHost: boolean;
  ready: boolean;
}

export interface LiveQuizRoom {
  id: string;
  code: string; // e.g. "MS48291"
  title: string;
  subjectId: string;
  topicId: string;
  difficulty: Difficulty;
  hostId: string;
  hostName: string;
  timePerQuestion: number; // seconds (default 20)
  questions: Question[];
  participants: LiveParticipant[];
  status: 'waiting' | 'in_progress' | 'completed';
  currentQuestionIndex: number;
  startedAt?: number;
  questionStartTime?: number;
}

export interface FriendChallenge {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderUniversity: string;
  receiverId: string;
  receiverName: string;
  receiverAvatar: string;
  subjectId: string;
  subjectName: string;
  topicId: string;
  topicTitle: string;
  difficulty: Difficulty;
  questionCount: number;
  questions: Question[];
  senderScore?: number;
  senderAccuracy?: number;
  receiverScore?: number;
  receiverAccuracy?: number;
  senderTimeSeconds?: number;
  receiverTimeSeconds?: number;
  status: 'pending' | 'accepted' | 'completed' | 'declined';
  winnerId?: string;
  createdAt: string;
}

export interface Flashcard {
  id: string;
  userId: string;
  subjectId: string;
  subjectName: string;
  topicId: string;
  topicTitle: string;
  front: string;
  back: string;
  highYieldFact?: string;
  rating?: 'easy' | 'medium' | 'hard';
  repetitions: number;
  lastReviewed?: string;
  isAiGenerated?: boolean;
  mastered?: boolean;
  conceptTag?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'quiz' | 'streak' | 'xp' | 'mastery' | 'competition' | 'module';
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string;
  progress?: number;
  maxProgress?: number;
  tier?: 'bronze' | 'silver' | 'gold' | 'diamond';
  subjectId?: string;
  subjectName?: string;
  badgeColor?: string;
  lore?: string;
  progressPercentage?: number;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'streak' | 'challenge' | 'achievement' | 'quiz' | 'level';
  read: boolean;
  timestamp: string;
  actionUrl?: string;
}

export interface LeaderboardUser {
  rank: number;
  id: string;
  name: string;
  avatar: string;
  university: string;
  levelOfStudy: string;
  xp: number;
  level: number;
  levelTitle: string;
  currentStreak: number;
  accuracy: number;
  quizzesTaken: number;
}
