import { ComparisonTable, KeyConcept, Subject, Topic } from '../types/index.ts';
import { BONE_ATLAS_PLATES, BoneAtlasPlate } from '../data/boneAtlasData.ts';

export type TextbookSectionKind =
  | 'objectives'
  | 'anchors'
  | 'visuals'
  | 'osteology'
  | 'myology'
  | 'mechanism'
  | 'regulation'
  | 'pathway'
  | 'table'
  | 'clinical'
  | 'vignette'
  | 'traps'
  | 'mnemonics'
  | 'concept';

export interface FormattedTextBlock {
  type: 'paragraph' | 'bullet' | 'sublist';
  leadIn?: string;
  text: string;
}

export interface MuscleEntry {
  name: string;
  origin?: string;
  insertion?: string;
  innervation?: string;
  action?: string;
  rawText: string;
}

export interface StructureNoteCardData {
  id: string;
  name: string;
  subtitle?: string;
  category: 'bone' | 'muscle_group' | 'structure';
  verbatimSentences: string[];
  overview?: string[];
  locationAndPosition?: string[];
  shapeAndFeatures?: Array<{ label: string; detail: string; clinical?: string }>;
  muscleAttachments?: {
    origins?: string;
    insertions?: string;
    notes: string[];
  };
  ligamentAttachments?: string[];
  articulations?: string[];
  ossification?: string[];
  bloodSupplyAndInnervation?: string[];
  clinicalAnatomy?: string[];
  importantExamPoints?: string[];
  plate?: BoneAtlasPlate;
  muscleEntries?: MuscleEntry[];
  rawConceptTitle?: string;
  clinicalPearl?: string;
  relatedStructureIds?: string[];
}

export interface ParsedKeyConceptGroup {
  id: string;
  title: string;
  kind: TextbookSectionKind;
  domainLabel: string;
  clinicalPearl?: string;
  clinicalPrecision?: string;
  structureCards: StructureNoteCardData[];
  formattedBlocks: FormattedTextBlock[];
  rawContent: string;
}

export interface SubjectPedagogyLabels {
  disciplineTag: string;
  anchorsHeading: string;
  anchorsSubheading: string;
  flowchartHeading: string;
  flowchartBadge: string;
  conceptsHeading: string;
  tableHeadingSuffix: string;
  clinicalHeading: string;
  sectionOrderNote: string;
}

