import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { LiveQuizRoom, Question } from '../types/index.ts';
import { X, Play, Users, Clock, Trophy, CheckCircle, AlertTriangle, Eye, Copy, Check, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { dbFirestore, doc, onSnapshot, getDoc, setDoc, sanitizeForFirestore } from '../services/firebaseFirestore.ts';
import { resolveSafeAvatar } from '../utils/avatar.ts';
import { resolvePublicUrl } from '../utils/api.ts';

interface Props {
  roomCode: string;
  isOpen: boolean;
  onClose: () => void;
}

export const LiveQuizRoomModal: React.FC<Props> = ({ roomCode, isOpen, onClose }) => {
  const { user } = useAuth();
  const [room, setRoom] = useState<LiveQuizRoom | null>(null);
  const [loading, setLoading] = useState(true);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [lastAnswerResult, setLastAnswerResult] = useState<{ isCorrect: boolean; explanation: string } | null>(null);
  const [timer, setTimer] = useState(20);
  const [theoryAnswer, setTheoryAnswer] = useState('');
  const [hasSubmittedTheory, setHasSubmittedTheory] = useState(false);
  const [theoryFeedback, setTheoryFeedback] = useState<{ isMatch: boolean; score: number; keywordsFound: string[] } | null>(null);

  const roomRef = useRef<LiveQuizRoom | null>(null);
  roomRef.current = room;

  const formattedCode = (roomCode || '').trim().toUpperCase();

  const buildRoomSignature = (r: LiveQuizRoom | null) => {
    if (!r) return '';
    const pSig = (r.participants || [])
      .map(p => `${p.id}:${p.score}:${p.answersCount}:${p.accuracy}`)
      .join('|');
    return `${r.status}|${r.currentQuestionIndex}|${pSig}`;
  };

  // Join room, subscribe via Firestore snapshot, and poll server every 2s so sync never breaks
  useEffect(() => {
    if (!isOpen || !formattedCode) return;

    let active = true;
    setRoom(null);
    setLoading(true);
    setRoomError(null);
    setActionError(null);
    setSelectedOption(null);
    setHasAnswered(false);
    setLastAnswerResult(null);
    setTheoryAnswer('');
    setHasSubmittedTheory(false);
    setTheoryFeedback(null);

    const joinRoom = async () => {
      try {
        const res = await fetch(`/api/quiz-room/${encodeURIComponent(formattedCode)}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user?.id,
            name: user?.name,
            avatar: user?.avatar,
            university: user?.university
          })
        });

        const data = await res.json().catch(() => ({}));
        if (!active) return;

        if (res.ok && data?.room) {
          setRoom(data.room);
          setRoomError(null);
          try {
            await setDoc(doc(dbFirestore, 'activeQuizSession', formattedCode), sanitizeForFirestore(data.room));
          } catch (fbWriteErr) {
            console.warn('[LiveRoom] Firestore join sync warning:', fbWriteErr);
          }
          return;
        }

        // If server doesn't have this room (e.g., server restart), check Firestore fallback
        try {
          const snap = await getDoc(doc(dbFirestore, 'activeQuizSession', formattedCode));
          if (!active) return;
          if (snap.exists()) {
            const fbRoom = snap.data() as LiveQuizRoom;
            setRoom(fbRoom);
            setRoomError(null);
            return;
          }
        } catch {
          // Ignore Firestore fallback read error and surface primary error below
        }

        setRoomError(
          data?.error || `Live room "${formattedCode}" was not found. Double-check the 7-character code or host a new room.`
        );
      } catch {
        if (!active) return;
        try {
          const snap = await getDoc(doc(dbFirestore, 'activeQuizSession', formattedCode));
          if (!active) return;
          if (snap.exists()) {
            setRoom(snap.data() as LiveQuizRoom);
            setRoomError(null);
            return;
          }
        } catch {
          // fall through
        }
        setRoomError('Could not connect to the live quiz room. Check your connection and retry.');
      } finally {
        if (active) setLoading(false);
      }
    };

    joinRoom();

    // Real-time Firestore listener (best-effort acceleration alongside server polling)
    let unsubscribeFirestore = () => {};
    try {
      const docRef = doc(dbFirestore, 'activeQuizSession', formattedCode);
      unsubscribeFirestore = onSnapshot(
        docRef,
        snapshot => {
          if (!active || !snapshot.exists()) return;
          const fbRoom = snapshot.data() as LiveQuizRoom;
          if (buildRoomSignature(fbRoom) !== buildRoomSignature(roomRef.current)) {
            setRoom(fbRoom);
            setRoomError(null);
            setLoading(false);
          }
        },
        err => {
          console.warn('[LiveRoom] Firestore snapshot unavailable; using server polling:', err?.message || err);
        }
      );
    } catch {
      // Server polling below keeps the room synced
    }

    // Authoritative server polling every 2s so scores, joins, starts, and question advances ALWAYS stay live
    const pollInterval = setInterval(async () => {
      if (!active) return;
      try {
        const res = await fetch(`/api/quiz-room/${encodeURIComponent(formattedCode)}`);
        if (!active || !res.ok) return;
        const data = await res.json().catch(() => ({}));
        if (!active || !data?.room) return;
        const serverRoom: LiveQuizRoom = data.room;
        if (buildRoomSignature(serverRoom) !== buildRoomSignature(roomRef.current)) {
          setRoom(serverRoom);
          setRoomError(null);
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 2000);

    return () => {
      active = false;
      unsubscribeFirestore();
      clearInterval(pollInterval);
    };
  }, [isOpen, formattedCode, user?.id, retryTick]);

  // Countdown timer during active question
  useEffect(() => {
    if (room?.status === 'in_progress') {
      const qInterval = setInterval(() => {
        setTimer(prev => (prev <= 1 ? 0 : prev - 1));
      }, 1000);
      return () => clearInterval(qInterval);
    }
  }, [room?.status, room?.currentQuestionIndex]);

  // Reset answer states when advancing to a new question
  useEffect(() => {
    if (room?.status === 'in_progress') {
      setSelectedOption(null);
      setHasAnswered(false);
      setLastAnswerResult(null);
      setActionError(null);
      setTheoryAnswer('');
      setHasSubmittedTheory(false);
      setTheoryFeedback(null);
      setTimer(room.timePerQuestion || 20);
    } else if (room?.status === 'completed') {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // non-fatal
      }
    }
  }, [room?.currentQuestionIndex, room?.status]);

  if (!isOpen) return null;

  const isHost = Boolean(room && user?.id && room.hostId === user.id);
  const currentQuestion: Question | undefined = room?.questions?.[room.currentQuestionIndex];

  const handleCopyCode = async () => {
    if (!formattedCode) return;
    try {
      await navigator.clipboard.writeText(formattedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const el = document.createElement('textarea');
      el.value = formattedCode;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(el);
      }
    }
  };

  const handleStartQuiz = async () => {
    if (!formattedCode || isStarting) return;
    setIsStarting(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/quiz-room/${encodeURIComponent(formattedCode)}/start`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.room) {
        setActionError(data?.error || 'Could not start the match. Please try again.');
        return;
      }
      setRoom(data.room);
      try {
        await setDoc(doc(dbFirestore, 'activeQuizSession', formattedCode), sanitizeForFirestore(data.room));
      } catch {
        // Server sync active
      }
    } catch {
      setActionError('Network error while starting the match. Please retry.');
    } finally {
      setIsStarting(false);
    }
  };

  const handleTheorySubmit = async () => {
    if (!theoryAnswer.trim() || hasSubmittedTheory || !room) return;
    setHasSubmittedTheory(true);
    setActionError(null);

    const keywords = currentQuestion?.shortAnswerKeywords || [];
    const text = theoryAnswer.toLowerCase();
    const matched = keywords.filter(k => text.includes(k.toLowerCase()));
    const isMatch = matched.length > 0 || text.length > 15;
    const score = isMatch ? Math.max(10, Math.min(25, 10 + matched.length * 5)) : 5;

    setTheoryFeedback({
      isMatch,
      score,
      keywordsFound: matched
    });

    try {
      const res = await fetch(`/api/quiz-room/${encodeURIComponent(room.code)}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          questionIndex: room.currentQuestionIndex,
          isCorrect: isMatch,
          points: score
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionError(data?.error || 'Could not save your answer.');
        return;
      }
      if (data.room) {
        setRoom(data.room);
        try {
          await setDoc(doc(dbFirestore, 'activeQuizSession', room.code.toUpperCase()), sanitizeForFirestore(data.room));
        } catch {
          // Server sync active
        }
      }
    } catch {
      setActionError('Network error saving your theory answer.');
    }
  };

  const handleSelectOption = async (index: number) => {
    if (hasAnswered || timer <= 0 || !room) return;
    setSelectedOption(index);
    setHasAnswered(true);
    setActionError(null);

    try {
      const res = await fetch(`/api/quiz-room/${encodeURIComponent(room.code)}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          questionIndex: room.currentQuestionIndex,
          selectedOption: index,
          timeRemaining: timer
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.room) {
        setHasAnswered(false);
        setSelectedOption(null);
        setActionError(data?.error || 'Could not record your answer. Please tap again.');
        return;
      }
      setRoom(data.room);
      try {
        await setDoc(doc(dbFirestore, 'activeQuizSession', room.code.toUpperCase()), sanitizeForFirestore(data.room));
      } catch {
        // Server sync active
      }
      setLastAnswerResult({
        isCorrect: data.isCorrect,
        explanation: data.explanation
      });
      if (data.isCorrect) {
        try {
          confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
        } catch {
          // non-fatal
        }
      }
    } catch {
      setHasAnswered(false);
      setSelectedOption(null);
      setActionError('Network error submitting your answer. Please tap again.');
    }
  };

  const handleNextQuestion = async () => {
    if (!formattedCode || isAdvancing) return;
    setIsAdvancing(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/quiz-room/${encodeURIComponent(formattedCode)}/next`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.room) {
        setActionError(data?.error || 'Could not advance to the next question.');
        return;
      }
      setRoom(data.room);
      try {
        await setDoc(doc(dbFirestore, 'activeQuizSession', formattedCode), sanitizeForFirestore(data.room));
      } catch {
        // Server sync active
      }
    } catch {
      setActionError('Network error advancing to the next question.');
    } finally {
      setIsAdvancing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-[#18201B] border border-[#334155] text-[#F1F5F9] rounded-t-3xl sm:rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Bar */}
        <div className="p-4 bg-[#0B1120] border-b border-[#334155] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleCopyCode}
              title="Copy room code"
              className="font-mono text-xs sm:text-sm px-2.5 py-1.5 bg-[#1D4ED8]/30 hover:bg-[#1D4ED8]/50 text-[#93C5FD] border border-[#1D4ED8]/50 rounded-lg font-bold shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{formattedCode}</span>
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-white truncate">
                {room?.title || 'Live Quiz Arena'}
              </h3>
              <div className="text-[11px] text-[#94A3B8] flex items-center gap-2">
                <span>Host: <strong className="text-[#93C5FD]">{room?.hostName || '—'}</strong></span>
                <span>·</span>
                <span className="text-[#60A5FA] font-semibold">Live Session</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close live room"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#94A3B8] hover:text-white rounded-xl cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-5">
          {loading && (
            <div className="py-16 text-center text-[#94A3B8] text-xs space-y-2">
              <div className="w-8 h-8 border-3 border-[#3B82F6] border-t-transparent rounded-full animate-spin mx-auto" />
              <p>Joining live study room {formattedCode}...</p>
            </div>
          )}

          {!loading && roomError && (
            <div className="py-12 px-4 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#8C4A27]/30 border border-[#E07A5F]/50 text-[#FDBA74] mx-auto flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-base font-bold text-white">Couldn&apos;t Join Live Room</h4>
                <p className="text-xs text-[#94A3B8] max-w-sm mx-auto leading-relaxed">
                  {roomError}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setRetryTick(t => t + 1)}
                  className="min-h-[44px] px-5 py-2.5 bg-[#3B82F6] hover:bg-[#60A5FA] text-[#0D2117] font-bold rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Retry</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-5 py-2.5 bg-[#1E293B] hover:bg-[#334155] text-white font-semibold rounded-xl text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {!loading && !roomError && actionError && (
            <div className="p-3 rounded-xl bg-[#8C4A27]/30 border border-[#E07A5F]/50 text-[#FDE8DF] text-xs flex items-center justify-between gap-2">
              <span>{actionError}</span>
              <button
                type="button"
                onClick={() => setActionError(null)}
                className="min-w-[32px] min-h-[32px] rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
                aria-label="Dismiss error"
              >
                ✕
              </button>
            </div>
          )}

          {!loading && !roomError && room && room.status === 'waiting' && (
            <div className="text-center py-6 space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-[#1D4ED8]/30 text-[#93C5FD] border border-[#1D4ED8]/50 mx-auto flex items-center justify-center">
                <Users className="w-7 h-7" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white">Study Room Lobby</h4>
                <p className="text-xs text-[#94A3B8] max-w-md mx-auto mt-1">
                  Share code <strong className="font-mono text-[#93C5FD]">{formattedCode}</strong> with classmates, then start the match.
                </p>
              </div>

              <div className="bg-[#0B1120] p-4 rounded-2xl border border-[#334155] max-w-md mx-auto">
                <div className="text-[11px] font-bold text-[#9AA89D] uppercase tracking-wider mb-3 text-left flex items-center justify-between">
                  <span>Scholars in Room ({(room.participants || []).length})</span>
                  <span className="text-[10px] text-[#60A5FA] font-mono">Live Sync</span>
                </div>
                <div className="space-y-2">
                  {(room.participants || []).map(p => (
                    <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#0F172A] border border-[#334155] text-left">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={resolveSafeAvatar(p.avatar, p.name)}
                          alt={p.name}
                          className="w-8 h-8 rounded-full object-cover border border-[#334155]"
                        />
                        <div>
                          <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                            <span>{p.name}</span>
                            {p.isHost && (
                              <span className="text-[9px] bg-[#1D4ED8]/40 text-[#93C5FD] font-bold px-1.5 py-0.5 rounded">
                                HOST
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-[#9AA89D]">{p.university}</div>
                        </div>
                      </div>
                      <div className="text-xs font-bold text-[#60A5FA] flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Ready</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {isHost ? (
                <button
                  type="button"
                  onClick={handleStartQuiz}
                  disabled={isStarting}
                  className="min-h-[46px] px-6 py-3 bg-[#3B82F6] hover:bg-[#60A5FA] disabled:opacity-50 text-[#0D2117] font-bold rounded-xl text-xs inline-flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isStarting ? 'Starting Match...' : `Start Match (${(room.questions || []).length} Qs) →`}</span>
                </button>
              ) : (
                <div className="text-xs text-[#9AA89D] italic">
                  Waiting for host ({room.hostName}) to start...
                </div>
              )}
            </div>
          )}

          {!loading && !roomError && room && room.status === 'in_progress' && currentQuestion && (
            <div className="space-y-5">
              {/* Question Header & Timer with Lively Sky/Mint Colors */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950 p-3.5 rounded-2xl border border-sky-500/30 gap-2.5 shadow-sm">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-black px-2.5 py-1 bg-teal-400 text-slate-950 rounded-lg shadow-sm">
                    Q {room.currentQuestionIndex + 1} of {room.questions.length}
                  </span>

                  {/* Question Division Category Badges */}
                  {currentQuestion.division === 'clinical' && (
                    <span className="px-2.5 py-1 text-[11px] font-black rounded-lg bg-sky-500/20 text-sky-300 border border-sky-400/30 flex items-center gap-1">
                      🩺 Clinical Question (Vignette)
                    </span>
                  )}
                  {currentQuestion.division === 'basic' && (
                    <span className="px-2.5 py-1 text-[11px] font-black rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                      📗 Basic Question
                    </span>
                  )}
                  {currentQuestion.division === 'obj' && (
                    <span className="px-2.5 py-1 text-[11px] font-black rounded-lg bg-teal-500/20 text-teal-300 border border-teal-400/30 flex items-center gap-1">
                      🎯 OBJ Multiple Choice
                    </span>
                  )}
                  {(currentQuestion.division === 'theory' || currentQuestion.division === 'short_answer') && (
                    <span className="px-2.5 py-1 text-[11px] font-black rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center gap-1">
                      📝 Theory & Short Answer
                    </span>
                  )}
                  {currentQuestion.division === 'identify_object' && (
                    <span className="px-2.5 py-1 text-[11px] font-black rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 flex items-center gap-1">
                      👁️ Spotter: Identify the Object
                    </span>
                  )}

                  <span className="text-xs text-slate-300 hidden md:inline font-medium">
                    {currentQuestion.topicTitle}
                  </span>
                </div>
                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black font-mono self-start sm:self-auto ${
                  timer <= 5 ? 'bg-[#8C4A27] text-white' : 'bg-[#0B1120] text-[#93C5FD] border border-[#1D4ED8]/50'
                }`}>
                  <Clock className="w-3.5 h-3.5" />
                  <span>{timer}s</span>
                </div>
              </div>

              {/* Question Text & Vignette */}
              <div className="space-y-3">
                <h4 className="text-base sm:text-lg font-black text-white leading-snug tracking-tight">
                  {currentQuestion.title}
                </h4>
                {currentQuestion.clinicalVignette && (
                  <div className="p-4 rounded-2xl bg-[#0B1120] border border-[#334155] text-[#CBD5E1] text-xs sm:text-sm leading-relaxed">
                    <strong className="text-[#93C5FD] block mb-1 font-bold">Clinical Vignette:</strong>
                    {currentQuestion.clinicalVignette}
                  </div>
                )}
                <p className="text-xs sm:text-sm text-[#E8E5DC] leading-relaxed font-normal">
                  {currentQuestion.question}
                </p>

                {(currentQuestion.imageUrl || currentQuestion.division === 'identify_object' || (currentQuestion as any).diagramId) && (
                  <div className="relative rounded-2xl overflow-hidden border border-[#1D4ED8]/50 bg-[#0B1120] p-2">
                    <div className="flex items-center justify-between px-3 py-1.5 text-xs text-[#93C5FD] font-bold bg-[#0F172A] rounded-xl mb-2">
                      <span className="flex items-center gap-1.5">
                        <Eye className="w-4 h-4" />
                        Examiner Specimen Exhibit
                      </span>
                      <span className="text-[10px] uppercase font-mono">Spotter</span>
                    </div>
                    <div className="relative rounded-xl overflow-hidden max-h-72 flex items-center justify-center bg-[#18201B]">
                      <img
                        src={
                          currentQuestion.imageUrl
                            ? resolvePublicUrl(currentQuestion.imageUrl)
                            : resolvePublicUrl('/atlas/heart_coronary.jpg')
                        }
                        alt="Pinned Anatomical Specimen"
                        className="w-full h-64 object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent flex items-end p-3">
                        <div className="bg-[#18201B]/95 border border-[#1D4ED8]/60 px-3 py-2 rounded-xl text-white text-xs font-bold">
                          Identify the highlighted anatomical structure above
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Multiple Choice (OBJ) Options */}
              {currentQuestion.options && currentQuestion.options.length > 0 && (
                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    let btnStyle = 'bg-slate-950/60 border-slate-800 hover:border-sky-500/60 text-slate-200';
                    if (hasAnswered) {
                      if (idx === currentQuestion.correctAnswerIndex) {
                        btnStyle = 'bg-emerald-950/80 border-emerald-400 text-emerald-100 font-bold ring-2 ring-emerald-500/40';
                      } else if (idx === selectedOption) {
                        btnStyle = 'bg-rose-950/80 border-rose-500 text-rose-200';
                      } else {
                        btnStyle = 'bg-slate-950/30 border-slate-800/50 text-slate-500 opacity-60';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={hasAnswered || timer <= 0}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full p-3.5 rounded-2xl border text-left text-xs sm:text-sm transition-all flex items-start gap-3 cursor-pointer ${btnStyle}`}
                      >
                        <span className="w-7 h-7 rounded-xl bg-slate-900 border border-slate-700 text-teal-300 font-black flex items-center justify-center shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="flex-1 mt-0.5">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Theory / Short Answer Input Mode */}
              {(!currentQuestion.options || currentQuestion.division === 'theory' || currentQuestion.division === 'short_answer') && (
                <div className="space-y-3 bg-slate-950/60 p-4 rounded-2xl border border-sky-500/40 shadow-sm">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-sky-200">
                      Type your Clinical Hypothesis or Mechanism Explanation:
                    </label>
                    <span className="text-[10px] text-teal-400 font-mono">Theory Question Mode</span>
                  </div>
                  <textarea
                    rows={3}
                    value={theoryAnswer}
                    onChange={e => setTheoryAnswer(e.target.value)}
                    disabled={hasSubmittedTheory || timer <= 0}
                    placeholder="Describe the anatomical relations, enzymatic checkpoints, or clinical reasoning..."
                    className="w-full text-xs p-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400"
                  />
                  {!hasSubmittedTheory ? (
                    <button
                      type="button"
                      onClick={handleTheorySubmit}
                      disabled={!theoryAnswer.trim() || timer <= 0}
                      className="px-5 py-2.5 bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-300 hover:to-emerald-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow cursor-pointer disabled:opacity-40"
                    >
                      Submit Theory Answer & Reveal Model Solution →
                    </button>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/60 text-xs space-y-2">
                      <div className="flex items-center gap-2 font-black text-emerald-300">
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                        <span>Answer Recorded (+{theoryFeedback?.score || 15} Points)</span>
                      </div>
                      {currentQuestion.modelAnswer && (
                        <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 text-slate-200">
                          <strong className="text-teal-300 block mb-1">Standard Model Answer:</strong>
                          {currentQuestion.modelAnswer}
                        </div>
                      )}
                      <div className="text-slate-300 leading-relaxed">
                        {currentQuestion.explanation}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Result Explanation */}
              {hasAnswered && lastAnswerResult && (
                <div className={`p-4 rounded-xl border text-xs space-y-2 animate-fadeIn ${
                  lastAnswerResult.isCorrect ? 'bg-emerald-950/40 border-emerald-800 text-emerald-200' : 'bg-rose-950/40 border-rose-800 text-rose-200'
                }`}>
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {lastAnswerResult.isCorrect ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-300">Correct! Speed Bonus Awarded</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4 text-rose-400" />
                        <span className="text-rose-300">Incorrect</span>
                      </>
                    )}
                  </div>
                  <p className="text-slate-300 leading-relaxed">{lastAnswerResult.explanation}</p>
                </div>
              )}

              {/* Host Next Control */}
              {isHost && (
                <div className="pt-3 flex justify-end">
                  <button
                    type="button"
                    disabled={isAdvancing}
                    onClick={handleNextQuestion}
                    className="min-h-[44px] px-5 py-2.5 bg-[#3B82F6] hover:bg-[#60A5FA] disabled:opacity-50 text-[#0D2117] font-bold rounded-xl text-xs transition-colors shadow flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>
                      {isAdvancing
                        ? 'Loading Next...'
                        : room.currentQuestionIndex < room.questions.length - 1
                        ? 'Next Question →'
                        : 'View Final Leaderboard →'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

          {!loading && !roomError && room && room.status === 'completed' && (
            <div className="text-center py-8 space-y-6">
              <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 mx-auto flex items-center justify-center">
                <Trophy className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-xl font-black text-white">Match Completed!</h4>
                <p className="text-xs text-slate-400 mt-1">Final Leaderboard Results</p>
              </div>

              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 max-w-md mx-auto space-y-2">
                {(room.participants || []).map((p, rank) => (
                  <div key={p.id} className={`flex items-center justify-between p-3 rounded-xl border ${
                    rank === 0 ? 'bg-amber-500/10 border-amber-500/40 text-amber-200' : 'bg-slate-900 border-slate-800 text-slate-200'
                  }`}>
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full font-bold text-xs flex items-center justify-center ${
                        rank === 0 ? 'bg-amber-500 text-slate-950' : rank === 1 ? 'bg-slate-300 text-slate-950' : rank === 2 ? 'bg-amber-700 text-white' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {rank + 1}
                      </span>
                      <img src={resolveSafeAvatar(p.avatar, p.name)} alt={p.name} className="w-8 h-8 rounded-full object-cover border border-[#334155]" />
                      <div className="text-left">
                        <div className="text-xs font-bold text-white">{p.name}</div>
                        <div className="text-[10px] text-slate-400">{p.university}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-black text-teal-400">{p.score} XP</div>
                      <div className="text-[10px] text-slate-400">{p.accuracy}% accuracy</div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={onClose}
                className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Close Room Code
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
