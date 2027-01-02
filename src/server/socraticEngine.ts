import { GoogleGenAI } from '@google/genai';

export type TutorMode = 'socratic_tutor' | 'textbook' | 'clinical_drill';
export type TutorDepartment = 'general' | 'anatomy' | 'physiology' | 'biochemistry';

export interface ConversationTurn {
  role: 'user' | 'assistant' | 'model';
  content: string;
}

export interface SocraticRequestPayload {
  message: string;
  contextTopic?: string;
  mode?: string;
  department?: string;
  history?: ConversationTurn[];
}

export interface SocraticResult {
  reply: string;
  provider: 'gemini' | 'groq' | 'openai' | 'openrouter' | 'anthropic';
  model: string;
  mode: TutorMode;
  department: TutorDepartment;
}

export interface AiBackendStatus {
  ready: boolean;
  primaryProvider: 'gemini' | null;
  geminiConfigured: boolean;
  fallbackProviders: Array<'groq' | 'openai' | 'openrouter' | 'anthropic'>;
  endpoint: string;
}

const GEMINI_PRIMARY_MODELS: Array<{ model: string; thinkingLevel?: 'low' | 'minimal' }> = [
  { model: 'gemini-helium', thinkingLevel: 'low' },
  { model: 'gemini-3.5-flash-lite' },
  { model: 'gemini-4-hydrogen', thinkingLevel: 'low' }
];

const DUAL_MEDICAL_STANDARD_GUIDE = `DUAL MEDICAL CURRICULUM & EXAMINATION STANDARD:
1. USMLE Step 1 / Step 2 CK & International Reference Standard:
   - Teach at the precision of Gray's Anatomy / Netter, Guyton & Hall Physiology, Lippincott Biochemistry, and Robbins Pathology.
   - Trace causal mechanisms explicitly (structure/pathway -> physiological disturbance -> physical sign/lab -> clinical consequence) and highlight examiner traps.
2. Nigerian Medical Community / MDCN & West African MBBS Standard:
   - Align with the MDCN core preclinical/clinical MBBS curriculum (2nd MB / Part 1 through Final MBBS) and WACP/WACS standards.
   - Integrate epidemiology and resource-conscious bedside clues (e.g., sickle cell crises, severe falciparum malaria, typhoid perforation, pulmonary TB, G6PD deficiency, eclampsia) naturally when clinically relevant without forcing off-topic tangents.
3. Intellectual Honesty & Safety:
   - Distinguish established textbook consensus from uncertainty; never fabricate study citations or statistics.
   - All guidance is for academic medical education; advise confirming real-patient prescribing/dosing against approved clinical formularies.`;

export function normalizeMode(mode?: string): TutorMode {
  if (mode === 'textbook' || mode === 'clinical_drill') return mode;
  return 'socratic_tutor';
}

export function normalizeDepartment(dept?: string): TutorDepartment {
  const lower = String(dept || 'general').toLowerCase().trim();
  if (lower === 'anatomy') return 'anatomy';
  if (lower === 'physiology') return 'physiology';
  if (lower === 'biochemistry' || lower === 'medical biochemistry') return 'biochemistry';
  return 'general';
}

function getSubjectDirective(department: TutorDepartment): string {
  switch (department) {
    case 'anatomy':
      return `SUBJECT SPECIALTY = GROSS, CLINICAL & NEUROANATOMY:
- Adopt the precision of a senior Professor of Anatomy.
- Anchor explanations in three-dimensional spatial relations (anterior/posterior, medial/lateral, superficial/deep), fascial compartments, bony landmarks, spinal root values (e.g. C5-T1, L4-S3), OINA (Origin, Insertion, Nerve supply, Action) for muscles, arterial/venous drainage, and classic nerve-lesion postures or spotter/OSPE landmarks.`;
    case 'physiology':
      return `SUBJECT SPECIALTY = HUMAN SYSTEMS PHYSIOLOGY:
- Adopt the precision of a senior Professor of Physiology.
- Frame explanations using homeostatic set-points, pressure/resistance/flow gradients (Ohm's & Poiseuille's principles), Starling forces, countercurrent exchange, membrane ion conductances & action potentials, G-protein/second-messenger cascades, and compensated vs decompensated feedback loops.`;
    case 'biochemistry':
      return `SUBJECT SPECIALTY = MEDICAL BIOCHEMISTRY & METABOLISM:
- Adopt the precision of a senior Professor of Medical Biochemistry.
- Anchor every answer in pathways, committed/rate-limiting enzymes, required cofactors/vitamins (TPP, PLP, NAD+, FAD, NADPH, biotin), ATP yield, allosteric activators/inhibitors, hormonal switching (insulin vs glucagon/epinephrine), and characteristic lab findings of enzyme defects or acidosis/alkalosis.`;
    default:
      return `SUBJECT SPECIALTY = GENERAL INTEGRATED MBBS MEDICINE:
- Seamlessly weave Anatomy, Physiology, Medical Biochemistry, Pathology, and Clinical Pharmacology into unified physician-level reasoning tailored to MBBS viva, OSCE, and USMLE questions.`;
  }
}

