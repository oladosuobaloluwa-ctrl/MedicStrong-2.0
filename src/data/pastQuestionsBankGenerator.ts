import { ANATOMY_FACT_BANK, AnatomyFactRecord } from './pastQuestionsAnatomyData.ts';
import { PHYS_BIO_FACT_BANK, PhysBioFactRecord } from './pastQuestionsPhysBioData.ts';
import {
  MEDICAL_SCHOOL_EXAM_PAPERS,
  MedicalSchoolExamPaper,
  MedicalSchoolQuestion
} from './medicalSchoolPastQuestions.ts';
import {
  QuestionFormat,
  QuestionToughness,
  getQuestionXpReward
} from './pastQuestionsXp.ts';

interface SchoolMeta {
  schoolId: string;
  schoolShortName: string;
  schoolName: string;
  collegeName: string;
  state: string;
  category: 'federal' | 'state' | 'private' | 'council';
  examType: MedicalSchoolExamPaper['examType'];
  examTypeLabel: string;
}

const MEDICAL_SCHOOLS_META: SchoolMeta[] = [
  {
    schoolId: 'lasu',
    schoolShortName: 'LASU / LASUCOM',
    schoolName: 'Lagos State University',
    collegeName: 'Lagos State University College of Medicine (LASUCOM / LASUTH)',
    state: 'Lagos',
    category: 'state',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination'
  },
  {
    schoolId: 'ui',
    schoolShortName: 'UI (UCH)',
    schoolName: 'University of Ibadan',
    collegeName: 'College of Medicine, University of Ibadan (UCH)',
    state: 'Oyo',
    category: 'federal',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination'
  },
  {
    schoolId: 'oau',
    schoolShortName: 'OAU Ife',
    schoolName: 'Obafemi Awolowo University',
    collegeName: 'College of Health Sciences, OAU (OAUTHC)',
    state: 'Osun',
    category: 'federal',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination'
  },
  {
    schoolId: 'unilag',
    schoolShortName: 'UNILAG (CMUL)',
    schoolName: 'University of Lagos',
    collegeName: 'College of Medicine, University of Lagos (CMUL / LUTH)',
    state: 'Lagos',
    category: 'federal',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination'
  },
  {
    schoolId: 'abu',
    schoolShortName: 'ABU Zaria',
    schoolName: 'Ahmadu Bello University',
    collegeName: 'College of Medical Sciences, ABU Zaria (ABUTH)',
    state: 'Kaduna',
    category: 'federal',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination'
  },
  {
    schoolId: 'unn',
    schoolShortName: 'UNN (UNTH)',
    schoolName: 'University of Nigeria',
    collegeName: 'College of Medicine, University of Nigeria (UNTH)',
    state: 'Enugu',
    category: 'federal',
    examType: '3rd_mbbs',
    examTypeLabel: 'Preclinical / Integrated MBBS Examination'
  },
  {
    schoolId: 'uniben',
    schoolShortName: 'UNIBEN (UBTH)',
    schoolName: 'University of Benin',
    collegeName: 'School of Medicine, University of Benin (UBTH)',
    state: 'Edo',
    category: 'federal',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination'
  },
  {
    schoolId: 'unilorin',
    schoolShortName: 'UNILORIN',
    schoolName: 'University of Ilorin',
    collegeName: 'College of Health Sciences, University of Ilorin (UITH)',
    state: 'Kwara',
    category: 'federal',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination'
  },
  {
    schoolId: 'unical',
    schoolShortName: 'UNICAL',
    schoolName: 'University of Calabar',
    collegeName: 'College of Medical Sciences, University of Calabar (UCTH)',
    state: 'Cross River',
    category: 'federal',
    examType: '2nd_mbbs',
    examTypeLabel: 'Part I MBBCh Professional Examination'
  },
  {
    schoolId: 'unizik',
    schoolShortName: 'UNIZIK (NAU)',
    schoolName: 'Nnamdi Azikiwe University',
    collegeName: 'College of Health Sciences, NAU Nnewi Campus (NAUTH)',
    state: 'Anambra',
    category: 'federal',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd MBBS / BCH Professional Examination'
  },
  {
    schoolId: 'babcock',
    schoolShortName: 'Babcock',
    schoolName: 'Babcock University',
    collegeName: 'Benjamin S. Carson School of Medicine (BUTH)',
    state: 'Ogun',
    category: 'private',
    examType: 'cat_continuous',
    examTypeLabel: 'Departmental In-Course / Mock MBBS'
  },
  {
    schoolId: 'mdcn',
    schoolShortName: 'MDCN',
    schoolName: 'Medical and Dental Council of Nigeria',
    collegeName: 'MDCN Assessment Examination Board',
    state: 'FCT Abuja',
    category: 'council',
    examType: 'mdcn_assessment',
    examTypeLabel: 'MDCN Assessment Examination'
  }
];

const SESSIONS = [
  '2018/2019 Academic Session',
  '2019/2020 Academic Session',
  '2020/2021 Academic Session',
  '2021/2022 Academic Session',
  '2022/2023 Academic Session',
  '2023/2024 Academic Session',
  '2024/2025 Academic Session'
];

const TARGET_COUNTS = {
  anatomy: { objectives: 800, viva: 600, theory: 600, total: 2000 },
  physiology: { objectives: 600, viva: 450, theory: 450, total: 1500 },
  biochemistry: { objectives: 600, viva: 450, theory: 450, total: 1500 }
} as const;

const TOUGHNESS_ORDER: QuestionToughness[] = ['moderate', 'hard', 'expert'];

function pickDistractors<T extends { id: string }>(
  pool: T[],
  excludeId: string,
  seed: number,
  count: number
): T[] {
  const result: T[] = [];
  const len = pool.length;
  if (len <= 1) return result;
  let step = 1;
  let idx = (seed * 7 + 3) % len;
  while (result.length < count && step < len * 2) {
    const candidate = pool[(idx + step * 5) % len];
    if (candidate.id !== excludeId && !result.some(r => r.id === candidate.id)) {
      result.push(candidate);
    }
    step++;
  }
  return result;
}

function buildOptionsArray(
  correctText: string,
  distractorTexts: string[],
  seed: number
): { options: string[]; correctAnswerIndex: number; wrongExplanationMap: Record<number, string> } {
  const cleanDistractors = distractorTexts.slice(0, 4);
  const correctIdx = seed % 5;
  const rawList: { text: string; isCorrect: boolean }[] = [];
  let dCursor = 0;
  for (let i = 0; i < 5; i++) {
    if (i === correctIdx) {
      rawList.push({ text: correctText, isCorrect: true });
    } else {
      rawList.push({
        text: cleanDistractors[dCursor++] || 'None of the listed anatomical or physiological correlates',
        isCorrect: false
      });
    }
  }
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const options = rawList.map((item, idx) => `${letters[idx]}. ${item.text}`);
  const wrongExplanationMap: Record<number, string> = {};
  rawList.forEach((item, idx) => {
    if (item.isCorrect) {
      wrongExplanationMap[idx] = `Correct. ${correctText}`;
    } else {
      wrongExplanationMap[idx] = `Incorrect. "${item.text}" applies to a different regional structure, nerve root, or clinical correlate.`;
    }
  });
  return { options, correctAnswerIndex: correctIdx, wrongExplanationMap };
}

