import React, { useState } from 'react';
import { X, Sparkles, Brain, BookOpen, Layers, Zap, CheckCircle, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { apiUrl, isStaticOnlyHost } from '../utils/api.ts';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCardsGenerated: (newCards: any[]) => void;
}

export const AiFlashcardGeneratorModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onCardsGenerated
}) => {
  const [topicOrConcept, setTopicOrConcept] = useState('');
  const [subjectName, setSubjectName] = useState('Anatomy');
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState('Board-Yield');
  const [focusStyle, setFocusStyle] = useState('Board Vignettes & Clinical Presentations');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const quickInspirations = [
    { topic: 'Brachial Plexus Lesions & Deformities', subject: 'Anatomy' },
    { topic: 'Renal Countercurrent Multiplier & Diuretics', subject: 'Physiology' },
    { topic: 'Coronary Artery Syndromes (LAD / RCA / LCx)', subject: 'Anatomy' },
    { topic: 'Autonomic Receptor Couplings (Gq, Gs, Gi)', subject: 'Pharmacology' },
    { topic: 'Necrosis Morphology: Coagulative vs Liquefactive', subject: 'Pathology' },
    { topic: 'Hyperkalemia vs Hypokalemia ECG Changes', subject: 'Physiology' },
    { topic: 'Rate-Limiting Enzymes of Glycolysis & TCA', subject: 'Medical Biochemistry' }
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicOrConcept.trim()) return;

    if (isStaticOnlyHost()) {
      setError(
        'Live Gemini AI flashcard generation requires a Node backend (Render or AI Studio with GEMINI_API_KEY). You can create custom flashcards manually or review all preloaded decks offline.'
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(apiUrl('/api/flashcards/ai-generate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicOrConcept: topicOrConcept.trim(),
          subjectName,
          count,
          difficulty,
          focusStyle
        })
      });

      if (res.ok) {
        const data = await res.json();
        onCardsGenerated(data.flashcards || []);
        confetti({
          particleCount: 70,
          spread: 70,
          origin: { y: 0.6 }
        });
        onClose();
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(errData.message || errData.error || 'Failed to generate flashcards. Please try again.');
      }
    } catch (err: any) {
      console.error('Error generating flashcards:', err);
      setError('Connection error with MedicStrong AI generation engine.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#F8FAFC] dark:bg-[#0F172A] rounded-3xl max-w-xl w-full shadow-2xl border border-[#E2E8F0] dark:border-[#2C3A31] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-6 bg-[#0F172A] text-white relative">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 text-slate-300 hover:text-white transition-colors p-2 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-7 h-7 rounded-lg bg-[#1D4ED8]/40 text-[#93C5FD] border border-[#3B82F6]/40 flex items-center justify-center text-xs font-bold">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-xs uppercase font-extrabold tracking-wider text-[#93C5FD]">
              AI-Powered Flashcard Studio
            </span>
          </div>

          <h3 className="text-xl font-black tracking-tight text-white">
            Generate Preclinical Flashcard Deck
          </h3>
          <p className="text-xs text-[#DBEAFE] mt-1 max-w-md">
            Input any preclinical concept, symptom cluster, or anatomical region to generate verified active-recall question cards.
          </p>
        </div>

        {/* Content Form */}
        <form onSubmit={handleGenerate} className="p-6 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 bg-red-50 text-red-800 text-xs rounded-xl border border-red-200">
              {error}
            </div>
          )}

          {/* Topic or Concept Input */}
          <div>
            <label className="block text-xs font-bold text-slate-900 mb-1">
              Medical Topic, Structure, or Pathway
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Brachial Plexus roots and Erb-Duchenne vs Klumpke palsy"
              value={topicOrConcept}
              onChange={e => setTopicOrConcept(e.target.value)}
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 placeholder:text-slate-400 bg-white"
            />
          </div>

          {/* Inspiration Chips */}
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
              High-Yield Suggestions:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {quickInspirations.map((item, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => {
                    setTopicOrConcept(item.topic);
                    setSubjectName(item.subject);
                  }}
                  className="px-2.5 py-1 text-[11px] rounded-lg bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800 hover:border-teal-300 border border-slate-200 transition-colors text-left cursor-pointer"
                >
                  {item.topic}
                </button>
              ))}
            </div>
          </div>

          {/* Subject & Difficulty Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-teal-600" />
                Target Discipline
              </label>
              <select
                value={subjectName}
                onChange={e => setSubjectName(e.target.value)}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="Anatomy">Anatomy (Gross & Neuroanatomy)</option>
                <option value="Physiology">Physiology (Cardiovascular, Renal, Respiratory)</option>
                <option value="Medical Biochemistry">Medical Biochemistry & Metabolism</option>
                <option value="Pharmacology">Pharmacology & Autonomics</option>
                <option value="Pathology">Pathology & Cellular Injury</option>
                <option value="Histology">Histology & Tissue Ultrastructure</option>
                <option value="Embryology">Embryology & Pharyngeal Arches</option>
                <option value="Microbiology">Microbiology & Antimicrobial Resistance</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-900 mb-1">
                Difficulty Standard
              </label>
              <select
                value={difficulty}
                onChange={e => setDifficulty(e.target.value)}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="Foundational">🟢 Foundational (Definitions & Relations)</option>
                <option value="Board-Yield">🟡 Board-Yield (USMLE / Finals Focus)</option>
                <option value="Advanced Clinical">🔴 Advanced Clinical Vignettes</option>
              </select>
            </div>
          </div>

          {/* Focus Style */}
          <div>
            <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 mb-1 flex items-center gap-1.5">
              <Brain className="w-3.5 h-3.5 text-[#1D4ED8]" />
              Card Pedagogical Style
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                'Board Vignettes & Clinical Presentations',
                'Mechanisms of Action & Pathways',
                'Anatomical Relations & Innervations',
                'Rapid Recall & High-Yield Mnemonics'
              ].map(st => (
                <button
                  type="button"
                  key={st}
                  onClick={() => setFocusStyle(st)}
                  className={`p-2.5 rounded-xl border text-left font-medium transition-all cursor-pointer ${
                    focusStyle === st
                      ? 'border-teal-500 bg-teal-50 text-teal-950 ring-1 ring-teal-500'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-900 mb-1">
              Number of Flashcards
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[3, 5, 8, 10].map(cnt => (
                <button
                  type="button"
                  key={cnt}
                  onClick={() => setCount(cnt)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                    count === cnt
                      ? 'border-teal-500 bg-teal-500 text-slate-950 font-black shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cnt} Cards
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !topicOrConcept.trim()}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
                  <span>Synthesizing Academic Cards...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                  <span>Generate Deck ({count} Cards)</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
