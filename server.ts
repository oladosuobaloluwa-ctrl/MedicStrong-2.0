import express from 'express';
import type { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import zlib from 'zlib';
import dotenv from 'dotenv';
import * as pdfParseModule from 'pdf-parse';
import { GoogleGenAI, Type, createPartFromUri } from '@google/genai';
import { createInitialsAvatarUri } from './src/utils/avatar.ts';
import {
  INITIAL_SUBJECTS,
  INITIAL_QUESTIONS,
  INITIAL_FLASHCARDS,
  INITIAL_ACHIEVEMENTS,
  MEDICAL_DIAGRAMS
} from './src/server/data.ts';
import { MEDICAL_SCHOOL_EXAM_PAPERS } from './src/data/medicalSchoolPastQuestions.ts';
import {
  getQuestionXpReward,
  evaluateTextResponseMatch,
  QuestionFormat,
  QuestionToughness
} from './src/data/pastQuestionsXp.ts';
import { BONE_ATLAS_PLATES } from './src/data/boneAtlasData.ts';
import type {
  User,
  Question,
  QuizAttempt,
  LiveQuizRoom,
  FriendChallenge,
  Flashcard,
  AppNotification,
  Difficulty,
  Achievement
} from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Allow GitHub Pages / deployed frontends to call a hosted Node API via VITE_API_BASE_URL
app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (
    origin &&
    (/^https:\/\/oladosuobaloluwa-ctrl\.github\.io$/i.test(origin) ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) ||
      /^https:\/\/[a-z0-9.-]+\.(run\.app|onrender\.com|github\.io)$/i.test(origin))
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type,Authorization,x-file-name,x-mime-type,x-user-id,x-subject-id,x-page-count'
    );
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

const GEMINI_MODEL = 'gemini-helium';
const GEMINI_FAST_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-helium', 'gemini-4-hydrogen'];

let firebaseWebApiKey = '';
let firebaseProjectId = '';
let firebaseOAuthClientId = '';
try {
  const fbCfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(fbCfgPath)) {
    const fbCfg = JSON.parse(fs.readFileSync(fbCfgPath, 'utf-8'));
    firebaseWebApiKey = String(fbCfg.apiKey || '');
    firebaseProjectId = String(fbCfg.projectId || '');
    firebaseOAuthClientId = String(fbCfg.oAuthClientId || '');
  }
} catch (cfgErr) {
  console.warn('[Auth] Could not load firebase-applet-config.json:', cfgErr);
}

interface VerifiedGoogleUser {
  uid: string;
  email: string;
  name: string;
  avatar: string;
}

async function verifyGoogleToken(params: {
  idToken?: string;
  googleCredential?: string;
}): Promise<VerifiedGoogleUser> {
  if (params.idToken) {
    if (!firebaseWebApiKey) {
      const err: any = new Error('Firebase Web API key is not configured on the server.');
      err.status = 500;
      throw err;
    }
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: params.idToken })
      }
    );
    const data: any = await resp.json().catch(() => ({}));
    const acct = data?.users?.[0];
    if (!resp.ok || !acct?.email) {
      const err: any = new Error(
        `Google sign-in token could not be verified against Firebase project "${firebaseProjectId}". Please sign in again.`
      );
      err.status = 401;
      throw err;
    }
    const email = String(acct.email).trim().toLowerCase();
    const displayName = String(acct.displayName || email.split('@')[0]).trim();
    return {
      uid: String(acct.localId || ''),
      email,
      name: displayName,
      avatar: String(acct.photoUrl || createInitialsAvatarUri(displayName))
    };
  }

  if (params.googleCredential) {
    const resp = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(params.googleCredential)}`
    );
    const data: any = await resp.json().catch(() => ({}));
    if (!resp.ok || !data?.email) {
      const err: any = new Error('Google credential could not be verified. Please sign in again.');
      err.status = 401;
      throw err;
    }
    if (firebaseOAuthClientId && data.aud && data.aud !== firebaseOAuthClientId) {
      const err: any = new Error(
        `Google credential client ID mismatch (${data.aud} != ${firebaseOAuthClientId}) for project "${firebaseProjectId}".`
      );
      err.status = 401;
      throw err;
    }
    if (data.email_verified !== 'true' && data.email_verified !== true) {
      const err: any = new Error('Please use a verified Google / Gmail account.');
      err.status = 401;
      throw err;
    }
    const email = String(data.email).trim().toLowerCase();
    const displayName = String(data.name || email.split('@')[0]).trim();
    return {
      uid: String(data.sub || ''),
      email,
      name: displayName,
      avatar: String(data.picture || createInitialsAvatarUri(displayName))
    };
  }

  const err: any = new Error('Please sign in with your Google / Gmail account.');
  err.status = 401;
  throw err;
}

const DUAL_MEDICAL_STANDARD_GUIDE = `DUAL MEDICAL CURRICULUM & EXAMINATION STANDARD (MANDATORY):
1. USMLE Step 1 / Step 2 CK & International Textbook Standard:
   - Write at the rigor of First Aid, Robbins & Cotran, Guyton & Hall, Netter's Clinical Anatomy, Gray's Anatomy, and Lippincott Biochemistry/Pharmacology.
   - Emphasize mechanistic reasoning (cause -> pathway/structure -> pathology -> clinical sign/lab -> management), high-yield pathognomonic clues, diagnostic thresholds, classic examiner traps, and crisp Greek/biochemical notation (α, β, γ, μ, →, ↑, ↓).
2. Nigerian Medical Community / MDCN & West African MBBS Standard:
   - Align with the Medical and Dental Council of Nigeria (MDCN) core curriculum, Nigerian university MBBS exams (2nd MB / Part 1 Preclinical through Final MBBS: UI, UNILAG, LASU, OAU, ABU, UNN, UNIBEN), and West African College (WACP/WACS) expectations.
   - Prepare students for BOTH USMLE-style clinical vignettes AND Nigerian/West African MBBS essay, short-answer, OSPE/spotter, and oral viva exams.
   - Where clinically relevant to the topic (never forcing off-topic claims), integrate Nigerian/West African epidemiological and resource-aware clinical correlates (e.g., sickle cell disease, Plasmodium falciparum malaria, pulmonary/extrapulmonary TB, typhoid perforation, Lassa fever, hypertensive heart disease, eclampsia/PPH, G6PD deficiency, helminthic/schistosomal disease, and practical bedside/low-resource diagnostic clues alongside gold-standard tests).
3. Source Grounding Rule (for uploaded files):
   - Keep EVERY factual claim from an uploaded file strictly faithful to the document. Clearly label any added USMLE or Nigerian/MDCN board correlation pearl so students can distinguish file content from supplemental exam pearls.`;

// Initialize Gemini with standard telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build'
    }
  }
});

function formatGeminiError(err: any): { status: number; message: string } {
  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message: 'GEMINI_API_KEY is missing. Please add your Gemini API key in Settings > Secrets to enable file reading and AI questioning.'
    };
  }
  const status = Number(err?.status || err?.statusCode || 500);
  const rawMsg = String(err?.message || err || 'Unknown Gemini API error');
  if (status === 401 || status === 403 || /api key|permission|unauthenticated/i.test(rawMsg)) {
    return {
      status: status === 401 ? 401 : 403,
      message: 'Gemini API authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.'
    };
  }
  if (status === 429 || /quota|rate limit|resource_exhausted/i.test(rawMsg)) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.'
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: `Gemini AI request failed: ${rawMsg}`
  };
}

async function generateSocraticWithInteractions(params: {
  input: string;
  systemInstruction: string;
  timeoutMs?: number;
}): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    const missingErr: any = new Error('GEMINI_API_KEY is missing in environment');
    missingErr.status = 503;
    throw missingErr;
  }

  const attempts: Array<{ model: string; thinkingLevel?: 'low' | 'minimal' }> = [
    { model: GEMINI_FAST_MODEL },
    { model: GEMINI_MODEL, thinkingLevel: 'low' }
  ];

  const perAttemptTimeoutMs = Math.min(params.timeoutMs ?? 20000, 30000);
  let lastError: any;

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const payload: any = {
        model: attempt.model,
        input: params.input,
        system_instruction: params.systemInstruction,
        store: false
      };
      if (attempt.thinkingLevel) {
        payload.generation_config = { thinking_level: attempt.thinkingLevel };
      }

      const apiCall = ai.interactions.create(payload, { signal: controller.signal });
      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          const timeoutErr: any = new Error(`Gemini request timed out on ${attempt.model}`);
          timeoutErr.status = 504;
          reject(timeoutErr);
        }, perAttemptTimeoutMs);
      });

      const interaction: any = await Promise.race([apiCall, timeoutPromise]);
      const text = typeof interaction?.output_text === 'string' ? interaction.output_text.trim() : '';
      if (text) return text;
      throw new Error(`Empty response from ${attempt.model}`);
    } catch (err: any) {
      lastError = err;
      const code = Number(err?.status || err?.statusCode || 0);
      console.warn(`[Gemini Socratic] ${attempt.model} failed (${code || err?.message?.slice(0, 80)}); ${i < attempts.length - 1 ? 'trying fallback...' : 'giving up.'}`);
      if (i < attempts.length - 1 && code !== 401 && code !== 403) {
        await new Promise(r => setTimeout(r, 250));
        continue;
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  throw lastError;
}

async function generateWithGemini(params: {
  contents: any;
  systemInstruction?: string;
  responseMimeType?: string;
  responseSchema?: any;
  timeoutMs?: number;
}) {
  if (!process.env.GEMINI_API_KEY) {
    const missingErr: any = new Error('GEMINI_API_KEY is missing in environment');
    missingErr.status = 503;
    throw missingErr;
  }

  let lastError: any;
  const perAttemptTimeoutMs = Math.min(params.timeoutMs ?? 30000, 45000);

  for (let i = 0; i < GEMINI_FALLBACK_MODELS.length; i++) {
    const modelName = GEMINI_FALLBACK_MODELS[i];
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const config: any = { abortSignal: controller.signal };
      if (params.systemInstruction) config.systemInstruction = params.systemInstruction;
      if (params.responseMimeType) config.responseMimeType = params.responseMimeType;
      if (params.responseSchema) config.responseSchema = params.responseSchema;
      if (modelName === GEMINI_MODEL) {
        config.thinkingConfig = { thinkingLevel: 'low' };
      }

      const apiCall = ai.models.generateContent({
        model: modelName,
        contents: params.contents,
        config
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          const timeoutErr: any = new Error('Gemini API request timed out');
          timeoutErr.status = 504;
          reject(timeoutErr);
        }, perAttemptTimeoutMs);
      });

      const result = await Promise.race([apiCall, timeoutPromise]);
      return result;
    } catch (err: any) {
      lastError = err;
      const code = Number(err?.status || err?.statusCode || 0);
      const rawMsg = String(err?.message || '');
      const isTransient =
        code === 429 ||
        code === 500 ||
        code === 503 ||
        code === 504 ||
        /UNAVAILABLE|high demand|overloaded|timed out/i.test(rawMsg);
      if (i < GEMINI_FALLBACK_MODELS.length - 1 && isTransient) {
        console.warn(`[Gemini] ${modelName} failed (${code || rawMsg.slice(0, 80)}); trying fallback model...`);
        await new Promise(r => setTimeout(r, 300));
        continue;
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  throw lastError;
}

function parseGeminiJson<T = any>(rawText: string | undefined): T {
  const cleaned = (rawText || '{}')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned || '{}') as T;
  } catch {
    // Extract first valid JSON object or array block if model included surrounding prose
    const firstObj = cleaned.indexOf('{');
    const lastObj = cleaned.lastIndexOf('}');
    const firstArr = cleaned.indexOf('[');
    const lastArr = cleaned.lastIndexOf(']');

    if (firstArr !== -1 && lastArr > firstArr && (firstObj === -1 || firstArr < firstObj)) {
      return JSON.parse(cleaned.slice(firstArr, lastArr + 1)) as T;
    }
    if (firstObj !== -1 && lastObj > firstObj) {
      return JSON.parse(cleaned.slice(firstObj, lastObj + 1)) as T;
    }
    throw new Error('Model returned an unreadable JSON payload.');
  }
}

async function extractPdfFromBuffer(buffer: Buffer): Promise<{ text: string; numpages: number }> {
  const PDFParseClass = (pdfParseModule as any).PDFParse || (pdfParseModule as any).default?.PDFParse;
  if (typeof PDFParseClass === 'function') {
    const parser = new PDFParseClass({ data: buffer });
    try {
      const result = await parser.getText({
        pageJoiner: '\n--- Page page_number / total_number ---\n'
      });
      const text = (result?.text || '').trim();
      const numpages = Math.max(1, Number(result?.total || result?.pages?.length || 1));
      return { text, numpages };
    } finally {
      if (typeof parser.destroy === 'function') {
        await parser.destroy().catch(() => {});
      }
    }
  }
  const legacyFn = (pdfParseModule as any).default || pdfParseModule;
  if (typeof legacyFn === 'function') {
    const parsed = await legacyFn(buffer);
    return {
      text: (parsed?.text || '').trim(),
      numpages: Math.max(1, Number(parsed?.numpages || 1))
    };
  }
  return { text: '', numpages: 1 };
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)));
}

function extractDocxFromBuffer(buffer: Buffer): string {
  // Parse ZIP End of Central Directory (0x06054b50) to reliably extract compressed word/*.xml
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65558); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  const xmlSections: string[] = [];
  if (eocdOffset !== -1) {
    const cdSize = buffer.readUInt32LE(eocdOffset + 12);
    const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
    let pos = cdOffset;
    const cdEnd = Math.min(buffer.length, cdOffset + cdSize);

    while (pos + 46 <= cdEnd && buffer.readUInt32LE(pos) === 0x02014b50) {
      const method = buffer.readUInt16LE(pos + 10);
      const compressedSize = buffer.readUInt32LE(pos + 20);
      const nameLen = buffer.readUInt16LE(pos + 28);
      const extraLen = buffer.readUInt16LE(pos + 30);
      const commentLen = buffer.readUInt16LE(pos + 32);
      const localHeaderOffset = buffer.readUInt32LE(pos + 42);
      const entryName = buffer.toString('utf8', pos + 46, pos + 46 + nameLen);

      if (
        entryName === 'word/document.xml' ||
        /^word\/(header|footer|footnotes|endnotes)\d*\.xml$/i.test(entryName)
      ) {
        if (localHeaderOffset + 30 <= buffer.length && buffer.readUInt32LE(localHeaderOffset) === 0x04034b50) {
          const lhNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
          const lhExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
          const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
          const compressed = buffer.subarray(dataStart, dataStart + compressedSize);
          let xml = '';
          if (method === 0) {
            xml = compressed.toString('utf8');
          } else if (method === 8) {
            xml = zlib.inflateRawSync(compressed).toString('utf8');
          }
          if (xml) {
            if (entryName === 'word/document.xml') {
              xmlSections.unshift(xml);
            } else {
              xmlSections.push(xml);
            }
          }
        }
      }

      pos += 46 + nameLen + extraLen + commentLen;
    }
  }

  if (xmlSections.length > 0) {
    const fullText = xmlSections
      .map(xml =>
        decodeXmlEntities(
          xml
            .replace(/<\/w:p>/g, '\n')
            .replace(/<w:br[^>]*\/>/g, '\n')
            .replace(/<\/w:tc>/g, ' | ')
            .replace(/<[^>]+>/g, '')
        )
      )
      .join('\n')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (fullText.length > 10) return fullText;
  }

  // Fallback for uncompressed XML payloads
  const raw = buffer.toString('latin1');
  const wtMatches = raw.match(/<w:t[^>]*>([^<]+)<\/w:t>/g);
  if (wtMatches && wtMatches.length > 0) {
    return decodeXmlEntities(wtMatches.map(m => m.replace(/<[^>]+>/g, '')).join(' '))
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Fallback for legacy OLE2 .doc binary files: extract readable ASCII & UTF-16LE runs
  const printableRuns: string[] = [];
  const asciiMatches = raw.match(/[A-Za-z0-9][A-Za-z0-9 ,.;:()'/%+\-\n\r]{18,}/g);
  if (asciiMatches) {
    for (const chunk of asciiMatches) {
      if (!/(Microsoft|Normal\.dot|Calibri|Times New Roman|MSWordDoc|Root Entry|WordDocument)/i.test(chunk)) {
        printableRuns.push(chunk.trim());
      }
    }
  }
  const utf16Raw = buffer.toString('utf16le');
  const utf16Matches = utf16Raw.match(/[A-Za-z0-9][A-Za-z0-9 ,.;:()'/%+\-\n\r]{18,}/g);
  if (utf16Matches) {
    for (const chunk of utf16Matches) {
      if (!/(Microsoft|Normal\.dot|Calibri|Times New Roman|MSWordDoc|Root Entry|WordDocument)/i.test(chunk)) {
        printableRuns.push(chunk.trim());
      }
    }
  }

  if (printableRuns.length > 0) {
    return Array.from(new Set(printableRuns))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
  return '';
}

function stripRtfServer(rtf: string): string {
  return rtf
    .replace(/\\par[d]?/g, '\n')
    .replace(/\\tab/g, '  ')
    .replace(/\\'[0-9a-fA-F]{2}/g, '')
    .replace(/\\[a-zA-Z]+-?\d*\s?/g, '')
    .replace(/[{}]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Helper for Level progression
export function calculateLevel(xp: number): { level: number; title: string; currentLevelXp: number; nextLevelXp: number } {
  const levels = [
    { level: 1, title: 'Medical Novice', minXp: 0, maxXp: 500 },
    { level: 2, title: 'Preclinical Cadet', minXp: 500, maxXp: 1200 },
    { level: 3, title: 'Medical Scholar', minXp: 1200, maxXp: 2200 },
    { level: 4, title: 'Preclinical Pro', minXp: 2200, maxXp: 3500 },
    { level: 5, title: 'Clinical Candidate', minXp: 3500, maxXp: 5000 },
    { level: 6, title: 'Preclinical Master', minXp: 5000, maxXp: 7000 },
    { level: 7, title: 'Grand Rounds Fellow', minXp: 7000, maxXp: 10000 },
    { level: 8, title: 'Distinguished Scholar', minXp: 10000, maxXp: 15000 },
    { level: 9, title: 'MedicStrong Laureate', minXp: 15000, maxXp: 25000 }
  ];

  for (let i = 0; i < levels.length; i++) {
    const lvl = levels[i];
    if (xp < lvl.maxXp || i === levels.length - 1) {
      return {
        level: lvl.level,
        title: lvl.title,
        currentLevelXp: lvl.minXp,
        nextLevelXp: lvl.maxXp
      };
    }
  }

  return { level: 9, title: 'MedicStrong Laureate', currentLevelXp: 15000, nextLevelXp: 25000 };
}

// In-Memory Database Storage
interface DatabaseState {
  users: Map<string, User>;
  subjects: typeof INITIAL_SUBJECTS;
  questions: Question[];
  quizAttempts: QuizAttempt[];
  liveRooms: Map<string, LiveQuizRoom>;
  challenges: FriendChallenge[];
  flashcards: Flashcard[];
  achievements: typeof INITIAL_ACHIEVEMENTS;
  notifications: AppNotification[];
}

const USERS_FILE_PATH = path.resolve(process.cwd(), 'users_db.json');

function saveUsers() {
  try {
    const usersObj = Object.fromEntries(db.users.entries());
    fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(usersObj, null, 2));
  } catch (err) {
    console.error('Error saving users:', err);
  }
}

function loadUsers() {
  try {
    if (fs.existsSync(USERS_FILE_PATH)) {
      const data = fs.readFileSync(USERS_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(data);
      if (parsed && typeof parsed === 'object') {
        db.users = new Map(Object.entries(parsed));
      }
    }
  } catch (err) {
    console.error('Error loading users:', err);
  }
}

const db: DatabaseState = {
  users: new Map<string, User>(),
  subjects: [...INITIAL_SUBJECTS],
  questions: [...INITIAL_QUESTIONS],
  quizAttempts: [],
  liveRooms: new Map<string, LiveQuizRoom>(),
  challenges: [],
  flashcards: [...INITIAL_FLASHCARDS],
  achievements: [...INITIAL_ACHIEVEMENTS],
  notifications: []
};

loadUsers();

// No fake or demo users are seeded. Only real verified Google / Gmail accounts exist in db.users.
for (const [id, u] of Array.from(db.users.entries())) {
  if (typeof u?.email === 'string' && u.email.toLowerCase().endsWith('@medicstrong.edu')) {
    db.users.delete(id);
  }
}

// Seed authentic Nigerian medical school past questions (LASU, UI, OAU, UNILAG, ABU, etc.)
MEDICAL_SCHOOL_EXAM_PAPERS.forEach(paper => {
  paper.questions.forEach(q => {
    db.questions.push({
      id: q.id,
      subjectId: q.subjectId,
      topicId: q.topicId,
      topicTitle: q.subspecialty,
      title: `${paper.schoolShortName} ${paper.year} MBBS: ${q.subspecialty}`,
      type: 'clinical_vignette',
      question: q.questionStem,
      clinicalVignette: q.clinicalVignette,
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex,
      explanation: `${q.detailedAnalysis}\n\nChief Examiner: ${q.examinerCommentary}\n\nStandard Reference: ${q.standardReference}`,
      clinicalPearl: q.examinerCommentary || q.highYieldPoints?.[0] || 'High yield preclinical board concept',
      difficulty: q.difficulty === 'moderate' ? 'medium' : q.difficulty === 'expert' ? 'hard' : q.difficulty,
      isOfficial: true,
      creatorName: `${paper.schoolShortName} Exam Board`,
      source: `${paper.schoolName} (${paper.session})`
    });
  });
});

// Live quiz rooms are created strictly by real signed-in users and persisted in live_rooms_db.json.

const LIVE_ROOMS_FILE_PATH = path.resolve(process.cwd(), 'live_rooms_db.json');

function loadLiveRooms() {
  try {
    if (!fs.existsSync(LIVE_ROOMS_FILE_PATH)) return;
    const raw = fs.readFileSync(LIVE_ROOMS_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      for (const room of parsed) {
        if (room?.code && typeof room.code === 'string') {
          db.liveRooms.set(room.code.toUpperCase(), room);
        }
      }
    }
  } catch (err) {
    console.warn('[LiveRooms] Could not load persisted rooms:', err);
  }
}

function saveLiveRooms() {
  try {
    const rooms = Array.from(db.liveRooms.values()).slice(-25);
    fs.writeFileSync(LIVE_ROOMS_FILE_PATH, JSON.stringify(rooms), 'utf-8');
  } catch (err) {
    console.warn('[LiveRooms] Could not save persisted rooms:', err);
  }
}

loadLiveRooms();

// =============================================================
// AUTOMATED ACHIEVEMENT & XP MILESTONE ENGINE
// =============================================================
export function checkAndUnlockAchievements(user: User): {
  newlyUnlocked: Achievement[];
  bonusXp: number;
  leveledUp: boolean;
} {
  if (!user.achievements) {
    user.achievements = [];
  }
  if (!user.completedTopicIds) {
    user.completedTopicIds = [];
  }
  const oldLevel = user.level || 1;
  const newlyUnlocked: Achievement[] = [];
  let bonusXp = 0;

  for (const ach of db.achievements) {
    if (user.achievements.includes(ach.id)) continue;

    let shouldUnlock = false;

    // 1. XP MILESTONES (500, 1000, 2500, 5000, 10000, 20000)
    if (ach.category === 'xp') {
      if (ach.id === 'ach-xp-500' && user.xp >= 500) shouldUnlock = true;
      else if (ach.id === 'ach-xp-1000' && user.xp >= 1000) shouldUnlock = true;
      else if (ach.id === 'ach-xp-2500' && user.xp >= 2500) shouldUnlock = true;
      else if (ach.id === 'ach-xp-5000' && user.xp >= 5000) shouldUnlock = true;
      else if (ach.id === 'ach-xp-10000' && user.xp >= 10000) shouldUnlock = true;
      else if (ach.id === 'ach-xp-20000' && user.xp >= 20000) shouldUnlock = true;
      else if (ach.maxProgress && user.xp >= ach.maxProgress) shouldUnlock = true;
    }

    // 2. SUBJECT MODULE COMPLETIONS
    else if (ach.category === 'module') {
      if (ach.id === 'ach-module-all') {
        const allSubjectsCompleted = db.subjects.every(subj => {
          if (!subj.topics || subj.topics.length === 0) return true;
          return subj.topics.every(t => user.completedTopicIds.includes(t.id));
        });
        if (allSubjectsCompleted) shouldUnlock = true;
      } else if (ach.subjectId) {
        const subject = db.subjects.find(s => s.id === ach.subjectId);
        if (subject && subject.topics && subject.topics.length > 0) {
          const allTopicsDone = subject.topics.every(t => user.completedTopicIds.includes(t.id));
          if (allTopicsDone) {
            shouldUnlock = true;
          }
        }
      }
    }

    // 3. CONSISTENCY & DAILY STUDY STREAK BADGES
    else if (ach.category === 'streak') {
      if (ach.id === 'ach-streak-3' && user.currentStreak >= 3) shouldUnlock = true;
      else if (ach.id === 'ach-streak-7' && user.currentStreak >= 7) shouldUnlock = true;
      else if (ach.id === 'ach-streak-14' && user.currentStreak >= 14) shouldUnlock = true;
      else if (ach.id === 'ach-streak-30' && user.currentStreak >= 30) shouldUnlock = true;
    }

    // 4. DIAGNOSTIC QUIZ MASTERY BADGES
    else if (ach.category === 'quiz') {
      if (ach.id === 'ach-first-quiz' && user.quizzesTaken >= 1) shouldUnlock = true;
      else if (ach.id === 'ach-quiz-veteran' && user.quizzesTaken >= 25) shouldUnlock = true;
    }

    // 5. LIVE COMPETITIONS & PEER HOSTING
    else if (ach.category === 'competition') {
      if (ach.id === 'ach-host-quiz' && (user.quizzesWon >= 1 || user.quizzesTaken >= 3)) shouldUnlock = true;
    }

    if (shouldUnlock) {
      user.achievements.push(ach.id);
      bonusXp += ach.xpReward;
      newlyUnlocked.push({
        ...ach,
        unlocked: true,
        unlockedAt: new Date().toISOString()
      });

      // Issue formal celebratory in-app notification
      const notif: AppNotification = {
        id: `notif-badge-${ach.id}-${Date.now()}`,
        userId: user.id,
        title: `🏆 Badge Unlocked: ${ach.title}!`,
        message: `Congratulations! You unlocked the "${ach.title}" ${ach.tier ? ach.tier.toUpperCase() : ''} badge and received +${ach.xpReward} bonus XP! ${ach.description}`,
        type: 'achievement',
        read: false,
        timestamp: new Date().toISOString()
      };
      db.notifications.unshift(notif);
    }
  }

  if (bonusXp > 0) {
    user.xp += bonusXp;
    const levelInfo = calculateLevel(user.xp);
    user.level = levelInfo.level;
    user.levelTitle = levelInfo.title;
  }

  const leveledUp = (user.level || 1) > oldLevel;

  return {
    newlyUnlocked,
    bonusXp,
    leveledUp
  };
}

// -------------------------------------------------------------
// API ROUTES
// -------------------------------------------------------------

const AUTH_RESET_EPOCH = 'db-reset-2026-12-30-v2';

app.get('/api/health', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.json({ ok: true, geminiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

// Expose active auth epoch so browsers clear stale local/Firebase/SW sessions after a database reset
app.get('/api/auth/epoch', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.json({ epoch: AUTH_RESET_EPOCH });
});

// Current user retrieval (no fallback to demo user if not logged in)
app.get('/api/user/current', (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  const userId = req.query.userId as string;
  if (!userId) {
    return res.json({ user: null, levelInfo: null, authEpoch: AUTH_RESET_EPOCH });
  }

  const user = db.users.get(userId);
  if (!user) {
    return res.json({ user: null, levelInfo: null, authEpoch: AUTH_RESET_EPOCH });
  }

  // Ensure activityDays exists and today is active
  const today = new Date().toISOString().split('T')[0];
  if (!user.activityDays) {
    user.activityDays = [today];
  }
  if (!user.activityDays.includes(today)) {
    user.activityDays.push(today);
  }
  if (!user.currentStreak || user.currentStreak < 1) {
    user.currentStreak = 1;
  }
  if (!user.longestStreak || user.longestStreak < user.currentStreak) {
    user.longestStreak = user.currentStreak;
  }
  user.lastActiveDate = today;

  // Calculate REAL rank strictly from verified accounts in db.users
  const uniqueUsers = Array.from(db.users.values())
    .map(u => ({ id: u.id, xp: u.xp }))
    .sort((a, b) => b.xp - a.xp);
  const realRank = uniqueUsers.findIndex(u => u.id === user.id) + 1;
  user.rank = realRank > 0 ? realRank : uniqueUsers.length || 1;

  const OWNER_ADMIN_EMAIL = 'oladosuobaloluwa@gmail.com';
  if (user.email.toLowerCase() === OWNER_ADMIN_EMAIL && user.role !== 'admin') {
    user.role = 'admin';
  }

  // Automated check for pending unlocks (e.g. XP milestones)
  checkAndUnlockAchievements(user);

  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;
  res.json({ user, levelInfo, authEpoch: AUTH_RESET_EPOCH });
});

// Daily Streak Check-in / Study Habit Lock-in
app.post('/api/user/streak/check-in', (req: Request, res: Response) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(401).json({ error: 'Please sign in' });
  }
  const user = db.users.get(userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const today = new Date().toISOString().split('T')[0];
  let streakIncremented = false;
  let bonusXP = 0;

  if (!user.activityDays) {
    user.activityDays = [];
  }

  if (!user.activityDays.includes(today)) {
    user.activityDays.push(today);
    user.currentStreak = (user.currentStreak || 0) + 1;
    if (user.currentStreak > (user.longestStreak || 0)) {
      user.longestStreak = user.currentStreak;
    }
    bonusXP = 25; // Consistency reward
    user.xp += bonusXP;
    streakIncremented = true;
  }
  user.lastActiveDate = today;

  // Evaluate streak milestones and XP milestones
  const unlockRes = checkAndUnlockAchievements(user);

  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;

  saveUsers();
  res.json({
    success: true,
    user,
    levelInfo,
    streakIncremented,
    bonusXP: bonusXP + unlockRes.bonusXp,
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
    newlyUnlockedBadges: unlockRes.newlyUnlocked
  });
});

// Verified Google / Gmail login or registration — no fake or unverified accounts allowed
app.post('/api/user/login', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  const { idToken, googleCredential, university, levelOfStudy, targetExam, bio } = req.body || {};

  let verified: VerifiedGoogleUser;
  try {
    verified = await verifyGoogleToken({ idToken, googleCredential });
  } catch (err: any) {
    return res.status(err?.status || 401).json({
      error: err?.message || 'Google sign-in verification failed. Please try again.'
    });
  }

  // Find existing real user by verified email
  let user: User | undefined;
  for (const u of db.users.values()) {
    if ((u.email || '').toLowerCase() === verified.email) {
      user = u;
      break;
    }
  }

  const today = new Date().toISOString().split('T')[0];

  if (user) {
    user.name = verified.name || user.name;
    user.avatar = verified.avatar || user.avatar;
    if (university && String(university).trim()) user.university = String(university).trim();
    if (levelOfStudy) user.levelOfStudy = String(levelOfStudy);
    if (targetExam) user.targetExam = String(targetExam);
    if (bio) user.bio = String(bio);
    user.lastActiveDate = today;
    if (!user.activityDays) user.activityDays = [today];
    else if (!user.activityDays.includes(today)) user.activityDays.push(today);
  } else {
    const OWNER_ADMIN_EMAIL = 'oladosuobaloluwa@gmail.com';
    const isAdminEmail = verified.email.toLowerCase() === OWNER_ADMIN_EMAIL;
    const id = verified.uid ? `google-${verified.uid}` : `user-${Date.now().toString(36)}`;
    user = {
      id,
      name: verified.name,
      email: verified.email,
      avatar: verified.avatar,
      university: (university && String(university).trim()) || 'Medical Student',
      levelOfStudy: levelOfStudy || 'Preclinical MBBS',
      targetExam: targetExam || 'MBBS / USMLE Step 1',
      xp: 0,
      level: 1,
      levelTitle: 'Medical Novice',
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: today,
      activityDays: [today],
      quizzesTaken: 0,
      quizzesWon: 0,
      totalQuestionsAnswered: 0,
      correctAnswers: 0,
      rank: db.users.size + 1,
      achievements: [],
      role: isAdminEmail ? 'admin' : 'student',
      completedTopicIds: [],
      inProgressTopicIds: [],
      friendsCount: 0,
      bio: bio || ''
    };
    db.users.set(id, user);
  }

  if (user.email.toLowerCase() === 'oladosuobaloluwa@gmail.com' && user.role !== 'admin') {
    user.role = 'admin';
  }

  // Dynamically calculate real rank from actual registered users only
  const rankedUsers = Array.from(db.users.values())
    .map(u => ({ id: u.id, xp: u.xp }))
    .sort((a, b) => b.xp - a.xp);
  const realRank = rankedUsers.findIndex(u => u.id === user!.id) + 1;
  user.rank = realRank > 0 ? realRank : rankedUsers.length || 1;

  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;
  saveUsers();
  res.json({ user, levelInfo, authEpoch: AUTH_RESET_EPOCH });
});

// Update Profile
app.post('/api/user/profile', (req: Request, res: Response) => {
  const { userId, name, email, university, levelOfStudy, targetExam, avatar, bio } = req.body;
  if (!userId) {
    return res.status(401).json({ error: 'Please sign in' });
  }
  const user = db.users.get(userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (name) user.name = name;
  if (email) user.email = email;
  if (university) user.university = university;
  if (levelOfStudy) user.levelOfStudy = levelOfStudy;
  if (targetExam) user.targetExam = targetExam;
  if (avatar) user.avatar = avatar;
  if (bio !== undefined) user.bio = bio;

  saveUsers();
  res.json({ user, success: true });
});

// Add XP to user profile
app.post('/api/user/add-xp', (req: Request, res: Response) => {
  const { userId, xpToAdd } = req.body;
  if (!userId) return res.status(401).json({ error: 'Please sign in' });
  const user = db.users.get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const added = Number(xpToAdd) || 10;
  user.xp += added;
  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;

  const unlockRes = checkAndUnlockAchievements(user);

  res.json({
    success: true,
    user,
    levelInfo,
    addedXp: added,
    newlyUnlockedBadges: unlockRes.newlyUnlocked,
    bonusXp: unlockRes.bonusXp
  });
});

// =============================================================
// ACHIEVEMENT BADGES & XP MILESTONE API ROUTES
// =============================================================

// Get all achievements with real-time user progress and subject module breakdown
app.get('/api/user/achievements', (req: Request, res: Response) => {
  const userId = req.query.userId as string;
  const user = userId ? db.users.get(userId) : null;

  if (user) {
    // Run automated unlock check to ensure all eligible badges are awarded
    checkAndUnlockAchievements(user);
  }

  const achievementsWithProgress = db.achievements.map(ach => {
    const isUnlocked = user ? user.achievements?.includes(ach.id) : false;
    let progress = 0;
    let maxProgress = ach.maxProgress || 100;
    let progressPercentage = 0;

    if (ach.category === 'xp') {
      maxProgress = ach.maxProgress || 1000;
      progress = user ? user.xp : 0;
      progressPercentage = Math.min(100, Math.round((progress / maxProgress) * 100));
    } else if (ach.category === 'module') {
      if (ach.id === 'ach-module-all') {
        const totalTopics = db.subjects.reduce((acc, s) => acc + (s.topics?.length || 0), 0);
        const completedTopics = user ? user.completedTopicIds?.length || 0 : 0;
        progress = completedTopics;
        maxProgress = totalTopics;
        progressPercentage = totalTopics > 0 ? Math.min(100, Math.round((completedTopics / totalTopics) * 100)) : 0;
      } else if (ach.subjectId) {
        const subject = db.subjects.find(s => s.id === ach.subjectId);
        const total = subject?.topics?.length || 1;
        const completed = subject?.topics?.filter(t => user?.completedTopicIds?.includes(t.id)).length || 0;
        progress = completed;
        maxProgress = total;
        progressPercentage = Math.min(100, Math.round((completed / total) * 100));
      }
    } else if (ach.category === 'streak') {
      maxProgress = ach.maxProgress || 7;
      progress = user ? user.currentStreak : 0;
      progressPercentage = Math.min(100, Math.round((progress / maxProgress) * 100));
    } else if (ach.category === 'quiz') {
      if (ach.id === 'ach-quiz-veteran') {
        maxProgress = 25;
        progress = user ? user.quizzesTaken : 0;
        progressPercentage = Math.min(100, Math.round((progress / maxProgress) * 100));
      } else if (ach.id === 'ach-first-quiz') {
        maxProgress = 1;
        progress = user ? Math.min(1, user.quizzesTaken) : 0;
        progressPercentage = isUnlocked ? 100 : (user && user.quizzesTaken >= 1 ? 100 : 0);
      }
    }

    return {
      ...ach,
      unlocked: isUnlocked,
      progress: isUnlocked ? maxProgress : progress,
      maxProgress,
      progressPercentage: isUnlocked ? 100 : progressPercentage,
      subjectName: ach.subjectId ? db.subjects.find(s => s.id === ach.subjectId)?.name : undefined
    };
  });

  // Calculate subject modules progress summary
  const subjectModulesSummary = db.subjects.map(s => {
    const totalTopics = s.topics?.length || 0;
    const completedTopics = s.topics?.filter(t => user?.completedTopicIds?.includes(t.id)).map(t => t.id) || [];
    const isCompleted = totalTopics > 0 && completedTopics.length === totalTopics;
    const badge = db.achievements.find(a => a.subjectId === s.id);
    return {
      subjectId: s.id,
      subjectName: s.name,
      totalTopics,
      completedCount: completedTopics.length,
      completedTopicIds: completedTopics,
      isCompleted,
      progressPercentage: totalTopics > 0 ? Math.round((completedTopics.length / totalTopics) * 100) : 0,
      badge: badge ? {
        id: badge.id,
        title: badge.title,
        icon: badge.icon,
        tier: badge.tier,
        badgeColor: badge.badgeColor,
        xpReward: badge.xpReward,
        description: badge.description,
        lore: badge.lore,
        unlocked: user?.achievements?.includes(badge.id) || false
      } : null
    };
  });

  const nextXpMilestone = achievementsWithProgress
    .filter(a => a.category === 'xp' && !a.unlocked)
    .sort((a, b) => (a.maxProgress || 0) - (b.maxProgress || 0))[0] || null;

  res.json({
    achievements: achievementsWithProgress,
    subjectModules: subjectModulesSummary,
    nextXpMilestone,
    totalCount: db.achievements.length,
    unlockedCount: achievementsWithProgress.filter(a => a.unlocked).length,
    totalXpRewardAvailable: db.achievements.reduce((acc, a) => acc + a.xpReward, 0),
    totalXpRewardEarned: achievementsWithProgress.filter(a => a.unlocked).reduce((acc, a) => acc + a.xpReward, 0)
  });
});

// Explicit check for newly unlocked achievements
app.post('/api/user/achievements/check-unlocks', (req: Request, res: Response) => {
  const { userId } = req.body;
  if (!userId) return res.status(401).json({ error: 'Please sign in' });
  const user = db.users.get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const result = checkAndUnlockAchievements(user);
  res.json({
    success: true,
    user,
    levelInfo: calculateLevel(user.xp),
    newlyUnlocked: result.newlyUnlocked,
    bonusXp: result.bonusXp,
    leveledUp: result.leveledUp
  });
});

// Quick endpoint to mark a topic complete from module overview or study view
app.post('/api/user/modules/complete-topic', (req: Request, res: Response) => {
  const { userId, topicId } = req.body;
  if (!userId) return res.status(401).json({ error: 'Please sign in' });
  const user = db.users.get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (!topicId) return res.status(400).json({ error: 'Topic ID is required' });

  let xpAwarded = 0;
  if (!user.completedTopicIds.includes(topicId)) {
    user.completedTopicIds.push(topicId);
    user.inProgressTopicIds = user.inProgressTopicIds.filter(id => id !== topicId);
    xpAwarded = 25;
    user.xp += xpAwarded;
  }

  // Trigger achievement evaluations (subject module completion, XP milestones)
  const unlockRes = checkAndUnlockAchievements(user);
  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;

  res.json({
    success: true,
    user,
    levelInfo,
    xpAwarded,
    bonusXp: unlockRes.bonusXp,
    newlyUnlockedBadges: unlockRes.newlyUnlocked,
    leveledUp: unlockRes.leveledUp
  });
});

// Subjects List
app.get('/api/subjects', (_req: Request, res: Response) => {
  res.json({ subjects: db.subjects });
});

// Subject Details
app.get('/api/subjects/:id', (req: Request, res: Response) => {
  const subject = db.subjects.find(s => s.id === req.params.id);
  if (!subject) return res.status(404).json({ error: 'Subject not found' });
  res.json({ subject });
});

// Topic Details with Diagrams & Quiz info
app.get('/api/topics/:id', (req: Request, res: Response) => {
  let topicFound;
  let subjectFound;
  for (const s of db.subjects) {
    const t = s.topics.find(top => top.id === req.params.id);
    if (t) {
      topicFound = t;
      subjectFound = s;
      break;
    }
  }

  if (!topicFound) return res.status(404).json({ error: 'Topic not found' });

  let diagram = null;
  if (topicFound.diagramId) {
    diagram = MEDICAL_DIAGRAMS.find(d => d.id === topicFound.diagramId) || null;
  }
  if (!diagram && subjectFound) {
    diagram = MEDICAL_DIAGRAMS.find(d => 
      d.category.toLowerCase().includes(subjectFound.name.toLowerCase().slice(0, 4)) ||
      d.title.toLowerCase().includes(subjectFound.name.toLowerCase().slice(0, 4))
    ) || MEDICAL_DIAGRAMS[0];
  }

  const questionsCount = db.questions.filter(q => q.topicId === topicFound.id).length;

  res.json({
    topic: topicFound,
    subject: subjectFound,
    diagram,
    questionsCount
  });
});

// Deep Dive AI Textbook Masterclass generation for any topic
const handleDeepDive = async (req: Request, res: Response) => {
  const topicId = req.params.id;
  let topicFound;
  let subjectFound;
  for (const s of db.subjects) {
    const t = s.topics.find(top => top.id === topicId);
    if (t) {
      topicFound = t;
      subjectFound = s;
      break;
    }
  }

  if (!topicFound) return res.status(404).json({ error: 'Topic not found' });
  if (!subjectFound) return res.status(404).json({ error: 'Subject not found' });

  try {
    const prompt = `You are a distinguished professor of medical sciences teaching to BOTH international USMLE Step 1/2 CK standards and Nigerian Medical Community / MDCN MBBS standards. Provide an exhaustive, textbook-level Masterclass Deep Dive for the following preclinical medical topic, including precise anatomical landmarks, OINA (Origin, Insertion, Innervation, Action) for muscles, and biochemical metabolic pathways where applicable:
Subject: ${subjectFound.name}
Topic: ${topicFound.title}
Summary context: ${topicFound.summary}

${DUAL_MEDICAL_STANDARD_GUIDE}

Generate a complete JSON response with the following schema:
{
  "title": "${topicFound.title}",
  "comprehensiveOverview": "<4-5 detailed paragraphs explaining cellular/macroscopic mechanisms, embryology, gross anatomy, biochemical pathways, clinical relevance, and Nigerian/West African + global epidemiological implications where relevant>",
  "diagramTitle": "<Title of the anatomical schematic, bone landmark diagram, muscle OINA plate, or biochemical pathway>",
  "diagramType": "<clavicle_anatomy | muscle_oina | biochemistry_pathway | physiological_loop | cellular_ultrastructure | gross_anatomy>",
  "diagramAnnotations": [
    {
      "label": "<Landmark or Molecule Name e.g. Conoid Tubercle / Hexokinase / Clavicular Facet>",
      "description": "<Detailed anatomical or biochemical function and clinical significance>"
    }
  ],
  "oinaData": {
    "origin": "<Detailed origin(s) with specific bony landmarks and vertebral levels>",
    "insertion": "<Detailed insertion point on bone or fascia>",
    "innervation": "<Nerve roots, trunk, cord, and specific peripheral nerve (e.g. C5-C6, Upper Trunk, Nerve to Subclavius)>",
    "action": "<Primary and secondary biomechanical actions and functional importance>",
    "bloodSupply": "<Arterial blood supply>"
  },
  "biochemicalPathway": [
    {
      "stepNumber": 1,
      "substrate": "<Starting molecule>",
      "enzyme": "<Catalyzing enzyme>",
      "product": "<Resulting product>",
      "cofactorsAndEnergy": "<ATP, NADH, FADH2, Mg2+, etc.>",
      "regulation": "<Allosteric regulators / hormonal control>"
    }
  ],
  "subsections": [
    {
      "subtitle": "<Subsection title e.g. Gross Anatomy & Structural Relations / Molecular Enzymology / Pathophysiology>",
      "content": "<Detailed rigorous textbook explanation in markdown format with deep clinical and structural details>",
      "clinicalCorrelation": "<Specific clinical pathology, physical exam test, or presentation relevant to both USMLE and Nigerian/MDCN MBBS practice>"
    }
  ],
  "pathophysiologySteps": [
    "<Step 1: Initiation or initial insult>",
    "<Step 2: Cellular response or compensatory mechanism>",
    "<Step 3: Manifestation of clinical syndrome>"
  ],
  "pharmacologyOrManagement": [
    "<Key pharmacological agents, mechanism of action, or surgical/resource-aware management guidelines>"
  ],
  "boardExaminerTraps": [
    "<Common misconception tested on USMLE / MDCN 2nd MB / West African MBBS exams and why students fail it>"
  ],
  "highYieldCaseVignette": {
    "presentation": "<Detailed clinical vignette of a patient presenting with pathology related to this topic>",
    "question": "<What is the most likely diagnosis / mechanism / next step?>",
    "answer": "<Correct answer with step-by-step reasoning>"
  }
}
Respond with ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const deepDiveData = parseGeminiJson<any>(response.text);
    res.json({ deepDive: deepDiveData });
  } catch (err) {
    console.error('Deep dive generation error:', err);
    res.json({
      deepDive: {
        title: topicFound.title,
        comprehensiveOverview: `${topicFound.title} represents a critical medical science foundation in ${subjectFound.name}. Mastering this topic requires a rigorous synthesis of structural anatomy, molecular physiology, pathophysiological derangements, and clinical correlation.`,
        subsections: [
          {
            subtitle: 'Cellular & Systemic Fundamentals',
            content: `The primary physiological processes governing ${topicFound.title} involve coordinated homeostatic feedback loops, cellular signal transduction, and neurohormonal regulation. Disruption at any node in this pathway precipitates specific clinical pathologies.`,
            clinicalCorrelation: 'Failure of compensatory mechanisms leads directly to characteristic physical exam findings and laboratory abnormalities.'
          },
          {
            subtitle: 'Diagnostic Evaluation & Pathology',
            content: `Clinical assessment relies on targeted history-taking, physical examination maneuvers, and high-sensitivity diagnostic investigations including imaging, electrophysiology, or laboratory biomarker panels.`,
            clinicalCorrelation: 'Recognizing early prodromal indicators prevents progression to irreversible organ damage.'
          }
        ],
        pathophysiologySteps: [
          'Initial inciting trigger or genetic mutation alters normal baseline homeostasis.',
          'Compensatory neurohormonal or inflammatory cascade is activated.',
          'Decompensation occurs, resulting in overt clinical presentation.'
        ],
        pharmacologyOrManagement: [
          'First-line therapeutic intervention targets primary receptor or enzymatic pathway.',
          'Supportive care and monitoring prevent secondary complications.'
        ],
        boardExaminerTraps: [
          'Confusing primary etiology with secondary reactive changes.',
          'Overlooking classic eponyms and anatomical landmarks.'
        ],
        highYieldCaseVignette: {
          presentation: `A 45-year-old patient presents with acute onset symptoms characteristic of ${topicFound.title} dysfunction. Examination reveals localized tenderness and altered functional parameters.`,
          question: `What is the underlying pathophysiological mechanism?`,
          answer: `Impaired microvascular perfusion and localized metabolic exhaustion leading to tissue ischemia and functional deficit.`
        }
      }
    });
  }
};
app.post('/api/topics/:id/deep-dive', handleDeepDive);
app.get('/api/topics/:id/deep-dive', handleDeepDive);

