import React, { useState } from 'react';
import { Bookmark, List, ChevronDown, ChevronsUpDown } from 'lucide-react';

export interface TocItem {
  id: string;
  label: string;
  domain?: string;
  children?: Array<{ id: string; label: string }>;
}

interface Props {
  items: TocItem[];
  onJumpTo: (sectionId: string, parentSectionId?: string) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  bookmarkedIds: string[];
}

export const TopicTableOfContents: React.FC<Props> = ({
  items,
  onJumpTo,
  onExpandAll,
  onCollapseAll,
  bookmarkedIds
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  if (items.length === 0) return null;

  return (
    <>
      {/* Mobile / Tablet Compact Accordion TOC */}
      <div className="xl:hidden rounded-2xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(v => !v)}
          aria-expanded={mobileOpen}
          className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <List className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
              Table of Contents
            </span>
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8] font-mono">
              · {items.length} sections
            </span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-[#64748B] transition-transform ${mobileOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {mobileOpen && (
          <div className="px-4 pb-4 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onExpandAll}
                className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] text-xs font-bold cursor-pointer"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={onCollapseAll}
                className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-[#475569] dark:text-[#94A3B8] text-xs font-bold cursor-pointer"
              >
                Collapse All
              </button>
            </div>

            <nav aria-label="Chapter Table of Contents" className="space-y-1 max-h-72 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div key={item.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      onJumpTo(item.id);
                      setMobileOpen(false);
                    }}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-xl text-left text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="truncate">
                      {idx + 1}. {item.label}
                    </span>
                    {bookmarkedIds.includes(item.id) && (
                      <Bookmark className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] fill-current shrink-0" />
                    )}
                  </button>

                  {item.children && item.children.length > 0 && (
                    <div className="pl-5 flex flex-wrap gap-1.5 pb-1">
                      {item.children.map(child => (
                        <button
                          key={child.id}
                          type="button"
                          onClick={() => {
                            onJumpTo(child.id, item.id);
                            setMobileOpen(false);
                          }}
                          className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-[11px] font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#1D4ED8] cursor-pointer"
                        >
                          {child.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Desktop Sticky Outline Rail */}
      <aside className="hidden xl:block w-64 shrink-0">
        <div className="sticky top-24 rounded-2xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0] dark:border-[#1E293B]">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
              Chapter Contents
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onExpandAll}
                title="Expand all sections"
                className="px-2 py-1 rounded-lg text-[11px] font-bold text-[#1D4ED8] dark:text-[#60A5FA] hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B] cursor-pointer"
              >
                All Open
              </button>
              <button
                type="button"
                onClick={onCollapseAll}
                title="Collapse all sections"
                className="p-1 rounded-lg text-[#64748B] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] cursor-pointer"
              >
                <ChevronsUpDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <nav aria-label="Chapter Table of Contents" className="space-y-1 max-h-[65vh] overflow-y-auto pr-1">
            {items.map((item, idx) => (
              <div key={item.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => onJumpTo(item.id)}
                  className="w-full px-2.5 py-2 rounded-xl text-left text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                >
                  <span className="line-clamp-2 leading-snug">
                    {idx + 1}. {item.label}
                  </span>
                  {bookmarkedIds.includes(item.id) && (
                    <Bookmark className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] fill-current shrink-0" />
                  )}
                </button>

                {item.children && item.children.length > 0 && (
                  <div className="pl-3.5 space-y-0.5 border-l border-[#E2E8F0] dark:border-[#1E293B] ml-2">
                    {item.children.map(child => (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => onJumpTo(child.id, item.id)}
                        className="w-full px-2 py-1 rounded-lg text-left text-[11px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] flex items-center justify-between gap-1 cursor-pointer"
                      >
                        <span className="truncate">{child.label}</span>
                        {bookmarkedIds.includes(child.id) && (
                          <Bookmark className="w-3 h-3 text-[#1D4ED8] dark:text-[#60A5FA] fill-current shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
};
