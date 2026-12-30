import React, { useState, useRef, useEffect } from 'react';
import { NIGERIAN_UNIVERSITIES, NigerianUniversity } from '../data/nigerianUniversities.ts';
import { Search, Building2, Check, Stethoscope, ChevronDown, MapPin } from 'lucide-react';

interface Props {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  theme?: 'light' | 'dark';
  required?: boolean;
}

export const NigerianUniversitySelect: React.FC<Props> = ({
  value,
  onChange,
  placeholder = 'Select or type your Nigerian University...',
  theme = 'light',
  required = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState(value);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'federal' | 'state' | 'private' | 'medical'>('medical');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearch(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = NIGERIAN_UNIVERSITIES.filter(u => {
    if (categoryFilter === 'federal' && u.category !== 'federal') return false;
    if (categoryFilter === 'state' && u.category !== 'state') return false;
    if (categoryFilter === 'private' && u.category !== 'private') return false;
    if (categoryFilter === 'medical' && !u.hasMedicalSchool) return false;

    if (!search || !search.trim()) return true;
    const term = search.toLowerCase().trim();
    return (
      u.name.toLowerCase().includes(term) ||
      u.shortName.toLowerCase().includes(term) ||
      u.state.toLowerCase().includes(term) ||
      (u.medicalCollegeName && u.medicalCollegeName.toLowerCase().includes(term))
    );
  });

  const handleSelect = (uni: NigerianUniversity) => {
    const chosenName = uni.medicalCollegeName ? `${uni.name} (${uni.shortName})` : uni.name;
    onChange(chosenName);
    setSearch(chosenName);
    setIsOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    onChange(val);
    if (!isOpen) setIsOpen(true);
  };

  const isDark = theme === 'dark';

  return (
    <div className="relative w-full" ref={containerRef}>
      <div className="relative flex items-center">
        <Building2
          className={`absolute left-3 w-4 h-4 pointer-events-none ${
            isDark ? 'text-teal-400' : 'text-slate-400'
          }`}
        />
        <input
          type="text"
          value={search}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          required={required}
          className={`w-full pl-9 pr-9 py-2.5 text-xs rounded-xl transition-all outline-none ${
            isDark
              ? 'bg-slate-800/90 border border-slate-700 text-white placeholder-slate-500 focus:border-teal-400 focus:ring-1 focus:ring-teal-400'
              : 'bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 shadow-xs'
          }`}
        />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="absolute right-2.5 p-1 rounded hover:bg-slate-500/10 transition-colors"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''} ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          />
        </button>
      </div>

      {isOpen && (
        <div
          className={`absolute z-50 left-0 right-0 mt-1.5 rounded-2xl shadow-2xl border overflow-hidden animate-fadeIn ${
            isDark
              ? 'bg-slate-900 border-slate-700 text-slate-200'
              : 'bg-white border-slate-200 text-slate-800'
          }`}
        >
          {/* Category Filter Pills */}
          <div
            className={`p-2 border-b flex items-center gap-1 overflow-x-auto text-[10px] font-bold ${
              isDark ? 'border-slate-800 bg-slate-950/70' : 'border-slate-100 bg-slate-50'
            }`}
          >
            <button
              type="button"
              onClick={() => setCategoryFilter('medical')}
              className={`px-2.5 py-1 rounded-lg shrink-0 flex items-center gap-1 transition-all ${
                categoryFilter === 'medical'
                  ? 'bg-teal-500 text-slate-950 font-black shadow-xs'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Stethoscope className="w-3 h-3" />
              <span>Colleges of Medicine ({NIGERIAN_UNIVERSITIES.filter(u => u.hasMedicalSchool).length})</span>
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('federal')}
              className={`px-2 py-1 rounded-lg shrink-0 transition-all ${
                categoryFilter === 'federal'
                  ? 'bg-teal-500 text-slate-950 font-black'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Federal ({NIGERIAN_UNIVERSITIES.filter(u => u.category === 'federal').length})
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('state')}
              className={`px-2 py-1 rounded-lg shrink-0 transition-all ${
                categoryFilter === 'state'
                  ? 'bg-teal-500 text-slate-950 font-black'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              State ({NIGERIAN_UNIVERSITIES.filter(u => u.category === 'state').length})
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('private')}
              className={`px-2 py-1 rounded-lg shrink-0 transition-all ${
                categoryFilter === 'private'
                  ? 'bg-teal-500 text-slate-950 font-black'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Private ({NIGERIAN_UNIVERSITIES.filter(u => u.category === 'private').length})
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-2 py-1 rounded-lg shrink-0 transition-all ${
                categoryFilter === 'all'
                  ? 'bg-teal-500 text-slate-950 font-black'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Universities ({NIGERIAN_UNIVERSITIES.length})
            </button>
          </div>

          {/* Quick Info text */}
          <div
            className={`px-3 py-1.5 text-[10px] flex items-center justify-between border-b ${
              isDark ? 'bg-slate-900/60 border-slate-800 text-slate-400' : 'bg-slate-50/80 border-slate-100 text-slate-500'
            }`}
          >
            <span>Showing {filtered.length} Nigerian Universities</span>
            <span className="italic">Type freely if not listed</span>
          </div>

          {/* Dropdown List */}
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100/10">
            {filtered.length === 0 ? (
              <div className="p-4 text-center">
                <p className="text-xs text-slate-400">No preset found matching "{search}"</p>
                <p className="text-[10px] text-teal-400 font-bold mt-1">
                  Using custom entry: "{search}"
                </p>
              </div>
            ) : (
              filtered.map(uni => {
                const isSelected =
                  value === uni.name ||
                  value === `${uni.name} (${uni.shortName})` ||
                  value.toLowerCase() === uni.name.toLowerCase();

                return (
                  <button
                    key={uni.id}
                    type="button"
                    onClick={() => handleSelect(uni)}
                    className={`w-full text-left px-3.5 py-2.5 transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? isDark
                          ? 'bg-teal-950/70 text-teal-200'
                          : 'bg-teal-50 text-teal-950'
                        : isDark
                        ? 'hover:bg-slate-800 text-slate-200'
                        : 'hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold truncate">{uni.name}</span>
                        <span
                          className={`text-[9px] uppercase px-1.5 py-0.2 rounded font-extrabold shrink-0 ${
                            uni.category === 'federal'
                              ? isDark
                                ? 'bg-blue-950 text-blue-300 border border-blue-800'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                              : uni.category === 'state'
                              ? isDark
                                ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                              : isDark
                              ? 'bg-[#2D2118] text-[#E5B89F] border border-[#8C4A27]'
                              : 'bg-[#FBF2EB] text-[#8C4A27] border border-[#8C4A27]/30'
                          }`}
                        >
                          {uni.category}
                        </span>
                        {uni.hasMedicalSchool && (
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded font-black flex items-center gap-0.5 shrink-0 ${
                              isDark
                                ? 'bg-teal-950 text-teal-300 border border-teal-800'
                                : 'bg-teal-50 text-teal-800 border border-teal-200'
                            }`}
                          >
                            <Stethoscope className="w-2.5 h-2.5" />
                            <span>MBBS</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 mt-0.5 text-[10px] text-slate-400">
                        <span className="font-mono text-teal-400 font-bold">{uni.shortName}</span>
                        <span className="flex items-center gap-0.5">
                          <MapPin className="w-2.5 h-2.5" />
                          <span>{uni.state} State</span>
                        </span>
                        {uni.medicalCollegeName && (
                          <span className="truncate italic hidden sm:inline">{uni.medicalCollegeName}</span>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <Check className="w-4 h-4 text-teal-500 shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