export function getSubjectPedagogyLabels(subjectId: string): SubjectPedagogyLabels {
  switch (subjectId) {
    case 'subj-anatomy':
    case 'subj-embryology':
      return {
        disciplineTag: subjectId === 'subj-embryology' ? 'Embryology & Morphogenesis' : 'Regional & Clinical Anatomy',
        anchorsHeading: 'High-Yield Anatomical Anchors & Relations',
        anchorsSubheading: 'Essential osteology, innervation roots, and spatial boundaries.',
        flowchartHeading: 'Neurovascular Injury & Anatomical Cascade',
        flowchartBadge: 'Anatomical Sequence',
        conceptsHeading: 'Structured Anatomical Masterclass',
        tableHeadingSuffix: 'Structures & Nerve Matrix',
        clinicalHeading: 'Clinical Anatomy & Examination Pearls',
        sectionOrderNote: 'Organised structure-by-structure with osteological landmarks, OINA attachments, blood supply, and clinical correlations.'
      };
    case 'subj-physiology':
      return {
        disciplineTag: 'Systems Physiology',
        anchorsHeading: 'Core Functions & Homeostatic Parameters',
        anchorsSubheading: 'Primary segmental functions, normal set-points, and pressure gradients.',
        flowchartHeading: 'Physiological Mechanism & Regulation Cascade',
        flowchartBadge: 'Mechanism & Regulation',
        conceptsHeading: 'Mechanisms, Functions & Regulatory Control',
        tableHeadingSuffix: 'Comparative Physiology & Regulation Table',
        clinicalHeading: 'Clinical Correlations & Pathophysiological Derangements',
        sectionOrderNote: 'Structured into physiological mechanisms, organ functions, neurohormonal regulation, traces, and clinical correlates.'
      };
    case 'subj-biochemistry':
      return {
        disciplineTag: 'Medical Biochemistry',
        anchorsHeading: 'Rate-Limiting Enzymes, Cofactors & Reactions',
        anchorsSubheading: 'Key catalytic checkpoints, ATP balance, and reciprocal metabolic switches.',
        flowchartHeading: 'Metabolic Pathway & Allosteric Regulation',
        flowchartBadge: 'Pathway & Regulation',
        conceptsHeading: 'Pathways, Enzymes, Reactions & Regulation',
        tableHeadingSuffix: 'Enzymatic & Metabolic Summary Table',
        clinicalHeading: 'Clinical Significance & Metabolic Disorders',
        sectionOrderNote: 'Organised into pathways, enzymes, reaction energetics, hormonal regulation, summary tables, and clinical significance.'
      };
    case 'subj-microbiology':
      return {
        disciplineTag: 'Microbiology & Parasitology',
        anchorsHeading: 'Organism Profiles, Vectors & Virulence Factors',
        anchorsSubheading: 'Diagnostic morphology, transmission routes, and definitive control.',
        flowchartHeading: 'Life Cycle, Pathogenesis & Immune Evasion',
        flowchartBadge: 'Pathogenesis Cascade',
        conceptsHeading: 'Organisms, Pathogenesis & Diagnostics',
        tableHeadingSuffix: 'Microbiological Differential Table',
        clinicalHeading: 'Clinical Presentation, Endemic Significance & Therapy',
        sectionOrderNote: 'Structured into morphology, life cycle/pathogenesis, diagnostic identification, and clinical management.'
      };
    case 'subj-pharmacology':
      return {
        disciplineTag: 'Clinical Pharmacology',
        anchorsHeading: 'Drug Classes, Receptors & Signal Cascades',
        anchorsSubheading: 'Mechanisms of action, therapeutic windows, and signature toxicities.',
        flowchartHeading: 'Receptor Signal Transduction & Drug Cascade',
        flowchartBadge: 'Pharmacodynamics',
        conceptsHeading: 'Receptors, Drug Mechanisms & Clinical Use',
        tableHeadingSuffix: 'Drug Class Comparison Table',
        clinicalHeading: 'Therapeutic Indications, Contraindications & Adverse Effects',
        sectionOrderNote: 'Structured into receptor signaling, mechanisms, pharmacokinetics, summary tables, and clinical precautions.'
      };
    case 'subj-pathology':
      return {
        disciplineTag: 'Systemic & General Pathology',
        anchorsHeading: 'Pathogenesis, Morphology & Diagnostic Hallmarks',
        anchorsSubheading: 'Cellular adaptations, vascular derangements, and microscopic markers.',
        flowchartHeading: 'Cellular Injury & Pathogenetic Progression',
        flowchartBadge: 'Pathogenesis Flow',
        conceptsHeading: 'Mechanisms of Injury, Morphology & Outcomes',
        tableHeadingSuffix: 'Pathological Differential Table',
        clinicalHeading: 'Clinical Significance & Prognostic Markers',
        sectionOrderNote: 'Organised into pathogenesis, gross/microscopic morphology, differential tables, and clinical presentation.'
      };
    case 'subj-histology':
      return {
        disciplineTag: 'Microscopic Histology',
        anchorsHeading: 'Cellular Architecture & Microstructural Landmarks',
        anchorsSubheading: 'Staining profiles, junctional complexes, and functional histology.',
        flowchartHeading: 'Tissue Remodeling & Structural Differentiation',
        flowchartBadge: 'Microarchitecture',
        conceptsHeading: 'Cellular Components, Layers & Specialisations',
        tableHeadingSuffix: 'Histological Tissue Classification Table',
        clinicalHeading: 'Histopathological Correlations',
        sectionOrderNote: 'Organised into tissue classification, cellular layers, specialisations, summary tables, and pathology correlates.'
      };
    default:
      return {
        disciplineTag: 'Preclinical Medicine',
        anchorsHeading: 'Key Facts & Memory Anchors',
        anchorsSubheading: 'Core mechanisms and diagnostic high-yield points.',
        flowchartHeading: 'Pathophysiological Cascade',
        flowchartBadge: 'Step-by-Step Mechanism',
        conceptsHeading: 'Detailed Study Notes',
        tableHeadingSuffix: 'Summary & Comparison Table',
        clinicalHeading: 'Clinical Correlations & Examination Pearls',
        sectionOrderNote: 'Structured into clear conceptual subsections, summary tables, diagrams, and clinical correlations.'
      };
  }
}

/**
 * Safely splits prose into sentences without breaking on common abbreviations (Prof., Dr., e.g., Fig. 1.1, vs., etc.)
 */
