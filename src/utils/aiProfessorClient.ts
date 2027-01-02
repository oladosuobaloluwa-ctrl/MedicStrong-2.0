import { apiUrl, isStaticOnlyHost } from './api.ts';

export type TutorDepartment = 'general' | 'anatomy' | 'physiology' | 'biochemistry';
export type TutorMode = 'socratic_tutor' | 'textbook' | 'clinical_drill';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  department: TutorDepartment;
  mode?: TutorMode;
  provider?: string;
  model?: string;
  isError?: boolean;
  failedPrompt?: string;
}

export interface AiBackendConnectionStatus {
  checked: boolean;
  connected: boolean;
  ready: boolean;
  providerLabel: string;
  errorMessage?: string;
}

export interface SubjectProfile {
  id: TutorDepartment;
  shortLabel: string;
  label: string;
  contextTopic: string;
  vocabularyHint: string;
  prompts: string[];
}

export const SUBJECT_PROFILES: SubjectProfile[] = [
  {
    id: 'general',
    shortLabel: 'General',
    label: 'General MBBS Professor',
    contextTopic: 'Integrated Preclinical & Clinical Medicine',
    vocabularyHint: 'Synthesizes anatomy, physiology, biochemistry, pathology, and pharmacology.',
    prompts: [
      'Walk me through acute chest pain localization and red flags',
      'Compare severe falciparum malaria management in MBBS exams vs ward practice',
      'Give me a progressive clinical scenario on acute kidney injury'
    ]
  },
  {
    id: 'anatomy',
    shortLabel: 'Anatomy',
    label: 'Anatomy Professor',
    contextTopic: 'Gross Anatomy, Osteology, Neuroanatomy & Embryology',
    vocabularyHint: 'Focuses on 3D relations, OINA muscle attachments, root values, and nerve lesions.',
    prompts: [
      'Guide me to deduce which nerve is damaged in foot drop',
      'Explain Erb-Duchenne vs Klumpke palsy from brachial plexus roots',
      'Compare radial nerve spiral groove injury vs radial neck injury'
    ]
  },
  {
    id: 'physiology',
    shortLabel: 'Physiology',
    label: 'Physiology Professor',
    contextTopic: 'Systems Physiology & Homeostatic Regulation',
    vocabularyHint: 'Emphasizes pressure gradients, Starling forces, receptors, and feedback loops.',
    prompts: [
      'Explain the loop of Henle countercurrent multiplier step by step',
      'How do Starling forces shift in nephrotic syndrome vs heart failure?',
      'Trace the oxygen-hemoglobin dissociation curve shifts in diabetic ketoacidosis'
    ]
  },
  {
    id: 'biochemistry',
    shortLabel: 'Medical Biochemistry',
    label: 'Medical Biochemistry Professor',
    contextTopic: 'Medical Biochemistry, Enzymology & Metabolism',
    vocabularyHint: 'Centers on rate-limiting enzymes, cofactors, ATP balance, and metabolic regulation.',
    prompts: [
      'Contrast rate-limiting enzymes of glycolysis vs gluconeogenesis',
      'Explain the biochemical basis of hemolysis in G6PD deficiency',
      'Summarize urea cycle enzyme defects and hyperammonemia mechanisms'
    ]
  }
];

export const TEACHING_MODE_INFO: Record<
  TutorMode,
  { label: string; shortDesc: string; summary: string }
> = {
  socratic_tutor: {
    label: 'Socratic',
    shortDesc: 'One guided question at a time',
    summary:
      'Guides you with one targeted question at a time, adapts to your answers, gives hints when you get stuck, and corrects misconceptions gently.'
  },
  textbook: {
    label: 'Textbook',
    shortDesc: 'Structured MBBS chapter notes',
    summary:
      'Delivers comprehensive MBBS-level explanations with clear headings, mechanisms or anatomical relations, comparison tables, and clinical pearls.'
  },
  clinical_drill: {
    label: 'Ward Drill',
    shortDesc: 'Progressive bedside scenarios',
    summary:
      'Presents realistic patient cases, tests your finding interpretation and reasoning, gives detailed feedback, and escalates clinical difficulty.'
  }
};

export function buildWelcomeMessage(
  department: TutorDepartment,
  mode: TutorMode,
  topic?: string
): AiChatMessage {
  const profile = SUBJECT_PROFILES.find(p => p.id === department) || SUBJECT_PROFILES[0];
  const modeMeta = TEACHING_MODE_INFO[mode];
  const topicNote = topic ? `\n\n**Active Study Topic:** ${topic}` : '';

  return {
    id: `welcome-${department}-${mode}`,
    role: 'assistant',
    department,
    mode,
    content: `Welcome, Doctor. I am your **MedicStrong ${profile.label}** running in **${modeMeta.label} Mode**.${topicNote}\n\n${modeMeta.summary}\n\nAsk any question or pick one of the starter prompts above to begin.`
  };
}

