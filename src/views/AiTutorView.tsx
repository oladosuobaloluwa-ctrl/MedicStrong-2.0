import React, { useState, useRef, useEffect, useCallback } from 'react';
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
  AlertCircle,
  Wifi,
  WifiOff,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { AiMessageContent } from '../components/AiMessageContent.tsx';
import {
  AiBackendConnectionStatus,
  AiChatMessage,
  SUBJECT_PROFILES,
  TEACHING_MODE_INFO,
  TutorDepartment,
  TutorMode,
  askSocraticProfessor,
  buildWelcomeMessage,
  checkAiBackendConnection,
  clearAiSessionState,
  loadAiSessionState,
  saveAiSessionState
} from '../utils/aiProfessorClient.ts';

interface Props {
  onNavigateTab: (tab: string) => void;
  initialTopic?: string;
  initialPrompt?: string | null;
  onPromptConsumed?: () => void;
}

const DEPT_ICONS: Record<TutorDepartment, React.ComponentType<{ className?: string }>> = {
  general: Sparkles,
  anatomy: Bone,
  physiology: Stethoscope,
  biochemistry: FlaskConical
};

function inferDepartmentFromTopic(topic?: string): TutorDepartment {
  if (!topic) return 'general';
  if (/muscle|bone|nerve|anatomy|plexus|clavicle|femur|humerus|heart|thorax|limb|skull/i.test(topic)) {
    return 'anatomy';
  }
  if (/renal|nephron|cardiac|ecg|acid|abg|neurophys|hemodynamic|countercurrent/i.test(topic)) {
    return 'physiology';
  }
  if (/glycoly|tca|enzyme|pfk|g6pd|lipid|glycogen|urea|biochem|metaboli/i.test(topic)) {
    return 'biochemistry';
  }
  return 'general';
}