export function splitSentencesSafe(text: string): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  // Temporarily protect common medical abbreviations & decimal numbers
  const protectedTokens: Array<{ placeholder: string; value: string }> = [];
  let working = cleaned;

  const patterns = [
    /\b(Prof|Dr|Mr|Mrs|Ms|Fig|vs|approx|e\.g|i\.e|etc|n|m|a|v)\./gi,
    /\d+\.\d+/g
  ];

  patterns.forEach(rx => {
    working = working.replace(rx, match => {
      const placeholder = `__PROT_${protectedTokens.length}__`;
      protectedTokens.push({ placeholder, value: match });
      return placeholder;
    });
  });

  const rawParts = working.split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/);
  return rawParts
    .map(part => {
      let restored = part.trim();
      for (const item of protectedTokens) {
        restored = restored.split(item.placeholder).join(item.value);
      }
      return restored;
    })
    .filter(Boolean);
}

/**
 * Formats dense text blocks into clean, mobile-readable bullets & short paragraphs while preserving 100% of every word.
 */
export function formatProseToBlocks(content: string): FormattedTextBlock[] {
  const lines = content
    .split(/\n+/)
    .map(l => l.trim())
    .filter(Boolean);

  const blocks: FormattedTextBlock[] = [];

  for (const line of lines) {
    // Sub-bullet line starting with "-"
    const dashMatch = line.match(/^[-•]\s+(.+)$/);
    if (dashMatch) {
      const body = dashMatch[1].trim();
      const colonIdx = body.indexOf(':');
      if (colonIdx > 1 && colonIdx < 56) {
        blocks.push({
          type: 'sublist',
          leadIn: body.slice(0, colonIdx).trim(),
          text: body.slice(colonIdx + 1).trim()
        });
      } else {
        blocks.push({ type: 'sublist', text: body });
      }
      continue;
    }

    // Numbered item like "1. TITLE: body"
    const numMatch = line.match(/^(\d+\.)\s+([^:]{2,55}):\s*(.+)$/);
    if (numMatch) {
      blocks.push({
        type: 'bullet',
        leadIn: `${numMatch[1]} ${numMatch[2].trim()}`,
        text: numMatch[3].trim()
      });
      continue;
    }

    // Short lead-in "Title: Explanation"
    const colonMatch = line.match(/^([A-Za-z0-9\s/()&-]{3,52}):\s+(.+)$/);
    if (colonMatch && line.length > 140) {
      blocks.push({
        type: 'bullet',
        leadIn: colonMatch[1].trim(),
        text: colonMatch[2].trim()
      });
      // Continue splitting remaining sentences if still very long
      const rest = colonMatch[2].trim();
      const sentences = splitSentencesSafe(rest);
      if (sentences.length > 3) {
        blocks.pop();
        blocks.push({
          type: 'bullet',
          leadIn: colonMatch[1].trim(),
          text: sentences.slice(0, 2).join(' ')
        });
        for (let i = 2; i < sentences.length; i += 2) {
          blocks.push({
            type: 'paragraph',
            text: sentences.slice(i, i + 2).join(' ')
          });
        }
      }
      continue;
    }

    // Break long continuous prose paragraphs cleanly into readable 2-sentence chunks
    const sentences = splitSentencesSafe(line);
    if (sentences.length >= 3 || line.length > 260) {
      for (let i = 0; i < sentences.length; i += 2) {
        blocks.push({
          type: 'paragraph',
          text: sentences.slice(i, i + 2).join(' ')
        });
      }
    } else {
      blocks.push({ type: 'paragraph', text: line });
    }
  }

  return blocks;
}

function matchBoneAtlasPlateByName(name: string): BoneAtlasPlate | undefined {
  const lower = name.toLowerCase();
  if (lower.includes('clavicle')) return BONE_ATLAS_PLATES.find(p => p.id === 'plate-clavicle');
  if (lower.includes('scapula')) return BONE_ATLAS_PLATES.find(p => p.id === 'plate-scapula');
  if (lower.includes('humerus')) return BONE_ATLAS_PLATES.find(p => p.id === 'plate-humerus');
  if (lower.includes('radius') || lower.includes('ulna')) {
    return BONE_ATLAS_PLATES.find(p => p.id === 'plate-radius-ulna');
  }
  if (lower.includes('carpal') || lower.includes('hand')) {
    return BONE_ATLAS_PLATES.find(p => p.id === 'plate-carpal-hand');
  }
  if (lower.includes('femur')) return BONE_ATLAS_PLATES.find(p => p.id === 'plate-femur');
  if (lower.includes('hip bone') || lower.includes('os coxae') || lower.includes('pelvis')) {
    return BONE_ATLAS_PLATES.find(p => p.id === 'plate-pelvis');
  }
  if (lower.includes('tibia') || lower.includes('fibula')) {
    return BONE_ATLAS_PLATES.find(p => p.id === 'plate-tibia-fibula');
  }
  if (lower.includes('vertebr') || lower.includes('thoracic') || lower.includes('rib') || lower.includes('sternum')) {
    return BONE_ATLAS_PLATES.find(p => p.id === 'plate-vertebral-column');
  }
  if (lower.includes('skull') || lower.includes('cranium') || lower.includes('pterion')) {
    return BONE_ATLAS_PLATES.find(p => p.id === 'plate-skull');
  }
  return undefined;
}

