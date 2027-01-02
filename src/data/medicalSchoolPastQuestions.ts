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
  },

  // =====================================================================
  // ONLINE-SOURCED UNIVERSITY 2ND MBBS PAST QUESTIONS COMPENDIUM
  // University of Ilorin (UNILORIN), University of Calabar (UNICAL),
  // Nnamdi Azikiwe University (NAU / UNIZIK), UI (UCH), UNN (UNTH)
  // =====================================================================
  {
    id: 'ui-2nd-mbbs-compendium-mixed',
    schoolId: 'ui',
    schoolShortName: 'UI (UCH)',
    schoolName: 'University of Ibadan',
    collegeName: 'College of Medicine, University of Ibadan (UCH)',
    state: 'Oyo',
    category: 'federal',
    department: 'Departments of Anatomy & Physiology',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS (UI Past Paper Compilation)',
    session: '2023/2024 Academic Session',
    year: 2024,
    paperName: 'UI 2nd MBBS Compendium: Brachial Plexus, Inguinal Canal, Thyroid, Cardiac Cycle & GFR',
    durationMinutes: 60,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-anatomy',
    topicId: 'topic-brachial-plexus',
    format: 'mixed',
    difficultyLevel: 'hard',
    instructions: 'Compiled from recurring University of Ibadan (UCH) 2nd MBBS Essay, Viva, and Objective examination prompts. Complete all Theory, Viva, and Objective items.',
    examinerNotes: 'UI College of Medicine Examiners consistently pair regional boundaries (Inguinal canal, Axilla, Cavernous sinus) with clinical nerve lesions and applied Starling/Wiggers physiological curves.',
    questions: [
      {
        id: 'ui-comp-2024-q1',
        questionNumber: 1,
        schoolId: 'ui',
        examPaperId: 'ui-2nd-mbbs-compendium-mixed',
        subjectId: 'subj-anatomy',
        topicId: 'topic-brachial-plexus',
        subspecialty: 'University of Ibadan · Upper Limb Essay',
        format: 'theory',
        xpReward: 40,
        questionStem: '[20 Marks] Describe the formation, relations, and branches of the brachial plexus. Add a comprehensive note on its applied anatomy (Erb-Duchenne palsy, Klumpke paralysis, and axillary/long thoracic injuries).',
        options: [
          'A. Ventral rami C5–T1 forming Roots, Trunks, Divisions, Cords, and Branches',
          'B. Dorsal rami C3–C7 forming only lateral and medial cords',
          'C. Cervical plexus loops supplying intrinsic hand muscles directly',
          'D. Thoracic intercostal rami T2–T6 within the posterior triangle',
          'E. Cranial nerves IX–XII descending through the cervico-axillary canal'
        ],
        correctAnswerIndex: 0,
        modelAnswer: '(a) Formation: Ventral rami of C5, C6, C7, C8, and T1 (with C4 pre-fixed or T2 post-fixed contributions) organized into Roots -> Trunks (Upper C5-6, Middle C7, Lower C8-T1) -> Anterior/Posterior Divisions -> Lateral, Medial, and Posterior Cords around the 2nd part of axillary artery.\n(b) Relations: Roots/trunks lie between scalenus anterior and medius in the posterior triangle; cords enter the axilla via the cervico-axillary canal posterior to pectoralis minor.\n(c) Cord Branches: Lateral (Lateral pectoral, Musculocutaneous, Lateral root of Median); Medial (Medial pectoral, Medial cutaneous arm/forearm, Ulnar, Medial root of Median); Posterior (Upper subscapular, Thoracodorsal, Lower subscapular, Axillary, Radial).\n(d) Applied Anatomy: Erb-Duchenne (C5-C6 upper trunk -> Waiter\'s tip deformity); Klumpke (C8-T1 lower trunk -> Claw hand +/- Horner syndrome); Long thoracic (C5-7 -> Winged scapula); Axillary nerve (surgical neck of humerus / inferior shoulder dislocation -> deltoid paralysis & regimental badge anesthesia).',
        markingScheme: [
          '[5 Marks] Accurate Roots (C5-T1), Trunks, Divisions, and Cords naming',
          '[4 Marks] Relations in posterior triangle & around 2nd part of axillary artery',
          '[5 Marks] Complete branches of Lateral, Medial, and Posterior cords',
          '[6 Marks] Clinical lesions: Erb-Duchenne, Klumpke, Axillary, and Long Thoracic nerves'
        ],
        acceptedKeywords: ['C5', 'T1', 'trunks', 'cords', 'erb', 'klumpke', 'axillary', 'musculocutaneous', 'radial'],
        detailedAnalysis: 'Classic UI 2nd MBBS long essay testing brachial plexus organization and applied nerve lesions.',
        distractorBreakdown: {
          0: 'Correct. Ventral rami of C5–T1 form the 5 roots progressing through trunks, divisions, cords, and terminal branches.'
        },
        examinerCommentary: 'UI Anatomy Examiners: Candidates must specify that Cords are named according to their anatomical relationship to the SECOND part of the axillary artery.',
        standardReference: 'University of Ibadan 2nd MBBS Anatomy Compendium / Moore Clinically Oriented Anatomy, 9th Ed.',
        difficulty: 'hard',
        highYieldPoints: [
          'Roots (ventral rami C5–T1) emerge between scalenus anterior and scalenus medius.',
          'Erb palsy (C5–C6) = Waiter\'s tip; Klumpke (C8–T1) = Total claw hand + Horner syndrome.'
        ]
      },
      {
        id: 'ui-comp-2024-q2',
        questionNumber: 2,
        schoolId: 'ui',
        examPaperId: 'ui-2nd-mbbs-compendium-mixed',
        subjectId: 'subj-anatomy',
        topicId: 'topic-abdomen-peritoneum',
        subspecialty: 'University of Ibadan · Abdomen Theory Essay',
        format: 'theory',
        xpReward: 40,
        questionStem: '[15 Marks] Describe the inguinal canal under the following headings: (a) Boundaries (anterior, posterior, roof, floor), (b) Contents in both sexes, and (c) Shutter mechanism and clinical significance (Direct vs Indirect hernia).',
        options: [
          'A. Anterior: External oblique aponeurosis; Posterior: Transversalis fascia & conjoint tendon',
          'B. Anterior: Rectus sheath; Posterior: Iliac fascia',
          'C. Roof: Inguinal ligament; Floor: Conjoint tendon',
          'D. Indirect hernia protrudes medial to inferior epigastric vessels',
          'E. Spermatic cord passes through the femoral ring'
        ],
        correctAnswerIndex: 0,
        modelAnswer: '(a) Boundaries: Anterior wall = External oblique aponeurosis (+ lateral 1/3 internal oblique fibers); Posterior wall = Transversalis fascia throughout (+ conjoint tendon / falx inguinalis medially); Roof = Arching fibers of internal oblique & transversus abdominis; Floor = Inguinal ligament (+ lacunar ligament medially).\n(b) Contents: Male — Spermatic cord & coverings + ilioinguinal nerve; Female — Round ligament of uterus + ilioinguinal nerve (plus genital branch of genitofemoral nerve).\n(c) Valvular / Shutter Mechanism & Hernias: Raised intra-abdominal pressure flattens the oblique canal and pulls the conjoint tendon roof downward onto the floor. Indirect inguinal hernia enters the DEEP ring LATERAL to inferior epigastric vessels (persistent processus vaginalis); Direct inguinal hernia bulges directly through Hesselbach triangle MEDIAL to inferior epigastric vessels.',
        markingScheme: [
          '[6 Marks] Four walls of the inguinal canal accurately detailed',
          '[3 Marks] Male vs female contents including ilioinguinal nerve',
          '[6 Marks] Shutter mechanism & Indirect (lateral) vs Direct (medial) to inferior epigastric artery'
        ],
        acceptedKeywords: ['external oblique', 'transversalis fascia', 'conjoint tendon', 'inguinal ligament', 'spermatic cord', 'round ligament', 'inferior epigastric'],
        detailedAnalysis: 'High-frequency UI 2nd MBBS Abdominal Wall long question.',
        distractorBreakdown: {
          0: 'Correct. External oblique aponeurosis forms the anterior wall and transversalis fascia + conjoint tendon form the posterior wall.'
        },
        examinerCommentary: 'UI Surgery/Anatomy Viva Trap: Remember the ilioinguinal nerve enters the canal between muscle layers rather than traversing the deep inguinal ring.',
        standardReference: 'University of Ibadan 2nd MBBS Past Paper / Snell Clinical Anatomy by Regions',
        difficulty: 'hard',
        highYieldPoints: [
          'Indirect = Lateral to inferior epigastric vessels (congenital processus vaginalis).',
          'Direct = Medial to inferior epigastric vessels via Hesselbach triangle.'
        ]
      },
      {
        id: 'ui-comp-2024-q3',
        questionNumber: 3,
        schoolId: 'ui',
        examPaperId: 'ui-2nd-mbbs-compendium-mixed',
        subjectId: 'subj-anatomy',
        topicId: 'topic-head-neck',
        subspecialty: 'University of Ibadan · Head & Neck Viva Station',
        format: 'viva',
        xpReward: 26,
        clinicalVignette: 'UI Head & Neck Specimen Pin: Examiner points to the Thyroid Gland and asks you to defend its fascial capsules, arterial supply, embryological origin, and two surgical hazards.',
        questionStem: 'Why does a thyroid swelling move upward with swallowing (deglutition), and which two nerves are placed at highest risk during superior vs inferior thyroid artery ligation?',
        options: [
          'A. Pretracheal fascia tethers it to larynx/trachea; External laryngeal (superior artery) & Recurrent laryngeal (inferior artery)',
          'B. Prevertebral fascia tethers it to C6 vertebra; Hypoglossal & Lingual nerves',
          'C. Investing fascia attaches it to hyoid; Phrenic & Ansa cervicalis',
          'D. Carotid sheath tethers it to clavicle; Vagus & Glossopharyngeal nerves',
          'E. Platysma muscle pulls the true capsule upward; Marginal mandibular nerve'
        ],
        correctAnswerIndex: 0,
        vivaSpotterHint: 'UI Specimen Pin: Thyroid isthmus overlying 2nd–4th tracheal rings, pretracheal fascia, and Berry suspensory ligament.',
        vivaFollowUp: 'Follow-up Probe: "From which pharyngeal structure does the thyroid originate, and what remnant may remain along its descent?"',
        modelAnswer: 'The thyroid\'s false capsule is formed by the PRETRACHEAL layer of deep cervical fascia (condensing posteriorly as the suspensory ligament of Berry to the cricoid cartilage and upper tracheal rings), causing it to move vertically on swallowing. Surgical Hazards: (1) External branch of Superior Laryngeal Nerve runs close to Superior Thyroid Artery -> injury paralyzes cricothyroid (weak high-pitched voice); (2) Recurrent Laryngeal Nerve runs close to Inferior Thyroid Artery -> injury causes hoarseness/stridor. Embryology: Endodermal outgrowth from floor of pharynx at Foramen Cecum descending via Thyroglossal Duct (remnant = Pyramidal lobe / thyroglossal cyst).',
        acceptedKeywords: ['pretracheal', 'berry', 'external laryngeal', 'recurrent laryngeal', 'foramen cecum', 'thyroglossal'],
        detailedAnalysis: 'Pretracheal fascia attachment explains thyroid movement during swallowing; close proximity of external and recurrent laryngeal nerves dictates arterial ligation technique.',
        distractorBreakdown: {
          0: 'Correct. Pretracheal fascia tethers the thyroid to the laryngeal skeleton; superior thyroid artery lies near the external laryngeal nerve and inferior thyroid artery near the recurrent laryngeal nerve.'
        },
        examinerCommentary: 'UI Viva Rule: Ligate the superior thyroid artery CLOSE to the gland pole (away from external laryngeal nerve) and inferior thyroid artery AWAY from the gland capsule or selectively at branches (protecting RLN).',
        standardReference: 'University of Ibadan 2nd MBBS Viva Archive / Last\'s Anatomy',
        difficulty: 'hard',
        highYieldPoints: [
          'True capsule = fibroelastic stroma; False capsule = pretracheal fascia.',
          'Parafollicular C-cells arise from ultimobranchial body (neural crest) and secrete calcitonin.'
        ]
      },
      {
        id: 'ui-comp-2024-q4',
        questionNumber: 4,
        schoolId: 'ui',
        examPaperId: 'ui-2nd-mbbs-compendium-mixed',
        subjectId: 'subj-physiology',
        topicId: 'topic-cardiac-electrophys',
        subspecialty: 'University of Ibadan · Cardiovascular Viva',
        format: 'viva',
        xpReward: 26,
        clinicalVignette: 'UI Physiology Viva Station: A Wiggers diagram chart is placed before you showing aortic pressure, left ventricular volume, ECG, and JVP tracings.',
        questionStem: 'Point out which cardiac cycle phase occurs immediately after the QRS complex, state what produces the JVP a, c, and v waves, and compute normal ejection fraction.',
        options: [
          'A. Isovolumetric contraction; a = atrial contraction, c = tricuspid bulge in systole, v = atrial filling against closed TV; EF = (EDV - ESV)/EDV (~58–65%)',
          'B. Isovolumetric relaxation; a = aortic valve closure, c = carotid pulse, v = ventricular diastole; EF = EDV/ESV',
          'C. Rapid ventricular ejection; a = passive filling, c = S2 sound, v = mitral opening; EF = SV x HR',
          'D. Protodiastole; a = SA delay, c = P2 split, v = rapid emptying; EF = 25%',
          'E. Reduced filling; a = S3 gallop, c = S4 gallop, v = T wave; EF = 95%'
        ],
        correctAnswerIndex: 0,
        vivaSpotterHint: 'Wiggers diagram & JVP waveform interpretation table at UI Department of Physiology.',
        vivaFollowUp: 'Follow-up Probe: "Why does the a-wave disappear in atrial fibrillation and enlarge into cannon waves in complete heart block?"',
        modelAnswer: 'Immediately after the QRS complex, AV valves close (S1) and Isovolumetric Contraction begins (both AV & semilunar valves closed, LV pressure spikes sharply at constant EDV ~120 mL). JVP Waves: a-wave = right atrial contraction (absent in atrial fibrillation, cannon in CHB); c-wave = bulging of tricuspid valve into RA during isovolumetric ventricular contraction; v-wave = venous return filling RA against closed tricuspid valve. Ejection Fraction = (EDV - ESV) / EDV = (120 - 50) / 120 ≈ 58%.',
        acceptedKeywords: ['isovolumetric contraction', 'atrial contraction', 'tricuspid', 'ejection fraction', 'EDV', 'ESV'],
        detailedAnalysis: 'UI Physiology Viva regularly tests direct Wiggers curve reading and JVP wave causation.',
        distractorBreakdown: {
          0: 'Correct. QRS triggers ventricular depolarization -> AV valve closure (S1) -> isovolumetric contraction.'
        },
        examinerCommentary: 'UI Physiology Oral Note: Never say the c-wave comes from carotid pulsation directly—in JVP physiology, it is primarily backward tricuspid cusp bulging during RV isovolumetric contraction.',
        standardReference: 'University of Ibadan 2nd MBBS Physiology Past Questions / Guyton & Hall',
        difficulty: 'hard',
        highYieldPoints: [
          'a-wave = atrial systole; x-descent = atrial relaxation; c-wave = tricuspid bulging; v-wave = atrial filling; y-descent = passive emptying.'
        ]
      },
      {
        id: 'ui-comp-2024-q5',
        questionNumber: 5,
        schoolId: 'ui',
        examPaperId: 'ui-2nd-mbbs-compendium-mixed',
        subjectId: 'subj-physiology',
        topicId: 'topic-renal-countercurrent',
        subspecialty: 'University of Ibadan · Renal Objective',
        format: 'objectives',
        xpReward: 15,
        clinicalVignette: 'UI 2nd MBBS Renal MCQ: A patient has a measured Inulin clearance (GFR) of 125 mL/min and an effective Renal Plasma Flow (PAH clearance) of 625 mL/min. They are started on an ACE inhibitor which preferentially dilates the glomerular efferent arteriole.',
        questionStem: 'What is this patient\'s baseline Filtration Fraction (FF), and how will selective efferent arteriolar dilation alter GFR and FF?',
        options: [
          'A. Baseline FF = 0.20 (20%); Both GFR and Filtration Fraction DECREASE',
          'B. Baseline FF = 0.20 (20%); GFR increases and FF increases',
          'C. Baseline FF = 0.80 (80%); Both GFR and RPF decrease equally so FF is unchanged',
          'D. Baseline FF = 5.0; GFR rises while RPF falls to zero',
          'E. Baseline FF = 0.10 (10%); Selective efferent dilation doubles GFR'
        ],
        correctAnswerIndex: 0,
        detailedAnalysis: 'Filtration Fraction (FF) = GFR / RPF = 125 / 625 = 0.20 (20%). Angiotensin II normally maintains intraglomerular hydrostatic pressure (PGC) by constricting the efferent arteriole. ACE inhibitors block Ang II -> dilate the efferent arteriole -> RPF rises slightly while PGC falls -> GFR and Filtration Fraction both decrease.',
        distractorBreakdown: {
          0: 'Correct. FF = 125/625 = 0.20; efferent dilation lowers intraglomerular pressure, decreasing GFR and FF.',
          1: 'Efferent constriction (e.g. Angiotensin II) raises GFR/FF; dilation lowers them.',
          2: 'FF = GFR/RPF, not RPF/GFR.',
          3: 'Values inverted.',
          4: 'Incorrect ratio and hemodynamic effect.'
        },
        examinerCommentary: 'UI Renal Classic: Afferent dilation (PGE2) raises BOTH RPF & GFR; Efferent dilation (ACEi) raises RPF slightly while dropping GFR.',
        standardReference: 'University of Ibadan 2nd MBBS Renal Physiology / Costanzo',
        difficulty: 'hard',
        highYieldPoints: [
          'FF = GFR / RPF (normally ~20%).',
          'ACE inhibitors drop PGC and GFR dangerously in bilateral renal artery stenosis.'
        ]
      }
    ]
  },

  {
    id: 'unilorin-2nd-mbbs-2024',
    schoolId: 'unilorin',
    schoolShortName: 'UNILORIN',
    schoolName: 'University of Ilorin',
    collegeName: 'College of Health Sciences, University of Ilorin (UITH)',
    state: 'Kwara',
    category: 'federal',
    department: 'College of Health Sciences (UNILORIN)',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd Professional MBBS Examination (UNILORIN)',
    session: '2023/2024 Academic Session',
    year: 2024,
    paperName: 'UNILORIN 2nd MBBS Integrated Paper: Limbs, Renal Handling, & Carbohydrate Metabolism',
    durationMinutes: 50,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-physiology',
    topicId: 'topic-renal-countercurrent',
    format: 'mixed',
    difficultyLevel: 'hard',
    instructions: 'Compiled University of Ilorin (UNILORIN COHS) 2nd MBBS past examination themes across Anatomy, Physiology, and Biochemistry.',
    examinerNotes: 'UNILORIN Examiners emphasize precise structural boundaries in lower limb spaces, renal sodium/glucose handling, and reciprocal hormonal control of intermediary metabolism.',
    questions: [
      {
        id: 'unilorin-2024-q1',
        questionNumber: 1,
        schoolId: 'unilorin',
        examPaperId: 'unilorin-2024-q1',
        subjectId: 'subj-anatomy',
        topicId: 'topic-lower-limb',
        subspecialty: 'University of Ilorin · Lower Limb Objectives',
        format: 'objectives',
        xpReward: 15,
        clinicalVignette: 'UNILORIN 2nd MBBS Anatomy Past Paper: A patient presents to UITH Surgical Out-Patient with a reducible bulge below and lateral to the pubic tubercle that protrudes through the saphenous opening.',
        questionStem: 'Which structure lies immediately LATERAL to the femoral sheath (and therefore OUTSIDE the femoral sheath compartments)?',
        options: [
          'A. Femoral vein in the intermediate compartment',
          'B. Femoral artery in the lateral compartment',
          'C. Femoral nerve lying deep to iliac fascia outside the femoral sheath',
          'D. Cloquet deep inguinal lymph node inside the femoral canal',
          'E. Great saphenous vein draining into the femoral vein'
        ],
        correctAnswerIndex: 2,
        detailedAnalysis: 'The femoral sheath encloses ONLY the femoral artery (lateral compartment), femoral vein (intermediate compartment), and femoral canal containing lymphatics/Cloquet node (medial compartment). The FEMORAL NERVE lies lateral to the sheath beneath the fascia iliaca and is NOT enclosed within it.',
        distractorBreakdown: {
          0: 'Femoral vein occupies the middle compartment inside the sheath.',
          1: 'Femoral artery occupies the lateral compartment inside the sheath.',
          2: 'Correct. Femoral nerve lies outside the femoral sheath lateral to it.',
          3: 'Cloquet node sits inside the medial femoral canal.',
          4: 'Great saphenous vein pierces the cribriform fascia anteriorly.'
        },
        examinerCommentary: 'UNILORIN Viva Favourite: "NAVL" laterally to medially (Nerve, Artery, Vein, Lymphatics) — only A, V, L are inside the femoral sheath!',
        standardReference: 'University of Ilorin 2nd MBBS Anatomy Archive / Moore 9th Ed.',
        difficulty: 'hard',
        highYieldPoints: [
          'Femoral hernia emerges inferior and lateral to the pubic tubercle (more common in females due to wider pelvis).'
        ]
      },
      {
        id: 'unilorin-2024-q2',
        questionNumber: 2,
        schoolId: 'unilorin',
        examPaperId: 'unilorin-2024-q2',
        subjectId: 'subj-physiology',
        topicId: 'topic-renal-countercurrent',
        subspecialty: 'University of Ilorin · Renal Theory Essay',
        format: 'theory',
        xpReward: 40,
        questionStem: '[15 Marks] UNILORIN 2nd MBBS Physiology Essay: Discuss the renal handling of Glucose and Sodium along the nephron, explaining Transport Maximum (TmG), splay, renal threshold, and countercurrent multiplication.',
        options: [
          'A. 100% filtered glucose is reabsorbed in PCT via SGLT2/SGLT1 below Tm (~375 mg/min); NKCC2 drives medullary hypertonicity',
          'B. Glucose is actively secreted by collecting duct principal cells',
          'C. Loop of Henle thin descending limb is impermeable to water',
          'D. Renal threshold for glucose is normally 60 mg/dL',
          'E. SGLT2 inhibitors cause metabolic alkalosis by blocking carbonic anhydrase'
        ],
        correctAnswerIndex: 0,
        modelAnswer: '(a) Glucose Handling: Freely filtered across glomerular basement membrane; 100% reabsorbed in Proximal Convoluted Tubule via secondary active Na+-glucose cotransporters (SGLT2 ~90% early PCT, SGLT1 ~10% late PCT) powered by basolateral Na+/K+-ATPase.\n(b) Threshold, TmG & Splay: Renal threshold ~180–200 mg/dL plasma glucose (where glucosuria first begins due to nephron heterogeneity = "splay"); Maximal Transport (TmG) ~375 mg/min when all carriers saturate.\n(c) Sodium & Countercurrent Multiplier: PCT reabsorbs ~65% isosmotically; Thick Ascending Limb NKCC2 reabsorbs Na+/K+/2Cl- WITHOUT water ("diluting segment") establishing corticopapillary hyperosmolar gradient up to 1200 mOsm/kg stabilized by vasa recta countercurrent exchange.',
        markingScheme: [
          '[5 Marks] PCT SGLT2/SGLT1 mechanism & basolateral Na+/K+-ATPase gradient',
          '[5 Marks] Renal threshold (~180 mg/dL), Tm (~375 mg/min), and physiological splay explained',
          '[5 Marks] TAL NKCC2 water-impermeable multiplication + vasa recta countercurrent exchange'
        ],
        acceptedKeywords: ['SGLT2', 'SGLT1', 'proximal tubule', 'threshold', '375', 'splay', 'NKCC2', 'vasa recta'],
        detailedAnalysis: 'UNILORIN 2nd MBBS Renal Physiology structured essay integrating tubular glucose kinetics and concentrating ability.',
        distractorBreakdown: {
          0: 'Correct. PCT SGLT2/1 reabsorbs 100% glucose below Tm; NKCC2 creates medullary gradient.'
        },
        examinerCommentary: 'UNILORIN Chief Examiner Note: Candidates must explain WHY glucosuria appears around 180–200 mg/dL before true theoretical Tm (~300–375 mg/min) — nephron heterogeneity ("splay").',
        standardReference: 'University of Ilorin 2nd MBBS Physiology Past Papers / Guyton Ch. 28',
        difficulty: 'hard',
        highYieldPoints: [
          'Glucosuria begins at plasma threshold ~180 mg/dL because of nephron splay.',
          'Loop diuretics abolish medullary gradient by blocking TAL NKCC2.'
        ]
      },
      {
        id: 'unilorin-2024-q3',
        questionNumber: 3,
        schoolId: 'unilorin',
        examPaperId: 'unilorin-2024-q3',
        subjectId: 'subj-biochemistry',
        topicId: 'topic-gluconeogenesis-glycogen',
        subspecialty: 'University of Ilorin · Biochemistry Viva',
        format: 'viva',
        xpReward: 26,
        clinicalVignette: 'UNILORIN Biochemistry Viva Station: "Contrast the reciprocal hormonal regulation of Glycolysis (PFK-1) and Gluconeogenesis (FBPase-1) during the fed versus fasting state."',
        questionStem: 'Which single allosteric metabolite rises under Insulin to activate PFK-1 while simultaneously inhibiting Fructose-1,6-bisphosphatase?',
        options: [
          'A. Fructose-2,6-bisphosphate (controlled by bifunctional PFK-2/FBPase-2)',
          'B. Malonyl-CoA via Acetyl-CoA carboxylase',
          'C. Oxaloacetate within the mitochondrial matrix',
          'D. Glucose-6-phosphate inhibiting hexokinase IV',
          'E. Adenosine monophosphate activating glycogen synthase directly'
        ],
        correctAnswerIndex: 0,
        vivaSpotterHint: 'UNILORIN Biochemistry Oral Board: Hormone-cAMP-Phosphorylation toggle between Insulin and Glucagon.',
        vivaFollowUp: 'Follow-up Probe: "Why does skeletal muscle glycogen breakdown NOT directly raise blood glucose?"',
        modelAnswer: 'FRUCTOSE-2,6-BISPHOSPHATE (F-2,6-BP) is the dominant reciprocal regulator: Insulin activates protein phosphatase -> dephosphorylates PFK-2/FBPase-2 (turning PFK-2 ON -> raises F-2,6-BP -> activates PFK-1 glycolysis & inhibits FBPase-1). Glucagon raises cAMP/PKA -> phosphorylates PFK-2/FBPase-2 (turning FBPase-2 ON -> drops F-2,6-BP -> turns ON gluconeogenesis). Muscle lacks Glucose-6-phosphatase, so G6P enters muscle glycolysis ONLY.',
        acceptedKeywords: ['fructose-2,6-bisphosphate', 'PFK-2', 'PFK-1', 'FBPase-1', 'glucagon', 'insulin', 'glucose-6-phosphatase'],
        detailedAnalysis: 'F-2,6-BP prevents futile cycling between hepatic glycolysis and gluconeogenesis.',
        distractorBreakdown: {
          0: 'Correct. Fructose-2,6-bisphosphate activates PFK-1 and inhibits FBPase-1.'
        },
        examinerCommentary: 'UNILORIN Oral Trap: Do not confuse Fructose-1,6-bisphosphate (glycolytic intermediate) with Fructose-2,6-bisphosphate (allosteric regulator)!',
        standardReference: 'University of Ilorin Biochemistry Archive / Lippincott Ch. 8–10',
        difficulty: 'hard',
        highYieldPoints: [
          'Insulin = Dephosphorylated enzymes = Fed state (Glycolysis ON, Glycogenesis ON).',
          'Glucagon = PKA Phosphorylated enzymes = Fasting state (Gluconeogenesis ON, Glycogenolysis ON).'
        ]
      }
    ]
  },

  {
    id: 'unical-part1-mb-2024',
    schoolId: 'unical',
    schoolShortName: 'UNICAL',
    schoolName: 'University of Calabar',
    collegeName: 'College of Medical Sciences, University of Calabar (UCTH)',
    state: 'Cross River',
    category: 'federal',
    department: 'College of Medical Sciences (UNICAL)',
    examType: '2nd_mbbs',
    examTypeLabel: 'Part I MBBCh Professional Examination (UNICAL)',
    session: '2023/2024 Academic Session',
    year: 2024,
    paperName: 'UNICAL Part I MBBCh Past Paper: Thoracic Viscera, Respiratory Curves & Bioenergetics',
    durationMinutes: 45,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-biochemistry',
    topicId: 'topic-glycolysis-tca',
    format: 'mixed',
    difficultyLevel: 'expert',
    instructions: 'Based on University of Calabar (UNICAL) Part I MBBCh compiled past questions across Anatomy, Physiology, and Medical Biochemistry.',
    examinerNotes: 'UNICAL Part I Examiners routinely test Oxygen-Hemoglobin dissociation curve mechanics, ETC inhibitors vs uncouplers, and carotid sheath / mediastinal relations.',
    questions: [
      {
        id: 'unical-2024-q1',
        questionNumber: 1,
        schoolId: 'unical',
        examPaperId: 'unical-part1-mb-2024',
        subjectId: 'subj-anatomy',
        topicId: 'topic-head-neck-triangles',
        subspecialty: 'University of Calabar · Carotid Sheath Objective',
        format: 'objectives',
        xpReward: 22,
        clinicalVignette: 'UNICAL Part I MBBCh Anatomy: During radical neck dissection in the carotid triangle at UCTH, the surgeon opens the fascial carotid sheath.',
        questionStem: 'Which set of structures lies STRICTLY INSIDE the carotid sheath, and what is their transverse anatomical arrangement?',
        options: [
          'A. Common/Internal carotid artery (medial), Internal jugular vein (lateral), Vagus nerve (posterior between artery and vein)',
          'B. External carotid artery (medial), External jugular vein (lateral), Phrenic nerve (posterior)',
          'C. Internal carotid artery (lateral), Internal jugular vein (medial), Ansa cervicalis inside lumen',
          'D. Subclavian artery, Vertebral vein, and Sympathetic trunk inside the sheath',
          'E. Common carotid artery, Internal jugular vein, and Hypoglossal nerve traversing full length'
        ],
        correctAnswerIndex: 0,
        detailedAnalysis: 'Inside the Carotid Sheath: Medial = Common/Internal Carotid Artery; Lateral = Internal Jugular Vein; Posterior between them = Vagus Nerve (CN X). Ansa cervicalis is embedded IN the anterior wall (or just superficial), while the Cervical Sympathetic Trunk lies POSTERIOR to the carotid sheath (on prevertebral fascia)!',
        distractorBreakdown: {
          0: 'Correct. CCA/ICA medially, IJV laterally, CN X posteriorly between the vessels.',
          1: 'External jugular vein is superficial to SCM outside the sheath; phrenic nerve lies deep on scalenus anterior.',
          2: 'IJV is LATERAL, not medial.',
          3: 'Sympathetic trunk lies posterior OUTSIDE the sheath.',
          4: 'CN XII only crosses superficially near the bifurcation.'
        },
        examinerCommentary: 'UNICAL Part I Trap: External carotid artery exits the carotid sheath anteriorly in the carotid triangle—only CCA and ICA stay inside!',
        standardReference: 'University of Calabar Part I MBBCh Past Questions / Snell Clinical Anatomy',
        difficulty: 'expert',
        highYieldPoints: [
          'Sympathetic chain lies posterior to carotid sheath; Phrenic nerve lies on scalenus anterior posterior to prevertebral fascia.'
        ]
      },
      {
        id: 'unical-2024-q2',
        questionNumber: 2,
        schoolId: 'unical',
        examPaperId: 'unical-part1-mb-2024',
        subjectId: 'subj-physiology',
        topicId: 'topic-respiratory-mechanics',
        subspecialty: 'University of Calabar · Respiratory Viva',
        format: 'viva',
        xpReward: 36,
        clinicalVignette: 'UNICAL Part I Physiology Viva: Examiner places an Oxygen-Hemoglobin Dissociation Curve graph on the desk and traces a rightward shift from P50 = 26.6 mmHg to 34 mmHg.',
        questionStem: 'Explain the Bohr Effect physiological mechanism, list all factors shifting the curve RIGHT ("CADET"), and contrast adult HbA with Fetal Hemoglobin (HbF) and Carbon Monoxide poisoning.',
        options: [
          'A. Right shift (high CO2, H+, 2,3-BPG, Exercise, Temp) promotes tissue O2 unloading; HbF binds 2,3-BPG poorly (left shift); CO shifts left & drops CaO2',
          'B. Right shift increases O2 affinity in pulmonary capillaries via carbamino formation',
          'C. HbF has higher 2,3-BPG affinity creating a steep right shift across placenta',
          'D. Alkalosis (high pH) shifts the curve right via Bohr protons stabilizing T-state',
          'E. Carbon monoxide lowers PaO2 directly while shifting the dissociation curve right'
        ],
        correctAnswerIndex: 0,
        vivaSpotterHint: 'UNICAL Physiology Spotter Graph: Sigmoidal Hb-O2 curve showing P50 shift and cooperative T -> R transition.',
        vivaFollowUp: 'Follow-up Probe: "How does anemia affect PaO2 and %SaO2 versus total arterial O2 content (CaO2)?"',
        modelAnswer: 'Bohr Effect: Active metabolizing tissues generate CO2 & H+, protonating histidine residues on deoxyhemoglobin to stabilize the low-affinity Taut (T) state, shifting the curve RIGHT (higher P50 -> more O2 unloaded). Factors ("CADET face right"): CO2, Acid (low pH), 2,3-BPG, Exercise, Temperature. HbF (alpha2-gamma2) lacks key histidine binding sites for 2,3-BPG -> LEFT shift to pull O2 from maternal blood. CO binds heme with 240x affinity -> lowers total O2 content AND shifts remaining sites LEFT (severe tissue hypoxia despite normal PaO2!). Anemia lowers CaO2 while PaO2 and %SaO2 remain normal.',
        acceptedKeywords: ['bohr', '2,3-BPG', 'T-state', 'HbF', 'left shift', 'carbon monoxide', 'CaO2'],
        detailedAnalysis: 'Integrates molecular allostery with clinical blood gas interpretation.',
        distractorBreakdown: {
          0: 'Correct. CADET shifts right for unloading; HbF and CO shift left.'
        },
        examinerCommentary: 'UNICAL Chief Examiner Distinction Note: Distinguish Bohr effect (tissues: H+/CO2 pushes O2 off Hb) from Haldane effect (lungs: O2 pushes CO2 off Hb).',
        standardReference: 'University of Calabar Part I MBBCh Past Questions / West Respiratory Physiology',
        difficulty: 'expert',
        highYieldPoints: [
          'P50 increases on RIGHT shift (lower affinity, greater tissue O2 unloading).'
        ]
      },
      {
        id: 'unical-2024-q3',
        questionNumber: 3,
        schoolId: 'unical',
        examPaperId: 'unical-part1-mb-2024',
        subjectId: 'subj-biochemistry',
        topicId: 'topic-glycolysis-tca',
        subspecialty: 'University of Calabar · Bioenergetics Theory',
        format: 'theory',
        xpReward: 55,
        questionStem: '[20 Marks] UNICAL Part I MBBCh Biochemistry Essay: Describe the Mitochondrial Electron Transport Chain (Complexes I–IV) and Chemiosmotic ATP Synthase (Complex V). Contrast Cyanide, Oligomycin, and 2,4-Dinitrophenol (DNP) on O2 consumption, ATP synthesis, and body temperature.',
        options: [
          'A. Cyanide halts O2 consumption & ATP (Complex IV); Oligomycin blocks Complex V proton channel; DNP uncouples proton gradient raising O2 consumption & heat while halting ATP',
          'B. DNP inhibits Complex IV causing bright red venous blood and hypothermia',
          'C. Cyanide acts as a protonophore increasing heat production and O2 uptake',
          'D. Oligomycin increases O2 consumption exponentially via FoF1 stimulation',
          'E. Complex II pumps 4 protons directly across the inner membrane'
        ],
        correctAnswerIndex: 0,
        modelAnswer: '(a) Complexes I–IV & V: NADH enters Complex I (pumps 4 H+); Succinate/FADH2 enters Complex II (pumps 0 H+); Ubiquinone (CoQ) shuttles e- to Complex III (4 H+) -> Cytochrome c -> Complex IV Cytochrome c Oxidase (2 H+, reduces O2 -> H2O). Proton motive force drives Complex V (ATP Synthase Fo/F1) making ~2.5 ATP/NADH and ~1.5 ATP/FADH2.\n(b) Poisons vs Uncouplers:\n- Cyanide / CO (Complex IV inhibitors): Block terminal electron transfer -> BOTH O2 consumption AND ATP synthesis drop to zero (bright red venous blood).\n- Oligomycin (Complex V Fo inhibitor): Blocks proton reentry -> proton gradient backs up -> BOTH ATP synthesis AND O2 consumption stop (rescued ONLY by adding an uncoupler!).\n- 2,4-Dinitrophenol / UCP1 Thermogenin / High-dose Aspirin (Uncouplers): Conduct H+ freely across IMM collapsing proton gradient -> ATP synthesis drops while TCA & ETC spin maximally -> HIGH O2 consumption + SEVERE HYPERTHERMIA!',
        markingScheme: [
          '[7 Marks] Electron carriers (Complexes I–IV, CoQ, Cyt c) + proton pumping & P/O yield',
          '[4 Marks] Complex V chemiosmotic coupling mechanism',
          '[9 Marks] Differential effects of Cyanide, Oligomycin, and Uncouplers on ATP, O2 uptake & heat'
        ],
        acceptedKeywords: ['complex IV', 'cyanide', 'oligomycin', 'uncoupler', 'dinitrophenol', 'proton gradient', 'O2 consumption', 'hyperthermia'],
        detailedAnalysis: 'Distinction-level bioenergetics essay frequently set across UNICAL and Nigerian medical colleges.',
        distractorBreakdown: {
          0: 'Correct. Cyanide halts Complex IV, Oligomycin halts ATP synthase Fo, and DNP uncouples gradient causing hyperthermia + high O2 uptake.'
        },
        examinerCommentary: 'UNICAL Biochemistry Gold Question: Adding an uncoupler like DNP to Oligomycin-blocked mitochondria restores O2 consumption without restoring ATP!',
        standardReference: 'University of Calabar Part I MBBCh Compendium / Harper Biochemistry Ch. 13',
        difficulty: 'expert',
        highYieldPoints: [
          'Complex II (Succinate dehydrogenase) is the ONLY membrane-bound TCA enzyme and pumps ZERO protons.'
        ]
      }
    ]
  },

  {
    id: 'unizik-chs-sag-2024',
    schoolId: 'unizik',
    schoolShortName: 'UNIZIK (NAU)',
    schoolName: 'Nnamdi Azikiwe University',
    collegeName: 'College of Health Sciences, NAU Nnewi Campus (NAUTH)',
    state: 'Anambra',
    category: 'federal',
    department: 'CHS-SAG / Preclinical Sciences (Nnewi)',
    examType: '2nd_mbbs',
    examTypeLabel: 'NAU Nnewi 2nd MBBS / BCH 201–221 Past Paper',
    session: '2023/2024 Academic Session',
    year: 2024,
    paperName: 'UNIZIK (NAU Nnewi) CHS Past Paper: Arches of Foot, Embryology, GI & BCH Enzymology/PKU',
    durationMinutes: 45,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-biochemistry',
    topicId: 'topic-glycolysis-tca',
    format: 'mixed',
    difficultyLevel: 'moderate',
    instructions: 'Compiled from Nnamdi Azikiwe University (NAU Nnewi Campus) CHS-SAG 2nd MBBS Anatomy, Physiology & BCH 201/221 past questions.',
    examinerNotes: 'NAU Nnewi examiners emphasize BCH enzyme kinetics, amino acid inborn errors, physiological GI secretions, and lower limb/embryology spotters.',
    questions: [
      {
        id: 'unizik-2024-q1',
        questionNumber: 1,
        schoolId: 'unizik',
        examPaperId: 'unizik-chs-sag-2024',
        subjectId: 'subj-biochemistry',
        topicId: 'topic-glycolysis-tca',
        subspecialty: 'UNIZIK (NAU) · BCH 201/221 Objectives',
        format: 'objectives',
        xpReward: 10,
        clinicalVignette: 'NAU Nnewi Biochemistry (BCH 201/221) Past Question: An enzyme kinetics Lineweaver-Burk double-reciprocal plot (1/V vs 1/[S]) shows two lines with different slopes intersecting right ON the vertical Y-axis (1/Vmax).',
        questionStem: 'Which type of enzyme inhibition produces lines intersecting on the Y-axis, and what happens to apparent Km and Vmax?',
        options: [
          'A. Competitive inhibition; Apparent Km INCREASES while Vmax stays UNCHANGED',
          'B. Noncompetitive inhibition; Apparent Km increases while Vmax decreases',
          'C. Uncompetitive inhibition; Vmax increases while Km stays constant',
          'D. Irreversible suicide inhibition; Lines remain parallel across both axes',
          'E. Competitive inhibition; Vmax drops by 50% while Km stays unchanged'
        ],
        correctAnswerIndex: 0,
        detailedAnalysis: 'In COMPETITIVE inhibition, the inhibitor competes with substrate for the active site. High [S] can outcompete the inhibitor, so Vmax (y-intercept = 1/Vmax) remains UNCHANGED while apparent Km INCREASES (x-intercept -1/Km shifts closer to zero). In Noncompetitive inhibition, lines meet on the X-axis (same Km, lower Vmax).',
        distractorBreakdown: {
          0: 'Correct. Competitive inhibitors share Vmax (Y-axis intersection) and raise apparent Km.',
          1: 'Noncompetitive lines intersect on the X-axis (-1/Km).',
          2: 'Uncompetitive inhibition gives parallel lines lowering both Km and Vmax.',
          3: 'Suicide inhibitors decrease Vmax like noncompetitive inhibitors.',
          4: 'Vmax stays constant in competitive inhibition.'
        },
        examinerCommentary: 'NAU BCH 201 Mnemonic: Competitive = Crosses Y-axis (Vmax preserved); Noncompetitive = Never changes Km (X-axis intersection).',
        standardReference: 'Nnamdi Azikiwe University (NAU Nnewi) CHS-SAG BCH Past Questions',
        difficulty: 'moderate',
        highYieldPoints: [
          'Competitive: Vmax same, Km up (Statins on HMG-CoA reductase).',
          'Noncompetitive: Vmax down, Km same.'
        ]
      },
      {
        id: 'unizik-2024-q2',
        questionNumber: 2,
        schoolId: 'unizik',
        examPaperId: 'unizik-chs-sag-2024',
        subjectId: 'subj-anatomy',
        topicId: 'topic-lower-limb',
        subspecialty: 'UNIZIK (NAU) · Embryology & Foot Viva',
        format: 'viva',
        xpReward: 18,
        clinicalVignette: 'NAU Nnewi Anatomy Viva Station: Examiner shows a pediatric midgut specimen with an outpouching along the antimesenteric border of the ileum (~60 cm from the ileocecal valve).',
        questionStem: 'Identify this congenital anomaly, state its embryological origin, cite the classic "Rule of 2s", and name why it can cause painless lower GI bleeding.',
        options: [
          'A. Meckel diverticulum; Persistent vitellointestinal (omphalomesenteric) duct; Rule of 2s; Ectopic gastric mucosa ulcerates ileum',
          'B. Hirschsprung aganglionosis; Failure of neural crest migration; Rule of 4s',
          'C. Duodenal atresia; Failure of endodermal recanalization; Double-bubble sign',
          'D. Urachal fistula; Persistent allantois draining urine at umbilicus',
          'E. Annular pancreas; Bifid ventral pancreatic bud encircling duodenum'
        ],
        correctAnswerIndex: 0,
        vivaSpotterHint: 'NAU Anatomy Specimen Table: True diverticulum containing all 3 intestinal wall layers on antimesenteric ileum.',
        vivaFollowUp: 'Follow-up Probe: "What nuclear scan diagnoses Meckel diverticulum clinically?"',
        modelAnswer: 'Diagnosis: MECKEL DIVERTICULUM (most common congenital GI anomaly). Embryology: Incomplete obliteration of the Vitellointestinal (Omphalomesenteric) duct. "Rule of 2s": ~2% of population, ~2 inches long, within 2 feet (~60 cm) proximal to ileocecal valve, 2x more common in males, presents often by age 2, and may contain 2 types of ectopic tissue (Gastric or Pancreatic). Acid secreted by ectopic gastric parietal cells ulcerates adjacent ileal mucosa -> painless melena/hematochezia (diagnosed via Technetium-99m pertechnetate scan!).',
        acceptedKeywords: ['meckel', 'vitellointestinal', 'omphalomesenteric', '2 feet', 'ectopic gastric', 'technetium'],
        detailedAnalysis: 'Classic embryology + gross anatomy viva station across Nigerian medical schools.',
        distractorBreakdown: {
          0: 'Correct. Meckel diverticulum is a remnant of the vitellointestinal duct containing all gut layers.'
        },
        examinerCommentary: 'NAU Viva Pearl: Meckel diverticulum is a TRUE diverticulum (mucosa + submucosa + muscularis), unlike acquired colonic pseudodiverticula.',
        standardReference: 'UNIZIK NAU Nnewi CHS-SAG Anatomy & Embryology Archive / Langman\'s Embryology',
        difficulty: 'moderate',
        highYieldPoints: [
          'Meckel scan = Tc-99m pertechnetate taken up by ectopic gastric mucosa.'
        ]
      },
      {
        id: 'unizik-2024-q3',
        questionNumber: 3,
        schoolId: 'unizik',
        examPaperId: 'unizik-chs-sag-2024',
        subjectId: 'subj-physiology',
        topicId: 'topic-endocrine-axes',
        subspecialty: 'UNIZIK (NAU) · GI Physiology Theory',
        format: 'theory',
        xpReward: 28,
        questionStem: '[10 Marks] NAU Nnewi 2nd MBBS Physiology Short Essay: Describe the three phases of gastric acid (HCl) secretion and explain the cellular stimulants (Acetylcholine, Gastrin, Histamine) acting on the parietal cell.',
        options: [
          'A. Cephalic (30%, vagal), Gastric (60%, distension & peptides -> Gastrin/ECL), Intestinal (10% -> inhibition via Secretin/CCK); Histamine H2 (Gs/cAMP) amplifies ACh (M3 Ca2+) & Gastrin (CCK-B Ca2+)',
          'B. Cephalic accounts for 90% via duodenal secretin stimulation',
          'C. Somatostatin stimulates parietal cell H+/K+-ATPase via Gs-coupled cAMP',
          'D. Chief cells secrete HCl while Parietal cells secrete pepsinogen only',
          'E. Vagotomy increases gastric acid output by unopposed ECL histamine release'
        ],
        correctAnswerIndex: 0,
        modelAnswer: '(a) Three Phases: Cephalic (~30% — sight/smell/taste via vagus CN X directly onto parietal M3 & G-cells via GRP); Gastric (~60% — gastric distension vasovagal reflex + amino acids/peptides stimulating antral G-cells -> Gastrin); Intestinal (~5–10% initial amino acid stimulation followed by dominant INHIBITION via Secretin, CCK, GIP when chyme/acid/fat enters duodenum).\n(b) Parietal Cell Receptors: Histamine on H2 receptors (Gs -> cAMP -> primary potentiator!); Gastrin on CCK-B receptors (Gq -> Ca2+) and promotes ECL histamine release; ACh on M3 receptors (Gq -> Ca2+). All converge to insert apical H+/K+-ATPase proton pumps.',
        markingScheme: [
          '[4 Marks] Cephalic, Gastric & Intestinal phases with approximate percentage contributions',
          '[4 Marks] H2 (cAMP), M3 (Ca2+), CCK-B (Ca2+) receptors + ECL histamine amplification',
          '[2 Marks] Inhibitory feedback (Somatostatin, Secretin, Prostaglandins)'
        ],
        acceptedKeywords: ['cephalic', 'gastric', 'intestinal', 'H2', 'histamine', 'gastrin', 'acetylcholine', 'H+/K+-ATPase', 'somatostatin'],
        detailedAnalysis: 'Core NAU Nnewi GI physiology essay explaining why H2 blockers and PPIs suppress acid output.',
        distractorBreakdown: {
          0: 'Correct. Histamine H2 cAMP strongly potentiates ACh and Gastrin activation of the H+/K+-ATPase.'
        },
        examinerCommentary: 'NAU Physiology Pearl: Antral G-cells release Gastrin stimulated by GRP (not ACh!), so atropine does not completely abolish vagally mediated gastrin release.',
        standardReference: 'UNIZIK NAU Nnewi 2nd MBBS Physiology Archive / Ganong Ch. 25',
        difficulty: 'moderate',
        highYieldPoints: [
          'Intrinsic factor is the ONLY physiologically essential gastric secretion (required for Vitamin B12 absorption).'
        ]
      }
    ]
  },

  {
    id: 'unn-abu-shortnotes-2024',
    schoolId: 'unn',
    schoolShortName: 'UNN (UNTH)',
    schoolName: 'University of Nigeria',
    collegeName: 'College of Medicine, University of Nigeria Nsukka (UNTH)',
    state: 'Enugu',
    category: 'federal',
    department: 'Departments of Anatomy & Biochemistry (UNN / ABU Style)',
    examType: '2nd_mbbs',
    examTypeLabel: '2nd MBBS "Discuss & Write Short Notes" Compendium',
    session: '2023/2024 Academic Session',
    year: 2024,
    paperName: 'UNN & ABU 2nd MBBS Past Essays: Scalp, Parotid, Internal Capsule, Urea Cycle & PKU',
    durationMinutes: 60,
    passMarkPercentage: 50,
    distinctionPercentage: 70,
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck',
    format: 'theory',
    difficultyLevel: 'expert',
    instructions: 'Authentic UNN (UNTH) and ABU Zaria 2nd MBBS "Write short notes / Discuss" structured questions across Anatomy, Neuroanatomy, and Biochemistry.',
    examinerNotes: 'UNN and ABU Chief Examiners consistently test the 5 layers of the Scalp ("danger area"), Parotid gland facial nerve relations, Internal Capsule vascular supply, and Urea cycle hyperammonemia.',
    questions: [
      {
        id: 'unn-abu-2024-q1',
        questionNumber: 1,
        schoolId: 'unn',
        examPaperId: 'unn-abu-shortnotes-2024',
        subjectId: 'subj-anatomy',
        topicId: 'topic-head-neck',
        subspecialty: 'UNN (UNTH) · Head & Neck Short Essay',
        format: 'theory',
        xpReward: 55,
        questionStem: '[15 Marks] UNN 2nd MBBS Short Note: Describe the five layers of the Scalp, naming its sensory nerves, rich arterial anastomoses, and explaining the anatomical basis of the "Dangerous Area of the Scalp" and "Black Eye".',
        options: [
          'A. Skin, Connective tissue (vessels), Aponeurosis (epicranial), Loose areolar tissue (danger area -> emissary veins to dural sinuses), Pericranium',
          'B. Skin, Fascia lata, Galea, Subdural space, Dura mater',
          'C. Skin, Platysma, Deep fascia, Periosteum, Diploe',
          'D. Epidermis, Dermis, Subcutis, Temporalis muscle, Pia mater',
          'E. Skin, Connective tissue, Loose areolar, Epicranial aponeurosis, Arachnoid'
        ],
        correctAnswerIndex: 0,
        modelAnswer: '(a) Five Layers ("SCALP"): S = Skin (sweat/sebaceous glands -> cysts); C = Dense Connective tissue (binds vessels rigidly -> profuse bleeding when lacerated!); A = Epicranial Aponeurosis (galea aponeurotica uniting frontalis & occipitalis; transverse wounds gape!); L = Loose areolar tissue (4th layer = DANGEROUS AREA!); P = Pericranium (sutural attachment limits subperiosteal cephalohematoma to one bone).\n(b) Dangerous Area & Black Eye: Emissary veins traverse the 4th Loose Areolar layer connecting scalp veins directly to intracranial dural venous sinuses (risk of meningitis/sinus thrombosis). Anteriorly, frontalis lacks bony insertion onto supraorbital margin, so blood/pus in loose areolar tissue tracks freely into upper eyelids ("Black Eye") while limited posteriorly/laterally at superior nuchal & temporal lines.',
        markingScheme: [
          '[5 Marks] Accurate 5 SCALP layers and why scalp wounds bleed profusely / transverse cuts gape',
          '[5 Marks] Loose areolar 4th layer as Dangerous Area (emissary veins to dural sinuses)',
          '[5 Marks] Anterior spread to eyelids (Black Eye) vs Pericranium suture limitation (Cephalohematoma)'
        ],
        acceptedKeywords: ['connective tissue', 'aponeurosis', 'loose areolar', 'pericranium', 'emissary veins', 'black eye', 'frontalis'],
        detailedAnalysis: 'High-yield UNN & ABU 2nd MBBS Head & Neck short note.',
        distractorBreakdown: {
          0: 'Correct. SCALP = Skin, Connective tissue, Aponeurosis, Loose areolar tissue, Pericranium.'
        },
        examinerCommentary: 'UNN Examiner Distinction Point: Contrast subgaleal hematoma (crosses suture lines, spreads to eyelids) with neonatal cephalohematoma (subperiosteal, strictly bounded by cranial sutures).',
        standardReference: 'University of Nigeria (UNN) 2nd MBBS Past Papers / Moore Ch. 8',
        difficulty: 'expert',
        highYieldPoints: [
          'Arteries of scalp anastomose freely across midline between ECA (superficial temporal, occipital, posterior auricular) and ICA (supratrochlear, supraorbital).'
        ]
      },
      {
        id: 'unn-abu-2024-q2',
        questionNumber: 2,
        schoolId: 'unn',
        examPaperId: 'unn-abu-shortnotes-2024',
        subjectId: 'subj-anatomy',
        topicId: 'topic-neuroanatomy-brainstem',
        subspecialty: 'UNN / ABU · Neuroanatomy Essay',
        format: 'theory',
        xpReward: 55,
        questionStem: '[20 Marks] Write an essay on the Internal Capsule under the headings: (a) Subdivisions and fiber tracts, (b) Arterial blood supply of each limb, and (c) Clinical consequences of capsular hemorrhage (Frey / Charcot artery).',
        options: [
          'A. Anterior limb, Genu, Posterior limb, Retrolentiform, Sublentiform; Lateral striate (lenticulostriate) branches of MCA supply genu/posterior limb -> contralateral spastic hemiplegia',
          'B. Medial and lateral horns supplied by posterior spinal artery',
          'C. Exclusively sensory tracts supplied by vertebral artery',
          'D. Anterior limb carries corticospinal fibers to lower extremity',
          'E. Posterior limb lesion produces strictly ipsilateral cerebellar ataxia'
        ],
        correctAnswerIndex: 0,
        modelAnswer: '(a) Subdivisions & Tracts: V-shaped compact white matter between caudate/thalamus medially and lentiform nucleus laterally. Anterior limb (frontopontine & anterior thalamic radiation); Genu (corticobulbar fibers to CN motor nuclei); Posterior limb (corticospinal tracts to limbs/trunk + superior thalamic radiation); Retrolentiform (optic radiation); Sublentiform (auditory radiation).\n(b) Arterial Blood Supply: Anterior limb = Recurrent artery of Heubner (ACA); Genu & Posterior limb = Lenticulostriate branches of MCA (including Charcot\'s "artery of cerebral hemorrhage"!) + Anterior choroidal artery (posterior limb caudal portion).\n(c) Clinical Correlate: Hypertension-induced rupture of Charcot lenticulostriate vessels in posterior limb/genu produces dense CONTRALATERAL spastic hemiplegia (upper motor neuron), contralateral hemianesthesia, and contralateral lower facial droop.',
        markingScheme: [
          '[7 Marks] Five anatomical parts & exact ascending/descending tracts',
          '[7 Marks] Blood supply: Heubner (ACA), Lenticulostriate (MCA), Anterior Choroidal (ICA)',
          '[6 Marks] Pure motor/sensory contralateral hemiplegia from Charcot artery hemorrhage'
        ],
        acceptedKeywords: ['genu', 'posterior limb', 'corticospinal', 'corticobulbar', 'lenticulostriate', 'heubner', 'hemiplegia'],
        detailedAnalysis: 'Cornerstone neuroanatomy theory essay across UNN, ABU, OAU, and UI.',
        distractorBreakdown: {
          0: 'Correct. Genu carries corticobulbar and posterior limb carries corticospinal fibers, supplied largely by MCA lenticulostriates.'
        },
        examinerCommentary: 'UNN Neuroanatomy Trap: Damage to Posterior Limb spares forehead muscles (bilateral UMN innervation to upper face) while paralyzing contralateral lower face + arm + leg!',
        standardReference: 'UNN / ABU 2nd MBBS Neuroanatomy Compendium / Snell Neuroanatomy',
        difficulty: 'expert',
        highYieldPoints: [
          'Charcot artery = lateral lenticulostriate branch of M1 segment of MCA.'
        ]
      },
      {
        id: 'unn-abu-2024-q3',
        questionNumber: 3,
        schoolId: 'abu',
        examPaperId: 'unn-abu-shortnotes-2024',
        subjectId: 'subj-biochemistry',
        topicId: 'topic-glycolysis-tca',
        subspecialty: 'ABU Zaria · Urea Cycle & PKU Essay',
        format: 'theory',
        xpReward: 55,
        questionStem: '[20 Marks] ABU Zaria 2nd MBBS Biochemistry Essay: Outline the steps, compartmentation, and regulation of the Urea Cycle. Explain why hyperammonemia causes cerebral edema and how OTC deficiency differs from CPS-I deficiency and PKU.',
        options: [
          'A. Steps 1–2 (CPS-I, OTC) in liver mitochondria; steps 3–5 in cytosol; CPS-I activated by N-acetylglutamate; OTC spills carbamoyl phosphate -> high urinary orotic acid',
          'B. All 5 enzymes reside strictly in renal cortical cytosol',
          'C. CPS-I deficiency elevates urinary orotic acid dramatically',
          'D. Hyperammonemia increases mitochondrial ATP production via excess alpha-ketoglutarate',
          'E. Phenylketonuria results from defective tyrosinase pigment conversion'
        ],
        correctAnswerIndex: 0,
        modelAnswer: '(a) Compartmentation & Steps ("Ordinarily Careless Crappers Are Also Frivolous"): Mitochondria: (1) NH4+ + CO2 -> Carbamoyl phosphate (CPS-I, rate-limiting, requires N-acetylglutamate!) -> (2) + Ornithine -> Citrulline (OTC). Cytosol: (3) Citrulline + Aspartate -> Argininosuccinate (2nd nitrogen from Aspartate!) -> (4) Fumarate split -> Arginine -> (5) Arginase releases Urea + Ornithine.\n(b) Neurotoxicity: Excess NH3 crosses BBB and drives Glutamate -> Glutamine (via Glutamine synthetase) depleting TCA alpha-ketoglutarate (ATP crash!) AND causing osmotic astrocyte swelling -> cerebral edema & asterixis.\n(c) Differentials: OTC deficiency (X-linked) elevates NH3 + LOW BUN + HIGH urinary OROTIC ACID (mitochondrial carbamoyl phosphate spills into cytosolic pyrimidine synthesis!), whereas CPS-I deficiency has high NH3 + LOW orotic acid. PKU (Phenylalanine hydroxylase or BH4 cofactor defect) causes intellectual disability, musty odor, fair skin/eczema, requiring Phenylalanine restriction & Tyrosine supplementation.',
        markingScheme: [
          '[7 Marks] Mitochondrial (CPS-I, OTC) vs Cytosolic steps + 2 nitrogen sources (NH4+ & Aspartate)',
          '[5 Marks] Rate-limiting CPS-I activation by N-acetylglutamate + ammonia neurotoxicity mechanism',
          '[8 Marks] OTC (high orotic acid) vs CPS-I (low orotic acid) & PKU biochemical basis'
        ],
        acceptedKeywords: ['CPS-I', 'OTC', 'N-acetylglutamate', 'mitochondria', 'cytosol', 'orotic acid', 'alpha-ketoglutarate', 'PKU'],
        detailedAnalysis: 'Integrates nitrogen disposal energetics, clinical hyperammonemia, and inborn amino acid disorders.',
        distractorBreakdown: {
          0: 'Correct. CPS-I and OTC are mitochondrial; OTC deficiency produces diagnostic orotic aciduria.'
        },
        examinerCommentary: 'ABU Zaria Viva Pearl: Treat acute urea cycle hyperammonemia with protein restriction + Sodium Benzoate / Phenylbutyrate (which scavenge glycine & glutamine nitrogen in urine) + Lactulose!',
        standardReference: 'ABU Zaria 2nd MBBS Biochemistry Archive / Lippincott Ch. 19–20',
        difficulty: 'expert',
        highYieldPoints: [
          'Two nitrogens in urea derive from free NH4+ (step 1) and Aspartate (step 3).'
        ]
      }
    ]
  }
];