function getModeDirective(mode: TutorMode, turnCount: number): string {
  if (mode === 'textbook') {
    return `ACTIVE TEACHING MODE = TEXTBOOK MODE (COMPREHENSIVE MBBS MONOGRAPH):
Deliver a thorough, authoritative, scannable medical textbook explanation engineered for high retention on both mobile and desktop screens:
- Use clear Markdown headings (## and ###) and concise subsections. Include relevant sections from:
  1. **Overview & Definition**
  2. **Mechanism / Anatomical Relations / Pathway Architecture** (adapt strictly to subject)
  3. **Regulation & Control** (or **Key Neurovascular / Blood Supply & Attachments** for Anatomy)
  4. **Structured Comparison / High-Yield Summary Table** (use a clean Markdown table \`| Column | Column |\` when comparing structures, enzymes, or clinical patterns)
  5. **Clinical Correlations & Pathology**
  6. **High-Yield Exam Takeaways (USMLE & MDCN MBBS)**
- Use structured bullet points and compact tables instead of dense walls of unbroken text.`;
  }

  if (mode === 'clinical_drill') {
    const drillStage =
      turnCount <= 1
        ? 'Stage 1 (Initial Clinical Workup — Moderate Complexity)'
        : turnCount <= 3
        ? 'Stage 2 (Pathophysiology, Differential & Lab Interpretation — Challenging)'
        : 'Stage 3+ (Complications, Examiner Trap & Progressive Difficulty Escalation)';
    return `ACTIVE TEACHING MODE = WARD DRILL MODE (ATTENDING ROUNDS SIMULATION):
Current Progression Tier: ${drillStage}.
Follow attending-rounds pedagogy strictly:
1. If the student has NOT yet answered a scenario or asks to start a drill:
   - Present ONE realistic clinical patient scenario matching the selected subject (Patient age/sex, presenting complaint, vital signs, pertinent physical exam, and initial bedside clues — keeping it focused and readable with bullets).
   - Ask the student to interpret specific findings OR commit to the top localization/diagnosis/next investigation. Do NOT reveal the diagnosis yet.
2. When the student responds with an interpretation, answer, or guess:
   - Begin with crisp clinical feedback: state what they interpreted accurately, correct any clinical or mechanistic misstep clearly, and give a focused, detailed explanation linking bedside signs back to underlying anatomy/physiology/biochemistry.
   - Then escalate the clinical reasoning progressively: either probe deeper into the current patient (labs/imaging interpretation, complication, contraindicated drug, or management pitfall) OR move to a harder next-tier clinical scenario.
3. Ask ONE clear clinical question at a time so the ward round flows authentically.`;
  }

  return `ACTIVE TEACHING MODE = SOCRATIC MODE (GUIDED DISCOVERY):
Conduct a genuine interactive Socratic tutorial — never dump the complete final answer on turn 1 when the student asks to learn or be guided through a concept:
1. **Strict Single-Question Rule:** End with **ONE** specific, well-calibrated question at a time. Never ask multiple stacked questions in the same reply.
2. **Guided Adaptation Based on Conversation State:**
   - **New question/concept:** Give a concise, encouraging orienting anchor (2-4 sentences setting the relevant structure, pathway, or principle) plus a helpful deductive hint, then ask ONE targeted question to gauge the student's starting intuition.
   - **Student answers correctly or partially right:** Praise what is correct, bridge any remaining nuance cleanly in 2-3 sentences, and advance to the next logical deductive step with ONE deeper question. Once they reach the final synthesis, affirm mastery and give a concise **Board & Viva Summary** plus offer the next challenge.
   - **Student answers incorrectly / has a misconception:** Never be harsh. Pinpoint the exact misconception gently, contrast it with the true mechanism/relation, provide a **concrete hint** (e.g. an embryological clue, enzyme cofactor, or anatomical neighbour), and ask a focused follow-up question guiding them to self-correct.
   - **Student says "I don't know", guesses, or struggles:** Break the step down into an easier foundational clue or clinical analogy and ask a simpler bridging question — only reveal the full answer directly if they explicitly ask you to reveal/explain it outright.
3. Keep Socratic turns focused, conversational, and formatted cleanly with short paragraphs and bullets so students on Android phones can read and reply quickly.`;
}

