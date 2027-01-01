import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  BookOpen,
  Stethoscope,
  FlaskConical,
  Bone,
  Upload,
  ShieldCheck,
  RotateCcw,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { apiUrl, isStaticOnlyHost } from '../utils/api.ts';
import { generateOfflineMedicalReply } from '../utils/offlineTutor.ts';

interface Props {
  onNavigateTab: (tab: string) => void;
  initialTopic?: string;
  initialPrompt?: string | null;
  onPromptConsumed?: () => void;
}

type TutorDepartment = 'general' | 'anatomy' | 'physiology' | 'biochemistry';
type TutorStyle = 'socratic_tutor' | 'textbook' | 'clinical_drill';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  department: TutorDepartment;
}

const DEPARTMENT_MODES: Array<{
  id: TutorDepartment;
  label: string;
  contextTopic: string;
  icon: React.ComponentType<{ className?: string }>;
  prompts: string[];
}> = [
  {
    id: 'general',
    label: 'General MBBS Tutor',
    contextTopic: 'Preclinical & Clinical MBBS Integrated Medicine',
    icon: Sparkles,
    prompts: [
      'Compare USMLE vs MDCN presentation differences in severe falciparum malaria',
      'Walk me through a chest pain clinical vignette using Socratic questioning',
      'Generate 3 high-yield viva questions on acute kidney injury'
    ]
  },
  {
    id: 'anatomy',
    label: 'Anatomy Tutor',
    contextTopic: 'Gross Anatomy, Embryology, Histology & Neuroanatomy',
    icon: Bone,
    prompts: [
      'Explain Erb-Duchenne vs Klumpke palsy from brachial plexus root levels',
      'Guide me to deduce which nerve is damaged in foot drop',
      'Quiz me on radial nerve spiral groove injuries vs triceps sparing'
    ]
  },
  {
    id: 'physiology',
    label: 'Physiology Tutor',
    contextTopic: 'Human Systems Physiology & Homeostatic Mechanisms',
    icon: Stethoscope,
    prompts: [
      'Explain the countercurrent multiplier mechanism in the loop of Henle step by step',
      'How do Frank-Starling forces change in compensated vs decompensated heart failure?',
      'Trace the oxygen-hemoglobin dissociation curve shifts in DKA'
    ]
  },
  {
    id: 'biochemistry',
    label: 'Biochemistry Tutor',
    contextTopic: 'Medical Biochemistry, Enzymology & Metabolic Pathways',
    icon: FlaskConical,
    prompts: [
      'Contrast rate-limiting enzymes of glycolysis vs gluconeogenesis and their regulation',
      'Explain the biochemical basis of hemolytic crisis in G6PD deficiency',
      'Summarize the urea cycle defects and ammonia toxicity in liver failure'
    ]
  }
];