function buildAnatomyObjective(
  fact: AnatomyFactRecord,
  sameRegionPool: AnatomyFactRecord[],
  allPool: AnatomyFactRecord[],
  variantIdx: number,
  toughness: QuestionToughness,
  school: SchoolMeta,
  qIndex: number
): MedicalSchoolQuestion {
  const seed = qIndex * 13 + variantIdx * 7 + fact.id.length;
  const peerPool = sameRegionPool.length >= 6 ? sameRegionPool : allPool;
  const peers = pickDistractors(peerPool, fact.id, seed, 4);

  const angle = variantIdx % 11;
  let vignette: string | undefined;
  let stem = '';
  let correctText = '';
  let distractorTexts: string[] = [];

  if (angle === 0) {
    stem = `Which anatomical structure in the ${fact.region} is accurately described as: "${fact.attachmentOrLocation}"?`;
    correctText = `${fact.name} (${fact.subspecialty})`;
    distractorTexts = peers.map(p => `${p.name} (${p.subspecialty})`);
  } else if (angle === 1) {
    stem = `Regarding the primary innervation of the ${fact.name} (${fact.region}), which of the following statements is anatomically accurate?`;
    correctText = fact.nerveSupply;
    distractorTexts = peers.map(p => p.nerveSupply);
  } else if (angle === 2) {
    stem = `Which vascular supply chiefly nourishes the ${fact.name} within the ${fact.region}?`;
    correctText = fact.bloodSupply;
    distractorTexts = peers.map(p => p.bloodSupply);
  } else if (angle === 3) {
    vignette = fact.clinicalPresentation;
    stem = `Based on the clinical findings above, which underlying anatomical lesion or injury best accounts for this presentation?`;
    correctText = `${fact.name}: ${fact.clinicalLesion}`;
    distractorTexts = peers.map(p => `${p.name}: ${p.clinicalLesion}`);
  } else if (angle === 4) {
    stem = `During surgical dissection of the ${fact.region}, what are the key anatomical relations and course of the ${fact.name}?`;
    correctText = fact.relationsOrCourse;
    distractorTexts = peers.map(p => p.relationsOrCourse);
  } else if (angle === 5) {
    stem = `What is the chief physiological or biomechanical role of the ${fact.name} in the ${fact.region}?`;
    correctText = fact.primaryFunction;
    distractorTexts = peers.map(p => p.primaryFunction);
  } else if (angle === 6) {
    stem = `Examiner High-Yield Trap concerning the ${fact.name}: Which critical distinction must candidates recall during 2nd MBBS examinations?`;
    correctText = fact.examinerTrap;
    distractorTexts = peers.map(p => p.examinerTrap);
  } else if (angle === 7) {
    stem = `Concerning embryological development or special morphological features of the ${fact.name}, which statement is true?`;
    correctText = fact.embyroOrSpecialNote;
    distractorTexts = peers.map(p => p.embyroOrSpecialNote);
  } else if (angle === 8) {
    vignette = `A medical student is asked to correlate a regional defect: "${fact.clinicalPresentation}".`;
    stem = `Identify the most likely affected anatomical structure and its corresponding innervation or arterial supply:`;
    correctText = `${fact.name} — ${fact.nerveSupply}`;
    distractorTexts = peers.map(p => `${p.name} — ${p.nerveSupply}`);
  } else if (angle === 9) {
    stem = `Anatomical surgical landmark match: "${fact.relationsOrCourse}". To which structure do these relations belong?`;
    correctText = `${fact.name} (${fact.region})`;
    distractorTexts = peers.map(p => `${p.name} (${p.region})`);
  } else {
    vignette = `A patient presents with: ${fact.clinicalPresentation}`;
    stem = `Which crucial diagnostic or surgical pearl governs the management of this ${fact.region} condition?`;
    correctText = `${fact.clinicalLesion}. Key pearl: ${fact.examinerTrap}`;
    distractorTexts = peers.map(p => `${p.clinicalLesion}. Key pearl: ${p.examinerTrap}`);
  }

  const { options, correctAnswerIndex, wrongExplanationMap } = buildOptionsArray(
    correctText,
    distractorTexts,
    seed
  );

  return {
    id: `gen-anat-obj-${qIndex}`,
    questionNumber: qIndex,
    schoolId: school.schoolId,
    examPaperId: `gen-anat-paper`,
    subjectId: 'subj-anatomy',
    topicId: fact.topicId,
    subspecialty: `${fact.region} • ${fact.subspecialty}`,
    format: 'objectives',
    xpReward: getQuestionXpReward('objectives', toughness),
    clinicalVignette: vignette,
    questionStem: stem,
    options,
    correctAnswerIndex,
    detailedAnalysis: `${fact.name} (${fact.region}): Location/Attachments — ${fact.attachmentOrLocation}. Relations — ${fact.relationsOrCourse}. Innervation — ${fact.nerveSupply}; Arterial supply — ${fact.bloodSupply}. Clinical significance: ${fact.clinicalLesion}.`,
    distractorBreakdown: wrongExplanationMap,
    examinerCommentary: `${school.schoolShortName} Anatomy Examiner Trap: ${fact.examinerTrap}`,
    standardReference: fact.reference,
    difficulty: toughness,
    highYieldPoints: [
      `Primary Function: ${fact.primaryFunction}`,
      `Neurovascular Supply: ${fact.nerveSupply} | ${fact.bloodSupply}`,
      `Embryo / Applied Pearl: ${fact.embyroOrSpecialNote}`
    ]
  };
}