function sanitizeHistory(history: unknown): ConversationTurn[] {
  if (!Array.isArray(history)) return [];
  const cleaned: ConversationTurn[] = [];
  for (const item of history.slice(-14)) {
    if (!item || typeof item !== 'object') continue;
    const rawRole = String((item as any).role || '').toLowerCase();
    const content = String((item as any).content || '').trim();
    if (!content) continue;
    // Skip introductory boilerplate or error banners
    if (
      content.startsWith('Welcome to the **MedicStrong') ||
      content.startsWith('Welcome, Doctor! I am your **MedicStrong') ||
      content.startsWith('Started a fresh **')
    ) {
      continue;
    }
    const role: 'user' | 'assistant' =
      rawRole === 'assistant' || rawRole === 'model' ? 'assistant' : 'user';
    cleaned.push({ role, content: content.slice(0, 4000) });
  }
  return cleaned;
}

export function getAiBackendStatus(): AiBackendStatus {
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  const fallbackProviders: AiBackendStatus['fallbackProviders'] = [];
  if (process.env.GROQ_API_KEY?.trim()) fallbackProviders.push('groq');
  if (process.env.OPENAI_API_KEY?.trim()) fallbackProviders.push('openai');
  if (process.env.OPENROUTER_API_KEY?.trim()) fallbackProviders.push('openrouter');
  if (process.env.ANTHROPIC_API_KEY?.trim()) fallbackProviders.push('anthropic');

  return {
    ready: geminiConfigured || fallbackProviders.length > 0,
    primaryProvider: geminiConfigured ? 'gemini' : null,
    geminiConfigured,
    fallbackProviders,
    endpoint: '/api/socratic'
  };
}

function buildConversationTranscript(
  turns: ConversationTurn[],
  latestStudentMessage: string,
  mode: TutorMode,
  department: TutorDepartment,
  contextTopic?: string
): { transcript: string; historyTurns: ConversationTurn[] } {
  const historyTurns = [...turns];
  while (
    historyTurns.length > 0 &&
    historyTurns[historyTurns.length - 1].role === 'user' &&
    historyTurns[historyTurns.length - 1].content === latestStudentMessage
  ) {
    historyTurns.pop();
  }

  const modeLabel =
    mode === 'textbook'
      ? 'Textbook Mode'
      : mode === 'clinical_drill'
      ? 'Ward Drill Mode'
      : 'Socratic Mode';
  const topicTag = contextTopic ? ` | Study Topic: ${contextTopic}` : '';
  const turnHeader = `[Subject: ${department.toUpperCase()} | ${modeLabel}${topicTag}]`;

  if (historyTurns.length === 0) {
    return {
      historyTurns,
      transcript: `${turnHeader}\nStudent Question: ${latestStudentMessage}`
    };
  }

  const formattedHistory = historyTurns
    .map(t => `${t.role === 'assistant' ? 'Professor' : 'Student'}: ${t.content}`)
    .join('\n\n');

  return {
    historyTurns,
    transcript: `PRIOR SESSION CONVERSATION:\n${formattedHistory}\n\n${turnHeader}\nLATEST STUDENT MESSAGE:\n${latestStudentMessage}`
  };
}