// Mnemonics and Memory Aids generation for any topic
const handleMnemonics = async (req: Request, res: Response) => {
  const topicId = req.params.id;
  let topicFound;
  let subjectFound;
  for (const s of db.subjects) {
    const t = s.topics.find(top => top.id === topicId);
    if (t) {
      topicFound = t;
      subjectFound = s;
      break;
    }
  }

  if (!topicFound) return res.status(404).json({ error: 'Topic not found' });
  if (!subjectFound) return res.status(404).json({ error: 'Subject not found' });

  try {
    const prompt = `You are a master medical educator renowned for crafting unforgettable, high-yield USMLE and Nigerian/MDCN MBBS (2nd MB / Part 1 / West African) exam mnemonics. Generate high-yield memory aids and mnemonic devices for the following preclinical medical topic, with a strong focus on anatomy origins/insertions, nerve innervation, and biochemical pathways where applicable:
Subject: ${subjectFound.name}
Topic: ${topicFound.title}
Summary context: ${topicFound.summary}

Generate a complete JSON response with the following schema:
{
  "topicTitle": "${topicFound.title}",
  "catchyMnemonic": "<An unforgettable acronym or phrase>",
  "breakdown": [
    {
      "term": "<Anatomical structure, enzyme, or clinical sign>",
      "mnemonicLetter": "<Letter or keyword>",
      "explanation": "<Clear, concise mnemonic association and physiological/anatomical reasoning>"
    }
  ],
  "anatomyOINAHighYield": "<High-yield memory hook specifically for Origin, Insertion, Innervation, Action (OINA) or vascular relations if applicable>",
  "biochemicalPathwayMemory": "<Step-by-step memory trick for rate-limiting enzymes, cofactors, or feedback regulation if applicable>",
  "clinicalPearl": "<A high-yield board exam takeaway or classic pitfall to avoid>"
}
Respond with ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const mnemonicsData = JSON.parse(response.text || '{}');
    res.json({ mnemonics: mnemonicsData });
  } catch (err) {
    console.error('Mnemonics generation error:', err);
    res.json({
      mnemonics: {
        topicTitle: topicFound.title,
        catchyMnemonic: `HIGH-YIELD MEMORY AID: ${topicFound.title.toUpperCase()}`,
        breakdown: [
          {
            term: 'Core Concept',
            mnemonicLetter: 'C',
            explanation: `Core foundational mechanism governing ${topicFound.title}.`
          },
          {
            term: 'Clinical Sign',
            mnemonicLetter: 'S',
            explanation: `Classic presentation or lab finding in pathology.`
          }
        ],
        anatomyOINAHighYield: 'Remember anatomical attachments relative to proximal stability and distal motion.',
        biochemicalPathwayMemory: 'Enzymes drive flux; rate-limiting steps are key regulation sites.',
        clinicalPearl: 'Always correlate structural landmarks with functional deficit.'
      }
    });
  }
};
app.post('/api/topics/:id/mnemonics', handleMnemonics);
app.get('/api/topics/:id/mnemonics', handleMnemonics);

// Helper SVG generators for guaranteed, high-resolution anatomical plates
function getClavicleSvg(): string {
  return `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
    <defs>
      <linearGradient id="boneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f8fafc" />
        <stop offset="25%" stop-color="#e2e8f0" />
        <stop offset="60%" stop-color="#cbd5e1" />
        <stop offset="100%" stop-color="#94a3b8" />
      </linearGradient>
      <linearGradient id="muscleRed" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#e11d48" />
        <stop offset="100%" stop-color="#be123c" />
      </linearGradient>
      <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
        <feDropShadow dx="2" dy="4" stdDeviation="4" flood-color="#000" flood-opacity="0.5" />
      </filter>
    </defs>
    <!-- Background grid -->
    <rect width="800" height="520" fill="#0b1120" rx="16" />
    <g opacity="0.08" stroke="#38bdf8" stroke-width="1">
      <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
      <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
    </g>

    <!-- SECTION 1: SUPERIOR ASPECT (Top View) -->
    <g transform="translate(0, 10)">
      <text x="40" y="32" fill="#38bdf8" font-size="13" font-weight="900" letter-spacing="1">A. SUPERIOR ASPECT (SMOOTH SURFACE & ATTACHMENTS)</text>
      <text x="40" y="48" fill="#94a3b8" font-size="10" font-weight="600">Medial 2/3 Convex Anteriorly · Lateral 1/3 Concave Anteriorly · Subcutaneous Palpation</text>
      
      <!-- Sternal End to Acromial End Contour -->
      <path d="M 80 110 C 80 80, 130 75, 170 85 C 260 105, 360 115, 460 90 C 560 65, 660 70, 710 95 C 730 105, 730 130, 705 140 C 640 160, 550 145, 450 135 C 340 125, 230 150, 150 145 C 100 140, 80 130, 80 110 Z" 
            fill="url(#boneGrad)" stroke="#475569" stroke-width="3" filter="url(#shadow)" />
      
      <!-- Pectoralis Major Origin (Anterior Medial 2/3) -->
      <path d="M 140 145 C 230 150, 320 135, 410 130" stroke="#f43f5e" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.9" />
      <text x="250" y="170" fill="#f43f5e" font-size="10" font-weight="800">● Origin: Pectoralis Major (Clavicular Head)</text>

      <!-- Sternocleidomastoid Origin (Postero-superior Medial 1/3) -->
      <path d="M 100 85 C 150 78, 220 88, 260 95" stroke="#f43f5e" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9" />
      <text x="130" y="65" fill="#f43f5e" font-size="10" font-weight="800">● Origin: Sternocleidomastoid (SCM Clavicular Head)</text>

      <!-- Deltoid Origin (Anterior Lateral 1/3) -->
      <path d="M 520 120 C 600 135, 680 135, 700 125" stroke="#f43f5e" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9" />
      <text x="540" y="155" fill="#f43f5e" font-size="10" font-weight="800">● Origin: Deltoid (Anterior Fibers)</text>

      <!-- Trapezius Insertion (Posterior Lateral 1/3) -->
      <path d="M 530 75 C 600 70, 670 75, 705 90" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9" />
      <text x="560" y="60" fill="#38bdf8" font-size="10" font-weight="800">■ Insertion: Trapezius (Clavicular Fibers)</text>

      <!-- Joint Facets -->
      <circle cx="85" cy="115" r="7" fill="#10b981" stroke="#fff" stroke-width="2" />
      <text x="30" y="138" fill="#10b981" font-size="9" font-weight="800">Sternal Facet (SC Joint)</text>

      <circle cx="715" cy="108" r="7" fill="#10b981" stroke="#fff" stroke-width="2" />
      <text x="690" y="130" fill="#10b981" font-size="9" font-weight="800">Acromial Facet (AC Joint)</text>

      <!-- Fracture Point Marker (Middle-Lateral 1/3 Junction - 80% of fractures) -->
      <line x1="480" y1="60" x2="480" y2="160" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="4,4" />
      <rect x="420" y="100" width="120" height="22" rx="4" fill="#78350f" stroke="#fbbf24" stroke-width="1.5" />
      <text x="480" y="115" fill="#fef08a" font-size="9" font-weight="900" text-anchor="middle">⚡ 80% FRACTURE ZONE</text>
    </g>

    <!-- SECTION 2: INFERIOR ASPECT (Bottom View with Ligamentous Tuberosities) -->
    <g transform="translate(0, 240)">
      <text x="40" y="32" fill="#38bdf8" font-size="13" font-weight="900" letter-spacing="1">B. INFERIOR ASPECT (ROUGH LIGAMENTOUS & SUBCLAVIUS LANDMARKS)</text>
      <text x="40" y="48" fill="#94a3b8" font-size="10" font-weight="600">Subclavian Groove · Conoid Tubercle · Trapezoid Line · Costoclavicular Impression</text>

      <!-- Inferior Clavicle Contour -->
      <path d="M 80 110 C 80 80, 130 75, 170 85 C 260 105, 360 115, 460 90 C 560 65, 660 70, 710 95 C 730 105, 730 130, 705 140 C 640 160, 550 145, 450 135 C 340 125, 230 150, 150 145 C 100 140, 80 130, 80 110 Z" 
            fill="url(#boneGrad)" stroke="#475569" stroke-width="3" filter="url(#shadow)" />

      <!-- Costoclavicular Ligament Impression (Medial Inferior) -->
      <ellipse cx="140" cy="118" rx="18" ry="10" fill="#475569" stroke="#94a3b8" stroke-width="1.5" />
      <text x="140" y="148" fill="#cbd5e1" font-size="9" font-weight="800" text-anchor="middle">Costoclavicular Impression</text>
      <text x="140" y="160" fill="#64748b" font-size="8" text-anchor="middle">(Anchors to 1st Rib Cartilage)</text>

      <!-- Subclavian Groove (Middle Third - Subclavius Muscle Insertion) -->
      <rect x="290" y="105" width="160" height="16" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5" />
      <text x="370" y="117" fill="#38bdf8" font-size="9" font-weight="800" text-anchor="middle">Subclavian Groove (Subclavius Insertion)</text>
      <text x="370" y="145" fill="#f43f5e" font-size="8.5" font-weight="700" text-anchor="middle">Buffers Subclavian Vessels & Brachial Plexus</text>

      <!-- Conoid Tubercle (Lateral Postero-inferior) -->
      <circle cx="580" cy="122" r="9" fill="#f59e0b" stroke="#fff" stroke-width="2" />
      <text x="580" y="152" fill="#fbbf24" font-size="9" font-weight="800" text-anchor="middle">Conoid Tubercle</text>
      <text x="580" y="163" fill="#94a3b8" font-size="8" text-anchor="middle">(Conoid Ligament)</text>

      <!-- Trapezoid Line (Lateral Antero-inferior) -->
      <line x1="620" y1="110" x2="665" y2="125" stroke="#f59e0b" stroke-width="5" stroke-linecap="round" />
      <text x="650" y="152" fill="#fbbf24" font-size="9" font-weight="800" text-anchor="middle">Trapezoid Line</text>
      <text x="650" y="163" fill="#94a3b8" font-size="8" text-anchor="middle">(Trapezoid Ligament)</text>

      <!-- Coracoclavicular bracket -->
      <path d="M 570 175 H 670" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="2,2" />
      <text x="620" y="190" fill="#fef08a" font-size="8.5" font-weight="900" text-anchor="middle">CORACOCLAVICULAR LIGAMENT (Prevents AC Dislocation)</text>
    </g>

    <!-- Biomechanics Displacement Box -->
    <g transform="translate(40, 460)">
      <rect width="720" height="45" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1" />
      <text x="20" y="20" fill="#a5b4fc" font-size="9.5" font-weight="800">CLINICAL FRACTURE DISPLACEMENT FORCES:</text>
      <text x="20" y="35" fill="#e0e7ff" font-size="9" font-weight="500">Medial Fragment pulled SUPERIORLY by SCM · Lateral Fragment pulled INFEROMEDIALLY by Gravity & Pectoralis Major</text>
    </g>
  </svg>`;
}

function getMuscleOinaSvg(title: string): string {
  return `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
    <defs>
      <linearGradient id="skeletalBone" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f8fafc" />
        <stop offset="40%" stop-color="#e2e8f0" />
        <stop offset="100%" stop-color="#94a3b8" />
      </linearGradient>
      <linearGradient id="muscleBelly" x1="0%" y1="0%" x2="100%" y2="80%">
        <stop offset="0%" stop-color="#fb7185" />
        <stop offset="30%" stop-color="#e11d48" />
        <stop offset="70%" stop-color="#be123c" />
        <stop offset="100%" stop-color="#881337" />
      </linearGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>

    <!-- Canvas Background -->
    <rect width="800" height="520" fill="#090d16" rx="16" />
    <g opacity="0.06" stroke="#38bdf8" stroke-width="1">
      <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
      <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
    </g>

    <!-- Anatomical Title Overlay -->
    <text x="40" y="38" fill="#38bdf8" font-size="14" font-weight="900" letter-spacing="1">MUSCULOSKELETAL OINA ARCHITECTURE & BODY POSITION</text>
    <text x="40" y="55" fill="#94a3b8" font-size="10.5" font-weight="600">${title} · Origin, Insertion, Innervation, and Biomechanical Vector</text>

    <!-- PROXIMAL SKELETAL ATTACHMENT (ORIGIN BONE) -->
    <g transform="translate(80, 90)">
      <path d="M 40 20 C 80 10, 160 10, 180 30 C 190 70, 170 140, 150 180 C 120 190, 60 180, 40 150 C 20 100, 20 40, 40 20 Z" 
            fill="url(#skeletalBone)" stroke="#64748b" stroke-width="3" />
      <text x="100" y="95" fill="#1e293b" font-size="11" font-weight="900" text-anchor="middle">PROXIMAL BONE</text>
      <text x="100" y="112" fill="#475569" font-size="9" font-weight="700" text-anchor="middle">(Skeletal Origin Zone)</text>

      <!-- Origin Tendon Point (O Badge) -->
      <circle cx="155" cy="110" r="14" fill="#6366f1" stroke="#fff" stroke-width="2.5" filter="url(#glow)" />
      <text x="155" y="115" fill="#fff" font-size="12" font-weight="900" text-anchor="middle">O</text>
      <line x1="170" y1="110" x2="240" y2="130" stroke="#818cf8" stroke-width="2" />
      <rect x="240" y="115" width="130" height="24" rx="6" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.5" />
      <text x="305" y="131" fill="#c7d2fe" font-size="9.5" font-weight="800" text-anchor="middle">ORIGIN TENDON</text>
    </g>

    <!-- MUSCLE BELLY (Contour with Muscle Striations) -->
    <g transform="translate(230, 160)">
      <path d="M 10 40 C 90 -20, 260 -10, 340 60 C 280 150, 120 160, 10 40 Z" 
            fill="url(#muscleBelly)" stroke="#f43f5e" stroke-width="3" />
      
      <!-- Striations (Muscle Fibers) -->
      <path d="M 50 45 C 130 15, 230 25, 290 70" stroke="#fecdd3" stroke-width="1.5" stroke-dasharray="6,4" fill="none" opacity="0.6" />
      <path d="M 40 65 C 120 40, 210 50, 270 95" stroke="#fecdd3" stroke-width="1.5" stroke-dasharray="6,4" fill="none" opacity="0.6" />
      <path d="M 50 85 C 120 70, 190 75, 250 115" stroke="#fecdd3" stroke-width="1.5" stroke-dasharray="6,4" fill="none" opacity="0.6" />

      <text x="175" y="70" fill="#fff" font-size="13" font-weight="900" text-anchor="middle" filter="url(#glow)">MUSCLE BELLY</text>
      <text x="175" y="88" fill="#ffe4e6" font-size="9.5" font-weight="700" text-anchor="middle">Contractile Myofibrillar Core</text>

      <!-- NERVE ENTRY POINT (N Badge) -->
      <circle cx="160" cy="10" r="14" fill="#eab308" stroke="#fff" stroke-width="2.5" />
      <text x="160" y="15" fill="#000" font-size="12" font-weight="900" text-anchor="middle">N</text>
      <path d="M 160 -40 L 160 0 M 160 5 L 140 30 M 160 5 L 180 35" stroke="#fde047" stroke-width="3" fill="none" />
      <rect x="90" y="-70" width="140" height="25" rx="6" fill="#422006" stroke="#eab308" stroke-width="1.5" />
      <text x="160" y="-53" fill="#fef08a" font-size="9" font-weight="900" text-anchor="middle">MOTOR NERVE (N)</text>
    </g>

    <!-- DISTAL SKELETAL ATTACHMENT (INSERTION BONE) -->
    <g transform="translate(560, 200)">
      <path d="M 40 40 C 90 20, 150 50, 160 110 C 150 190, 80 230, 40 200 C 10 160, 10 80, 40 40 Z" 
            fill="url(#skeletalBone)" stroke="#64748b" stroke-width="3" />
      <text x="100" y="125" fill="#1e293b" font-size="11" font-weight="900" text-anchor="middle">DISTAL BONE</text>
      <text x="100" y="142" fill="#475569" font-size="9" font-weight="700" text-anchor="middle">(Movable Insertion)</text>

      <!-- Insertion Tendon Point (I Badge) -->
      <circle cx="45" cy="110" r="14" fill="#10b981" stroke="#fff" stroke-width="2.5" filter="url(#glow)" />
      <text x="45" y="115" fill="#fff" font-size="12" font-weight="900" text-anchor="middle">I</text>
      <line x1="30" y1="110" x2="-40" y2="90" stroke="#34d399" stroke-width="2" />
      <rect x="-170" y="75" width="125" height="24" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="1.5" />
      <text x="-108" y="91" fill="#a7f3d0" font-size="9" font-weight="800" text-anchor="middle">INSERTION TENDON</text>
    </g>

    <!-- ACTION VECTOR ARROW (A Badge) -->
    <g transform="translate(260, 360)">
      <defs>
        <marker id="arrowOina" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
        </marker>
      </defs>
      <circle cx="30" cy="25" r="14" fill="#ef4444" stroke="#fff" stroke-width="2.5" />
      <text x="30" y="30" fill="#fff" font-size="12" font-weight="900" text-anchor="middle">A</text>
      <line x1="60" y1="25" x2="260" y2="25" stroke="#ef4444" stroke-width="4" marker-end="url(#arrowOina)" />
      <rect x="70" y="40" width="180" height="24" rx="6" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
      <text x="160" y="56" fill="#fecaca" font-size="9.5" font-weight="900" text-anchor="middle">BIOMECHANICAL VECTOR (ACTION)</text>
    </g>

    <!-- OINA Legend Banner -->
    <g transform="translate(40, 455)">
      <rect width="720" height="48" rx="10" fill="#0f172a" stroke="#334155" stroke-width="1.5" />
      <g transform="translate(25, 14)">
        <circle cx="10" cy="10" r="9" fill="#6366f1" />
        <text x="10" y="14" fill="#fff" font-size="9" font-weight="900" text-anchor="middle">O</text>
        <text x="25" y="14" fill="#c7d2fe" font-size="9.5" font-weight="700">Origin (Fixed Anchor)</text>
      </g>
      <g transform="translate(180, 14)">
        <circle cx="10" cy="10" r="9" fill="#10b981" />
        <text x="10" y="14" fill="#fff" font-size="9" font-weight="900" text-anchor="middle">I</text>
        <text x="25" y="14" fill="#a7f3d0" font-size="9.5" font-weight="700">Insertion (Movable)</text>
      </g>
      <g transform="translate(350, 14)">
        <circle cx="10" cy="10" r="9" fill="#eab308" />
        <text x="10" y="14" fill="#000" font-size="9" font-weight="900" text-anchor="middle">N</text>
        <text x="25" y="14" fill="#fef08a" font-size="9.5" font-weight="700">Nerve (Motor/Sensory)</text>
      </g>
      <g transform="translate(520, 14)">
        <circle cx="10" cy="10" r="9" fill="#ef4444" />
        <text x="10" y="14" fill="#fff" font-size="9" font-weight="900" text-anchor="middle">A</text>
        <text x="25" y="14" fill="#fecaca" font-size="9.5" font-weight="700">Action (Kinematic Pull)</text>
      </g>
    </g>
  </svg>`;
}

function findMatchingBonePlate(text: string) {
  const lower = (text || '').toLowerCase();
  if (lower.includes('clavicle') || lower.includes('collar bone') || lower.includes('pectoral girdle')) return BONE_ATLAS_PLATES.find(p => p.type === 'clavicle');
  if (lower.includes('scapula') || lower.includes('shoulder blade') || lower.includes('rotator cuff') || lower.includes('winging')) return BONE_ATLAS_PLATES.find(p => p.type === 'scapula');
  if (lower.includes('humerus') || lower.includes('arm bone') || lower.includes('spiral groove') || lower.includes('brachial')) return BONE_ATLAS_PLATES.find(p => p.type === 'humerus');
  if (lower.includes('radius') || lower.includes('ulna') || lower.includes('forearm') || lower.includes('colles') || lower.includes('monteggia') || lower.includes('galeazzi')) return BONE_ATLAS_PLATES.find(p => p.type === 'radius_ulna');
  if (lower.includes('carpal') || lower.includes('scaphoid') || lower.includes('lunate') || lower.includes('wrist') || lower.includes('hand') || lower.includes('guyon')) return BONE_ATLAS_PLATES.find(p => p.type === 'carpal_hand');
  if (lower.includes('femur') || lower.includes('thigh') || lower.includes('hip fracture') || lower.includes('trochanter')) return BONE_ATLAS_PLATES.find(p => p.type === 'femur');
  if (lower.includes('pelvis') || lower.includes('ilium') || lower.includes('ischium') || lower.includes('pubis') || lower.includes('acetabulum') || lower.includes('sacroiliac')) return BONE_ATLAS_PLATES.find(p => p.type === 'pelvis');
  if (lower.includes('tibia') || lower.includes('fibula') || lower.includes('leg') || lower.includes('malleolus') || lower.includes('foot drop') || lower.includes('shin')) return BONE_ATLAS_PLATES.find(p => p.type === 'tibia_fibula');
  if (lower.includes('vertebra') || lower.includes('spine') || lower.includes('lumbar') || lower.includes('cervical') || lower.includes('thoracic') || lower.includes('rib') || lower.includes('sternum')) return BONE_ATLAS_PLATES.find(p => p.type === 'vertebral_column');
  if (lower.includes('skull') || lower.includes('pterion') || lower.includes('cranium') || lower.includes('epidural') || lower.includes('head and neck')) return BONE_ATLAS_PLATES.find(p => p.type === 'skull_cranium');
  return null;
}

function generateFallbackAnatomyVisuals(topic: any, subject: any, isClavicle: boolean, isMuscle: boolean) {
  const combinedSearch = `${topic?.title || ''} ${topic?.summary || ''} ${subject?.name || ''}`;
  const matchedBone = findMatchingBonePlate(combinedSearch);

  if (matchedBone) {
    return {
      structureName: matchedBone.title,
      category: 'bone',
      anatomicalOverview: matchedBone.overview,
      svgDiagram: matchedBone.svg,
      oina: {
        isApplicable: true,
        muscleName: `Muscles associated with ${matchedBone.boneName}`,
        origin: matchedBone.oinaSummary.musclesOriginating,
        insertion: matchedBone.oinaSummary.musclesInserting,
        nerve: matchedBone.oinaSummary.innervationRoots,
        action: matchedBone.oinaSummary.keyKinematicAction,
        arterialSupply: 'Regional feeding arteries, nutrient channels, and periosteal anastomoses',
        clinicalTestingManeuver: 'Physical examination and active joint kinematic testing'
      },
      boneOsteology: {
        isApplicable: true,
        boneName: matchedBone.boneName,
        classification: matchedBone.anatomicalClassification,
        majorLandmarks: matchedBone.majorLandmarks.map(lm => `${lm.name}: ${lm.location} — ${lm.clinicalSignificance}`),
        ossification: matchedBone.ossification,
        fractureVulnerability: matchedBone.fractureBiomechanics
      },
      landmarks: matchedBone.majorLandmarks.map((lm, idx) => ({
        id: `lm-${idx + 1}`,
        name: lm.name,
        type: 'landmark',
        description: lm.location,
        clinicalRelevance: lm.clinicalSignificance
      })),
      highYieldBoardPearls: matchedBone.highYieldBoardPearls
    };
  }

  return {
    structureName: `${topic.title} Anatomical & OINA Dossier`,
    category: isMuscle ? 'muscle' : 'general',
    anatomicalOverview: `Exhaustive preclinical anatomical evaluation of ${topic.title}. Mastering this structure requires rigorous understanding of proximal and distal musculoskeletal attachments, fascial compartments, innervation root levels, arterial pedicles, and functional vector movements.`,
    svgDiagram: getMuscleOinaSvg(topic.title),
    oina: {
      isApplicable: true,
      muscleName: topic.title,
      origin: 'Proximal bony landmarks, ridges, and stabilizing fascial aponeuroses.',
      insertion: 'Distal tendon insertion on movable skeletal segment.',
      nerve: 'Anterior rami roots, plexus division, and terminal peripheral nerve.',
      action: 'Primary joint mover, concentric shortening, and synergistic stabilization.',
      arterialSupply: 'Accompanying muscular branches and collateral network.',
      clinicalTestingManeuver: 'Manual muscle testing against gravity and examiner resistance; observe for weakness or reflex loss.'
    },
    boneOsteology: {
      isApplicable: !isMuscle,
      boneName: topic.title,
      classification: 'Skeletal Framework & Articulation',
      majorLandmarks: ['Articular facet', 'Tuberosity', 'Nutrient foramen', 'Cortical plate'],
      ossification: 'Intramembranous or endochondral ossification centers.',
      fractureVulnerability: 'Vulnerable to torsional forces and direct blunt impact.'
    },
    landmarks: [
      {
        id: 'lm-1',
        name: 'Proximal Origin Attachment (O)',
        type: 'origin',
        description: 'Fixed skeletal anchor generating biomechanical leverage.',
        clinicalRelevance: 'Avulsion fractures occur at sites of high-velocity muscle contraction.'
      },
      {
        id: 'lm-2',
        name: 'Distal Insertion Tendon (I)',
        type: 'insertion',
        description: 'Movable leverage arm transferring tensile force across joint axes.',
        clinicalRelevance: 'Tendinopathy or tendon rupture results in loss of active motion.'
      },
      {
        id: 'lm-3',
        name: 'Neurovascular Hilum (N)',
        type: 'nerve',
        description: 'Zone where motor nerve branches and feeding arteries penetrate muscle belly.',
        clinicalRelevance: 'Compartment syndrome or nerve entrapment precipitates ischemic contracture.'
      }
    ],
    highYieldBoardPearls: [
      'Always test muscle power using the MRC 0-5 scale.',
      'Correlate root values (e.g. C5-C6 biceps, C7 triceps, L4 patellar, S1 Achilles) with deep tendon reflexes.',
      'Skeletal landmarks define surgical approaches and safe corridors for nerve decompression.'
    ]
  };
}

// Dedicated Anatomy Visuals & OINA Studio Endpoint
const handleAnatomyVisuals = async (req: Request, res: Response) => {
  const topicId = req.params.id;
  let topicFound;
  let subjectFound;
  for (const s of db.subjects) {
    const t = s.topics.find(top => top.id === topicId);
    if (t) {
      topicFound = t;
      subjectFound = s;
      break;
    }
  }

  if (!topicFound) return res.status(404).json({ error: 'Topic not found' });
  if (!subjectFound) return res.status(404).json({ error: 'Subject not found' });

  const isClavicleTopic = topicFound.title.toLowerCase().includes('clavicle') || 
                          topicFound.summary.toLowerCase().includes('clavicle') ||
                          topicFound.title.toLowerCase().includes('pectoral');
  const isMuscleTopic = topicFound.title.toLowerCase().includes('muscle') || 
                        topicFound.title.toLowerCase().includes('pectoralis') || 
                        topicFound.title.toLowerCase().includes('brachial') ||
                        topicFound.title.toLowerCase().includes('femoral') ||
                        topicFound.title.toLowerCase().includes('triangle') ||
                        topicFound.title.toLowerCase().includes('arm') ||
                        topicFound.title.toLowerCase().includes('nerve') ||
                        topicFound.summary.toLowerCase().includes('muscle') ||
                        topicFound.summary.toLowerCase().includes('origin');
  const isBoneTopic = topicFound.title.toLowerCase().includes('bone') || 
                      topicFound.title.toLowerCase().includes('osteology') ||
                      topicFound.title.toLowerCase().includes('skeleton') ||
                      topicFound.title.toLowerCase().includes('fracture') ||
                      isClavicleTopic;

  try {
    const prompt = `You are a distinguished professor of Clinical Anatomy and Medical Illustration at an elite medical school. Provide an exhaustive, textbook-grade anatomical visual dossier with structured OINA (Origin, Insertion, Nerve, Action) for the following topic:
Subject: ${subjectFound.name}
Topic: ${topicFound.title}
Context: ${topicFound.summary}

REQUIREMENTS:
1. Provide a clean, standalone, complete SVG diagram (viewBox="0 0 800 520") that visualizes this anatomical structure (e.g. clavicle bone surfaces, muscle belly and attachments, or regional anatomy). The SVG must include clear anatomical geometry, labeled callouts, landmark pins, and color-coded zones.
2. If this is a muscle or musculoskeletal region, provide explicit, high-yield OINA (Origin, Insertion, Nerve, Action) details with clinical testing maneuver.
3. If this is a bone, provide osteological landmarks, ossification timeline, and fracture biomechanics.

Generate a complete JSON response matching this schema:
{
  "structureName": "${topicFound.title}",
  "category": "${isMuscleTopic ? 'muscle' : isBoneTopic ? 'bone' : 'general'}",
  "anatomicalOverview": "<2-3 detailed paragraphs explaining morphology, borders, fascial compartments, and anatomical relations>",
  "svgDiagram": "<Clean valid raw SVG string starting with <svg viewBox='0 0 800 520' ...> and ending with </svg>>",
  "oina": {
    "isApplicable": true,
    "muscleName": "<Primary Muscle Name e.g. Pectoralis Major / Deltoid / Subclavius>",
    "origin": "<Detailed bony origin with tubercles and heads>",
    "insertion": "<Detailed distal skeletal insertion point>",
    "nerve": "<Peripheral nerve and exact root values e.g. Lateral & Medial Pectoral Nerves (C5-T1)>",
    "action": "<Primary biomechanical motions e.g. Adduction, medial rotation, flexion of humerus>",
    "arterialSupply": "<Primary feeding artery>",
    "clinicalTestingManeuver": "<Physical examination technique to isolate and test this muscle against resistance>"
  },
  "boneOsteology": {
    "isApplicable": true,
    "boneName": "<Bone Name e.g. Clavicle>",
    "classification": "<Long bone / Flat bone>",
    "majorLandmarks": [
      "<Landmark 1 e.g. Sternal Articular Facet>",
      "<Landmark 2 e.g. Conoid Tubercle & Trapezoid Line>",
      "<Landmark 3 e.g. Subclavian Groove>",
      "<Landmark 4 e.g. Costoclavicular Ligament Impression>"
    ],
    "ossification": "<First bone to ossify (5th-6th week intrauterine via intramembranous ossification) and last secondary center to fuse (sternal end at age 21-25)>",
    "fractureVulnerability": "<Middle and lateral third junction is weakest; medial fragment pulled superiorly by Sternocleidomastoid; lateral fragment pulled inferomedially by arm weight and Pectoralis Major>"
  },
  "landmarks": [
    {
      "id": "lm-1",
      "name": "<Anatomical Landmark or Component>",
      "type": "<origin | insertion | nerve | action | bone_landmark | fracture_site | joint>",
      "description": "<Detailed morphological description>",
      "clinicalRelevance": "<High-yield board examination correlation>"
    }
  ],
  "highYieldBoardPearls": [
    "<High-yield takeaway 1>",
    "<High-yield takeaway 2>",
    "<High-yield takeaway 3>"
  ]
}
Respond with ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    if (!parsedData.svgDiagram || !parsedData.svgDiagram.includes('<svg')) {
      parsedData.svgDiagram = isClavicleTopic ? getClavicleSvg() : getMuscleOinaSvg(topicFound.title);
    }
    res.json({ anatomyVisuals: parsedData });
  } catch (err) {
    console.error('Anatomy visuals generation error:', err);
    const fallbackData = generateFallbackAnatomyVisuals(topicFound, subjectFound, isClavicleTopic, isMuscleTopic);
    res.json({ anatomyVisuals: fallbackData });
  }
};
app.post('/api/topics/:id/anatomy-visuals', handleAnatomyVisuals);
app.get('/api/topics/:id/anatomy-visuals', handleAnatomyVisuals);