function buildAnatomyViva(
  fact: AnatomyFactRecord,
  sameRegionPool: AnatomyFactRecord[],
  allPool: AnatomyFactRecord[],
  variantIdx: number,
  toughness: QuestionToughness,
  school: SchoolMeta,
  qIndex: number
): MedicalSchoolQuestion {
  const angle = variantIdx % 6;
  const peers = pickDistractors(sameRegionPool.length >= 5 ? sameRegionPool : allPool, fact.id, qIndex * 11, 4);
  let spotterHint = '';
  let stem = '';
  let followUp = '';
  let modelAnswer = '';
  let optionCorrect = '';
  let distractorTexts: string[] = [];

  if (angle === 0) {
    spotterHint = `Cadaveric Prosection Pin: A colored pin marks the ${fact.name} within the ${fact.region}.`;
    stem = `External Examiner asks: "Identify this pinned structure (${fact.name}), state its exact anatomical location/attachments, and name its nerve and arterial supply."`;
    followUp = `Follow-up Probe: "What happens clinically if this structure or its nerve supply is injured?"`;
    modelAnswer = `Structure: ${fact.name} (${fact.region}). Location/Attachments: ${fact.attachmentOrLocation}. Nerve Supply: ${fact.nerveSupply}. Blood Supply: ${fact.bloodSupply}. Clinical Lesion: ${fact.clinicalLesion}.`;
    optionCorrect = `${fact.attachmentOrLocation} | Nerve: ${fact.nerveSupply}`;
    distractorTexts = peers.map(p => `${p.attachmentOrLocation} | Nerve: ${p.nerveSupply}`);
  } else if (angle === 1) {
    spotterHint = `Osteology / Dissection Specimen Table (${fact.region}): Examiner points to the immediate relations of ${fact.name}.`;
    stem = `Oral Viva Question: "List the immediate anatomical relations of the ${fact.name} and explain which structure is placed at highest surgical risk during incision or trauma."`;
    followUp = `Follow-up Probe: "Distinguish this hazard from common student misconceptions."`;
    modelAnswer = `Relations & Course: ${fact.relationsOrCourse}. Clinical Hazard: ${fact.clinicalLesion}. Examiner Pearl: ${fact.examinerTrap}.`;
    optionCorrect = `${fact.relationsOrCourse} (Trap: ${fact.examinerTrap})`;
    distractorTexts = peers.map(p => `${p.relationsOrCourse} (Trap: ${p.examinerTrap})`);
  } else if (angle === 2) {
    spotterHint = `Applied Clinical Viva Scenario (${school.schoolShortName}): "${fact.clinicalPresentation}"`;
    stem = `Examiner asks: "Identify the anatomical site of lesion in this patient, explain the pathoanatomical basis of every physical sign, and give the definitive management landmark."`;
    followUp = `Follow-up Probe: "How does its blood supply or embryology influence prognosis?"`;
    modelAnswer = `Lesion: ${fact.name} — ${fact.clinicalLesion}. Mechanism & Function: ${fact.primaryFunction}. Vascular/Embryo Note: ${fact.bloodSupply}. ${fact.embyroOrSpecialNote}.`;
    optionCorrect = `${fact.clinicalLesion}`;
    distractorTexts = peers.map(p => `${p.clinicalLesion}`);
  } else if (angle === 3) {
    spotterHint = `Radiology / Cross-Section Spotter: Axial CT/MRI or contrast radiograph highlighting the ${fact.region} (${fact.name}).`;
    stem = `Oral Defense: "Describe the compartmental boundaries/attachments of the ${fact.name}, its chief functional action, and the classic exam trap associated with it."`;
    followUp = `Follow-up Probe: "Compare its nerve supply with adjacent compartments."`;
    modelAnswer = `Boundaries/Attachments: ${fact.attachmentOrLocation}. Action: ${fact.primaryFunction}. Nerve: ${fact.nerveSupply}. Trap: ${fact.examinerTrap}.`;
    optionCorrect = `${fact.primaryFunction} — Trap: ${fact.examinerTrap}`;
    distractorTexts = peers.map(p => `${p.primaryFunction} — Trap: ${p.examinerTrap}`);
  } else if (angle === 4) {
    spotterHint = `Embryology & Teratology Viva Station: Specimen or diagram of ${fact.name} development.`;
    stem = `Examiner asks: "State the embryological origin/special developmental rule of the ${fact.name} and correlate one major congenital or surgical consequence."`;
    followUp = `Follow-up Probe: "What adult anatomical vestige or arterial landmark marks this plane?"`;
    modelAnswer = `Embryology / Special Note: ${fact.embyroOrSpecialNote}. Adult Relations: ${fact.relationsOrCourse}. Clinical Correlation: ${fact.clinicalLesion}.`;
    optionCorrect = `${fact.embyroOrSpecialNote}`;
    distractorTexts = peers.map(p => `${p.embyroOrSpecialNote}`);
  } else {
    spotterHint = `Rapid-Fire Distinction Table: Candidate is asked to defend ${fact.name} against two examiner traps.`;
    stem = `Distinction Viva Probe: "State the arterial supply, venous/lymphatic drainage or special note, and the classic clinical lesion of the ${fact.name} without hesitation."`;
    followUp = `Follow-up Probe: "Why do candidates commonly lose marks on this station?"`;
    modelAnswer = `Blood Supply: ${fact.bloodSupply}. Nerve: ${fact.nerveSupply}. Special Note: ${fact.embyroOrSpecialNote}. Examiner Trap: ${fact.examinerTrap}.`;
    optionCorrect = `Blood: ${fact.bloodSupply} | Special: ${fact.embyroOrSpecialNote}`;
    distractorTexts = peers.map(p => `Blood: ${p.bloodSupply} | Special: ${p.embyroOrSpecialNote}`);
  }

  const { options, correctAnswerIndex, wrongExplanationMap } = buildOptionsArray(
    optionCorrect,
    distractorTexts,
    qIndex * 19 + variantIdx
  );

  return {
    id: `gen-anat-viva-${qIndex}`,
    questionNumber: qIndex,
    schoolId: school.schoolId,
    examPaperId: `gen-anat-viva-paper`,
    subjectId: 'subj-anatomy',
    topicId: fact.topicId,
    subspecialty: `${fact.region} • Viva Voce (${fact.subspecialty})`,
    format: 'viva',
    xpReward: getQuestionXpReward('viva', toughness),
    clinicalVignette: spotterHint,
    questionStem: stem,
    options,
    correctAnswerIndex,
    vivaSpotterHint: spotterHint,
    vivaFollowUp: followUp,
    modelAnswer,
    acceptedKeywords: [fact.name.split('(')[0].trim(), ...fact.keywords].slice(0, 6),
    detailedAnalysis: modelAnswer,
    distractorBreakdown: wrongExplanationMap,
    examinerCommentary: `${school.schoolShortName} Oral Examiner Note: ${fact.examinerTrap}`,
    standardReference: fact.reference,
    difficulty: toughness,
    highYieldPoints: [
      `Core Viva Facts: ${fact.attachmentOrLocation}`,
      `Neurovascular: ${fact.nerveSupply} & ${fact.bloodSupply}`,
      `Clinical Lesion: ${fact.clinicalLesion}`
    ]
  };
}

