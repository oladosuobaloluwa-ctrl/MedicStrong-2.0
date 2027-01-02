import React from 'react';
import { FormattedTextBlock } from '../../utils/studyNotesParser.ts';

interface Props {
  blocks: FormattedTextBlock[];
  highlightMode?: boolean;
}

export const FormattedNoteBlocks: React.FC<Props> = ({ blocks, highlightMode = false }) => {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className="space-y-3 max-w-[68ch]">
      {blocks.map((block, idx) => {
        const highlightCls = highlightMode
          ? 'bg-amber-100/80 dark:bg-amber-900/35 px-2.5 py-1.5 rounded-lg text-[#0F172A] dark:text-[#FEF3C7]'
          : '';

        if (block.type === 'sublist') {
          return (
            <div
              key={idx}
              className={`flex items-start gap-2.5 pl-2 text-[15px] leading-[1.7] text-[#334155] dark:text-[#CBD5E1] ${highlightCls}`}
            >
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8] dark:bg-[#60A5FA] shrink-0 mt-2.5"
              />
              <div className="min-w-0">
                {block.leadIn && (
                  <strong className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {block.leadIn}:{' '}
                  </strong>
                )}
                <span>{block.text}</span>
              </div>
            </div>
          );
        }

        if (block.type === 'bullet') {
          return (
            <div
              key={idx}
              className={`p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-[15px] leading-[1.7] text-[#334155] dark:text-[#CBD5E1] ${highlightCls}`}
            >
              {block.leadIn && (
                <div className="font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1 text-sm">
                  {block.leadIn}
                </div>
              )}
              <p className="m-0">{block.text}</p>
            </div>
          );
        }

        return (
          <p
            key={idx}
            className={`text-[15px] sm:text-[15.5px] leading-[1.72] text-[#334155] dark:text-[#CBD5E1] font-normal ${highlightCls}`}
          >
            {block.text}
          </p>
        );
      })}
    </div>
  );
};