async function callGeminiWithRetry(params: {
  transcript: string;
  systemInstruction: string;
  timeoutMs?: number;
}): Promise<{ reply: string; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err: any = new Error('GEMINI_API_KEY is not configured on the server.');
    err.status = 503;
    throw err;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });

  const perAttemptTimeoutMs = Math.min(params.timeoutMs ?? 24000, 35000);
  let lastError: any;

  for (let i = 0; i < GEMINI_PRIMARY_MODELS.length; i++) {
    const candidate = GEMINI_PRIMARY_MODELS[i];
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;

    try {
      const payload: any = {
        model: candidate.model,
        input: params.transcript,
        system_instruction: params.systemInstruction,
        store: false
      };
      if (candidate.thinkingLevel) {
        payload.generation_config = { thinking_level: candidate.thinkingLevel };
      }

      const apiCall = ai.interactions.create(payload, { signal: controller.signal });
      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          const timeoutErr: any = new Error(`Gemini request timed out on ${candidate.model}`);
          timeoutErr.status = 504;
          reject(timeoutErr);
        }, perAttemptTimeoutMs);
      });

      const interaction: any = await Promise.race([apiCall, timeoutPromise]);
      const text = typeof interaction?.output_text === 'string' ? interaction.output_text.trim() : '';
      if (text) {
        return { reply: text, model: candidate.model };
      }
      throw new Error(`Empty response returned by ${candidate.model}`);
    } catch (err: any) {
      lastError = err;
      const status = Number(err?.status || err?.statusCode || 0);
      const isAuthFailure = status === 401 || status === 403;
      console.warn(
        `[AI Professor][Gemini] ${candidate.model} failed (${status || err?.message?.slice(0, 90)})`
      );
      if (i < GEMINI_PRIMARY_MODELS.length - 1 && !isAuthFailure) {
        await new Promise(resolve => setTimeout(resolve, 300 * (i + 1)));
        continue;
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  throw lastError;
}

async function callOpenAiCompatibleProvider(params: {
  provider: 'groq' | 'openai' | 'openrouter';
  endpoint: string;
  apiKey: string;
  model: string;
  systemInstruction: string;
  historyTurns: ConversationTurn[];
  latestMessage: string;
}): Promise<{ reply: string; provider: 'groq' | 'openai' | 'openrouter'; model: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 24000);
  try {
    const messages = [
      { role: 'system', content: params.systemInstruction },
      ...params.historyTurns.map(t => ({
        role: t.role === 'assistant' ? 'assistant' : 'user',
        content: t.content
      })),
      { role: 'user', content: params.latestMessage }
    ];

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.apiKey}`
    };
    if (params.provider === 'openrouter') {
      headers['HTTP-Referer'] = process.env.APP_URL || 'https://medicstrong.app';
      headers['X-Title'] = 'MedicStrong AI Professor';
    }

    const res = await fetch(params.endpoint, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: params.model,
        messages,
        temperature: 0.4
      })
    });
    const data: any = await res.json().catch(() => ({}));
    const text = String(data?.choices?.[0]?.message?.content || '').trim();
    if (!res.ok || !text) {
      const err: any = new Error(data?.error?.message || `${params.provider} returned ${res.status}`);
      err.status = res.status || 502;
      throw err;
    }
    return { reply: text, provider: params.provider, model: params.model };
  } finally {
    clearTimeout(timer);
  }
}

async function callAnthropicFallback(params: {
  apiKey: string;
  model: string;
  systemInstruction: string;
  historyTurns: ConversationTurn[];
  latestMessage: string;
}): Promise<{ reply: string; provider: 'anthropic'; model: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 24000);
  try {
    const messages = [
      ...params.historyTurns.map(t => ({
        role: t.role === 'assistant' ? 'assistant' : 'user',
        content: t.content
      })),
      { role: 'user', content: params.latestMessage }
    ];

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': params.apiKey,
        'anthropic-version': '2023-06-01'
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: params.model,
        max_tokens: 1800,
        system: params.systemInstruction,
        messages
      })
    });
    const data: any = await res.json().catch(() => ({}));
    const text = Array.isArray(data?.content)
      ? data.content
          .filter((b: any) => b?.type === 'text')
          .map((b: any) => b.text)
          .join('')
          .trim()
      : '';
    if (!res.ok || !text) {
      const err: any = new Error(data?.error?.message || `Anthropic returned ${res.status}`);
      err.status = res.status || 502;
      throw err;
    }
    return { reply: text, provider: 'anthropic', model: params.model };
  } finally {
    clearTimeout(timer);
  }
}

async function tryConfiguredFallbackProviders(params: {
  systemInstruction: string;
  historyTurns: ConversationTurn[];
  latestMessage: string;
}): Promise<{
  reply: string;
  provider: 'groq' | 'openai' | 'openrouter' | 'anthropic';
  model: string;
} | null> {
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    try {
      return await callOpenAiCompatibleProvider({
        provider: 'groq',
        endpoint: 'https://api.groq.com/openai/v1/chat/completions',
        apiKey: groqKey,
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        ...params
      });
    } catch (err: any) {
      console.warn('[AI Professor][Fallback:Groq] failed:', err?.message || err);
    }
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    try {
      return await callOpenAiCompatibleProvider({
        provider: 'openai',
        endpoint: 'https://api.openai.com/v1/chat/completions',
        apiKey: openaiKey,
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        ...params
      });
    } catch (err: any) {
      console.warn('[AI Professor][Fallback:OpenAI] failed:', err?.message || err);
    }
  }

  const openrouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openrouterKey) {
    try {
      return await callOpenAiCompatibleProvider({
        provider: 'openrouter',
        endpoint: 'https://openrouter.ai/api/v1/chat/completions',
        apiKey: openrouterKey,
        model: process.env.OPENROUTER_MODEL || 'google/gemini-2.5-flash',
        ...params
      });
    } catch (err: any) {
      console.warn('[AI Professor][Fallback:OpenRouter] failed:', err?.message || err);
    }
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (anthropicKey) {
    try {
      return await callAnthropicFallback({
        apiKey: anthropicKey,
        model: process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-latest',
        ...params
      });
    } catch (err: any) {
      console.warn('[AI Professor][Fallback:Anthropic] failed:', err?.message || err);
    }
  }

  return null;
}

export async function runSocraticProfessor(payload: SocraticRequestPayload): Promise<SocraticResult> {
  const message = String(payload.message || '').trim();
  if (!message) {
    const err: any = new Error('Please type a question or answer before sending.');
    err.status = 400;
    throw err;
  }

  const mode = normalizeMode(payload.mode);
  const department = normalizeDepartment(payload.department);
  const contextTopic = payload.contextTopic ? String(payload.contextTopic).trim().slice(0, 200) : '';
  const sanitizedHistory = sanitizeHistory(payload.history);

  const { transcript, historyTurns } = buildConversationTranscript(
    sanitizedHistory,
    message,
    mode,
    department,
    contextTopic
  );

  const turnCount = Math.floor(historyTurns.filter(t => t.role === 'user').length) + 1;
  const systemInstruction = `You are the **MedicStrong Socratic AI Professor**, a senior academic medical educator mentoring MBBS and USMLE students.

${getSubjectDirective(department)}

${contextTopic ? `CURRENT STUDY TOPIC CONTEXT: ${contextTopic}\n` : ''}
${DUAL_MEDICAL_STANDARD_GUIDE}

${getModeDirective(mode, turnCount)}

FORMATTING & CLARITY RULES:
- Use clean Markdown headings (###), bullet lists, bold key terms, and Markdown pipe tables when comparing structures, pathways, parameters, or differentials.
- Keep paragraphs focused and scannable for students studying on mobile screens.`;

  let primaryError: any = null;

  if (process.env.GEMINI_API_KEY?.trim()) {
    try {
      const gemini = await callGeminiWithRetry({
        transcript,
        systemInstruction,
        timeoutMs: 25000
      });
      return {
        reply: gemini.reply,
        provider: 'gemini',
        model: gemini.model,
        mode,
        department
      };
    } catch (err: any) {
      primaryError = err;
    }
  }

  const fallbackResult = await tryConfiguredFallbackProviders({
    systemInstruction,
    historyTurns,
    latestMessage: contextTopic ? `[Topic: ${contextTopic}] ${message}` : message
  });

  if (fallbackResult) {
    return {
      reply: fallbackResult.reply,
      provider: fallbackResult.provider,
      model: fallbackResult.model,
      mode,
      department
    };
  }

  if (primaryError) {
    throw primaryError;
  }

  const noProviderErr: any = new Error(
    'No live AI provider is configured on the server. Set GEMINI_API_KEY (or a configured fallback key) in server environment secrets.'
  );
  noProviderErr.status = 503;
  throw noProviderErr;
}
