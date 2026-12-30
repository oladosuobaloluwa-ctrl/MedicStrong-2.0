import React, { useState, useEffect } from 'react';
import { Search, X, BookOpen, Layers, HelpCircle, Users, Activity, ChevronRight } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectTopic: (topicId: string) => void;
  onSelectSubject: (subjectId: string) => void;
}

export const GlobalSearchModal: React.FC<Props> = ({ isOpen, onClose, onSelectTopic, onSelectSubject }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{
    subjects: any[];
    topics: any[];
    questions: any[];
    diagrams: any[];
    students: any[];
  }>({
    subjects: [],
    topics: [],
    questions: [],
    diagrams: [],
    students: []
  });
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen || !trimmed) {
      setResults({ subjects: [], topics: [], questions: [], diagrams: [], students: [] });
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    const timer = setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      const url = `/api/search?q=${encodeURIComponent(trimmed)}`;

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const res = await fetch(url, { signal: controller.signal });
          if (cancelled) return;
          if (!res.ok) {
            throw new Error(`Search failed (${res.status})`);
          }
          const data = await res.json();
          if (!cancelled && data?.results) {
            setResults(data.results);
          }
          return;
        } catch (err: any) {
          if (cancelled || err?.name === 'AbortError') return;
          if (attempt === 0) {
            await new Promise(resolve => setTimeout(resolve, 350));
            if (cancelled) return;
            continue;
          }
          setSearchError('Search is temporarily unavailable. Please check your connection and retry.');
        } finally {
          if (!cancelled) {
            setIsSearching(false);
          }
        }
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen, retryCount]);

  // Keyboard shortcut listener for ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalResults =
    results.subjects.length +
    results.topics.length +
    results.questions.length +
    results.diagrams.length +
    results.students.length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[75vh]">
        {/* Search Bar Input */}
        <div className="p-4 border-b border-slate-200 flex items-center gap-3 bg-slate-50/50">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            type="text"
            autoFocus
            placeholder="Search anatomy, brachial plexus, ECG, questions, classmates..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm focus:outline-none text-slate-900 placeholder:text-slate-400"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono font-medium text-slate-400 bg-slate-200 rounded">
            ESC
          </kbd>
        </div>

        {/* Results Area */}
        <div className="p-4 overflow-y-auto space-y-5 flex-1">
          {searchError && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span>{searchError}</span>
              <button
                type="button"
                onClick={() => setRetryCount(c => c + 1)}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#1D4ED8] text-white font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {query && totalResults === 0 && !isSearching && !searchError && (
            <div className="text-center py-10 text-slate-500 text-xs">
              No medical results found for "{query}". Try "Brachial plexus", "Heart", "Nephron", or "Glycolysis".
            </div>
          )}

          {!query && (
            <div className="py-6 text-center text-slate-400 text-xs space-y-2">
              <p>Type keywords to search across the entire preclinical curriculum.</p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {['Brachial Plexus', 'Coronary Arteries', 'Nephron', 'Hyperkalemia', 'PFK-1'].map(tag => (
                  <button
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="px-2.5 py-1 rounded bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-700 text-xs transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Subjects */}
          {results.subjects.length > 0 && (
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-teal-600" />
                Subjects
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {results.subjects.map(s => (
                  <button
                    key={s.id}
                    onClick={() => {
                      onSelectSubject(s.id);
                      onClose();
                    }}
                    className="p-3 text-left rounded-xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/30 transition-all flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">{s.name}</div>
                      <div className="text-[11px] text-slate-500">{s.topicsCount} core topics</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Topics */}
          {results.topics.length > 0 && (
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-teal-600" />
                Topics ({results.topics.length})
              </div>
              <div className="space-y-1.5">
                {results.topics.map(t => (
                  <button
                    key={t.id}
                    onClick={() => {
                      onSelectTopic(t.id);
                      onClose();
                    }}
                    className="w-full p-2.5 text-left rounded-lg hover:bg-slate-100 transition-colors flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900 group-hover:text-teal-700">
                        {t.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {t.subjectName} · {t.estimatedMinutes} min study
                      </div>
                    </div>
                    <span className="text-[10px] text-teal-600 font-medium">Study Topic →</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Diagrams */}
          {results.diagrams.length > 0 && (
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-blue-600" />
                Medical Diagrams
              </div>
              <div className="space-y-1.5">
                {results.diagrams.map(d => (
                  <div key={d.id} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{d.title}</div>
                      <div className="text-[11px] text-slate-500">{d.labels.length} labeled structures</div>
                    </div>
                    <span className="text-[10px] font-semibold text-blue-600">Interactive Model</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Board Questions */}
          {results.questions.length > 0 && (
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                Board Questions & Clinical Vignettes ({results.questions.length})
              </div>
              <div className="space-y-2">
                {results.questions.map(q => (
                  <div key={q.id} className="p-3 rounded-lg border border-slate-200 hover:border-slate-300 text-left">
                    <div className="text-xs font-bold text-slate-900">{q.title}</div>
                    <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">{q.question}</p>
                    <div className="text-[10px] text-teal-700 font-medium mt-1">
                      {q.topicTitle} · {q.difficulty.toUpperCase()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Students */}
          {results.students.length > 0 && (
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#1D4ED8]" />
                Classmates & Scholars
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {results.students.map(u => (
                  <div key={u.id} className="p-2.5 rounded-xl border border-slate-200 flex items-center gap-3">
                    <img src={u.avatar} alt={u.name} className="w-9 h-9 rounded-full object-cover" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{u.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">{u.university}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-teal-700">{u.xp} XP</div>
                      <div className="text-[10px] text-slate-400">Rank #{u.rank}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
