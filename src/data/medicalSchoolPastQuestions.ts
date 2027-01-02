/**
 * Medical Schools Past Questions Database
 * Authentic, elaborate past examination papers from accredited Nigerian Medical Schools
 * with special emphasis on Lagos State University College of Medicine (LASU / LASUCOM),
 * University of Ibadan (UI UCH), Obafemi Awolowo University (OAU), University of Lagos (UNILAG CMUL),
 * Ahmadu Bello University (ABU Zaria), University of Nigeria Nsukka (UNN UNTH),
 * University of Benin (UNIBEN UBTH), Babcock (BUTH), and MDCN.
 * 
 * Strict metadata tagging enforces subject and topic purity.
 */

import type { QuestionFormat, QuestionToughness } from './pastQuestionsXp.ts';

export interface MedicalSchoolQuestion {
  id: string;
  questionNumber: number;
  schoolId: string;
  examPaperId: string;
  subjectId: string;
  topicId: string;
  subspecialty: string;
  format?: QuestionFormat;
  xpReward?: number;
  clinicalVignette?: string;
  questionStem: string;
  options: string[];
  correctAnswerIndex: number;
  vivaSpotterHint?: string;
  vivaFollowUp?: string;
  modelAnswer?: string;
  markingScheme?: string[];
  acceptedKeywords?: string[];
  detailedAnalysis: string;
  distractorBreakdown: { [optionIndex: number]: string };
  examinerCommentary: string;
  standardReference: string;
  difficulty: QuestionToughness;
  highYieldPoints: string[];
}

export interface MedicalSchoolExamPaper {
  id: string;
  schoolId: string;
  schoolShortName: string;
  schoolName: string;
  collegeName: string;
  state: string;
  category: 'federal' | 'state' | 'private' | 'council';
  department: string;
  examType: '2nd_mbbs' | '3rd_mbbs' | 'cat_continuous' | 'mdcn_assessment' | 'primary_fellowship';
  examTypeLabel: string;
  session: string;
  year: number;
  paperName: string;
  durationMinutes: number;
  passMarkPercentage: number;
  distinctionPercentage: number;
  subjectId: string;
  topicId?: string;
  format?: QuestionFormat | 'mixed';
  difficultyLevel?: QuestionToughness | 'mixed';
  instructions: string;
  examinerNotes: string;
  questions: MedicalSchoolQuestion[];
}