function buildAnatomyTheory(
  fact: AnatomyFactRecord,
  sameRegionPool: AnatomyFactRecord[],
  allPool: AnatomyFactRecord[],
  variantIdx: number,
  toughness: QuestionToughness,
  school: SchoolMeta,
  qIndex: number
): MedicalSchoolQuestion {
  const angle = variantIdx % 4;
  const peers = pickDistractors(sameRegionPool.length >= 5 ? sameRegionPool : allPool, fact.id, qIndex * 17, 4);
  const marks = toughness === 'expert' ? 20 : toughness === 'hard' ? 15 : 10;

  let stem = '';
  let markingScheme: string[] = [];
  let modelAnswer = '';

  if (angle === 0) {
    stem = `[${marks} Marks] Write a comprehensive anatomical essay on the ${fact.name} (${fact.region}) under the following headings: (a) Location, boundaries/attachments, (b) Immediate anatomical relations, (c) Neurovascular supply, and (d) Applied clinical anatomy.`;
    markingScheme = [
      `[${Math.round(marks * 0.25)} Marks] Definition, site & attachments: ${fact.attachmentOrLocation}`,
      `[${Math.round(marks * 0.25)} Marks] Immediate relations & course: ${fact.relationsOrCourse}`,
      `[${Math.round(marks * 0.25)} Marks] Nerve & arterial supply: ${fact.nerveSupply}; ${fact.bloodSupply}`,
      `[${marks - 3 * Math.round(marks * 0.25)} Marks] Applied clinical presentation & lesion: ${fact.clinicalLesion}`
    ];
    modelAnswer = `(a) Site & Attachments: ${fact.attachmentOrLocation}.\n(b) Relations & Course: ${fact.relationsOrCourse}.\n(c) Innervation & Vascular Supply: Innervated by ${fact.nerveSupply}; supplied by ${fact.bloodSupply}.\n(d) Applied Anatomy: ${fact.clinicalPresentation} -> ${fact.clinicalLesion}. High-yield note: ${fact.examinerTrap}`;
  } else if (angle === 1) {
    stem = `[${marks} Marks] Short-Note Question: Give an account of the Applied Surgical & Clinical Anatomy of the ${fact.name}, explaining the anatomical basis of its characteristic injury presentation and key surgical hazards.`;
    markingScheme = [
      `[${Math.round(marks * 0.3)} Marks] Anatomical topography & vulnerability: ${fact.relationsOrCourse}`,
      `[${Math.round(marks * 0.35)} Marks] Clinical picture & mechanism of deficit: ${fact.clinicalPresentation} -> ${fact.clinicalLesion}`,
      `[${marks - Math.round(marks * 0.3) - Math.round(marks * 0.35)} Marks] Functional role & surgical preservation pearl: ${fact.primaryFunction}; ${fact.examinerTrap}`
    ];
    modelAnswer = `Clinical Presentation: ${fact.clinicalPresentation}.\nPathoanatomical Basis: ${fact.clinicalLesion}.\nTopographical Vulnerability: ${fact.relationsOrCourse} alongside ${fact.nerveSupply} and ${fact.bloodSupply}.\nSurgical Safeguard: ${fact.examinerTrap}`;
  } else if (angle === 2) {
    stem = `[${marks} Marks] Structured Essay: Discuss the ${fact.name} with emphasis on (a) Developmental/Embryological significance or structural specialization, (b) Blood & Nerve supply, and (c) Functional anatomy.`;
    markingScheme = [
      `[${Math.round(marks * 0.35)} Marks] Embryology / Special morphology: ${fact.embyroOrSpecialNote}`,
      `[${Math.round(marks * 0.35)} Marks] Blood & nerve supply: ${fact.bloodSupply}; ${fact.nerveSupply}`,
      `[${marks - 2 * Math.round(marks * 0.35)} Marks] Primary function & relations: ${fact.primaryFunction}; ${fact.relationsOrCourse}`
    ];
    modelAnswer = `(a) Developmental / Special Anatomy: ${fact.embyroOrSpecialNote}.\n(b) Neurovascular Supply: Nerve — ${fact.nerveSupply}; Artery — ${fact.bloodSupply}.\n(c) Functional Integration: ${fact.primaryFunction}. Relations: ${fact.relationsOrCourse}.`;
  } else {
    stem = `[${marks} Marks] Clinical Case Essay (${school.schoolShortName}): "${fact.clinicalPresentation}" — (a) State the anatomical diagnosis, (b) Outline the detailed gross anatomy of the affected ${fact.name}, and (c) Highlight two high-yield examiner pitfalls.`;
    markingScheme = [
      `[${Math.round(marks * 0.25)} Marks] Diagnosis & deficit: ${fact.name} — ${fact.clinicalLesion}`,
      `[${Math.round(marks * 0.45)} Marks] Gross attachments, relations & neurovascular anatomy: ${fact.attachmentOrLocation}; ${fact.relationsOrCourse}; ${fact.nerveSupply}`,
      `[${marks - Math.round(marks * 0.25) - Math.round(marks * 0.45)} Marks] Examiner pitfalls & embryo note: ${fact.examinerTrap}; ${fact.embyroOrSpecialNote}`
    ];
    modelAnswer = `(a) Anatomical Diagnosis: ${fact.name} lesion (${fact.clinicalLesion}).\n(b) Gross Anatomy: ${fact.attachmentOrLocation}. Relations: ${fact.relationsOrCourse}. Supply: ${fact.nerveSupply} & ${fact.bloodSupply}.\n(c) High-Yield Examiner Pitfalls: ${fact.examinerTrap}. Special Note: ${fact.embyroOrSpecialNote}.`;
  }

  const { options, correctAnswerIndex, wrongExplanationMap } = buildOptionsArray(
    `${fact.name}: ${fact.clinicalLesion}`,
    peers.map(p => `${p.name}: ${p.clinicalLesion}`),
    qIndex * 23 + variantIdx
  );

  return {
    id: `gen-anat-theory-${qIndex}`,
    questionNumber: qIndex,
    schoolId: school.schoolId,
    examPaperId: `gen-anat-theory-paper`,
    subjectId: 'subj-anatomy',
    topicId: fact.topicId,
    subspecialty: `${fact.region} • Theory Essay (${fact.subspecialty})`,
    format: 'theory',
    xpReward: getQuestionXpReward('theory', toughness),
    clinicalVignette: angle === 3 ? fact.clinicalPresentation : undefined,
    questionStem: stem,
    options,
    correctAnswerIndex,
    modelAnswer,
    markingScheme,
    acceptedKeywords: [fact.name.split('(')[0].trim(), ...fact.keywords].slice(0, 7),
    detailedAnalysis: modelAnswer,
    distractorBreakdown: wrongExplanationMap,
    examinerCommentary: `${school.schoolShortName} Essay Chief Examiner Report: Award full marks only when candidates cite exact neurovascular names, anatomical relations, and clinical traps (${fact.examinerTrap}).`,
    standardReference: fact.reference,
    difficulty: toughness,
    highYieldPoints: markingScheme
  };
}

function buildPhysBioObjective(
  fact: PhysBioFactRecord,
  sameSubjectPool: PhysBioFactRecord[],
  variantIdx: number,
  toughness: QuestionToughness,
  school: SchoolMeta,
  qIndex: number
): MedicalSchoolQuestion {
  const seed = qIndex * 11 + variantIdx * 5 + fact.id.length;
  const peers = pickDistractors(sameSubjectPool, fact.id, seed, 4);
  const angle = variantIdx % 12;
  const isPhys = fact.subjectId === 'subj-physiology';

  let vignette: string | undefined;
  let stem = '';
  let correctText = '';
  let distractorTexts: string[] = [];

  if (angle === 0) {
    stem = `Which ${isPhys ? 'physiological mechanism' : 'biochemical pathway'} is centered at ${fact.locationOrCompartment} and defined by: "${fact.rateLimitingOrKeyMechanism}"?`;
    correctText = `${fact.name} (${fact.systemOrPathway})`;
    distractorTexts = peers.map(p => `${p.name} (${p.systemOrPathway})`);
  } else if (angle === 1) {
    stem = `Regarding ${fact.name}, what is the rate-limiting step, key transporter, or primary regulatory mechanism?`;
    correctText = fact.rateLimitingOrKeyMechanism;
    distractorTexts = peers.map(p => p.rateLimitingOrKeyMechanism);
  } else if (angle === 2) {
    stem = `Which cofactors, hormones, allosteric effectors, or pharmacological modulators directly govern ${fact.name}?`;
    correctText = fact.cofactorsOrRegulators;
    distractorTexts = peers.map(p => p.cofactorsOrRegulators);
  } else if (angle === 3) {
    vignette = fact.clinicalScenario;
    stem = `What is the underlying ${isPhys ? 'pathophysiological mechanism' : 'biochemical enzyme/pathway defect'} explaining this clinical presentation?`;
    correctText = fact.pathophysiologyOrDefect;
    distractorTexts = peers.map(p => p.pathophysiologyOrDefect);
  } else if (angle === 4) {
    stem = `Which normal physiological value, stoichiometry, or diagnostic yield benchmark applies to ${fact.name}?`;
    correctText = fact.normalValuesOrYield;
    distractorTexts = peers.map(p => p.normalValuesOrYield);
  } else if (angle === 5) {
    stem = `Board Exam Trap on ${fact.name}: Which statement highlights the crucial physiological or metabolic exception?`;
    correctText = fact.examinerTrap;
    distractorTexts = peers.map(p => p.examinerTrap);
  } else if (angle === 6) {
    stem = `Which quantitative formula, laboratory index, or confirmatory assay evaluates ${fact.name}?`;
    correctText = fact.diagnosticTestOrFormula;
    distractorTexts = peers.map(p => p.diagnosticTestOrFormula);
  } else if (angle === 7) {
    vignette = fact.clinicalScenario;
    stem = `Which definitive laboratory finding or quantitative equation confirms the diagnosis in this patient?`;
    correctText = `${fact.diagnosticTestOrFormula} — ${fact.name}`;
    distractorTexts = peers.map(p => `${p.diagnosticTestOrFormula} — ${p.name}`);
  } else if (angle === 8) {
    stem = `Identify the precise cellular compartment or organ system site where ${fact.name} operates:`;
    correctText = fact.locationOrCompartment;
    distractorTexts = peers.map(p => p.locationOrCompartment);
  } else if (angle === 9) {
    vignette = `Clinical Integration (${school.schoolShortName}): ${fact.clinicalScenario}`;
    stem = `Which critical regulatory distinction or therapeutic trap must guide management here?`;
    correctText = `${fact.examinerTrap}`;
    distractorTexts = peers.map(p => `${p.examinerTrap}`);
  } else if (angle === 10) {
    stem = `Match the diagnostic hallmark "${fact.diagnosticTestOrFormula}" to its corresponding process:`;
    correctText = `${fact.name}: ${fact.pathophysiologyOrDefect}`;
    distractorTexts = peers.map(p => `${p.name}: ${p.pathophysiologyOrDefect}`);
  } else {
    stem = `In ${fact.systemOrPathway}, how do "${fact.cofactorsOrRegulators}" modulate cellular or systemic output?`;
    correctText = `${fact.name}: ${fact.rateLimitingOrKeyMechanism}`;
    distractorTexts = peers.map(p => `${p.name}: ${p.rateLimitingOrKeyMechanism}`);
  }

  const { options, correctAnswerIndex, wrongExplanationMap } = buildOptionsArray(
    correctText,
    distractorTexts,
    seed
  );

  return {
    id: `gen-${isPhys ? 'phys' : 'biochem'}-obj-${qIndex}`,
    questionNumber: qIndex,
    schoolId: school.schoolId,
    examPaperId: `gen-${fact.subjectId}-paper`,
    subjectId: fact.subjectId,
    topicId: fact.topicId,
    subspecialty: `${fact.systemOrPathway} • ${fact.subspecialty}`,
    format: 'objectives',
    xpReward: getQuestionXpReward('objectives', toughness),
    clinicalVignette: vignette,
    questionStem: stem,
    options,
    correctAnswerIndex,
    detailedAnalysis: `${fact.name} (${fact.locationOrCompartment}): ${fact.rateLimitingOrKeyMechanism}. Regulators/Cofactors: ${fact.cofactorsOrRegulators}. Clinical correlation: ${fact.pathophysiologyOrDefect}.`,
    distractorBreakdown: wrongExplanationMap,
    examinerCommentary: `${school.schoolShortName} Examiner Trap: ${fact.examinerTrap}`,
    standardReference: fact.reference,
    difficulty: toughness,
    highYieldPoints: [
      `Normal Values / Yield: ${fact.normalValuesOrYield}`,
      `Diagnostic Test / Formula: ${fact.diagnosticTestOrFormula}`,
      `Board Trap: ${fact.examinerTrap}`
    ]
  };
}