export const AiTutorView: React.FC<Props> = ({
  onNavigateTab,
  initialTopic,
  initialPrompt,
  onPromptConsumed
}) => {
  const defaultDept = inferDepartmentFromTopic(initialTopic);
  const initialStored = loadAiSessionState(defaultDept);

  const [department, setDepartment] = useState<TutorDepartment>(
    initialTopic ? defaultDept : initialStored?.department || 'general'
  );
  const [mode, setMode] = useState<TutorMode>(initialStored?.mode || 'socratic_tutor');
  const [messages, setMessages] = useState<AiChatMessage[]>(() => {
    if (initialStored && initialStored.messages.length > 0 && !initialTopic) {
      return initialStored.messages;
    }
    return [buildWelcomeMessage(initialTopic ? defaultDept : 'general', initialStored?.mode || 'socratic_tutor', initialTopic)];
  });

  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<AiBackendConnectionStatus>({
    checked: false,
    connected: false,
    ready: false,
    providerLabel: 'Checking AI Backend...'
  });

  const scrollEndRef = useRef<HTMLDivElement>(null);

  const activeProfile =
    SUBJECT_PROFILES.find(d => d.id === department) || SUBJECT_PROFILES[0];
  const activeModeMeta = TEACHING_MODE_INFO[mode];

  const verifyConnection = useCallback(async () => {
    setConnectionStatus(prev => ({
      ...prev,
      checked: false,
      providerLabel: 'Checking AI Backend...'
    }));
    const status = await checkAiBackendConnection();
    setConnectionStatus(status);
  }, []);

  useEffect(() => {
    void verifyConnection();
  }, [verifyConnection]);

  useEffect(() => {
    saveAiSessionState({ department, mode, messages });
  }, [department, mode, messages]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isSending]);

  const sendQuestion = useCallback(
    async (questionText: string, overrideMessages?: AiChatMessage[]) => {
      const trimmed = questionText.trim();
      if (!trimmed || isSending) return;

      const base = (overrideMessages ?? messages).filter(m => !m.isError);
      const userMsg: AiChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        department,
        mode
      };

      const nextList = [...base, userMsg];
      setMessages(nextList);
      setInput('');
      setShowSuggestions(false);
      setIsSending(true);

      try {
        const result = await askSocraticProfessor({
          message: trimmed,
          department,
          mode,
          contextTopic: initialTopic || activeProfile.contextTopic,
          history: base
        });

        setConnectionStatus(prev => ({
          ...prev,
          checked: true,
          connected: true,
          ready: true,
          providerLabel:
            result.provider === 'gemini'
              ? 'Gemini AI Connected'
              : `${(result.provider || 'AI').toUpperCase()} Fallback Connected`,
          errorMessage: undefined
        }));

        setMessages(prev => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: result.reply,
            department,
            mode,
            provider: result.provider,
            model: result.model
          }
        ]);
      } catch (err: any) {
        const errMessage =
          err?.message || 'Unable to reach the AI Professor backend. Tap Retry below.';
        setMessages(prev => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: errMessage,
            department,
            mode,
            isError: true,
            failedPrompt: trimmed
          }
        ]);
        void verifyConnection();
      } finally {
        setIsSending(false);
      }
    },
    [activeProfile.contextTopic, department, initialTopic, isSending, messages, mode, verifyConnection]
  );

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim() && !isSending) {
      const prompt = initialPrompt.trim();
      onPromptConsumed?.();
      void sendQuestion(prompt);
    }
  }, [initialPrompt, isSending, onPromptConsumed, sendQuestion]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendQuestion(input);
    }
  };

  const handleDepartmentChange = (nextDept: TutorDepartment) => {
    setDepartment(nextDept);
    setShowSuggestions(true);
  };

  const handleResetThread = () => {
    if (isSending) return;
    clearAiSessionState();
    setMessages([buildWelcomeMessage(department, mode, initialTopic)]);
    setShowSuggestions(true);
    setInput('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-5 animate-fadeIn pb-6">
      {/* Header Card */}
      <div className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-[#60A5FA]">
              <Bot className="w-4 h-4 shrink-0" />
              <span>MedicStrong Socratic AI Professor</span>
            </span>
            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">
              ·
            </span>
            <span
              className={`inline-flex items-center gap-1.5 ${
                !connectionStatus.checked
                  ? 'text-[#64748B] dark:text-[#94A3B8]'
                  : connectionStatus.ready
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-red-700 dark:text-red-400'
              }`}
            >
              {connectionStatus.ready ? (
                <Wifi className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{connectionStatus.providerLabel}</span>
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            {activeProfile.label}
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
            {activeProfile.vocabularyHint}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('files')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] hover:bg-[#DBEAFE] dark:hover:bg-[#334155] text-[#1D4ED8] dark:text-[#93C5FD] text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span>Study Uploaded PDF</span>
          </button>
          <button
            type="button"
            onClick={handleResetThread}
            disabled={isSending}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] text-[#475569] dark:text-[#94A3B8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>New Session</span>
          </button>
        </div>
      </div>

      {/* Honest Server Backend Status Alert */}
      {connectionStatus.checked && !connectionStatus.ready && (
        <div
          role="alert"
          className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 text-sm text-red-800 dark:text-red-200 min-w-0">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <div className="space-y-0.5">
              <div className="font-bold">Live AI Backend Server Offline or Unconfigured</div>
              <p className="text-xs sm:text-sm leading-relaxed text-red-700 dark:text-red-300">
                {connectionStatus.errorMessage ||
                  'Ensure the server backend is running with GEMINI_API_KEY configured in environment variables.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void verifyConnection()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Check Connection</span>
          </button>
        </div>
      )}

      {/* Subject Intelligence + Teaching Modes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">
        <div className="lg:col-span-7 bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-3 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] px-1">
            Subject Focus
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {SUBJECT_PROFILES.map(profile => {
              const Icon = DEPT_ICONS[profile.id];
              const active = department === profile.id;
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => handleDepartmentChange(profile.id)}
                  className={`min-h-[46px] px-3 py-2 rounded-xl text-left flex items-center gap-2 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#F8FAFC] dark:bg-[#1E293B]/70 text-[#0F172A] dark:text-[#E2E8F0] hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-white' : 'text-[#1D4ED8] dark:text-[#60A5FA]'
                    }`}
                  />
                  <span className="leading-tight break-words">{profile.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-3 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
              Teaching Mode
            </span>
            <span className="text-[11px] font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
              {activeModeMeta.shortDesc}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 bg-[#F8FAFC] dark:bg-[#0B1120] p-1 rounded-xl">
            {(['socratic_tutor', 'textbook', 'clinical_drill'] as TutorMode[]).map(opt => (
              <button
                key={opt}
                type="button"
                onClick={() => setMode(opt)}
                className={`min-h-[42px] px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === opt
                    ? 'bg-[#0F172A] dark:bg-[#3B82F6] text-white shadow-xs'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {TEACHING_MODE_INFO[opt].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Conversation Container */}
      <div className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl overflow-hidden flex flex-col">
        {/* Non-clipped Responsive Suggested Prompts */}
        <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120]/70">
          <button
            type="button"
            onClick={() => setShowSuggestions(s => !s)}
            className="w-full min-h-[36px] flex items-center justify-between text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>Suggested {activeProfile.shortLabel} Questions</span>
            </span>
            {showSuggestions ? (
              <ChevronUp className="w-4 h-4 text-[#64748B]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#64748B]" />
            )}
          </button>

          {showSuggestions && (
            <div className="mt-2.5 grid grid-cols-1 md:grid-cols-3 gap-2">
              {activeProfile.prompts.map((promptText, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => void sendQuestion(promptText)}
                  disabled={isSending}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#1D4ED8] text-left text-xs font-semibold leading-snug text-[#0F172A] dark:text-[#E2E8F0] whitespace-normal break-words transition-colors cursor-pointer disabled:opacity-50"
                >
                  {promptText}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Message History */}
        <div className="p-4 sm:p-6 space-y-5 min-h-[340px] max-h-[65dvh] overflow-y-auto bg-[#F8FAFC]/60 dark:bg-[#0B1120]/40">
          {messages.map((msg, idx) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div
                  className={`w-8 h-8 rounded-xl text-white flex items-center justify-center shrink-0 mt-0.5 ${
                    msg.isError ? 'bg-red-600' : 'bg-[#1D4ED8]'
                  }`}
                >
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[92%] sm:max-w-[82%] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 ${
                  msg.role === 'user'
                    ? 'bg-[#1D4ED8] text-white text-[15px] leading-relaxed font-medium'
                    : msg.isError
                    ? 'bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-200 text-sm'
                    : 'bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC]'
                }`}
              >
                {msg.role === 'assistant' ? (
                  msg.isError ? (
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                        <p className="leading-relaxed font-medium">{msg.content}</p>
                      </div>
                      {msg.failedPrompt && idx === messages.length - 1 && (
                        <button
                          type="button"
                          onClick={() => void sendQuestion(msg.failedPrompt!, messages.slice(0, -1))}
                          disabled={isSending}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Retry Question</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <AiMessageContent content={msg.content} />
                      {msg.provider && (
                        <div className="mt-3 pt-2 border-t border-[#F1F5F9] dark:border-[#1E293B] text-[11px] text-[#64748B] dark:text-[#94A3B8] flex items-center gap-2">
                          <span className="capitalize font-semibold">{msg.provider}</span>
                          <span aria-hidden="true">·</span>
                          <span>{TEACHING_MODE_INFO[msg.mode || mode].label}</span>
                        </div>
                      )}
                    </>
                  )
                ) : (
                  <span className="whitespace-pre-wrap break-words">{msg.content}</span>
                )}
              </div>
            </div>
          ))}

          {isSending && (
            <div className="flex gap-3 justify-start" aria-live="polite">
              <div className="w-8 h-8 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white dark:bg-[#0F172A] border border-[#DBEAFE] dark:border-[#1E3A8A] rounded-2xl px-4 py-3.5 text-sm font-medium text-[#1D4ED8] dark:text-[#93C5FD] flex items-center gap-3">
                <span className="w-4 h-4 border-2 border-[#1D4ED8] dark:border-[#60A5FA] border-t-transparent rounded-full animate-spin shrink-0" />
                <span>
                  Professor is preparing your {activeModeMeta.label} response...
                </span>
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Sticky Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] space-y-2.5"
        >
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleComposerKeyDown}
              placeholder={`Ask ${activeProfile.shortLabel} (${activeModeMeta.label}) — e.g. mechanism, answer to the question, or "I'm not sure, give a hint"...`}
              disabled={isSending}
              className="flex-1 min-w-0 min-h-[48px] max-h-32 px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#CBD5E1] dark:border-[#334155] text-sm sm:text-[15px] leading-snug text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] resize-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label="Send message"
              className="min-h-[48px] min-w-[48px] px-4 sm:px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-45 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
            <span>
              Preclinical &amp; clinical education support for USMLE &amp; MBBS exam mastery. Confirm real-patient management against approved clinical guidelines.
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};
