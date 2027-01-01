import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  Bot,
  Sparkles,
  AlertCircle,
  Brain,
  RotateCcw,
  RefreshCw,
  Maximize2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { apiUrl, isStaticOnlyHost } from '../utils/api.ts';
import { generateOfflineMedicalReply } from '../utils/offlineTutor.ts';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
  initialPrompt?: string | null;
  onPromptConsumed?: () => void;
  onOpenFullWorkspace?: () => void;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
}

type TutorDepartment = 'general' | 'anatomy' | 'physiology' | 'biochemistry';

function buildWelcomeMessage(topic?: string): Message {
  return {
    role: 'assistant',
    content: topic
      ? `Welcome, Doctor! I am your **MedicStrong Socratic Medical Professor**. You are studying **${topic}**.\n\n**How Socratic Mode Works:** I guide your clinical deduction step-by-step instead of spoiling the answer. Ask me to break down a mechanism, present a clinical vignette, or test your anatomical recall.`
      : `Welcome, Doctor! I am your **MedicStrong Socratic Medical Professor**.\n\n**How Socratic Mode Works:** I guide your preclinical reasoning step-by-step across Anatomy, Physiology, and Biochemistry. Pick a prompt below or ask your own question!`
  };
}

export const AiAssistantModal: React.FC<Props> = ({
  isOpen,
  onClose,
  initialTopic,
  initialPrompt,
  onPromptConsumed,
  onOpenFullWorkspace
}) => {
  const [teachingMode, setTeachingMode] = useState<'socratic_tutor' | 'textbook' | 'clinical_drill'>(
    'socratic_tutor'
  );
  const [department, setDepartment] = useState<TutorDepartment>('general');
  const [messages, setMessages] = useState<Message[]>(() => [buildWelcomeMessage(initialTopic)]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastTopicRef = useRef<string | undefined>(initialTopic);

  const quickPrompts = [
    'Guide me to deduce which nerve is damaged in foot drop.',
    'Teach me Erb-Duchenne vs Klumpke palsy step-by-step.',
    'Present a radial nerve spiral groove vignette and quiz me.',
    'Walk me through PFK-1 allosteric regulation in glycolysis.',
    'Explain the renal countercurrent multiplier in loop of Henle.'
  ];

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [messages, loading, isOpen]);

  useEffect(() => {
    if (isOpen && initialTopic !== lastTopicRef.current) {
      lastTopicRef.current = initialTopic;
      if (messages.length <= 1) {
        setMessages([buildWelcomeMessage(initialTopic)]);
      }
    }
  }, [isOpen, initialTopic, messages.length]);

  const sendMessage = async (messageText: string, baseMessages?: Message[]) => {
    const trimmed = messageText.trim();
    if (!trimmed || loading) return;

    const startingMessages = baseMessages ?? messages;
    const userMsg: Message = { role: 'user', content: trimmed };
    const updatedMessages = [...startingMessages.filter(m => !m.isError), userMsg];
    setMessages(updatedMessages);
    setInput('');
    setLastFailedMessage(null);
    setLoading(true);

    try {
      if (isStaticOnlyHost()) {
        const offlineReply = generateOfflineMedicalReply({
          message: trimmed,
          contextTopic: initialTopic,
          mode: teachingMode,
          department
        });
        setMessages(prev => [...prev, { role: 'assistant', content: offlineReply }]);
        return;
      }

      const res = await fetch(apiUrl('/api/ai/assistant'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          contextTopic: initialTopic,
          mode: teachingMode,
          department,
          history: updatedMessages.map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            content: m.content
          }))
        })
      });

      const contentType = res.headers.get('content-type') || '';
      if ((res.status === 404 || res.status === 405) && !contentType.includes('application/json')) {
        const offlineReply = generateOfflineMedicalReply({
          message: trimmed,
          contextTopic: initialTopic,
          mode: teachingMode,
          department
        });
        setMessages(prev => [...prev, { role: 'assistant', content: offlineReply }]);
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.reply) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      } else {
        const errMsg =
          data?.error ||
          `I encountered a connection issue (${res.status}). Tap Retry below to ask again.`;
        setLastFailedMessage(trimmed);
        setMessages(prev => [...prev, { role: 'assistant', content: errMsg, isError: true }]);
      }
    } catch (err) {
      console.error('AI error:', err);
      setLastFailedMessage(trimmed);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content:
            'A network error occurred while reaching the Socratic AI Professor. Please check your connection and tap Retry.',
          isError: true
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && initialPrompt && initialPrompt.trim() && !loading) {
      const promptToSend = initialPrompt.trim();
      const freshBase = [buildWelcomeMessage(initialTopic)];
      onPromptConsumed?.();
      void sendMessage(promptToSend, freshBase);
    }
  }, [isOpen, initialPrompt]);

  if (!isOpen) return null;

  const handleResetChat = () => {
    if (loading) return;
    setMessages([buildWelcomeMessage(initialTopic)]);
    setLastFailedMessage(null);
    setInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0B1120]/70 backdrop-blur-xs animate-fadeIn"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="bg-white dark:bg-[#0F172A] rounded-t-3xl sm:rounded-2xl max-w-2xl w-full h-[92dvh] max-h-[92dvh] sm:h-[86dvh] shadow-2xl border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden flex flex-col min-w-0"
      >
        {/* Header */}
        <div className="px-4 py-3.5 bg-[#0F172A] text-white flex items-center justify-between gap-2 border-b border-[#1E293B] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-sm sm:text-base text-white truncate">
                  Socratic AI Professor
                </h3>
                <span className="text-[11px] text-[#93C5FD] font-semibold">
                  · Active Deduction
                </span>
              </div>
              <p className="text-[11px] text-[#94A3B8] truncate">
                {initialTopic
                  ? `Context: ${initialTopic}`
                  : 'Anatomy · Physiology · Biochemistry · USMLE & MDCN MBBS'}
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
                title="Open full AI Tutor workspace"
                aria-label="Open full AI Tutor workspace"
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

        {/* Teaching Mode & Department Strip */}
        <div className="px-3 py-2 bg-[#F8FAFC] dark:bg-[#0B1120] border-b border-[#E2E8F0] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <Brain className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
            {[
              { id: 'socratic_tutor' as const, label: 'Socratic' },
              { id: 'textbook' as const, label: 'Textbook' },
              { id: 'clinical_drill' as const, label: 'Ward Drill' }
            ].map(opt => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTeachingMode(opt.id)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  teachingMode === opt.id
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-white dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] border border-[#E2E8F0] dark:border-[#334155]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {(['general', 'anatomy', 'physiology', 'biochemistry'] as TutorDepartment[]).map(dept => (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartment(dept)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize shrink-0 cursor-pointer transition-colors ${
                  department === dept
                    ? 'bg-[#0F172A] dark:bg-[#3B82F6] text-white'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E293B]'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        {/* Teaching philosophy strip */}
        <div className="px-3.5 py-1.5 bg-[#EFF6FF] dark:bg-[#172554]/50 border-b border-[#DBEAFE] dark:border-[#1E3A8A] text-[11px] text-[#1E3A8A] dark:text-[#BFDBFE] flex items-center gap-2 shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
          <span className="truncate sm:whitespace-normal">
            <strong>Socratic Teaching:</strong> Clinical anchors, deductive hints, and targeted checkpoint questions.
          </span>
        </div>

        {/* Quick prompt strip */}
        <div className="p-2 bg-white dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#1E293B] overflow-x-auto flex gap-2 text-xs no-scrollbar shrink-0">
          {quickPrompts.map((qp, i) => (
            <button
              key={i}
              type="button"
              onClick={() => void sendMessage(qp)}
              disabled={loading}
              className="min-h-[38px] whitespace-nowrap px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#1D4ED8] text-[#0F172A] dark:text-[#F8FAFC] transition-colors cursor-pointer text-left shrink-0 text-[11px] font-medium disabled:opacity-50"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Message Thread */}
        <div className="flex-1 min-h-0 p-3.5 sm:p-4 overflow-y-auto space-y-3.5 bg-[#F8FAFC] dark:bg-[#0B1120]">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-2.5 sm:gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div
                  className={`w-7 h-7 rounded-full text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                    m.isError ? 'bg-red-600' : 'bg-[#1D4ED8]'
                  }`}
                >
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[88%] sm:max-w-[84%] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed break-words ${
                  m.role === 'user'
                    ? 'bg-[#1D4ED8] text-white font-medium shadow-xs'
                    : m.isError
                    ? 'bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300'
                    : 'bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] shadow-2xs'
                }`}
              >
                {m.role === 'assistant' ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:text-sm prose-headings:font-bold prose-headings:mt-2 prose-headings:mb-1 prose-p:my-1.5 prose-ul:my-1.5 prose-li:my-0.5">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                ) : (
                  <span>{m.content}</span>
                )}
                {m.isError && lastFailedMessage && idx === messages.length - 1 && (
                  <div className="mt-2.5 pt-2 border-t border-red-200 dark:border-red-800">
                    <button
                      type="button"
                      onClick={() => void sendMessage(lastFailedMessage)}
                      disabled={loading}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retry Question</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-2.5 sm:gap-3 justify-start">
              <div className="w-7 h-7 rounded-full bg-[#1D4ED8] text-white flex items-center justify-center text-xs font-bold shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-3.5 text-xs text-[#475569] dark:text-[#94A3B8] flex items-center gap-2.5">
                <span className="w-3.5 h-3.5 rounded-full border-2 border-[#1D4ED8] dark:border-[#60A5FA] border-t-transparent animate-spin" />
                <span>Professor is preparing your Socratic breakdown...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Disclaimer banner */}
        <div className="px-4 py-1.5 bg-[#EFF6FF] dark:bg-[#172554]/40 border-t border-[#DBEAFE] dark:border-[#1E3A8A] flex items-center gap-2 text-[10px] text-[#1E3A8A] dark:text-[#93C5FD] shrink-0">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate sm:whitespace-normal">
            Academic preclinical guidance only. Verify patient-care decisions against authoritative medical texts.
          </span>
        </div>

        {/* Chat Input */}
        <form
          onSubmit={e => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-3 bg-white dark:bg-[#0F172A] border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center gap-2 shrink-0 pb-safe"
        >
          <input
            type="text"
            placeholder="Ask a question, propose an answer (e.g. 'B'), or say 'Quiz me on...'"
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={loading}
            className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] text-xs sm:text-sm"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="min-w-[44px] min-h-[44px] px-3.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold transition-colors disabled:opacity-50 cursor-pointer shadow-xs flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