function isRadiusOrUlnaFilterMatch(name: string, targetBone: 'radius' | 'ulna'): boolean {
  const lower = name.toLowerCase();
  if (targetBone === 'radius') {
    return (
      lower.includes('radi') ||
      lower.includes('lister') ||
      lower.includes('colles') ||
      lower.includes('smith') ||
      lower.includes('galeazzi') ||
      lower.includes('biceps') ||
      lower.includes('pronator') ||
      lower.includes('supinator') ||
      lower.includes('interosseous')
    );
  }
  return (
    lower.includes('ulna') ||
    lower.includes('olecranon') ||
    lower.includes('coronoid') ||
    lower.includes('trochlear') ||
    lower.includes('monteggia') ||
    lower.includes('triceps') ||
    lower.includes('brachialis') ||
    lower.includes('interosseous')
  );
}

function isTibiaOrFibulaFilterMatch(name: string, targetBone: 'tibia' | 'fibula'): boolean {
  const lower = name.toLowerCase();
  if (targetBone === 'tibia') {
    return (
      lower.includes('tibia') ||
      lower.includes('shin') ||
      lower.includes('medial malleolus') ||
      lower.includes('patellar') ||
      lower.includes('condyle')
    );
  }
  return (
    lower.includes('fibul') ||
    lower.includes('peroneal') ||
    lower.includes('lateral malleolus') ||
    lower.includes('foot drop')
  );
}

/**
 * Organises an individual bone's verbatim topic sentences + verified BoneAtlasPlate fields
 * into structured textbook subsections without adding unverified medical claims.
 */