const SESSION_KEY = 'medicstrong_ai_professor_session_v2';

export interface StoredAiSession {
  department: TutorDepartment;
  mode: TutorMode;
  messages: AiChatMessage[];
}

export function loadAiSessionState(defaultDept: TutorDepartment = 'general'): StoredAiSession | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.messages) || parsed.messages.length === 0) return null;
    const department: TutorDepartment = ['general', 'anatomy', 'physiology', 'biochemistry'].includes(
      parsed.department
    )
      ? parsed.department
      : defaultDept;
    const mode: TutorMode = ['socratic_tutor', 'textbook', 'clinical_drill'].includes(parsed.mode)
      ? parsed.mode
      : 'socratic_tutor';
    return {
      department,
      mode,
      messages: parsed.messages.filter((m: any) => !m?.isError).slice(-40)
    };
  } catch {
    return null;
  }
}

export function saveAiSessionState(state: StoredAiSession): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        department: state.department,
        mode: state.mode,
        messages: state.messages.filter(m => !m.isError).slice(-40)
      })
    );
  } catch {
    // ignore storage quota errors
  }
}

export function clearAiSessionState(): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

function buildStaticHostHelpMessage(): string {
  return 'Live AI Professor cannot connect because this GitHub Pages site has no Node backend URL configured (`VITE_API_BASE_URL` is unset). Point `VITE_API_BASE_URL` in GitHub repository settings to your deployed Render or Vercel backend, then retry.';
}

export async function checkAiBackendConnection(): Promise<AiBackendConnectionStatus> {
  if (isStaticOnlyHost()) {
    return {
      checked: true,
      connected: false,
      ready: false,
      providerLabel: 'Backend Not Connected',
      errorMessage: buildStaticHostHelpMessage()
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(apiUrl('/api/socratic/status'), {
      method: 'GET',
      signal: controller.signal,
      cache: 'no-store'
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        checked: true,
        connected: false,
        ready: false,
        providerLabel: 'AI Backend Unavailable',
        errorMessage:
          'The AI endpoint returned HTML instead of JSON. Verify the MedicStrong backend server URL is active.'
      };
    }

    const data: any = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        checked: true,
        connected: false,
        ready: false,
        providerLabel: 'AI Backend Error',
        errorMessage: data?.error || `Backend status check returned HTTP ${res.status}.`
      };
    }

    const ready = Boolean(data?.ready ?? data?.geminiConfigured);
    const providerLabel = data?.geminiConfigured
      ? 'Gemini AI Connected'
      : Array.isArray(data?.fallbackProviders) && data.fallbackProviders.length > 0
      ? `Fallback AI Connected (${String(data.fallbackProviders[0]).toUpperCase()})`
      : 'AI Key Not Configured on Server';

    return {
      checked: true,
      connected: true,
      ready,
      providerLabel,
      errorMessage: ready
        ? undefined
        : 'Backend is reachable, but no AI provider key (GEMINI_API_KEY or fallback key) is configured on the server.'
    };
  } catch (err: any) {
    return {
      checked: true,
      connected: false,
      ready: false,
      providerLabel: 'AI Backend Offline',
      errorMessage:
        err?.name === 'AbortError'
          ? 'Timed out waiting for the AI backend server.'
          : err?.message || 'Unable to reach the MedicStrong AI backend.'
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function askSocraticProfessor(params: {
  message: string;
  department: TutorDepartment;
  mode: TutorMode;
  contextTopic?: string;
  history: AiChatMessage[];
}): Promise<{ reply: string; provider?: string; model?: string }> {
  if (isStaticOnlyHost()) {
    throw new Error(buildStaticHostHelpMessage());
  }

  const cleanHistory = params.history
    .filter(m => !m.isError && !String(m.id || '').startsWith('welcome-') && !String(m.id || '').startsWith('reset-'))
    .slice(-14)
    .map(m => ({
      role: m.role,
      content: m.content
    }));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 32000);

  try {
    const res = await fetch(apiUrl('/api/socratic'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        message: params.message,
        department: params.department,
        mode: params.mode,
        contextTopic: params.contextTopic || '',
        history: cleanHistory
      })
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (res.status === 404 || res.status === 405) {
        throw new Error(
          'The `/api/socratic` AI endpoint was not found on this host. Connect this frontend to a live MedicStrong Node/Vercel/Render backend and retry.'
        );
      }
      throw new Error(`Unexpected non-JSON response (${res.status}) from the AI backend.`);
    }

    const data: any = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || `AI Professor request failed with status ${res.status}.`);
    }

    const reply = String(data?.reply || '').trim();
    if (!reply) {
      throw new Error('The AI backend returned an empty response. Please tap Retry.');
    }

    return {
      reply,
      provider: data?.provider,
      model: data?.model
    };
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error('The AI Professor took too long to respond. Please tap Retry.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