function buildPhysBioViva(
  fact: PhysBioFactRecord,
  sameSubjectPool: PhysBioFactRecord[],
  variantIdx: number,
  toughness: QuestionToughness,
  school: SchoolMeta,
  qIndex: number
): MedicalSchoolQuestion {
  const angle = variantIdx % 6;
  const peers = pickDistractors(sameSubjectPool, fact.id, qIndex * 13 + variantIdx, 4);
  const isPhys = fact.subjectId === 'subj-physiology';

  let spotterHint = '';
  let stem = '';
  let followUp = '';
  let modelAnswer = '';
  let optionCorrect = '';
  let distractorTexts: string[] = [];

  if (angle === 0) {
    spotterHint = `${isPhys ? 'Physiology Lab / Graph Station' : 'Biochemistry Metabolic Chart Station'}: Examiner presents data on ${fact.name}.`;
    stem = `Viva Voce Probe: "State the cellular site (${fact.locationOrCompartment}), explain the rate-limiting or core mechanism, and cite key regulators/cofactors."`;
    followUp = `Follow-up Probe: "What normal quantitative value or ATP/physiological yield is expected?"`;
    modelAnswer = `Site: ${fact.locationOrCompartment}. Mechanism: ${fact.rateLimitingOrKeyMechanism}. Cofactors/Regulators: ${fact.cofactorsOrRegulators}. Normal Benchmark: ${fact.normalValuesOrYield}.`;
    optionCorrect = `${fact.rateLimitingOrKeyMechanism}`;
    distractorTexts = peers.map(p => p.rateLimitingOrKeyMechanism);
  } else if (angle === 1) {
    spotterHint = `Clinical Case Card (${school.schoolShortName}): "${fact.clinicalScenario}"`;
    stem = `Oral Examiner asks: "Walk me through the underlying ${isPhys ? 'pathophysiology' : 'enzymatic defect'}, state your confirmatory formula or assay, and defend the management priority."`;
    followUp = `Follow-up Probe: "Which examiner trap differentiates this condition from its closest mimic?"`;
    modelAnswer = `Defect/Pathophysiology: ${fact.pathophysiologyOrDefect}. Assay/Formula: ${fact.diagnosticTestOrFormula}. Examiner Trap: ${fact.examinerTrap}.`;
    optionCorrect = `${fact.pathophysiologyOrDefect}`;
    distractorTexts = peers.map(p => p.pathophysiologyOrDefect);
  } else if (angle === 2) {
    spotterHint = `Formula & Quantitative Interpretation Station: "${fact.diagnosticTestOrFormula}"`;
    stem = `Examiner asks: "Write out/interpret this formula or diagnostic test (${fact.name}), state normal reference values, and explain how disease alters each variable."`;
    followUp = `Follow-up Probe: "Why do candidates make errors on this interpretation?"`;
    modelAnswer = `Formula/Test: ${fact.diagnosticTestOrFormula}. Normal Range: ${fact.normalValuesOrYield}. Clinical Shift: ${fact.pathophysiologyOrDefect}. Trap: ${fact.examinerTrap}.`;
    optionCorrect = `${fact.diagnosticTestOrFormula} (${fact.normalValuesOrYield})`;
    distractorTexts = peers.map(p => `${p.diagnosticTestOrFormula} (${p.normalValuesOrYield})`);
  } else if (angle === 3) {
    spotterHint = `Pharmacological / Metabolic Modulation Viva: ${fact.name}`;
    stem = `Oral Question: "Explain how ${fact.cofactorsOrRegulators} regulate ${fact.name}, and describe the physiological/metabolic consequence when inhibited."`;
    followUp = `Follow-up Probe: "Give a clinical drug or toxin example affecting this step."`;
    modelAnswer = `Regulators: ${fact.cofactorsOrRegulators}. Core Mechanism: ${fact.rateLimitingOrKeyMechanism}. Dysfunction: ${fact.pathophysiologyOrDefect}.`;
    optionCorrect = `${fact.cofactorsOrRegulators}`;
    distractorTexts = peers.map(p => p.cofactorsOrRegulators);
  } else if (angle === 4) {
    spotterHint = `Examiner Trap & Exception Defense Station: ${fact.systemOrPathway}`;
    stem = `Honours Viva Challenge: "Why does ${fact.name} behave anomalously in clinical practice? State the critical exception and explain the mechanism."`;
    followUp = `Follow-up Probe: "Which organ or tissue lacks this pathway/compensatory mechanism?"`;
    modelAnswer = `Examiner Trap: ${fact.examinerTrap}. Compartment/Mechanism: ${fact.locationOrCompartment} — ${fact.rateLimitingOrKeyMechanism}. Clinical Scenario: ${fact.clinicalScenario}.`;
    optionCorrect = `${fact.examinerTrap}`;
    distractorTexts = peers.map(p => p.examinerTrap);
  } else {
    spotterHint = `Rapid Integration Table (${fact.subspecialty}): Linking ${fact.name} to bedside medicine.`;
    stem = `Final Viva Question: "Summarize the compartment, normal output/values, clinical presentation of failure, and diagnostic hallmark of ${fact.name}."`;
    followUp = `Follow-up Probe: "Name one acute emergency associated with this mechanism."`;
    modelAnswer = `Compartment: ${fact.locationOrCompartment}. Normal Output: ${fact.normalValuesOrYield}. Emergency/Scenario: ${fact.clinicalScenario} (${fact.pathophysiologyOrDefect}). Test: ${fact.diagnosticTestOrFormula}.`;
    optionCorrect = `${fact.normalValuesOrYield} | ${fact.diagnosticTestOrFormula}`;
    distractorTexts = peers.map(p => `${p.normalValuesOrYield} | ${p.diagnosticTestOrFormula}`);
  }

  const { options, correctAnswerIndex, wrongExplanationMap } = buildOptionsArray(
    optionCorrect,
    distractorTexts,
    qIndex * 19 + variantIdx
  );

  return {
    id: `gen-${isPhys ? 'phys' : 'biochem'}-viva-${qIndex}`,
    questionNumber: qIndex,
    schoolId: school.schoolId,
    examPaperId: `gen-${fact.subjectId}-viva-paper`,
    subjectId: fact.subjectId,
    topicId: fact.topicId,
    subspecialty: `${fact.systemOrPathway} • Viva Voce (${fact.subspecialty})`,
    format: 'viva',
    xpReward: getQuestionXpReward('viva', toughness),
    clinicalVignette: spotterHint,
    questionStem: stem,
    options,
    correctAnswerIndex,
    vivaSpotterHint: spotterHint,
    vivaFollowUp: followUp,
    modelAnswer,
    acceptedKeywords: [fact.name.split(',')[0].trim(), ...fact.keywords].slice(0, 6),
    detailedAnalysis: modelAnswer,
    distractorBreakdown: wrongExplanationMap,
    examinerCommentary: `${school.schoolShortName} Oral Examiner Note: ${fact.examinerTrap}`,
    standardReference: fact.reference,
    difficulty: toughness,
    highYieldPoints: [
      `Mechanism: ${fact.rateLimitingOrKeyMechanism}`,
      `Regulators: ${fact.cofactorsOrRegulators}`,
      `Normal Benchmark: ${fact.normalValuesOrYield}`
    ]
  };
}