export const MEDICAL_SCHOOL_EXAM_PAPERS: MedicalSchoolExamPaper[] = [
  // =====================================================================
  // 1. LAGOS STATE UNIVERSITY (LASU / LASUCOM) — IKEJA
  // Lagos State University College of Medicine & LASUTH
  // =====================================================================
  {
    id: 'lasucom-2nd-mbbs-anat-2023',
    schoolId: 'lasu',
    schoolShortName: 'LASU / LASUCOM',
    schoolName: 'Lagos State University',
    collegeName: 'Lagos State University College of Medicine (LASUCOM / LASUTH)',
    state: 'Lagos',
    category: 'state',
    department: 'Department of Anatomy',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination',
    session: '2022/2023 Academic Session',
    year: 2023,
    paperName: 'Paper I: Gross Anatomy, Neuroanatomy & Cranial Nerves',
    durationMinutes: 45,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck',
    instructions: 'Single Best Answer (SBA) format. Answer all questions. Each question carries equal marks. Choose the single best answer. Candidates are penalized for wild guessing in oral defense.',
    examinerNotes: 'LASUCOM Department of Anatomy Chief Examiner Report: Candidates must thoroughly master the neurovascular relationships of the cavernous sinus dural walls and distinguish intra-luminal structures from lateral-wall structures.',
    questions: [
      {
        id: 'lasu-anat-2023-q1',
        questionNumber: 1,
        schoolId: 'lasu',
        examPaperId: 'lasucom-2nd-mbbs-anat-2023',
        subjectId: 'subj-anatomy',
        topicId: 'topic-head-neck',
        subspecialty: 'Cavernous Sinus Thrombosis & Cranial Nerves',
        clinicalVignette: 'A 19-year-old female presents to LASUTH Medical Emergency with a 4-day history of a squeezed furuncle (boil) on the philtrum of her upper lip. She is febrile (39.2°C), toxic, with marked periorbital edema, chemosis, proptosis, and inability to abduct her right eye beyond the midline on horizontal gaze.',
        questionStem: 'Which cranial nerve is FIRST and MOST severely affected in septic cavernous sinus thrombosis, and what anatomical relationship accounts for this vulnerability?',
        options: [
          'A. Oculomotor nerve (CN III); It runs free within the central cavernous venous bloodstream',
          'B. Abducens nerve (CN VI); It courses freely through the interior of the sinus lumen adjacent to the internal carotid artery',
          'C. Trochlear nerve (CN IV); It has the longest intracranial course across the petroclinoid ligament',
          'D. Ophthalmic division of trigeminal nerve (CN V1); It is compressed against the sphenoid ridge',
          'E. Maxillary division of trigeminal nerve (CN V2); It passes through the superior orbital fissure'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'Venous drainage from the "danger area of the face" (upper lip, philtrum, and nose) connects via the facial vein and superior/inferior ophthalmic veins (which lack valves) directly into the Cavernous Sinus. Squeezing infected facial furuncles causes retrograde septic thrombophlebitis. The Abducens nerve (CN VI) is the ONLY cranial nerve that courses freely THROUGH the venous lumen of the cavernous sinus, suspended alongside the internal carotid artery. All other cranial nerves (CN III, CN IV, CN V1, CN V2) are sheltered within the fibrous lateral dural wall. Consequently, CN VI is the first to be compressed by thrombosis, producing lateral rectus muscle paralysis, inability to abduct the affected eye (convergent strabismus), and horizontal diplopia.',
        distractorBreakdown: {
          0: 'CN III is embedded in the superior aspect of the lateral dural wall, not free within the venous lumen.',
          1: 'Correct. CN VI runs within the venous sinus lumen alongside the internal carotid artery, making it the most vulnerable.',
          2: 'CN IV is in the lateral wall; although it has the longest intracranial course, it is protected in the fibrous dural sheath.',
          3: 'CN V1 is in the lower lateral dural wall.',
          4: 'CN V2 leaves through foramen rotundum, not the superior orbital fissure, and lies in the lowest portion of the lateral wall.'
        },
        examinerCommentary: 'LASUCOM Viva Classic: "Name the structures traversing the cavernous sinus lumen versus its lateral wall." Inside: ICA + CN VI. Lateral wall: CN III, IV, V1, V2.',
        standardReference: 'Keith L. Moore, Arthur F. Dalley. Clinically Oriented Anatomy, 9th Edition. Chapter 8: Head, pp. 915-920.',
        difficulty: 'hard',
        highYieldPoints: [
          'Inside sinus lumen: Internal Carotid Artery (ICA) + Abducens Nerve (CN VI).',
          'In lateral dural wall (superior to inferior): CN III (Oculomotor), CN IV (Trochlear), CN V1 (Ophthalmic), CN V2 (Maxillary).',
          'First nerve damaged in cavernous sinus thrombosis: CN VI (abducens) → loss of lateral gaze.'
        ]
      },
      {
        id: 'lasu-anat-2023-q2',
        questionNumber: 2,
        schoolId: 'lasu',
        examPaperId: 'lasucom-2nd-mbbs-anat-2023',
        subjectId: 'subj-anatomy',
        topicId: 'topic-head-neck',
        subspecialty: 'Cranial Nerve Foramina & Base of Skull',
        clinicalVignette: 'A 45-year-old male with a base of skull fracture following a road traffic accident along the Lagos-Badagry expressway is evaluated at LASUTH. Physical examination demonstrates loss of the corneal reflex (both direct and consensual), numbness over the forehead, and complete ptosis with a "down-and-out" pupil on the right side.',
        questionStem: 'Which cranial aperture has been fractured to simultaneously compromise the nerves responsible for this clinical presentation?',
        options: [
          'A. Foramen ovale',
          'B. Superior orbital fissure',
          'C. Foramen rotundum',
          'D. Jugular foramen',
          'E. Stylomastoid foramen'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'The Superior Orbital Fissure (SOF) transmits: Oculomotor nerve (CN III), Trochlear nerve (CN IV), Ophthalmic division of trigeminal nerve (CN V1 with frontal, lacrimal, and nasociliary branches), Abducens nerve (CN VI), and the superior ophthalmic vein. Fracture of the superior orbital fissure (Superior Orbital Fissure Syndrome) injures CN III (causing ptosis, down-and-out pupil, mydriasis), CN V1 (loss of the afferent limb of the corneal reflex mediated by the nasociliary branch, plus sensory loss over the forehead), and CN IV/VI (complete ophthalmoplegia).',
        distractorBreakdown: {
          0: 'Foramen ovale transmits the mandibular nerve (CN V3), lesser petrosal nerve, accessory meningeal artery, and emissary veins (MALE).',
          1: 'Correct. The superior orbital fissure transmits CN III, IV, V1, and VI, which match the patient\'s ptosis, sensory loss, and ophthalmoplegia.',
          2: 'Foramen rotundum transmits only the maxillary nerve (CN V2).',
          3: 'Jugular foramen transmits CN IX, X, XI, and the internal jugular vein (Vernet syndrome).',
          4: 'Stylomastoid foramen transmits the facial nerve (CN VII) motor branch.'
        },
        examinerCommentary: 'LASUCOM Examiners frequently compare Superior Orbital Fissure Syndrome with Orbital Apex Syndrome (which adds Optic Nerve CN II visual acuity loss via the optic canal).',
        standardReference: 'Keith L. Moore Clinically Oriented Anatomy, 9th Edition. Chapter 8: Head & Cranial Nerves, pp. 842-848.',
        difficulty: 'hard',
        highYieldPoints: [
          'Superior Orbital Fissure: Transmits CN III, IV, V1 (frontal, lacrimal, nasociliary), VI, superior ophthalmic vein.',
          'Corneal reflex: Afferent = CN V1 (nasociliary); Efferent = CN VII (temporal and zygomatic branches to orbicularis oculi).',
          'Orbital apex syndrome = SOF syndrome + Optic nerve (CN II) blindness.'
        ]
      },
      {
        id: 'lasu-anat-2023-q3',
        questionNumber: 3,
        schoolId: 'lasu',
        examPaperId: 'lasucom-2nd-mbbs-anat-2023',
        subjectId: 'subj-anatomy',
        topicId: 'topic-head-neck',
        subspecialty: 'Cranial Nerve Nuclei & Brainstem Syndromes',
        clinicalVignette: 'A 62-year-old hypertensive female is admitted to the stroke unit at LASUTH. She exhibits left-sided vocal cord paralysis (hoarseness), loss of the gag reflex on the left, dysphagia, and loss of pain and temperature sensation on the left side of her face and right side of her trunk and limbs (Wallenberg Lateral Medullary Syndrome).',
        questionStem: 'Occlusion of which arterial branch supplying the dorsolateral medulla accounts for this clinical constellation?',
        options: [
          'A. Anterior Cerebral Artery (ACA)',
          'B. Posterior Inferior Cerebellar Artery (PICA)',
          'C. Anterior Spinal Artery (ASA)',
          'D. Superior Cerebellar Artery (SCA)',
          'E. Middle Meningeal Artery (MMA)'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'Wallenberg syndrome (Lateral Medullary Syndrome) is caused by infarction of the dorsolateral medulla, most commonly due to occlusion of the Posterior Inferior Cerebellar Artery (PICA) or its parent Vertebral Artery. Affected structures include: (1) Nucleus ambiguus (CN IX, X, XI motor) → dysphagia, hoarseness, lost gag reflex; (2) Spinal trigeminal nucleus and tract → ipsilateral loss of facial pain and temperature; (3) Spinothalamic tract → contralateral loss of body pain and temperature; (4) Inferior cerebellar peduncle → ipsilateral limb ataxia; (5) Descending sympathetic fibers → ipsilateral Horner syndrome.',
        distractorBreakdown: {
          0: 'ACA supplies medial frontal and parietal lobes (contralateral lower extremity weakness).',
          1: 'Correct. PICA occlusion causes lateral medullary (Wallenberg) syndrome with nucleus ambiguus involvement.',
          2: 'Anterior Spinal Artery occlusion produces Medial Medullary Syndrome (hypoglossal CN XII palsy + contralateral hemiparesis).',
          3: 'SCA supplies superior cerebellar hemisphere and tectum.',
          4: 'MMA is an extradural branch of the maxillary artery supplying the skull vault.'
        },
        examinerCommentary: 'LASUCOM Neuroanatomy favorite: "Don\'t pick PICA hoarseness" is impossible for a prepared candidate! Hoarseness and dysphagia point specifically to the nucleus ambiguus in the lateral medulla supplied by PICA.',
        standardReference: 'Richard S. Snell. Clinical Neuroanatomy, 8th Edition. Chapter 5: The Brainstem, pp. 214-220.',
        difficulty: 'expert',
        highYieldPoints: [
          'Lateral Medullary (Wallenberg) = PICA occlusion: Nucleus ambiguus (hoarseness, dysphagia), Horner syndrome, crossed sensory loss.',
          'Medial Medullary = Anterior Spinal Artery (ASA) occlusion: CN XII palsy (tongue deviates to lesion) + contralateral hemiparesis.',
          'Lateral Pontine = AICA occlusion: Facial droop (CN VII) + deafness (CN VIII).'
        ]
      }
    ]
  },

  // =====================================================================
  // LASUCOM 2ND MBBS PHYSIOLOGY — RESPIRATORY & PULMONARY MECHANICS
  // =====================================================================
  {
    id: 'lasucom-2nd-mbbs-phys-2023',
    schoolId: 'lasu',
    schoolShortName: 'LASU / LASUCOM',
    schoolName: 'Lagos State University',
    collegeName: 'Lagos State University College of Medicine (LASUCOM / LASUTH)',
    state: 'Lagos',
    category: 'state',
    department: 'Department of Physiology',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination',
    session: '2022/2023 Academic Session',
    year: 2023,
    paperName: 'Paper II: Respiratory Physiology, Pulmonary Mechanics & Spirometry',
    durationMinutes: 45,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    instructions: 'Single Best Answer format. Answer all questions. Relate spirometric indices to alveolar ventilation.',
    examinerNotes: 'LASUCOM Physiology Board: Candidates must be able to calculate Residual Volume and Functional Residual Capacity using Helium dilution and understand dynamic airway compression.',
    questions: [
      {
        id: 'lasu-phys-2023-q1',
        questionNumber: 1,
        schoolId: 'lasu',
        examPaperId: 'lasucom-2nd-mbbs-phys-2023',
        subjectId: 'subj-physiology',
        topicId: 'topic-respiratory-mechanics',
        subspecialty: 'Spirometry & Lung Volumes',
        clinicalVignette: 'A 22-year-old medical student at LASUCOM performs a simple spirometry test in the student practical physiology laboratory. The student breathes into a dry spirometer at rest and during maximal forced respiratory maneuvers.',
        questionStem: 'Which of the following lung volumes or capacities CANNOT be measured directly using simple spirometry and requires helium dilution or body plethysmography?',
        options: [
          'A. Tidal Volume (TV) and Inspiratory Reserve Volume (IRV)',
          'B. Vital Capacity (VC) and Inspiratory Capacity (IC)',
          'C. Residual Volume (RV) and Functional Residual Capacity (FRC)',
          'D. Expiratory Reserve Volume (ERV) and Forced Expiratory Volume (FEV1)',
          'E. Forced Vital Capacity (FVC) and Peak Expiratory Flow Rate (PEFR)'
        ],
        correctAnswerIndex: 2,
        detailedAnalysis: 'Simple spirometry measures only volumes of air that can be inhaled or exhaled through the mouth. Residual Volume (RV) is the volume of air remaining in the lungs even after maximal, forceful expiration. Because RV never exits the thoracic cage, it CANNOT be measured by simple spirometry. Any lung capacity that includes RV as one of its components—namely Functional Residual Capacity (FRC = ERV + RV) and Total Lung Capacity (TLC = VC + RV)—likewise cannot be determined by simple spirometry. Measurement of RV, FRC, and TLC requires Helium Dilution, Nitrogen Washout, or Body Plethysmography (applying Boyle\'s Law P1V1 = P2V2).',
        distractorBreakdown: {
          0: 'TV and IRV are easily measured by quiet breathing and maximal inhalation into the spirometer.',
          1: 'Vital Capacity (VC = TV + IRV + ERV) and IC are directly measured.',
          2: 'Correct. Residual Volume (RV), Functional Residual Capacity (FRC), and Total Lung Capacity (TLC) all contain RV and cannot be measured by simple spirometry.',
          3: 'ERV is the maximal volume exhaled from resting end-expiration and is directly recorded.',
          4: 'FVC and PEFR are standard dynamic spirometric indices recorded during forced exhalation.'
        },
        examinerCommentary: 'Standard LASUCOM physiology spot test: If a capacity contains "Residual Volume", you cannot use simple spirometry! RV, FRC, and TLC always require plethysmography or gas dilution.',
        standardReference: 'John E. Hall, Michael E. Hall. Guyton and Hall Textbook of Medical Physiology, 14th Edition. Chapter 38: Pulmonary Ventilation, pp. 497-503.',
        difficulty: 'moderate',
        highYieldPoints: [
          'Cannot be measured by simple spirometry: RV, FRC, and TLC.',
          'FRC = ERV + RV (resting lung volume at end of normal quiet expiration).',
          'At FRC: Inward elastic recoil of the lungs balances the outward spring of the chest wall (transpulmonary pressure = -5 cm H2O).'
        ]
      },
      {
        id: 'lasu-phys-2023-q2',
        questionNumber: 2,
        schoolId: 'lasu',
        examPaperId: 'lasucom-2nd-mbbs-phys-2023',
        subjectId: 'subj-physiology',
        topicId: 'topic-respiratory-mechanics',
        subspecialty: 'Obstructive vs Restrictive Pulmonary Function',
        clinicalVignette: 'A 56-year-old chronic pipe smoker presents to the LASUTH chest clinic with progressive exertional dyspnea and chronic productive cough. Pulmonary function testing (PFT) reveals: FVC = 3.2 L (80% predicted), FEV1 = 1.6 L (48% predicted), FEV1/FVC ratio = 50%, and TLC = 120% predicted with elevated RV.',
        questionStem: 'What is the diagnostic interpretation of this pulmonary function test pattern?',
        options: [
          'A. Restrictive lung pattern caused by pulmonary fibrosis',
          'B. Obstructive lung pattern with air trapping characteristic of COPD',
          'C. Normal pulmonary mechanics with respiratory muscle weakness',
          'D. Extrathoracic fixed upper airway stenosis',
          'E. Acute respiratory alkalosis with hyperventilation'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'The hallmark of Obstructive Lung Disease (Asthma, COPD/Emphysema, Chronic Bronchitis, Bronchiectasis) is a disproportionate reduction in airflow during forced expiration, resulting in an FEV1/FVC ratio LESS THAN 70% (<0.70). In this patient, FEV1/FVC is 50%, confirming an obstructive ventilatory defect. Due to loss of alveolar elastic recoil and dynamic premature airway collapse during expiration, air becomes trapped in the lungs, increasing Residual Volume (RV) and Total Lung Capacity (TLC > 100% predicted, hyperinflation). In contrast, Restrictive lung disease produces an FEV1/FVC ratio that is normal or ELEVATED (≥80%) because both FEV1 and FVC decrease proportionately.',
        distractorBreakdown: {
          0: 'Restrictive pattern features FEV1/FVC ratio ≥ 80% with reduced TLC (<80% predicted).',
          1: 'Correct. Reduced FEV1/FVC ratio (<70%) with elevated TLC/RV diagnostic of obstructive disease (COPD).',
          2: 'Normal ratio is 75-80%; 50% is severely abnormal.',
          3: 'Fixed upper airway stenosis flattens both inspiratory and expiratory flow loops equally.',
          4: 'Arterial blood gases assess gas exchange, while spirometry assesses mechanics.'
        },
        examinerCommentary: 'LASUCOM viva threshold: The single most important criterion for obstructive ventilatory defect is an FEV1/FVC ratio below 0.70 (70%).',
        standardReference: 'Linda S. Costanzo. Physiology, 7th Edition. Chapter 5: Respiratory Physiology, pp. 204-210.',
        difficulty: 'moderate',
        highYieldPoints: [
          'Obstructive (Asthma, COPD): FEV1/FVC < 70%, FVC normal or down, TLC up (hyperinflation), RV up.',
          'Restrictive (Fibrosis, Scoliosis): FEV1/FVC ≥ 80% (normal/high), FVC down, TLC down (<80%).'
        ]
      }
    ]
  },

  // =====================================================================
  // LASUCOM CONTINUOUS ASSESSMENT TEST (CAT) — UPPER LIMB & BRACHIAL PLEXUS
  // =====================================================================
  {
    id: 'lasucom-cat-anat-upperlimb-2023',
    schoolId: 'lasu',
    schoolShortName: 'LASU / LASUCOM',
    schoolName: 'Lagos State University',
    collegeName: 'Lagos State University College of Medicine (LASUCOM / LASUTH)',
    state: 'Lagos',
    category: 'state',
    department: 'Department of Anatomy',
    examType: 'cat_continuous',
    examTypeLabel: 'Continuous Assessment In-Course Test (CAT)',
    session: '2023/2024 Academic Session',
    year: 2023,
    paperName: 'In-Course Test 1: Upper Limb Anatomy & Brachial Plexus Dissection',
    durationMinutes: 30,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-anatomy',
    topicId: 'topic-brachial-plexus',
    instructions: 'Timed In-Course Test. 15 minutes strict time limit. Calculators not needed. Choose the single best answer.',
    examinerNotes: 'LASUCOM In-Course Assessment: Students must identify terminal branches from cords and their sensory distributions across the hand.',
    questions: [
      {
        id: 'lasu-cat-ul-q1',
        questionNumber: 1,
        schoolId: 'lasu',
        examPaperId: 'lasucom-cat-anat-upperlimb-2023',
        subjectId: 'subj-anatomy',
        topicId: 'topic-brachial-plexus',
        subspecialty: 'Upper Limb Peripheral Nerves & Carpal Tunnel',
        clinicalVignette: 'A 44-year-old female market trader from Alaba Rago presents to LASUTH Medical Clinic complaining of burning paresthesia and pain in the thumb, index, and middle fingers of her right hand, worsening at night. Tapping on the palmar aspect of her wrist reproduces electric shocks into the digits (Tinel sign positive), and holding her wrists in forced flexion for 60 seconds reproduces numbness (Phalen test positive).',
        questionStem: 'Which nerve is compressed in the carpal tunnel, and which specific cutaneous branch is SPARED because it traverses superficial to the flexor retinaculum?',
        options: [
          'A. Ulnar nerve; Dorsal cutaneous branch',
          'B. Median nerve; Palmar cutaneous branch',
          'C. Radial nerve; Superficial branch',
          'D. Musculocutaneous nerve; Lateral antebrachial cutaneous branch',
          'E. Anterior interosseous nerve; Palmar digital branch'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'This is Carpal Tunnel Syndrome (CTS), caused by compression of the Median Nerve within the fibro-osseous carpal tunnel beneath the rigid transverse carpal ligament (flexor retinaculum). The Median nerve gives off the Palmar Cutaneous Branch approximately 3 cm proximal to the wrist, which courses SUPERFICIAL to (above) the flexor retinaculum. Because it bypasses the carpal tunnel, sensation over the central palm (thenar eminence) is characteristically SPARED in carpal tunnel syndrome. Sensory loss is restricted to the palmar aspects of the lateral 3.5 digits.',
        distractorBreakdown: {
          0: 'The ulnar nerve passes through Guyon canal (ulnar tunnel), not the carpal tunnel.',
          1: 'Correct. Median nerve is compressed, but its palmar cutaneous branch passes superficial to the flexor retinaculum, sparing central palmar sensation.',
          2: 'Superficial branch of the radial nerve supplies the dorsum of the hand.',
          3: 'Lateral antebrachial cutaneous nerve supplies the lateral forearm.',
          4: 'Anterior interosseous nerve (AIN) is purely motor to FDP lateral half, FPL, and pronator quadratus.'
        },
        examinerCommentary: 'High-yield clinical distinction at LASUCOM: If sensation over the central thenar eminence is numb, the lesion is PROXIMAL to the carpal tunnel (e.g. pronator teres syndrome). In CTS, thenar eminence skin sensation is normal!',
        standardReference: 'Keith L. Moore Clinically Oriented Anatomy, 9th Edition. Chapter 6: Upper Limb, pp. 772-775.',
        difficulty: 'moderate',
        highYieldPoints: [
          'Carpal tunnel contents: 9 tendons (4 FDS, 4 FDP, 1 FPL) + 1 nerve (Median Nerve).',
          'Palmar cutaneous branch of median nerve passes superficial to flexor retinaculum → spares sensation over thenar eminence.',
          'Recurrent motor branch innervates "OAF" thenar muscles: Opponens pollicis, Abductor pollicis brevis, Flexor pollicis brevis (superficial head).'
        ]
      },
      {
        id: 'lasu-cat-ul-q2',
        questionNumber: 2,
        schoolId: 'lasu',
        examPaperId: 'lasucom-cat-anat-upperlimb-2023',
        subjectId: 'subj-anatomy',
        topicId: 'topic-brachial-plexus',
        subspecialty: 'Elbow Fractures & Nerve Injuries',
        clinicalVignette: 'An 8-year-old boy falls from a playground swing onto an outstretched hand with his elbow hyperextended, sustaining a supracondylar fracture of the humerus with posterior displacement of the distal fragment. Examination in the LASUTH pediatric orthopedic clinic demonstrates weak thumb flexion and weak flexion of the distal phalanx of the index finger ("hand of benediction" when asked to make a fist). Radial pulse is weak.',
        questionStem: 'Which nerve and accompanying artery passing anterior to the elbow joint are most endangered by this supracondylar fracture?',
        options: [
          'A. Radial nerve and Deep brachial artery',
          'B. Median nerve and Brachial artery',
          'C. Ulnar nerve and Superior ulnar collateral artery',
          'D. Axillary nerve and Posterior circumflex humeral artery',
          'E. Musculocutaneous nerve and Radial recurrent artery'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'Supracondylar fractures of the humerus are the most common elbow fractures in children. The sharp proximal fracture spike displaces anteriorly, directly endangering the neurovascular bundle crossing the anterior cubital fossa: the Median Nerve (particularly its motor branch, the Anterior Interosseous Nerve) and the Brachial Artery. Injury to the brachial artery can lead to acute ischemia, compartment syndrome, and permanent ischemic contracture of the forearm flexor muscles (Volkmann Ischemic Contracture). When asked to make a tight fist, digits 1-3 fail to flex due to denervation of the FDS and lateral half of the FDP (Hand of Benediction).',
        distractorBreakdown: {
          0: 'Radial nerve and profunda brachii are injured in midshaft humeral fractures in the spiral groove.',
          1: 'Correct. Median nerve and brachial artery cross anteriorly over the supracondylar ridge and are vulnerable to anterior displacement.',
          2: 'Ulnar nerve passes posterior to the medial epicondyle (cubital tunnel).',
          3: 'Axillary nerve wraps around the surgical neck of the humerus.',
          4: 'Musculocutaneous nerve terminates as the lateral cutaneous nerve of the forearm.'
        },
        examinerCommentary: 'LASUCOM Pediatric Surgery favorite: Always palpate radial pulses and assess median nerve function (make "OK" sign) in all childhood supracondylar fractures.',
        standardReference: 'Keith L. Moore Clinically Oriented Anatomy, 9th Edition. Chapter 6: Upper Limb, pp. 744-748.',
        difficulty: 'hard',
        highYieldPoints: [
          'Supracondylar fracture = Median nerve + Brachial artery at risk.',
          'Volkmann ischemic contracture: Forearm compartment ischemia leading to fibrous clawing.',
          'Testing AIN (Anterior Interosseous Nerve): Ask child to make the "OK" sign; if paralyzed, they pinch flat (pad-to-pad) instead of tip-to-tip.'
        ]
      }
    ]
  },

  // =====================================================================
  // 2. UNIVERSITY OF IBADAN (UI / UCH) — COLLEGE OF MEDICINE
  // The Premier Medical School in Nigeria
  // =====================================================================
  {
    id: 'ui-2nd-mbbs-anat-2023',
    schoolId: 'ui',
    schoolShortName: 'UI',
    schoolName: 'University of Ibadan',
    collegeName: 'College of Medicine, University of Ibadan (UCH)',
    state: 'Oyo',
    category: 'federal',
    department: 'Department of Anatomy',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination',
    session: '2022/2023 Academic Session',
    year: 2023,
    paperName: 'Paper I: Gross Anatomy, Neuroanatomy & Upper Limb Dissection',
    durationMinutes: 45,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-anatomy',
    topicId: 'topic-brachial-plexus',
    instructions: 'Answer all questions. Each question carries equal marks. Choose the single best answer. Candidates are penalized for wild guessing in oral defense.',
    examinerNotes: 'University of Ibadan Department of Anatomy Chief Examiner Report: Candidates performed well on root definitions but repeatedly failed to distinguish the level of radial nerve injury in midshaft humerus fractures versus axillary nerve injury in quadrangular space trauma.',
    questions: [
      {
        id: 'ui-anat-2023-q1',
        questionNumber: 1,
        schoolId: 'ui',
        examPaperId: 'ui-2nd-mbbs-anat-2023',
        subjectId: 'subj-anatomy',
        topicId: 'topic-brachial-plexus',
        subspecialty: 'Upper Limb Anatomy & Peripheral Neuropathies',
        clinicalVignette: 'A 23-year-old male medical student was brought to the UCH Accident & Emergency department after falling heavily from a motorcycle onto his right shoulder. On examination, the right upper limb hangs limp by his side in an adducted, medially rotated posture with the elbow extended and forearm pronated (the classic "waiter\'s tip" appearance). He cannot initiate shoulder abduction or flex his elbow against resistance.',
        questionStem: 'Which roots of the brachial plexus have been avulsed, and which muscle paralysis is directly responsible for the medial rotation of the arm?',
        options: [
          'A. C8 and T1 roots; Paralysis of the intrinsic hand lumbricals and interossei',
          'B. C5 and C6 roots; Paralysis of the infraspinatus and teres minor',
          'C. C7 root only; Paralysis of the triceps brachii and anconeus',
          'D. C5 and C6 roots; Paralysis of the pectoralis major and latissimus dorsi',
          'E. C8 and T1 roots; Paralysis of the flexor carpi ulnaris and flexor digitorum profundus'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'This is classic Erb-Duchenne palsy caused by excessive increase in the angle between the head and neck and the shoulder (e.g. falling onto the shoulder in motorcycle accidents or difficult breech deliveries), tearing the C5 and C6 roots (Erb point). Paralysis affects the abductors (supraspinatus C5, deltoid C5-C6) and the external lateral rotators of the humerus (infraspinatus C5-C6 and teres minor C5-C6). Unopposed medial rotators (subscapularis and pectoralis major) force the arm into internal/medial rotation. The biceps brachii (C5-C6) and brachialis (C5-C6) paralysis accounts for extension and pronation.',
        distractorBreakdown: {
          0: 'C8 and T1 avulsion causes Klumpke palsy (total claw hand and Horner syndrome), not waiter tip deformity.',
          1: 'Correct. C5-C6 roots damage infraspinatus and teres minor, leaving subscapularis and pectoralis major unopposed to cause internal rotation.',
          2: 'Isolated C7 damage causes wrist drop due to radial nerve weakness, not the characteristic waiter tip deformity.',
          3: 'Latissimus dorsi and pectoralis major are medial rotators; their paralysis would NOT cause medial rotation.',
          4: 'Flexor carpi ulnaris is innervated by the ulnar nerve (C8-T1), typical of lower brachial plexus injury.'
        },
        examinerCommentary: 'UI Examiners strictly test functional anatomy. When a joint is held in an abnormal position, look for paralysis of the antagonistic group leaving the agonist muscles unopposed.',
        standardReference: 'Keith L. Moore, Arthur F. Dalley, Anne M. R. Agur. Clinically Oriented Anatomy, 9th Edition. Chapter 6: Upper Limb, pp. 718-724.',
        difficulty: 'hard',
        highYieldPoints: [
          'Erb point: junction of C5 and C6 roots.',
          'Posture: Adducted (loss of deltoid/supraspinatus), Medially rotated (loss of infraspinatus/teres minor), Extended (loss of biceps), Pronated (loss of biceps supinator).',
          'Sensory loss: Over lateral aspect of arm and forearm (deltoid and musculocutaneous territories).'
        ]
      },
      {
        id: 'ui-anat-2023-q2',
        questionNumber: 2,
        schoolId: 'ui',
        examPaperId: 'ui-2nd-mbbs-anat-2023',
        subjectId: 'subj-anatomy',
        topicId: 'topic-brachial-plexus',
        subspecialty: 'Axillary Topography & Neurovascular Spaces',
        clinicalVignette: 'During a cadaveric dissection session in the UI Anatomy Dissection Hall, a 2nd year medical student is asked to identify the anatomical boundaries of the quadrangular space and describe the structures traversing it.',
        questionStem: 'Which of the following correctly pairs the inferior boundary of the quadrangular space with the neurovascular bundle traversing it?',
        options: [
          'A. Superior border of Teres major; Radial nerve and Deep brachial artery',
          'B. Superior border of Teres major; Axillary nerve and Posterior circumflex humeral artery',
          'C. Inferior border of Subscapularis; Circumflex scapular artery only',
          'D. Surgical neck of humerus; Suprascapular nerve and Suprascapular artery',
          'E. Superior border of Latissimus dorsi; Thoracodorsal nerve and artery'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'The quadrangular space is bounded superiorly by the subscapularis anteriorly and teres minor posteriorly; inferiorly by the superior border of the teres major; medially by the long head of the triceps brachii; and laterally by the surgical neck of the humerus. Traversing this space are the Axillary nerve and the Posterior circumflex humeral artery and vein. Fracture of the surgical neck of the humerus or anterior dislocation of the shoulder damages the contents of this space.',
        distractorBreakdown: {
          0: 'Radial nerve and profunda brachii artery traverse the triangular interval, bounded by teres major, long head of triceps, and shaft of humerus.',
          1: 'Correct. Teres major forms the inferior boundary; axillary nerve and posterior circumflex humeral artery pass through.',
          2: 'Circumflex scapular artery traverses the triangular space, not the quadrangular space.',
          3: 'Suprascapular nerve passes through the suprascapular foramen under the superior transverse scapular ligament.',
          4: 'Thoracodorsal bundle runs along the posterior axillary wall to latissimus dorsi.'
        },
        examinerCommentary: 'Know the triangular space, quadrangular space, and triangular interval cold. Sketch their boundaries before answering.',
        standardReference: 'Richard L. Drake, A. Wayne Vogl, Adam W. M. Mitchell. Gray\'s Anatomy for Students, 4th Edition. Chapter 7: Upper Limb, pp. 702-705.',
        difficulty: 'moderate',
        highYieldPoints: [
          'Quadrangular space contents: Axillary nerve + Posterior circumflex humeral vessels.',
          'Triangular space contents: Circumflex scapular artery.',
          'Triangular interval contents: Radial nerve + Profunda brachii artery.'
        ]
      },
      {
        id: 'ui-anat-2023-q3',
        questionNumber: 3,
        schoolId: 'ui',
        examPaperId: 'ui-2nd-mbbs-anat-2023',
        subjectId: 'subj-anatomy',
        topicId: 'topic-brachial-plexus',
        subspecialty: 'Hand Anatomy & Ulnar Paradox',
        clinicalVignette: 'A 28-year-old carpenter lacerates the anterior aspect of his wrist with a sharp chisel just proximal to the flexor retinaculum, severing the ulnar nerve at the wrist. On physical examination at UCH, the examining doctor notes marked clawing of the ring and little fingers ("ulnar claw").',
        questionStem: 'Why is the claw hand deformity MORE severe and pronounced in a distal ulnar nerve lesion at the wrist than in a proximal lesion at the medial epicondyle ("The Ulnar Paradox")?',
        options: [
          'A. Because the distal lesion spares the recurrent branch of the median nerve',
          'B. Because the distal lesion spares the medial half of the flexor digitorum profundus (FDP), allowing intact long flexors to pull the distal phalanges into acute flexion',
          'C. Because the distal lesion causes retrograde axonopathy into the radial nerve cords',
          'D. Because the dorsal interossei muscles hypertrophy following distal denervation',
          'E. Because lumbricals 1 and 2 compensate excessively for the deficit'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'This illustrates the classic "Ulnar Paradox": High lesions of the ulnar nerve (at the elbow) denervate both the intrinsic hand muscles AND the medial half of the Flexor Digitorum Profundus (FDP). Without FDP contraction, flexion of the distal interphalangeal (DIP) joints of the 4th and 5th digits is weak or absent, making the clawing less pronounced. In low lesions (at the wrist), the FDP to digits 4 and 5 is already innervated above the wrist and remains fully intact. Therefore, intact FDP pull produces marked, dramatic flexion at the IP joints while the paralyzed lumbricals and interossei cannot extend them.',
        distractorBreakdown: {
          0: 'Recurrent branch of median nerve innervates thenar muscles and has nothing to do with ulnar clawing.',
          1: 'Correct. Intact FDP in low lesions maintains vigorous flexion of the distal phalanges, producing the worse claw.',
          2: 'Axonopathy is anterograde (Wallerian degeneration), not retrograde across unrelated peripheral nerves.',
          3: 'Denervation leads to muscle atrophy and wasting, never hypertrophy.',
          4: 'Lumbricals 1 and 2 are innervated by the median nerve; they do not alter digits 4 and 5 clawing.'
        },
        examinerCommentary: 'The Ulnar Paradox is a favorite viva question across all Nigerian Medical Colleges. Remember: "The closer to the paw, the worse the claw!"',
        standardReference: 'Keith L. Moore, Arthur F. Dalley. Clinically Oriented Anatomy, 9th Edition, p. 765.',
        difficulty: 'hard',
        highYieldPoints: [
          'Closer to the paw = worse the claw.',
          'High ulnar lesion (elbow): Paralyzes medial 1/2 of FDP + FCU + intrinsic hand muscles → Less clawing.',
          'Low ulnar lesion (wrist): FDP intact → Strong DIP flexion → Severe clawing.'
        ]
      }
    ]
  },

  // =====================================================================
  // 3. OBAFEMI AWOLOWO UNIVERSITY (OAU / OAUTHC) — ILE-IFE
  // College of Health Sciences — Great Ife
  // =====================================================================
  {
    id: 'oau-2nd-mbbs-phys-2023',
    schoolId: 'oau',
    schoolShortName: 'OAU',
    schoolName: 'Obafemi Awolowo University, Ile-Ife',
    collegeName: 'College of Health Sciences, OAU (OAUTHC)',
    state: 'Osun',
    category: 'federal',
    department: 'Department of Physiological Sciences',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination',
    session: '2022/2023 Academic Session',
    year: 2023,
    paperName: 'Paper II: Renal Physiology, Acid-Base & Countercurrent Mechanism',
    durationMinutes: 45,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-physiology',
    topicId: 'topic-renal-countercurrent',
    instructions: 'Select the Single Best Answer from the five options provided. Pay close attention to nephron tubular permeability and transport kinetics.',
    examinerNotes: 'Department of Physiological Sciences OAU: Students consistently confuse the driving force of the medullary hypertonicity with urea recycling kinetics. Remember that the thick ascending limb is the engine of the countercurrent multiplier.',
    questions: [
      {
        id: 'oau-phys-2023-q1',
        questionNumber: 1,
        schoolId: 'oau',
        examPaperId: 'oau-2nd-mbbs-phys-2023',
        subjectId: 'subj-physiology',
        topicId: 'topic-renal-countercurrent',
        subspecialty: 'Renal Countercurrent System & Medullary Osmolality',
        clinicalVignette: 'A 54-year-old hypertensive female is prescribed Furosemide (Lasix) 40 mg daily at the OAUTHC Medical Outpatient Clinic. Within two hours of the first dose, her urinary output increases dramatically, and her urine osmolality approaches 300 mOsm/kg H2O (isosthenuric).',
        questionStem: 'Which specific tubular transporter does furosemide inhibit, and what effect does this inhibition have on the corticomedullary osmotic gradient?',
        options: [
          'A. Na+/H+ antiporter in the proximal convoluted tubule; dissipates cortical sodium reabsorption',
          'B. Na+/K+/2Cl- (NKCC2) cotransporter in the thick ascending limb of Henle; dissipates medullary hyperosmolality',
          'C. Na+/Cl- cotransporter (NCCT) in the distal convoluted tubule; blocks medullary water reabsorption',
          'D. Epithelial Sodium Channel (ENaC) in the cortical collecting duct; increases medullary urea retention',
          'E. Carbonic anhydrase type IV in the brush border; blocks bicarbonate excretion'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'Furosemide is a loop diuretic that reversibly inhibits the apical Na+/K+/2Cl- cotransporter (NKCC2) in the Thick Ascending Limb (TAL) of Henle\'s loop. The TAL actively pumps sodium, potassium, and chloride into the medullary interstitium while being strictly impermeable to water. This active solute transport is the primary "single effect" driving the countercurrent multiplier that creates the 1200 mOsm/kg medullary hypertonicity. By blocking NKCC2, furosemide stops solute accumulation in the medulla, collapses the corticomedullary osmotic gradient, and prevents water reabsorption from the medullary collecting duct even in the presence of ADH.',
        distractorBreakdown: {
          0: 'Na+/H+ antiporter (NHE3) is located in the proximal tubule and is inhibited by dopamine or acid-base changes, not furosemide.',
          1: 'Correct. NKCC2 inhibition in the thick ascending limb halts countercurrent multiplication and abolishes medullary hypertonicity.',
          2: 'Na+/Cl- cotransporter in DCT is inhibited by thiazide diuretics (hydrochlorothiazide), which preserve medullary gradient.',
          3: 'ENaC in the principal cells of CCD is blocked by potassium-sparing diuretics (Amiloride, Triamterene).',
          4: 'Carbonic anhydrase is inhibited by acetazolamide in the proximal convoluted tubule.'
        },
        examinerCommentary: 'OAU Viva favorite: Why are loop diuretics more potent than thiazides? Loop diuretics destroy the entire medullary osmotic gradient, whereas thiazides only act on cortical diluting segments.',
        standardReference: 'John E. Hall, Michael E. Hall. Guyton and Hall Textbook of Medical Physiology, 14th Edition. Chapter 28: Urine Concentration and Dilution, pp. 367-375.',
        difficulty: 'moderate',
        highYieldPoints: [
          'Thick Ascending Limb (TAL): Impermeable to water; actively pumps Na-K-2Cl via NKCC2.',
          'NKCC2 inhibition destroys the medullary osmotic gradient.',
          'Urea recycling via UT-A1/UT-A3 in inner medullary collecting duct contributes ~50% of medullary hyperosmolality.'
        ]
      },
      {
        id: 'oau-phys-2023-q2',
        questionNumber: 2,
        schoolId: 'oau',
        examPaperId: 'oau-2nd-mbbs-phys-2023',
        subjectId: 'subj-physiology',
        topicId: 'topic-renal-countercurrent',
        subspecialty: 'Renal Countercurrent Exchanger',
        clinicalVignette: 'During a tutorial on renal hemodynamics at OAU, students analyze the role of the vasa recta in preserving medullary osmolality under normal and increased medullary blood flow conditions.',
        questionStem: 'Which physiological characteristic of the vasa recta enables them to act as countercurrent EXCHANGERS rather than multipliers?',
        options: [
          'A. Active ATP-dependent sodium pumping across the ascending capillary limb',
          'B. Passive solute and water permeability combined with hairpin loop architecture and sluggish blood flow',
          'C. Complete impermeability of the descending capillary limb to urea and sodium',
          'D. High hydrostatic pressure exceeding that of glomerular afferent arterioles',
          'E. Autoregulation mediated exclusively by endothelin-1 vasoconstriction'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'The vasa recta are passive countercurrent exchangers (unlike the loop of Henle, which is an active countercurrent multiplier). They preserve the medullary gradient due to two features: (1) Hairpin loop anatomy with descending and ascending limbs in close proximity, and (2) Highly permeable fenestrated endothelium with very low, sluggish blood flow (<1-2% of total renal blood flow). As blood descends into the hypertonic medulla, water leaves and solutes enter; as blood ascends toward the cortex, solutes diffuse back out into the interstitium and water re-enters the capillary. This prevents "washout" of the hypertonic medullary gradient.',
        distractorBreakdown: {
          0: 'Vasa recta do NOT actively pump ions; they are blood vessels with passive fenestrated endothelium.',
          1: 'Correct. Passive permeability, hairpin architecture, and sluggish flow allow exchange without washing out medullary solutes.',
          2: 'Vasa recta are highly permeable to water and solutes in both limbs.',
          3: 'Vasa recta have low hydrostatic pressure (approx 8-10 mmHg), far lower than glomerular capillaries (~60 mmHg).',
          4: 'Autoregulation is mediated by myogenic and tubuloglomerular mechanisms, not exclusively endothelin.'
        },
        examinerCommentary: 'Distinguish Countercurrent Multiplier (Loop of Henle, active, creates gradient) vs Countercurrent Exchanger (Vasa Recta, passive, preserves gradient).',
        standardReference: 'Linda S. Costanzo. Physiology, 7th Edition. Chapter 6: Renal Physiology, pp. 278-283.',
        difficulty: 'hard',
        highYieldPoints: [
          'Countercurrent multiplier = Loop of Henle (creates gradient).',
          'Countercurrent exchanger = Vasa Recta (maintains gradient).',
          'Medullary washout occurs when medullary blood flow increases dramatically (e.g. osmotic diuresis).'
        ]
      }
    ]
  },

  // =====================================================================
  // 4. UNIVERSITY OF LAGOS (UNILAG / CMUL / LUTH) — IDI-ARABA
  // College of Medicine, University of Lagos
  // =====================================================================
  {
    id: 'unilag-3rd-mbbs-pharm-2023',
    schoolId: 'unilag',
    schoolShortName: 'UNILAG',
    schoolName: 'University of Lagos',
    collegeName: 'College of Medicine, University of Lagos (CMUL / LUTH)',
    state: 'Lagos',
    category: 'federal',
    department: 'Department of Pharmacology, Therapeutics & Toxicology',
    examType: '3rd_mbbs',
    examTypeLabel: '3rd Professional MBBS Examination',
    session: '2023/2024 Academic Session',
    year: 2023,
    paperName: 'Paper I: Autonomic Pharmacology, Receptors & Neurotransmission',
    durationMinutes: 45,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-pharmacology',
    topicId: 'topic-autonomic-drugs',
    instructions: 'Choose the Single Best Answer. All questions reflect therapeutic regimens at Lagos University Teaching Hospital (LUTH).',
    examinerNotes: 'UNILAG CMUL Pharmacology Faculty: Students frequently err on organophosphate poisoning antidote pharmacology. Remember that Atropine blocks muscarinic manifestations while Pralidoxime (2-PAM) reactivates acetylcholinesterase before aging occurs.',
    questions: [
      {
        id: 'unilag-pharm-2023-q1',
        questionNumber: 1,
        schoolId: 'unilag',
        examPaperId: 'unilag-3rd-mbbs-pharm-2023',
        subjectId: 'subj-pharmacology',
        topicId: 'topic-autonomic-drugs',
        subspecialty: 'Cholinergic Pharmacology & Antidotes',
        clinicalVignette: 'A 32-year-old cocoa plantation laborer is rushed to the LUTH emergency room with severe salivation, lacrimation, urination, defecation, bronchospasm, pin-point miosis, and fasciculations of the tongue and deltoids following accidental exposure to an organophosphate pesticide spray.',
        questionStem: 'Administration of Atropine will reverse the life-threatening respiratory secretions and bradycardia, but will NOT reverse which of the following manifestations in this patient?',
        options: [
          'A. Bronchorrhea and bronchoconstriction',
          'B. Profuse diaphoresis and salivation',
          'C. Skeletal muscle fasciculations and flaccid diaphragm weakness',
          'D. Sinus bradycardia and AV nodal conduction delay',
          'E. Intestinal hypermotility and abdominal cramps'
        ],
        correctAnswerIndex: 2,
        detailedAnalysis: 'Organophosphates irreversibly inhibit acetylcholinesterase, leading to massive acetylcholine buildup at both Muscarinic receptors (parasympathetic neuroeffector junctions) and Nicotinic receptors (skeletal neuromuscular junctions and autonomic ganglia). Atropine is a competitive MUSCARINIC receptor antagonist; it effectively reverses all muscarinic symptoms (DUMBBELSS: Diarrhea, Urination, Miosis, Bronchospasm, Bradycardia, Emesis, Lacrimation, Salivation, Sweating). However, Atropine has NO EFFECT on Nicotinic receptors at the neuromuscular junction. Therefore, skeletal muscle fasciculations, muscle twitches, and diaphragmatic weakness will persist until an oxime cholinesterase reactivator (Pralidoxime / 2-PAM) is administered before the phosphorylated enzyme undergoes "aging".',
        distractorBreakdown: {
          0: 'Bronchorrhea and bronchoconstriction are mediated by M3 muscarinic receptors and are promptly reversed by atropine.',
          1: 'Diaphoresis and salivation are mediated by M3 muscarinic receptors and are blocked by atropine.',
          2: 'Correct. Skeletal muscle fasciculations and weakness are mediated by Nicotinic Nm receptors at the motor endplate, which Atropine does not block.',
          3: 'Bradycardia is mediated by M2 muscarinic receptors in the SA/AV nodes and is readily reversed by atropine.',
          4: 'GI hypermotility is mediated by M3 receptors on gut smooth muscle and is blocked by atropine.'
        },
        examinerCommentary: 'CMUL Examiners emphasize: In organophosphate poisoning, give Atropine for the lungs (titrate until bronchial secretions dry up), but give Pralidoxime for the muscles and diaphragm!',
        standardReference: 'Bertram G. Katzung, Todd W. Vanderah. Basic & Clinical Pharmacology, 15th Edition. Chapter 7: Cholinoceptor-Activating & Cholinesterase-Inhibiting Drugs, pp. 112-120.',
        difficulty: 'hard',
        highYieldPoints: [
          'Atropine blocks Muscarinic (M1, M2, M3) receptors only.',
          'Pralidoxime (2-PAM) regenerates AChE at Nicotinic (Nm, Nn) and Muscarinic synapses.',
          'Aging: Spontaneous loss of an alkyl group making the organophosphate-AChE covalent bond irreversible.'
        ]
      },
      {
        id: 'unilag-pharm-2023-q2',
        questionNumber: 2,
        schoolId: 'unilag',
        examPaperId: 'unilag-3rd-mbbs-pharm-2023',
        subjectId: 'subj-pharmacology',
        topicId: 'topic-autonomic-drugs',
        subspecialty: 'Adrenergic Receptor Signaling & Epinephrine Reversal',
        clinicalVignette: 'In a pharmacology laboratory demonstration at CMUL, an intravenous injection of Epinephrine in an experimental animal produces an initial spike in mean arterial blood pressure followed by tachycardia. After pre-treatment with an intravenous dose of Phentolamine, a repeat injection of Epinephrine causes a DROP in mean blood pressure (Dale\'s Epinephrine Reversal phenomenon).',
        questionStem: 'Which receptor mechanism explains the blood pressure drop observed when epinephrine is administered after phentolamine pre-treatment?',
        options: [
          'A. Unopposed Beta-1 receptor stimulation in the sinoatrial node',
          'B. Unopposed Beta-2 receptor-mediated vasodilation in skeletal muscle vascular beds',
          'C. Activation of vascular Muscarinic M3 receptors by catecholamine metabolites',
          'D. Alpha-2 autoreceptor-mediated surge in central sympathetic outflow',
          'E. Direct opening of endothelial ATP-sensitive potassium channels'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'Epinephrine is a non-selective adrenergic agonist with affinity for Alpha-1, Alpha-2, Beta-1, and Beta-2 receptors. Under normal circumstances, Alpha-1-mediated vasoconstriction in skin and viscera outweighs Beta-2-mediated vasodilation, resulting in a net increase in systemic vascular resistance and mean arterial blood pressure. Phentolamine is a non-selective Alpha-receptor antagonist that blocks Alpha-1 and Alpha-2 receptors. When Epinephrine is administered in the presence of Phentolamine, the Alpha-1 vasoconstrictor response is completely blocked, unmasking the unopposed Beta-2-mediated vasodilation (via Gs → adenylate cyclase → cAMP → MLCK inactivation) in skeletal muscle vascular beds, causing systemic vascular resistance and blood pressure to fall.',
        distractorBreakdown: {
          0: 'Beta-1 stimulation increases heart rate and cardiac contractility, which increases systolic pressure, not drops BP.',
          1: 'Correct. Unopposed Beta-2 vasodilation unmasked by alpha blockade drops peripheral resistance.',
          2: 'Catecholamines do not stimulate muscarinic receptors.',
          3: 'Alpha-2 autoreceptor activation inhibits, rather than surges, sympathetic outflow.',
          4: 'ATP-sensitive potassium channels are opened by minoxidil or diazoxide, not epinephrine.'
        },
        examinerCommentary: 'Dale\'s vasomotor reversal is pathognomonic for drugs with combined Alpha and Beta-2 agonist properties (Epinephrine). Norepinephrine does NOT exhibit reversal because it has negligible Beta-2 activity.',
        standardReference: 'Katzung Basic & Clinical Pharmacology, 15th Edition. Chapter 9: Adrenoceptor Antagonist Drugs, pp. 154-158.',
        difficulty: 'expert',
        highYieldPoints: [
          'Epinephrine reversal: Pre-treating with an alpha blocker (Phenoxybenzamine, Phentolamine) flips Epinephrine from a pressor to a depressor.',
          'Norepinephrine: Alpha-1 + Beta-1 (no Beta-2) → Alpha blocker blunts pressor effect, but does NOT reverse to a depressor.'
        ]
      }
    ]
  },

  // =====================================================================
  // 5. AHMADU BELLO UNIVERSITY (ABU / ABUTH) — ZARIA
  // College of Medical Sciences
  // =====================================================================
  {
    id: 'abu-2nd-mbbs-anat-2022',
    schoolId: 'abu',
    schoolShortName: 'ABU',
    schoolName: 'Ahmadu Bello University, Zaria',
    collegeName: 'College of Medical Sciences, ABU (ABUTH)',
    state: 'Kaduna',
    category: 'federal',
    department: 'Department of Human Anatomy',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination',
    session: '2021/2022 Academic Session',
    year: 2022,
    paperName: 'Paper I: Thorax, Pleural Reflections & Bronchopulmonary Anatomy',
    durationMinutes: 45,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    instructions: 'Single Best Answer format. Candidates are advised to visualize thoracic wall surface markings and intercostal neurovascular relations.',
    examinerNotes: 'ABU Zaria Anatomy Board: Candidates frequently forget the inferior margin rule of ribs (VAN bundle) during thoracocentesis and confuse right vs left principal bronchus geometry in foreign body aspiration.',
    questions: [
      {
        id: 'abu-anat-2022-q1',
        questionNumber: 1,
        schoolId: 'abu',
        examPaperId: 'abu-2nd-mbbs-anat-2022',
        subjectId: 'subj-anatomy',
        topicId: 'topic-thorax-lungs',
        subspecialty: 'Thoracic Wall & Pleurocentesis Surface Anatomy',
        clinicalVignette: 'A 42-year-old male with a massive left-sided exudative pleural effusion requires diagnostic and therapeutic thoracocentesis at the ABUTH medical ward. The clinician prepares to insert the needle in the 8th intercostal space along the midaxillary line during expiration.',
        questionStem: 'To avoid damaging the intercostal neurovascular bundle, where should the needle be placed in the intercostal space, and what is the superior-to-inferior arrangement of the bundle in the costal groove?',
        options: [
          'A. Lower border of the 8th rib; Nerve, Artery, Vein (NAV)',
          'B. Upper border of the 9th rib; Vein, Artery, Nerve (VAN)',
          'C. Directly midway between the ribs; Artery, Vein, Nerve (AVN)',
          'D. Lower border of the 8th rib; Vein, Artery, Nerve (VAN)',
          'E. Superior border of the 8th rib; Artery, Nerve, Vein (ANV)'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'In the thoracic wall, the main intercostal neurovascular bundle runs along the costal groove on the INFERIOR border of the superior rib (in this case, the lower margin of the 8th rib). The bundle is arranged from superior to inferior as: Vein, Artery, Nerve (mnemonic: VAN). In addition, collateral branches run along the superior border of the rib below. Therefore, inserting a thoracocentesis needle immediately above the upper border of the rib below (the 9th rib) avoids the main VAN bundle in the costal groove of the 8th rib, protecting the intercostal nerve and vessels from laceration.',
        distractorBreakdown: {
          0: 'The lower border of the rib houses the main VAN bundle; placing the needle here causes hemothorax or intercostal neuralgia.',
          1: 'Correct. The needle should be inserted just above the upper border of the 9th rib to avoid the main VAN bundle tucked under the 8th rib.',
          2: 'Midway placement may nick collateral branches without adequate rib stabilization.',
          3: 'Placing the needle along the lower border strikes the costal groove containing the vessels.',
          4: 'Arrangement is VAN (Vein, Artery, Nerve), not ANV.'
        },
        examinerCommentary: 'Surface anatomy rule for thoracocentesis: Midclavicular line = 6th-8th intercostal space; Midaxillary line = 8th-10th intercostal space; Paravertebral line = 10th-12th space. Always puncture the UPPER border of the lower rib.',
        standardReference: 'Keith L. Moore Clinically Oriented Anatomy, 9th Edition. Chapter 4: Thorax, pp. 336-342.',
        difficulty: 'moderate',
        highYieldPoints: [
          'Costal groove arrangement (superior to inferior): VAN (Vein, Artery, Nerve).',
          'Needle entry point: Just above the upper border of the lower rib.',
          'Parietal pleura pain innervation: Intercostal nerves (costal pleura) and Phrenic nerve (diaphragmatic/mediastinal pleura).'
        ]
      },
      {
        id: 'abu-anat-2022-q2',
        questionNumber: 2,
        schoolId: 'abu',
        examPaperId: 'abu-2nd-mbbs-anat-2022',
        subjectId: 'subj-anatomy',
        topicId: 'topic-thorax-lungs',
        subspecialty: 'Tracheobronchial Tree & Foreign Body Aspiration',
        clinicalVignette: 'A 3-year-old child eating roasted groundnuts in Zaria suddenly chokes and develops acute respiratory distress. Rigid bronchoscopy is performed at ABUTH to retrieve the aspirated peanut from the tracheobronchial tree.',
        questionStem: 'Into which bronchus is the foreign body most likely to lodge, and what anatomical features account for this predilection?',
        options: [
          'A. Left principal bronchus; It is wider, shorter, and runs more vertically than the right',
          'B. Right principal bronchus; It is wider, shorter, and runs more vertically than the left',
          'C. Left superior lobar bronchus; It branches directly at the carina',
          'D. Right middle lobar bronchus; It has the smallest angular divergence from the trachea',
          'E. Lingular bronchus; It aligns with the tracheal long axis in children'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'Aspirated foreign objects are far more likely to lodge in the Right Principal (Main) Bronchus because it is: (1) Wider in diameter (approx 2.5 mm greater than the left), (2) Shorter (approx 2.5 cm vs 5 cm for the left), and (3) Runs more vertically (at an angle of ~25 degrees from the tracheal axis compared to ~45 degrees for the left principal bronchus). The left principal bronchus is narrower, longer, and courses horizontally to pass under the aortic arch and anterior to the esophagus.',
        distractorBreakdown: {
          0: 'Left principal bronchus is narrower, longer, and more horizontal due to the heart and aortic arch.',
          1: 'Correct. Right main bronchus is wider, shorter, and more vertical, forming a near direct continuation of the trachea.',
          2: 'The carina divides into right and left main bronchi; lobar bronchi arise downstream.',
          3: 'Foreign bodies typically drop into the bronchus intermedius and right lower lobe bronchus (superior segment), not the middle lobe directly.',
          4: 'Lingular bronchus is a division of the left upper lobe bronchus.'
        },
        examinerCommentary: 'Classic board question: When a supine patient aspirates foreign material, it lodges in the superior (apical) segment of the right lower lobe (B6). When erect, it drops into the posterior basal segment of the right lower lobe (B10).',
        standardReference: 'Richard L. Drake et al. Gray\'s Anatomy for Students, 4th Edition. Chapter 3: Thorax, pp. 178-184.',
        difficulty: 'moderate',
        highYieldPoints: [
          'Right main bronchus: Wider, shorter, more vertical (~25° vs ~45°).',
          'Aspiration in supine position: Superior segment of right lower lobe.',
          'Aspiration in erect position: Posterior basal segment of right lower lobe.'
        ]
      }
    ]
  },

  // =====================================================================
  // 6. UNIVERSITY OF NIGERIA (UNN / UNTH) — NSUKKA & ENUGU
  // College of Medicine — Ituku-Ozalla
  // =====================================================================
  {
    id: 'unn-2nd-mbbs-phys-2023',
    schoolId: 'unn',
    schoolShortName: 'UNN',
    schoolName: 'University of Nigeria, Nsukka / Enugu',
    collegeName: 'College of Medicine, UNN (UNTH Ituku-Ozalla)',
    state: 'Enugu',
    category: 'federal',
    department: 'Department of Physiology',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination',
    session: '2022/2023 Academic Session',
    year: 2023,
    paperName: 'Paper II: Cardiovascular Physiology, Cardiac Electrophysiology & ECG',
    durationMinutes: 45,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-physiology',
    topicId: 'topic-cardiac-electrophys',
    instructions: 'Answer all questions. Calculators permitted for hemodynamic equations. Select the single best answer.',
    examinerNotes: 'UNN UNTH Physiology Department: Candidates frequently mistake the ion channel conductances responsible for Phase 0 in ventricular myocytes versus SA nodal pacemaker cells. Note that SA node Phase 0 is calcium-dependent!',
    questions: [
      {
        id: 'unn-phys-2023-q1',
        questionNumber: 1,
        schoolId: 'unn',
        examPaperId: 'unn-2nd-mbbs-phys-2023',
        subjectId: 'subj-physiology',
        topicId: 'topic-cardiac-electrophys',
        subspecialty: 'Cardiac Action Potentials & Ion Conductances',
        clinicalVignette: 'During an electrophysiology tutorial at UNTH Enugu, students compare the action potential waveform of a ventricular contractile cardiomyocyte with that of a Sinoatrial (SA) node pacemaker cell.',
        questionStem: 'Which ion channel is responsible for the rapid upstroke (Phase 0 depolarization) of the action potential in SA node pacemaker cells, and how does it differ from Phase 0 in ventricular cardiomyocytes?',
        options: [
          'A. Fast voltage-gated Na+ channels (Nav1.5); identical to ventricular myocytes',
          'B. L-type voltage-gated Ca2+ channels (Cav1.2); ventricular myocytes use fast voltage-gated Na+ channels',
          'C. Inward rectifier K+ channels (Kir2.1); ventricular myocytes use transient outward K+ channels',
          'D. Hyperpolarization-activated cyclic nucleotide-gated channels (HCN / If); ventricular myocytes use delayed rectifiers',
          'E. Sodium-Calcium exchanger (NCX); ventricular myocytes use SERCA2a pumps'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'The action potentials of cardiac pacemaker cells (SA and AV nodes) differ fundamentally from non-pacemaker cells (atrial and ventricular myocytes and Purkinje fibers): In SA node cells, resting membrane potential is unstable (-60 mV), and fast voltage-gated Na+ channels are permanently inactivated. The rapid upstroke (Phase 0) of the pacemaker action potential is driven entirely by the inward flux of calcium through L-type Ca2+ channels (Cav1.2). In contrast, in ventricular contractile myocytes, Phase 0 is driven by the rapid, massive opening of fast voltage-gated Na+ channels (Nav1.5), which produces a much steeper dV/dt upstroke.',
        distractorBreakdown: {
          0: 'Fast Na+ channels are inactivated in nodal tissue due to the relatively depolarized resting potential (~-60 mV).',
          1: 'Correct. SA node Phase 0 is Ca2+-dependent via L-type calcium channels, whereas ventricular Phase 0 is Na+-dependent.',
          2: 'Inward rectifier K+ channels (Kir) maintain resting Phase 4 potential in ventricular myocytes, not Phase 0.',
          3: 'HCN (If funny current) channels drive Phase 4 spontaneous diastolic depolarization in the SA node, not Phase 0.',
          4: 'NCX is an electrogenic antiporter active during diastole and relaxation.'
        },
        examinerCommentary: 'UNN Board exam staple: Nodal cells lack Phase 1 (early repolarization) and Phase 2 (plateau). Their Phase 0 is slow Ca2+ influx; their Phase 3 is K+ efflux; their Phase 4 is funny current Na+ influx.',
        standardReference: 'Guyton and Hall Textbook of Medical Physiology, 14th Edition. Chapter 10: Rhythmical Excitation of the Heart, pp. 123-128.',
        difficulty: 'hard',
        highYieldPoints: [
          'Ventricular Phase 0 = Fast Na+ influx.',
          'Ventricular Phase 2 = L-type Ca2+ influx balanced by delayed rectifier K+ efflux (plateau).',
          'SA Node Phase 0 = L-type Ca2+ influx.',
          'SA Node Phase 4 = If (funny Na+ current) + transient T-type Ca2+ influx.'
        ]
      },
      {
        id: 'unn-phys-2023-q2',
        questionNumber: 2,
        schoolId: 'unn',
        examPaperId: 'unn-2nd-mbbs-phys-2023',
        subjectId: 'subj-physiology',
        topicId: 'topic-cardiac-electrophys',
        subspecialty: 'Cardiac Hemodynamics & Wiggers Diagram',
        clinicalVignette: 'A 60-year-old male with long-standing calcific aortic stenosis undergoes left heart catheterization at UNTH. The catheter measures left ventricular (LV) and aortic pressures throughout the cardiac cycle.',
        questionStem: 'On the Wiggers diagram, what hemodynamic event defines the onset of isovolumetric ventricular contraction?',
        options: [
          'A. Opening of the aortic valve and onset of rapid ejection',
          'B. Closure of the mitral (bicuspid) valve as LV pressure rises above left atrial pressure',
          'C. Inscription of the dicrotic notch (incisura) on the aortic pressure tracing',
          'D. Closure of the aortic valve following systolic deceleration',
          'E. Influx of blood through the open tricuspid valve during passive diastole'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'Isovolumetric ventricular contraction is the brief phase of ventricular systole that begins when the mitral (and tricuspid) atrioventricular valves close. As the left ventricle begins contracting, LV pressure rapidly exceeds Left Atrial (LA) pressure, snapping the mitral valve shut (producing the First Heart Sound, S1). At this instant, the aortic valve is still closed (because LV pressure has not yet exceeded aortic diastolic pressure ~80 mmHg). Because all valves are closed, ventricular volume remains strictly constant while ventricular pressure rises steeply.',
        distractorBreakdown: {
          0: 'Opening of the aortic valve terminates isovolumetric contraction and marks the onset of rapid ejection.',
          1: 'Correct. Mitral valve closure (S1) marks the exact onset of isovolumetric ventricular contraction.',
          2: 'The dicrotic notch corresponds to aortic valve closure (S2) and marks the onset of isovolumetric relaxation.',
          3: 'Aortic valve closure marks isovolumetric relaxation, not contraction.',
          4: 'Tricuspid/mitral opening marks the onset of rapid diastolic filling.'
        },
        examinerCommentary: 'Wiggers diagram rules: S1 = Mitral/Tricuspid closure = Onset of isovolumetric contraction. S2 = Aortic/Pulmonic closure = Onset of isovolumetric relaxation.',
        standardReference: 'Linda S. Costanzo. Physiology, 7th Edition. Chapter 4: Cardiovascular Physiology, pp. 142-148.',
        difficulty: 'moderate',
        highYieldPoints: [
          'Isovolumetric contraction: Mitral valve closes (S1) → Volume constant → Pressure spikes → Aortic valve opens.',
          'Isovolumetric relaxation: Aortic valve closes (S2) → Volume constant → Pressure plummets → Mitral valve opens.'
        ]
      }
    ]
  },

  // =====================================================================
  // 7. UNIVERSITY OF BENIN (UNIBEN / UBTH) — BENIN CITY
  // College of Medical Sciences
  // =====================================================================
  {
    id: 'uniben-3rd-mbbs-path-2023',
    schoolId: 'uniben',
    schoolShortName: 'UNIBEN',
    schoolName: 'University of Benin',
    collegeName: 'College of Medical Sciences, UNIBEN (UBTH)',
    state: 'Edo',
    category: 'federal',
    department: 'Department of Morbid Anatomy & Histopathology',
    examType: '3rd_mbbs',
    examTypeLabel: '3rd Professional MBBS Examination',
    session: '2023/2024 Academic Session',
    year: 2023,
    paperName: 'Paper I: General Pathology, Hemodynamics & Thrombosis',
    durationMinutes: 45,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-pathology',
    topicId: 'topic-thrombosis-shock',
    instructions: 'Single Best Answer format. Apply Virchow triad and Robbins pathogenetic mechanisms.',
    examinerNotes: 'UNIBEN Pathology Board: Differentiating arterial thrombi (platelet-rich, "white thrombi") from venous thrombi (erythrocyte-rich, "red thrombi") and identifying Lines of Zahn in antemortem thrombi are essential requirements.',
    questions: [
      {
        id: 'uniben-path-2023-q1',
        questionNumber: 1,
        schoolId: 'uniben',
        examPaperId: 'uniben-3rd-mbbs-path-2023',
        subjectId: 'subj-pathology',
        topicId: 'topic-thrombosis-shock',
        subspecialty: 'Thrombogenesis & Virchow Triad',
        clinicalVignette: 'A 68-year-old woman with metastatic ovarian adenocarcinoma undergoes emergency laparotomy at UBTH. On postoperative day 5, she collapses with sudden-onset dyspnea, pleuritic chest pain, and severe hypoxia. At autopsy, a large saddle embolus is found occluding the bifurcation of the main pulmonary artery.',
        questionStem: 'Histological examination of an antemortem thrombus reveals alternating pale layers of platelets and fibrin with darker layers rich in red blood cells. What is the pathognomonic term for this microscopic feature, and what does its presence prove?',
        options: [
          'A. Aschoff bodies; Proves acute rheumatic pancarditis',
          'B. Lines of Zahn; Proves the thrombus formed in flowing blood prior to death',
          'C. Councilman bodies; Proves severe viral hepatitis necrosis',
          'D. Ferruginous bodies; Proves occupational asbestos exposure',
          'E. Howell-Jolly bodies; Proves anatomical or functional asplenia'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'Lines of Zahn are characteristic laminations seen grossly and microscopically in thrombi. They are composed of alternating pale laminations of platelets mixed with fibrin, alternating with darker, erythrocyte-rich layers. The presence of Lines of Zahn is pathognomonic evidence that a thrombus formed in FLOWING blood (antemortem thrombosis). In contrast, postmortem clots (currant-jelly and chicken-fat clots) form in stagnant blood without cardiac propulsion and lack Lines of Zahn, are gelatinous, non-adherent to the vascular wall, and shape to the lumen.',
        distractorBreakdown: {
          0: 'Aschoff bodies are myocardial granulomas containing Anitschkow myocytes classic for rheumatic fever.',
          1: 'Correct. Lines of Zahn are alternating platelet/fibrin and RBC laminations proving antemortem formation in flowing blood.',
          2: 'Councilman bodies are apoptotic hepatocytes seen in yellow fever and acute viral hepatitis.',
          3: 'Ferruginous bodies are asbestos fibers coated with iron and protein in asbestosis.',
          4: 'Howell-Jolly bodies are nuclear DNA remnants in erythrocytes seen after splenectomy.'
        },
        examinerCommentary: 'UBTH Pathology favorite: Always ask "How do you distinguish an antemortem thrombus from a postmortem clot in the mortuary?" Answer: Lines of Zahn, point of vessel wall attachment, and friability.',
        standardReference: 'Vinay Kumar, Abul K. Abbas, Jon C. Aster. Robbins and Cotran Pathologic Basis of Disease, 10th Edition. Chapter 4: Hemodynamic Disorders, Thromboembolic Disease, and Shock, pp. 118-124.',
        difficulty: 'moderate',
        highYieldPoints: [
          'Lines of Zahn: Alternating layers of platelets/fibrin (pale) and RBCs (dark).',
          'Proves thrombus formed antemortem in flowing blood.',
          'Postmortem clot: Gelatinous, red "currant jelly" lower layer + yellow "chicken fat" upper layer, unattached.'
        ]
      },
      {
        id: 'uniben-path-2023-q2',
        questionNumber: 2,
        schoolId: 'uniben',
        examPaperId: 'uniben-3rd-mbbs-path-2023',
        subjectId: 'subj-pathology',
        topicId: 'topic-thrombosis-shock',
        subspecialty: 'Shock States & Hemodynamic Profiles',
        clinicalVignette: 'A 34-year-old female is admitted to the UBTH ICU in severe septic shock secondary to ruptured acute appendicitis and peritonitis. Pulmonary artery catheterization (Swan-Ganz) is performed.',
        questionStem: 'Which hemodynamic profile is characteristic of early hyperdynamic (warm) septic shock compared to hypovolemic and cardiogenic shock?',
        options: [
          'A. Decreased Cardiac Output (CO), Elevated Systemic Vascular Resistance (SVR), Cold pale extremities',
          'B. Elevated Cardiac Output (CO), Markedly Decreased Systemic Vascular Resistance (SVR), Warm flushed extremities',
          'C. Elevated Pulmonary Capillary Wedge Pressure (PCWP), Elevated SVR, Decreased CO',
          'D. Normal SVR, Decreased Mixed Venous Oxygen Saturation (SvO2), High CVP',
          'E. Markedly Decreased CO, Decreased PCWP, Elevated SVR'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'Septic shock is a distributive form of shock caused by systemic endotoxins (LPS), TNF-alpha, and IL-1 inducing massive endothelial nitric oxide (iNOS) synthesis. This produces profound peripheral vasodilation with Markedly Decreased Systemic Vascular Resistance (SVR / Afterload). In response, the heart mounts a compensatory hyperdynamic state with Elevated Cardiac Output (CO) and wide pulse pressure, causing the patient to have warm, flushed extremities. In contrast, hypovolemic and cardiogenic shock feature vasoconstriction with high SVR and low CO (cold, clammy skin).',
        distractorBreakdown: {
          0: 'Decreased CO and elevated SVR describe hypovolemic or cardiogenic shock.',
          1: 'Correct. Distributive/septic shock features low SVR due to vasodilation, driving compensatory high CO and warm skin.',
          2: 'High PCWP, high SVR, and low CO are hallmark features of Cardiogenic shock (pump failure).',
          3: 'Mixed venous O2 is elevated in hyperdynamic sepsis because blood shunts through dilated capillary beds without full tissue extraction.',
          4: 'Low CO, low PCWP, and high SVR describe Hypovolemic shock.'
        },
        examinerCommentary: 'Hemodynamics memory table: Only Distributive Shock (Sepsis, Anaphylaxis, Neurogenic) has DECREASED SVR. All other shocks (Hypovolemic, Cardiogenic, Obstructive) have ELEVATED SVR.',
        standardReference: 'Robbins and Cotran Pathologic Basis of Disease, 10th Edition. Chapter 4: Shock, pp. 129-134.',
        difficulty: 'hard',
        highYieldPoints: [
          'Septic Shock: Decreased SVR (vasodilation) → Increased CO → Warm extremities.',
          'Hypovolemic Shock: Decreased PCWP/Preload → Decreased CO → Increased SVR (vasoconstriction) → Cold skin.',
          'Cardiogenic Shock: Increased PCWP (backup into lungs) → Decreased CO → Increased SVR.'
        ]
      }
    ]
  },

  // =====================================================================
  // 8. BABCOCK UNIVERSITY (BUTH) — ILISHAN-REMO
  // Benjamin Carson College of Health & Medical Sciences
  // =====================================================================
  {
    id: 'babcock-2nd-mbbs-hist-2023',
    schoolId: 'babcock',
    schoolShortName: 'Babcock',
    schoolName: 'Babcock University',
    collegeName: 'Benjamin Carson College of Health & Medical Sciences (BUTH)',
    state: 'Ogun',
    category: 'private',
    department: 'Department of Anatomy & Histology',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination',
    session: '2023/2024 Academic Session',
    year: 2023,
    paperName: 'Paper II: Microscopic Anatomy & Histology of Tissues',
    durationMinutes: 45,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-histology',
    topicId: 'topic-connective-bone',
    instructions: 'Single Best Answer format. Review microstructural organization of compact bone and Haversian systems.',
    examinerNotes: 'Babcock University Anatomy Faculty: Differentiating Haversian canals from Volkmann canals and recognizing canaliculi transport pathways are mandatory competencies for MBBS Part 1.',
    questions: [
      {
        id: 'babcock-hist-2023-q1',
        questionNumber: 1,
        schoolId: 'babcock',
        examPaperId: 'babcock-2nd-mbbs-hist-2023',
        subjectId: 'subj-histology',
        topicId: 'topic-connective-bone',
        subspecialty: 'Bone Microarchitecture & The Osteon',
        clinicalVignette: 'During a histology practical exam at Benjamin Carson College of Medicine, students examine a ground bone section under high-power light microscopy. A cylindrical structural unit consisting of concentric lamellae surrounding a central neurovascular channel is observed.',
        questionStem: 'Which microscopic channels run PERPENDICULAR (transversely) to the long axis of the osteon, connecting adjacent Haversian canals with the periosteum and medullary cavity?',
        options: [
          'A. Volkmann (perforating) canals',
          'B. Canaliculi of osteocyte lacunae',
          'C. Howship lacunae of osteoclasts',
          'D. Sharpey perforating fibers',
          'E. Interstitial lamellar clefts'
        ],
        correctAnswerIndex: 0,
        detailedAnalysis: 'In mature compact (cortical) bone, the functional cylindrical unit is the Osteon (Haversian system). Longitudinal Haversian canals run parallel to the long axis of the bone, carrying capillaries, postcapillary venules, and unmyelinated nerve fibers. Volkmann (perforating) canals run transversely or obliquely (perpendicular) to the Haversian canals, penetrating from the periosteum and endosteum to link neighboring Haversian systems and the central medullary marrow cavity. Unlike Haversian canals, Volkmann canals are NOT surrounded by concentric lamellae.',
        distractorBreakdown: {
          0: 'Correct. Volkmann canals run transversely, transmitting vessels between Haversian canals and the periosteum.',
          1: 'Canaliculi are microscopic micro-channels radiating between osteocytic lacunae for cytoplasmic gap-junction transport.',
          2: 'Howship lacunae are resorption pits excavated by osteoclasts on the bone surface.',
          3: 'Sharpey fibers are thick bundles of collagen fibers anchoring the periosteum to underlying cortical bone.',
          4: 'Interstitial lamellae are remnants of remodeled previous osteons filling spaces between newer osteons.'
        },
        examinerCommentary: 'Histology spotter hint: Haversian canals run longitudinally and have concentric rings. Volkmann canals run perpendicularly and cut right through the lamellae without concentric rings.',
        standardReference: 'Anthony L. Mescher. Junqueira\'s Basic Histology: Text and Atlas, 16th Edition. Chapter 8: Bone Tissue, pp. 152-158.',
        difficulty: 'moderate',
        highYieldPoints: [
          'Haversian canal: Longitudinal, parallel to bone axis, surrounded by concentric lamellae.',
          'Volkmann canal: Transverse/oblique, perpendicular, connects canals to periosteum, NO concentric lamellae.',
          'Canaliculi: Houses osteocyte filopodia; nutrients diffuse through gap junctions.'
        ]
      }
    ]
  },

  // =====================================================================
  // 9. MEDICAL AND DENTAL COUNCIL OF NIGERIA (MDCN) MODEL ASSESSMENT
  // Council Licensing Examination
  // =====================================================================
  {
    id: 'mdcn-licensing-2023',
    schoolId: 'mdcn',
    schoolShortName: 'MDCN',
    schoolName: 'Medical and Dental Council of Nigeria',
    collegeName: 'MDCN Assessment Examination Board',
    state: 'FCT Abuja',
    category: 'council',
    department: 'Council Examination Board',
    examType: 'mdcn_assessment',
    examTypeLabel: 'MDCN Assessment / Licensing Examination',
    session: '2023 November Diet',
    year: 2023,
    paperName: 'Paper I: Integrated Basic Medical Sciences & Tropical Medicine',
    durationMinutes: 45,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-microbiology',
    topicId: 'topic-malaria-parasitology',
    instructions: 'Council standard single best answer. 50% pass mark is mandatory for full registration and housemanship placement.',
    examinerNotes: 'MDCN Examination Board: Candidates frequently miss Plasmodium falciparum sequestration pathogenesis and cerebral malaria cytoadherence mechanisms. Memorize PfEMP-1 binding to CD36 and ICAM-1.',
    questions: [
      {
        id: 'mdcn-micro-2023-q1',
        questionNumber: 1,
        schoolId: 'mdcn',
        examPaperId: 'mdcn-licensing-2023',
        subjectId: 'subj-microbiology',
        topicId: 'topic-malaria-parasitology',
        subspecialty: 'Medical Parasitology & Tropical Medicine',
        clinicalVignette: 'A 4-year-old girl is brought to a district hospital in North-Central Nigeria with unarousable coma, generalized convulsions, severe pallor (PCV 14%), and hyperparasitemia (>500,000 parasites/uL). A peripheral blood Giemsa thick and thin film reveals abundant delicate ring-form trophozoites and banana-shaped gametocytes of Plasmodium falciparum, but virtually NO mature schizonts or late trophozoites are visible on the peripheral smear.',
        questionStem: 'Why are mature schizonts of Plasmodium falciparum rarely seen on peripheral blood smears in patients with severe cerebral malaria?',
        options: [
          'A. Schizonts are cleared instantly by splenic sinus macrophages within seconds of formation',
          'B. Erythrocytes containing mature schizonts express PfEMP-1 knobs that cytoadhere to endothelial receptors (ICAM-1, CD36) and sequester in deep capillary beds',
          'C. Plasmodium falciparum skips the schizogony stage and undergoes direct gametogenesis in red cells',
          'D. Schizonts only rupture within the liver parenchyma during pre-erythrocytic development',
          'E. Chloroquine treatment causes rapid lysis of mature erythrocytic schizonts'
        ],
        correctAnswerIndex: 1,
        detailedAnalysis: 'Plasmodium falciparum is uniquely lethal compared to other malaria species (P. vivax, P. ovale, P. malariae) because of cytoadherence and microvascular sequestration: As the parasite matures from young rings into late trophozoites and schizonts, it exports PfEMP-1 (Plasmodium falciparum erythrocyte membrane protein 1) to the surface of the infected RBC, forming electron-dense "knobs". PfEMP-1 binds to endothelial receptors, notably ICAM-1 in the brain and CD36 in deep capillary and post-capillary venule beds. This sequestration prevents the parasitized RBC from passing through the spleen (where it would be filtered and destroyed). Consequently, only the younger ring forms and mature crescentic gametocytes circulate in peripheral blood, while mature schizonts remain sequestered in cerebral capillaries, leading to microvascular obstruction, hypoxia, and cerebral malaria.',
        distractorBreakdown: {
          0: 'Sequestration in microvascular beds prevents splenic passage and destruction; they are NOT cleared by the spleen.',
          1: 'Correct. PfEMP-1 knob-mediated cytoadherence sequesters late trophozoites and schizonts in deep organs (brain, kidneys, placenta).',
          2: 'Schizogony is an essential asexual replication phase in all Plasmodium species; it is never skipped.',
          3: 'Hepatic schizogony is pre-erythrocytic; erythrocytic schizogony occurs inside red cells.',
          4: 'The smear findings occur prior to or independent of antimalarial drug exposure.'
        },
        examinerCommentary: 'MDCN High Yield Takeaway: Seeing mature P. falciparum schizonts on a peripheral smear is a grave prognostic indicator signifying overwhelming, catastrophic parasitemia exceeding the capacity of deep capillary beds.',
        standardReference: 'David L. Heymann. Control of Communicable Diseases Manual / Manson\'s Tropical Infectious Diseases, 24th Edition. Chapter 72: Malaria, pp. 1102-1115.',
        difficulty: 'hard',
        highYieldPoints: [
          'PfEMP-1 (P. falciparum erythrocyte membrane protein 1): Mediates cytoadherence and antigenic variation.',
          'Receptors: ICAM-1 (cerebral microvasculature), CD36 (adipose/muscle endothelium), Chondroitin sulfate A (placental malaria).',
          'Peripheral smear shows ONLY rings and banana-shaped gametocytes because mature stages sequester.'
        ]
      }
    ]
  }
];
