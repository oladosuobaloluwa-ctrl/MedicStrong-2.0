import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { X, Radio, Clock, Layers, CheckCircle, Copy, Sparkles, BookOpen, Stethoscope, Target, Eye, FileText, Check, AlertTriangle } from 'lucide-react';
import { Difficulty, QuestionDivision } from '../types/index.ts';
import { dbFirestore, doc, setDoc, sanitizeForFirestore } from '../services/firebaseFirestore.ts';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onRoomCreated: (code: string) => void;
}

export const HostQuizModal: React.FC<Props> = ({ isOpen, onClose, onRoomCreated }) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('Preclinical Grand Rounds Showdown');
  const [subjectId, setSubjectId] = useState('all');
  const [difficulty, setDifficulty] = useState<Difficulty>('hard');
  const [questionsCount, setQuestionsCount] = useState<number>(20);
  const [timePerQuestion, setTimePerQuestion] = useState(20);
  const [selectedDivision, setSelectedDivision] = useState<QuestionDivision | 'all'>('all');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdRoomCode, setCreatedRoomCode] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCreatedRoomCode(null);
      setCreateError(null);
      setCopied(false);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleHost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      setCreateError('Please sign in with your Gmail account before hosting a live quiz room.');
      return;
    }
    setIsSubmitting(true);
    setCreateError(null);
    try {
      const res = await fetch('/api/quiz-room/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostId: user.id,
          hostName: user.name,
          title: title.trim() || 'Preclinical Grand Rounds Showdown',
          subjectId: subjectId === 'all' ? undefined : subjectId,
          difficulty,
          timePerQuestion,
          questionsCount,
          questionType: selectedDivision
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.code || !data?.room) {
        setCreateError(data?.error || `Could not create live room (HTTP ${res.status}). Please retry.`);
        return;
      }

      setCreatedRoomCode(data.code);
      // Best-effort Firestore real-time sync (sanitized so undefined fields never fail)
      try {
        const docRef = doc(dbFirestore, 'activeQuizSession', data.code);
        await setDoc(docRef, sanitizeForFirestore(data.room));
      } catch (fbErr) {
        console.warn('[LiveRoom] Firestore sync skipped (server sync remains active):', fbErr);
      }
    } catch (err: any) {
      setCreateError(err?.message || 'Network error while creating the live room. Please retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyCode = async () => {
    if (!createdRoomCode) return;
    try {
      await navigator.clipboard.writeText(createdRoomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement('textarea');
      el.value = createdRoomCode;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } finally {
        document.body.removeChild(el);
      }
    }
  };

  const divisions = [
    { id: 'all', label: 'All Question Types', desc: 'Balanced USMLE / MBBS mix of basic recall, clinical vignettes, and theory', icon: Sparkles, color: 'sky' },
    { id: 'basic', label: 'Basic Questions', desc: 'Foundational anatomy osteology, physiological pathways, and definitions', icon: BookOpen, color: 'emerald' },
    { id: 'clinical', label: 'Clinical Questions', desc: 'Patient vignettes with vital signs, physical examination, and lab values', icon: Stethoscope, color: 'blue' },
    { id: 'obj', label: 'OBJ Questions', desc: 'Strict multiple-choice objective questions with clinical distractors', icon: Target, color: 'teal' },
    { id: 'identify_object', label: 'Identify the Object', desc: 'Visual anatomy spotter: identify pinned nerves, bones, and arteries', icon: Eye, color: 'cyan' },
    { id: 'theory', label: 'Theory & Short Answer', desc: 'Pathophysiological mechanism recall and short answer questions', icon: FileText, color: 'indigo' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#F8FAFC] rounded-3xl max-w-xl w-full shadow-2xl border border-[#E2E8F0] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Natural Forest Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#1E3A8A] via-[#1D4ED8] to-[#2563EB] text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 text-white flex items-center justify-center shadow-inner">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-lg text-white tracking-tight flex items-center gap-2">
                Host Live Quiz Competition
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg bg-white/20 text-white">
                  Multiplayer
                </span>
              </h3>
              <p className="text-xs text-[#DBEAFE] font-medium">Configure question bank, question types, and invite classmates</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/25 text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {createdRoomCode ? (
          <div className="p-8 text-center space-y-6 overflow-y-auto">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <CheckCircle className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h4 className="text-2xl font-black text-slate-900">Quiz Arena Generated!</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Your medical peers can enter this 7-character code to join the live synchronized battle:
              </p>
            </div>

            <div className="p-5 bg-gradient-to-br from-sky-50 via-white to-emerald-50 rounded-2xl border-2 border-sky-200 flex items-center justify-between shadow-sm">
              <div className="text-left">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600">Quiz Room Code</span>
                <div className="font-mono text-3xl font-black tracking-widest text-slate-900">
                  {createdRoomCode}
                </div>
              </div>
              <button
                onClick={copyCode}
                className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied to Clipboard!' : 'Copy Code'}</span>
              </button>
            </div>

            <div className="bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0] text-xs text-slate-600 text-left space-y-1">
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                Live Synchronization Ready
              </div>
              <p className="text-[11px] text-slate-500">
                Loaded <strong>{questionsCount} questions</strong> · Mode: <strong>{divisions.find(d => d.id === selectedDivision)?.label}</strong>.
              </p>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                onClick={() => {
                  onClose();
                  onRoomCreated(createdRoomCode);
                }}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black rounded-2xl text-sm transition-all shadow-lg shadow-emerald-500/20 cursor-pointer active:scale-98"
              >
                Launch Competition Lobby →
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleHost} className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
            {createError && (
              <div className="p-3.5 rounded-2xl bg-[#FDF2EE] border border-[#E6B8A6] text-[#8C4A27] text-xs font-semibold flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-snug">{createError}</span>
              </div>
            )}
            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Quiz Session Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Preclinical Grand Rounds Blitz"
                className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 bg-slate-50/50"
              />
            </div>

            {/* Question Type / Division Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-[#1D4ED8]" />
                  Select Question Division & Types
                </label>
                <span className="text-[11px] text-[#1D4ED8] font-bold">Divided Categories</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {divisions.map(div => {
                  const Icon = div.icon;
                  const isSelected = selectedDivision === div.id;
                  return (
                    <button
                      key={div.id}
                      type="button"
                      onClick={() => setSelectedDivision(div.id as any)}
                      className={`p-3 min-h-[52px] rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                        isSelected
                          ? 'border-[#1D4ED8] bg-[#EFF6FF] ring-2 ring-[#1D4ED8]/30 shadow-sm'
                          : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-[#1D4ED8] text-white shadow-sm' : 'bg-[#F8FAFC] text-slate-600'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                          {div.label}
                          {isSelected && <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-[#1D4ED8] text-white font-bold">Active</span>}
                        </div>
                        <div className="text-[10px] text-slate-500 leading-snug line-clamp-2 mt-0.5">
                          {div.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Number of Questions Selector (Alot of questions) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-emerald-600" />
                  Amount of Questions (Choose Volume)
                </label>
                <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {questionsCount} Questions Selected
                </span>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                {[5, 10, 15, 20, 25, 30, 40, 50, 75, 100].map(cnt => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionsCount(cnt)}
                    className={`py-2 text-xs font-black rounded-xl border transition-all cursor-pointer ${
                      questionsCount === cnt
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-400/50 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>

              {/* Slider for custom volume */}
              <div className="pt-1 flex items-center gap-3">
                <span className="text-[11px] text-slate-400 font-bold">Min: 5</span>
                <input
                  type="range"
                  min="5"
                  max="100"
                  step="5"
                  value={questionsCount}
                  onChange={e => setQuestionsCount(parseInt(e.target.value, 10))}
                  className="flex-1 accent-emerald-500 cursor-pointer"
                />
                <span className="text-[11px] text-emerald-700 font-bold">Max: 100 Qs</span>
              </div>
            </div>

            {/* Subject, Difficulty & Time per Question */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  Subject Scope
                </label>
                <select
                  value={subjectId}
                  onChange={e => setSubjectId(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white text-slate-900"
                >
                  <option value="all">🌟 All Preclinical Subjects</option>
                  <option value="subj-anatomy">Anatomy & Osteology</option>
                  <option value="subj-physiology">Physiology</option>
                  <option value="subj-biochemistry">Biochemistry</option>
                  <option value="subj-pharmacology">Pharmacology</option>
                  <option value="subj-pathology">Pathology</option>
                  <option value="subj-histology">Histology</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={e => setDifficulty(e.target.value as Difficulty)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white text-slate-900"
                >
                  <option value="simple">🟢 Year 1 (Foundational)</option>
                  <option value="hard">🟡 Board Exam (High-Yield)</option>
                  <option value="difficult">🔴 Extreme (Distinction)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  Pace / Timer
                </label>
                <select
                  value={timePerQuestion}
                  onChange={e => setTimePerQuestion(parseInt(e.target.value, 10))}
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white text-slate-900"
                >
                  <option value={15}>15s (Blitz)</option>
                  <option value={20}>20s (Standard)</option>
                  <option value={30}>30s (Deliberate)</option>
                  <option value={45}>45s (Clinical Vignette)</option>
                  <option value={60}>60s (Theory)</option>
                </select>
              </div>
            </div>

            {/* Footer Submit Buttons */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Real-time Firestore snapshot sync enabled
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-3 min-h-[44px] text-xs font-black text-white bg-[#1D4ED8] hover:bg-[#1E3A8A] rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Generating Room...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Live Room ({questionsCount} Qs)</span>
                      <span>→</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