function buildBoneStructureCard(
  id: string,
  title: string,
  rawBody: string,
  topic: Topic,
  specificBoneFilter?: 'radius' | 'ulna' | 'tibia' | 'fibula'
): StructureNoteCardData {
  const plate = matchBoneAtlasPlateByName(title);
  const verbatimSentences = splitSentencesSafe(rawBody);
  const lowerTitle = title.toLowerCase().replace(/[^a-z\s]/g, '').trim();
  const baseKeyword = specificBoneFilter || lowerTitle.split(/\s+/)[0];

  const overview: string[] = [];
  const locationAndPosition: string[] = [];
  const shapeAndFeatures: Array<{ label: string; detail: string; clinical?: string }> = [];
  const ligamentAttachments: string[] = [];
  const articulations: string[] = [];
  const ossification: string[] = [];
  const bloodSupplyAndInnervation: string[] = [];
  const clinicalAnatomy: string[] = [];
  const importantExamPoints: string[] = [];
  const originNotes: string[] = [];
  const insertionNotes: string[] = [];

  // 1. Classify every verbatim sentence from the chapter text so zero words are lost
  for (const s of verbatimSentences) {
    const sl = s.toLowerCase();
    let placed = false;

    if (sl.includes('ossif') || sl.includes('intramembranous') || sl.includes('fuse')) {
      ossification.push(s);
      placed = true;
    }
    if (sl.includes('articulat') || sl.includes('joint') || sl.includes('notch') || sl.includes('socket') || sl.includes('fossa') && sl.includes('olecranon')) {
      articulations.push(s);
      placed = true;
    }
    if (sl.includes('ligament') || sl.includes('membrane') || sl.includes('conoid') || sl.includes('trapezoid') || sl.includes('retinaculum')) {
      ligamentAttachments.push(s);
      placed = true;
    }
    if (sl.includes('artery') || sl.includes('vessels') || sl.includes('nerve') || sl.includes('plexus') || sl.includes('avascular') || sl.includes('blood')) {
      bloodSupplyAndInnervation.push(s);
      placed = true;
    }
    if (sl.includes('fractur') || sl.includes('dislocat') || sl.includes('weakest') || sl.includes('necrosis') || sl.includes('protect') || sl.includes('vulnerable')) {
      clinicalAnatomy.push(s);
      placed = true;
    }
    if (sl.includes('origin') || sl.includes('attach') || sl.includes('insert') || sl.includes('head') && sl.includes('biceps')) {
      if (sl.includes('origin')) originNotes.push(s);
      if (sl.includes('insert')) insertionNotes.push(s);
      if (!sl.includes('origin') && !sl.includes('insert')) originNotes.push(s);
      placed = true;
    }
    if (sl.includes('convex') || sl.includes('concave') || sl.includes('lateral') || sl.includes('medial') || sl.includes('long bone') || sl.includes('flat bone') || sl.includes('triangular') || sl.includes('strut') || sl.includes('sesamoid')) {
      locationAndPosition.push(s);
      if (!placed) placed = true;
    }
    if (!placed || overview.length === 0) {
      overview.push(s);
    }
  }

  // Extract colon-separated landmark clauses inside verbatim text (e.g. "Proximal: ... Shaft: ... Distal: ...")
  const colonParts = rawBody.split(/(?=\b(?:Proximal|Shaft|Distal|Landmarks|Anterior|Posterior|Inferior|Superior|Medial|Lateral):)/i);
  for (const part of colonParts) {
    const m = part.trim().match(/^([A-Za-z\s/-]{3,28}):\s*(.+)$/);
    if (m) {
      shapeAndFeatures.push({
        label: m[1].trim(),
        detail: m[2].trim()
      });
    }
  }

  // 2. Enrich strictly from verified BoneAtlasPlate data when present
  let matchedLandmarks = plate?.majorLandmarks || [];
  if (specificBoneFilter === 'radius' || specificBoneFilter === 'ulna') {
    matchedLandmarks = matchedLandmarks.filter(lm =>
      isRadiusOrUlnaFilterMatch(`${lm.name} ${lm.location} ${lm.clinicalSignificance}`, specificBoneFilter)
    );
  } else if (specificBoneFilter === 'tibia' || specificBoneFilter === 'fibula') {
    matchedLandmarks = matchedLandmarks.filter(lm =>
      isTibiaOrFibulaFilterMatch(`${lm.name} ${lm.location} ${lm.clinicalSignificance}`, specificBoneFilter)
    );
  }

  if (plate) {
    if (!specificBoneFilter) {
      overview.unshift(`${plate.anatomicalClassification}. ${plate.overview}`);
    } else {
      const ovSentences = splitSentencesSafe(plate.overview);
      const relevantOv = ovSentences.filter(s => s.toLowerCase().includes(specificBoneFilter) || s.toLowerCase().includes('articulate'));
      if (relevantOv.length > 0) {
        overview.unshift(...relevantOv);
      }
      overview.unshift(plate.anatomicalClassification);
    }

    if (plate.ossification) {
      ossification.push(plate.ossification);
    }

    matchedLandmarks.forEach(lm => {
      shapeAndFeatures.push({
        label: lm.name,
        detail: lm.location,
        clinical: lm.clinicalSignificance
      });

      const lmText = `${lm.name}: ${lm.location} — ${lm.clinicalSignificance}`;
      const lmLower = lmText.toLowerCase();
      if (lmLower.includes('ligament') || lmLower.includes('conoid') || lmLower.includes('trapezoid') || lmLower.includes('costoclavicular')) {
        ligamentAttachments.push(`${lm.name} (${lm.location}): ${lm.clinicalSignificance}`);
      }
      if (lmLower.includes('joint') || lmLower.includes('articulat') || lmLower.includes('glenoid') || lmLower.includes('acetabulum') || lmLower.includes('pruj') || lmLower.includes('druj')) {
        articulations.push(`${lm.name} (${lm.location})`);
      }
      if (lmLower.includes('artery') || lmLower.includes('vein') || lmLower.includes('nerve') || lmLower.includes('plexus') || lmLower.includes('blood')) {
        bloodSupplyAndInnervation.push(`${lm.name}: ${lm.clinicalSignificance}`);
      }
    });

    if (plate.oinaSummary.innervationRoots) {
      bloodSupplyAndInnervation.push(`Innervation & Neurovascular Relations: ${plate.oinaSummary.innervationRoots}`);
    }
    if (plate.oinaSummary.keyKinematicAction) {
      articulations.push(`Biomechanical Motion: ${plate.oinaSummary.keyKinematicAction}`);
    }

    if (plate.fractureBiomechanics) {
      clinicalAnatomy.push(plate.fractureBiomechanics);
    }

    plate.highYieldBoardPearls.forEach(p => {
      if (!specificBoneFilter || p.toLowerCase().includes(specificBoneFilter) || p.toLowerCase().includes('mu-gr') || p.toLowerCase().includes('colles')) {
        importantExamPoints.push(p);
      }
    });
  }

  // 3. Cross-reference topic fastGrabPoints, examinerTraps & clinicalCorrelations that specifically mention this structure
  const dedupe = (arr: string[]) => Array.from(new Set(arr.map(x => x.trim()).filter(Boolean)));

  for (const fg of topic.fastGrabPoints || []) {
    if (fg.toLowerCase().includes(baseKeyword)) {
      importantExamPoints.push(fg);
    }
  }
  for (const trap of topic.examinerTraps || []) {
    if (trap.toLowerCase().includes(baseKeyword)) {
      importantExamPoints.push(trap);
    }
  }
  for (const corr of topic.clinicalCorrelations || []) {
    if (corr.toLowerCase().includes(baseKeyword)) {
      clinicalAnatomy.push(corr);
    }
  }

  // Build muscle attachment summary without inventing details
  let originsStr = plate?.oinaSummary.musclesOriginating;
  let insertionsStr = plate?.oinaSummary.musclesInserting;
  if (specificBoneFilter && plate) {
    // Include plate summary cleanly labelled for the forearm/leg pair
    originsStr = `${plate.oinaSummary.musclesOriginating}`;
    insertionsStr = `${plate.oinaSummary.musclesInserting}`;
  }

  return {
    id,
    name: title,
    subtitle: plate?.anatomicalClassification || (specificBoneFilter ? 'Osteology Monograph' : 'Anatomical Structure'),
    category: 'bone',
    verbatimSentences,
    overview: dedupe(overview),
    locationAndPosition: dedupe(locationAndPosition),
    shapeAndFeatures,
    muscleAttachments:
      originsStr || insertionsStr || originNotes.length > 0 || insertionNotes.length > 0
        ? {
            origins: originsStr,
            insertions: insertionsStr,
            notes: dedupe([...originNotes, ...insertionNotes])
          }
        : undefined,
    ligamentAttachments: dedupe(ligamentAttachments),
    articulations: dedupe(articulations),
    ossification: dedupe(ossification),
    bloodSupplyAndInnervation: dedupe(bloodSupplyAndInnervation),
    clinicalAnatomy: dedupe(clinicalAnatomy),
    importantExamPoints: dedupe(importantExamPoints),
    plate
  };
}

