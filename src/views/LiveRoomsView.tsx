import React, { useState, useEffect } from 'react';
import {
  Radio,
  Plus,
  Users,
  Clock,
  Video,
  Mic,
  ShieldAlert,
  ArrowRight,
  History,
  CheckCircle2,
  KeyRound,
  RefreshCw
} from 'lucide-react';

interface LiveRoomSummary {
  id: string;
  code: string;
  title: string;
  subjectId: string;
  topicId: string;
  difficulty: string;
  hostId: string;
  hostName: string;
  status: 'waiting' | 'in_progress' | 'completed';
  participantCount: number;
  questionCount: number;
  timePerQuestion: number;
  startedAt: number | null;
}

interface LiveKitStatus {
  configured: boolean;
  missingVars: string[];
  recordingPolicy: string;
}

interface Props {
  onOpenHostQuiz: () => void;
  onOpenLiveRoom: (code: string) => void;
}

export const LiveRoomsView: React.FC<Props> = ({ onOpenHostQuiz, onOpenLiveRoom }) => {
  const [activeRooms, setActiveRooms] = useState<LiveRoomSummary[]>([]);
  const [historyRooms, setHistoryRooms] = useState<LiveRoomSummary[]>([]);
  const [liveKitStatus, setLiveKitStatus] = useState<LiveKitStatus | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchRoomData = async () => {
    try {
      setIsLoading(true);
      const [roomsRes, lkRes] = await Promise.all([
        fetch('/api/live-rooms'),
        fetch('/api/livekit/status')
      ]);
      if (roomsRes.ok) {
        const data = await roomsRes.json();
        setActiveRooms(data.activeRooms || []);
        setHistoryRooms(data.historyRooms || []);
      }
      if (lkRes.ok) {
        const lk = await lkRes.json();
        setLiveKitStatus(lk);
      }
    } catch (err) {
      console.warn('[LiveRooms] Could not load rooms:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchRoomData();
  }, []);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = joinCode.trim().toUpperCase();
    if (!clean) return;
    onOpenLiveRoom(clean);
    setJoinCode('');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header & Primary Room Actions */}
      <section className="bg-[#0F172A] text-white rounded-2xl p-5 sm:p-7 border border-[#1E293B] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#93C5FD]">
            <Radio className="w-4 h-4" />
            <span>MedicStrong Live Rooms · Collaborative Study &amp; Quiz Arena</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Study Together in Real-Time Academic Rooms
          </h1>
          <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
            Host group revision competitions, invite classmates by room code, and review live scoreboards and explanations together.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto shrink-0">
          <form onSubmit={handleJoinSubmit} className="flex gap-2 flex-1 sm:flex-initial">
            <input
              type="text"
              value={joinCode}
              onChange={e => setJoinCode(e.target.value)}
              placeholder="Room Code (e.g. MS48291)"
              className="flex-1 sm:w-48 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1E293B] border border-[#334155] text-xs font-mono uppercase text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
            />
            <button
              type="submit"
              disabled={!joinCode.trim()}
              className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-[#F8FAFC] disabled:opacity-40 text-[#0F172A] text-xs font-bold cursor-pointer transition-colors"
            >
              Join
            </button>
          </form>

          <button
            type="button"
            onClick={onOpenHostQuiz}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Live Room</span>
          </button>
        </div>
      </section>

      {/* LiveKit Audio / Video Readiness & Consent Policy Card */}
      <section className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              liveKitStatus?.configured
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                : 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA]'
            }`}
          >
            {liveKitStatus?.configured ? <Video className="w-5 h-5" /> : <KeyRound className="w-5 h-5" />}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                LiveKit Voice &amp; Video Infrastructure
              </h2>
              <span className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                {liveKitStatus?.configured ? '· Credentials Active' : '· Keys Pending'}
              </span>
            </div>
            {liveKitStatus?.configured ? (
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Server-side LiveKit room tokens are enabled. Audio and video streams never record automatically without explicit participant consent.
              </p>
            ) : (
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                Live collaborative quiz rooms, live leaderboards, and room codes work immediately. To activate LiveKit audio/video tracks, add{' '}
                <code className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#F1F5F9] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#E2E8F0]">
                  {(liveKitStatus?.missingVars || ['LIVEKIT_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET']).join(', ')}
                </code>{' '}
                to server secrets. Recording is disabled by default and requires explicit consent.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#475569] dark:text-[#94A3B8] shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <Mic className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
            Server Tokens
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-[#D97706]" />
            Consent Policy
          </span>
        </div>
      </section>

      {/* Active Public Rooms */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Active Study Rooms
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Live rooms currently open for verified medical students
            </p>
          </div>
          <button
            type="button"
            onClick={() => void fetchRoomData()}
            className="min-h-[40px] px-3 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] hover:bg-white dark:hover:bg-[#0F172A] text-xs font-semibold text-[#475569] dark:text-[#94A3B8] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {isLoading ? (
          <div className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-8 text-center text-xs text-[#475569] dark:text-[#94A3B8]">
            Loading live study rooms...
          </div>
        ) : activeRooms.length === 0 ? (
          <div className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-8 text-center space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center mx-auto">
              <Radio className="w-5 h-5" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                No live rooms in progress right now
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Start a study room for Brachial Plexus revision, Cardiovascular Physiology, or MBBS Past Questions and share the 7-character code with classmates.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenHostQuiz}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Host a Study Room</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeRooms.map(room => (
              <div
                key={room.code}
                className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8] rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                      {room.code}
                    </span>
                    <span className="text-[#16A34A] dark:text-[#4ADE80] font-semibold">
                      {room.status === 'in_progress' ? 'Live Now' : 'Waiting Lobby'}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] line-clamp-2">
                    {room.title}
                  </h3>
                  <div className="text-xs text-[#475569] dark:text-[#94A3B8] flex flex-wrap items-center gap-2 tabular-nums">
                    <span>Host: {room.hostName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {room.participantCount}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {room.questionCount} Qs
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenLiveRoom(room.code)}
                  className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <span>Enter Room</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Room History */}
      {historyRooms.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
            <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Recent Completed Sessions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {historyRooms.map(room => (
              <button
                key={room.code}
                type="button"
                onClick={() => onOpenLiveRoom(room.code)}
                className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8] rounded-2xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
                    <span className="font-mono font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                      {room.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#16A34A] dark:text-[#4ADE80] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Completed
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    {room.title}
                  </div>
                  <div className="text-xs text-[#475569] dark:text-[#94A3B8] tabular-nums">
                    Host: {room.hostName} · {room.participantCount} participants · {room.questionCount} questions
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
