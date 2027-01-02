import { MedicalDiagram, Subject, Topic } from '../types/index.ts';
import { BONE_ATLAS_PLATES, BoneAtlasPlate } from '../data/boneAtlasData.ts';
import { MEDICAL_DIAGRAMS } from '../server/data.ts';

function findMatchedBonePlate(topic: Topic, subject: Subject): BoneAtlasPlate | undefined {
  const haystack = `${topic.title} ${topic.summary} ${subject.name}`.toLowerCase();
  if (haystack.includes('clavicle') || haystack.includes('upper limb') || haystack.includes('brachial')) {
    return BONE_ATLAS_PLATES.find(p => p.type === 'clavicle');
  }
  if (haystack.includes('scapula')) return BONE_ATLAS_PLATES.find(p => p.type === 'scapula');
  if (haystack.includes('humerus')) return BONE_ATLAS_PLATES.find(p => p.type === 'humerus');
  if (haystack.includes('radius') || haystack.includes('ulna')) {
    return BONE_ATLAS_PLATES.find(p => p.type === 'radius_ulna');
  }
  if (haystack.includes('lower limb') || haystack.includes('femoral') || haystack.includes('femur')) {
    return BONE_ATLAS_PLATES.find(p => p.type === 'femur');
  }
  if (haystack.includes('pelvis') || haystack.includes('inguinal')) {
    return BONE_ATLAS_PLATES.find(p => p.type === 'pelvis');
  }
  if (haystack.includes('tibia') || haystack.includes('fibula')) {
    return BONE_ATLAS_PLATES.find(p => p.type === 'tibia_fibula');
  }
  if (haystack.includes('thorax') || haystack.includes('vertebr') || haystack.includes('lung')) {
    return BONE_ATLAS_PLATES.find(p => p.type === 'vertebral_column');
  }
  if (haystack.includes('cranial') || haystack.includes('head') || haystack.includes('skull') || haystack.includes('cervical')) {
    return BONE_ATLAS_PLATES.find(p => p.type === 'skull_cranium');
  }
  return undefined;
}

export function buildLocalAnatomyVisuals(topic: Topic, subject: Subject, diagram?: MedicalDiagram | null) {
  const matchedBone = findMatchedBonePlate(topic, subject);
  if (matchedBone) {
    return {
      structureName: matchedBone.title,
      category: 'bone',
      anatomicalOverview: matchedBone.overview,
      svgDiagram: matchedBone.svg,
      oina: {
        isApplicable: true,
        muscleName: `Muscles associated with ${matchedBone.boneName}`,
        origin: matchedBone.oinaSummary.musclesOriginating,
        insertion: matchedBone.oinaSummary.musclesInserting,
        nerve: matchedBone.oinaSummary.innervationRoots,
        action: matchedBone.oinaSummary.keyKinematicAction,
        arterialSupply: 'Regional nutrient and periosteal arterial network listed in chapter text',
        clinicalTestingManeuver: 'Targeted anatomical landmark palpation and active joint motion assessment'
      },
      boneOsteology: {
        isApplicable: true,
        boneName: matchedBone.boneName,
        classification: matchedBone.anatomicalClassification,
        majorLandmarks: matchedBone.majorLandmarks.map(
          lm => `${lm.name} (${lm.location}) — ${lm.clinicalSignificance}`
        ),
        ossification: matchedBone.ossification,
        fractureVulnerability: matchedBone.fractureBiomechanics
      },
      landmarks: matchedBone.majorLandmarks.map((lm, idx) => ({
        id: `lm-${idx + 1}`,
        name: lm.name,
        type: 'landmark',
        description: lm.location,
        clinicalRelevance: lm.clinicalSignificance
      })),
      highYieldBoardPearls: matchedBone.highYieldBoardPearls
    };
  }

  const activeDiagram =
    diagram ||
    MEDICAL_DIAGRAMS.find(d => d.id === topic.diagramId) ||
    MEDICAL_DIAGRAMS.find(d => d.category.toLowerCase().includes(subject.name.toLowerCase().slice(0, 4)));

  return {
    structureName: topic.title,
    category: subject.name,
    anatomicalOverview: topic.summary,
    landmarks: (activeDiagram?.labels || []).map(lbl => ({
      id: lbl.id,
      name: lbl.name,
      type: activeDiagram?.category || 'landmark',
      description: lbl.description,
      clinicalRelevance: lbl.clinicalSignificance
    })),
    highYieldBoardPearls:
      topic.fastGrabPoints && topic.fastGrabPoints.length > 0
        ? topic.fastGrabPoints
        : topic.clinicalCorrelations || topic.learningObjectives
  };
}

export function buildLocalMnemonics(topic: Topic, subject: Subject) {
  const mnemonics = topic.mnemonics || [];
  const primary = mnemonics[0];
  return {
    topicTitle: topic.title,
    catchyMnemonic:
      primary?.code || `${topic.title} — High-Yield Anchors`,
    breakdown:
      mnemonics.length > 0
        ? mnemonics.map((m, idx) => ({
            term: m.expansion,
            mnemonicLetter: m.code.slice(0, 3).toUpperCase() || String(idx + 1),
            explanation: `${m.code}: ${m.explanation}`
          }))
        : (topic.fastGrabPoints || topic.learningObjectives).map((point, idx) => ({
            term: `Anchor ${idx + 1}`,
            mnemonicLetter: String(idx + 1),
            explanation: point
          })),
    anatomyOINAHighYield:
      subject.id === 'subj-anatomy'
        ? (topic.fastGrabPoints || []).join(' • ') || topic.summary
        : undefined,
    biochemicalPathwayMemory:
      subject.id === 'subj-biochemistry' || subject.id === 'subj-physiology'
        ? (topic.fastGrabPoints || []).join(' • ') || topic.summary
        : undefined,
    clinicalPearl:
      topic.examinerTraps?.[0] ||
      topic.clinicalCorrelations?.[0] ||
      topic.clinicalVignette?.boardTakeaway ||
      topic.summary
  };
}

export function buildLocalDeepDive(topic: Topic, subject: Subject) {
  return {
    title: topic.title,
    comprehensiveOverview: topic.summary,
    diagramAnnotations: (MEDICAL_DIAGRAMS.find(d => d.id === topic.diagramId)?.labels || []).map(l => ({
      label: l.name,
      description: `${l.description} — ${l.clinicalSignificance}`
    })),
    subsections: (topic.keyConcepts || []).map(kc => ({
      subtitle: kc.title,
      content: kc.content,
      clinicalCorrelation: kc.clinicalPearl || kc.clinicalPrecision
    })),
    pathophysiologySteps: (topic.pathophysiologyFlowchart?.steps || []).map(
      s => `${s.trigger}: ${s.mechanism} (${s.clinicalSign})`
    ),
    boardExaminerTraps: topic.examinerTraps || [],
    highYieldCaseVignette: topic.clinicalVignette
      ? {
          presentation: `${topic.clinicalVignette.patientAgeGender} — ${topic.clinicalVignette.chiefComplaint}. ${topic.clinicalVignette.historyAndExam}`,
          question: topic.clinicalVignette.findings,
          answer: topic.clinicalVignette.boardTakeaway
        }
      : undefined,
    subjectName: subject.name
  };
}
