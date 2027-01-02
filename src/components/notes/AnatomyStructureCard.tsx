import React, { useState } from 'react';
import { StructureNoteCardData } from '../../utils/studyNotesParser.ts';
import {
  Bookmark,
  ChevronDown,
  Maximize2,
  X,
  ArrowRight,
  Stethoscope,
  Award,
  Layers
} from 'lucide-react';

interface Props {
  card: StructureNoteCardData;
  index: number;
  allCards: StructureNoteCardData[];
  isExpanded: boolean;
  onToggleExpand: () => void;
  onJumpToStructure: (targetCardId: string) => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  highlightMode?: boolean;
}

const SubHeading: React.FC<{ title: string; tone?: 'blue' | 'amber' | 'rose' | 'emerald' }> = ({
  title,
  tone = 'blue'
}) => {
  const color =
    tone === 'rose'
      ? 'text-rose-700 dark:text-rose-400'
      : tone === 'amber'
      ? 'text-amber-700 dark:text-amber-400'
      : tone === 'emerald'
      ? 'text-emerald-700 dark:text-emerald-400'
      : 'text-[#1D4ED8] dark:text-[#60A5FA]';

  return (
    <h5 className={`text-xs font-extrabold uppercase tracking-wider ${color} mb-2`}>
      {title}
    </h5>
  );
};