export const AiTutorView: React.FC<Props> = ({
  onNavigateTab,
  initialTopic,
  initialPrompt,
  onPromptConsumed
}) => {
  const [department, setDepartment] = useState<TutorDepartment>(
    initialTopic && /muscle|bone|nerve|anatomy|plexus|clavicle|femur|humerus/i.test(initialTopic)
      ? 'anatomy'
      : 'general'
  );
  const [style, setStyle] = useState<TutorStyle>('socratic_tutor');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      department: 'general',
      content: initialTopic
        ? `Welcome to the **MedicStrong Socratic AI Medical Tutor**. Context loaded: **${initialTopic}**.\n\nChoose **Socratic**, **Textbook**, or **Ward Drill** above and ask a mechanism, clinical scenario, or revision question.`
        : 'Welcome to the **MedicStrong AI Medical Tutor**. Choose a subject tutor mode above (**Anatomy**, **Physiology**, **Biochemistry**, or **General MBBS**) and ask a mechanism, clinical scenario, or revision question.\n\n*Clinical Safeguard:* Responses distinguish established textbook consensus from uncertainty and are strictly for academic preparation—always confirm patient-care decisions against primary references.'
    }
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const activeDept = DEPARTMENT_MODES.find(d => d.id === department) || DEPARTMENT_MODES[0];

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isSending) return;

    setError(null);
    setLastFailedPrompt(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      department
    };
    const priorHistory = messages.slice(-10).map(m => ({
      role: m.role,
      content: m.content
    }));
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsSending(true);

    try {
      if (isStaticOnlyHost()) {
        const offlineReply = generateOfflineMedicalReply({
          message: trimmed,
          contextTopic: initialTopic || activeDept.contextTopic,
          mode: style,
          department
        });
        setMessages(prev => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: offlineReply,
            department
          }
        ]);
        return;
      }

      const res = await fetch(apiUrl('/api/ai/assistant'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          contextTopic: initialTopic || activeDept.contextTopic,
          mode: style,
          department,
          history: priorHistory
        })
      });
      const contentType = res.headers.get('content-type') || '';
      if ((res.status === 404 || res.status === 405) && !contentType.includes('application/json')) {
        const offlineReply = generateOfflineMedicalReply({
          message: trimmed,
          contextTopic: initialTopic || activeDept.contextTopic,
          mode: style,
          department
        });
        setMessages(prev => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: offlineReply,
            department
          }
        ]);
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLastFailedPrompt(trimmed);
        setError(data.error || 'The AI Medical Tutor could not complete that request.');
        return;
      }

      setMessages(prev => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply || 'No response received.',
          department
        }
      ]);
    } catch (err: any) {
      setLastFailedPrompt(trimmed);
      setError(err?.message || 'Network error while reaching the AI Tutor.');
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim() && !isSending) {
      const prompt = initialPrompt.trim();
      onPromptConsumed?.();
      void sendQuestion(prompt);
    }
  }, [initialPrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const resetThread = () => {
    setError(null);
    setMessages([
      {
        id: `reset-${Date.now()}`,
        role: 'assistant',
        department,
        content: `Started a fresh **${activeDept.label}** study session. Ask any question on ${activeDept.contextTopic.toLowerCase()}, request a clinical vignette, or upload a lecture document in the File Reader.`
      }
    ]);
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header Bar */}
      <div className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
            <Bot className="w-4 h-4" />
            <span>
              {isStaticOnlyHost()
                ? 'AI Medical Tutor · Curriculum Reference Fallback (Static Host)'
                : 'AI Medical Tutor · Server-Verified Gemini Engine'}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            {activeDept.label}
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
            USMLE Step 1/2 CK &amp; Nigerian/MDCN MBBS reasoning, pathways, and document Q&amp;A.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('files')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] hover:bg-[#DBEAFE] dark:hover:bg-[#334155] text-[#1D4ED8] dark:text-[#93C5FD] text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Document to Explain</span>
          </button>
          <button
            type="button"
            onClick={resetThread}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] text-[#475569] dark:text-[#94A3B8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Session</span>
          </button>
        </div>
      </div>

      {/* Tutor Mode + Style Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {DEPARTMENT_MODES.map(modeItem => {
            const Icon = modeItem.icon;
            const active = department === modeItem.id;
            return (
              <button
                key={modeItem.id}
                type="button"
                onClick={() => setDepartment(modeItem.id)}
                className={`min-h-[48px] px-3 py-2.5 rounded-xl text-left flex items-center gap-2.5 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-[#F8FAFC] dark:bg-[#1E293B]/60 text-[#0F172A] dark:text-[#E2E8F0] hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#1D4ED8] dark:text-[#60A5FA]'}`} />
                <span className="truncate">{modeItem.label.replace(' Tutor', '')}</span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-3 flex items-center gap-1.5">
          {[
            { id: 'socratic_tutor' as TutorStyle, label: 'Socratic' },
            { id: 'textbook' as TutorStyle, label: 'Textbook' },
            { id: 'clinical_drill' as TutorStyle, label: 'Ward Drill' }
          ].map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStyle(opt.id)}
              className={`flex-1 min-h-[44px] px-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                style === opt.id
                  ? 'bg-[#0F172A] dark:bg-[#3B82F6] text-white'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Conversation Workspace */}
      <div className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl overflow-hidden flex flex-col">
        {/* Suggested Prompts */}
        <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120]/60 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8] inline-flex items-center gap-1 mr-1">
            <BookOpen className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
            Try asking:
          </span>
          {activeDept.prompts.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => void sendQuestion(p)}
              disabled={isSending}
              className="text-left text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#1D4ED8] text-[#0F172A] dark:text-[#E2E8F0] transition-colors cursor-pointer disabled:opacity-50"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Message Stream */}
        <div className="p-4 sm:p-6 space-y-4 max-h-[520px] overflow-y-auto">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#1D4ED8] text-white font-medium'
                    : 'bg-[#F8FAFC] dark:bg-[#1E293B]/80 border border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC]'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1.5 prose-ul:my-1.5 prose-li:my-0.5">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <span>{msg.content}</span>
                )}
              </div>
            </div>
          ))}

          {isSending && (
            <div className="flex justify-start">
              <div className="bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#DBEAFE] dark:border-[#334155] rounded-2xl px-4 py-3 text-xs font-semibold text-[#1D4ED8] dark:text-[#93C5FD] flex items-center gap-2">
                <div className="w-3.5 h-3.5 border-2 border-[#1D4ED8] dark:border-[#60A5FA] border-t-transparent rounded-full animate-spin" />
                <span>Analyzing medical mechanisms...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-semibold flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => void sendQuestion(lastFailedPrompt)}
                  disabled={isSending}
                  className="min-h-[36px] px-3 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] space-y-2.5"
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={`Ask ${activeDept.label} about a mechanism, pathway, or vignette...`}
              disabled={isSending}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              className="min-h-[48px] px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-45 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Ask</span>
            </button>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#475569] dark:text-[#94A3B8]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
            <span>
              AI explanations cite core anatomical/physiological consensus and flag uncertainty. Verify clinical dosages with standard references.
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};