// Mark topic progress
app.post('/api/topics/:id/progress', (req: Request, res: Response) => {
  const { userId, status } = req.body;
  const topicId = req.params.id;
  if (!userId) return res.status(401).json({ error: 'Please sign in' });
  const user = db.users.get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  let xpAwarded = 0;
  if (status === 'completed') {
    if (!user.completedTopicIds.includes(topicId)) {
      user.completedTopicIds.push(topicId);
      user.inProgressTopicIds = user.inProgressTopicIds.filter(id => id !== topicId);
      xpAwarded = 20; // Server-side validated topic completion XP
      user.xp += xpAwarded;
    }
  } else if (status === 'in_progress') {
    if (!user.inProgressTopicIds.includes(topicId) && !user.completedTopicIds.includes(topicId)) {
      user.inProgressTopicIds.push(topicId);
    }
  }

  let newlyUnlockedBadges: Achievement[] = [];
  let bonusXp = 0;
  let leveledUp = false;

  if (status === 'completed') {
    const unlockRes = checkAndUnlockAchievements(user);
    newlyUnlockedBadges = unlockRes.newlyUnlocked;
    bonusXp = unlockRes.bonusXp;
    leveledUp = unlockRes.leveledUp;
  }

  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;

  saveUsers();
  res.json({
    success: true,
    user,
    levelInfo,
    xpAwarded,
    bonusXp,
    newlyUnlockedBadges,
    leveledUp
  });
});

function sampleDocumentCoverage(text: string, maxChars = 180000): string {
  const clean = (text || '').trim();
  if (clean.length <= maxChars) return clean;
  // Cover beginning, middle, and conclusion of large multi-chapter textbooks/PDFs
  const headLen = Math.floor(maxChars * 0.55);
  const midLen = Math.floor(maxChars * 0.25);
  const tailLen = maxChars - headLen - midLen;
  const midStart = Math.max(headLen, Math.floor((clean.length - midLen) / 2));
  const tailStart = Math.max(midStart + midLen, clean.length - tailLen);
  return (
    clean.slice(0, headLen) +
    '\n\n[... middle chapters excerpt ...]\n\n' +
    clean.slice(midStart, midStart + midLen) +
    '\n\n[... later chapters excerpt ...]\n\n' +
    clean.slice(tailStart)
  );
}

async function prepareGeminiMediaPart(
  buffer: Buffer,
  mimeType: string,
  fileName: string
): Promise<{ part: any; cleanup: () => Promise<void> }> {
  const inlineLimit = 14 * 1024 * 1024;
  if (buffer.length <= inlineLimit) {
    return {
      part: {
        inlineData: {
          mimeType,
          data: buffer.toString('base64')
        }
      },
      cleanup: async () => {}
    };
  }

  // Use Gemini Files API for large PDFs/images (14MB - 50MB) so mobile uploads never choke
  const uploaded = await ai.files.upload({
    file: new Blob([new Uint8Array(buffer)], { type: mimeType }),
    config: { mimeType, displayName: fileName }
  });

  let activeFile: any = uploaded;
  if (activeFile?.state === 'PROCESSING' && activeFile?.name) {
    const deadline = Date.now() + 25000;
    while (activeFile?.state === 'PROCESSING' && Date.now() < deadline) {
      await new Promise(r => setTimeout(r, 1500));
      activeFile = await ai.files.get({ name: activeFile.name });
    }
  }

  const fileUri = activeFile?.uri || uploaded.uri;
  const fileMime = activeFile?.mimeType || mimeType;
  const fileResourceName = activeFile?.name || uploaded.name;

  return {
    part: createPartFromUri(fileUri, fileMime),
    cleanup: async () => {
      if (fileResourceName) {
        try {
          await ai.files.delete({ name: fileResourceName });
        } catch {
          // Ignore cleanup failure
        }
      }
    }
  };
}

function inferMimeTypeFromFileName(fileName: string, providedMime?: string): string {
  const cleanMime = (providedMime || '').trim();
  if (cleanMime && cleanMime !== 'application/octet-stream') return cleanMime;
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.docx')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (lower.endsWith('.doc')) return 'application/msword';
  if (lower.endsWith('.rtf')) return 'application/rtf';
  if (lower.endsWith('.md')) return 'text/markdown';
  if (lower.endsWith('.csv')) return 'text/csv';
  return 'text/plain';
}

function formatBytesHuman(bytes: number): string {
  if (!bytes || bytes <= 0) return '1.0 MB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function processUploadedDocument(
  params: {
    fileName: string;
    fileSize?: string;
    pdfText?: string;
    fileBuffer?: Buffer;
    mimeType?: string;
    subjectId?: string;
    userId?: string;
    pageCount?: number;
  },
  res: Response
) {
  const user = params.userId ? db.users.get(params.userId) : null;
  const cleanFileName = (params.fileName || 'Uploaded Study File').trim();
  const lowerName = cleanFileName.toLowerCase();

  let extractedText = (params.pdfText || '').trim();
  let extractedPageCount = Math.max(1, Number(params.pageCount) || 1);
  const resolvedMimeType = inferMimeTypeFromFileName(cleanFileName, params.mimeType);
  const buffer = params.fileBuffer;
  const resolvedFileSize = params.fileSize || (buffer ? formatBytesHuman(buffer.length) : '1.0 MB');

  // Extract real text server-side whenever binary buffer is available
  if (buffer && buffer.length > 0) {
    if (lowerName.endsWith('.pdf') || resolvedMimeType === 'application/pdf') {
      try {
        const parsedPdf = await extractPdfFromBuffer(buffer);
        if (parsedPdf.text && parsedPdf.text.length > extractedText.length) {
          extractedText = parsedPdf.text;
        }
        if (parsedPdf.numpages > extractedPageCount) {
          extractedPageCount = parsedPdf.numpages;
        }
      } catch (pdfErr) {
        console.warn('[Server PDF Parse] Error parsing PDF buffer:', pdfErr);
      }
    } else if (
      lowerName.endsWith('.txt') ||
      lowerName.endsWith('.md') ||
      lowerName.endsWith('.csv') ||
      lowerName.endsWith('.rtf') ||
      resolvedMimeType.startsWith('text/')
    ) {
      try {
        let rawText = buffer.toString('utf-8');
        if (lowerName.endsWith('.rtf')) rawText = stripRtfServer(rawText);
        if (rawText.trim().length > extractedText.length) {
          extractedText = rawText.trim();
        }
        extractedPageCount = Math.max(1, Math.ceil(extractedText.length / 2200));
      } catch (txtErr) {
        console.warn('[Server Text Parse] Error:', txtErr);
      }
    } else if (lowerName.endsWith('.docx') || lowerName.endsWith('.doc')) {
      try {
        const docxText = extractDocxFromBuffer(buffer);
        if (docxText.length > extractedText.length) {
          extractedText = docxText;
        }
        extractedPageCount = Math.max(1, Math.ceil(extractedText.length / 2000));
      } catch (docxErr) {
        console.warn('[Server DOCX Parse] Error:', docxErr);
      }
    }
  }

  const isMultimodalMedia =
    Boolean(buffer && buffer.length > 0 && buffer.length <= 50 * 1024 * 1024) &&
    (resolvedMimeType === 'application/pdf' || resolvedMimeType.startsWith('image/'));

  if (!isMultimodalMedia && extractedText.length < 20) {
    return res.status(400).json({
      error: `Could not extract readable text from "${cleanFileName}". Please try a text-based PDF, scanned PDF/image, DOCX, TXT, or paste the notes directly.`
    });
  }

  const usableText = sampleDocumentCoverage(extractedText, 180000);
  const sparseThreshold = Math.min(2400, Math.max(450, extractedPageCount * 120));
  const needsTranscription = isMultimodalMedia && extractedText.length < sparseThreshold;

  const textPrompt = `You are a senior medical textbook editor and board examiner preparing a student using BOTH USMLE Step 1/2 CK standards AND Nigerian Medical Community / MDCN MBBS (2nd MB / Part 1–Finals & West African College) standards.
YOU are the primary reader of the uploaded document "${cleanFileName}". Carefully read the ENTIRE attached PDF/image file directly (every page, multi-column layout, table, equation, diagram, figure label, and footnote). Any raw extracted text below is ONLY a secondary reference in case a page is huge.

${DUAL_MEDICAL_STANDARD_GUIDE}

INSTRUCTIONS:
1. Ground EVERY summary point, key concept, flashcard, and practice question STRICTLY in the actual facts, definitions, mechanisms, structures, numbers, and passages contained inside this uploaded file. Never fabricate document facts or substitute generic boilerplate.
2. ALWAYS populate "extractedContent" with a clean, faithful, textbook-grade reading of the uploaded document organized with clear section headings, bullet points, reconstructed tables, diagram/figure labels, exact numerical values, and proper Greek/biochemical notation (α, β, γ, μ, →, ↑, ↓). Fix broken PDF columns, garbled OCR, and line-wrap artifacts so the student reads the PDF cleanly in the Document Reader.
   ${needsTranscription
    ? 'Because raw text extraction was sparse or scanned, transcribe ALL readable content from every page/image directly into "extractedContent".'
    : 'Even though raw text exists, read the attached PDF directly to produce a clean, accurate, structured textbook reading in "extractedContent".'}
3. Synthesize "summary", "learningObjectives", and "keyConcepts" to textbook mastery level (Robbins / Guyton / Netter / Lippincott / First Aid rigor + MDCN MBBS viva/essay clarity). Clearly label any brief supplemental USMLE or Nigerian/West African clinical correlate in "clinicalPearl" or "clinicalCorrelations" so the student knows what came from the file vs. board context.
4. Generate 6 distinct, high-yield practice questions (4 "mcq" and 2 "short_answer") directly testing what is inside the uploaded file:
   - Make MCQs sharp USMLE-style clinical vignettes or high-yield mechanistic stems with 4 plausible options.
   - Make Short-Answer questions match Nigerian/MDCN MBBS (2nd MB / essay / OSPE / oral viva) style with crisp marking keywords and a textbook model answer.
   - For EVERY question, set "sourceSection" to a short verbatim quote or section heading from the file proving where it comes from.
5. Generate 5 active-recall flashcards strictly derived from key facts inside this file.

${usableText ? `SECONDARY RAW TEXT REFERENCE (verify against the attached PDF directly if provided):\n"""\n${usableText}\n"""` : 'No fallback raw text available — read the attached PDF/image directly with Gemini.'}

Generate ONLY valid JSON matching this exact schema:
{
  "title": "<Formal descriptive title grounded in the document>",
  "targetSubjectCode": "<ANAT | PHYS | BIOCH | PHARM | PATH>",
  "summary": "<2-3 paragraph textbook-grade faithful summary covering the core topics, mechanisms, and high-yield exam angles (USMLE + MDCN/Nigerian MBBS) for this specific file>",
  "extractedContent": "<Complete, clean, structured textbook-grade reading of the document preserving headings, tables, figures/diagram labels, values, and medical symbols>",
  "estimatedMinutes": 20,
  "difficulty": "<simple | hard | difficult>",
  "learningObjectives": ["<Specific objective 1 from file>", "<Objective 2>", "<Objective 3>", "<Objective 4>"],
  "keyConcepts": [
    {
      "title": "<Concept from file>",
      "content": "<Detailed textbook-grade explanation faithful to the file's facts, pathways, structures, or parameters>",
      "clinicalPearl": "<High-yield USMLE + Nigerian/MDCN exam pearl; clearly mark if supplemental correlate>"
    }
  ],
  "clinicalCorrelations": ["<Specific clinical correlation from file (plus brief USMLE/MDCN context if relevant)>", "<Correlation 2>"],
  "mnemonics": [
    {
      "code": "<Acronym>",
      "expansion": "<Expansion>",
      "explanation": "<How it helps remember material from this file>"
    }
  ],
  "generatedQuestions": [
    {
      "title": "<Question Title>",
      "type": "mcq",
      "question": "<USMLE-standard clinical vignette or mechanistic MCQ grounded specifically in the file content>",
      "options": ["<Option A>", "<Option B>", "<Option C>", "<Option D>"],
      "correctAnswerIndex": 0,
      "explanation": "<Clear mechanistic explanation referencing the exact principle from the file and why distractors are wrong>",
      "clinicalPearl": "<High-yield USMLE / MDCN takeaway>",
      "sourceSection": "<Short quote or section name from the file>"
    },
    {
      "title": "<Short Answer / Viva Question Title>",
      "type": "short_answer",
      "question": "<MDCN / Nigerian MBBS 2nd MB style short-answer or viva question asking the student to recall, list, differentiate, or explain a concept from the file>",
      "shortAnswerKeywords": ["<keyword1>", "<keyword2>", "<keyword3>"],
      "modelAnswer": "<Accurate, marking-scheme-style textbook model answer based on the file>",
      "explanation": "<Explanation referencing the file>",
      "clinicalPearl": "<High-yield USMLE / MDCN takeaway>",
      "sourceSection": "<Short quote or section name from the file>"
    }
  ],
  "flashcards": [
    {
      "front": "<Question/prompt directly from the file>",
      "back": "<Answer from the file>",
      "mnemonic": "<Optional memory aid>"
    }
  ],
  "atlasExhibits": [
    {
      "title": "<Anatomical or pathophysiological plate relevant to this file>",
      "imageUrl": "/atlas/heart_coronary.jpg",
      "description": "<How this exhibit connects to concepts inside the file>",
      "pinnedStructures": ["<Structure 1>", "<Structure 2>", "<Structure 3>"]
    }
  ]
}`;

  let mediaCleanup: (() => Promise<void>) | null = null;
  let readerSource: 'gemini-multimodal' | 'gemini-text' | 'raw-fallback' = 'raw-fallback';
  const rawExtractedBackup = extractedText;

  try {
    let response: any;

    if (isMultimodalMedia && buffer) {
      const prepared = await prepareGeminiMediaPart(buffer, resolvedMimeType, cleanFileName);
      mediaCleanup = prepared.cleanup;

      const contentsWithMedia = {
        parts: [prepared.part, { text: textPrompt }]
      };

      try {
        response = await generateWithGemini({
          contents: contentsWithMedia,
          responseMimeType: 'application/json',
          timeoutMs: 95000
        });
        readerSource = 'gemini-multimodal';
      } catch (mediaErr: any) {
        if (usableText.length >= 50) {
          console.warn('[Upload File] Multimodal PDF read failed, retrying with extracted text:', mediaErr?.message);
          response = await generateWithGemini({
            contents: textPrompt,
            responseMimeType: 'application/json',
            timeoutMs: 75000
          });
          readerSource = 'gemini-text';
        } else {
          throw mediaErr;
        }
      }
    } else {
      response = await generateWithGemini({
        contents: textPrompt,
        responseMimeType: 'application/json',
        timeoutMs: 75000
      });
      readerSource = 'gemini-text';
    }

    const generatedData = parseGeminiJson<any>(response.text);

    // Prefer Gemini's clean, structured textbook reading directly so garbled PDF columns/tables/symbols are fixed.
    // For very large multi-chapter textbooks (>22k raw chars), preserve full searchable raw text underneath Gemini's structured reading.
    const geminiContent =
      typeof generatedData.extractedContent === 'string'
        ? generatedData.extractedContent.trim()
        : '';

    const minUsefulGeminiLen = Math.min(250, Math.max(80, Math.floor(rawExtractedBackup.length * 0.4)));
    if (geminiContent.length >= minUsefulGeminiLen || (needsTranscription && geminiContent.length > 40)) {
      if (rawExtractedBackup.length > 22000 && !needsTranscription) {
        extractedText = `=== GEMINI TEXTBOOK READING (USMLE & MDCN STANDARD) ===\n\n${geminiContent}\n\n=== FULL DOCUMENT TEXT (${extractedPageCount} PAGES) ===\n\n${rawExtractedBackup}`;
      } else {
        extractedText = geminiContent;
      }
    } else if (geminiContent.length > rawExtractedBackup.length) {
      extractedText = geminiContent;
    }

    const targetSubject =
      db.subjects.find(s => s.code === generatedData.targetSubjectCode) ||
      db.subjects.find(s => s.id === params.subjectId) ||
      db.subjects[0];

    const topicId = `topic-pdf-${Date.now().toString(36)}`;
    const newTopic: any = {
      id: topicId,
      subjectId: targetSubject.id,
      title: generatedData.title || cleanFileName,
      order: targetSubject.topics.length + 1,
      difficulty: generatedData.difficulty || 'hard',
      estimatedMinutes: generatedData.estimatedMinutes || 20,
      learningObjectives: Array.isArray(generatedData.learningObjectives) ? generatedData.learningObjectives : [],
      summary: generatedData.summary || `Study guide synthesized from ${cleanFileName}.`,
      keyConcepts: Array.isArray(generatedData.keyConcepts) ? generatedData.keyConcepts : [],
      clinicalCorrelations: Array.isArray(generatedData.clinicalCorrelations) ? generatedData.clinicalCorrelations : [],
      mnemonics: Array.isArray(generatedData.mnemonics) ? generatedData.mnemonics : [],
      flashcards: Array.isArray(generatedData.flashcards) ? generatedData.flashcards : [],
      atlasExhibits: Array.isArray(generatedData.atlasExhibits) ? generatedData.atlasExhibits : [],
      quizQuestionsCount: Array.isArray(generatedData.generatedQuestions) ? generatedData.generatedQuestions.length : 0,
      images: [],
      pdfSource: {
        fileName: cleanFileName,
        uploadedAt: new Date().toISOString(),
        fileSize: resolvedFileSize,
        readerSource,
        standardsApplied: ['USMLE Step 1/2 CK', 'MDCN / Nigerian MBBS']
      }
    };

    targetSubject.topics.push(newTopic);
    targetSubject.topicsCount = targetSubject.topics.length;

    const normalizedQuestions = Array.isArray(generatedData.generatedQuestions)
      ? generatedData.generatedQuestions.map((q: any, idx: number) => ({
          title: q.title || `File Question ${idx + 1}`,
          type: q.type === 'short_answer' ? 'short_answer' : 'mcq',
          question: q.question,
          options: q.type === 'short_answer' ? undefined : (q.options || ['Option A', 'Option B', 'Option C', 'Option D']),
          correctAnswerIndex: q.type === 'short_answer' ? undefined : (q.correctAnswerIndex ?? 0),
          shortAnswerKeywords: q.shortAnswerKeywords || [],
          modelAnswer: q.modelAnswer,
          explanation: q.explanation || 'Refer to the uploaded document.',
          clinicalPearl: q.clinicalPearl || '',
          sourceSection: q.sourceSection || ''
        }))
      : [];

    normalizedQuestions.forEach((q: any, idx: number) => {
      db.questions.push({
        id: `q-pdf-${Date.now().toString(36)}-${idx}`,
        subjectId: targetSubject.id,
        topicId: topicId,
        topicTitle: newTopic.title,
        title: q.title,
        type: q.type,
        question: q.question,
        options: q.options || [],
        correctAnswerIndex: q.correctAnswerIndex ?? 0,
        shortAnswerKeywords: q.shortAnswerKeywords || [],
        modelAnswer: q.modelAnswer,
        explanation: q.explanation,
        clinicalPearl: q.clinicalPearl,
        difficulty: 'hard',
        isOfficial: false,
        creatorName: user?.name || 'Student Upload'
      });
    });

    if (user) {
      user.xp += 50;
      user.completedTopicIds.push(topicId);
      saveUsers();
    }

    res.json({
      success: true,
      topic: newTopic,
      subject: targetSubject,
      generatedQuestions: normalizedQuestions,
      questionsAdded: normalizedQuestions.length,
      extractedText: extractedText || usableText,
      readerSource,
      standardsApplied: ['USMLE Step 1/2 CK', 'MDCN / Nigerian MBBS'],
      pageCount: extractedPageCount || 1,
      xpAwarded: 50
    });
  } catch (err: any) {
    console.error('Error processing file with Gemini:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({
      error: formatted.message,
      extractedText: extractedText || usableText,
      readerSource: 'raw-fallback',
      pageCount: extractedPageCount || 1
    });
  } finally {
    if (mediaCleanup) {
      await mediaCleanup();
    }
  }
}

