import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Props {
  content: string;
}

export const AiMessageContent: React.FC<Props> = ({ content }) => {
  return (
    <div className="text-[15px] leading-[1.68] text-[#0F172A] dark:text-[#F8FAFC] space-y-2.5 break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] pt-1.5 pb-0.5 tracking-tight">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h3 className="text-[15px] sm:text-base font-extrabold text-[#1D4ED8] dark:text-[#60A5FA] pt-2 pb-0.5 tracking-tight">
              {children}
            </h3>
          ),
          h3: ({ children }) => (
            <h4 className="text-sm sm:text-[15px] font-bold text-[#0F172A] dark:text-[#E2E8F0] pt-1.5 pb-0.5">
              {children}
            </h4>
          ),
          p: ({ children }) => <p className="leading-[1.68] my-1.5">{children}</p>,
          ul: ({ children }) => <ul className="list-disc pl-5 space-y-1.5 my-2">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1.5 my-2">{children}</ol>,
          li: ({ children }) => <li className="leading-[1.62] pl-0.5">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-bold text-[#0F172A] dark:text-white">{children}</strong>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-2.5 px-3.5 py-2.5 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#DBEAFE] dark:border-[#334155] text-[#1E3A8A] dark:text-[#DBEAFE] text-sm">
              {children}
            </blockquote>
          ),
          code: ({ children }) => (
            <code className="font-mono text-[13px] px-1.5 py-0.5 rounded bg-[#F1F5F9] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#93C5FD]">
              {children}
            </code>
          ),
          table: ({ children }) => (
            <div className="my-3 w-full overflow-x-auto rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1120]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[420px]">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#F8FAFC] dark:bg-[#1E293B] border-b border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] font-bold">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">{children}</tbody>
          ),
          th: ({ children }) => <th className="py-2.5 px-3 font-bold align-top">{children}</th>,
          td: ({ children }) => (
            <td className="py-2.5 px-3 text-[#334155] dark:text-[#CBD5E1] align-top leading-relaxed">
              {children}
            </td>
          ),
          hr: () => <hr className="my-3 border-[#E2E8F0] dark:border-[#1E293B]" />
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