function buildPhysBioTheory(
  fact: PhysBioFactRecord,
  sameSubjectPool: PhysBioFactRecord[],
  variantIdx: number,
  toughness: QuestionToughness,
  school: SchoolMeta,
  qIndex: number
): MedicalSchoolQuestion {
  const angle = variantIdx % 4;
  const peers = pickDistractors(sameSubjectPool, fact.id, qIndex * 29 + variantIdx, 4);
  const isPhys = fact.subjectId === 'subj-physiology';
  const marks = toughness === 'expert' ? 20 : toughness === 'hard' ? 15 : 10;

  let stem = '';
  let markingScheme: string[] = [];
  let modelAnswer = '';

  if (angle === 0) {
    stem = `[${marks} Marks] Essay Question (${school.schoolShortName}): Discuss ${fact.name} under the following headings: (a) Site/Compartment & Normal Values, (b) Core Mechanism / Rate-Limiting Steps, (c) Hormonal/Allosteric Regulation, and (d) Clinical Derangements.`;
    markingScheme = [
      `[${Math.round(marks * 0.2)} Marks] Site & normal yield: ${fact.locationOrCompartment}; ${fact.normalValuesOrYield}`,
      `[${Math.round(marks * 0.3)} Marks] Core mechanism: ${fact.rateLimitingOrKeyMechanism}`,
      `[${Math.round(marks * 0.25)} Marks] Cofactors & regulation: ${fact.cofactorsOrRegulators}`,
      `[${marks - Math.round(marks * 0.2) - Math.round(marks * 0.3) - Math.round(marks * 0.25)} Marks] Pathophysiology / Defect: ${fact.pathophysiologyOrDefect}`
    ];
    modelAnswer = `(a) Compartment & Values: ${fact.locationOrCompartment}. Normal benchmarks: ${fact.normalValuesOrYield}.\n(b) Core Mechanism: ${fact.rateLimitingOrKeyMechanism}.\n(c) Regulation & Cofactors: ${fact.cofactorsOrRegulators}.\n(d) Clinical Correlation: ${fact.clinicalScenario} -> ${fact.pathophysiologyOrDefect}.`;
  } else if (angle === 1) {
    stem = `[${marks} Marks] Short-Note Essay: Write concise, structured notes on the regulation and diagnostic evaluation of ${fact.name}, citing relevant equations/assays and key clinical exceptions.`;
    markingScheme = [
      `[${Math.round(marks * 0.35)} Marks] Regulatory control & cofactors: ${fact.cofactorsOrRegulators}`,
      `[${Math.round(marks * 0.35)} Marks] Diagnostic test / mathematical formula: ${fact.diagnosticTestOrFormula}`,
      `[${marks - 2 * Math.round(marks * 0.35)} Marks] Examiner trap / clinical caveat: ${fact.examinerTrap}`
    ];
    modelAnswer = `Regulation: ${fact.cofactorsOrRegulators}.\nDiagnostic Evaluation: ${fact.diagnosticTestOrFormula} (Normal: ${fact.normalValuesOrYield}).\nKey Clinical Distinction: ${fact.examinerTrap}.`;
  } else if (angle === 2) {
    stem = `[${marks} Marks] Problem-Solving Clinical Essay: "${fact.clinicalScenario}" — (a) State the diagnosis and underlying ${isPhys ? 'physiological' : 'biochemical'} lesion, (b) Detail the compensatory or downstream metabolic shifts, and (c) Outline diagnostic confirmation.`;
    markingScheme = [
      `[${Math.round(marks * 0.3)} Marks] Mechanism of defect: ${fact.pathophysiologyOrDefect}`,
      `[${Math.round(marks * 0.4)} Marks] Pathway / systemic integration: ${fact.rateLimitingOrKeyMechanism}; ${fact.cofactorsOrRegulators}`,
      `[${marks - Math.round(marks * 0.3) - Math.round(marks * 0.4)} Marks] Confirmatory workup & pitfalls: ${fact.diagnosticTestOrFormula}; ${fact.examinerTrap}`
    ];
    modelAnswer = `(a) Underlying Lesion: ${fact.pathophysiologyOrDefect}.\n(b) Mechanism & Regulation: ${fact.rateLimitingOrKeyMechanism}. Regulators: ${fact.cofactorsOrRegulators}.\n(c) Confirmatory Tests & Traps: ${fact.diagnosticTestOrFormula}. Trap: ${fact.examinerTrap}.`;
  } else {
    stem = `[${marks} Marks] Compare & Integrate Essay: Explain how ${fact.name} maintains systemic homeostasis, contrasting normal regulation with pathological failure and noting one major pharmacological/clinical intervention.`;
    markingScheme = [
      `[${Math.round(marks * 0.35)} Marks] Normal mechanism & homeostatic values: ${fact.rateLimitingOrKeyMechanism}; ${fact.normalValuesOrYield}`,
      `[${Math.round(marks * 0.35)} Marks] Failure state & presentation: ${fact.pathophysiologyOrDefect}`,
      `[${marks - 2 * Math.round(marks * 0.35)} Marks] Modulators & examiner distinction: ${fact.cofactorsOrRegulators}; ${fact.examinerTrap}`
    ];
    modelAnswer = `Normal Homeostasis: ${fact.rateLimitingOrKeyMechanism} (${fact.normalValuesOrYield}) at ${fact.locationOrCompartment}.\nPathological Failure: ${fact.pathophysiologyOrDefect}.\nClinical & Pharmacological Pearl: ${fact.cofactorsOrRegulators}. Trap: ${fact.examinerTrap}.`;
  }

  const { options, correctAnswerIndex, wrongExplanationMap } = buildOptionsArray(
    `${fact.name}: ${fact.pathophysiologyOrDefect}`,
    peers.map(p => `${p.name}: ${p.pathophysiologyOrDefect}`),
    qIndex * 31 + variantIdx
  );

  return {
    id: `gen-${isPhys ? 'phys' : 'biochem'}-theory-${qIndex}`,
    questionNumber: qIndex,
    schoolId: school.schoolId,
    examPaperId: `gen-${fact.subjectId}-theory-paper`,
    subjectId: fact.subjectId,
    topicId: fact.topicId,
    subspecialty: `${fact.systemOrPathway} • Theory Essay (${fact.subspecialty})`,
    format: 'theory',
    xpReward: getQuestionXpReward('theory', toughness),
    clinicalVignette: angle === 2 ? fact.clinicalScenario : undefined,
    questionStem: stem,
    options,
    correctAnswerIndex,
    modelAnswer,
    markingScheme,
    acceptedKeywords: [fact.name.split(',')[0].trim(), ...fact.keywords].slice(0, 7),
    detailedAnalysis: modelAnswer,
    distractorBreakdown: wrongExplanationMap,
    examinerCommentary: `${school.schoolShortName} Chief Examiner Report: Full marks require accurate enzyme/channel names, normal ranges (${fact.normalValuesOrYield}), and avoidance of classic traps (${fact.examinerTrap}).`,
    standardReference: fact.reference,
    difficulty: toughness,
    highYieldPoints: markingScheme
  };
}

