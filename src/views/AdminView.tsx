import React, { useState, useEffect } from 'react';
import { Shield, Plus, CheckCircle } from 'lucide-react';
import { INITIAL_SUBJECTS } from '../server/data.ts';

export const AdminView: React.FC = () => {
  const [stats, setStats] = useState({
    totalUsers: 8,
    totalQuestions: 8,
    totalQuizzesTaken: 186,
    activeLiveRooms: 1,
    officialQuestions: 8,
    userContributedQuestions: 0
  });

  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('subj-anatomy');
  const [topicTitle, setTopicTitle] = useState('Brachial Plexus');
  const [questionText, setQuestionText] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [pearl, setPearl] = useState('');
  const [difficulty, setDifficulty] = useState<'simple' | 'hard' | 'difficult'>('hard');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/admin/stats');
        if (res.ok) setStats(await res.json());
      } catch (err) {
        console.error('Error fetching admin stats:', err);
      }
    };
    fetchStats();
  }, []);

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText || !opt0 || !opt1) return;
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/admin/questions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title || 'Clinical Scenario Question',
          subjectId,
          topicTitle,
          question: questionText,
          options: [opt0, opt1, opt2, opt3].filter(Boolean),
          correctAnswerIndex: correctIdx,
          explanation,
          clinicalPearl: pearl,
          difficulty,
          isOfficial: true
        })
      });

      if (res.ok) {
        setSuccessMessage(true);
        setTitle('');
        setQuestionText('');
        setOpt0('');
        setOpt1('');
        setOpt2('');
        setOpt3('');
        setExplanation('');
        setPearl('');
        setTimeout(() => setSuccessMessage(false), 3000);
      }
    } catch (err) {
      console.error('Error creating question:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 pb-20 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 border-b border-[#E2E8F0] dark:border-[#334155] pb-4">
        <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] uppercase font-bold text-[#1D4ED8] dark:text-[#60A5FA] tracking-wider">
            Faculty & Question Bank
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
            Admin Dashboard
          </h2>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
            Publish official questions and inspect curriculum bank metrics.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { val: stats.totalUsers, label: 'Medical Scholars', cls: 'text-[#0F172A] dark:text-[#F1F5F9]' },
          { val: stats.totalQuestions, label: 'Total Questions', cls: 'text-[#1D4ED8] dark:text-[#60A5FA]' },
          { val: stats.officialQuestions, label: 'Official Items', cls: 'text-[#B45309] dark:text-[#F59E0B]' },
          { val: stats.activeLiveRooms, label: 'Live Rooms', cls: 'text-[#8C4A27] dark:text-[#E07A5F]' }
        ].map((item, idx) => (
          <div
            key={idx}
            className="p-4 bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] text-center"
          >
            <div className={`text-2xl font-black ${item.cls}`}>{item.val}</div>
            <div className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mt-1">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 sm:p-8 border border-[#E2E8F0] dark:border-[#334155] space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
            <span>Publish Board Question</span>
          </h3>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
            Faculty Verified
          </span>
        </div>

        {successMessage && (
          <div className="p-3 bg-[#EFF6FF] dark:bg-[#1E3A2B] text-[#0F172A] dark:text-[#DBEAFE] text-xs rounded-xl flex items-center gap-2 font-semibold">
            <CheckCircle className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
            <span>Official question published to Question Bank!</span>
          </div>
        )}

        <form onSubmit={handleCreateQuestion} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">Subject</label>
              <select
                value={subjectId}
                onChange={e => setSubjectId(e.target.value)}
                className="w-full min-h-[44px] text-xs px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9]"
              >
                {INITIAL_SUBJECTS.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">Topic</label>
              <input
                type="text"
                value={topicTitle}
                onChange={e => setTopicTitle(e.target.value)}
                placeholder="e.g. Brachial Plexus"
                className="w-full min-h-[44px] text-xs px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={e => setDifficulty(e.target.value as 'simple' | 'hard' | 'difficult')}
                className="w-full min-h-[44px] text-xs px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9]"
              >
                <option value="simple">Simple</option>
                <option value="hard">Hard</option>
                <option value="difficult">Difficult</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">Question Stem</label>
            <textarea
              rows={3}
              required
              value={questionText}
              onChange={e => setQuestionText(e.target.value)}
              placeholder="Write the clinical scenario or question prompt..."
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Options (mark correct option)
            </label>
            {[
              { val: opt0, set: setOpt0, idx: 0, label: 'Option A' },
              { val: opt1, set: setOpt1, idx: 1, label: 'Option B' },
              { val: opt2, set: setOpt2, idx: 2, label: 'Option C' },
              { val: opt3, set: setOpt3, idx: 3, label: 'Option D' }
            ].map(o => (
              <div key={o.idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correctAnswer"
                  checked={correctIdx === o.idx}
                  onChange={() => setCorrectIdx(o.idx)}
                  className="w-4 h-4 accent-[#1D4ED8]"
                />
                <input
                  type="text"
                  placeholder={o.label}
                  value={o.val}
                  onChange={e => o.set(e.target.value)}
                  className="flex-1 min-h-[42px] text-xs px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9]"
                />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">Explanation</label>
            <textarea
              rows={2}
              value={explanation}
              onChange={e => setExplanation(e.target.value)}
              placeholder="Explain why the correct answer is right..."
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">Clinical Pearl</label>
            <input
              type="text"
              value={pearl}
              onChange={e => setPearl(e.target.value)}
              placeholder="Key clinical or exam takeaway..."
              className="w-full min-h-[42px] text-xs px-3.5 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="min-h-[46px] px-6 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? 'Publishing...' : 'Publish to Question Bank'}
          </button>
        </form>
      </div>
    </div>
  );
};