// Raw binary file upload (optimal for mobile phones & large PDFs up to 50MB with zero base64 JSON bloat)
app.post(
  '/api/topics/upload-raw',
  express.raw({ type: '*/*', limit: '55mb' }),
  async (req: Request, res: Response) => {
    const rawFileNameHeader = req.headers['x-file-name'];
    let decodedName = 'Uploaded Study File';
    if (typeof rawFileNameHeader === 'string' && rawFileNameHeader.trim()) {
      try {
        decodedName = decodeURIComponent(rawFileNameHeader);
      } catch {
        decodedName = rawFileNameHeader;
      }
    }

    const mimeType =
      (typeof req.headers['x-mime-type'] === 'string' ? req.headers['x-mime-type'] : '') ||
      (typeof req.headers['content-type'] === 'string' ? req.headers['content-type'] : '');
    const userId = typeof req.headers['x-user-id'] === 'string' ? req.headers['x-user-id'] : undefined;
    const subjectId = typeof req.headers['x-subject-id'] === 'string' ? req.headers['x-subject-id'] : undefined;
    const pageCount = Number(req.headers['x-page-count'] || 1) || 1;
    const fileBuffer = Buffer.isBuffer(req.body)
      ? req.body
      : typeof req.body === 'string' || req.body instanceof Uint8Array
      ? Buffer.from(req.body)
      : Buffer.alloc(0);

    if (fileBuffer.length === 0) {
      return res.status(400).json({
        error: `The uploaded file "${decodedName}" appears empty. Please select the file again and retry.`
      });
    }

    return processUploadedDocument(
      {
        fileName: decodedName,
        fileBuffer,
        mimeType,
        subjectId,
        userId,
        pageCount
      },
      res
    );
  }
);

// Upload and parse medical PDF, DOCX, TXT, or slide image into interactive study guide + file-grounded questions
app.post('/api/topics/upload-pdf', async (req: Request, res: Response) => {
  const { fileName, fileSize, pdfText, fileData, mimeType, subjectId, userId, pageCount } = req.body;
  const fileBuffer =
    fileData && typeof fileData === 'string' ? Buffer.from(fileData, 'base64') : undefined;

  return processUploadedDocument(
    {
      fileName: fileName || 'Uploaded Study File',
      fileSize,
      pdfText,
      fileBuffer,
      mimeType,
      subjectId,
      userId,
      pageCount
    },
    res
  );
});