/**
 * Parses numbered items inside a KeyConcept (e.g. 1. CLAVICLE: ... 2. SCAPULA: ... or 1. ROTATOR CUFF: ...)
 */
function parseStructuredSubItems(concept: KeyConcept, conceptIdx: number, topic: Topic): StructureNoteCardData[] {
  const content = concept.content || '';
  const titleLower = concept.title.toLowerCase();
  const isMyology =
    titleLower.includes('muscle') ||
    titleLower.includes('myology') ||
    titleLower.includes('rotator cuff');
  const isOsteology =
    !isMyology &&
    (titleLower.includes('bone') ||
      titleLower.includes('osteolog') ||
      /^\s*1\.\s*(?:CLAVICLE|HIP BONE|SKULL|VERTEBR)/i.test(content));

  if (!isOsteology && !isMyology) {
    return [];
  }

  // Split top-level numbered blocks: "\n1. HEADING:" or start "1. HEADING:" where HEADING begins with >=2 uppercase letters
  const rawSegments = content
    .split(/(?:^|\n)(?=\d+\.\s+[A-Z]{2,}[^:\n]{1,90}:)/)
    .map(s => s.trim())
    .filter(Boolean);

  if (rawSegments.length < 2) {
    return [];
  }

  const cards: StructureNoteCardData[] = [];

  for (let i = 0; i < rawSegments.length; i++) {
    const seg = rawSegments[i];
    const headerMatch = seg.match(/^(\d+)\.\s+([^:\n]+):\s*([\s\S]*)$/);
    if (!headerMatch) continue;

    const itemHeading = headerMatch[2].trim();
    const itemBody = headerMatch[3].trim();

    if (isOsteology) {
      // Special split for paired forearm bones so Radius and Ulna each get an individual card as requested
      if (/^radius\s*&\s*ulna$/i.test(itemHeading)) {
        const sentences = splitSentencesSafe(itemBody);
        const radiusSentences = sentences.filter(
          s => /\bradius\b|\bradial\b/i.test(s) || /interosseus membrane/i.test(s)
        );
        const ulnaSentences = sentences.filter(
          s => /\bulna\b|\bulnar\b|olecranon|trochlear|coronoid/i.test(s) || /interosseus membrane/i.test(s)
        );

        cards.push(
          buildBoneStructureCard(
            `structure-${conceptIdx}-${i}-radius`,
            'RADIUS (Lateral Forearm Bone)',
            radiusSentences.length > 0 ? radiusSentences.join(' ') : itemBody,
            topic,
            'radius'
          )
        );
        cards.push(
          buildBoneStructureCard(
            `structure-${conceptIdx}-${i}-ulna`,
            'ULNA (Medial Forearm Bone)',
            ulnaSentences.length > 0 ? ulnaSentences.join(' ') : itemBody,
            topic,
            'ulna'
          )
        );
        continue;
      }

      cards.push(
        buildBoneStructureCard(
          `structure-${conceptIdx}-${i}-${itemHeading.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36)}`,
          itemHeading,
          itemBody,
          topic
        )
      );
    } else if (isMyology) {
      // Parse "- MuscleName: ..." sub-entries inside a compartment card
      const lines = itemBody.split(/\n/).map(l => l.trim()).filter(Boolean);
      const muscleEntries: MuscleEntry[] = [];
      const groupOverview: string[] = [];

      for (const line of lines) {
        const mMatch = line.match(/^[-•]\s+([^:]+):\s*(.+)$/);
        if (mMatch) {
          const mName = mMatch[1].trim();
          const mBody = mMatch[2].trim();
          const originMatch = mBody.match(/Origin:\s*([^.]+(?:\.|$))/i);
          const insertMatch = mBody.match(/Insertion:\s*([^.]+(?:\.|$))/i);
          const actionMatch = mBody.match(/Action:\s*([^.]+(?:\.|$))/i);
          const firstClause = mBody.split(/\.\s+/)[0];
          const nerveText =
            firstClause && /\b(n\.|nerve|C\d|L\d|S\d|PIN)\b/i.test(firstClause) && !/Origin:/i.test(firstClause)
              ? firstClause
              : undefined;

          muscleEntries.push({
            name: mName,
            origin: originMatch?.[1]?.trim(),
            insertion: insertMatch?.[1]?.trim(),
            innervation: nerveText,
            action: actionMatch?.[1]?.trim(),
            rawText: mBody
          });
        } else {
          groupOverview.push(line);
        }
      }

      const verbatimList = splitSentencesSafe(itemBody);
      cards.push({
        id: `muscle-${conceptIdx}-${i}-${itemHeading.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36)}`,
        name: itemHeading,
        subtitle: muscleEntries.length > 0 ? `${muscleEntries.length} Named Sub-Entries` : 'Muscular Compartment',
        category: 'muscle_group',
        verbatimSentences: verbatimList,
        overview: groupOverview.length > 0 ? groupOverview : verbatimList,
        muscleEntries,
        rawConceptTitle: concept.title
      });
    }
  }

  // Wire sibling relatedStructureIds so every card links directly to adjacent bones/groups
  const allIds = cards.map(c => c.id);
  cards.forEach((c, idx) => {
    c.relatedStructureIds = allIds.filter((_, j) => j !== idx);
  });

  return cards;
}

