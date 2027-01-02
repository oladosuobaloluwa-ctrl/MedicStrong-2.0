import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { INITIAL_SUBJECTS, INITIAL_ACHIEVEMENTS } from '../server/data.ts';

const ThreeDAnatomyAtlas = lazy(() =>
  import('../components/ThreeDAnatomyAtlas.tsx').then(m => ({ default: m.ThreeDAnatomyAtlas }))
);
import {
  ArrowRight,
  HelpCircle,
  Clock,
  CheckCircle,
  Award,
  FileText,
  Layers,
  BookOpen,
  Bookmark
} from 'lucide-react';
import { useStudyBookmarks } from '../utils/studyBookmarks.ts';

interface Props {
  onSelectTopic: (topicId: string) => void;
  onOpenQuizArena: (params?: { subjectId?: string; topicId?: string }) => void;
  selectedSubjectId?: string | null;
  onNavigateTab?: (tab: string) => void;
  onOpenAi?: (prompt?: string, topicTitle?: string) => void;
  initialSubView?: 'curriculum' | 'atlas';
}

export const SubjectsView: React.FC<Props> = ({
  onSelectTopic,
  onOpenQuizArena,
  selectedSubjectId,
  onNavigateTab,
  onOpenAi,
  initialSubView = 'curriculum'
}) => {
  const { user } = useAuth();
  const { isTopicBookmarked, toggleTopicBookmark, bookmarkedTopicIds } = useStudyBookmarks(user?.id);
  const [viewMode, setViewMode] = useState<'curriculum' | 'atlas'>(initialSubView);
  const [activeSubjectId, setActiveSubjectId] = useState<string>(
    selectedSubjectId || INITIAL_SUBJECTS[0].id
  );
  const [searchFilter, setSearchFilter] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  useEffect(() => {
    setViewMode(initialSubView);
  }, [initialSubView]);

  const activeSubject = INITIAL_SUBJECTS.find(s => s.id === activeSubjectId) || INITIAL_SUBJECTS[0];

  const filteredTopics = activeSubject.topics.filter(t => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      t.summary.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesBookmark = !onlyBookmarked || isTopicBookmarked(t.id);
    return matchesSearch && matchesBookmark;
  });

  return (
    <div className="space-y-5 pb-20 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#1E293B] pb-4">
        <div>
          <span className="text-[11px] uppercase font-bold text-[#1D4ED8] dark:text-[#60A5FA] tracking-wider">
            Learning Management System
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
            {viewMode === 'atlas' ? 'Interactive 3D Anatomical Atlas' : 'Core Medical Disciplines'}
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] mt-0.5">
            {viewMode === 'atlas'
              ? 'Pinch to zoom, orbit anterior/posterior views, and tap any muscle, bone, or nerve to inspect.'
              : 'Anatomy, Physiology, and Biochemistry modules with labeled diagrams, OINA plates, and clinical correlates.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto">
          <div className="flex items-center p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B]">
            <button
              type="button"
              onClick={() => setViewMode('curriculum')}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                viewMode === 'curriculum'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Syllabus</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('atlas')}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                viewMode === 'atlas'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>3D Atlas</span>
            </button>
          </div>

          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('files')}
              className="min-h-[42px] px-4 py-2 bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] font-bold text-xs rounded-xl border border-[#DBEAFE] dark:border-[#334155] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>My Files</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenQuizArena({ subjectId: activeSubject.id })}
            className="min-h-[42px] px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Quiz {activeSubject.name}</span>
          </button>
        </div>
      </div>

      {viewMode === 'atlas' ? (
        <Suspense
          fallback={
            <div className="min-h-[420px] rounded-3xl bg-[#0F172A] border border-[#1E293B] flex flex-col items-center justify-center text-white">
              <div className="w-8 h-8 border-3 border-[#60A5FA] border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-xs font-semibold text-[#93C5FD]">Loading 3D Anatomical Atlas...</p>
            </div>
          }
        >
          <ThreeDAnatomyAtlas onOpenAi={onOpenAi} />
        </Suspense>
      ) : (
        <>
          {/* Horizontal Subject Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {INITIAL_SUBJECTS.map(subj => {
              const isSelected = subj.id === activeSubjectId;
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => setActiveSubjectId(subj.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-colors shrink-0 flex items-center gap-2 cursor-pointer border ${
                    isSelected
                      ? 'bg-[#0F172A] dark:bg-[#1D4ED8] text-white border-[#0F172A] dark:border-[#1D4ED8]'
                      : 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F8FAFC] border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8]'
                  }`}
                >
                  <span>{subj.name}</span>
                  <span
                    className={`text-[10px] font-mono ${
                      isSelected ? 'text-[#93C5FD]' : 'text-[#64748B] dark:text-[#94A3B8]'
                    }`}
                  >
                    {subj.topicsCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Subject Overview Card */}
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#1E293B] flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA]">{activeSubject.code}</span>
                <span className="text-[#64748B]">·</span>
                <span className="text-[#475569] dark:text-[#94A3B8] font-medium">
                  {activeSubject.topicsCount} Core Topics
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {activeSubject.name}
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] max-w-2xl leading-relaxed">
                {activeSubject.description}
              </p>
              {activeSubject.name.toLowerCase().includes('anatomy') && (
                <button
                  type="button"
                  onClick={() => setViewMode('atlas')}
                  className="mt-2 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Launch 3D Muscular, Skeletal &amp; Nervous Atlas →</span>
                </button>
              )}
            </div>

            {(() => {
              const subjectBadge = INITIAL_ACHIEVEMENTS.find(a => a.subjectId === activeSubject.id);
              const completedCount = (user?.completedTopicIds || []).filter(id =>
                activeSubject.topics.some(t => t.id === id)
              ).length;
              const isMastered = completedCount === activeSubject.topicsCount && activeSubject.topicsCount > 0;
              const isBadgeUnlocked = isMastered || (subjectBadge && user?.achievements?.includes(subjectBadge.id));

              return (
                <div className="p-4 bg-[#F8FAFC] dark:bg-[#0B1120] rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] w-full md:w-auto md:min-w-[250px] space-y-2.5">
                  {subjectBadge && (
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0] dark:border-[#1E293B]">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            isBadgeUnlocked
                              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'bg-[#E2E8F0] dark:bg-[#1E293B] text-[#64748B]'
                          }`}
                        >
                          <Award className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-[10px] font-black uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                            {subjectBadge.title}
                          </div>
                          <div className="text-[10px] text-[#1D4ED8] dark:text-[#60A5FA] font-bold">
                            +{subjectBadge.xpReward} XP Milestone
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-extrabold text-[#1D4ED8] dark:text-[#60A5FA]">
                        {isBadgeUnlocked ? 'Unlocked' : 'Active'}
                      </span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#475569] dark:text-[#94A3B8] font-medium">Completion</span>
                      <span className="font-bold text-[#1D4ED8] dark:text-[#60A5FA] font-mono tabular-nums">
                        {completedCount} / {activeSubject.topicsCount}
                      </span>
                    </div>
                    <div className="w-full bg-[#E2E8F0] dark:bg-[#1E293B] h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-[#1D4ED8] dark:bg-[#3B82F6] h-full rounded-full transition-all duration-300"
                        style={{ width: `${(completedCount / Math.max(1, activeSubject.topicsCount)) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <h4 className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
                Topics ({filteredTopics.length})
              </h4>
              <button
                type="button"
                onClick={() => setOnlyBookmarked(v => !v)}
                className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer transition-colors ${
                  onlyBookmarked
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : 'bg-white dark:bg-[#0F172A] text-[#475569] dark:text-[#94A3B8] border-[#E2E8F0] dark:border-[#1E293B]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${onlyBookmarked ? 'fill-current' : ''}`} />
                <span>Bookmarked ({bookmarkedTopicIds.length})</span>
              </button>
            </div>
            <input
              type="text"
              placeholder="Filter topics..."
              value={searchFilter}
              onChange={e => setSearchFilter(e.target.value)}
              className="w-full sm:max-w-xs min-h-[42px] px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] dark:border-[#334155] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F8FAFC]"
            />
          </div>

          {/* Topic Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTopics.map((topic, index) => {
              const isCompleted = user?.completedTopicIds.includes(topic.id);
              const isInProgress = user?.inProgressTopicIds.includes(topic.id);

              return (
                <div
                  key={topic.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between bg-white dark:bg-[#0F172A] ${
                    isCompleted
                      ? 'border-[#1D4ED8]/50 dark:border-[#3B82F6]/40'
                      : 'border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] flex items-center justify-center font-bold text-xs font-mono">
                          {index + 1}
                        </span>
                        <span className="font-semibold text-[#475569] dark:text-[#94A3B8] flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {topic.estimatedMinutes} mins
                        </span>
                      </div>

                      <span
                        className={`text-[11px] font-bold capitalize ${
                          topic.difficulty === 'difficult'
                            ? 'text-red-600 dark:text-red-400'
                            : topic.difficulty === 'hard'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-[#1D4ED8] dark:text-[#60A5FA]'
                        }`}
                      >
                        {topic.difficulty}
                      </span>
                    </div>

                    <div>
                      <h4
                        onClick={() => onSelectTopic(topic.id)}
                        className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
                      >
                        {topic.title}
                      </h4>
                      <p className="text-xs text-[#475569] dark:text-[#94A3B8] line-clamp-2 mt-1 leading-relaxed">
                        {topic.summary}
                      </p>
                    </div>

                    <div className="space-y-1 pt-1">
                      {topic.learningObjectives.slice(0, 2).map((obj, i) => (
                        <div key={i} className="flex items-start gap-1.5 text-[11px] text-[#475569] dark:text-[#94A3B8]">
                          <CheckCircle className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{obj}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between">
                    <div className="text-xs">
                      {isCompleted ? (
                        <span className="text-[#1D4ED8] dark:text-[#60A5FA] font-bold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Completed
                        </span>
                      ) : isInProgress ? (
                        <span className="text-amber-600 dark:text-amber-400 font-semibold">In Progress</span>
                      ) : (
                        <span className="text-[#64748B] dark:text-[#94A3B8]">Not started</span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleTopicBookmark(topic.id)}
                        aria-label={isTopicBookmarked(topic.id) ? 'Remove bookmark' : 'Bookmark chapter'}
                        className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl cursor-pointer transition-colors ${
                          isTopicBookmarked(topic.id)
                            ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA]'
                            : 'text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]'
                        }`}
                        title={isTopicBookmarked(topic.id) ? 'Remove bookmark' : 'Bookmark chapter'}
                      >
                        <Bookmark className={`w-4 h-4 ${isTopicBookmarked(topic.id) ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenQuizArena({ subjectId: activeSubject.id, topicId: topic.id })}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#475569] dark:text-[#94A3B8] hover:text-[#1D4ED8] dark:hover:text-white hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B] rounded-xl cursor-pointer"
                        title="Take Topic Quiz"
                      >
                        <HelpCircle className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectTopic(topic.id)}
                        className="min-h-[40px] px-4 py-1.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <span>Study</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