// =============================================================
// DYNAMIC ANATOMY COMPANION SCANNER (GEMINI API)
// =============================================================
app.post('/api/gemini/anatomy-companion', async (req: Request, res: Response) => {
  try {
    const { textSnippet, highlightedText, documentTitle } = req.body;
    const activeText = (highlightedText || textSnippet || '').trim();

    if (!activeText) {
      return res.status(400).json({ error: 'No text provided for anatomical scanning.' });
    }

    const prompt = `You are an expert medical anatomist, board exam illustrator, and clinical educator.
Analyze the following medical text passage (from document "${documentTitle || 'Study Document'}") and generate a matching anatomical exhibit analysis for an interactive 3D companion sidebar.

SCANNED TEXT PASSAGE:
"""
${activeText.slice(0, 8000)}
"""

Return ONLY valid JSON with EXACTLY the following structure:
{
  "title": "Clear, high-yield title for the anatomical plate/exhibit grounded in the passage",
  "region": "Anatomical region/system (e.g., Cardiovascular System, Musculoskeletal System)",
  "description": "2-3 sentences explaining anatomical structures, spatial relations, blood supply/innervation, and clinical significance in the scanned text.",
  "pinnedLandmarks": ["3 to 6 specific anatomical landmarks or structures mentioned or directly related to this passage"],
  "clinicalCorrelation": "High-yield board exam pearl directly correlating anatomical structures to clinical presentation or injury",
  "visualKeywords": ["3 to 4 search tags for visual mapping"]
}`;

    const response = await generateWithGemini({
      contents: prompt,
      responseMimeType: 'application/json',
      timeoutMs: 30000
    });

    const generated = parseGeminiJson<any>(response.text);

    // Select contextual local medical atlas plate based on region or title
    let imageUrl = '/atlas/lungs_thorax.jpg';
    const regLower = (generated.region || '').toLowerCase();
    const titleLower = (generated.title || '').toLowerCase();

    if (regLower.includes('cardio') || titleLower.includes('coronary') || titleLower.includes('heart')) {
      imageUrl = '/atlas/heart_coronary.jpg';
    } else if (
      regLower.includes('musculoskeletal') ||
      titleLower.includes('brachial') ||
      titleLower.includes('plexus') ||
      titleLower.includes('humerus') ||
      titleLower.includes('upper limb')
    ) {
      imageUrl = '/atlas/brachial_plexus.jpg';
    } else if (titleLower.includes('femoral') || titleLower.includes('lower limb') || titleLower.includes('inguinal')) {
      imageUrl = '/atlas/femoral_triangle.jpg';
    } else if (
      regLower.includes('neuro') ||
      titleLower.includes('brain') ||
      titleLower.includes('willis') ||
      titleLower.includes('cerebral')
    ) {
      imageUrl = '/atlas/circle_of_willis.jpg';
    } else {
      imageUrl = '/atlas/lungs_thorax.jpg';
    }

    generated.imageUrl = imageUrl;

    res.json({
      success: true,
      companion: generated
    });
  } catch (err: any) {
    console.error('Anatomy companion API error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// =============================================================
// OSTEOLOGY & BONE ATLAS API ROUTES
// =============================================================
app.get('/api/atlas/bones', (_req: Request, res: Response) => {
  res.json({ plates: BONE_ATLAS_PLATES });
});

app.get('/api/atlas/bones/:id', (req: Request, res: Response) => {
  const plate = BONE_ATLAS_PLATES.find(p => p.id === req.params.id || p.type === req.params.id);
  if (!plate) return res.status(404).json({ error: 'Bone plate not found' });
  res.json({ plate });
});

// =============================================================
// STUDENT FILE UPLOAD: EXTRACT, TEACH, SUMMARIZE & ASK QUESTIONS
// =============================================================

// 1. Comprehensive Extraction & Masterclass Synthesis
app.post('/api/study-files/extract-and-teach', async (req: Request, res: Response) => {
  const { fileName, fileText } = req.body;
  if (!fileText || fileText.trim().length < 15) {
    return res.status(400).json({ error: 'Document text is empty or unreadable.' });
  }

  const coveredText = sampleDocumentCoverage(fileText, 180000);
  const prompt = `You are a distinguished medical professor and board exam specialist teaching to BOTH USMLE Step 1/2 CK standards AND Nigerian Medical Community / MDCN MBBS (2nd MB / Part 1–Finals & West African College) standards. Analyze this uploaded student medical study document (${fileName}) and perform an exhaustive textbook-grade extraction grounded strictly in the file's contents.

${DUAL_MEDICAL_STANDARD_GUIDE}

DOCUMENT TEXT:
"""
${coveredText}
"""

Generate a complete JSON response with the following schema:
{
  "title": "<Concise, formal topic title>",
  "executiveSummary": "<In-depth 3-paragraph textbook-grade executive summary aligned to USMLE + Nigerian/MDCN MBBS mastery>",
  "rapidReviewBullets": ["<Bullet 1>", "<Bullet 2>", "<Bullet 3>", "<Bullet 4>", "<Bullet 5>"],
  "learningObjectives": ["<Objective 1>", "<Objective 2>", "<Objective 3>"],
  "keyConcepts": [
    {
      "title": "<Concept Title>",
      "content": "<Detailed mechanism or anatomical/physiological explanation at Robbins/Guyton/Netter/Lippincott rigor>",
      "clinicalPearl": "<High-yield USMLE + Nigerian/MDCN board pearl>",
      "highYield": true
    }
  ],
  "clinicalCorrelations": ["<Real-world clinical disease correlation 1 (noting Nigerian/West African relevance where appropriate)>", "<Correlation 2>"],
  "mnemonics": [
    { "code": "<Acronym>", "expansion": "<Expansion>", "explanation": "<Memory hook>" }
  ],
  "practiceQuestions": [
    {
      "title": "<Question Title>",
      "type": "mcq",
      "question": "<USMLE-standard clinical vignette or MDCN-style question directly testing material in the uploaded file>",
      "options": ["<Option A>", "<Option B>", "<Option C>", "<Option D>"],
      "correctAnswerIndex": 0,
      "explanation": "<Thorough mechanism explanation citing the file>",
      "clinicalPearl": "<USMLE / MDCN board pearl>"
    }
  ],
  "interactiveLectureSections": [
    {
      "title": "<Section Title>",
      "summary": "<Summary>",
      "analogy": "<Intuitive clinical analogy>",
      "highYieldTip": "<What USMLE & Nigerian/MDCN MBBS examiners test most frequently>"
    }
  ],
  "comparisonTable": {
    "title": "<Comparative Medical Matrix>",
    "headers": ["Entity / Structure", "Anatomy / Mechanism", "Clinical Presentation", "Key Diagnostic Clue"],
    "rows": [
      { "entity": "<Entity 1>", "columns": ["<Col 1>", "<Col 2>", "<Col 3>"] }
    ]
  }
}
Respond with ONLY valid JSON.`;

  try {
    const response = await generateWithGemini({
      contents: prompt,
      responseMimeType: 'application/json',
      timeoutMs: 75000
    });

    const parsed = parseGeminiJson(response.text);
    res.json({ success: true, data: parsed });
  } catch (err: any) {
    console.error('AI extraction error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 2. Interactive Document Q&A Tutor (Strictly Grounded in the Uploaded File)
app.post('/api/study-files/ask-question', async (req: Request, res: Response) => {
  const { fileName, documentText, question, history, selectedExcerpt } = req.body;
  if (!question || !String(question).trim()) {
    return res.status(400).json({ error: 'Question is required' });
  }

  const systemInstruction = `You are MEDICSTRONG AI, an expert medical study tutor reading the student's uploaded file: "${fileName || 'Study Document'}".

${DUAL_MEDICAL_STANDARD_GUIDE}

CRITICAL RULES:
1. Read the provided DOCUMENT CONTENT carefully and base your answers primarily on what is written inside the uploaded file.
2. Cite specific sections, terminology, pathways, numbers, or brief verbatim phrases from the document when explaining your answer.
3. Explain at textbook depth (USMLE Step 1/2 CK + Nigerian/MDCN MBBS 2nd MB/clinical standards), flagging any supplemental board or Nigerian/West African clinical correlate clearly as "Supplemental Board/MDCN Pearl:".
4. If the student asks about something NOT covered in the uploaded file, explicitly state: "This point is not covered directly in your uploaded file, though in medical science..." before giving accurate textbook context.
5. Format your reply clearly with headings, concise bullet points, and a closing clinical pearl or follow-up check question from the file.`;

  const docExcerpt = sampleDocumentCoverage(documentText || '', 180000);
  const focusBlock = selectedExcerpt
    ? `\n\nSTUDENT SELECTED PASSAGE IN FILE:\n"""\n${String(selectedExcerpt).slice(0, 4000)}\n"""`
    : '';

  const contextHeader = `UPLOADED FILE (${fileName || 'Document'}):\n"""\n${docExcerpt}\n"""${focusBlock}\n\n`;

  let contents: any;
  if (Array.isArray(history) && history.length > 0) {
    const turns: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
    for (const h of history.slice(-8)) {
      const role = h.role === 'assistant' || h.role === 'model' ? 'model' : 'user';
      const txt = String(h.content || '').trim();
      if (!txt) continue;
      if (turns.length === 0 && role === 'model') continue;
      if (turns.length > 0 && turns[turns.length - 1].role === role) {
        turns[turns.length - 1].parts[0].text += `\n\n${txt}`;
      } else {
        turns.push({ role, parts: [{ text: txt }] });
      }
    }
    const userMsg = `${contextHeader}STUDENT'S QUESTION ABOUT THE FILE:\n"""${question}"""`;
    if (turns.length > 0 && turns[turns.length - 1].role === 'user') {
      turns[turns.length - 1].parts[0].text = userMsg;
    } else {
      turns.push({ role: 'user', parts: [{ text: userMsg }] });
    }
    contents = turns;
  } else {
    contents = `${contextHeader}STUDENT'S QUESTION ABOUT THE FILE:\n"""${question}"""`;
  }

  try {
    const response = await generateWithGemini({
      contents,
      systemInstruction,
      timeoutMs: 45000
    });
    res.json({ reply: response.text || 'Unable to generate a response from the document.' });
  } catch (err: any) {
    console.error('Ask-question Gemini error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 3. Generate Additional File-Grounded Quiz Questions On Demand
app.post('/api/study-files/generate-questions', async (req: Request, res: Response) => {
  const { fileName, documentText, existingQuestions, count, questionStyle, focusExcerpt } = req.body;
  const docText = (focusExcerpt || documentText || '').trim();

  if (docText.length < 20) {
    return res.status(400).json({ error: 'Not enough file text to generate questions from.' });
  }

  const numQuestions = Math.min(10, Math.max(1, Number(count) || 5));
  const style = questionStyle === 'mcq' || questionStyle === 'short_answer' ? questionStyle : 'mix';
  const existingList = Array.isArray(existingQuestions)
    ? existingQuestions.slice(-20).map((q: any) => `- ${typeof q === 'string' ? q : q.question}`).join('\n')
    : '';

  const styleInstruction =
    style === 'mcq'
      ? `Generate ${numQuestions} multiple-choice questions ("mcq") each with 4 plausible options.`
      : style === 'short_answer'
      ? `Generate ${numQuestions} short-answer active-recall questions ("short_answer") with keywords and model answers.`
      : `Generate ${numQuestions} questions mixing multiple-choice ("mcq") and short-answer ("short_answer") formats.`;

  const prompt = `You are a medical examiner writing exam questions to BOTH USMLE Step 1/2 CK standards AND Nigerian Medical Community / MDCN MBBS (2nd MB / Part 1–Finals & West African College) standards, STRICTLY from what is inside the student's uploaded document "${fileName || 'Study File'}".

${DUAL_MEDICAL_STANDARD_GUIDE}

DOCUMENT CONTENT:
"""
${sampleDocumentCoverage(docText, 180000)}
"""

${existingList ? `ALREADY ASKED QUESTIONS (DO NOT REPEAT OR PARAPHRASE THESE):\n${existingList}\n` : ''}
TASK:
${styleInstruction}
- Every single question MUST directly test specific concepts, mechanisms, structures, facts, comparisons, or clinical cases present INSIDE the document text above.
- For "mcq", write sharp USMLE-style clinical vignettes or mechanistic stems with 4 plausible options and the 0-based "correctAnswerIndex".
- For "short_answer", write Nigerian/MDCN MBBS (2nd MB / essay / OSPE / oral viva) style prompts with marking-scheme "shortAnswerKeywords" and a thorough textbook "modelAnswer".
- Include "sourceSection": a short verbatim quote or section reference from the file proving where the question comes from.
- Include a concise USMLE / MDCN "clinicalPearl" when useful.`;

  try {
    const response = await generateWithGemini({
      contents: prompt,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                type: { type: Type.STRING },
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswerIndex: { type: Type.INTEGER },
                shortAnswerKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                modelAnswer: { type: Type.STRING },
                explanation: { type: Type.STRING },
                clinicalPearl: { type: Type.STRING },
                sourceSection: { type: Type.STRING }
              },
              required: ['title', 'type', 'question', 'explanation']
            }
          }
        },
        required: ['questions']
      },
      timeoutMs: 55000
    });

    const parsed = parseGeminiJson<{ questions?: any[] }>(response.text);
    const questions = (parsed.questions || []).map((q: any, idx: number) => ({
      title: q.title || `File Question ${idx + 1}`,
      type: q.type === 'short_answer' ? 'short_answer' : 'mcq',
      question: q.question,
      options:
        q.type === 'short_answer'
          ? undefined
          : Array.isArray(q.options) && q.options.length >= 2
          ? q.options
          : ['Option A', 'Option B', 'Option C', 'Option D'],
      correctAnswerIndex: q.type === 'short_answer' ? undefined : (q.correctAnswerIndex ?? 0),
      shortAnswerKeywords: q.shortAnswerKeywords || [],
      modelAnswer: q.modelAnswer || '',
      explanation: q.explanation || '',
      clinicalPearl: q.clinicalPearl || '',
      sourceSection: q.sourceSection || ''
    }));

    res.json({ success: true, questions });
  } catch (err: any) {
    console.error('File question generation error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 4. Socratic Oral Viva / Interactive File Questioner ("File Asks You Questions")
app.post('/api/study-files/socratic-quiz', async (req: Request, res: Response) => {
  const {
    fileName,
    documentText,
    action,
    studentAnswer,
    questionPrompt,
    previousQuestions,
    focusExcerpt,
    difficulty,
    userId
  } = req.body;

  const docContent = sampleDocumentCoverage(focusExcerpt || documentText || '', 180000);
  if (docContent.trim().length < 20) {
    return res.status(400).json({ error: 'Uploaded file does not contain enough readable text to generate a question.' });
  }

  if (action === 'generate_question') {
    const prevList = Array.isArray(previousQuestions)
      ? previousQuestions.slice(-15).map((q: string) => `- ${q}`).join('\n')
      : '';

    const prompt = `You are an interactive examiner running a combined USMLE clinical deduction & Nigerian/MDCN MBBS (2nd MB / Part 1 / West African) oral viva directly from this uploaded file ("${fileName}").

${DUAL_MEDICAL_STANDARD_GUIDE}

UPLOADED DOCUMENT CONTENT:
"""
${docContent}
"""

${prevList ? `PREVIOUS QUESTIONS ALREADY ASKED IN THIS SESSION (DO NOT REPEAT):\n${prevList}\n` : ''}
DIFFICULTY LEVEL: ${difficulty || 'challenging'}

Pick one concrete, specific concept, anatomical/physiological mechanism, differential clue, or clinical fact written INSIDE this file and ask the student ONE sharp, engaging viva/vignette question about it.
Cite a brief exact snippet from the file in "sourceQuoteFromFile" showing what part of the file inspired this question.`;

    try {
      const response = await generateWithGemini({
        contents: prompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            topicTag: { type: Type.STRING },
            sourceQuoteFromFile: { type: Type.STRING },
            hint: { type: Type.STRING },
            clinicalRelevance: { type: Type.STRING },
            expectedKeyPoints: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['question', 'topicTag', 'sourceQuoteFromFile', 'hint', 'clinicalRelevance']
        },
        timeoutMs: 75000
      });

      const parsed = parseGeminiJson(response.text);
      return res.json({ question: parsed });
    } catch (err: any) {
      console.error('Socratic question generation error:', err);
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  }

  // action === 'evaluate_answer'
  if (!studentAnswer || !String(studentAnswer).trim()) {
    return res.status(400).json({ error: 'Please type an answer before submitting.' });
  }

  const prompt = `You are a Nigerian/MDCN MBBS oral viva examiner and USMLE educator evaluating a student's answer to a question derived directly from their uploaded file ("${fileName}").

${DUAL_MEDICAL_STANDARD_GUIDE}

QUESTION ASKED FROM FILE:
"${questionPrompt}"

STUDENT'S ANSWER:
"""
${studentAnswer}
"""

REFERENCE UPLOADED FILE CONTENT:
"""
${docContent}
"""

Grade the student's answer strictly against the facts and concepts inside the uploaded file using clear marking-scheme rigor (expected keywords, mechanistic precision, clinical application). Cite the exact evidence from the file in "fileEvidenceQuote".`;

  try {
    const response = await generateWithGemini({
      contents: prompt,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER },
          verdict: { type: Type.STRING },
          whatWasCorrect: { type: Type.STRING },
          missingMedicalKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          modelTextbookAnswer: { type: Type.STRING },
          fileEvidenceQuote: { type: Type.STRING },
          examinerFeedback: { type: Type.STRING }
        },
        required: [
          'score',
          'verdict',
          'whatWasCorrect',
          'missingMedicalKeywords',
          'modelTextbookAnswer',
          'fileEvidenceQuote',
          'examinerFeedback'
        ]
      },
      timeoutMs: 75000
    });

    const parsed = parseGeminiJson<any>(response.text);
    const scoreNum = Math.min(10, Math.max(0, Number(parsed.score) || 0));
    const xpAwarded = scoreNum >= 7 ? 25 : scoreNum >= 4 ? 15 : 5;

    if (userId) {
      const u = db.users.get(userId);
      if (u) {
        u.xp += xpAwarded;
        saveUsers();
      }
    }

    res.json({ evaluation: { ...parsed, score: scoreNum, xpAwarded } });
  } catch (err: any) {
    console.error('Socratic answer evaluation error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// Add image/diagram to an existing topic
app.post('/api/topics/:id/add-image', (req: Request, res: Response) => {
  const { title, url, caption, type, userId } = req.body;
  const topicId = req.params.id;

  if (!url || !title) {
    return res.status(400).json({ error: 'Image URL and title are required.' });
  }

  let foundTopic: any = null;
  for (const s of db.subjects) {
    const t = s.topics.find(top => top.id === topicId);
    if (t) {
      foundTopic = t;
      break;
    }
  }

  if (!foundTopic) {
    return res.status(404).json({ error: 'Topic not found.' });
  }

  if (!foundTopic.images) {
    foundTopic.images = [];
  }

  const user = userId ? db.users.get(userId) : null;
  const newImage = {
    id: `img-${Date.now().toString(36)}`,
    title: title.trim(),
    url: url.trim(),
    caption: caption ? caption.trim() : undefined,
    type: type || 'histology',
    uploadedBy: user?.name || 'Medical Student'
  };

  foundTopic.images.push(newImage);

  res.json({
    success: true,
    image: newImage,
    topic: foundTopic
  });
});

// Diagram retrieval
app.get('/api/diagrams/:id', (req: Request, res: Response) => {
  const diagram = MEDICAL_DIAGRAMS.find(d => d.id === req.params.id);
  if (!diagram) return res.status(404).json({ error: 'Diagram not found' });
  res.json({ diagram });
});

// Helper for Fisher-Yates shuffle
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Medical Schools Examination Papers & Past Questions API
app.get('/api/medical-schools/exams', (_req: Request, res: Response) => {
  const sanitized = MEDICAL_SCHOOL_EXAM_PAPERS.map(p => ({
    id: p.id,
    schoolId: p.schoolId,
    schoolShortName: p.schoolShortName,
    schoolName: p.schoolName,
    collegeName: p.collegeName,
    state: p.state,
    category: p.category,
    department: p.department,
    examType: p.examType,
    examTypeLabel: p.examTypeLabel,
    session: p.session,
    year: p.year,
    paperName: p.paperName,
    durationMinutes: p.durationMinutes,
    passMarkPercentage: p.passMarkPercentage,
    distinctionPercentage: p.distinctionPercentage,
    subjectId: p.subjectId,
    topicId: p.topicId,
    instructions: p.instructions,
    examinerNotes: p.examinerNotes,
    questionsCount: p.questions.length
  }));
  res.json({ papers: sanitized, total: sanitized.length });
});

app.get('/api/medical-schools/exams/:id', (req: Request, res: Response) => {
  const paper = MEDICAL_SCHOOL_EXAM_PAPERS.find(p => p.id === req.params.id);
  if (!paper) {
    return res.status(404).json({ error: 'Medical school exam paper not found' });
  }
  res.json({ paper });
});

// Generate quiz questions (supports up to 50 questions, filter by format: mcq, short_answer, essay, or all)
app.get('/api/quiz/questions', (req: Request, res: Response) => {
  const { subjectId, topicId, difficulty, format, quizMode, count, excludeIds } = req.query;
  const numQuestions = Math.min(Math.max(parseInt(count as string, 10) || 5, 1), 50);

  // Parse excludeIds to guarantee DIFFERENT questions on subsequent rounds
  const excludeList: string[] = typeof excludeIds === 'string'
    ? excludeIds.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  const isStrictTopic = Boolean(topicId && topicId !== 'all');

  let basePool: Question[] = [];

  if (isStrictTopic) {
    // STRICT METADATA FILTERING & TOPIC PURITY: Questions served ONLY from selected topic's knowledge base
    basePool = db.questions.filter(q => q.topicId === topicId && (!subjectId || subjectId === 'all' || q.subjectId === subjectId));
  } else if (subjectId && subjectId !== 'all') {
    basePool = db.questions.filter(q => q.subjectId === subjectId);
  } else {
    basePool = [...db.questions];
  }

  // Helper to test format match
  const matchesFormat = (q: Question, fmt?: string) => {
    if (!fmt || fmt === 'all') return true;
    if (fmt === 'mcq') return q.type === 'mcq' || q.type === 'clinical_vignette' || q.type === 'true_false' || q.type === 'image_based';
    if (fmt === 'short_answer') return q.type === 'short_answer';
    if (fmt === 'essay') return q.type === 'essay';
    if (fmt === 'image_based') return Boolean(q.imageUrl || q.type === 'image_based');
    return true;
  };

  // Helper to test clinical vs standard quiz mode
  const isClinical = (q: Question) => {
    return q.type === 'clinical_vignette' || Boolean(q.clinicalVignette) || q.question.toLowerCase().includes('patient') || q.question.toLowerCase().includes('year-old') || q.title.toLowerCase().includes('clinical') || q.title.toLowerCase().includes('case');
  };

  const matchesQuizMode = (q: Question, mode?: string) => {
    if (!mode || mode === 'mix' || mode === 'all') return true;
    const clinical = isClinical(q);
    if (mode === 'clinical') return clinical;
    if (mode === 'standard') return !clinical;
    return true;
  };

  // Filter pool by format if possible
  let formatPool = basePool.filter(q => matchesFormat(q, format as string));
  let modePool = formatPool.filter(q => matchesQuizMode(q, quizMode as string));

  // If modePool has questions, use it; otherwise fallback to formatPool, then basePool
  let activePool = modePool.length > 0 ? modePool : formatPool.length > 0 ? formatPool : basePool;
  if (activePool.length === 0 && isStrictTopic) {
    activePool = [...basePool];
  }

  // Filter or prioritize by difficulty
  let difficultyPool: Question[] = [];
  if (difficulty && difficulty !== 'all') {
    const matchingDiff = activePool.filter(q => q.difficulty === difficulty);
    const otherDiff = activePool.filter(q => q.difficulty !== difficulty);
    // Put matching difficulty first, then other difficulties from the SAME topic/subject
    difficultyPool = [...matchingDiff, ...otherDiff];
  } else {
    difficultyPool = [...activePool];
  }

  // If base pool was non-strict and still smaller than requested, only then backfill from other topics in same subject
  if (!isStrictTopic && difficultyPool.length < numQuestions && subjectId && subjectId !== 'all') {
    const extraSameSubject = db.questions.filter(
      q => q.subjectId === subjectId && !difficultyPool.some(p => p.id === q.id)
    );
    difficultyPool = [...difficultyPool, ...extraSameSubject];
  }

  // "ALWAYS DIFFERENT QUESTIONS" ENGINE:
  // Partition into unseen vs seen questions based on excludeIds
  const unseen = difficultyPool.filter(q => !excludeList.includes(q.id));
  const seen = difficultyPool.filter(q => excludeList.includes(q.id));

  // Independently shuffle both groups so ordering is unpredictable and fresh
  const shuffledUnseen = shuffleArray(unseen);
  const shuffledSeen = shuffleArray(seen);

  // Unseen questions ALWAYS take priority. If more questions are requested than unseen,
  // append from seen questions (starting a fresh rotation).
  const combined = [...shuffledUnseen, ...shuffledSeen];
  const finalQuestions = combined.slice(0, Math.min(numQuestions, combined.length));

  // Return questions without disclosing correctAnswerIndex or shortAnswerKeywords ahead of time
  const sanitized = finalQuestions.map(q => ({
    id: q.id,
    subjectId: q.subjectId,
    topicId: q.topicId,
    topicTitle: q.topicTitle,
    title: q.title,
    type: q.type,
    question: q.question,
    clinicalVignette: q.clinicalVignette,
    options: q.options,
    difficulty: q.difficulty,
    diagramId: q.diagramId,
    imageUrl: q.imageUrl,
    imageCaption: q.imageCaption,
    isOfficial: q.isOfficial,
    essayRubric: q.essayRubric,
    maxScore: q.maxScore || (q.type === 'essay' ? 10 : 1)
  }));

  res.json({
    questions: sanitized,
    totalAvailable: basePool.length,
    returnedCount: sanitized.length,
    topicId: isStrictTopic ? topicId : undefined
  });
});

// Submit Quiz & Server-Side Evaluation (Supports Objectives/MCQ, Viva/Short Answer, and Theory/Essay with Format-Weighted XP)
app.post('/api/quiz/submit', (req: Request, res: Response) => {
  const { userId, subjectId, topicId, difficulty, answers } = req.body;
  
  const user = userId ? db.users.get(userId) || null : null;

  const safeAnswers = Array.isArray(answers) ? answers : [];
  if (safeAnswers.length === 0) {
    return res.status(400).json({ error: 'No answers submitted' });
  }

  const normalizeToughness = (val?: string): QuestionToughness => {
    if (val === 'expert' || val === 'difficult') return 'expert';
    if (val === 'moderate' || val === 'simple') return 'moderate';
    return 'hard';
  };

  const normalizeFormat = (rawFmt?: string, rawType?: string): QuestionFormat => {
    if (rawFmt === 'viva' || rawFmt === 'theory' || rawFmt === 'objectives') return rawFmt;
    if (rawType === 'essay') return 'theory';
    if (rawType === 'short_answer') return 'viva';
    return 'objectives';
  };

  let correctCount = 0;
  let baseXP = 0;
  const xpByFormat: Record<QuestionFormat, number> = {
    objectives: 0,
    viva: 0,
    theory: 0
  };

  const evaluatedAnswers: {
    questionId: string;
    selectedOption?: number;
    textAnswer?: string;
    correctOption?: number;
    acceptedKeywords?: string[];
    modelAnswer?: string;
    isCorrect: boolean;
    xpAwarded: number;
    format: QuestionFormat;
    difficulty: QuestionToughness;
    explanation: string;
    clinicalPearl: string;
    type: string;
    rubric?: any[];
  }[] = [];

  for (const ans of safeAnswers) {
    let question = db.questions.find(q => q.id === ans.questionId);
    if (!question) {
      for (const paper of MEDICAL_SCHOOL_EXAM_PAPERS) {
        const found = paper.questions.find(pq => pq.id === ans.questionId);
        if (found) {
          question = {
            id: found.id,
            subjectId: found.subjectId,
            topicId: found.topicId,
            topicTitle: found.subspecialty,
            title: `${paper.schoolShortName}: ${found.subspecialty}`,
            type: found.format === 'theory' ? 'essay' : found.format === 'viva' ? 'short_answer' : 'mcq',
            question: found.questionStem,
            options: found.options,
            correctAnswerIndex: found.correctAnswerIndex,
            explanation: found.detailedAnalysis,
            clinicalPearl: found.examinerCommentary || 'Board Exam Pearl',
            difficulty: found.difficulty === 'expert' ? 'difficult' : found.difficulty === 'moderate' ? 'simple' : 'hard',
            isOfficial: true
          };
          break;
        }
      }
    }

    if (!question) {
      const correctIdx = (ans as any).correctAnswerIndex !== undefined ? (ans as any).correctAnswerIndex : 0;
      question = {
        id: ans.questionId,
        subjectId: subjectId || 'subj-anatomy',
        topicId: topicId || 'general',
        topicTitle: 'Exam Review',
        title: 'Exam Question',
        type: (ans as any).type || (ans.textAnswer ? 'short_answer' : 'mcq'),
        question: 'Clinical Examination Question',
        options: (ans as any).options || ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswerIndex: correctIdx,
        shortAnswerKeywords: Array.isArray((ans as any).acceptedKeywords) ? (ans as any).acceptedKeywords : undefined,
        explanation: 'Review textbook clinical rationale and underlying physiological mechanisms.',
        clinicalPearl: 'High-yield preclinical board concept.',
        difficulty: normalizeToughness((ans as any).difficulty || difficulty) === 'expert'
          ? 'difficult'
          : normalizeToughness((ans as any).difficulty || difficulty) === 'moderate'
          ? 'simple'
          : 'hard',
        isOfficial: false
      };
    }

    const q = question!;
    const qFormat = normalizeFormat((ans as any).format, q.type);
    const qToughness = normalizeToughness((ans as any).difficulty || q.difficulty || difficulty);
    const maxQuestionXp = getQuestionXpReward(qFormat, qToughness);
    const keywords: string[] = Array.isArray((ans as any).acceptedKeywords)
      ? (ans as any).acceptedKeywords
      : q.shortAnswerKeywords || [];

    let isCorrect = false;
    let xpAwarded = 0;

    if (qFormat === 'viva' || q.type === 'short_answer') {
      const userText = (ans.textAnswer || '').trim();
      const textEval = evaluateTextResponseMatch(userText, keywords, 'viva');
      const mcqOk =
        typeof ans.selectedOption === 'number' &&
        ans.selectedOption >= 0 &&
        ans.selectedOption === q.correctAnswerIndex;
      const selfVerified = (ans as any).selfVerified === true;

      if (textEval.passed) {
        isCorrect = true;
        xpAwarded = Math.round(maxQuestionXp * textEval.xpMultiplier);
      } else if (mcqOk || selfVerified) {
        isCorrect = true;
        xpAwarded = maxQuestionXp;
      }

      if (isCorrect) correctCount++;
      baseXP += xpAwarded;
      xpByFormat[qFormat] += xpAwarded;

      evaluatedAnswers.push({
        questionId: q.id,
        selectedOption: ans.selectedOption,
        textAnswer: ans.textAnswer,
        acceptedKeywords: keywords,
        modelAnswer: q.modelAnswer,
        isCorrect,
        xpAwarded,
        format: qFormat,
        difficulty: qToughness,
        explanation: q.explanation,
        clinicalPearl: q.clinicalPearl,
        type: 'short_answer'
      });
    } else if (qFormat === 'theory' || q.type === 'essay') {
      const userText = (ans.textAnswer || '').trim();
      const textEval = evaluateTextResponseMatch(userText, keywords, 'theory');
      const selfVerified = (ans as any).selfVerified === true;

      if (textEval.passed) {
        isCorrect = true;
        xpAwarded = Math.round(maxQuestionXp * textEval.xpMultiplier);
      } else if (selfVerified) {
        isCorrect = true;
        xpAwarded = Math.round(maxQuestionXp * 0.85);
      } else if (userText.length >= 30 && keywords.length === 0) {
        isCorrect = true;
        xpAwarded = maxQuestionXp;
      }

      if (isCorrect) correctCount++;
      baseXP += xpAwarded;
      xpByFormat[qFormat] += xpAwarded;

      evaluatedAnswers.push({
        questionId: q.id,
        textAnswer: ans.textAnswer,
        acceptedKeywords: keywords,
        modelAnswer: q.modelAnswer,
        rubric: q.essayRubric,
        isCorrect,
        xpAwarded,
        format: qFormat,
        difficulty: qToughness,
        explanation: q.explanation,
        clinicalPearl: q.clinicalPearl,
        type: 'essay'
      });
    } else {
      // Objectives / Multiple Choice / Clinical Vignette
      isCorrect = ans.selectedOption === q.correctAnswerIndex;
      xpAwarded = isCorrect ? maxQuestionXp : 0;
      if (isCorrect) correctCount++;
      baseXP += xpAwarded;
      xpByFormat.objectives += xpAwarded;

      evaluatedAnswers.push({
        questionId: q.id,
        selectedOption: ans.selectedOption,
        correctOption: q.correctAnswerIndex,
        modelAnswer: q.options && q.correctAnswerIndex !== undefined ? q.options[q.correctAnswerIndex] : undefined,
        isCorrect,
        xpAwarded,
        format: 'objectives',
        difficulty: qToughness,
        explanation: q.explanation,
        clinicalPearl: q.clinicalPearl,
        type: q.type || 'mcq'
      });
    }
  }

  const totalQuestions = safeAnswers.length;
  const accuracy = Math.round((correctCount / totalQuestions) * 100);

  // High performance bonus
  let bonusXP = 0;
  if (accuracy === 100 && totalQuestions >= 3) {
    bonusXP += 50;
  }

  // If not signed in on server, return computed XP breakdown so client knows exact earned scores
  if (!user) {
    return res.json({
      attempt: null,
      evaluatedAnswers,
      correctCount,
      totalQuestions,
      accuracy,
      totalXpEarned: baseXP + bonusXP,
      baseXP,
      bonusXP,
      xpByFormat,
      streakMaintained: false,
      currentStreak: 0,
      leveledUp: false,
      newLevel: 1,
      newLevelTitle: 'Medical Novice',
      newlyUnlockedAchievements: [],
      newlyUnlockedBadges: [],
      user: null,
      requiresSignInToSave: true
    });
  }

  // Daily streak check & bonus
  const today = new Date().toISOString().split('T')[0];
  let streakMaintained = false;
  if (!user.activityDays.includes(today)) {
    user.activityDays.push(today);
    user.currentStreak += 1;
    if (user.currentStreak > user.longestStreak) {
      user.longestStreak = user.currentStreak;
    }
    bonusXP += 40; // Consistency bonus for preserving streak
    streakMaintained = true;
  }
  user.lastActiveDate = today;

  // Total XP awarded
  const totalXpEarned = baseXP + bonusXP;
  user.xp += totalXpEarned;
  user.quizzesTaken += 1;
  user.totalQuestionsAnswered += totalQuestions;
  user.correctAnswers += correctCount;

  // Level update
  const levelInfo = calculateLevel(user.xp);
  const leveledUp = levelInfo.level > user.level;
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;

  // Record attempt
  const attempt: QuizAttempt = {
    id: `attempt-${Date.now().toString(36)}`,
    userId: user.id,
    userName: user.name,
    quizTitle: `${difficulty ? String(difficulty).toUpperCase() : 'STANDARD'} Preclinical Quiz`,
    subjectId: subjectId || 'general',
    topicId: topicId || 'general',
    difficulty: (difficulty as Difficulty) || 'hard',
    score: correctCount,
    totalQuestions,
    accuracy,
    xpEarned: totalXpEarned,
    timestamp: new Date().toISOString(),
    answers: evaluatedAnswers.map(a => ({
      questionId: a.questionId,
      selectedOption: a.selectedOption,
      textAnswer: a.textAnswer,
      isCorrect: a.isCorrect
    }))
  };
  db.quizAttempts.unshift(attempt);

  // Check special quiz condition achievements
  if (accuracy === 100 && (difficulty === 'difficult' || difficulty === 'expert') && !user.achievements.includes('ach-perfect-score')) {
    user.achievements.push('ach-perfect-score');
    user.xp += 200;
  }

  // Trigger comprehensive automated achievement & XP milestones check
  const unlockRes = checkAndUnlockAchievements(user);
  const newlyUnlockedAchievements = unlockRes.newlyUnlocked.map(a => a.id);
  const newlyUnlockedBadges = unlockRes.newlyUnlocked;

  // Refresh user level
  const finalLevelInfo = calculateLevel(user.xp);
  user.level = finalLevelInfo.level;
  user.levelTitle = finalLevelInfo.title;

  saveUsers();
  res.json({
    attempt,
    evaluatedAnswers,
    correctCount,
    totalQuestions,
    accuracy,
    totalXpEarned: totalXpEarned + unlockRes.bonusXp,
    baseXP,
    bonusXP: bonusXP + unlockRes.bonusXp,
    xpByFormat,
    streakMaintained,
    currentStreak: user.currentStreak,
    leveledUp: leveledUp || unlockRes.leveledUp,
    newLevel: user.level,
    newLevelTitle: user.levelTitle,
    newlyUnlockedAchievements,
    newlyUnlockedBadges,
    user
  });
});

// AI Essay Evaluator Endpoint (Using Gemini 2.5 Flash)
app.post('/api/quiz/evaluate-essay', async (req: Request, res: Response) => {
  const { questionId, studentAnswer } = req.body;
  const question = db.questions.find(q => q.id === questionId);
  if (!question) {
    return res.status(404).json({ error: 'Question not found' });
  }

  if (!studentAnswer || studentAnswer.trim().length < 10) {
    return res.status(400).json({ error: 'Answer is too brief to evaluate.' });
  }

  try {
    const prompt = `You are a strict, world-class medical school professor and preclinical board examiner.
Evaluate the following student's response to an essay/clinical case question.

QUESTION TITLE: ${question.title}
SUBJECT & TOPIC: ${question.topicTitle}
QUESTION PROMPT:
${question.question}

MODEL ANSWER:
${question.modelAnswer || question.explanation}

RUBRIC CRITERIA:
${JSON.stringify(question.essayRubric || [])}
MAX SCORE: ${question.maxScore || 10}

STUDENT'S SUBMITTED RESPONSE:
"""${studentAnswer}"""

Provide your grading in structured JSON with these exact fields:
{
  "score": <number out of ${question.maxScore || 10}>,
  "maxScore": ${question.maxScore || 10},
  "verdict": "<Exemplary | Proficient | Needs Review | Incomplete>",
  "strengths": "<What the student explained accurately and thoroughly>",
  "missedPoints": "<Key pathophysiological mechanisms, anatomical roots, or clinical facts missed>",
  "examinerFeedback": "<2-3 paragraph supportive, high-yield feedback explaining how to score 100% on this topic>",
  "highYieldPearl": "<A memorable clinical or pharmacological pearl for preclinical boards>"
}
Respond with only valid JSON.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({
      evaluation: parsed,
      modelAnswer: question.modelAnswer,
      explanation: question.explanation
    });
  } catch (error) {
    console.error('Error evaluating essay with AI:', error);
    // Fallback evaluation if API key is absent or offline
    res.json({
      evaluation: {
        score: Math.min(Math.round((studentAnswer.length / 200) * (question.maxScore || 10)), question.maxScore || 10),
        maxScore: question.maxScore || 10,
        verdict: studentAnswer.length > 200 ? 'Proficient' : 'Needs Review',
        strengths: 'Good clinical effort addressing key components of the vignette.',
        missedPoints: 'Verify that all specific anatomical landmarks and enzyme names are thoroughly cited.',
        examinerFeedback: 'Compare your essay against the faculty model answer to ensure all required mechanisms and rubrics are memorized.',
        highYieldPearl: question.clinicalPearl
      },
      modelAnswer: question.modelAnswer,
      explanation: question.explanation
    });
  }
});

// Leaderboard endpoint (supporting filters: global, university, level, weekly)
app.get('/api/leaderboard', (req: Request, res: Response) => {
  const { filter, university, level } = req.query;

  // Build list strictly from real verified users in db.users
  const map = new Map<string, any>();

  for (const u of db.users.values()) {
    const accuracy = u.totalQuestionsAnswered > 0 ? Math.round((u.correctAnswers / u.totalQuestionsAnswered) * 100) : 0;
    map.set(u.id, {
      id: u.id,
      name: u.name,
      avatar: u.avatar,
      university: u.university,
      levelOfStudy: u.levelOfStudy,
      xp: u.xp,
      level: u.level,
      levelTitle: u.levelTitle,
      currentStreak: u.currentStreak,
      accuracy,
      quizzesTaken: u.quizzesTaken
    });
  }

  let list = Array.from(map.values());

  if (university) {
    list = list.filter(u => u.university.toLowerCase().includes((university as string).toLowerCase()));
  }
  if (level) {
    list = list.filter(u => u.levelOfStudy.toLowerCase().includes((level as string).toLowerCase()));
  }

  // Sort by XP descending
  list.sort((a, b) => b.xp - a.xp);

  // Assign ranks
  const ranked = list.map((item, index) => ({
    ...item,
    rank: index + 1
  }));

  res.json({ leaderboard: ranked });
});

// Flashcards API
app.get('/api/flashcards', (req: Request, res: Response) => {
  const { userId, subjectId, filter } = req.query;
  let cards = [...db.flashcards];
  if (subjectId && subjectId !== 'all') {
    cards = cards.filter(c => c.subjectId === subjectId);
  }

  if (filter === 'mastered') {
    cards = cards.filter(c => c.mastered || c.rating === 'easy');
  } else if (filter === 'needs_review') {
    cards = cards.filter(c => c.rating === 'hard');
  } else if (filter === 'learning') {
    cards = cards.filter(c => c.rating === 'medium' || !c.rating);
  } else if (filter === 'ai_generated') {
    cards = cards.filter(c => c.isAiGenerated);
  }

  const total = db.flashcards.length;
  const mastered = db.flashcards.filter(c => c.mastered || c.rating === 'easy').length;
  const needsReview = db.flashcards.filter(c => c.rating === 'hard').length;
  const learning = total - mastered - needsReview;

  res.json({
    flashcards: cards,
    stats: {
      total,
      mastered,
      learning: Math.max(0, learning),
      needsReview
    }
  });
});

app.post('/api/flashcards/create', (req: Request, res: Response) => {
  const { userId, subjectId, subjectName, topicId, topicTitle, front, back, highYieldFact, conceptTag } = req.body;
  if (!front || !back) {
    return res.status(400).json({ error: 'Front and Back content required' });
  }

  const newCard: Flashcard = {
    id: `fc-${Date.now().toString(36)}`,
    userId: userId || 'student',
    subjectId: subjectId || 'subj-anatomy',
    subjectName: subjectName || 'Anatomy',
    topicId: topicId || 'topic-brachial-plexus',
    topicTitle: topicTitle || 'General',
    front,
    back,
    highYieldFact,
    repetitions: 0,
    rating: 'medium',
    mastered: false,
    conceptTag: conceptTag || 'General'
  };

  db.flashcards.unshift(newCard);
  res.json({ flashcard: newCard, success: true });
});

app.put('/api/flashcards/:id', (req: Request, res: Response) => {
  const { front, back, highYieldFact, conceptTag } = req.body;
  const card = db.flashcards.find(c => c.id === req.params.id);
  if (!card) return res.status(404).json({ error: 'Flashcard not found' });

  if (front) card.front = front;
  if (back) card.back = back;
  if (highYieldFact !== undefined) card.highYieldFact = highYieldFact;
  if (conceptTag !== undefined) card.conceptTag = conceptTag;

  res.json({ card, success: true });
});

app.delete('/api/flashcards/:id', (req: Request, res: Response) => {
  const initialLength = db.flashcards.length;
  db.flashcards = db.flashcards.filter(c => c.id !== req.params.id);
  res.json({ success: true, deleted: db.flashcards.length < initialLength });
});

app.post('/api/flashcards/:id/review', (req: Request, res: Response) => {
  const { rating } = req.body; // 'easy' | 'medium' | 'hard'
  const card = db.flashcards.find(c => c.id === req.params.id);
  if (!card) return res.status(404).json({ error: 'Flashcard not found' });

  card.rating = rating;
  card.repetitions += 1;
  card.lastReviewed = new Date().toISOString();
  if (rating === 'easy') {
    card.mastered = true;
  } else if (rating === 'hard') {
    card.mastered = false;
  }

  const total = db.flashcards.length;
  const mastered = db.flashcards.filter(c => c.mastered || c.rating === 'easy').length;
  const needsReview = db.flashcards.filter(c => c.rating === 'hard').length;
  const learning = total - mastered - needsReview;

  res.json({
    card,
    stats: {
      total,
      mastered,
      learning: Math.max(0, learning),
      needsReview
    },
    success: true
  });
});

app.post('/api/flashcards/session-complete', (req: Request, res: Response) => {
  const { userId, cardsReviewed } = req.body;
  if (!userId) return res.status(401).json({ error: 'Please sign in' });
  const user = db.users.get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  // Award +15 XP for completing a spaced repetition session
  const xpEarned = 15;
  user.xp += xpEarned;

  // Streak maintenance
  const today = new Date().toISOString().split('T')[0];
  if (!user.activityDays.includes(today)) {
    user.activityDays.push(today);
    user.currentStreak += 1;
    if (user.currentStreak > user.longestStreak) {
      user.longestStreak = user.currentStreak;
    }
  }
  user.lastActiveDate = today;

  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;

  res.json({ success: true, xpEarned, user, levelInfo });
});

// AI Flashcard Generation with Gemini
app.post('/api/flashcards/ai-generate', async (req: Request, res: Response) => {
  const {
    topicOrConcept,
    subjectName,
    count,
    difficulty,
    focusStyle
  } = req.body;

  const numCards = Math.min(10, Math.max(1, parseInt(count as string, 10) || 4));
  const concept = topicOrConcept || 'High-Yield Preclinical High-Yield Review';
  const subject = subjectName || 'Preclinical Medicine';
  const diff = difficulty || 'Board-Yield';
  const style = focusStyle || 'Board Vignettes & Clinical Presentations';

  try {
    const prompt = `You are a distinguished medical school professor designing curriculum to BOTH USMLE Step 1/2 CK standards AND Nigerian Medical Community / MDCN MBBS (2nd MB / Part 1–Finals & West African College) standards.
Generate exactly ${numCards} high-yield, academically accurate medical flashcards for preclinical medical students.

Topic/Concept to Cover: "${concept}"
Discipline/Subject: "${subject}"
Difficulty: "${diff}"
Card Focus Style: "${style}"

Instructions:
1. "front": Sharp, unambiguous active-recall question testing understanding rather than simple trivia. Include brief clinical vignettes when appropriate (e.g. "A patient presents with...", "Which nerve passes through...").
2. "back": Concise, accurate medical explanation with clear physiological/anatomical reasoning.
3. "highYieldFact": An essential clinical pearl, classic board exam hook, or memory mnemonic.
4. "conceptTag": A short 1-3 word category label (e.g. "Anatomy", "Pharmacology", "Biochemistry", "Pathology", "Renal").

Output strictly as a JSON array of objects with the keys "front", "back", "highYieldFact", "conceptTag". No markdown codeblocks, output valid JSON only.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text || '[]';
    const parsed = JSON.parse(text);

    // Map to Subject ID
    let subjectId = 'subj-anatomy';
    if (/physio/i.test(subject)) subjectId = 'subj-physiology';
    else if (/bioch/i.test(subject)) subjectId = 'subj-biochemistry';
    else if (/pharm/i.test(subject)) subjectId = 'subj-pharmacology';
    else if (/path/i.test(subject)) subjectId = 'subj-pathology';
    else if (/histo/i.test(subject)) subjectId = 'subj-histology';

    const generatedCards: Flashcard[] = parsed.map((item: any, idx: number) => ({
      id: `ai-fc-${Date.now()}-${idx}`,
      userId: String(req.body?.userId || 'community'),
      subjectId,
      subjectName: subject,
      topicId: 'topic-ai-generated',
      topicTitle: concept,
      front: item.front,
      back: item.back,
      highYieldFact: item.highYieldFact,
      conceptTag: item.conceptTag || subject,
      repetitions: 0,
      rating: 'medium',
      mastered: false,
      isAiGenerated: true
    }));

    // Add to DB
    for (const card of generatedCards) {
      db.flashcards.unshift(card);
    }

    const total = db.flashcards.length;
    const mastered = db.flashcards.filter(c => c.mastered || c.rating === 'easy').length;
    const needsReview = db.flashcards.filter(c => c.rating === 'hard').length;
    const learning = total - mastered - needsReview;

    res.json({
      flashcards: generatedCards,
      stats: {
        total,
        mastered,
        learning: Math.max(0, learning),
        needsReview
      },
      success: true
    });
  } catch (error: any) {
    console.error('Gemini API call encountered issue, deploying resilient high-yield generation fallback:', error);

    // Resilient educational generator fallback ensures continuous study during API quota/spikes
    const fallbackTemplates = [
      {
        front: `What is the primary anatomical and pathophysiological significance of ${concept}?`,
        back: `In preclinical medicine, ${concept} represents a critical diagnostic landmark. Understanding the relevant structural boundaries, innervation, and hemodynamic consequences is essential for clinical problem-solving.`,
        highYieldFact: `Board exams frequently test ${concept} in patient vignettes presenting with acute localized pain, neurologic deficits, or abnormal laboratory findings.`,
        conceptTag: subject
      },
      {
        front: `Which classic diagnostic finding or physical exam sign is characteristic of ${concept}?`,
        back: `Patients with involvement of ${concept} typically exhibit distinctive signs on physical examination or diagnostic imaging due to affected neural or vascular structures.`,
        highYieldFact: `Always correlate ${concept} with surrounding anatomical structures to avoid distractor trap choices on preclinical exams.`,
        conceptTag: subject
      },
      {
        front: `What is the key regulatory or functional mechanism governing ${concept}?`,
        back: `Regulated via precise cellular receptors, biochemical rate-limiters, and compensatory physiological feedback loops.`,
        highYieldFact: `High-yield pharmacological interventions often target the specific molecular receptors or enzyme pathways associated with ${concept}.`,
        conceptTag: subject
      }
    ].slice(0, numCards);

    let subjectId = 'subj-anatomy';
    if (/physio/i.test(subject)) subjectId = 'subj-physiology';
    else if (/bioch/i.test(subject)) subjectId = 'subj-biochemistry';
    else if (/pharm/i.test(subject)) subjectId = 'subj-pharmacology';

    const fallbackCards: Flashcard[] = fallbackTemplates.map((item, idx) => ({
      id: `ai-fc-fallback-${Date.now()}-${idx}`,
      userId: 'system',
      subjectId,
      subjectName: subject,
      topicId: 'topic-ai-generated',
      topicTitle: concept,
      front: item.front,
      back: item.back,
      highYieldFact: item.highYieldFact,
      conceptTag: item.conceptTag,
      repetitions: 0,
      rating: 'medium',
      mastered: false,
      isAiGenerated: true
    }));

    for (const card of fallbackCards) {
      db.flashcards.unshift(card);
    }

    const total = db.flashcards.length;
    const mastered = db.flashcards.filter(c => c.mastered || c.rating === 'easy').length;
    const needsReview = db.flashcards.filter(c => c.rating === 'hard').length;
    const learning = total - mastered - needsReview;

    res.json({
      flashcards: fallbackCards,
      stats: {
        total,
        mastered,
        learning: Math.max(0, learning),
        needsReview
      },
      success: true
    });
  }
});

// AI Study Assistant (Gemini Socratic Tutor)
app.post('/api/ai/assistant', async (req: Request, res: Response) => {
  const { message, contextTopic, mode, department, history } = req.body || {};
  const trimmedMessage = String(message || '').trim();

  if (!trimmedMessage) {
    return res.status(400).json({ error: 'Please type a question or answer before sending.' });
  }

  const activeMode =
    mode === 'textbook' || mode === 'clinical_drill' ? mode : 'socratic_tutor';
  const activeDept = String(department || 'general').toLowerCase();

  const deptLabel =
    activeDept === 'anatomy'
      ? 'Anatomy Tutor (Gross Anatomy, OINA, Osteology, Neuroanatomy, Embryology, Histology)'
      : activeDept === 'physiology'
      ? 'Physiology Tutor (Organ Systems, Homeostasis, Hemodynamics, Renal, Respiratory, Neurophysiology)'
      : activeDept === 'biochemistry'
      ? 'Biochemistry Tutor (Metabolic Pathways, Enzymology, Clinical Biochemistry, Genetics)'
      : 'Integrated MBBS Tutor (Anatomy, Physiology & Biochemistry)';

  const modeDirective =
    activeMode === 'textbook'
      ? `ACTIVE MODE = TEXTBOOK CHAPTER: Provide a comprehensive, structured Netter/Robbins/Guyton/Lippincott-style breakdown aligned with BOTH USMLE Step 1/2 CK and Nigerian/MDCN MBBS expectations — clear anatomical relations, physiological mechanisms, biochemical checkpoints, relevant Nigerian/West African clinical correlates where appropriate, and a concise Clinical Pearl at the end.`
      : activeMode === 'clinical_drill'
      ? `ACTIVE MODE = ATTENDING ROUNDS (CLINICAL DRILL): Challenge the student with rapid-fire clinical reasoning matching USMLE vignettes and Nigerian/MDCN MBBS ward-round vivas. Present or continue a realistic patient vignette (age, vitals, physical exam, pertinent labs) and ask the student for the next diagnostic test, anatomical localization, or first-line mechanism-based intervention without revealing the answer prematurely.`
      : `ACTIVE MODE = SOCRATIC PROFESSOR:
1. NEVER reveal the final answer or diagnosis immediately when a student asks a clinical or mechanistic question.
2. Structure your response into THREE clear Socratic sections:
   - **Clinical Anchor:** Connect their question to the anatomical structure, biochemical pathway, or physiological principle.
   - **Leading Deductive Clue:** Give a high-yield clinical hint or physiological relationship that points them toward the mechanism without spoiling it.
   - **Socratic Question for the Student:** End with ONE specific, thought-provoking question that prompts the student to take the next deductive step.
3. If the student answers or proposes a hypothesis, validate what is accurate, gently correct misconceptions, and when they reach the right conclusion, celebrate their reasoning and share a USMLE + Nigerian/MDCN MBBS Board Pearl, mnemonic, and examiner trap.`;

  const systemInstruction = `You are the MedicStrong Master Medical Professor and Socratic Clinical Mentor (${deptLabel}).
Your mission is to help medical students master Preclinical Anatomy, Physiology, Pharmacology, Pathology, and Medical Biochemistry to BOTH international USMLE standards and Nigerian Medical Community / MDCN MBBS standards through interactive dialogue and clinical deduction.
Distinguish established textbook consensus from areas of uncertainty, and avoid fabricating citations or statistics.
${contextTopic ? `CURRENT STUDY TOPIC: ${contextTopic}` : ''}

${DUAL_MEDICAL_STANDARD_GUIDE}

${modeDirective}

Always maintain an encouraging, elite academic professor tone.`;

  try {
    const modeTag =
      activeMode === 'textbook'
        ? '[Mode: Textbook Chapter]'
        : activeMode === 'clinical_drill'
        ? '[Mode: Attending Rounds Drill]'
        : '[Mode: Socratic Tutor]';
    const currentMsgText = contextTopic
      ? `${modeTag} [Topic: ${contextTopic}] ${trimmedMessage}`
      : `${modeTag} ${trimmedMessage}`;

    let transcript = currentMsgText;
    if (history && Array.isArray(history) && history.length > 0) {
      const priorTurns = history
        .slice(-10)
        .map((h: any) => {
          const speaker = h.role === 'assistant' || h.role === 'model' ? 'Professor' : 'Student';
          const text = String(h.content || '').trim();
          return text ? `${speaker}: ${text}` : '';
        })
        .filter(Boolean);

      // Avoid duplicating the current student message if the client already appended it
      if (
        priorTurns.length > 0 &&
        priorTurns[priorTurns.length - 1] === `Student: ${trimmedMessage}`
      ) {
        priorTurns.pop();
      }

      if (priorTurns.length > 0) {
        transcript = `CONVERSATION SO FAR:\n${priorTurns.join('\n\n')}\n\nLATEST STUDENT MESSAGE:\n${currentMsgText}`;
      }
    }

    const reply = await generateSocraticWithInteractions({
      input: transcript,
      systemInstruction,
      timeoutMs: 22000
    });

    return res.json({ reply });
  } catch (error: any) {
    console.error('AI Study Assistant error:', error?.message || error);
    const formatted = formatGeminiError(error);
    return res.status(formatted.status).json({ error: formatted.message });
  }
});

function generateSocraticFallback(
  message: string,
  contextTopic?: string,
  mode?: string,
  history?: Array<{ role?: string; content?: string }>
): string {
  const lower = (message || '').toLowerCase().trim();
  const prevAssistant = Array.isArray(history)
    ? [...history]
        .reverse()
        .find(h => h.role === 'assistant' || h.role === 'model')?.content?.toLowerCase() || ''
    : '';
  const combinedContext = `${lower} ${(contextTopic || '').toLowerCase()}`;

  // Handle interactive Socratic student replies (e.g., option letters or short clinical hypotheses)
  if (/^(a|b|c|d)\b/.test(lower) || lower.length < 32) {
    if (prevAssistant.includes('dorsal surface of first interosseous') || prevAssistant.includes('radial nerve')) {
      if (lower.startsWith('b') || lower.includes('first') || lower.includes('web') || lower.includes('dorsal')) {
        return `### Exact Deduction, Doctor!
**Validation:** Option **B (Dorsal surface of the first interosseous web space)** is 100% correct — that autonomous zone is supplied solely by the **superficial branch of the radial nerve**.

- **Why the others are traps:** Option A tests the *median nerve* (index pad), C tests the *ulnar nerve* (hypothenar/5th digit), and D tests the *axillary nerve* (regimental badge area).
- **Next Socratic Step:** If the fracture occurred at the **radial neck** (distal to the elbow) rather than the humeral midshaft, which branch is injured and would **wrist drop** still occur?`;
      }
      if (/^(a|c|d)\b/.test(lower)) {
        return `### Let's Re-Check the Sensory Map
Good attempt, Doctor, though let's narrow down the cutaneous territories:
- **Palmar index tip** = Median nerve
- **Hypothenar eminence** = Ulnar nerve
- **Regimental badge over deltoid** = Axillary nerve

**Socratic Clue:** Look at the **dorsum of the hand** right between the thumb and index finger metacarpals. Which branch runs superficially there to signal a **radial nerve** lesion?`;
      }
    }

    if (prevAssistant.includes('posterior dislocation of the sternoclavicular') || prevAssistant.includes('clavicle')) {
      if (lower.startsWith('b') || lower.includes('vessel') || lower.includes('mediastin') || lower.includes('trachea')) {
        return `### Spot-On Clinical Reasoning!
**Validation:** Option **B** is correct! Immediately posterior to the manubrium and sternoclavicular joint sit the **brachiocephalic veins, aortic arch branches, trachea, and esophagus** inside the superior mediastinum.

- **Board Pearl:** Anterior SC dislocation is far more common, whereas **posterior SC dislocation** can present with stridor, dysphagia, or venous congestion and requires urgent closed/open reduction.
- **Socratic Question:** Going back to a classic **middle-third clavicle fracture**, which muscle pulls the *medial* fragment superiorly while gravity and pectoralis major pull the lateral fragment downward?`;
      }
    }
  }

  // 1. Foot drop / Common fibular (peroneal) nerve
  if (lower.includes('foot drop') || lower.includes('fibular') || lower.includes('peroneal') || lower.includes('tibialis anterior')) {
    if (mode === 'textbook') {
      return `### Textbook Chapter: Common Fibular (Peroneal) Nerve & Foot Drop
- **Anatomical Course:** Terminal branch of the **Sciatic Nerve (L4–S2)**; winds superficially around the **neck of the fibula** before dividing into **Superficial Fibular** (lateral compartment: *fibularis longus & brevis* — foot eversion) and **Deep Fibular** (anterior compartment: *tibialis anterior, EHL, EDL* — dorsiflexion).
- **Clinical Presentation ("PED"): Peroneal = Everts & Dorsiflexes; if injured -> Foot Drop + Steppage Gait + loss of dorsal foot sensation** (especially 1st web space via deep fibular).
- **Board Pearl:** Contrast **L5 radiculopathy** (weakness in *both* dorsiflexion AND inversion via tibialis posterior + gluteus medius Trendelenburg) vs **Common Fibular palsy** (inversion by tibialis posterior is spared).`;
    }
    return `### Clinical Anchor: Gait & Lower Limb Nerve Localization
A patient presenting with **foot drop** (dragging toes or high-stepping *steppage gait*) has lost the **anterior leg compartment** muscles responsible for **ankle dorsiflexion**.

**Leading Deductive Clue:**
The nerve most commonly damaged here wraps directly around a superficial bony landmark just below the lateral knee — making it vulnerable to tight plaster casts, fibular neck fractures, or prolonged leg crossing.

**Socratic Question for You:**
Which specific bony landmark does this nerve wrap around, and which muscle action (*inversion* vs *eversion*) helps you distinguish a peripheral nerve palsy from an **L5 nerve root** lesion?`;
  }

  // 2. Radial nerve / Wrist drop / Spiral groove
  if (lower.includes('radial') || lower.includes('wrist drop') || lower.includes('spiral groove') || lower.includes('saturday night')) {
    return `### Clinical Anchor: Radial Nerve & Spiral Groove
The **Radial Nerve** arises from the **Posterior Cord (C5–T1)** and courses tightly against bone in the **radial (spiral) groove** of the posterior humerus alongside the **profunda brachii artery**.

**Leading Deductive Clue:**
1. A midshaft humeral fracture compresses the radial nerve inside the spiral groove, paralyzing the **posterior forearm extensors** (*wrist drop*).
2. Crucially, the muscular branches to the **triceps brachii** arise **proximal** to the spiral groove in the axilla — so **elbow extension is usually preserved** in a midshaft fracture!

**Socratic Question for You:**
A 26-year-old student presents with wrist drop after a midshaft humeral fracture. Which exact cutaneous zone on the hand should you test to confirm superficial radial nerve involvement?
A) Palmar tip of the index finger
B) Dorsal surface of the first interosseous web space
C) Hypothenar eminence
D) Lateral shoulder ("regimental badge" skin)`;
  }

  // 3. Clavicle fracture / Subclavius / SCM
  if (lower.includes('clavicle') || lower.includes('subclavius') || lower.includes('pectoral girdle') || lower.includes('collar bone')) {
    return `### Clinical Anchor: Clavicle Osteology & Trauma
Over **80% of clavicle fractures** occur at the junction of the **medial two-thirds and lateral one-third** where the S-shaped bone transitions curvature.

**Leading Deductive Clue:**
- **Medial fragment:** Pulled **superiorly** by the **Sternocleidomastoid (SCM)**.
- **Lateral fragment:** Pulled **inferomedially** by upper-limb weight + **Pectoralis Major**.
- Beneath the clavicle sit the **Subclavian artery/vein and Brachial Plexus**, cushioned by the **Subclavius** muscle.

**Socratic Question for You:**
Why is a *posterior* sternoclavicular (SC) joint dislocation treated as an acute surgical emergency?
A) High risk of radial nerve laceration
B) Impingement on the superior mediastinal great vessels and trachea
C) Immediate rotator cuff avulsion
D) Loss of thumb opposition`;
  }

  // 4. Brachial plexus / Erb vs Klumpke
  if (lower.includes('brachial') || lower.includes('erb') || lower.includes('klumpke') || lower.includes('waiter') || lower.includes('claw hand')) {
    return `### Clinical Anchor: Brachial Plexus Localization (C5–T1)
The brachial plexus follows **Roots (5) -> Trunks (3) -> Divisions (6) -> Cords (3) -> Branches (5)** (*Randy Travis Drinks Cold Beer*).

**Leading Deductive Clue:**
- **Upper Trunk (C5–C6, Erb-Duchenne):** Traction widening head-to-shoulder angle -> paralyzes **deltoid, supraspinatus, infraspinatus, biceps, brachialis** -> arm hangs adducted, medially rotated, pronated (**"Waiter's Tip"**).
- **Lower Trunk (C8–T1, Klumpke):** Upward arm traction -> paralyzes intrinsic hand muscles (**Claw Hand**) and **T1 sympathetic chain** (**Horner syndrome**: ptosis, miosis, anhidrosis).

**Socratic Question for You:**
If a newborn after shoulder dystocia has a right arm adducted, internally rotated, and pronated with an absent right biceps reflex — yet intact grasp reflex — which specific roots and trunk were injured?`;
  }

  // 5. Muscular / Skeletal / Nervous Atlas Anatomy queries
  if (
    combinedContext.includes('muscle') ||
    combinedContext.includes('biceps') ||
    combinedContext.includes('deltoid') ||
    combinedContext.includes('pectoralis') ||
    combinedContext.includes('gastrocnemius') ||
    combinedContext.includes('quadriceps') ||
    combinedContext.includes('femur') ||
    combinedContext.includes('humerus') ||
    combinedContext.includes('scapula') ||
    combinedContext.includes('sciatic') ||
    combinedContext.includes('median') ||
    combinedContext.includes('ulnar')
  ) {
    return `### Clinical Anatomy Anchor: ${contextTopic || 'Musculoskeletal & Neurovascular Correlation'}
Every muscle, bone, or peripheral nerve in your question fits a four-part **OINA / Clinical Localization** framework:
1. **Structural Origin & Course:** Where does the structure anchor or exit, and what fascial compartment does it occupy?
2. **Neurovascular Supply:** Which spinal roots, plexus cord, and arterial pedicle supply it?
3. **Biomechanics & Lesion Sign:** What motion disappears — and what classic posture or sensory deficit appears — if this structure fails?

**Leading Deductive Clue:**
Think about the **proximal attachment vs distal insertion** (for muscles), the **vulnerable groove/neck** (for bones), or the **compartment innervated** (for nerves).

**Socratic Question for You:**
Based on **${message}**, what single functional deficit (weakened movement or lost cutaneous sensation) would you test first at the patient's bedside to prove this structure is intact?`;
  }

  // 6. Renal / Countercurrent / Physiology
  if (lower.includes('renal') || lower.includes('nephron') || lower.includes('countercurrent') || lower.includes('henle') || lower.includes('aldosterone') || lower.includes('frank-starling')) {
    return `### Physiology Anchor: ${contextTopic || 'Renal & Cardiovascular Regulation'}
Let's trace the causal physiological chain rather than memorizing isolated numbers:
- In the **Loop of Henle**, the **thick ascending limb (TAL)** actively pumps **Na+/K+/2Cl- (NKCC2)** *without* water permeability, creating a hyperosmolar medullary interstitium (**up to 1200 mOsm/kg**).
- The **thin descending limb** is freely permeable to water but impermeable to solutes, allowing passive water equilibration with that gradient.

**Leading Deductive Clue:**
Notice why **loop diuretics (furosemide)** abolish urine concentration ability *and* why **vasa recta** slow blood flow is mandatory so the medullary osmotic gradient is not washed away!

**Socratic Question for You:**
If a patient is given **furosemide** (blocking NKCC2 in the TAL), what happens to **paracellular Ca2+ and Mg2+ reabsorption** in the lumen — and why does the lumen-positive electrical potential disappear?`;
  }

  // 7. Biochemistry (Glycolysis, PFK-1, G6PD, Urea Cycle)
  if (lower.includes('pfk') || lower.includes('glycoly') || lower.includes('g6pd') || lower.includes('urea') || lower.includes('biochem') || lower.includes('enzyme')) {
    return `### Biochemistry Anchor: ${contextTopic || 'Metabolic Pathway Regulation'}
Metabolic pathways hinge on **irreversible rate-limiting checkpoints** controlled by energy charge (**ATP/AMP ratio**) and hormonal state (**Insulin vs Glucagon**):
- **PFK-1** commits glucose to glycolysis (*Fructose-6-P -> Fructose-1,6-BP*): **Activated** by **Fructose-2,6-bisphosphate** & **AMP**; **Inhibited** by **ATP** & **Citrate**.
- **G6PD** generates **NADPH** in the HMP shunt to keep **glutathione reduced** and protect RBC membranes from oxidative stress (e.g., antimalarials, fava beans, infection).

**Leading Deductive Clue:**
In fasted or high-glucagon states, **cAMP-dependent PKA** phosphorylates PFK-2 into active FBPase-2, dropping **Fructose-2,6-BP** levels.

**Socratic Question for You:**
When **Fructose-2,6-bisphosphate** drops under glucagon stimulation, does the liver switch toward **glycolysis** or **gluconeogenesis** — and why does **citrate** accumulation in the cytosol reinforce that switch?`;
  }

  // 8. Cardiac hemodynamics / Murmurs / Chest pain / Malaria
  if (lower.includes('heart') || lower.includes('murmur') || lower.includes('lad') || lower.includes('rca') || lower.includes('infarct') || lower.includes('stemi') || lower.includes('chest pain') || lower.includes('malaria')) {
    return `### Clinical Anchor: Acute Cardiopulmonary & Tropical Medicine Vignette
Let's run this like an **Attending Ward Round** (USMLE + MDCN MBBS standard):
- **Cardiovascular Localization:** **LAD** occlusion -> Anterior STEMI (**V1–V4**); **RCA** occlusion -> Inferior STEMI (**II, III, aVF** + SA/AV node bradycardia); **LCx** -> Lateral (**I, aVL, V5–V6**).
- **Severe Falciparum Malaria (MDCN priority):** Look for altered consciousness (cerebral malaria), severe anemia, hypoglycemia, metabolic acidosis, and >2% parasitemia treated urgently with **IV Artesunate**.

**Leading Deductive Clue:**
A 58-year-old man arrives with crushing substernal chest pain, diaphoresis, BP 88/56 mmHg, HR 46 bpm, clear lungs, and **ST elevation in leads II, III, and aVF**.

**Socratic Question for You:**
Which coronary artery is most likely occluded, and why could giving **sublingual nitroglycerin** cause sudden hemodynamic collapse before checking right-sided lead **V4R**?`;
  }

  // 9. Mode-aware Socratic / Clinical / Textbook Default
  if (activeModeText(mode) === 'textbook') {
    return `### Textbook Monograph: ${contextTopic || 'Preclinical & Clinical Medicine'}
**Query:** *"${message}"*

1. **Core Structural & Mechanistic Consensus:**
   - Every clinical presentation traces back to **anatomical relations** (compartments, blood supply, nerve roots), **physiological regulation** (feedback loops, pressure/flow gradients), or **biochemical flux** (rate-limiting enzymes, cofactors).
   - Map your topic systematically: **Normal Architecture -> Primary Perturbation -> Downstream Sign -> Diagnostic Confirmation -> Targeted Intervention.**
2. **Board & Ward Pearls (USMLE + MDCN MBBS):**
   - Examiners test the **distinguishing physical sign** or **earliest biochemical abnormality** that separates lookalike conditions.
   - Always verify high-stakes clinical management and dosing against standard peer-reviewed texts (*Netter, Guyton & Hall, Robbins, Lippincott, MDCN guidelines*).

*Ask a focused follow-up or switch to **Socratic Professor** mode to test your reasoning step-by-step!*`;
  }

  return `### Socratic Medical Professor${contextTopic ? ` · ${contextTopic}` : ''}
**Clinical Anchor:**
Let's unpack **"${message}"** through first-principles reasoning rather than rote memorization:
- Start by anchoring the **primary organ system, anatomical compartment, or rate-limiting step** involved.

**Leading Deductive Clue:**
Think about what happens *immediately downstream* if this structure, receptor, or pathway fails — which specific **motor, sensory, hemodynamic, or metabolic finding** would appear first on exam?

**Socratic Question for You:**
Before we look up the textbook answer, what is your initial hypothesis for the **root anatomical or mechanistic cause** here — or would you like me to give you a **4-option board vignette** on this exact concept?`;
}

function activeModeText(mode?: string): string {
  return mode === 'textbook' ? 'textbook' : mode === 'clinical_drill' ? 'clinical_drill' : 'socratic_tutor';
}

// Live Rooms & LiveKit Readiness / Token Routes
app.get('/api/live-rooms', (_req: Request, res: Response) => {
  const allRooms = Array.from(db.liveRooms.values()).map(room => ({
    id: room.id,
    code: room.code,
    title: room.title,
    subjectId: room.subjectId,
    topicId: room.topicId,
    difficulty: room.difficulty,
    hostId: room.hostId,
    hostName: room.hostName,
    status: room.status,
    participantCount: room.participants?.length || 0,
    questionCount: room.questions?.length || 0,
    timePerQuestion: room.timePerQuestion,
    startedAt: room.startedAt || null
  }));
  const activeRooms = allRooms.filter(r => r.status === 'waiting' || r.status === 'in_progress');
  const historyRooms = allRooms.filter(r => r.status === 'completed').slice(-10).reverse();
  res.json({ activeRooms, historyRooms });
});

app.get('/api/livekit/status', (_req: Request, res: Response) => {
  const missingVars: string[] = [];
  if (!process.env.LIVEKIT_URL) missingVars.push('LIVEKIT_URL');
  if (!process.env.LIVEKIT_API_KEY) missingVars.push('LIVEKIT_API_KEY');
  if (!process.env.LIVEKIT_API_SECRET) missingVars.push('LIVEKIT_API_SECRET');
  res.json({
    configured: missingVars.length === 0,
    missingVars,
    recordingPolicy: 'Disabled by default; explicit participant consent required.'
  });
});

app.post('/api/livekit/token', (req: Request, res: Response) => {
  const { userId, roomCode } = req.body || {};
  if (!userId || !db.users.has(String(userId))) {
    return res.status(401).json({ error: 'Verified student identity is required to request a room media token.' });
  }
  const normalizedCode = String(roomCode || '').trim().toUpperCase();
  if (!normalizedCode || !db.liveRooms.has(normalizedCode)) {
    return res.status(404).json({ error: 'Live study room was not found.' });
  }
  const missingVars: string[] = [];
  if (!process.env.LIVEKIT_URL) missingVars.push('LIVEKIT_URL');
  if (!process.env.LIVEKIT_API_KEY) missingVars.push('LIVEKIT_API_KEY');
  if (!process.env.LIVEKIT_API_SECRET) missingVars.push('LIVEKIT_API_SECRET');

  if (missingVars.length > 0) {
    return res.status(503).json({
      error: `LiveKit audio/video is not configured yet. Add ${missingVars.join(', ')} in Settings > Secrets to enable live voice & video.`,
      missingVars
    });
  }

  // Server-side LiveKit token issuance requires livekit-server-sdk once credentials are added
  return res.status(501).json({
    error: 'LiveKit credentials detected; install livekit-server-sdk on the backend to sign room AccessTokens.'
  });
});

// Live Quiz Room: Host & Join
app.post('/api/quiz-room/create', (req: Request, res: Response) => {
  const { hostId, hostName, title, subjectId, topicId, difficulty, timePerQuestion, questionsCount, questionType } = req.body;

  // Generate unique 7-character code: e.g. MS48291
  let code = `MS${Math.floor(10000 + Math.random() * 90000)}`;
  for (let tries = 0; tries < 20 && db.liveRooms.has(code); tries++) {
    code = `MS${Math.floor(10000 + Math.random() * 90000)}`;
  }

  // Pick questions with strict topic/subject and questionType metadata filtering
  let pool = topicId && topicId !== 'all'
    ? db.questions.filter(q => q.topicId === topicId && (!subjectId || subjectId === 'all' || q.subjectId === subjectId))
    : (subjectId && subjectId !== 'all' ? db.questions.filter(q => q.subjectId === subjectId) : [...db.questions]);

  if (pool.length === 0) pool = [...db.questions];

  // Helper to detect clinical vignette questions
  const isClinical = (q: Question) => {
    const text = ((q.question || '') + ' ' + (q.explanation || '') + ' ' + (q.title || '')).toLowerCase();
    return text.includes('year-old') || text.includes('patient') || text.includes('presents') || text.includes('history of') || text.includes('vitals') || text.includes('examination reveals') || (q.type as string) === 'clinical' || q.type === 'clinical_vignette';
  };

  // Division-based pool filtering
  if (questionType === 'clinical') {
    const clinicalPool = pool.filter(q => q.division === 'clinical' || isClinical(q));
    if (clinicalPool.length >= 2) pool = clinicalPool;
  } else if (questionType === 'basic') {
    const basicPool = pool.filter(q => q.division === 'basic' || (!isClinical(q) && (q.type === 'mcq' || (q.type as string) === 'obj')));
    if (basicPool.length >= 2) pool = basicPool;
  } else if (questionType === 'obj') {
    const objPool = pool.filter(q => q.division === 'obj' || (q.options && q.options.length > 0));
    if (objPool.length >= 2) pool = objPool;
  } else if (questionType === 'theory' || questionType === 'short_answer') {
    const theoryPool = pool.filter(q => q.division === 'theory' || q.division === 'short_answer' || q.type === 'short_answer' || q.type === 'essay' || !q.options || (q as any).modelAnswer);
    if (theoryPool.length >= 2) pool = theoryPool;
  } else if (questionType === 'identify_object' || questionType === 'image') {
    const spotterPool = pool.filter(q => q.division === 'identify_object' || (q.type as string) === 'spotter' || (q as any).identifyTarget || (q as any).imageUrl || (q as any).diagramId || (q.question && q.question.toLowerCase().includes('identify')));
    if (spotterPool.length >= 2) pool = spotterPool;
  }

  // User requested count (support up to 100 questions for marathon rounds)
  const count = Math.min(Math.max(Number(questionsCount) || 20, 5), 100);

  // If filtered pool is smaller than requested count, supplement from general question bank
  if (pool.length < count) {
    const needed = count - pool.length;
    let supplements: Question[] = [];
    if (questionType === 'clinical') {
      supplements = db.questions.filter(q => isClinical(q) && !pool.some(p => p.id === q.id));
    } else if (questionType === 'basic') {
      supplements = db.questions.filter(q => !isClinical(q) && !pool.some(p => p.id === q.id));
    } else if (questionType === 'obj') {
      supplements = db.questions.filter(q => q.options && q.options.length > 0 && !pool.some(p => p.id === q.id));
    } else if (questionType === 'theory') {
      supplements = db.questions.filter(q => (!q.options || q.type === 'short_answer') && !pool.some(p => p.id === q.id));
    }
    if (supplements.length < needed) {
      supplements = db.questions.filter(q => !pool.some(p => p.id === q.id));
    }
    pool = [...pool, ...supplements.sort(() => 0.5 - Math.random()).slice(0, needed)];
  }

  // Shuffle and slice to exact count
  let rawSelected = pool.sort(() => 0.5 - Math.random()).slice(0, count);

  // In rare case that total bank has fewer than count, duplicate with unique keys
  if (rawSelected.length < count && db.questions.length > 0) {
    while (rawSelected.length < count) {
      const extra = db.questions[Math.floor(Math.random() * db.questions.length)];
      rawSelected.push({
        ...extra,
        id: `${extra.id}-bonus-${rawSelected.length}`
      });
    }
  }

  // Guarantee explicit division tag on all selected questions for live room display
  const selectedQuestions = rawSelected.map((q, idx) => {
    let div = q.division;
    if (!div) {
      if (isClinical(q)) div = 'clinical';
      else if (!q.options || q.type === 'short_answer' || q.type === 'essay') div = 'theory';
      else if ((q as any).identifyTarget || (q.question && q.question.toLowerCase().includes('identify'))) div = 'identify_object';
      else if (q.options && q.options.length > 0) div = 'obj';
      else div = 'basic';
    }
    return { ...q, division: div };
  });

  const hostUser = (hostId && db.users.get(hostId)) || {
    id: hostId || 'host',
    name: hostName || 'Medical Quiz Host',
    avatar: createInitialsAvatarUri(hostName || 'Medical Quiz Host'),
    university: 'Medical College'
  };

  const room: LiveQuizRoom = {
    id: `room-${Date.now().toString(36)}`,
    code,
    title: title || 'MedicStrong Live Challenge',
    subjectId: subjectId || 'subj-anatomy',
    topicId: topicId || 'topic-brachial-plexus',
    difficulty: difficulty || 'hard',
    hostId: hostUser.id,
    hostName: hostUser.name,
    timePerQuestion: timePerQuestion || 20,
    questions: selectedQuestions,
    participants: [
      {
        id: hostUser.id,
        name: hostUser.name,
        avatar: hostUser.avatar,
        university: hostUser.university,
        score: 0,
        accuracy: 0,
        answersCount: 0,
        isHost: true,
        ready: true
      }
    ],
    status: 'waiting',
    currentQuestionIndex: 0
  };

  db.liveRooms.set(code, room);
  saveLiveRooms();
  console.log(`[LiveQuizRoom] Created room code: ${code} by host ${hostUser.name} (${hostUser.id}) with ${selectedQuestions.length} questions (type: ${questionType || 'mixed'}).`);
  res.json({ room, code, success: true });
});

// Get Room State
app.get('/api/quiz-room/:code', (req: Request, res: Response) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const room = db.liveRooms.get(code);
  if (!room) {
    return res.status(404).json({ error: 'Room not found. Check the 7-character quiz code.' });
  }
  res.json({ room });
});

// Join Room
app.post('/api/quiz-room/:code/join', (req: Request, res: Response) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const room = db.liveRooms.get(code);
  if (!room) return res.status(404).json({ error: `Room "${code}" was not found. Double-check the code or host a new room.` });

  const { userId, name, avatar, university } = req.body || {};
  const user = userId ? db.users.get(userId) : null;

  const effectiveId = userId || user?.id || (name ? `guest-${encodeURIComponent(name).toLowerCase()}` : `guest-${Date.now()}`);

  // Check if already in room
  let participant = room.participants.find(p => p.id === effectiveId);
  if (!participant) {
    participant = {
      id: effectiveId,
      name: name || user?.name || 'Guest Medical Student',
      avatar: avatar || user?.avatar || createInitialsAvatarUri(name || user?.name || 'Guest Medical Student'),
      university: university || user?.university || 'Medical College',
      score: 0,
      accuracy: 0,
      answersCount: 0,
      isHost: room.hostId === effectiveId,
      ready: true
    };
    room.participants.push(participant);
    saveLiveRooms();
    console.log(`[LiveQuizRoom] Participant joined room ${code}: ${participant.name} (${participant.id}). Total participants: ${room.participants.length}`);
  }

  res.json({ room, participant, success: true });
});

// Start Quiz Room
app.post('/api/quiz-room/:code/start', (req: Request, res: Response) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const room = db.liveRooms.get(code);
  if (!room) return res.status(404).json({ error: 'Quiz room not found' });

  room.status = 'in_progress';
  room.currentQuestionIndex = 0;
  room.startedAt = Date.now();
  room.questionStartTime = Date.now();
  saveLiveRooms();

  console.log(`[LiveQuizRoom] Room ${code} started by host. Total participants: ${room.participants.length}. Total questions: ${room.questions.length}`);
  res.json({ room, success: true });
});

// Submit answer in Live Room
app.post('/api/quiz-room/:code/answer', (req: Request, res: Response) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const room = db.liveRooms.get(code);
  if (!room) return res.status(404).json({ error: 'Quiz room not found' });

  const { userId, questionIndex, selectedOption, selectedIndex, isCorrect: directIsCorrect, points, timeRemaining } = req.body || {};
  const chosenOption = selectedOption !== undefined ? selectedOption : selectedIndex;
  const qIdx = questionIndex !== undefined ? Number(questionIndex) : room.currentQuestionIndex;
  const currentQ = room.questions?.[qIdx];
  if (!currentQ && (!room.questions || room.questions.length === 0)) {
    return res.status(400).json({ error: 'No questions in room' });
  }

  const isCorrect =
    directIsCorrect !== undefined
      ? Boolean(directIsCorrect)
      : currentQ && currentQ.correctAnswerIndex !== undefined
      ? Number(chosenOption) === Number(currentQ.correctAnswerIndex)
      : false;

  const participant = room.participants.find(p => p.id === userId) || (room.participants.length === 1 ? room.participants[0] : undefined);

  if (participant) {
    const prevAnswers = participant.answersCount || 0;
    const prevCorrect = Math.round(((participant.accuracy || 0) / 100) * prevAnswers);
    participant.answersCount = prevAnswers + 1;
    const nextCorrect = prevCorrect + (isCorrect ? 1 : 0);

    if (points !== undefined) {
      participant.score += Number(points) || 10;
    } else if (isCorrect) {
      const speedBonus =
        timeRemaining && room.timePerQuestion
          ? Math.round((Math.max(0, Math.min(Number(timeRemaining), room.timePerQuestion)) / room.timePerQuestion) * 500)
          : 250;
      participant.score += 500 + speedBonus;
    }
    participant.accuracy = Math.min(100, Math.round((nextCorrect / participant.answersCount) * 100));
    console.log(`[LiveQuizRoom] Answer submitted in room ${code} by ${participant.name}: Q${qIdx + 1}, Correct: ${isCorrect}, New Score: ${participant.score}`);
  }

  // Sort participants by score descending
  room.participants.sort((a, b) => b.score - a.score);
  saveLiveRooms();

  res.json({
    room,
    isCorrect,
    correctIndex: currentQ?.correctAnswerIndex,
    explanation: currentQ?.explanation || 'High yield medical mechanism review.'
  });
});

// Next question or complete room
app.post('/api/quiz-room/:code/next', (req: Request, res: Response) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const room = db.liveRooms.get(code);
  if (!room) return res.status(404).json({ error: 'Quiz room not found' });

  if (room.currentQuestionIndex < room.questions.length - 1) {
    room.currentQuestionIndex += 1;
    room.questionStartTime = Date.now();
    console.log(`[LiveQuizRoom] Room ${code} advanced to question index ${room.currentQuestionIndex + 1}/${room.questions.length}`);
  } else {
    room.status = 'completed';
    console.log(`[LiveQuizRoom] Room ${code} completed. Final leaderboard sorted.`);
  }
  saveLiveRooms();

  res.json({ room, success: true });
});

// Friend Challenges
app.get('/api/challenges', (req: Request, res: Response) => {
  const userId = req.query.userId as string;
  if (!userId) return res.json({ challenges: [] });
  const list = db.challenges.filter(c => c.receiverId === userId || c.senderId === userId);
  res.json({ challenges: list });
});

app.post('/api/challenges/create', (req: Request, res: Response) => {
  const { senderId, receiverId, subjectId, topicId, difficulty, questionCount } = req.body;
  const sender = (senderId && db.users.get(senderId)) || null;
  if (!sender) return res.status(401).json({ error: 'Please sign in to send a challenge' });

  const count = questionCount || 5;
  let pool = topicId && topicId !== 'all'
    ? db.questions.filter(q => q.topicId === topicId && (!subjectId || subjectId === 'all' || q.subjectId === subjectId))
    : (subjectId && subjectId !== 'all' ? db.questions.filter(q => q.subjectId === subjectId) : [...db.questions]);
  if (pool.length === 0) pool = [...db.questions];
  const questions = pool.sort(() => 0.5 - Math.random()).slice(0, count);

  const subject = db.subjects.find(s => s.id === subjectId) || db.subjects[0];
  const topic = subject.topics.find(t => t.id === topicId) || subject.topics[0];

  const receiver = (receiverId && db.users.get(receiverId)) || {
    id: receiverId || 'peer',
    name: 'Peer Medical Student',
    avatar: createInitialsAvatarUri('Peer Medical Student')
  };

  const challenge: FriendChallenge = {
    id: `chal-${Date.now().toString(36)}`,
    senderId: sender.id,
    senderName: sender.name,
    senderAvatar: sender.avatar,
    senderUniversity: sender.university,
    receiverId: receiver.id,
    receiverName: receiver.name,
    receiverAvatar: receiver.avatar,
    subjectId: subject.id,
    subjectName: subject.name,
    topicId: topic.id,
    topicTitle: topic.title,
    difficulty: difficulty || 'hard',
    questionCount: questions.length,
    questions,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  db.challenges.unshift(challenge);

  // Send notification to receiver
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: receiver.id,
    title: 'New Quiz Challenge!',
    message: `${sender.name} challenged you on ${subject.name}: ${topic.title} (${difficulty || 'Hard'}).`,
    type: 'challenge',
    read: false,
    timestamp: 'Just now',
    actionUrl: '/quiz?tab=challenges'
  });

  res.json({ challenge, success: true });
});

// Notifications
app.get('/api/notifications', (req: Request, res: Response) => {
  const userId = req.query.userId as string;
  if (!userId) return res.json({ notifications: [] });
  const notifs = db.notifications.filter(n => n.userId === userId);
  res.json({ notifications: notifs });
});

// Admin stats & management
app.get('/api/admin/stats', (_req: Request, res: Response) => {
  res.json({
    totalUsers: db.users.size,
    totalQuestions: db.questions.length,
    totalQuizzesTaken: db.quizAttempts.length,
    activeLiveRooms: Array.from(db.liveRooms.values()).filter(r => r.status === 'in_progress').length,
    officialQuestions: db.questions.filter(q => q.isOfficial).length,
    userContributedQuestions: db.questions.filter(q => !q.isOfficial).length
  });
});

app.post('/api/admin/questions/create', (req: Request, res: Response) => {
  const {
    title,
    subjectId,
    topicId,
    topicTitle,
    type,
    question,
    clinicalVignette,
    options,
    correctAnswerIndex,
    shortAnswerKeywords,
    modelAnswer,
    essayRubric,
    imageUrl,
    imageCaption,
    explanation,
    clinicalPearl,
    difficulty,
    isOfficial,
    creatorName
  } = req.body;

  if (!question || !question.trim()) {
    return res.status(400).json({ error: 'Question prompt is required' });
  }

  const qType = type || (options && options.length > 0 ? 'mcq' : 'short_answer');

  const newQ: Question = {
    id: `q-custom-${Date.now().toString(36)}`,
    subjectId: subjectId || 'subj-anatomy',
    topicId: topicId || 'topic-brachial-plexus',
    topicTitle: topicTitle || 'General Preclinical Review',
    title: title || 'Medical Board Item',
    type: qType,
    question: question.trim(),
    clinicalVignette: clinicalVignette ? clinicalVignette.trim() : undefined,
    options: options && Array.isArray(options) && options.length > 0 ? options.filter(Boolean) : undefined,
    correctAnswerIndex: correctAnswerIndex !== undefined ? parseInt(correctAnswerIndex, 10) : 0,
    shortAnswerKeywords: shortAnswerKeywords || undefined,
    modelAnswer: modelAnswer || undefined,
    essayRubric: essayRubric || undefined,
    imageUrl: imageUrl ? imageUrl.trim() : undefined,
    imageCaption: imageCaption ? imageCaption.trim() : undefined,
    explanation: explanation || 'Refer to anatomical and physiological principles.',
    clinicalPearl: clinicalPearl || 'Preclinical board pearl.',
    difficulty: difficulty || 'hard',
    isOfficial: isOfficial !== undefined ? isOfficial : true,
    creatorName: creatorName || 'MedicStrong Faculty'
  };

  db.questions.push(newQ);
  res.json({ question: newQ, success: true });
});

// Student & User Contributed Questions with optional medical imaging
app.post('/api/questions/create', (req: Request, res: Response) => {
  const {
    userId,
    title,
    subjectId,
    topicId,
    topicTitle,
    type,
    question,
    clinicalVignette,
    options,
    correctAnswerIndex,
    shortAnswerKeywords,
    modelAnswer,
    essayRubric,
    imageUrl,
    imageCaption,
    explanation,
    clinicalPearl,
    difficulty
  } = req.body;

  if (!question || !question.trim()) {
    return res.status(400).json({ error: 'Question prompt is required' });
  }

  const user = userId ? db.users.get(userId) : null;
  const qType = type || (options && options.length > 0 ? 'mcq' : 'short_answer');

  const newQ: Question = {
    id: `q-user-${Date.now().toString(36)}`,
    subjectId: subjectId || 'subj-anatomy',
    topicId: topicId || 'topic-brachial-plexus',
    topicTitle: topicTitle || 'Preclinical Review',
    title: title || 'Student Clinical Item',
    type: qType,
    question: question.trim(),
    clinicalVignette: clinicalVignette ? clinicalVignette.trim() : undefined,
    options: options && Array.isArray(options) && options.length > 0 ? options.filter(Boolean) : undefined,
    correctAnswerIndex: correctAnswerIndex !== undefined ? parseInt(correctAnswerIndex, 10) : 0,
    shortAnswerKeywords: shortAnswerKeywords || undefined,
    modelAnswer: modelAnswer || undefined,
    essayRubric: essayRubric || undefined,
    imageUrl: imageUrl ? imageUrl.trim() : undefined,
    imageCaption: imageCaption ? imageCaption.trim() : undefined,
    explanation: explanation || 'High-yield preclinical explanation.',
    clinicalPearl: clinicalPearl || 'Clinical pearl.',
    difficulty: difficulty || 'hard',
    isOfficial: false,
    creatorName: user?.name || 'Medical Scholar'
  };

  db.questions.push(newQ);

  // Award contributing student 35 XP
  if (user) {
    user.xp += 35;
    const levelInfo = calculateLevel(user.xp);
    user.level = levelInfo.level;
    user.levelTitle = levelInfo.title;
  }

  res.json({ question: newQ, success: true, xpAwarded: 35 });
});

// Global Search
app.get('/api/search', (req: Request, res: Response) => {
  const q = ((req.query.q as string) || '').toLowerCase().trim();
  if (!q) {
    return res.json({ results: { subjects: [], topics: [], questions: [], diagrams: [], students: [] } });
  }

  const subjects = db.subjects.filter(
    s => (s.name || '').toLowerCase().includes(q) || (s.description || '').toLowerCase().includes(q)
  );
  const topics: any[] = [];
  for (const s of db.subjects) {
    for (const t of s.topics) {
      if ((t.title || '').toLowerCase().includes(q) || (t.summary || '').toLowerCase().includes(q)) {
        topics.push({ ...t, subjectName: s.name, subjectId: s.id });
      }
    }
  }

  const questions = db.questions
    .filter(
      qu =>
        (qu.question || '').toLowerCase().includes(q) ||
        (qu.title || '').toLowerCase().includes(q) ||
        (qu.explanation || '').toLowerCase().includes(q)
    )
    .slice(0, 8);
  const diagrams = MEDICAL_DIAGRAMS.filter(
    d => (d.title || '').toLowerCase().includes(q) || (d.description || '').toLowerCase().includes(q)
  );
  const students = Array.from(db.users.values())
    .filter(u => (u.name || '').toLowerCase().includes(q) || (u.university || '').toLowerCase().includes(q))
    .map(u => ({
      id: u.id,
      name: u.name,
      avatar: u.avatar,
      university: u.university,
      levelOfStudy: u.levelOfStudy,
      xp: u.xp
    }));

  res.json({
    results: {
      subjects,
      topics,
      questions,
      diagrams,
      students
    }
  });
});

app.use('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// -------------------------------------------------------------
// VITE MIDDLEWARE / STATIC ASSETS
// -------------------------------------------------------------
process.on('uncaughtException', (err) => {
  console.error('[Uncaught Exception]', err);
});
process.on('unhandledRejection', (reason) => {
  console.error('[Unhandled Rejection]', reason);
});

async function startServer() {
  const args = process.argv.slice(2);
  let cliPort: number | null = null;
  let cliHost: string | null = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--port' && args[i + 1]) {
      cliPort = Number(args[i + 1]);
    } else if (args[i].startsWith('--port=')) {
      cliPort = Number(args[i].split('=')[1]);
    } else if (args[i] === '--host' && args[i + 1]) {
      cliHost = args[i + 1];
    } else if (args[i].startsWith('--host=')) {
      cliHost = args[i].split('=')[1];
    }
  }

  const PORT = cliPort || Number(process.env.PORT) || 3000;
  const HOST = cliHost || '0.0.0.0';
  const isProduction = process.env.NODE_ENV === 'production';
  const rootDir = process.cwd();

  const httpServer = http.createServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer }
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api')) {
        return next();
      }
      try {
        const indexPath = path.resolve(rootDir, 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        const suppressor = `<script>
(function(){
  var _err = console.error;
  console.error = function(){
    var m = Array.prototype.slice.call(arguments).map(function(a){ return String(a && a.message || a || ''); }).join(' ');
    if (m.indexOf('WebSocket') !== -1 || m.indexOf('[vite]') !== -1) return;
    _err.apply(console, arguments);
  };
  window.addEventListener('error', function(e){
    var m = String(e && (e.message || (e.error && e.error.message) || e.error) || '');
    if (m.indexOf('WebSocket') !== -1 || m.indexOf('[vite]') !== -1){
      e.preventDefault();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      return true;
    }
  }, true);
  window.addEventListener('unhandledrejection', function(e){
    var r = String(e && (e.reason && e.reason.message || e.reason) || '');
    if (r.indexOf('WebSocket') !== -1 || r.indexOf('[vite]') !== -1){
      e.preventDefault();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      return true;
    }
  }, true);
})();
</script>`;
        template = template.replace('<head>', '<head>\n    ' + suppressor);
        res.status(200).set({
          'Content-Type': 'text/html',
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate'
        }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = path.resolve(rootDir, 'dist');
    const staticMiddleware = express.static(distPath, {
      setHeaders: (res, filePath) => {
        if (
          filePath.endsWith('index.html') ||
          filePath.endsWith('sw.js') ||
          filePath.endsWith('manifest.webmanifest') ||
          filePath.includes('registerSW')
        ) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (
          filePath.includes(`${path.sep}models${path.sep}`) ||
          filePath.includes(`${path.sep}draco${path.sep}`) ||
          filePath.includes(`${path.sep}atlas${path.sep}`)
        ) {
          res.setHeader('Cache-Control', 'public, max-age=86400');
        }
      }
    });
    app.use('/MedicStrong-2.0', staticMiddleware);
    app.use(staticMiddleware);
    app.get('*', (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, HOST, () => {
    console.log(`MEDICSTRONG Server running on http://${HOST}:${PORT}`);
    console.log(`  ➜  Local:   http://localhost:${PORT}/`);
    console.log(`  ➜  Network: http://${HOST}:${PORT}/`);
  });
}

startServer();