function classifyConceptKind(concept: KeyConcept, subjectId: string): {
  kind: TextbookSectionKind;
  domainLabel: string;
} {
  const title = concept.title.toLowerCase();
  if (title.includes('osteolog') || title.includes('bone')) {
    return { kind: 'osteology', domainLabel: 'Osteology & Landmarks' };
  }
  if (title.includes('myology') || title.includes('muscle')) {
    return { kind: 'myology', domainLabel: 'Myology & OINA' };
  }
  if (subjectId === 'subj-physiology') {
    if (title.includes('regulat') || title.includes('control') || title.includes('axis') || title.includes('hormon')) {
      return { kind: 'regulation', domainLabel: 'Regulatory Control' };
    }
    return { kind: 'mechanism', domainLabel: 'Physiological Mechanism' };
  }
  if (subjectId === 'subj-biochemistry') {
    if (title.includes('regulat') || title.includes('control') || title.includes('reciprocal') || title.includes('pfk')) {
      return { kind: 'regulation', domainLabel: 'Enzymes & Regulation' };
    }
    return { kind: 'pathway', domainLabel: 'Pathways & Reactions' };
  }
  if (title.includes('neurovascular') || title.includes('plexus') || title.includes('sinus') || title.includes('anastomos')) {
    return { kind: 'concept', domainLabel: 'Neurovascular Architecture' };
  }
  return { kind: 'concept', domainLabel: 'Core Mechanism & Concept' };
}

export function parseTopicConcepts(topic: Topic, subjectId: string): ParsedKeyConceptGroup[] {
  const concepts = topic.keyConcepts || [];
  return concepts.map((concept, idx) => {
    const { kind, domainLabel } = classifyConceptKind(concept, subjectId);
    const structureCards = parseStructuredSubItems(concept, idx, topic);
    const formattedBlocks = formatProseToBlocks(concept.content || '');

    return {
      id: `concept-${idx}-${concept.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32)}`,
      title: concept.title,
      kind,
      domainLabel,
      clinicalPearl: concept.clinicalPearl,
      clinicalPrecision: concept.clinicalPrecision,
      structureCards,
      formattedBlocks,
      rawContent: concept.content || ''
    };
  });
}

