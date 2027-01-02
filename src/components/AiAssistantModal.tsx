import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Send,
  Bot,
  AlertCircle,
  Brain,
  RotateCcw,
  RefreshCw,
  Maximize2,
  Wifi,
  WifiOff,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { AiMessageContent } from './AiMessageContent.tsx';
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
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
  initialPrompt?: string | null;
  onPromptConsumed?: () => void;
  onOpenFullWorkspace?: () => void;
}

function inferDepartment(topic?: string): TutorDepartment {
  if (!topic) return 'general';
  if (/muscle|bone|nerve|anatomy|plexus|clavicle|femur|humerus|heart|thorax|limb/i.test(topic)) {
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

export const AiAssistantModal: React.FC<Props> = ({
  isOpen,
  onClose,
  initialTopic,
  initialPrompt,
  onPromptConsumed,
  onOpenFullWorkspace
}) => {
  const defaultDept = inferDepartment(initialTopic);
  const stored = loadAiSessionState(defaultDept);

  const [teachingMode, setTeachingMode] = useState<TutorMode>(stored?.mode || 'socratic_tutor');
  const [department, setDepartment] = useState<TutorDepartment>(
    initialTopic ? defaultDept : stored?.department || 'general'
  );
  const [messages, setMessages] = useState<AiChatMessage[]>(() => {
    if (stored && stored.messages.length > 0 && !initialTopic) {
      return stored.messages;
    }
    return [
      buildWelcomeMessage(
        initialTopic ? defaultDept : stored?.department || 'general',
        stored?.mode || 'socratic_tutor',
        initialTopic
      )
    ];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<AiBackendConnectionStatus>({
    checked: false,
    connected: false,
    ready: false,
    providerLabel: 'Connecting...'
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastTopicRef = useRef<string | undefined>(initialTopic);

  const activeProfile =
    SUBJECT_PROFILES.find(p => p.id === department) || SUBJECT_PROFILES[0];
  const activeModeMeta = TEACHING_MODE_INFO[teachingMode];

  const verifyConnection = useCallback(async () => {
    setConnectionStatus(prev => ({
      ...prev,
      checked: false,
      providerLabel: 'Connecting...'
    }));
    const status = await checkAiBackendConnection();
    setConnectionStatus(status);
  }, []);

  useEffect(() => {
    if (isOpen) {
      void verifyConnection();
      const timer = setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [isOpen, verifyConnection]);

  useEffect(() => {
    saveAiSessionState({ department, mode: teachingMode, messages });
  }, [department, teachingMode, messages]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, loading, isOpen]);

  useEffect(() => {
    if (isOpen && initialTopic !== lastTopicRef.current) {
      lastTopicRef.current = initialTopic;
      const inferred = inferDepartment(initialTopic);
      setDepartment(inferred);
      if (messages.length <= 1) {
        setMessages([buildWelcomeMessage(inferred, teachingMode, initialTopic)]);
      }
    }
  }, [isOpen, initialTopic, messages.length, teachingMode]);

  const sendMessage = useCallback(
    async (messageText: string, baseMessages?: AiChatMessage[]) => {
      const trimmed = messageText.trim();
      if (!trimmed || loading) return;

      const startingMessages = (baseMessages ?? messages).filter(m => !m.isError);
      const userMsg: AiChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        department,
        mode: teachingMode
      };
      setMessages([...startingMessages, userMsg]);
      setInput('');
      setShowSuggestions(false);
      setLoading(true);

      try {
        const result = await askSocraticProfessor({
          message: trimmed,
          department,
          mode: teachingMode,
          contextTopic: initialTopic || activeProfile.contextTopic,
          history: startingMessages
        });

        setConnectionStatus(prev => ({
          ...prev,
          checked: true,
          connected: true,
          ready: true,
          providerLabel:
            result.provider === 'gemini'
              ? 'Gemini AI Connected'
              : `${(result.provider || 'AI').toUpperCase()} Connected`,
          errorMessage: undefined
        }));

        setMessages(prev => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: result.reply,
            department,
            mode: teachingMode,
            provider: result.provider,
            model: result.model
          }
        ]);
      } catch (err: any) {
        const errMsg =
          err?.message ||
          'Unable to reach the Socratic AI Professor backend. Check your connection and tap Retry.';
        setMessages(prev => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: errMsg,
            department,
            mode: teachingMode,
            isError: true,
            failedPrompt: trimmed
          }
        ]);
        void verifyConnection();
      } finally {
        setLoading(false);
      }
    },
    [activeProfile.contextTopic, department, initialTopic, loading, messages, teachingMode, verifyConnection]
  );

  useEffect(() => {
    if (isOpen && initialPrompt && initialPrompt.trim() && !loading) {
      const promptToSend = initialPrompt.trim();
      const freshBase = [buildWelcomeMessage(department, teachingMode, initialTopic)];
      onPromptConsumed?.();
      void sendMessage(promptToSend, freshBase);
    }
  }, [isOpen, initialPrompt, loading, department, teachingMode, initialTopic, onPromptConsumed, sendMessage]);

  if (!isOpen) return null;

  const handleResetChat = () => {
    if (loading) return;
    clearAiSessionState();
    setMessages([buildWelcomeMessage(department, teachingMode, initialTopic)]);
    setShowSuggestions(true);
    setInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0B1120]/75 backdrop-blur-xs animate-fadeIn"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="bg-white dark:bg-[#0F172A] rounded-t-3xl sm:rounded-2xl max-w-3xl w-full h-[94dvh] max-h-[94dvh] sm:h-[88dvh] shadow-2xl border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden flex flex-col min-w-0"
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[#0F172A] text-white flex items-center justify-between gap-2 border-b border-[#1E293B] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-sm sm:text-base text-white truncate">
                  Socratic AI Professor
                </h3>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                    !connectionStatus.checked
                      ? 'text-[#94A3B8]'
                      : connectionStatus.ready
                      ? 'text-emerald-400'
                      : 'text-red-400'
                  }`}
                >
                  {connectionStatus.ready ? (
                    <Wifi className="w-3 h-3" />
                  ) : (
                    <WifiOff className="w-3 h-3" />
                  )}
                  <span>{connectionStatus.providerLabel}</span>
                </span>
              </div>
              <p className="text-[11px] text-[#94A3B8] truncate">
                {initialTopic ? `Context: ${initialTopic}` : activeProfile.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onOpenFullWorkspace && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullWorkspace();
                }}
                title="Open full AI Professor workspace"
                aria-label="Open full AI Professor workspace"
                className="min-w-[40px] min-h-[40px] px-2.5 flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-[#93C5FD] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
                <span className="hidden sm:inline">Full View</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleResetChat}
              disabled={loading}
              title="Start new conversation"
              aria-label="Reset conversation"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Tutor"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode & Subject Controls */}
        <div className="px-3.5 py-2.5 bg-[#F8FAFC] dark:bg-[#0B1120] border-b border-[#E2E8F0] dark:border-[#1E293B] space-y-2 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Brain className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
              {(['socratic_tutor', 'textbook', 'clinical_drill'] as TutorMode[]).map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setTeachingMode(opt)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    teachingMode === opt
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-white dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] border border-[#E2E8F0] dark:border-[#334155]'
                  }`}
                >
                  {TEACHING_MODE_INFO[opt].label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {SUBJECT_PROFILES.map(profile => (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => {
                    setDepartment(profile.id);
                    setShowSuggestions(true);
                  }}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    department === profile.id
                      ? 'bg-[#0F172A] dark:bg-[#3B82F6] text-white'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E293B]'
                  }`}
                >
                  {profile.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] leading-snug">
            <strong className="text-[#0F172A] dark:text-[#E2E8F0]">
              {activeModeMeta.label}:
            </strong>{' '}
            {activeModeMeta.shortDesc} · {activeProfile.vocabularyHint}
          </p>
        </div>

        {/* Honest Offline Warning */}
        {connectionStatus.checked && !connectionStatus.ready && (
          <div className="px-4 py-2.5 bg-red-50 dark:bg-red-950/50 border-b border-red-200 dark:border-red-900 flex items-center justify-between gap-2 text-xs text-red-800 dark:text-red-200 shrink-0">
            <div className="flex items-start gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              <span className="leading-snug">{connectionStatus.errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => void verifyConnection()}
              className="min-h-[36px] px-3 py-1 rounded-lg bg-red-600 text-white font-bold text-xs shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Non-clipped Wrapping Starter Prompts */}
        <div className="px-3.5 py-2 bg-white dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#1E293B] shrink-0">
          <button
            type="button"
            onClick={() => setShowSuggestions(s => !s)}
            className="w-full min-h-[32px] flex items-center justify-between text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA] cursor-pointer"
          >
            <span>Starter {activeProfile.shortLabel} Questions</span>
            {showSuggestions ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          {showSuggestions && (
            <div className="mt-2 flex flex-col gap-1.5 max-h-36 overflow-y-auto">
              {activeProfile.prompts.map((qp, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => void sendMessage(qp)}
                  disabled={loading}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#1D4ED8] text-[#0F172A] dark:text-[#F8FAFC] text-left text-xs font-medium leading-snug whitespace-normal break-words transition-colors cursor-pointer disabled:opacity-50"
                >
                  {qp}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Message Thread */}
        <div className="flex-1 min-h-0 p-3.5 sm:p-5 overflow-y-auto space-y-4 bg-[#F8FAFC] dark:bg-[#0B1120]">
          {messages.map((m, idx) => (
            <div
              key={m.id || idx}
              className={`flex gap-2.5 sm:gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div
                  className={`w-7 h-7 rounded-lg text-white flex items-center justify-center shrink-0 mt-0.5 ${
                    m.isError ? 'bg-red-600' : 'bg-[#1D4ED8]'
                  }`}
                >
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[90%] sm:max-w-[85%] rounded-2xl px-3.5 py-3 sm:px-4 sm:py-3.5 ${
                  m.role === 'user'
                    ? 'bg-[#1D4ED8] text-white text-sm sm:text-[15px] leading-relaxed font-medium'
                    : m.isError
                    ? 'bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-200 text-sm'
                    : 'bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC]'
                }`}
              >
                {m.role === 'assistant' ? (
                  m.isError ? (
                    <div className="space-y-2.5">
                      <p className="leading-relaxed font-medium">{m.content}</p>
                      {m.failedPrompt && idx === messages.length - 1 && (
                        <button
                          type="button"
                          onClick={() => void sendMessage(m.failedPrompt!, messages.slice(0, -1))}
                          disabled={loading}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Retry Question</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <AiMessageContent content={m.content} />
                  )
                ) : (
                  <span className="whitespace-pre-wrap break-words">{m.content}</span>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-2.5 sm:gap-3 justify-start" aria-live="polite">
              <div className="w-7 h-7 rounded-lg bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white dark:bg-[#0F172A] border border-[#DBEAFE] dark:border-[#1E3A8A] rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium text-[#1D4ED8] dark:text-[#93C5FD] flex items-center gap-2.5">
                <span className="w-3.5 h-3.5 rounded-full border-2 border-[#1D4ED8] dark:border-[#60A5FA] border-t-transparent animate-spin shrink-0" />
                <span>Professor is thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <form
          onSubmit={e => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-3 bg-white dark:bg-[#0F172A] border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-end gap-2 shrink-0 pb-safe"
        >
          <textarea
            rows={1}
            placeholder={`Ask ${activeProfile.shortLabel} (${activeModeMeta.label})...`}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(input);
              }
            }}
            disabled={loading}
            className="flex-1 min-w-0 min-h-[46px] max-h-28 px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] text-sm resize-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="min-w-[46px] min-h-[46px] px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold transition-colors disabled:opacity-45 cursor-pointer flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
