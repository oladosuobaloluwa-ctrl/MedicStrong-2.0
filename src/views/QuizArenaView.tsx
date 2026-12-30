import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { QuizRunner } from '../components/QuizRunner.tsx';
import { INITIAL_SUBJECTS } from '../server/data.ts';
import { Difficulty, FriendChallenge } from '../types/index.ts';
import {
  Radio,
  Swords,
  Sparkles,
  CheckCircle,
  Send,
  Play,
  Building2
} from 'lucide-react';
import { MedicalSchoolsPastQuestionsView } from './MedicalSchoolsPastQuestionsView.tsx';
import { resolveSafeAvatar } from '../utils/avatar.ts';

interface Props {
  initialSubjectId?: string;
  initialTopicId?: string;
  onOpenHostQuiz: () => void;
  onOpenLiveRoom: (code: string) => void;
}

export const QuizArenaView: React.FC<Props> = ({
  initialSubjectId,
  initialTopicId,
  onOpenHostQuiz,
  onOpenLiveRoom
}) => {
  const { user, setShowGoogleLoginModal } = useAuth();
  const [activeTab, setActiveTab] = useState<'practice' | 'past_questions' | 'challenges'>('practice');

  const [subjectId, setSubjectId] = useState<string>(initialSubjectId || INITIAL_SUBJECTS[0].id);
  const [topicId, setTopicId] = useState<string>(initialTopicId || '');
  const [difficulty, setDifficulty] = useState<Difficulty>('hard');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [questionFormat, setQuestionFormat] = useState<'all' | 'mcq' | 'short_answer' | 'essay' | 'image_based'>('all');
  const [quizMode, setQuizMode] = useState<'standard' | 'clinical' | 'mix'>('mix');
  const [isRunningQuiz, setIsRunningQuiz] = useState<boolean>(false);

  const [challenges, setChallenges] = useState<FriendChallenge[]>([]);
  const [opponents, setOpponents] = useState<Array<{ id: string; name: string; university: string }>>([]);
  const [selectedOpponentId, setSelectedOpponentId] = useState<string>('');
  const [challengeSubjectId, setChallengeSubjectId] = useState<string>('subj-anatomy');
  const [challengeDifficulty, setChallengeDifficulty] = useState<Difficulty>('hard');
  const [isSendingChallenge, setIsSendingChallenge] = useState<boolean>(false);
  const [challengeFeedback, setChallengeFeedback] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState<string>('');

  const selectedSubject = INITIAL_SUBJECTS.find(s => s.id === subjectId) || INITIAL_SUBJECTS[0];

  const fetchChallenges = async () => {
    if (!user?.id) {
      setChallenges([]);
      return;
    }
    try {
      const res = await fetch(`/api/challenges?userId=${encodeURIComponent(user.id)}`);
      if (res.ok) {
        const data = await res.json();
        setChallenges(data.challenges || []);
      }
    } catch (err) {
      console.error('Error fetching challenges:', err);
    }
  };

  useEffect(() => {
    fetch('/api/leaderboard')
      .then(r => (r.ok ? r.json() : { leaderboard: [] }))
      .then(data => {
        const peers = (data.leaderboard || []).filter((u: any) => u.id !== user?.id);
        setOpponents(peers);
        if (peers.length > 0) {
          setSelectedOpponentId(prev => (peers.some((p: any) => p.id === prev) ? prev : peers[0].id));
        } else {
          setSelectedOpponentId('');
        }
      })
      .catch(() => {});
  }, [user?.id]);

  useEffect(() => {
    if (initialSubjectId) {
      setSubjectId(initialSubjectId);
    }
    if (initialTopicId !== undefined) {
      setTopicId(initialTopicId);
    }
  }, [initialSubjectId, initialTopicId]);

  useEffect(() => {
    fetchChallenges();
  }, [user]);

  const handleStartPractice = () => {
    setIsRunningQuiz(true);
  };

  const handleSendChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      setShowGoogleLoginModal(true);
      return;
    }
    if (!selectedOpponentId) {
      setChallengeFeedback('No other signed-in classmates yet. Share the app so friends can sign in with Gmail!');
      return;
    }
    setIsSendingChallenge(true);
    setChallengeFeedback(null);
    try {
      const res = await fetch('/api/challenges/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: user.id,
          receiverId: selectedOpponentId,
          subjectId: challengeSubjectId,
          difficulty: challengeDifficulty,
          questionCount: 5
        })
      });

      if (res.ok) {
        await fetchChallenges();
        setChallengeFeedback('Challenge sent to your classmate!');
      } else {
        setChallengeFeedback('Could not send challenge right now. Please try again.');
      }
    } catch (err) {
      console.error('Error sending challenge:', err);
      setChallengeFeedback('Network error while dispatching challenge.');
    } finally {
      setIsSendingChallenge(false);
    }
  };

  if (isRunningQuiz) {
    return (
      <div className="pb-16">
        <QuizRunner
          subjectId={subjectId}
          topicId={topicId || undefined}
          difficulty={difficulty}
          format={questionFormat}
          quizMode={quizMode}
          questionCount={questionCount}
          onBack={() => setIsRunningQuiz(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#334155] pb-4">
        <div>
          <span className="text-[11px] uppercase font-bold text-[#1D4ED8] dark:text-[#60A5FA] tracking-wider">
            Board & Preclinical Practice
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
            Quiz Arena
          </h2>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
            Practice solo, explore school past questions, or challenge study peers.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenHostQuiz}
          className="min-h-[44px] px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Host Live Quiz</span>
        </button>
      </div>

      {/* Scrollable Tabs */}
      <div className="flex items-center gap-1.5 border-b border-[#E2E8F0] dark:border-[#334155] pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('practice')}
          className={`min-h-[44px] px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'practice'
              ? 'bg-[#1D4ED8] text-white'
              : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B]'
          }`}
        >
          Solo Practice
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('past_questions')}
          className={`min-h-[44px] px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'past_questions'
              ? 'bg-[#1D4ED8] text-white'
              : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B]'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Medical Schools Bank</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('challenges')}
          className={`min-h-[44px] px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'challenges'
              ? 'bg-[#1D4ED8] text-white'
              : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B]'
          }`}
        >
          <Swords className="w-3.5 h-3.5" />
          <span>Peer Challenges ({challenges.length})</span>
        </button>
      </div>

      {activeTab === 'past_questions' ? (
        <MedicalSchoolsPastQuestionsView onOpenTopic={() => {}} />
      ) : activeTab === 'practice' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 bg-white dark:bg-[#0F172A] rounded-2xl p-4 sm:p-7 border border-[#E2E8F0] dark:border-[#334155] space-y-6">
            <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">Configure Practice Round</h3>

            {/* Subject Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">Subject</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {INITIAL_SUBJECTS.slice(0, 6).map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSubjectId(s.id);
                      setTopicId('');
                    }}
                    className={`min-h-[56px] p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      subjectId === s.id
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] ring-1 ring-[#1D4ED8]/30'
                        : 'border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#CBD5E1] bg-[#FFFFFF] dark:bg-[#0F172A]'
                    }`}
                  >
                    <div className="font-bold truncate">{s.name}</div>
                    <div className="text-[10px] text-[#475569] dark:text-[#9AA89D] font-normal">
                      {s.topicsCount} topics
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Topic Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                  Topic in {selectedSubject.name}
                </label>
                {topicId && (
                  <span className="text-[11px] font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                    Topic Focus Active
                  </span>
                )}
              </div>
              <select
                value={topicId}
                onChange={e => setTopicId(e.target.value)}
                className="w-full min-h-[46px] text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              >
                <option value="">All Topics in {selectedSubject.name}</option>
                {selectedSubject.topics.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.quizQuestionsCount || 10}+ Qs)
                  </option>
                ))}
              </select>
              {topicId && (
                <div className="p-2.5 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#BFDBFE] dark:border-[#334155] text-[#0F172A] dark:text-[#DBEAFE] text-[11px] flex items-center justify-between gap-2 mt-1">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                    <span>
                      Focused strictly on{' '}
                      <strong>{selectedSubject.topics.find(t => t.id === topicId)?.title || 'Selected Topic'}</strong>.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTopicId('')}
                    className="text-[11px] text-[#1D4ED8] dark:text-[#93C5FD] underline font-bold shrink-0 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {/* Difficulty */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">Difficulty</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDifficulty('simple')}
                  className={`min-h-[60px] p-3.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                    difficulty === 'simple'
                      ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E3A2B] ring-1 ring-[#1D4ED8]/30'
                      : 'border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#0F172A]'
                  }`}
                >
                  <div className="font-bold text-[#1D4ED8] dark:text-[#60A5FA]">Simple (+10 XP)</div>
                  <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5">Foundational recall</p>
                </button>

                <button
                  type="button"
                  onClick={() => setDifficulty('hard')}
                  className={`min-h-[60px] p-3.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                    difficulty === 'hard'
                      ? 'border-[#B45309] bg-[#FEF8EB] dark:bg-[#2B2314] ring-1 ring-[#B45309]/30'
                      : 'border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#0F172A]'
                  }`}
                >
                  <div className="font-bold text-[#B45309] dark:text-[#F59E0B]">Hard (+20 XP)</div>
                  <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5">Mechanisms & pathways</p>
                </button>

                <button
                  type="button"
                  onClick={() => setDifficulty('difficult')}
                  className={`min-h-[60px] p-3.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                    difficulty === 'difficult'
                      ? 'border-[#8C4A27] bg-[#FDF2EE] dark:bg-[#331E18] ring-1 ring-[#8C4A27]/30'
                      : 'border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#0F172A]'
                  }`}
                >
                  <div className="font-bold text-[#8C4A27] dark:text-[#E07A5F]">Difficult (+30 XP)</div>
                  <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5">Clinical vignettes</p>
                </button>
              </div>
            </div>

            {/* Quiz Mode */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">Focus Mode</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'mix', title: 'Mixed', sub: 'Clinical + Recall' },
                  { id: 'clinical', title: 'Clinical', sub: 'Patient Vignettes' },
                  { id: 'standard', title: 'Standard', sub: 'Core Concepts' }
                ].map(m => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setQuizMode(m.id as 'mix' | 'clinical' | 'standard')}
                    className={`min-h-[56px] p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      quizMode === m.id
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] font-bold'
                        : 'border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#0F172A] text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    <div className="font-bold text-[#0F172A] dark:text-[#F1F5F9]">{m.title}</div>
                    <div className="text-[10px] opacity-80">{m.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Question Format */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">Question Format</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'all', title: 'All Formats', sub: 'Mixed Exam' },
                  { id: 'mcq', title: 'MCQ Only', sub: 'Single Best' },
                  { id: 'short_answer', title: 'Short Answer', sub: 'Typed Recall' },
                  { id: 'essay', title: 'Clinical Essay', sub: 'AI Graded' }
                ].map(fmt => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setQuestionFormat(fmt.id as typeof questionFormat)}
                    className={`min-h-[56px] p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      questionFormat === fmt.id
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] font-bold'
                        : 'border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#0F172A] text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    <div className="font-bold text-[#0F172A] dark:text-[#F1F5F9]">{fmt.title}</div>
                    <div className="text-[10px] opacity-80">{fmt.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Question Count */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  Questions ({questionCount})
                </label>
                <span className="text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA]">{questionCount} Qs</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {[5, 10, 20, 30, 40, 50].map(cnt => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`min-h-[44px] py-2 px-1 text-xs font-bold rounded-xl border transition-colors cursor-pointer ${
                      questionCount === cnt
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                        : 'border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#CBD5E1] bg-[#FFFFFF] dark:bg-[#0F172A]'
                    }`}
                  >
                    {cnt} Qs
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-1 bg-[#F8FAFC] dark:bg-[#1E293B] p-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
                <span className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] shrink-0">Custom:</span>
                <input
                  type="range"
                  min="1"
                  max="50"
                  step="1"
                  value={questionCount}
                  onChange={e => setQuestionCount(parseInt(e.target.value, 10))}
                  className="w-full accent-[#1D4ED8] cursor-pointer"
                />
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={questionCount}
                  onChange={e => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val)) setQuestionCount(Math.min(Math.max(val, 1), 50));
                  }}
                  className="w-16 min-h-[38px] px-2 py-1 text-xs font-bold text-center border border-[#CBD5E1] dark:border-[#334155] rounded-lg bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartPractice}
              className="w-full min-h-[50px] py-3.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-extrabold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Practice ({questionCount} Qs)</span>
            </button>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-[#0F172A] text-white rounded-2xl p-5 border border-[#1D4ED8]/50 space-y-3">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#93C5FD]" />
                <h4 className="font-bold text-sm text-white">Join with Quiz Code</h4>
              </div>
              <p className="text-xs text-[#CBD5E1]">Enter an invitation code from your study group:</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. MS48291"
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value)}
                  className="flex-1 min-h-[44px] px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-xs font-mono uppercase text-white placeholder:text-white/50 focus:outline-none focus:border-[#93C5FD]"
                />
                <button
                  type="button"
                  onClick={() => joinCode && onOpenLiveRoom(joinCode.toUpperCase())}
                  className="min-h-[44px] px-4 py-2 bg-[#FAF3E3] hover:bg-white text-[#0F172A] font-bold text-xs rounded-xl cursor-pointer"
                >
                  Join
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 border border-[#E2E8F0] dark:border-[#334155] space-y-3">
              <h4 className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] uppercase tracking-wider">
                XP Scoring Rules
              </h4>
              <ul className="text-xs text-[#475569] dark:text-[#94A3B8] space-y-2">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                  <span>Simple: <strong>+10 XP</strong> · Hard: <strong>+20 XP</strong> · Difficult: <strong>+30 XP</strong></span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F59E0B] shrink-0" />
                  <span>100% Accuracy Bonus: <strong>+50 XP</strong></span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F59E0B] shrink-0" />
                  <span>Daily Streak Preservation: <strong>+40 XP</strong></span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white dark:bg-[#0F172A] rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#334155] space-y-4">
            <div className="flex items-center gap-2">
              <Swords className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <h3 className="font-bold text-base text-[#0F172A] dark:text-[#F1F5F9]">Challenge a Classmate</h3>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Send a 5-question duel to a study partner.
            </p>

            {challengeFeedback && (
              <div className="p-3 rounded-xl bg-[#EFF6FF] dark:bg-[#1E3A2B] border border-[#BFDBFE] dark:border-[#334155] text-[#0F172A] dark:text-[#DBEAFE] text-xs font-bold flex items-center justify-between gap-2">
                <span>{challengeFeedback}</span>
                <button
                  type="button"
                  onClick={() => setChallengeFeedback(null)}
                  className="font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            <form onSubmit={handleSendChallenge} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">
                  Opponent
                </label>
                <select
                  value={selectedOpponentId}
                  onChange={e => setSelectedOpponentId(e.target.value)}
                  disabled={opponents.length === 0}
                  className="w-full min-h-[44px] text-xs px-3 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] disabled:opacity-60"
                >
                  {opponents.length === 0 ? (
                    <option value="">No other signed-in classmates yet</option>
                  ) : (
                    opponents.map(u => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.university})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">
                  Subject
                </label>
                <select
                  value={challengeSubjectId}
                  onChange={e => setChallengeSubjectId(e.target.value)}
                  className="w-full min-h-[44px] text-xs px-3 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  {INITIAL_SUBJECTS.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">
                  Difficulty
                </label>
                <select
                  value={challengeDifficulty}
                  onChange={e => setChallengeDifficulty(e.target.value as Difficulty)}
                  className="w-full min-h-[44px] text-xs px-3 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  <option value="simple">Simple</option>
                  <option value="hard">Hard</option>
                  <option value="difficult">Difficult</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isSendingChallenge}
                className="w-full min-h-[46px] py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSendingChallenge ? 'Sending...' : 'Send Challenge'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
              Active Challenges ({challenges.length})
            </h3>

            {challenges.length === 0 ? (
              <div className="p-10 bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] text-center text-xs text-[#475569] dark:text-[#94A3B8]">
                No active challenges. Send one to a classmate!
              </div>
            ) : (
              <div className="space-y-3">
                {challenges.map(chal => {
                  const isReceiver = chal.receiverId === user?.id;
                  const opponentName = isReceiver ? chal.senderName : chal.receiverName;
                  const opponentAvatar = resolveSafeAvatar(
                    isReceiver ? chal.senderAvatar : chal.receiverAvatar,
                    opponentName
                  );
                  return (
                    <div
                      key={chal.id}
                      className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={opponentAvatar}
                          alt={opponentName}
                          className="w-11 h-11 rounded-full object-cover border border-[#E2E8F0] dark:border-[#334155]"
                        />
                        <div>
                          <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                            {isReceiver ? `${chal.senderName} challenged you` : `Challenge to ${chal.receiverName}`}
                          </div>
                          <div className="text-[11px] text-[#1D4ED8] dark:text-[#60A5FA] font-medium">
                            {chal.subjectName} · {chal.difficulty.toUpperCase()} · 5 Questions
                          </div>
                          <div className="text-[10px] text-[#475569] dark:text-[#9AA89D]">{chal.senderUniversity}</div>
                        </div>
                      </div>

                      {isReceiver && chal.status === 'pending' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSubjectId(chal.subjectId);
                            setDifficulty(chal.difficulty);
                            setIsRunningQuiz(true);
                          }}
                          className="min-h-[44px] px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs rounded-xl shrink-0 cursor-pointer"
                        >
                          Accept →
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-[#B45309] dark:text-[#F59E0B]">
                          Awaiting Result
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