function generateSubjectPool(
  subject: 'anatomy' | 'physiology' | 'biochemistry'
): MedicalSchoolQuestion[] {
  const counts = TARGET_COUNTS[subject];
  const questions: MedicalSchoolQuestion[] = [];

  if (subject === 'anatomy') {
    const regionsMap = new Map<string, AnatomyFactRecord[]>();
    for (const item of ANATOMY_FACT_BANK) {
      const list = regionsMap.get(item.region) || [];
      list.push(item);
      regionsMap.set(item.region, list);
    }

    const pushFormat = (format: QuestionFormat, totalNeeded: number) => {
      for (let i = 0; i < totalNeeded; i++) {
        const fact = ANATOMY_FACT_BANK[i % ANATOMY_FACT_BANK.length];
        const variantIdx = Math.floor(i / ANATOMY_FACT_BANK.length);
        const toughness = TOUGHNESS_ORDER[i % TOUGHNESS_ORDER.length];
        const school = MEDICAL_SCHOOLS_META[i % MEDICAL_SCHOOLS_META.length];
        const sameRegion = regionsMap.get(fact.region) || ANATOMY_FACT_BANK;
        const qNum = i + 1;

        if (format === 'objectives') {
          questions.push(
            buildAnatomyObjective(fact, sameRegion, ANATOMY_FACT_BANK, variantIdx, toughness, school, qNum)
          );
        } else if (format === 'viva') {
          questions.push(
            buildAnatomyViva(fact, sameRegion, ANATOMY_FACT_BANK, variantIdx, toughness, school, qNum)
          );
        } else {
          questions.push(
            buildAnatomyTheory(fact, sameRegion, ANATOMY_FACT_BANK, variantIdx, toughness, school, qNum)
          );
        }
      }
    };

    pushFormat('objectives', counts.objectives);
    pushFormat('viva', counts.viva);
    pushFormat('theory', counts.theory);
    return questions;
  }

  const subjectId = subject === 'physiology' ? 'subj-physiology' : 'subj-biochemistry';
  const subjectPool = PHYS_BIO_FACT_BANK.filter(r => r.subjectId === subjectId);

  const pushPhysBioFormat = (format: QuestionFormat, totalNeeded: number) => {
    for (let i = 0; i < totalNeeded; i++) {
      const fact = subjectPool[i % subjectPool.length];
      const variantIdx = Math.floor(i / subjectPool.length);
      const toughness = TOUGHNESS_ORDER[i % TOUGHNESS_ORDER.length];
      const school = MEDICAL_SCHOOLS_META[(i + variantIdx) % MEDICAL_SCHOOLS_META.length];
      const qNum = i + 1;

      if (format === 'objectives') {
        questions.push(buildPhysBioObjective(fact, subjectPool, variantIdx, toughness, school, qNum));
      } else if (format === 'viva') {
        questions.push(buildPhysBioViva(fact, subjectPool, variantIdx, toughness, school, qNum));
      } else {
        questions.push(buildPhysBioTheory(fact, subjectPool, variantIdx, toughness, school, qNum));
      }
    }
  };

  pushPhysBioFormat('objectives', counts.objectives);
  pushPhysBioFormat('viva', counts.viva);
  pushPhysBioFormat('theory', counts.theory);
  return questions;
}

function chunkQuestionsIntoPapers(
  questions: MedicalSchoolQuestion[],
  subjectId: string,
  subjectTitle: string,
  department: string
): MedicalSchoolExamPaper[] {
  const papers: MedicalSchoolExamPaper[] = [];
  const formats: QuestionFormat[] = ['objectives', 'viva', 'theory'];
  const toughnessLevels: QuestionToughness[] = ['moderate', 'hard', 'expert'];

  const formatLabels: Record<QuestionFormat, string> = {
    objectives: 'Objectives (SBA / MCQ)',
    viva: 'Viva Voce (Oral & Spotter)',
    theory: 'Theory (Structured Essay)'
  };
  const toughLabels: Record<QuestionToughness, string> = {
    moderate: 'Foundation Level',
    hard: 'Standard Level',
    expert: 'Distinction Level'
  };

  let paperCounter = 0;

  for (const fmt of formats) {
    for (const tough of toughnessLevels) {
      const subset = questions.filter(q => (q.format || 'objectives') === fmt && q.difficulty === tough);
      const chunkSize = 50;
      for (let start = 0; start < subset.length; start += chunkSize) {
        const slice = subset.slice(start, start + chunkSize).map((q, idx) => ({
          ...q,
          questionNumber: idx + 1,
          examPaperId: `bank-${subjectId}-${fmt}-${tough}-${Math.floor(start / chunkSize) + 1}`
        }));
        const school = MEDICAL_SCHOOLS_META[paperCounter % MEDICAL_SCHOOLS_META.length];
        const session = SESSIONS[paperCounter % SESSIONS.length];
        const partNumber = Math.floor(start / chunkSize) + 1;
        const paperId = `bank-${subjectId}-${fmt}-${tough}-${partNumber}`;

        papers.push({
          id: paperId,
          schoolId: school.schoolId,
          schoolShortName: school.schoolShortName,
          schoolName: school.schoolName,
          collegeName: school.collegeName,
          state: school.state,
          category: school.category,
          department,
          examType: school.examType,
          examTypeLabel: school.examTypeLabel,
          session,
          year: 2019 + (paperCounter % 6),
          paperName: `${subjectTitle} — ${formatLabels[fmt]} • ${toughLabels[tough]} (Set ${partNumber})`,
          durationMinutes: fmt === 'theory' ? 75 : fmt === 'viva' ? 45 : Math.max(25, slice.length),
          passMarkPercentage: 50,
          distinctionPercentage: 70,
          subjectId,
          format: fmt,
          difficultyLevel: tough,
          instructions:
            fmt === 'objectives'
              ? 'Single Best Answer (SBA) paper. XP earned depends on question format and toughness.'
              : fmt === 'viva'
              ? 'Oral Viva & Spotter Defense station. Enter your oral defense keywords or verify station mastery to earn elevated Viva XP.'
              : 'Structured Essay Theory paper. Draft key anatomical/physiological points in your answer booklet to earn maximum Theory XP.',
          examinerNotes: `${school.schoolShortName} ${department} Board: ${formatLabels[fmt]} set calibrated at ${toughLabels[tough]} (${getQuestionXpReward(fmt, tough)} XP/question).`,
          questions: slice
        });
        paperCounter++;
      }
    }
  }

  return papers;
}

// Lazily cached bank state so module import is instant until Past Questions opens
let cachedBank: {
  anatomyQuestions: MedicalSchoolQuestion[];
  physiologyQuestions: MedicalSchoolQuestion[];
  biochemistryQuestions: MedicalSchoolQuestion[];
  allBankQuestions: MedicalSchoolQuestion[];
  archivePapers: MedicalSchoolExamPaper[];
} | null = null;

