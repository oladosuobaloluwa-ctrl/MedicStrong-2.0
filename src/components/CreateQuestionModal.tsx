import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  X,
  Upload,
  Link as LinkIcon,
  Image as ImageIcon,
  CheckCircle,
  Plus,
  Trash2,
  Sparkles,
  HelpCircle,
  BookOpen
} from 'lucide-react';
import { INITIAL_SUBJECTS } from '../server/data.ts';
import { QuestionType, Difficulty } from '../types/index.ts';
import confetti from 'canvas-confetti';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultSubjectId?: string;
  defaultTopicId?: string;
  onQuestionCreated?: (question: any) => void;
}

export const CreateQuestionModal: React.FC<Props> = ({
  isOpen,
  onClose,
  defaultSubjectId,
  defaultTopicId,
  onQuestionCreated
}) => {
  const { user, awardXp } = useAuth();

  const [subjectId, setSubjectId] = useState(defaultSubjectId || INITIAL_SUBJECTS[0].id);
  const selectedSubject = INITIAL_SUBJECTS.find(s => s.id === subjectId) || INITIAL_SUBJECTS[0];

  const [topicId, setTopicId] = useState(defaultTopicId || selectedSubject.topics[0]?.id || '');
  const [questionType, setQuestionType] = useState<QuestionType>('mcq');
  const [title, setTitle] = useState('');
  const [clinicalVignette, setClinicalVignette] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('hard');

  // Image state
  const [hasImage, setHasImage] = useState(false);
  const [imageSource, setImageSource] = useState<'upload' | 'url'>('upload');
  const [imageUrl, setImageUrl] = useState('');
  const [imageCaption, setImageCaption] = useState('');

  // MCQ state
  const [options, setOptions] = useState<string[]>([
    'First diagnostic choice',
    'Second differential',
    'Third distractor option',
    'Fourth distractor option'
  ]);
  const [correctOptionIdx, setCorrectOptionIdx] = useState(0);

  // SAQ state
  const [keywords, setKeywords] = useState('radial nerve, midshaft humerus, spiral groove');
  const [modelAnswer, setModelAnswer] = useState('');

  // Explanation
  const [explanation, setExplanation] = useState('');
  const [clinicalPearl, setClinicalPearl] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select an image file (JPEG, PNG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(reader.result as string);
      setHasImage(true);
      if (!imageCaption) {
        setImageCaption(`Figure: High-yield ${selectedSubject.name} clinical finding`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleOptionChange = (index: number, val: string) => {
    const updated = [...options];
    updated[index] = val;
    setOptions(updated);
  };

  const handleAddOption = () => {
    if (options.length < 6) {
      setOptions([...options, `Option ${String.fromCharCode(65 + options.length)}`]);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      const updated = options.filter((_, i) => i !== index);
      setOptions(updated);
      if (correctOptionIdx >= updated.length) {
        setCorrectOptionIdx(0);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) {
      setErrorMessage('Please enter the question text.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const activeTopic = selectedSubject.topics.find(t => t.id === topicId);
    const keywordsList = keywords
      .split(',')
      .map(k => k.trim())
      .filter(Boolean);

    try {
      const res = await fetch('/api/questions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          title: title.trim() || 'Clinical Review Question',
          subjectId,
          topicId,
          topicTitle: activeTopic?.title || selectedSubject.name,
          type: questionType,
          question: questionText.trim(),
          clinicalVignette: clinicalVignette.trim() || undefined,
          options: (questionType === 'mcq' || questionType === 'image_based' || questionType === 'clinical_vignette') ? options : undefined,
          correctAnswerIndex: correctOptionIdx,
          shortAnswerKeywords: questionType === 'short_answer' ? keywordsList : undefined,
          modelAnswer: modelAnswer.trim() || undefined,
          imageUrl: hasImage && imageUrl ? imageUrl : undefined,
          imageCaption: hasImage && imageCaption ? imageCaption.trim() : undefined,
          explanation: explanation.trim() || 'Underlying preclinical mechanism and board explanation.',
          clinicalPearl: clinicalPearl.trim() || 'High-yield examination takeaway.',
          difficulty
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create question');
      }

      const data = await res.json();
      if (user?.id) {
        await awardXp(Number(data.xpAwarded) || 35, {
          actionLabel: 'save your question creation XP'
        });
      }
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });

      if (onQuestionCreated) {
        onQuestionCreated(data.question);
      }
      onClose();
    } catch (err: any) {
      console.error('Error creating question:', err);
      setErrorMessage(err.message || 'Failed to save question.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-900 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Contribute Preclinical Question</h3>
              <p className="text-xs text-slate-500">
                Add an objective, short answer, or image-based board item (+35 XP reward)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {errorMessage && (
            <div className="p-3 bg-red-50 text-red-800 text-xs rounded-xl border border-red-200">
              {errorMessage}
            </div>
          )}

          {/* Subject & Topic Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Subject Discipline *</label>
              <select
                value={subjectId}
                onChange={e => {
                  setSubjectId(e.target.value);
                  const subj = INITIAL_SUBJECTS.find(s => s.id === e.target.value);
                  if (subj && subj.topics.length > 0) {
                    setTopicId(subj.topics[0].id);
                  }
                }}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
              >
                {INITIAL_SUBJECTS.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Curriculum Topic</label>
              <select
                value={topicId}
                onChange={e => setTopicId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
              >
                {selectedSubject.topics.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Question Type Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Question Format</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'mcq', label: 'Objectives (MCQ)', sub: 'Single Best Answer' },
                { id: 'short_answer', label: 'Short Answer (SAQ)', sub: 'Keyword Recall' },
                { id: 'essay', label: 'Clinical Essay', sub: 'Long Answer / Rubric' },
                { id: 'image_based', label: 'Image Identification', sub: 'Spot Diagnosis' }
              ].map(fmt => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => {
                    setQuestionType(fmt.id as any);
                    if (fmt.id === 'image_based') setHasImage(true);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    questionType === fmt.id
                      ? 'border-teal-500 bg-teal-50/70 text-teal-900 ring-2 ring-teal-500/20 font-bold'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold">{fmt.label}</div>
                  <div className="text-[10px] text-slate-500">{fmt.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Clinical Vignette (Optional) */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">
              Clinical Vignette Scenario <span className="text-slate-400 font-normal">(Optional case stem)</span>
            </label>
            <textarea
              placeholder="e.g. A 28-year-old medical student presents to the clinic with severe wrist pain following a fall onto an outstretched hand..."
              rows={2}
              value={clinicalVignette}
              onChange={e => setClinicalVignette(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
            />
          </div>

          {/* Main Question Stem */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">Question Prompt *</label>
            <input
              type="text"
              placeholder="e.g. Which anatomical carpal bone is most commonly fractured, risking avascular necrosis?"
              value={questionText}
              onChange={e => setQuestionText(e.target.value)}
              required
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* MEDICAL IMAGE SECTION */}
          <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/60 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasImage}
                  onChange={e => setHasImage(e.target.checked)}
                  className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                />
                <span className="flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5 text-teal-700" />
                  <span>Attach Medical Image / Exhibit to Question</span>
                </span>
              </label>

              {hasImage && (
                <div className="flex gap-1 text-[11px] font-semibold bg-white p-0.5 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setImageSource('upload')}
                    className={`px-2 py-0.5 rounded ${imageSource === 'upload' ? 'bg-teal-50 text-teal-800 font-bold' : 'text-slate-500'}`}
                  >
                    File Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageSource('url')}
                    className={`px-2 py-0.5 rounded ${imageSource === 'url' ? 'bg-teal-50 text-teal-800 font-bold' : 'text-slate-500'}`}
                  >
                    Image URL
                  </button>
                </div>
              )}
            </div>

            {hasImage && (
              <div className="space-y-2 pt-1 animate-fadeIn">
                {imageSource === 'upload' ? (
                  <div className="border border-dashed border-slate-300 rounded-xl p-3 bg-white text-center">
                    <input
                      type="file"
                      id="qImageFileInput"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                    <label htmlFor="qImageFileInput" className="cursor-pointer flex items-center justify-center gap-2 text-xs font-semibold text-teal-700">
                      <Upload className="w-4 h-4" />
                      <span>{imageUrl ? 'Change Attached Image' : 'Select Histology / Radiology / ECG Image'}</span>
                    </label>
                  </div>
                ) : (
                  <input
                    type="url"
                    placeholder="https://example.com/medical-imaging.jpg"
                    value={imageUrl}
                    onChange={e => setImageUrl(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                  />
                )}

                {imageUrl && (
                  <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-slate-200">
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="w-16 h-16 object-cover rounded-lg border border-slate-200"
                    />
                    <div className="flex-1 space-y-1">
                      <input
                        type="text"
                        placeholder="Image Caption (e.g. Figure 1: Plain PA wrist radiograph)"
                        value={imageCaption}
                        onChange={e => setImageCaption(e.target.value)}
                        className="w-full px-2.5 py-1 text-xs rounded-lg border border-slate-200"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImageUrl('');
                          setHasImage(false);
                        }}
                        className="text-[11px] text-red-600 hover:underline"
                      >
                        Remove Image
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* FORMAT-SPECIFIC INPUTS */}
          {/* MCQ Options */}
          {(questionType === 'mcq' || questionType === 'image_based' || questionType === 'clinical_vignette') && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700">
                  Multiple Choice Options (Select radio for Correct Answer) *
                </label>
                {options.length < 6 && (
                  <button
                    type="button"
                    onClick={handleAddOption}
                    className="text-xs text-teal-700 font-bold hover:underline"
                  >
                    + Add Option
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <label className="flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 text-xs font-bold text-slate-700 shrink-0 cursor-pointer">
                      <input
                        type="radio"
                        name="correctOptionRadio"
                        checked={correctOptionIdx === i}
                        onChange={() => setCorrectOptionIdx(i)}
                        className="mr-1 text-teal-600 focus:ring-teal-500 cursor-pointer"
                      />
                      <span>{String.fromCharCode(65 + i)}</span>
                    </label>
                    <input
                      type="text"
                      value={opt}
                      onChange={e => handleOptionChange(i, e.target.value)}
                      required
                      placeholder={`Option ${String.fromCharCode(65 + i)}`}
                      className={`flex-1 px-3 py-1.5 text-xs rounded-xl border ${
                        correctOptionIdx === i ? 'border-teal-500 bg-teal-50/30 font-semibold' : 'border-slate-300'
                      }`}
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(i)}
                        className="p-1 text-slate-400 hover:text-red-500"
                        title="Remove option"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SAQ Keywords */}
          {questionType === 'short_answer' && (
            <div className="space-y-2">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">
                  Accepted Keywords & Synonyms * (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Scaphoid, Navicular carpal bone, Scaphoid bone"
                  value={keywords}
                  onChange={e => setKeywords(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <div className="text-[11px] text-slate-400">
                  Answers matching any of these terms will automatically be awarded full points.
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Official Model Answer</label>
                <input
                  type="text"
                  placeholder="e.g. Scaphoid bone (anatomical snuffbox tenderness)"
                  value={modelAnswer}
                  onChange={e => setModelAnswer(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          )}

          {/* Essay Model Answer */}
          {questionType === 'essay' && (
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                Model Clinical Essay Answer & Grading Rubric *
              </label>
              <textarea
                placeholder="Detailed model explanation covering pathogenesis, diagnostic workup, and pharmacotherapy..."
                rows={3}
                value={modelAnswer}
                onChange={e => setModelAnswer(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
              />
            </div>
          )}

          {/* Explanation & Clinical Pearl */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Detailed Explanation</label>
              <textarea
                placeholder="Why the correct answer is right and why the other options are incorrect..."
                rows={2}
                value={explanation}
                onChange={e => setExplanation(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">High-Yield Clinical Pearl</label>
              <textarea
                placeholder="High-yield board examination takeaway fact or mnemonic..."
                rows={2}
                value={clinicalPearl}
                onChange={e => setClinicalPearl(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
              />
            </div>
          </div>

          {/* Difficulty */}
          <div className="flex items-center gap-3 pt-1">
            <label className="text-xs font-bold text-slate-700">Difficulty:</label>
            <div className="flex gap-2">
              {(['simple', 'hard', 'difficult'] as Difficulty[]).map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                    difficulty === d
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Footer CTA */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <div className="text-[11px] text-teal-700 font-semibold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>+35 XP will be added to your profile immediately!</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !questionText.trim()}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Publishing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Publish Question</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