export interface TopicNavigationContext {
  previousTopic: { id: string; title: string; order: number } | null;
  nextTopic: { id: string; title: string; order: number } | null;
  relatedTopics: Array<{ id: string; title: string; subjectId: string; subjectName: string; relationReason: string }>;
}

const RELATED_TOPIC_CROSSLINKS: Record<string, Array<{ topicId: string; reason: string }>> = {
  'topic-brachial-plexus': [
    { topicId: 'topic-lower-limb', reason: 'Compare Plexus & Limb Osteology' },
    { topicId: 'topic-connective-bone', reason: 'Bone Microarchitecture & Osteons' },
    { topicId: 'topic-thorax-lungs', reason: 'Thoracic Outlet & Subclavian Course' }
  ],
  'topic-lower-limb': [
    { topicId: 'topic-brachial-plexus', reason: 'Compare Upper Limb Osteology' },
    { topicId: 'topic-abdomen-peritoneum', reason: 'Inguinal Canal & Pelvic Continuum' },
    { topicId: 'topic-connective-bone', reason: 'Compact Bone & Fracture Healing' }
  ],
  'topic-heart-anatomy': [
    { topicId: 'topic-cardiac-electrophys', reason: 'Cardiac Cycle & ECG Physiology' },
    { topicId: 'topic-thorax-lungs', reason: 'Mediastinum & Pulmonary Trunk' },
    { topicId: 'topic-autonomic-drugs', reason: 'Cardiac Receptor Pharmacology' }
  ],
  'topic-renal-countercurrent': [
    { topicId: 'topic-acid-base-abg', reason: 'Renal Acid-Base Compensation' },
    { topicId: 'topic-autonomic-drugs', reason: 'Diuretics & Renal Receptors' },
    { topicId: 'topic-endocrine-axes', reason: 'ADH & Aldosterone Endocrine Control' }
  ],
  'topic-glycolysis-tca': [
    { topicId: 'topic-gluconeogenesis-glycogen', reason: 'Reciprocal Gluconeogenesis Bypasses' },
    { topicId: 'topic-lipid-lipoprotein', reason: 'Acetyl-CoA & Fatty Acid Crossroad' },
    { topicId: 'topic-cell-injury', reason: 'ATP Depletion & Ischemic Cell Injury' }
  ],
  'topic-malaria-parasitology': [
    { topicId: 'topic-antimicrobials-malaria', reason: 'ACTs & Antimalarial Pharmacology' },
    { topicId: 'topic-cell-injury', reason: 'Hypoxic Ischemia & Sequestration' },
    { topicId: 'topic-gi-anatomy', reason: 'Hepatic Exoerythrocytic Stage' }
  ]
};

export function getTopicNavigationContext(
  subject: Subject,
  currentTopic: Topic,
  allSubjects: Subject[]
): TopicNavigationContext {
  const ordered = [...subject.topics].sort((a, b) => a.order - b.order);
  const idx = ordered.findIndex(t => t.id === currentTopic.id);
  const prev = idx > 0 ? ordered[idx - 1] : null;
  const next = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;

  const relatedTopics: TopicNavigationContext['relatedTopics'] = [];
  const manualLinks = RELATED_TOPIC_CROSSLINKS[currentTopic.id] || [];

  for (const link of manualLinks) {
    for (const s of allSubjects) {
      const found = s.topics.find(t => t.id === link.topicId);
      if (found && found.id !== currentTopic.id) {
        relatedTopics.push({
          id: found.id,
          title: found.title,
          subjectId: s.id,
          subjectName: s.name,
          relationReason: link.reason
        });
        break;
      }
    }
  }

  // Supplement with sibling topics in same subject if fewer than 3 links
  if (relatedTopics.length < 3) {
    for (const t of ordered) {
      if (t.id !== currentTopic.id && !relatedTopics.some(r => r.id === t.id)) {
        relatedTopics.push({
          id: t.id,
          title: t.title,
          subjectId: subject.id,
          subjectName: subject.name,
          relationReason: `Next in ${subject.name}`
        });
      }
      if (relatedTopics.length >= 3) break;
    }
  }

  return {
    previousTopic: prev ? { id: prev.id, title: prev.title, order: prev.order } : null,
    nextTopic: next ? { id: next.id, title: next.title, order: next.order } : null,
    relatedTopics
  };
}