export const AnatomyStructureCard: React.FC<Props> = ({
  card,
  index,
  allCards,
  isExpanded,
  onToggleExpand,
  onJumpToStructure,
  isBookmarked,
  onToggleBookmark,
  highlightMode = false
}) => {
  const [svgModalOpen, setSvgModalOpen] = useState(false);

  const highlightCls = highlightMode
    ? 'bg-amber-100/75 dark:bg-amber-900/30 px-2 py-1 rounded-lg text-[#0F172A] dark:text-[#FEF3C7]'
    : '';

  const relatedCards = (card.relatedStructureIds || [])
    .map(id => allCards.find(c => c.id === id))
    .filter((c): c is StructureNoteCardData => Boolean(c));

  const renderBulletList = (items?: string[]) => {
    if (!items || items.length === 0) return null;
    return (
      <ul className="space-y-2 max-w-[68ch]">
        {items.map((item, i) => (
          <li
            key={i}
            className={`flex items-start gap-2.5 text-[15px] leading-[1.68] text-[#334155] dark:text-[#CBD5E1] ${highlightCls}`}
          >
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8] dark:bg-[#60A5FA] shrink-0 mt-2.5"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div
      id={card.id}
      className="scroll-mt-24 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] overflow-hidden transition-colors"
    >
      {/* Card Header */}
      <div className="flex items-stretch justify-between gap-2 px-4 sm:px-5 py-3 bg-white dark:bg-[#0F172A]">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="flex-1 min-w-0 min-h-[48px] flex items-center gap-3 text-left cursor-pointer group"
        >
          <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] font-mono text-xs font-black flex items-center justify-center shrink-0">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <h4 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#1D4ED8] dark:group-hover:text-[#60A5FA] transition-colors">
              {card.name}
            </h4>
            {card.subtitle && (
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] line-clamp-1 mt-0.5">
                {card.subtitle}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {card.plate && (
              <span className="hidden sm:inline text-[11px] font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                Plate Included
              </span>
            )}
            <ChevronDown
              className={`w-5 h-5 text-[#64748B] dark:text-[#94A3B8] transition-transform duration-200 ${
                isExpanded ? 'rotate-180 text-[#1D4ED8] dark:text-[#60A5FA]' : ''
              }`}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={onToggleBookmark}
          aria-label={isBookmarked ? `Remove bookmark for ${card.name}` : `Bookmark ${card.name}`}
          className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            isBookmarked
              ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA]'
              : 'text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Expanded Structure Body */}
      {isExpanded && (
        <div className="px-4 sm:px-6 py-5 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-6">
          {/* BONE / STRUCTURE SUBSECTIONS */}
          {card.category === 'bone' && (
            <div className="space-y-6">
              {/* Overview */}
              {card.overview && card.overview.length > 0 && (
                <div>
                  <SubHeading title="Overview" />
                  {renderBulletList(card.overview)}
                </div>
              )}

              {/* Location & Anatomical Position */}
              {card.locationAndPosition && card.locationAndPosition.length > 0 && (
                <div>
                  <SubHeading title="Location & Anatomical Position" />
                  {renderBulletList(card.locationAndPosition)}
                </div>
              )}

              {/* Shape, Features, Borders & Surfaces */}
              {card.shapeAndFeatures && card.shapeAndFeatures.length > 0 && (
                <div>
                  <SubHeading title="Shape, Anatomical Features, Borders & Surfaces" />
                  <div className="w-full overflow-x-auto rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A]">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#F8FAFC] dark:bg-[#1E293B] text-[11px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                        <tr>
                          <th className="py-2.5 px-3.5 w-1/3">Landmark / Feature</th>
                          <th className="py-2.5 px-3.5">Surface &amp; Clinical Relevance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                        {card.shapeAndFeatures.map((feat, fIdx) => (
                          <tr key={fIdx}>
                            <td className="py-3 px-3.5 font-bold text-[#0F172A] dark:text-[#F8FAFC] align-top">
                              {feat.label}
                            </td>
                            <td className="py-3 px-3.5 text-[#334155] dark:text-[#CBD5E1] leading-relaxed align-top">
                              <div>{feat.detail}</div>
                              {feat.clinical && (
                                <div className="mt-1.5 text-xs text-[#1D4ED8] dark:text-[#60A5FA] font-medium">
                                  {feat.clinical}
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Muscle Attachments & Ligaments Grid */}
              {(card.muscleAttachments || (card.ligamentAttachments && card.ligamentAttachments.length > 0)) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {card.muscleAttachments && (
                    <div className="p-4 rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] space-y-2.5">
                      <SubHeading title="Muscle Attachments" />
                      {card.muscleAttachments.origins && (
                        <div className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                          <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Origins: </strong>
                          {card.muscleAttachments.origins}
                        </div>
                      )}
                      {card.muscleAttachments.insertions && (
                        <div className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                          <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Insertions: </strong>
                          {card.muscleAttachments.insertions}
                        </div>
                      )}
                      {card.muscleAttachments.notes.length > 0 && (
                        <ul className="space-y-1.5 pt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                          {card.muscleAttachments.notes.map((n, ni) => (
                            <li key={ni} className="leading-relaxed">
                              • {n}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {card.ligamentAttachments && card.ligamentAttachments.length > 0 && (
                    <div className="p-4 rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] space-y-2">
                      <SubHeading title="Ligament Attachments" />
                      {renderBulletList(card.ligamentAttachments)}
                    </div>
                  )}
                </div>
              )}

              {/* Articulations, Ossification & Blood Supply */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {card.articulations && card.articulations.length > 0 && (
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] space-y-2">
                    <SubHeading title="Articulations" />
                    {renderBulletList(card.articulations)}
                  </div>
                )}

                {card.ossification && card.ossification.length > 0 && (
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] space-y-2">
                    <SubHeading title="Ossification" tone="emerald" />
                    {renderBulletList(card.ossification)}
                  </div>
                )}
              </div>

              {card.bloodSupplyAndInnervation && card.bloodSupplyAndInnervation.length > 0 && (
                <div className="p-4 rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] space-y-2">
                  <SubHeading title="Blood Supply & Innervation" tone="rose" />
                  {renderBulletList(card.bloodSupplyAndInnervation)}
                </div>
              )}

              {/* Clinical Anatomy */}
              {card.clinicalAnatomy && card.clinicalAnatomy.length > 0 && (
                <div className="p-4 sm:p-5 rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/60 space-y-2">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                      Clinical Anatomy &amp; Fracture Mechanics
                    </span>
                  </div>
                  {renderBulletList(card.clinicalAnatomy)}
                </div>
              )}

              {/* Important Examination Points */}
              {card.importantExamPoints && card.importantExamPoints.length > 0 && (
                <div className="p-4 sm:p-5 rounded-xl bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/60 space-y-2">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                      Important Examination Points
                    </span>
                  </div>
                  {renderBulletList(card.importantExamPoints)}
                </div>
              )}

              {/* Embedded Labelled Anatomical Illustration Plate */}
              {card.plate?.svg && (
                <div className="rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#1E293B] bg-[#0B1120] text-white">
                  <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-slate-800">
                    <div className="flex items-center gap-2 min-w-0">
                      <Layers className="w-4 h-4 text-[#60A5FA] shrink-0" />
                      <span className="text-xs font-bold truncate">
                        Labelled Anatomical Illustration · {card.plate.boneName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSvgModalOpen(true)}
                      className="min-h-[36px] px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-[#93C5FD] flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Expand Diagram</span>
                    </button>
                  </div>
                  <div
                    className="w-full p-2 sm:p-3 overflow-x-auto"
                    dangerouslySetInnerHTML={{ __html: card.plate.svg }}
                  />
                </div>
              )}
            </div>
          )}

          {/* MYOLOGY / COMPARTMENT CARD */}
          {card.category === 'muscle_group' && (
            <div className="space-y-4">
              {card.overview && card.overview.length > 0 && (
                <div>
                  <SubHeading title="Compartment Overview" />
                  {renderBulletList(card.overview)}
                </div>
              )}

              {card.muscleEntries && card.muscleEntries.length > 0 && (
                <div>
                  <SubHeading title="Muscle-by-Muscle Attachments, Innervation & Action" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {card.muscleEntries.map((m, mi) => (
                      <div
                        key={mi}
                        className="p-4 rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] space-y-2"
                      >
                        <div className="font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                          {m.name}
                        </div>
                        {m.origin || m.insertion || m.action ? (
                          <dl className="space-y-1.5 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                            {m.innervation && (
                              <div>
                                <dt className="inline font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                                  Nerve:{' '}
                                </dt>
                                <dd className="inline">{m.innervation}</dd>
                              </div>
                            )}
                            {m.origin && (
                              <div>
                                <dt className="inline font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                                  Origin:{' '}
                                </dt>
                                <dd className="inline">{m.origin}</dd>
                              </div>
                            )}
                            {m.insertion && (
                              <div>
                                <dt className="inline font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                                  Insertion:{' '}
                                </dt>
                                <dd className="inline">{m.insertion}</dd>
                              </div>
                            )}
                            {m.action && (
                              <div>
                                <dt className="inline font-bold text-emerald-700 dark:text-emerald-400">
                                  Action:{' '}
                                </dt>
                                <dd className="inline">{m.action}</dd>
                              </div>
                            )}
                          </dl>
                        ) : (
                          <p className="text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                            {m.rawText}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Related Structures Jump Navigation */}
          {relatedCards.length > 0 && (
            <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] mb-2">
                Navigate to Related Structures
              </div>
              <div className="flex flex-wrap gap-2">
                {relatedCards.map(rel => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onJumpToStructure(rel.id)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8] text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <span>{rel.name}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Fullscreen SVG Diagram Modal */}
      {svgModalOpen && card.plate?.svg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setSvgModalOpen(false)}
        >
          <div
            className="w-full max-w-5xl rounded-2xl bg-[#0B1120] border border-slate-700 overflow-hidden shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-4 py-3 flex items-center justify-between border-b border-slate-800 text-white">
              <div className="font-bold text-sm truncate">{card.plate.title}</div>
              <button
                type="button"
                onClick={() => setSvgModalOpen(false)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
                aria-label="Close diagram"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div
              className="w-full max-h-[80vh] overflow-auto p-3"
              dangerouslySetInnerHTML={{ __html: card.plate.svg }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
