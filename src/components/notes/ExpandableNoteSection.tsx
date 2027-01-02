import React from 'react';
import { Bookmark, ChevronDown } from 'lucide-react';

interface Props {
  id: string;
  sectionNumber?: string | number;
  domainLabel?: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  isExpanded: boolean;
  onToggleExpand: () => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  accent?: 'default' | 'clinical' | 'amber' | 'rose';
  children: React.ReactNode;
}

export const ExpandableNoteSection: React.FC<Props> = ({
  id,
  sectionNumber,
  domainLabel,
  title,
  subtitle,
  icon,
  isExpanded,
  onToggleExpand,
  isBookmarked = false,
  onToggleBookmark,
  accent = 'default',
  children
}) => {
  const containerBorder =
    accent === 'rose'
      ? 'border-rose-200 dark:border-rose-900/60'
      : accent === 'amber'
      ? 'border-amber-200 dark:border-amber-900/60'
      : 'border-[#E2E8F0] dark:border-[#1E293B]';

  const badgeSurface =
    accent === 'rose'
      ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
      : accent === 'amber'
      ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
      : 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA]';

  return (
    <section
      id={id}
      className={`scroll-mt-24 bg-white dark:bg-[#0F172A] rounded-2xl border ${containerBorder} transition-colors overflow-hidden`}
    >
      <div className="flex items-stretch justify-between gap-2 px-4 sm:px-6 py-3.5 sm:py-4">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="flex-1 min-w-0 min-h-[44px] flex items-center gap-3 text-left cursor-pointer group"
        >
          {(icon || sectionNumber !== undefined) && (
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-mono text-xs font-extrabold ${badgeSurface}`}
            >
              {icon || sectionNumber}
            </div>
          )}
          <div className="min-w-0 flex-1">
            {domainLabel && (
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                {domainLabel}
              </div>
            )}
            <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#1D4ED8] dark:group-hover:text-[#60A5FA] transition-colors leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5 line-clamp-1">
                {subtitle}
              </p>
            )}
          </div>
          <ChevronDown
            className={`w-5 h-5 text-[#64748B] dark:text-[#94A3B8] shrink-0 transition-transform duration-200 ${
              isExpanded ? 'rotate-180 text-[#1D4ED8] dark:text-[#60A5FA]' : ''
            }`}
          />
        </button>

        {onToggleBookmark && (
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={isBookmarked ? `Remove bookmark for ${title}` : `Bookmark ${title}`}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark section'}
            className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              isBookmarked
                ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA]'
                : 'text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {isExpanded && (
        <div className="px-4 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-5">
          {children}
        </div>
      )}
    </section>
  );
};