function ensureInitialized() {
  if (cachedBank) return cachedBank;

  const anatomyQuestions = generateSubjectPool('anatomy');
  const physiologyQuestions = generateSubjectPool('physiology');
  const biochemistryQuestions = generateSubjectPool('biochemistry');

  const anatomyPapers = chunkQuestionsIntoPapers(
    anatomyQuestions,
    'subj-anatomy',
    'Gross Anatomy & Neuroanatomy',
    'Department of Anatomy'
  );
  const physiologyPapers = chunkQuestionsIntoPapers(
    physiologyQuestions,
    'subj-physiology',
    'Medical Physiology',
    'Department of Physiology'
  );
  const biochemistryPapers = chunkQuestionsIntoPapers(
    biochemistryQuestions,
    'subj-biochemistry',
    'Medical Biochemistry',
    'Department of Biochemistry'
  );

  // Normalize original curated flagship papers with explicit format + xpReward
  const curatedFlagship = MEDICAL_SCHOOL_EXAM_PAPERS.map(p => ({
    ...p,
    format: (p.format || 'objectives') as QuestionFormat | 'mixed',
    difficultyLevel: (p.difficultyLevel || 'hard') as QuestionToughness | 'mixed',
    questions: p.questions.map(q => {
      const fmt: QuestionFormat = q.format || 'objectives';
      return {
        ...q,
        format: fmt,
        xpReward: q.xpReward ?? getQuestionXpReward(fmt, q.difficulty)
      };
    })
  }));

  const archivePapers = [
    ...curatedFlagship,
    ...anatomyPapers,
    ...physiologyPapers,
    ...biochemistryPapers
  ];

  cachedBank = {
    anatomyQuestions,
    physiologyQuestions,
    biochemistryQuestions,
    allBankQuestions: [...anatomyQuestions, ...physiologyQuestions, ...biochemistryQuestions],
    archivePapers
  };

  return cachedBank;
}

export function getArchiveExamPapers(): MedicalSchoolExamPaper[] {
  return ensureInitialized().archivePapers;
}

export function getBankStats() {
  const bank = ensureInitialized();
  const countFormats = (qs: MedicalSchoolQuestion[]) => ({
    total: qs.length,
    objectives: qs.filter(q => (q.format || 'objectives') === 'objectives').length,
    viva: qs.filter(q => q.format === 'viva').length,
    theory: qs.filter(q => q.format === 'theory').length,
    moderate: qs.filter(q => q.difficulty === 'moderate').length,
    hard: qs.filter(q => q.difficulty === 'hard').length,
    expert: qs.filter(q => q.difficulty === 'expert').length
  });

  const curatedQuestions = MEDICAL_SCHOOL_EXAM_PAPERS.reduce(
    (sum, p) => sum + p.questions.length,
    0
  );

  return {
    anatomy: countFormats(bank.anatomyQuestions),
    physiology: countFormats(bank.physiologyQuestions),
    biochemistry: countFormats(bank.biochemistryQuestions),
    curatedExtra: curatedQuestions,
    totalGenerated: bank.allBankQuestions.length,
    totalPapers: bank.archivePapers.length
  };
}

export function buildCustomPracticePaper(options: {
  subjectId: 'all' | 'subj-anatomy' | 'subj-physiology' | 'subj-biochemistry';
  format: 'all' | QuestionFormat;
  toughness: 'all' | QuestionToughness;
  schoolId: string;
  questionCount: number;
}): MedicalSchoolExamPaper {
  const bank = ensureInitialized();

  let pool: MedicalSchoolQuestion[] =
    options.subjectId === 'subj-anatomy'
      ? bank.anatomyQuestions
      : options.subjectId === 'subj-physiology'
      ? bank.physiologyQuestions
      : options.subjectId === 'subj-biochemistry'
      ? bank.biochemistryQuestions
      : bank.allBankQuestions;

  if (options.format !== 'all') {
    pool = pool.filter(q => (q.format || 'objectives') === options.format);
  }
  if (options.toughness !== 'all') {
    pool = pool.filter(q => q.difficulty === options.toughness);
  }

  // Spread deterministically across pool with optional school focus
  const targetSchool =
    options.schoolId !== 'all'
      ? MEDICAL_SCHOOLS_META.find(s => s.schoolId === options.schoolId) || MEDICAL_SCHOOLS_META[0]
      : MEDICAL_SCHOOLS_META[0];

  const desired = Math.max(5, Math.min(options.questionCount, pool.length));
  const step = Math.max(1, Math.floor(pool.length / desired));
  const selected: MedicalSchoolQuestion[] = [];
  const usedIds = new Set<string>();

  for (let i = 0; selected.length < desired && i < pool.length; i++) {
    const candidate = pool[(i * step) % pool.length];
    if (!usedIds.has(candidate.id)) {
      usedIds.add(candidate.id);
      selected.push({
        ...candidate,
        questionNumber: selected.length + 1,
        schoolId: options.schoolId !== 'all' ? targetSchool.schoolId : candidate.schoolId
      });
    }
  }
  if (selected.length < desired) {
    for (const candidate of pool) {
      if (selected.length >= desired) break;
      if (!usedIds.has(candidate.id)) {
        usedIds.add(candidate.id);
        selected.push({
          ...candidate,
          questionNumber: selected.length + 1
        });
      }
    }
  }

  const subjName =
    options.subjectId === 'subj-anatomy'
      ? 'Gross Anatomy'
      : options.subjectId === 'subj-physiology'
      ? 'Medical Physiology'
      : options.subjectId === 'subj-biochemistry'
      ? 'Medical Biochemistry'
      : 'Integrated Anatomy, Physiology & Biochemistry';

  const fmtTitle =
    options.format === 'objectives'
      ? 'Objectives (SBA/MCQ)'
      : options.format === 'viva'
      ? 'Viva Voce (Oral & Spotter)'
      : options.format === 'theory'
      ? 'Theory (Essay)'
      : 'Mixed Formats (Objectives + Viva + Theory)';

  const toughTitle =
    options.toughness === 'moderate'
      ? 'Foundation'
      : options.toughness === 'hard'
      ? 'Standard'
      : options.toughness === 'expert'
      ? 'Distinction'
      : 'Mixed Toughness';

  return {
    id: `custom-${options.subjectId}-${options.format}-${options.toughness}-${Date.now()}`,
    schoolId: targetSchool.schoolId,
    schoolShortName: options.schoolId === 'all' ? 'MBBS Multi-College' : targetSchool.schoolShortName,
    schoolName: options.schoolId === 'all' ? 'Nigerian Medical Schools Archive' : targetSchool.schoolName,
    collegeName:
      options.schoolId === 'all'
        ? 'Nigerian Medical Colleges Custom Practice Board'
        : targetSchool.collegeName,
    state: targetSchool.state,
    category: targetSchool.category,
    department: `Custom Practice (${subjName})`,
    examType: '2nd_mbbs',
    examTypeLabel: 'Custom Question Bank Drill',
    session: 'Custom Session',
    year: 2025,
    paperName: `${subjName} — ${fmtTitle} (${toughTitle}, ${selected.length} Qs)`,
    durationMinutes:
      options.format === 'theory'
        ? Math.max(30, selected.length * 4)
        : options.format === 'viva'
        ? Math.max(20, selected.length * 2)
        : Math.max(15, Math.ceil(selected.length * 1.2)),
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: options.subjectId === 'all' ? 'subj-anatomy' : options.subjectId,
    format: options.format === 'all' ? 'mixed' : options.format,
    difficultyLevel: options.toughness === 'all' ? 'mixed' : options.toughness,
    instructions:
      'Custom MBBS practice paper. XP awarded depends on each question format (Objectives 10-22 XP, Viva 18-36 XP, Theory 28-55 XP) and toughness.',
    examinerNotes: `Custom drill curated from ${pool.length.toLocaleString()} matching questions (${fmtTitle} • ${toughTitle}).`,
    questions: selected
  };
}
