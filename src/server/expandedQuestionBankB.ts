import type { Question } from '../types/index.ts';

export const EXPANDED_QUESTIONS_B: Question[] = [
  // =========================================================================
  // PHYSIOLOGY: RESPIRATORY MECHANICS, GAS EXCHANGE & SPIROMETRY (10 Qs)
  // =========================================================================
  {
    id: 'q-resp-01',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'Functional Residual Capacity Definition',
    type: 'mcq',
    question: 'Which lung volume represents the equilibrium state where inward elastic recoil of the lungs EXACTLY balances outward recoil of the chest wall?',
    options: [
      'Tidal volume (TV)',
      'Residual volume (RV)',
      'Functional residual capacity (FRC = ERV + RV)',
      'Vital capacity (VC)'
    ],
    correctAnswerIndex: 2,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'At the end of a normal quiet expiration, alveolar pressure equals atmospheric pressure (zero airflow) and the outward pull of the chest wall precisely equals the inward elastic recoil of the lungs. This volume is the Functional Residual Capacity (FRC = ERV + RV).',
    clinicalPearl: 'In emphysema (↓ elastic recoil), FRC INCREASES (barrel chest). In pulmonary fibrosis (↑ elastic recoil), FRC DECREASES.'
  },
  {
    id: 'q-resp-02',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'Obstructive vs Restrictive FEV1/FVC',
    type: 'clinical_vignette',
    clinicalVignette: 'A 63-year-old lifelong smoker has progressive dyspnea. Spirometry shows FEV1 = 1.4 L (48% predicted), FVC = 2.9 L (78% predicted), FEV1/FVC ratio = 48%, TLC = 132% predicted, and DLCO = 42% predicted.',
    question: 'Which diagnosis best explains this pulmonary function test pattern?',
    options: [
      'Idiopathic pulmonary fibrosis',
      'Chronic bronchitis',
      'Emphysema',
      'Myasthenia gravis respiratory weakness'
    ],
    correctAnswerIndex: 2,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'FEV1/FVC < 70% plus elevated TLC (air trapping) identifies an obstructive lung disease. Markedly reduced DLCO differentiates emphysema (destroyed alveolar-capillary surface area) from chronic bronchitis or asthma (normal/preserved DLCO).',
    clinicalPearl: 'Obstructive = ↓ FEV1/FVC, ↑ TLC. Emphysema = ↓ DLCO; Asthma/Chronic bronchitis = normal DLCO.'
  },
  {
    id: 'q-resp-03',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'Law of Laplace & Surfactant Function',
    type: 'mcq',
    question: 'According to the Law of Laplace (P = 2T/r), how does pulmonary surfactant prevent small alveoli from collapsing into larger alveoli?',
    options: [
      'It increases surface tension proportionally more in large alveoli',
      'It lowers surface tension (T) more sharply in smaller alveoli where surfactant molecules pack closer together',
      'It increases the radius (r) of small alveoli directly via smooth muscle contraction',
      'It equalizes pleural pressure across all lung zones'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Dipalmitoylphosphatidylcholine (DPPC) produced by type II pneumocytes disrupts water-molecule cohesive forces. In smaller alveoli, surfactant is concentrated at higher density, reducing surface tension T much more than in large alveoli so collapsing pressure P stays equal across sizes.',
    clinicalPearl: 'NRDS occurs in premature neonates (<34 weeks) with L:S ratio <2:1 due to inadequate surfactant -> diffuse atelectasis ("ground-glass").'
  },
  {
    id: 'q-resp-04',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'A-a Gradient Differentiation',
    type: 'clinical_vignette',
    clinicalVignette: 'A 24-year-old man brought in after an opioid overdose has RR = 5/min, PaO2 = 58 mmHg, PaCO2 = 72 mmHg, and calculated PAO2 = 60 mmHg on room air (FiO2 = 0.21).',
    question: 'What is the A-a gradient, and what is the primary mechanism of hypoxemia?',
    options: [
      'Normal A-a gradient (~2 mmHg); pure hypoventilation',
      'Elevated A-a gradient (>25 mmHg); right-to-left intrapulmonary shunt',
      'Elevated A-a gradient (>25 mmHg); diffusion impairment',
      'Normal A-a gradient; high-altitude low FiO2'
    ],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Alveolar gas equation: PAO2 = 150 − (PaCO2 / 0.8) = 150 − 90 = 60 mmHg. A-a gradient = PAO2 − PaO2 = 2 mmHg (normal <15 mmHg in young adults). Normal A-a gradient with hypercapnia indicates pure extrapulmonary hypoventilation (e.g., opioid CNS depression).',
    clinicalPearl: 'Normal A-a = hypoventilation or high altitude. Elevated A-a = V/Q mismatch, diffusion defect, or shunt.'
  },
  {
    id: 'q-resp-05',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'Oxyhemoglobin Dissociation Curve Right Shift',
    type: 'mcq',
    question: 'Which set of physiological changes shifts the oxyhemoglobin dissociation curve to the RIGHT (↑ P50), promoting O2 unloading in metabolically active tissues?',
    options: [
      '↑ pH, ↓ temperature, ↓ 2,3-BPG, fetal HbF',
      '↓ pH (↑ H+), ↑ PaCO2, ↑ temperature, ↑ 2,3-BPG',
      'Carbon monoxide poisoning and methemoglobinemia',
      'Hyperventilation with respiratory alkalosis'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Mnemonic CADET, face Right! CO2 ↑, Acid (↓ pH) ↑, 2,3-BPG ↑, Exercise, Temperature ↑ all stabilize the tense (T) deoxygenated form of hemoglobin, unloading O2 to hardworking tissues.',
    clinicalPearl: 'Right shift = Release O2 (exercising muscle, fever, DKA). Left shift = Love O2 (HbF, CO, metHb, alkalosis).'
  },
  {
    id: 'q-resp-06',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'Diffusion-Limited vs Perfusion-Limited Gas',
    type: 'mcq',
    question: 'Under normal resting conditions, gas transfer of O2 and N2O is perfusion-limited, whereas transfer of which gas is strictly DIFFUSION-limited?',
    options: [
      'Carbon dioxide (CO2)',
      'Oxygen (O2) at sea level',
      'Carbon monoxide (CO)',
      'Nitrous oxide (N2O)'
    ],
    correctAnswerIndex: 2,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'CO binds hemoglobin with ~240× greater affinity than O2, so free dissolved capillary PCO barely rises. Thus, CO transfer depends solely on alveolar-capillary barrier thickness and surface area (making it ideal for measuring DLCO).',
    clinicalPearl: 'O2 becomes diffusion-limited only in severe pulmonary fibrosis, emphysema, or extreme exercise/high altitude.'
  },
  {
    id: 'q-resp-07',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'West Lung Zones V/Q Ratio',
    type: 'mcq',
    question: 'In an upright standing individual, how do the V/Q ratio and PaO2 compare between the apex and the base of the lungs?',
    options: [
      'Apex has highest V/Q (~3.0) and highest PO2; base has lowest V/Q (~0.6) and lowest PO2',
      'Base has highest V/Q and apex has highest blood flow',
      'V/Q is identical throughout the lung due to autoregulation',
      'Apex is classically Zone 3 with continuous perfusion'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Both ventilation and perfusion increase from apex to base due to gravity, but perfusion increases much MORE steeply. Therefore, the apex has wasted ventilation (high V/Q ~3, high PO2 — favored by Mycobacterium tuberculosis!) while the base has the highest absolute ventilation and perfusion.',
    clinicalPearl: 'Reactivation pulmonary TB thrives at the lung APICES (highest O2 tension due to high V/Q ratio).'
  },
  {
    id: 'q-resp-08',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'Hypoxic Pulmonary Vasoconstriction',
    type: 'mcq',
    question: 'Unlike systemic arterioles (which vasodilate in response to hypoxia), how do pulmonary arterioles respond to alveolar hypoxia?',
    options: [
      'They vasodilate to recruit extra blood flow',
      'They vasoconstrict to divert blood away from poorly ventilated alveoli to better-ventilated units',
      'They remain unchanged',
      'They rupture immediately'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Hypoxic pulmonary vasoconstriction optimizes V/Q matching locally. However, when hypoxia is diffuse and chronic (COPD, high altitude, severe interstitial disease), widespread vasoconstriction causes pulmonary hypertension and right heart failure (cor pulmonale).',
    clinicalPearl: 'Systemic vessels dilate in hypoxia; pulmonary vessels CONSTRICT in hypoxia!'
  },
  {
    id: 'q-resp-09',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'Bohr vs Haldane Effect',
    type: 'mcq',
    question: 'Which statement defines the Haldane effect in the pulmonary capillaries?',
    options: [
      'High CO2 and H+ in systemic tissues lower Hb affinity for O2',
      'Oxygenation of hemoglobin in the lungs decreases its affinity for CO2 and H+, promoting CO2 unloading',
      'Carbonic anhydrase slows down in alveolar capillaries',
      'Increased bicarbonate leaves RBCs without chloride shift'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Bohr effect happens in tissues (↑ CO2 / H+ -> unload O2). Haldane effect happens in lungs (↑ O2 binding Hb -> unload CO2 and H+ for exhalation).',
    clinicalPearl: 'Bohr = tissues (dump O2). Haldane = lungs (dump CO2).'
  },
  {
    id: 'q-resp-10',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'CO Poisoning Pulse Oximetry Trap',
    type: 'clinical_vignette',
    clinicalVignette: 'A family is brought to the emergency room after running a petrol generator indoors overnight. They have headache, nausea, confusion, and cherry-red lips. Standard fingertip pulse oximetry reads SpO2 = 99%.',
    question: 'Why does standard pulse oximetry falsely read normal in carbon monoxide poisoning, and what is the immediate treatment?',
    options: [
      'Standard oximeters cannot distinguish carboxyhemoglobin from oxyhemoglobin; give 100% O2 immediately (or hyperbaric O2)',
      'CO dissolves only in plasma without binding Hb; give IV normal saline',
      'SpO2 probes measure venous blood only; wait for spontaneous clearance',
      'CO shifts curve to the right; give sodium bicarbonate'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Carboxyhemoglobin (COHb) absorbs light nearly identically to oxyhemoglobin, fooling two-wavelength pulse oximeters. CO dramatically reduces O2-carrying capacity AND left-shifts the remaining sites. Diagnose with co-oximetry on ABG and treat immediately with 100% high-flow O2 (reduces COHb half-life from ~5 hr to ~1 hr; hyperbaric O2 ~20 min).',
    clinicalPearl: 'Normal SpO2 with headache/confusion after generator fumes = CO poisoning until co-oximetry rules it out!'
  },

  // =========================================================================
  // PHYSIOLOGY: ENDOCRINE AXES (10 Qs)
  // =========================================================================
  {
    id: 'q-endo-01',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: 'Sheehan Syndrome Postpartum Pituitary',
    type: 'clinical_vignette',
    clinicalVignette: 'A 31-year-old woman in Lagos survives massive postpartum hemorrhage requiring 6 units of blood transfusion. Weeks later, she reports failure to lactate, absent menses, cold intolerance, and severe fatigue.',
    question: 'What is the pathophysiology of her panhypopituitarism?',
    options: [
      'Autoimmune lymphocytic destruction of the posterior pituitary',
      'Ischemic infarction of the physiologically enlarged anterior pituitary during hypotensive shock',
      'Dopamine excess from prolactinoma',
      'Hemorrhage strictly into the adrenal cortex'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'During pregnancy, estrogen stimulates lactotroph hyperplasia, doubling anterior pituitary size WITHOUT a matching increase in portal arterial supply. Severe postpartum hypotension causes ischemic infarction of the anterior pituitary (Sheehan syndrome), typically presenting first as failure to lactate.',
    clinicalPearl: 'Sheehan syndrome = anterior pituitary infarction after PPH; Diabetes insipidus is rare because posterior pituitary has direct arterial supply.'
  },
  {
    id: 'q-endo-02',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: 'Dopamine Tonic Inhibition of Prolactin',
    type: 'mcq',
    question: 'If a non-functioning pituitary macroadenoma compresses the pituitary stalk, what happens to serum prolactin levels?',
    options: [
      'Prolactin drops sharply to zero',
      'Prolactin rises moderately due to loss of tonic hypothalamic dopamine inhibition',
      'Prolactin remains unchanged',
      'ADH rises massively'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Dopamine (from arcuate nucleus via tuberoinfundibular pathway) tonically inhibits lactotrophs. Pituitary stalk compression ("stalk effect") disrupts dopamine delivery, causing mild-to-moderate hyperprolactinemia (<150 ng/mL, whereas true prolactinomas typically exceed 200 ng/mL).',
    clinicalPearl: 'All anterior pituitary hormones fall with stalk section EXCEPT prolactin, which RISES!'
  },
  {
    id: 'q-endo-03',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: 'Wolff-Chaikoff vs Jod-Basedow Effect',
    type: 'mcq',
    question: 'A healthy person receives a large acute iodine load during contrast CT imaging. What is the normal acute protective response of the thyroid gland?',
    options: [
      'Jod-Basedow phenomenon: massive T3/T4 surge',
      'Wolff-Chaikoff effect: acute downregulation of NIS and organification to inhibit excess thyroid hormone synthesis',
      'Complete thyroid fibrosis',
      'Suppressed TSH for 6 months'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Acute excess iodine transiently blocks thyroid peroxidase (organification) — the Wolff-Chaikoff effect. Patients with autonomous nodules or iodine-deficient goiters lack this escape mechanism and instead surge into iodine-induced hyperthyroidism (Jod-Basedow effect).',
    clinicalPearl: 'Wolff-Chaikoff = iodine turns thyroid OFF (protective). Jod-Basedow = iodine fuels hyperthyroidism.'
  },
  {
    id: 'q-endo-04',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: 'Primary vs Secondary Adrenal Insufficiency',
    type: 'clinical_vignette',
    clinicalVignette: 'A 34-year-old man presents with dizziness, salt craving, weight loss, hypotension, hyperpigmentation of palmar creases and buccal mucosa, serum Na+ 128 mEq/L, and K+ 5.9 mEq/L.',
    question: 'Why does hyperpigmentation occur in primary adrenal insufficiency (Addison disease) but NOT in secondary adrenal insufficiency?',
    options: [
      'Low cortisol stimulates excess ACTH derived from POMC, which co-produces alpha-MSH',
      'Aldosterone directly activates melanocytes',
      'High potassium darkens skin creases',
      'Secondary adrenal insufficiency produces high cortisol'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'In primary adrenal insufficiency, loss of negative feedback drives pituitary POMC cleavage into high ACTH + alpha-MSH, causing hyperpigmentation. Also, zona glomerulosa loss causes low aldosterone -> hyponatremia and hyperkalemia (normal in secondary insufficiency because RAAS stays intact).',
    clinicalPearl: 'Primary Addison = ↑ ACTH, hyperpigmentation, ↑ K+. Secondary = ↓ ACTH, NO hyperpigmentation, normal K+.'
  },
  {
    id: 'q-endo-05',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: '21-Hydroxylase Deficiency (CAH)',
    type: 'clinical_vignette',
    clinicalVignette: 'A 2-week-old 46,XX newborn presents with ambiguous genitalia, poor feeding, vomiting, hypotension, Na+ 122 mEq/L, K+ 6.4 mEq/L, and markedly elevated 17-hydroxyprogesterone.',
    question: 'Which steroidogenic enzyme is deficient?',
    options: [
      '11-beta-hydroxylase',
      '21-hydroxylase',
      '17-alpha-hydroxylase',
      'Aromatase'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: '21-hydroxylase deficiency is the most common congenital adrenal hyperplasia (>90%). Blocking both aldosterone and cortisol synthesis causes salt wasting (↓ Na+, ↑ K+, hypotension), elevated 17-hydroxyprogesterone, and shunting to adrenal androgens (virilization in XX infants).',
    clinicalPearl: 'CAH Rule: 21-OH = hypotension + virilization. 11β-OH = hypertension + virilization. 17α-OH = hypertension + undervirilized XY.'
  },
  {
    id: 'q-endo-06',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: 'Adrenal Cortex Zones (GFR)',
    type: 'mcq',
    question: 'Which zone of the adrenal cortex responds predominantly to angiotensin II and hyperkalemia rather than ACTH?',
    options: [
      'Zona glomerulosa',
      'Zona fasciculata',
      'Zona reticularis',
      'Adrenal medulla'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'From outside in ("GFR — Salt, Sugar, Sex"): Zona Glomerulosa (aldosterone — regulated mainly by RAAS/Ang II and serum K+); Zona Fasciculata (cortisol — ACTH); Zona Reticularis (androgens — ACTH).',
    clinicalPearl: 'The deeper you go, the sweeter it gets: Salt (glomerulosa), Sugar (fasciculata), Sex (reticularis).'
  },
  {
    id: 'q-endo-07',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: 'Central vs Nephrogenic Diabetes Insipidus',
    type: 'clinical_vignette',
    clinicalVignette: 'A patient with polyuria (6 L/day) and hypernatremia undergoes a water deprivation test. Urine osmolality remains 140 mOsm/kg. After intranasal desmopressin (DDAVP), urine osmolality jumps to 620 mOsm/kg.',
    question: 'What is the diagnosis?',
    options: [
      'Primary polydipsia',
      'Central diabetes insipidus',
      'Nephrogenic diabetes insipidus (e.g., lithium toxicity)',
      'SIADH'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'A >50% rise in urine osmolality after desmopressin indicates intact renal V2 receptors with deficient endogenous ADH release (central DI). In nephrogenic DI, urine stays dilute despite DDAVP.',
    clinicalPearl: 'Water deprivation -> DDAVP: >50% rise = Central DI; minimal change = Nephrogenic DI.'
  },
  {
    id: 'q-endo-08',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: 'Hyperthyroid Beta-Blocker & PTU Therapy',
    type: 'mcq',
    question: 'Which enzyme converting T4 to the much more potent T3 in peripheral tissues is inhibited by BOTH propylthiouracil (PTU) and propranolol?',
    options: [
      'Thyroid peroxidase',
      '5′-deiodinase',
      'Sodium-iodide symporter',
      '5-alpha-reductase'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'PTU blocks BOTH thyroid peroxidase (synthesis) AND peripheral 5′-deiodinase (T4 -> T3 conversion), which is why PTU is preferred in thyroid storm and 1st trimester pregnancy. Propranolol also inhibits 5′-deiodinase while controlling tremor and tachycardia.',
    clinicalPearl: 'Remember 4 Ps that block 5′-deiodinase: PTU, Propranolol, Prednisone, and (acute) iPodate/amiodarone.'
  },
  {
    id: 'q-endo-09',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: 'Pheochromocytoma Rule of Blockade',
    type: 'clinical_vignette',
    clinicalVignette: 'A 39-year-old woman presents with episodic pounding headaches, diaphoresis, palpitations, and BP 220/124 mmHg. 24-hour urine fractionated metanephrines are markedly elevated.',
    question: 'Before surgical resection, which medication class MUST be initiated FIRST to prevent fatal hypertensive crisis?',
    options: [
      'Non-selective beta-blocker (propranolol)',
      'Irreversible alpha-blocker (phenoxybenzamine)',
      'Loop diuretic (furosemide)',
      'ACE inhibitor (lisinopril)'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Always block ALPHA receptors FIRST (phenoxybenzamine) before adding beta-blockers! Starting a beta-blocker alone blocks vasodilatory β2 receptors, leaving massive catecholamine α1 vasoconstriction unopposed -> catastrophic hypertensive surge and pulmonary edema.',
    clinicalPearl: 'Pheochromocytoma golden rule: ALPHA before BETA (think A comes before B in the alphabet!).'
  },
  {
    id: 'q-endo-10',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: 'Primary Hyperparathyroidism Lab Profile',
    type: 'mcq',
    question: 'Which laboratory pattern is classic for primary hyperparathyroidism (e.g., parathyroid adenoma)?',
    options: [
      '↑ PTH, ↑ Ca2+, ↓ PO4^3-, ↑ ALP, ↑ urine cAMP',
      '↑ PTH, ↓ Ca2+, ↑ PO4^3-',
      '↓ PTH, ↑ Ca2+, ↓ PO4^3-',
      '↓ PTH, ↓ Ca2+, ↑ PO4^3-'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Excess PTH raises serum Ca2+ (bone resorption, renal reabsorption, ↑ 1,25-(OH)2D3), wastes phosphate in the PCT (↓ serum PO4^3-), and increases urine cAMP. Alkaline phosphatase rises from increased osteoblast turnover.',
    clinicalPearl: 'Classic mnemonic: Stones (renal), Bones (osteitis fibrosa cystica), Groans (pancreatitis/constipation), Psychiatric overtones.'
  },

  // =========================================================================
  // PHYSIOLOGY: ACID-BASE & ABG DAVENPORT ANALYSIS (10 Qs)
  // =========================================================================
  {
    id: 'q-abg-01',
    subjectId: 'subj-physiology',
    topicId: 'topic-acid-base-abg',
    topicTitle: 'Acid-Base Homeostasis & Arterial Blood Gas (ABG) Davenport Analysis',
    title: 'High Anion Gap Metabolic Acidosis (MUDPILES)',
    type: 'clinical_vignette',
    clinicalVignette: 'A 19-year-old type 1 diabetic presents with Kussmaul respirations, fruity breath, glucose 540 mg/dL, pH 7.18, PaCO2 24 mmHg, Na+ 136, Cl− 98, HCO3− 9 mEq/L.',
    question: 'Calculate the serum anion gap and apply Winter formula to identify the acid-base disorder.',
    options: [
      'AG = 29 (elevated); expected PaCO2 = 21.5 ± 2 -> pure high-AG metabolic acidosis with appropriate respiratory compensation',
      'AG = 12 (normal); mixed metabolic and respiratory alkalosis',
      'AG = 29; concomitant respiratory acidosis',
      'AG = 20; uncompensated respiratory acidosis'
    ],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'AG = Na+ − (Cl− + HCO3−) = 136 − (98 + 9) = 29 mEq/L (normal 8–12). Winter formula: expected PaCO2 = 1.5(HCO3−) + 8 ± 2 = 1.5(9) + 8 ± 2 = 21.5 ± 2 (19.5–23.5 mmHg). Measured PaCO2 (24) is right at the upper threshold, showing appropriate respiratory compensation.',
    clinicalPearl: 'Winter formula: Expected PaCO2 = 1.5 × [HCO3−] + 8 ± 2. Always check Winter formula in metabolic acidosis!'
  },
  {
    id: 'q-abg-02',
    subjectId: 'subj-physiology',
    topicId: 'topic-acid-base-abg',
    topicTitle: 'Acid-Base Homeostasis & Arterial Blood Gas (ABG) Davenport Analysis',
    title: 'Salicylate Toxicity Classic Mixed Disorder',
    type: 'clinical_vignette',
    clinicalVignette: 'A teenager presents after an intentional overdose with tinnitus, fever, hyperventilation, pH 7.45, PaCO2 20 mmHg, HCO3− 13 mEq/L, and anion gap 24 mEq/L.',
    question: 'Which classic mixed acid-base disorder does aspirin (salicylate) toxicity produce in adults?',
    options: [
      'Pure respiratory acidosis',
      'Mixed primary respiratory alkalosis AND high-anion-gap metabolic acidosis',
      'Metabolic alkalosis with hypoventilation',
      'Normal-anion-gap metabolic acidosis only'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Salicylates directly stimulate the medullary respiratory center (causing early respiratory alkalosis) AND uncouple oxidative phosphorylation (causing lactic/ketoacid high-AG metabolic acidosis). Thus, pH can look misleadingly near-normal!',
    clinicalPearl: 'Near-normal pH + high AG + very low PaCO2 + tinnitus = aspirin toxicity! Alkalinize urine with NaHCO3 to trap salicylate.'
  },
  {
    id: 'q-abg-03',
    subjectId: 'subj-physiology',
    topicId: 'topic-acid-base-abg',
    topicTitle: 'Acid-Base Homeostasis & Arterial Blood Gas (ABG) Davenport Analysis',
    title: 'Contraction Metabolic Alkalosis Mechanism',
    type: 'clinical_vignette',
    clinicalVignette: 'A patient with severe gastric outlet obstruction vomits repeatedly for 4 days. Labs show pH 7.53, HCO3− 36 mEq/L, K+ 2.8 mEq/L, Cl− 84 mEq/L, and urine Cl− < 10 mEq/L.',
    question: 'Which therapy corrects this chloride-responsive metabolic alkalosis?',
    options: [
      'IV isotonic 0.9% NaCl with KCl replacement',
      'IV sodium bicarbonate',
      'Oral acetazolamide alone without volume',
      'Loop diuretic infusion'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Vomiting loses HCl and volume. Volume depletion activates RAAS (aldosterone retains Na+ and wastes H+/K+), perpetuating the alkalosis ("contraction alkalosis"). Urine Cl− < 20 mEq/L signals saline-responsive alkalosis cured by IV 0.9% NaCl + KCl so the kidney can excrete excess HCO3−.',
    clinicalPearl: 'Urine Cl− < 20 = saline-responsive (vomiting, loop/thiazide). Urine Cl− > 20 = saline-resistant (hyperaldosteronism, Bartter).'
  },
  {
    id: 'q-abg-04',
    subjectId: 'subj-physiology',
    topicId: 'topic-acid-base-abg',
    topicTitle: 'Acid-Base Homeostasis & Arterial Blood Gas (ABG) Davenport Analysis',
    title: 'Normal AG Acidosis Causes',
    type: 'mcq',
    question: 'Which condition classically produces a HYPERCHLOREMIC NORMAL-anion-gap metabolic acidosis?',
    options: [
      'Severe secretory diarrhea or renal tubular acidosis (RTA)',
      'Diabetic ketoacidosis',
      'Methanol ingestion',
      'Severe lactic acidosis in septic shock'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'HARDUP mnemonic for Normal-AG (hyperchloremic) metabolic acidosis: Hyperalimentation, Acetazolamide, Renal tubular acidosis, Diarrhea, Ureteroenteric fistula, Pancreatic fistula. Direct loss of HCO3− is replaced electrically by Cl−, keeping the anion gap normal.',
    clinicalPearl: 'Diarrhea = non-AG metabolic acidosis (loses HCO3−). Vomiting = metabolic alkalosis (loses HCl).'
  },
  {
    id: 'q-abg-05',
    subjectId: 'subj-physiology',
    topicId: 'topic-acid-base-abg',
    topicTitle: 'Acid-Base Homeostasis & Arterial Blood Gas (ABG) Davenport Analysis',
    title: 'Type 1 vs Type 2 vs Type 4 RTA',
    type: 'mcq',
    question: 'Which renal tubular acidosis is characterized by inability of alpha-intercalated cells to secrete H+, urine pH ALWAYS > 5.5, hypokalemia, and calcium phosphate kidney stones?',
    options: [
      'Type 1 (distal) RTA',
      'Type 2 (proximal) RTA',
      'Type 4 (hyperkalemic) RTA',
      'Fanconi syndrome'
    ],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Type 1 (distal) RTA prevents distal H+ excretion, so urine can NEVER acidify (urine pH > 5.5). Alkaline urine precipitates calcium phosphate stones (nephrolithiasis). Type 2 (proximal) loses HCO3− but can acidify urine < 5.5 once filtered HCO3− falls. Type 4 features hyperkalemia (hypoaldosteronism).',
    clinicalPearl: 'RTA cheat sheet: Type 1 = urine pH > 5.5 + stones. Type 2 = urine pH < 5.5 + Fanconi. Type 4 = ↑ K+ (diabetes/ACEi).'
  },
  {
    id: 'q-abg-06',
    subjectId: 'subj-physiology',
    topicId: 'topic-acid-base-abg',
    topicTitle: 'Acid-Base Homeostasis & Arterial Blood Gas (ABG) Davenport Analysis',
    title: 'Chronic vs Acute Respiratory Acidosis Compensation',
    type: 'mcq',
    question: 'A patient with severe stable COPD has baseline PaCO2 = 60 mmHg (+20 above normal 40). In CHRONIC respiratory acidosis, how much should serum HCO3− increase for every +10 mmHg rise in PaCO2?',
    options: [
      '1 mEq/L',
      '3.5–4 mEq/L',
      '10 mEq/L',
      '0 mEq/L'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Acute respiratory acidosis: ΔHCO3− ≈ +1 mEq/L per +10 mmHg PaCO2. Chronic respiratory acidosis (3–5 days of renal compensation): ΔHCO3− ≈ +3.5 to +4 mEq/L per +10 mmHg PaCO2 -> expected HCO3− ≈ 24 + 8 = 32 mEq/L.',
    clinicalPearl: 'Acute resp acidosis = +1 HCO3− per +10 CO2. Chronic resp acidosis = +3.5 to +4 HCO3− per +10 CO2.'
  },
  {
    id: 'q-abg-07',
    subjectId: 'subj-physiology',
    topicId: 'topic-acid-base-abg',
    topicTitle: 'Acid-Base Homeostasis & Arterial Blood Gas (ABG) Davenport Analysis',
    title: 'Ethylene Glycol Poisoning Findings',
    type: 'clinical_vignette',
    clinicalVignette: 'A patient brought in intoxicated has a high anion gap metabolic acidosis, elevated osmolar gap, acute renal failure, and envelope-shaped calcium oxalate crystals on urine microscopy.',
    question: 'What is the most likely toxin and first-line antidote?',
    options: [
      'Methanol; administer activated charcoal',
      'Ethylene glycol; administer fomepizole (alcohol dehydrogenase inhibitor)',
      'Isopropyl alcohol; administer naloxone',
      'Paracetamol; administer N-acetylcysteine'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Ethylene glycol is metabolized by alcohol dehydrogenase to glycolic and oxalic acid -> high AG acidosis, high osmolar gap, and renal tubular calcium oxalate crystals. Fomepizole competitively inhibits alcohol dehydrogenase.',
    clinicalPearl: 'Methanol = retinal toxicity ("snowstorm vision"). Ethylene glycol = oxalate crystals + AKI. Isopropyl = ketosis without acidosis.'
  },
  {
    id: 'q-abg-08',
    subjectId: 'subj-physiology',
    topicId: 'topic-acid-base-abg',
    topicTitle: 'Acid-Base Homeostasis & Arterial Blood Gas (ABG) Davenport Analysis',
    title: 'Albumin Correction for Anion Gap',
    type: 'mcq',
    question: 'Hypoalbuminemia masks an elevated anion gap because albumin is the major unmeasured serum anion. For every 1 g/dL drop in albumin below 4.0 g/dL, how should the calculated anion gap be corrected?',
    options: [
      'Subtract 2.5 mEq/L',
      'Add 2.5 mEq/L',
      'Multiply by 1.5',
      'No adjustment is necessary'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Corrected AG = Measured AG + 2.5 × (4.0 − measured albumin in g/dL). Without adjusting in malnourished, nephrotic, or cirrhotic patients, occult lactic acidosis or ketoacidosis can be completely missed.',
    clinicalPearl: 'Albumin of 2.0 g/dL lowers measured AG by 5 mEq/L — always compute Corrected AG!'
  },
  {
    id: 'q-abg-09',
    subjectId: 'subj-physiology',
    topicId: 'topic-acid-base-abg',
    topicTitle: 'Acid-Base Homeostasis & Arterial Blood Gas (ABG) Davenport Analysis',
    title: 'Davenport Diagram Isobar Movement',
    type: 'mcq',
    question: 'On a Davenport diagram (plasma [HCO3−] vs pH), an acute respiratory acidosis caused by holding your breath moves the state point along which trajectory?',
    options: [
      'Up and to the left along the non-bicarbonate buffer line',
      'Down and to the left along the PCO2 = 40 mmHg isobar',
      'Straight right along a horizontal line',
      'Up and to the right toward metabolic alkalosis'
    ],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'During pure respiratory acidosis, dissolved CO2 rises and shifts to a higher PCO2 isobar; buffered H+ binds intracellular/plasma non-bicarbonate buffers (Hb/proteins), raising [HCO3−] slightly while lowering pH -> up and left along the normal buffer line.',
    clinicalPearl: 'Non-bicarbonate buffer line movement = acute respiratory disorder. Isobar movement (PCO2 = 40) = uncompensated metabolic disorder.'
  },
  {
    id: 'q-abg-10',
    subjectId: 'subj-physiology',
    topicId: 'topic-acid-base-abg',
    topicTitle: 'Acid-Base Homeostasis & Arterial Blood Gas (ABG) Davenport Analysis',
    title: 'Hyperkalemia and Acid-Base Shift',
    type: 'mcq',
    question: 'How does acute inorganic metabolic acidosis typically shift serum potassium (K+) concentrations?',
    options: [
      'H+ enters cells while K+ shifts extracellularly -> hyperkalemia',
      'K+ enters cells causing severe hypokalemia',
      'No transcellular shift occurs',
      'Aldosterone drops causing Na+ retention'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'To buffer excess extracellular H+, cells exchange extracellular H+ for intracellular K+ (H+/K+ shift), raising serum K+. Conversely, alkalosis drives K+ into cells (hypokalemia).',
    clinicalPearl: 'Acidosis pushes K+ out (hyperkalemia); Alkalosis pulls K+ in (hypokalemia).'
  },

  // =========================================================================
  // PHYSIOLOGY: NEUROPHYSIOLOGY & ACTION POTENTIALS (10 Qs)
  // =========================================================================
  {
    id: 'q-nphys-01',
    subjectId: 'subj-physiology',
    topicId: 'topic-neuro-physiology',
    topicTitle: 'Neurophysiology: Action Potential Propagation, Synapses & Neurotransmitters',
    title: 'Absolute vs Relative Refractory Period',
    type: 'mcq',
    question: 'During the ABSOLUTE refractory period of a neuronal action potential, why is it impossible to trigger a second action potential regardless of stimulus strength?',
    options: [
      'Voltage-gated K+ channels are permanently locked shut',
      'Voltage-gated Na+ channel inactivation gates (h-gates) are closed and cannot reopen until repolarization',
      'The Na+/K+ ATPase stops consuming ATP',
      'Chloride channels hyperpolarize the axon'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Immediately after depolarization, fast voltage-gated Na+ channels enter the inactivated state (inactivation gate shut). They cannot transition back to the resting closed/activatable state until the membrane repolarizes near resting potential.',
    clinicalPearl: 'Refractory periods ensure unidirectional propagation of action potentials down the axon.'
  },
  {
    id: 'q-nphys-02',
    subjectId: 'subj-physiology',
    topicId: 'topic-neuro-physiology',
    topicTitle: 'Neurophysiology: Action Potential Propagation, Synapses & Neurotransmitters',
    title: 'Saltatory Conduction & Nodes of Ranvier',
    type: 'mcq',
    question: 'How does myelination dramatically speed up axonal conduction velocity?',
    options: [
      'It increases membrane capacitance and decreases membrane resistance',
      'It increases membrane resistance (Rm) and decreases capacitance (Cm), letting current jump between Nodes of Ranvier',
      'It embeds Na+/K+ pumps densely beneath every internode',
      'It widens the synaptic cleft'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Myelin acts as a multi-layered insulator increasing length constant (λ) and decreasing membrane capacitance (Cm) so local depolarizing current spreads farther and faster with minimal leak, triggering voltage-gated Na+ channels concentrated solely at Nodes of Ranvier.',
    clinicalPearl: 'Demyelination (MS, Guillain-Barré) reduces Rm and raises Cm -> conduction block and slowed latencies.'
  },
  {
    id: 'q-nphys-03',
    subjectId: 'subj-physiology',
    topicId: 'topic-neuro-physiology',
    topicTitle: 'Neurophysiology: Action Potential Propagation, Synapses & Neurotransmitters',
    title: 'Myasthenia Gravis vs Lambert-Eaton',
    type: 'clinical_vignette',
    clinicalVignette: 'A 58-year-old heavy smoker presents with proximal leg weakness and dry mouth. Remarkably, his muscle strength transiently IMPROVES after 30 seconds of sustained grip exercise, and repetitive nerve stimulation produces an incremental response.',
    question: 'Which presynaptic channel is targeted by autoantibodies in this paraneoplastic syndrome?',
    options: [
      'Postsynaptic nicotinic ACh receptor',
      'Presynaptic voltage-gated Ca2+ channel',
      'Voltage-gated Na+ channel at axon hillock',
      'Muscarinic M2 receptor'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Lambert-Eaton myasthenic syndrome (strongly linked to small cell lung carcinoma) produces antibodies against presynaptic P/Q-type voltage-gated Ca2+ channels. Repeated stimulation accumulates intracellular Ca2+ -> more ACh vesicle fusion -> strength improves with use (unlike myasthenia gravis, which worsens!).',
    clinicalPearl: 'Myasthenia gravis = postsynaptic AChR, worse with use. Lambert-Eaton = presynaptic Ca2+ channel, improves with use.'
  },
  {
    id: 'q-nphys-04',
    subjectId: 'subj-physiology',
    topicId: 'topic-neuro-physiology',
    topicTitle: 'Neurophysiology: Action Potential Propagation, Synapses & Neurotransmitters',
    title: 'Tetanus Toxin & Renshaw Cell Inhibition',
    type: 'clinical_vignette',
    clinicalVignette: 'An unimmunized farmer steps on a rusty nail and presents 10 days later with trismus (lockjaw), risus sardonicus, and severe opisthotonus muscle spasms.',
    question: 'What exact synaptic step is blocked by tetanospasmin?',
    options: [
      'It cleaves synaptobrevin in inhibitory Renshaw interneurons, blocking GABA and glycine release',
      'It blocks postsynaptic glutamate NMDA receptors',
      'It irreversibly inhibits acetylcholinesterase',
      'It depletes dopamine in the substantia nigra'
    ],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Tetanus toxin travels retrogradely into the spinal cord and cleaves SNARE protein synaptobrevin inside inhibitory interneurons (Renshaw cells), shutting off GABA/glycine inhibition of alpha motor neurons -> unopposed spastic paralysis. Botulinum cleaves SNAREs at the peripheral NMJ -> flaccid paralysis.',
    clinicalPearl: 'Both cleave SNAREs! Tetanus = CNS inhibitory interneurons (spastic). Botulinum = NMJ ACh release (flaccid).'
  },
  {
    id: 'q-nphys-05',
    subjectId: 'subj-physiology',
    topicId: 'topic-neuro-physiology',
    topicTitle: 'Neurophysiology: Action Potential Propagation, Synapses & Neurotransmitters',
    title: 'Nernst Equilibrium Potential Dominance',
    type: 'mcq',
    question: 'Why is the resting membrane potential of a typical mammalian neuron (≈ −70 mV) far closer to E_K+ (−90 mV) than to E_Na+ (+65 mV)?',
    options: [
      'At rest, membrane permeability to K+ via leak channels is vastly greater than permeability to Na+',
      'Intracellular Na+ exceeds extracellular Na+',
      'Na+/K+ ATPase pumps 3 K+ out and 2 Na+ in',
      'Calcium ions carry the resting current'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The Goldman-Hodgkin-Katz equation weights each ion’s equilibrium potential by its relative membrane conductance. At rest, open K+ leak channels dominate, pulling membrane potential close to −90 mV.',
    clinicalPearl: 'Hypokalemia makes E_K+ more negative -> hyperpolarizes membrane -> muscle weakness and arrhythmias.'
  },
  {
    id: 'q-nphys-06',
    subjectId: 'subj-physiology',
    topicId: 'topic-neuro-physiology',
    topicTitle: 'Neurophysiology: Action Potential Propagation, Synapses & Neurotransmitters',
    title: 'Fast vs Slow Pain Fiber Types',
    type: 'mcq',
    question: 'Which peripheral nerve fibers mediate immediate, sharp, well-localized "first pain"?',
    options: [
      'A-alpha myelinated fibers',
      'A-delta thinly myelinated fibers',
      'C unmyelinated fibers',
      'A-beta large mechanoreceptors'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'A-delta fibers (thinly myelinated, 5–30 m/s) conduct fast, sharp, localized pain and cold temperature. C fibers (unmyelinated, 0.5–2 m/s) conduct slow, dull, aching, burning "second pain" and warmth.',
    clinicalPearl: 'Local anesthetics block small unmyelinated C & A-delta pain fibers first, sparing large myelinated motor fibers longest.'
  },
  {
    id: 'q-nphys-07',
    subjectId: 'subj-physiology',
    topicId: 'topic-neuro-physiology',
    topicTitle: 'Neurophysiology: Action Potential Propagation, Synapses & Neurotransmitters',
    title: 'NMDA Receptor Coincidence Detector',
    type: 'mcq',
    question: 'Which ion physically plugs the open NMDA glutamate receptor channel at resting potential until postsynaptic depolarization expels it?',
    options: [
      'Ca2+',
      'Mg2+',
      'Cl−',
      'K+'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Long-term potentiation (LTP) in the hippocampus depends on NMDA receptors requiring BOTH glutamate binding AND membrane depolarization (via AMPA Na+ influx) to eject the blocking Mg2+ ion, allowing Ca2+ influx to trigger memory consolidation.',
    clinicalPearl: 'Mg2+ blocks NMDA at rest; excessive glutamate/Ca2+ influx drives excitotoxicity in ischemic stroke.'
  },
  {
    id: 'q-nphys-08',
    subjectId: 'subj-physiology',
    topicId: 'topic-neuro-physiology',
    topicTitle: 'Neurophysiology: Action Potential Propagation, Synapses & Neurotransmitters',
    title: 'Muscle Spindle vs Golgi Tendon Organ',
    type: 'mcq',
    question: 'Which sensory receptor sits in SERIES with extrafusal muscle fibers and mediates the inverse myotatic (autogenic inhibition) reflex when tension becomes excessive?',
    options: [
      'Muscle spindle (nuclear bag fiber)',
      'Golgi tendon organ (Ib afferent)',
      'Pacinian corpuscle',
      'Meissner corpuscle'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Muscle spindles lie in PARALLEL (Ia/II afferents) and sense muscle length/stretch to trigger contraction. Golgi tendon organs lie in SERIES within tendons (Ib afferents) and sense active tension to trigger protective relaxation.',
    clinicalPearl: 'Spindle = parallel = senses length. GTO = series = senses tension (prevents tendon avulsion).'
  },
  {
    id: 'q-nphys-09',
    subjectId: 'subj-physiology',
    topicId: 'topic-neuro-physiology',
    topicTitle: 'Neurophysiology: Action Potential Propagation, Synapses & Neurotransmitters',
    title: 'Neurotransmitter Brainstem Nuclei Map',
    type: 'mcq',
    question: 'Match the principal brainstem nucleus with its signature neurotransmitter:',
    options: [
      'Locus coeruleus -> Norepinephrine; Raphe nuclei -> Serotonin; Substantia nigra -> Dopamine',
      'Locus coeruleus -> Serotonin; Raphe nuclei -> Acetylcholine',
      'Nucleus basalis of Meynert -> GABA',
      'Ventral tegmental area -> Glycine'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Locus coeruleus (pons) = norepinephrine (arousal/panic); Raphe nuclei (midline brainstem) = serotonin (mood/sleep); Substantia nigra/VTA = dopamine; Nucleus basalis of Meynert = acetylcholine (lost in Alzheimer disease).',
    clinicalPearl: 'A quick rule: LC = NE, Raphe = 5-HT, SN/VTA = DA, Meynert = ACh.'
  },
  {
    id: 'q-nphys-10',
    subjectId: 'subj-physiology',
    topicId: 'topic-neuro-physiology',
    topicTitle: 'Neurophysiology: Action Potential Propagation, Synapses & Neurotransmitters',
    title: 'GABA-A vs GABA-B Receptor Mechanism',
    type: 'mcq',
    question: 'Benzodiazepines and barbiturates hyperpolarize CNS neurons by acting on GABA-A receptors, which directly open which ion channel?',
    options: [
      'Voltage-gated Ca2+ channel',
      'Ligand-gated Cl− channel (frequency vs duration)',
      'Ligand-gated Na+ channel',
      'GPCR-linked K+ pump'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'GABA-A is an ionotropic Cl− channel. Benzodiazepines increase the FREQUENCY of channel opening (requires GABA, safer ceiling). Barbiturates increase the DURATION of channel opening (higher respiratory depression risk).',
    clinicalPearl: 'Benzo-Frenz (frequency); Barbi-Duration (duration). Flumazenil reverses benzodiazepines!'
  },

  // =========================================================================
  // BIOCHEMISTRY: GLUCONEOGENESIS & GLYCOGEN STORAGE DISEASES (10 Qs)
  // =========================================================================
  {
    id: 'q-gluco-01',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-gluconeogenesis-glycogen',
    topicTitle: 'Gluconeogenesis Bypass Enzymes & Glycogen Storage Diseases',
    title: 'Von Gierke Disease (Type I GSD)',
    type: 'clinical_vignette',
    clinicalVignette: 'A 5-month-old infant presents with severe fasting hypoglycemia, lactic acidosis, hyperuricemia (gout), hypertriglyceridemia, doll-like cheeks, and massive hepatomegaly. Blood glucose does NOT rise after glucagon injection.',
    question: 'Which enzyme is deficient?',
    options: [
      'Glucose-6-phosphatase',
      'Muscle glycogen phosphorylase (myophosphorylase)',
      'Debranching enzyme (alpha-1,6-glucosidase)',
      'Lysosomal alpha-1,4-glucosidase'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Type I GSD (von Gierke) lacks glucose-6-phosphatase in liver/kidney ER, trapping G6P inside hepatocytes. Neither glycogenolysis nor gluconeogenesis can release free glucose into blood! Trapped G6P shunts into lactate, pentose phosphate (uric acid), and triglycerides.',
    clinicalPearl: 'Von Gierke = G6Pase deficiency = fasting hypoglycemia + lactic acidosis + gout + hyperlipidemia + severe hepatomegaly.'
  },
  {
    id: 'q-gluco-02',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-gluconeogenesis-glycogen',
    topicTitle: 'Gluconeogenesis Bypass Enzymes & Glycogen Storage Diseases',
    title: 'Pompe Disease (Type II GSD)',
    type: 'clinical_vignette',
    clinicalVignette: 'A 3-month-old infant presents with profound hypotonia ("floppy infant"), macroglossia, hepatomegaly, and massive hypertrophic cardiomyopathy on echocardiogram.',
    question: 'Which organelle-specific enzyme deficiency causes this lethal infantile disorder?',
    options: [
      'Glucose-6-phosphatase',
      'Lysosomal acid alpha-1,4-glucosidase (acid maltase)',
      'Branching enzyme',
      'Pyruvate carboxylase'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Pompe disease (Type II) is the ONLY glycogen storage disease that is also a lysosomal storage disorder. Deficiency of acid maltase accumulates glycogen inside lysosomes of heart, liver, and skeletal muscle.',
    clinicalPearl: 'PomPe trashes the Pump (heart), liver, and muscle! Remember "lysosomal." '
  },
  {
    id: 'q-gluco-03',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-gluconeogenesis-glycogen',
    topicTitle: 'Gluconeogenesis Bypass Enzymes & Glycogen Storage Diseases',
    title: 'McArdle Disease (Type V GSD)',
    type: 'clinical_vignette',
    clinicalVignette: 'A 20-year-old athlete experiences painful muscle cramps and burgundy-colored urine (myoglobinuria) during sprinting. After slowing briefly, he experiences a "second wind" phenomenon. Forearm ischemic exercise test shows a flat venous lactate curve.',
    question: 'Which enzyme is absent in skeletal muscle?',
    options: [
      'Skeletal muscle glycogen phosphorylase',
      'Liver glycogen phosphorylase',
      'Phosphofructokinase-1',
      'Glucose-6-phosphate dehydrogenase'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'McArdle disease (Type V) lacks muscle glycogen phosphorylase, so muscle cannot break down glycogen to produce lactate during intense anaerobic exercise. The "second wind" occurs once fatty acid oxidation and blood glucose supply catch up.',
    clinicalPearl: 'McArdle = Muscle (no lactate rise on ischemic forearm test, myoglobinuria, "second wind", normal blood glucose!).'
  },
  {
    id: 'q-gluco-04',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-gluconeogenesis-glycogen',
    topicTitle: 'Gluconeogenesis Bypass Enzymes & Glycogen Storage Diseases',
    title: 'Cori Disease vs Von Gierke',
    type: 'mcq',
    question: 'Cori disease (Type III GSD, debranching enzyme deficiency) differs from Von Gierke disease primarily because in Cori disease:',
    options: [
      'Gluconeogenesis remains INTACT, so blood lactate levels are normal',
      'Glucose-6-phosphatase is completely absent',
      'Cardiomyopathy causes death in infancy',
      'Blood glucose never responds to amino acid feeding'
    ],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'In Cori disease, alpha-1,6-glucosidase (debranching enzyme) is missing, accumulating limit dextrin-like branched glycogen. Because gluconeogenesis is completely intact (G6Pase works!), lactate does NOT accumulate dramatically as in von Gierke.',
    clinicalPearl: 'Cori = milder Von Gierke WITH normal blood lactate (gluconeogenesis intact).'
  },
  {
    id: 'q-gluco-05',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-gluconeogenesis-glycogen',
    topicTitle: 'Gluconeogenesis Bypass Enzymes & Glycogen Storage Diseases',
    title: 'Four Bypass Enzymes of Gluconeogenesis',
    type: 'mcq',
    question: 'Which enzyme converts pyruvate to oxaloacetate inside the mitochondrial matrix as the first irreversible bypass step of gluconeogenesis?',
    options: [
      'Pyruvate dehydrogenase',
      'Pyruvate carboxylase (requires biotin & activated by acetyl-CoA)',
      'PEP carboxykinase (PEPCK)',
      'Fructose-1,6-bisphosphatase'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Pyruvate carboxylase (mitochondria, biotin-dependent, stimulated by acetyl-CoA from β-oxidation) converts pyruvate -> oxaloacetate. Then PEPCK (cytoplasm, GTP) converts OAA -> PEP.',
    clinicalPearl: 'Pathway: Pyruvate -> OAA (PC) -> PEP (PEPCK) -> F6P (F1,6BPase) -> Glucose (G6Pase).'
  },
  {
    id: 'q-gluco-06',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-gluconeogenesis-glycogen',
    topicTitle: 'Gluconeogenesis Bypass Enzymes & Glycogen Storage Diseases',
    title: 'Odd-Chain vs Even-Chain Fatty Acids',
    type: 'mcq',
    question: 'Why are even-chain fatty acids UNABLE to yield net glucose synthesis in humans?',
    options: [
      'They cannot enter mitochondria',
      'β-oxidation yields solely acetyl-CoA, whose 2 carbons are lost as CO2 in the TCA cycle',
      'Acetyl-CoA inhibits pyruvate carboxylase',
      'Humans lack all enzymes of β-oxidation'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Pyruvate dehydrogenase is irreversible, so acetyl-CoA cannot convert back to pyruvate. Only ODD-chain fatty acids produce a terminal 3-carbon propionyl-CoA, which converts to succinyl-CoA (TCA intermediate -> OAA -> glucose!).',
    clinicalPearl: 'Net gluconeogenic precursors: Lactate, Amino acids (esp. alanine), Glycerol, Odd-chain fatty acids (LAGO).'
  },
  {
    id: 'q-gluco-07',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-gluconeogenesis-glycogen',
    topicTitle: 'Gluconeogenesis Bypass Enzymes & Glycogen Storage Diseases',
    title: 'Ethanol-Induced Fasting Hypoglycemia',
    type: 'clinical_vignette',
    clinicalVignette: 'A chronic alcoholic who has not eaten for 36 hours is brought to the ER diaphoretic and confused with blood glucose 36 mg/dL and elevated blood lactate.',
    question: 'How does acute ethanol metabolism directly shut down hepatic gluconeogenesis?',
    options: [
      'Alcohol and aldehyde dehydrogenases generate excess NADH, driving pyruvate -> lactate and OAA -> malate',
      'Ethanol permanently activates insulin gene transcription',
      'Ethanol blocks GLUT-4 on skeletal muscle',
      'Ethanol destroys glucose-6-phosphatase DNA'
    ],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'High NADH/NAD+ ratio during ethanol oxidation forces pyruvate -> lactate (lactic acidosis), OAA -> malate (starving gluconeogenesis), and DHAP -> glycerol-3-phosphate (hepatic steatosis/fatty liver).',
    clinicalPearl: 'High NADH/NAD+ from ethanol = fasting hypoglycemia + lactic acidosis + fatty liver + alcoholic ketoacidosis.'
  },
  {
    id: 'q-gluco-08',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-gluconeogenesis-glycogen',
    topicTitle: 'Gluconeogenesis Bypass Enzymes & Glycogen Storage Diseases',
    title: 'Fructose-2,6-Bisphosphate Reciprocal Control',
    type: 'mcq',
    question: 'In the fasting state, glucagon activates protein kinase A (PKA), which lowers hepatic Fructose-2,6-bisphosphate (F-2,6-BP) levels. What is the direct effect?',
    options: [
      'Activates PFK-1 and accelerates glycolysis',
      'Disinhibits Fructose-1,6-bisphosphatase and accelerates gluconeogenesis',
      'Activates glycogen synthase',
      'Blocks β-oxidation'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'F-2,6-BP is the most potent allosteric ACTIVATOR of PFK-1 (glycolysis) and INHIBITOR of F-1,6-BPase (gluconeogenesis). During fasting, glucagon drops F-2,6-BP -> stops glycolysis and turns gluconeogenesis ON.',
    clinicalPearl: 'Insulin -> ↑ F-2,6-BP -> Glycolysis ON. Glucagon -> ↓ F-2,6-BP -> Gluconeogenesis ON.'
  },
  {
    id: 'q-gluco-09',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-gluconeogenesis-glycogen',
    topicTitle: 'Gluconeogenesis Bypass Enzymes & Glycogen Storage Diseases',
    title: 'Cori Cycle Cost of ATP',
    type: 'mcq',
    question: 'The Cori cycle exports lactate from contracting skeletal muscle/RBCs to the liver for gluconeogenesis. How many high-energy ATP/GTP equivalents are consumed in the liver per glucose regenerated?',
    options: [
      '2 ATP',
      '4 ATP',
      '6 ATP/GTP (4 ATP + 2 GTP)',
      '32 ATP'
    ],
    correctAnswerIndex: 2,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Anaerobic glycolysis in muscle produces 2 ATP; hepatic gluconeogenesis consumes 6 ATP/GTP equivalents (2 by PC, 2 by PEPCK, 2 by phosphoglycerate kinase) -> net metabolic cost of 4 ATP per cycle, shifting the energetic burden to the liver.',
    clinicalPearl: 'Cori cycle = muscle produces lactate & 2 ATP; liver spends 6 ATP to rebuild glucose.'
  },
  {
    id: 'q-gluco-10',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-gluconeogenesis-glycogen',
    topicTitle: 'Gluconeogenesis Bypass Enzymes & Glycogen Storage Diseases',
    title: 'Organs Capable of Free Glucose Export',
    type: 'mcq',
    question: 'Why can skeletal muscle NOT directly raise blood glucose during fasting despite storing ~75% of total body glycogen?',
    options: [
      'Muscle lacks glycogen phosphorylase',
      'Muscle lacks glucose-6-phosphatase (G6Pase)',
      'Muscle glycogen contains no alpha-1,4 bonds',
      'Insulin permanently destroys muscle glycogen'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Only liver, kidney cortex, and intestinal epithelium express glucose-6-phosphatase to dephosphorylate G6P into exportable free glucose. Muscle keeps G6P strictly for its own energetic use (or exports lactate/alanine).',
    clinicalPearl: 'No G6Pase in muscle = muscle glycogen feeds muscle ONLY!'
  },

  // =========================================================================
  // BIOCHEMISTRY: LIPID METABOLISM & LIPOPROTEIN TRANSPORT (10 Qs)
  // =========================================================================
  {
    id: 'q-lip-01',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-lipid-lipoprotein',
    topicTitle: 'Lipid Metabolism: Fatty Acid Beta-Oxidation & Lipoprotein Transport',
    title: 'MCAD Deficiency Nonketotic Hypoglycemia',
    type: 'clinical_vignette',
    clinicalVignette: 'A 9-month-old infant presents after a viral illness and 16 hours of poor feeding with vomiting, lethargy, seizures, blood glucose 28 mg/dL, ABSENT urinary ketones, and elevated C8–C10 dicarboxylic acids.',
    question: 'Which metabolic enzyme is most likely deficient?',
    options: [
      'Medium-chain acyl-CoA dehydrogenase (MCAD)',
      'Glucose-6-phosphatase',
      'HMG-CoA reductase',
      'Lipoprotein lipase'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'MCAD deficiency blocks mitochondrial β-oxidation of medium-chain fatty acids during fasting -> inadequate acetyl-CoA/ATP -> failure of BOTH ketogenesis (low/absent ketones!) AND gluconeogenesis (severe hypoketotic hypoglycemia). Treat by avoiding fasting and IV dextrose.',
    clinicalPearl: 'HypoKETOTIC hypoglycemia + dicarboxylic acids after fasting = MCAD deficiency!'
  },
  {
    id: 'q-lip-02',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-lipid-lipoprotein',
    topicTitle: 'Lipid Metabolism: Fatty Acid Beta-Oxidation & Lipoprotein Transport',
    title: 'Carnitine Shuttle Rate-Limiting Step',
    type: 'mcq',
    question: 'Which molecule allosterically inhibits carnitine palmitoyltransferase-1 (CPT-1) to prevent simultaneous fatty acid synthesis and β-oxidation?',
    options: [
      'Acetyl-CoA',
      'Malonyl-CoA',
      'Citrate',
      'Palmitate'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'In the well-fed state, acetyl-CoA carboxylase (ACC) produces malonyl-CoA for fatty acid synthesis. Malonyl-CoA strongly inhibits CPT-1 on the outer mitochondrial membrane, blocking fatty acyl-CoA entry into mitochondria so newly made fat is not immediately burned.',
    clinicalPearl: 'Malonyl-CoA = stop sign for β-oxidation (blocks CPT-1).'
  },
  {
    id: 'q-lip-03',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-lipid-lipoprotein',
    topicTitle: 'Lipid Metabolism: Fatty Acid Beta-Oxidation & Lipoprotein Transport',
    title: 'Familial Chylomicronemia (Type I)',
    type: 'clinical_vignette',
    clinicalVignette: 'A child presents with recurrent episodes of severe acute pancreatitis, eruptive xanthomas, lipemia retinalis, and a milky cream-colored layer over refrigerated serum (triglycerides = 2,100 mg/dL).',
    question: 'Deficiency of which enzyme or cofactor causes Type I hyperlipoproteinemia?',
    options: [
      'LDL receptor',
      'Lipoprotein lipase (LPL) or ApoC-II',
      'ApoE',
      'LCAT'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'ApoC-II activates capillary endothelial lipoprotein lipase (LPL) to hydrolyze triglycerides inside chylomicrons and VLDL. Deficiency causes massive chylomicron accumulation -> pancreatitis, lipemia retinalis, eruptive xanthomas, WITHOUT accelerated premature atherosclerosis.',
    clinicalPearl: 'LPL / ApoC-II defect = creamy supernatant, TG > 1000, acute pancreatitis, NOT CAD.'
  },
  {
    id: 'q-lip-04',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-lipid-lipoprotein',
    topicTitle: 'Lipid Metabolism: Fatty Acid Beta-Oxidation & Lipoprotein Transport',
    title: 'Familial Hypercholesterolemia (Type IIa)',
    type: 'mcq',
    question: 'A 29-year-old man has Achilles tendon xanthomas, xanthelasmas, corneal arcus, LDL = 340 mg/dL, and an MI at age 32. What is the defective protein?',
    options: [
      'LDL receptor (or ApoB-100)',
      'Lipoprotein lipase',
      'ApoA-I',
      'CETP'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Autosomal dominant Type IIa familial hypercholesterolemia stems from defective/absent hepatic LDL receptors (most common) or mutant ApoB-100. Impaired clearance causes severely elevated LDL cholesterol and premature atherosclerosis/tendon xanthomas.',
    clinicalPearl: 'Achilles tendon xanthomas + very high LDL = Familial Hypercholesterolemia (Type IIa).'
  },
  {
    id: 'q-lip-05',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-lipid-lipoprotein',
    topicTitle: 'Lipid Metabolism: Fatty Acid Beta-Oxidation & Lipoprotein Transport',
    title: 'Apolipoprotein Master Functions',
    type: 'mcq',
    question: 'Which apolipoprotein mediates hepatic uptake of chylomicron remnants and VLDL remnants (IDL)?',
    options: [
      'ApoB-48',
      'ApoE',
      'ApoA-I',
      'ApoC-II'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'ApoE binds hepatic remnant receptors to clear chylomicron and VLDL remnants (defective in Type III dysbetalipoproteinemia -> palmar xanthomas!). ApoB-48 builds chylomicrons; ApoA-I activates LCAT on HDL; ApoC-II activates LPL.',
    clinicalPearl: 'ApoE = Everything remnant uptake (think E for Eater/Endocytosis). ApoB-48 = 48% gut chylomicron; ApoB-100 = 100% liver VLDL/LDL.'
  },
  {
    id: 'q-lip-06',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-lipid-lipoprotein',
    topicTitle: 'Lipid Metabolism: Fatty Acid Beta-Oxidation & Lipoprotein Transport',
    title: 'Statins Rate-Limiting Target',
    type: 'mcq',
    question: 'Statins (atorvastatin, rosuvastatin) lower serum LDL cholesterol primarily by inhibiting HMG-CoA reductase, which secondarily triggers:',
    options: [
      'Upregulation of hepatic LDL receptors via SREBP activation',
      'Direct hydrolysis of circulating LDL inside capillaries',
      'Blocked intestinal bile acid reabsorption',
      'Destruction of ApoA-I'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Reduced intracellular hepatic cholesterol activates SREBP-2, strongly upregulating LDL receptor expression on the hepatocyte surface to pull circulating LDL out of the plasma.',
    clinicalPearl: 'Statins decrease mortality and also provide pleiotropic plaque stabilization; monitor for myopathy (CK) and transaminitis.'
  },
  {
    id: 'q-lip-07',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-lipid-lipoprotein',
    topicTitle: 'Lipid Metabolism: Fatty Acid Beta-Oxidation & Lipoprotein Transport',
    title: 'Ketone Bodies & Liver Sparing',
    type: 'mcq',
    question: 'Why can the liver synthesize ketone bodies (acetoacetate, β-hydroxybutyrate) from acetyl-CoA but CANNOT consume them for fuel?',
    options: [
      'Hepatocytes lack mitochondria',
      'Hepatocytes lack succinyl-CoA:acetoacetate CoA transferase (thiophorase)',
      'Ketones cannot cross hepatocyte membranes',
      'Insulin permanently destroys ketones inside liver'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The liver lacks thiophorase (SCOT), preventing it from reactivating acetoacetate into acetoacetyl-CoA. Thus, ketones are preserved strictly for brain, heart, and skeletal muscle during prolonged starvation. RBCs lack mitochondria so they cannot use ketones either.',
    clinicalPearl: 'RBCs & liver CANNOT use ketone bodies. Brain switches up to 2/3 of fuel to ketones during prolonged fasting.'
  },
  {
    id: 'q-lip-08',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-lipid-lipoprotein',
    topicTitle: 'Lipid Metabolism: Fatty Acid Beta-Oxidation & Lipoprotein Transport',
    title: 'Reverse Cholesterol Transport & LCAT',
    type: 'mcq',
    question: 'Which plasma enzyme on HDL esterifies free cholesterol picked up from peripheral tissues so it can be packed into the hydrophobic core of HDL?',
    options: [
      'LCAT (lecithin-cholesterol acyltransferase)',
      'CETP',
      'HMG-CoA lyase',
      'Hormone-sensitive lipase'
    ],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'LCAT (activated by ApoA-I) converts nascent discoid HDL cholesterol into cholesteryl esters, maturing spherical HDL for delivery back to the liver (SR-B1) or transfer to VLDL/LDL via CETP.',
    clinicalPearl: 'HDL = Healthy reverse transport (ApoA-I + LCAT). CETP swaps HDL cholesteryl esters for VLDL/LDL triglycerides.'
  },
  {
    id: 'q-lip-09',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-lipid-lipoprotein',
    topicTitle: 'Lipid Metabolism: Fatty Acid Beta-Oxidation & Lipoprotein Transport',
    title: 'Adipocyte Hormone-Sensitive Lipase Regulation',
    type: 'mcq',
    question: 'Which hormone activates hormone-sensitive lipase (HSL) in adipose tissue during starvation to mobilize free fatty acids?',
    options: [
      'Insulin',
      'Epinephrine and glucagon (via cAMP/PKA)',
      'Estrogen',
      'Amylin'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Catecholamines/glucagon raise cAMP -> PKA phosphorylates and activates HSL and perilipin, cleaving stored triacylglycerols into free fatty acids + glycerol. Insulin potently inhibits HSL.',
    clinicalPearl: 'Lack of insulin in DKA unleashes HSL -> massive FFA flood to liver -> runaway ketoacidosis.'
  },
  {
    id: 'q-lip-10',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-lipid-lipoprotein',
    topicTitle: 'Lipid Metabolism: Fatty Acid Beta-Oxidation & Lipoprotein Transport',
    title: 'Prostaglandin vs Leukotriene Synthesis',
    type: 'mcq',
    question: 'Cortisol and systemic glucocorticoids suppress inflammation upstream of NSAIDs by inducing lipocortin-1 (annexin), which inhibits which enzyme?',
    options: [
      'Cyclooxygenase-2 (COX-2) only',
      'Phospholipase A2',
      '5-lipoxygenase',
      'Thromboxane synthase'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Phospholipase A2 releases arachidonic acid from membrane phospholipids. Blocking PLA2 suppresses BOTH the COX pathway (prostaglandins/thromboxanes) AND the lipoxygenase pathway (leukotrienes).',
    clinicalPearl: 'Steroids block PLA2 (both COX + LOX); NSAIDs block COX only; Zileuton blocks 5-LOX.'
  },

  // =========================================================================
  // PHARMACOLOGY: ANTIMICROBIALS & ANTIMALARIALS (10 Qs)
  // =========================================================================
  {
    id: 'q-abx-01',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-antimicrobials-malaria',
    topicTitle: 'Antimicrobial & Antimalarial Pharmacology: ACTs, Beta-Lactams & Macrolides',
    title: 'Artemisinin Mechanism of Action',
    type: 'mcq',
    question: 'What is the primary molecular mechanism by which artemisinin derivatives (artesunate, artemether) rapidly kill Plasmodium falciparum?',
    options: [
      'Inhibition of dihydrofolate reductase',
      'Cleavage of the endoperoxide bridge by intraerythrocytic heme iron generating cytotoxic free radicals',
      'Blocking mitochondrial cytochrome bc1 electron transport',
      'Inhibition of 70S ribosomal translocation'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Artemisinins possess a unique endoperoxide bridge. Upon cleavage by iron (Fe2+) in parasite-digested heme inside infected RBCs, carbon-centered free radicals form that alkylate vital parasite proteins (like PfATP6), causing rapid clearance of ring forms and severe malaria.',
    clinicalPearl: 'MDCN/WHO First-Line: IV Artesunate for severe malaria; oral ACT (e.g., Artemether-Lumefantrine) for uncomplicated P. falciparum.'
  },
  {
    id: 'q-abx-02',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-antimicrobials-malaria',
    topicTitle: 'Antimicrobial & Antimalarial Pharmacology: ACTs, Beta-Lactams & Macrolides',
    title: 'Vancomycin D-Ala-D-Lac Resistance',
    type: 'mcq',
    question: 'Vancomycin inhibits Gram-positive peptidoglycan synthesis by binding D-Ala-D-Ala. How does VRE (vancomycin-resistant Enterococcus) acquire resistance?',
    options: [
      'Production of plasmid-encoded beta-lactamase',
      'Substitution of the terminal D-Ala with D-Lac (VanA gene), preventing hydrogen bonding',
      'Altered DNA gyrase subunit A',
      'Increased folic acid uptake'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Replacing D-Ala-D-Ala with D-Ala-D-Lac removes a critical hydrogen bond, reducing vancomycin binding affinity 1,000-fold. Treat VRE with linezolid or daptomycin (not for pneumonia!).',
    clinicalPearl: 'Red man syndrome = histamine mast cell degranulation from fast vancomycin infusion (slow infusion + diphenhydramine).'
  },
  {
    id: 'q-abx-03',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-antimicrobials-malaria',
    topicTitle: 'Antimicrobial & Antimalarial Pharmacology: ACTs, Beta-Lactams & Macrolides',
    title: '30S vs 50S Ribosome Inhibitors',
    type: 'mcq',
    question: 'Which pair of antibiotic classes binds EXCLUSIVELY to the bacterial 50S ribosomal subunit?',
    options: [
      'Aminoglycosides and tetracyclines',
      'Macrolides, chloramphenicol, clindamycin, and linezolid',
      'Fluoroquinolones and rifampin',
      'Trimethoprim and sulfonamides'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Classic mnemonic "Buy AT 30, CCEL at 50": Aminoglycosides & Tetracyclines bind 30S; Chloramphenicol, Clindamycin, Erythromycin (Macrolides), Linezolid bind 50S.',
    clinicalPearl: 'Clindamycin covers anaerobes ABOVE the diaphragm (aspiration pneumonia); Metronidazole covers anaerobes BELOW the diaphragm.'
  },
  {
    id: 'q-abx-04',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-antimicrobials-malaria',
    topicTitle: 'Antimicrobial & Antimalarial Pharmacology: ACTs, Beta-Lactams & Macrolides',
    title: 'Isoniazid Peripheral Neuropathy & Hepatitis',
    type: 'clinical_vignette',
    clinicalVignette: 'A 35-year-old man on RIPE anti-tuberculosis therapy in Zaria develops symmetric tingling and burning numbness in both feet after 6 weeks.',
    question: 'Which vitamin supplement prevents this classic side effect of isoniazid (INH)?',
    options: [
      'Thiamine (vitamin B1)',
      'Pyridoxine (vitamin B6)',
      'Cyanocobalamin (vitamin B12)',
      'Ascorbic acid (vitamin C)'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'INH binds and depletes pyridoxine (B6) via urinary excretion, impairing synthesis of myelin and GABA -> peripheral neuropathy and seizures (overdose). Give prophylactic vitamin B6 (25–50 mg/day) especially in HIV, pregnancy, DM, and malnourished patients.',
    clinicalPearl: 'RIPE toxicity: Rifampin (orange fluids, CYP inducer), INH (B6 neuropathy, hepatitis), Pyrazinamide (gout/hyperuricemia), Ethambutol (optic neuritis/red-green).'
  },
  {
    id: 'q-abx-05',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-antimicrobials-malaria',
    topicTitle: 'Antimicrobial & Antimalarial Pharmacology: ACTs, Beta-Lactams & Macrolides',
    title: 'Aminoglycoside Oxygen Requirement',
    type: 'mcq',
    question: 'Why are aminoglycosides (gentamicin, amikacin) completely ineffective against obligate anaerobic bacteria?',
    options: [
      'Anaerobes lack 30S ribosomes',
      'Transport of aminoglycosides into bacteria requires O2-dependent active transport',
      'Anaerobes secrete gentamicin-neutralizing acids',
      'Aminoglycosides are destroyed by nitrogen'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Bacterial uptake of polar polycationic aminoglycosides depends on the oxygen-requiring electron transport gradient. Strict anaerobes lack this gradient and remain intrinsically resistant.',
    clinicalPearl: 'Aminoglycoside toxicities: Nephrotoxicity (ATN), Ototoxicity (vestibular/cochlear), Teratogenicity, Neuromuscular blockade.'
  },
  {
    id: 'q-abx-06',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-antimicrobials-malaria',
    topicTitle: 'Antimicrobial & Antimalarial Pharmacology: ACTs, Beta-Lactams & Macrolides',
    title: 'Ceftriaxone Unique Dual Clearance',
    type: 'mcq',
    question: 'Which 3rd-generation cephalosporin crosses the blood-brain barrier excellently, requires no renal dose adjustment due to biliary excretion, and treats both gonorrhea and meningococcal meningitis?',
    options: [
      'Cefazolin',
      'Ceftriaxone',
      'Ceftazidime',
      'Cephalexin'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Ceftriaxone has strong CNS penetration and predominant biliary excretion (avoid in hyperbilirubinemic neonates and never co-infuse with IV calcium!). Ceftazidime covers Pseudomonas; Ceftaroline (5th gen) covers MRSA.',
    clinicalPearl: 'Avoid ceftriaxone in neonates (kernicterus via albumin bilirubin displacement -> use cefotaxime!).'
  },
  {
    id: 'q-abx-07',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-antimicrobials-malaria',
    topicTitle: 'Antimicrobial & Antimalarial Pharmacology: ACTs, Beta-Lactams & Macrolides',
    title: 'Fluoroquinolone Major Adverse Effects',
    type: 'clinical_vignette',
    clinicalVignette: 'A 68-year-old man on prednisone for COPD exacerbation develops sudden severe pain and inability to plantarflex his ankle 5 days after starting ciprofloxacin for a urinary tract infection.',
    question: 'Which classic toxicity occurred?',
    options: [
      'Achilles tendonitis and tendon rupture',
      'Interstitial nephritis',
      'Disulfiram-like reaction',
      'Gray baby syndrome'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Fluoroquinolones inhibit DNA gyrase/topoisomerase IV and carry a boxed warning for tendinopathy/Achilles tendon rupture (greatly amplified by age >60 and corticosteroids), QT prolongation, aortic dissection risk, and cartilage toxicity in children/pregnancy.',
    clinicalPearl: 'Do not co-administer fluoroquinolones with antacids (Mg2+/Al3+/Ca2+/Fe2+ chelate the drug!).'
  },
  {
    id: 'q-abx-08',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-antimicrobials-malaria',
    topicTitle: 'Antimicrobial & Antimalarial Pharmacology: ACTs, Beta-Lactams & Macrolides',
    title: 'Macrolide QT Prolongation & CYP3A4',
    type: 'mcq',
    question: 'A patient taking warfarin and simvastatin is prescribed erythromycin for atypical pneumonia. Which interaction poses immediate danger?',
    options: [
      'Induction of CYP3A4 causing subtherapeutic warfarin',
      'Strong inhibition of CYP3A4 causing statin rhabdomyolysis, supratherapeutic INR, and QT prolongation',
      'Direct binding of erythromycin to albumin',
      'Hyperkalemic renal failure'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Erythromycin and clarithromycin potently inhibit CYP3A4 (unlike azithromycin, which has minimal CYP interactions!) and prolong the QT interval (risk of torsades de pointes).',
    clinicalPearl: 'Azithromycin is the CYP-safe macrolide (also treats MAC prophylaxis and chlamydia).'
  },
  {
    id: 'q-abx-09',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-antimicrobials-malaria',
    topicTitle: 'Antimicrobial & Antimalarial Pharmacology: ACTs, Beta-Lactams & Macrolides',
    title: 'Primaquine G6PD Crisis Warning',
    type: 'mcq',
    question: 'Before prescribing primaquine for radical cure of P. vivax or P. ovale, which blood test MUST be performed?',
    options: [
      'Serum bilirubin',
      'G6PD enzyme activity assay',
      'D-dimer',
      'HIV viral load'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Primaquine generates oxidative stress inside RBCs. In G6PD-deficient patients (common in West Africa!), depleted NADPH/glutathione cannot neutralize reactive oxygen species, leading to acute intravascular hemolysis with Heinz bodies and bite cells.',
    clinicalPearl: 'Primaquine also contraindicated in pregnancy (fetus cannot be screened for G6PD status!).'
  },
  {
    id: 'q-abx-10',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-antimicrobials-malaria',
    topicTitle: 'Antimicrobial & Antimalarial Pharmacology: ACTs, Beta-Lactams & Macrolides',
    title: 'MRSA Beta-Lactam Resistance Mechanism',
    type: 'mcq',
    question: 'Methicillin-resistant Staphylococcus aureus (MRSA) resists almost all beta-lactams (except ceftaroline) via which mechanism?',
    options: [
      'Secretion of beta-lactamase only',
      'Acquisition of mecA gene encoding altered penicillin-binding protein PBP2a',
      'Efflux pump extrusion of penicillin',
      'Loss of cell wall peptidoglycan entirely'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'MRSA expresses the mecA-encoded PBP2a transpeptidase with drastically lowered affinity for beta-lactams. Therefore, adding clavulanate or tazobactam does NOT restore activity against MRSA.',
    clinicalPearl: 'MRSA = mecA / PBP2a (Vancomycin, Linezolid, Daptomycin, Ceftaroline, TMP-SMX, Doxycycline).'
  },

  // =========================================================================
  // PATHOLOGY: VIRCHOW TRIAD, THROMBOSIS & SHOCK (10 Qs)
  // =========================================================================
  {
    id: 'q-path-t-01',
    subjectId: 'subj-pathology',
    topicId: 'topic-thrombosis-shock',
    topicTitle: 'Hemodynamic Disorders: Virchow Triad, Thromboembolism & Shock States',
    title: 'Virchow Triad Components',
    type: 'mcq',
    question: 'Which three classic factors compose Virchow triad for venous and arterial thrombosis?',
    options: [
      'Hypertension, diabetes, obesity',
      'Endothelial injury, abnormal blood flow (stasis/turbulence), and hypercoagulability',
      'Thrombocytopenia, hemolysis, splenomegaly',
      'Edema, congestion, hemorrhage'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Endothelial injury (atherosclerosis, trauma, vasculitis), stasis/turbulence (AFib, immobilization, varicose veins), and hypercoagulability (Factor V Leiden, malignancy, OCPs, pregnancy, nephrotic syndrome) drive pathologic thrombus formation.',
    clinicalPearl: 'Lines of Zahn (alternating pale platelet/fibrin layers and dark RBC layers) prove a clot formed antemortem!'
  },
  {
    id: 'q-path-t-02',
    subjectId: 'subj-pathology',
    topicId: 'topic-thrombosis-shock',
    topicTitle: 'Hemodynamic Disorders: Virchow Triad, Thromboembolism & Shock States',
    title: 'Factor V Leiden Activated Protein C Resistance',
    type: 'clinical_vignette',
    clinicalVignette: 'A 26-year-old woman develops a massive iliofemoral DVT 3 months after starting combined oral contraceptives. Family history reveals two relatives with recurrent unprovoked DVTs.',
    question: 'What is the most common inherited thrombophilia causing resistance to activated protein C?',
    options: [
      'Antithrombin III deficiency',
      'Factor V Leiden mutation',
      'Protein S deficiency',
      'Von Willebrand disease'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Factor V Leiden (Arg506Gln substitution) prevents activated protein C from cleaving and inactivating Factor Va. Combined with estrogen (which increases hepatic clotting factors), thrombotic risk multiplies sharply.',
    clinicalPearl: 'Protein C deficiency + warfarin without heparin bridge = skin necrosis!'
  },
  {
    id: 'q-path-t-03',
    subjectId: 'subj-pathology',
    topicId: 'topic-thrombosis-shock',
    topicTitle: 'Hemodynamic Disorders: Virchow Triad, Thromboembolism & Shock States',
    title: 'Distributive vs Cardiogenic Shock Hemodynamics',
    type: 'mcq',
    question: 'Early "warm" septic shock is classically distinguished hemodynamically from cardiogenic shock by which profile?',
    options: [
      'Low PCWP, LOW systemic vascular resistance (SVR), and HIGH cardiac output (CO)',
      'High PCWP, high SVR, and low CO',
      'High PCWP, low SVR, and low CO',
      'Low PCWP, high SVR, and low CO'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Cytokine/NO-mediated vasodilation in early septic shock drops SVR drastically -> flushed warm skin, wide pulse pressure, low preload (PCWP), and reflexive hyperdynamic high CO. Cardiogenic shock shows low CO, high PCWP (pulmonary edema), and high compensatory SVR.',
    clinicalPearl: 'Shock SVR table: Distributive (septic/anaphylactic) = ↓ SVR. Hypovolemic, Cardiogenic, Obstructive = ↑ SVR.'
  },
  {
    id: 'q-path-t-04',
    subjectId: 'subj-pathology',
    topicId: 'topic-thrombosis-shock',
    topicTitle: 'Hemodynamic Disorders: Virchow Triad, Thromboembolism & Shock States',
    title: 'Fat Embolism Syndrome Triad',
    type: 'clinical_vignette',
    clinicalVignette: 'Forty-eight hours after sustaining a closed midshaft femur fracture, a 27-year-old motorcyclist becomes acutely hypoxemic, confused/agitated, and develops a petechial rash across his chest, axillae, and conjunctivae.',
    question: 'Which embolic syndrome has occurred?',
    options: [
      'Amniotic fluid embolism',
      'Fat embolism syndrome',
      'Air embolism',
      'Septic pulmonary embolism'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Fat globules released from long-bone marrow (especially femur/pelvis) obstruct microvasculature and release toxic free fatty acids causing endothelial injury. Classic triad 24–72 hr post-fracture: Respiratory distress (hypoxemia), Neurologic confusion, Petechial rash.',
    clinicalPearl: 'Early surgical fixation of long-bone fractures reduces fat embolism risk!'
  },
  {
    id: 'q-path-t-05',
    subjectId: 'subj-pathology',
    topicId: 'topic-thrombosis-shock',
    topicTitle: 'Hemodynamic Disorders: Virchow Triad, Thromboembolism & Shock States',
    title: 'DIC Laboratory Signature',
    type: 'mcq',
    question: 'Which coagulation profile establishes overt disseminated intravascular coagulation (DIC)?',
    options: [
      '↑ Platelets, ↓ PT/aPTT, ↓ D-dimer, ↑ fibrinogen',
      '↓ Platelets, ↑ PT & aPTT, ↑↑ D-dimer, ↓ fibrinogen, schistocytes on blood film',
      'Normal platelets, isolated ↑ aPTT, normal D-dimer',
      'Isolated ↑ bleeding time with normal PT/aPTT'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Widespread microvascular fibrin clotting consumes platelets, fibrinogen, and coagulation factors (↑ PT/aPTT), shears passing RBCs (schistocytes -> MAHA), and triggers brisk fibrinolysis (↑↑ D-dimer).',
    clinicalPearl: 'STOP making new clots — remember classic causes: Sepsis, Trauma, Obstetric (abruption/amniotic fluid), Pancreatitis, Malignancy (APL).'
  },
  {
    id: 'q-path-t-06',
    subjectId: 'subj-pathology',
    topicId: 'topic-thrombosis-shock',
    topicTitle: 'Hemodynamic Disorders: Virchow Triad, Thromboembolism & Shock States',
    title: 'Hemorrhagic (Red) vs Pale (White) Infarct',
    type: 'mcq',
    question: 'Which organs typically undergo RED (hemorrhagic) infarctions rather than pale/white infarctions?',
    options: [
      'Heart, kidney, and spleen',
      'Lungs, liver, and small intestine (dual blood supply or venous occlusion)',
      'Renal cortex only',
      'Left ventricular subendocardium'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Solid organs with end-arterial circulation (heart, kidney, spleen) show pale/white infarcts. Loose tissues with dual blood supply or venous outflow obstruction (lungs, liver, gut, testis/ovary torsion) flood with blood -> red/hemorrhagic infarcts.',
    clinicalPearl: 'Saddle pulmonary embolism causes sudden hemodynamic collapse/PEA; smaller peripheral PE gives wedge-shaped red infarct.'
  },
  {
    id: 'q-path-t-07',
    subjectId: 'subj-pathology',
    topicId: 'topic-thrombosis-shock',
    topicTitle: 'Hemodynamic Disorders: Virchow Triad, Thromboembolism & Shock States',
    title: 'Nutmeg Liver Chronic Passive Congestion',
    type: 'mcq',
    question: 'In chronic right-sided heart failure, gross examination of the liver displays mottled red-brown and yellow tan ("nutmeg liver"). Which hepatic lobular zone undergoes necrosis FIRST?',
    options: [
      'Zone 1 (periportal)',
      'Zone 2 (midzonal)',
      'Zone 3 (centrilobular / pericentral around central vein)',
      'Subcapsular Glisson capsule'
    ],
    correctAnswerIndex: 2,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Zone 3 hepatocytes sit farthest from incoming oxygenated portal triad blood and closest to the central vein, making them most vulnerable to hypoxic/ischemic injury, passive venous congestion, and CYP450 toxins (acetaminophen, CCl4).',
    clinicalPearl: 'Zone 1 = viral hepatitis, yellow phosphorus, highest O2. Zone 3 = ischemia, nutmeg liver, acetaminophen, alcohol.'
  },
  {
    id: 'q-path-t-08',
    subjectId: 'subj-pathology',
    topicId: 'topic-thrombosis-shock',
    topicTitle: 'Hemodynamic Disorders: Virchow Triad, Thromboembolism & Shock States',
    title: 'Transudate vs Exudate (Light Criteria)',
    type: 'mcq',
    question: 'Which pathophysiologic mechanism produces a TRANSUDATIVE pleural effusion (low protein, low LDH, e.g., heart failure or cirrhosis)?',
    options: [
      'Increased hydrostatic pressure or decreased plasma oncotic pressure',
      'Endothelial damage with increased vascular permeability from infection/malignancy',
      'Direct thoracic duct rupture',
      'Autoimmune pleural granulomas'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Starling forces: Transudate = ↑ Pc (HF) or ↓ πc (nephrotic syndrome, cirrhosis) across an intact barrier (fluid/serum protein <0.5, LDH <0.6). Exudate = ↑ Kf/permeability (pneumonia, TB, cancer).',
    clinicalPearl: 'Light criteria for exudate (ANY 1 of 3): pleural/serum protein >0.5, pleural/serum LDH >0.6, or LDH >2/3 ULN.'
  },
  {
    id: 'q-path-t-09',
    subjectId: 'subj-pathology',
    topicId: 'topic-thrombosis-shock',
    topicTitle: 'Hemodynamic Disorders: Virchow Triad, Thromboembolism & Shock States',
    title: 'Caisson Disease (Air/Gas Embolism)',
    type: 'mcq',
    question: 'In deep-sea divers who ascend too rapidly (decompression sickness / "the bends"), bubbles of which gas precipitate inside joints and vessels?',
    options: [
      'Carbon dioxide',
      'Nitrogen',
      'Oxygen',
      'Helium'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'At high underwater pressure, inspired nitrogen dissolves into blood and tissues. Rapid decompression causes dissolved nitrogen to come out of solution as bubbles causing painful joints, CNS ischemia, and chronic avascular necrosis of the femoral head ("caisson disease").',
    clinicalPearl: 'Treat decompression sickness in a hyperbaric recompression chamber.'
  },
  {
    id: 'q-path-t-10',
    subjectId: 'subj-pathology',
    topicId: 'topic-thrombosis-shock',
    topicTitle: 'Hemodynamic Disorders: Virchow Triad, Thromboembolism & Shock States',
    title: 'Beck Triad of Obstructive Shock',
    type: 'clinical_vignette',
    clinicalVignette: 'After blunt chest trauma, a patient becomes hypotensive (BP 76/48) with markedly distended jugular veins and muffled distant heart sounds. Breath sounds are clear bilaterally.',
    question: 'What is the diagnosis and immediate bedside procedure?',
    options: [
      'Tension pneumothorax; needle thoracostomy',
      'Cardiac tamponade; emergency pericardiocentesis',
      'Massive pulmonary embolism; systemic alteplase',
      'Septic shock; broad-spectrum antibiotics'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Beck triad (hypotension, JVD, muffled heart sounds) with equal breath sounds confirms acute cardiac tamponade (obstructive shock from impaired diastolic filling). Treat immediately with pericardiocentesis/pericardial window.',
    clinicalPearl: 'Also look for pulsus paradoxus (>10 mmHg drop in SBP during inspiration) and low-voltage electrical alternans on ECG!'
  },

  // =========================================================================
  // MICROBIOLOGY: MALARIA PARASITOLOGY & HELMINTHS (10 Qs)
  // =========================================================================
  {
    id: 'q-micro-04',
    subjectId: 'subj-microbiology',
    topicId: 'topic-malaria-parasitology',
    topicTitle: 'Medical Parasitology: Plasmodium falciparum, Malaria Life Cycle & Helminths',
    title: 'Infective vs Diagnostic Stage of Malaria',
    type: 'mcq',
    question: 'Which stage of Plasmodium is injected by the female Anopheles mosquito into the human host (infective stage for humans)?',
    options: [
      'Merozoite',
      'Sporozoite',
      'Trophozoite',
      'Gametocyte'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Female Anopheles injects motile sporozoites into human skin/blood, which travel within minutes to hepatocytes (exoerythrocytic schizogony), forming merozoites that invade RBCs. Gametocytes are the stage infective back to the mosquito.',
    clinicalPearl: 'Sporozoite -> Liver -> Merozoite -> RBC (ring -> trophozoite -> schizont -> rupture = fever spike!).'
  },
  {
    id: 'q-micro-05',
    subjectId: 'subj-microbiology',
    topicId: 'topic-malaria-parasitology',
    topicTitle: 'Medical Parasitology: Plasmodium falciparum, Malaria Life Cycle & Helminths',
    title: 'Sickle Cell Trait Malaria Protection',
    type: 'mcq',
    question: 'Why does heterozygosity for hemoglobin S (HbAS, sickle cell trait) confer strong survival protection against severe Plasmodium falciparum malaria in West Africa?',
    options: [
      'HbAS completely prevents mosquito bites',
      'Parasite-infected HbAS RBCs sickle readily under low O2, accelerating splenic clearance and reducing PfEMP-1 cytoadherence',
      'HbAS lacks iron completely',
      'HbAS generates antibodies to sporozoites'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Balanced polymorphism keeps the HbS allele prevalent in malaria-endemic regions. Parasitized HbAS erythrocytes undergo hypoxia-induced sickling, impaired parasite hemoglobin digestion, decreased surface PfEMP-1 adhesion, and rapid splenic macrophage clearance.',
    clinicalPearl: 'Duffy antigen negativity (Fy(a−b−)) protects West African populations against Plasmodium vivax!'
  },
  {
    id: 'q-micro-06',
    subjectId: 'subj-microbiology',
    topicId: 'topic-malaria-parasitology',
    topicTitle: 'Medical Parasitology: Plasmodium falciparum, Malaria Life Cycle & Helminths',
    title: 'P. malariae Quartan Fever & Nephrotic Syndrome',
    type: 'mcq',
    question: 'Which Plasmodium species causes 72-hour ("quartan") fever periodicity and is classically linked with immune-complex membranoproliferative nephrotic syndrome in Nigerian children?',
    options: [
      'Plasmodium falciparum',
      'Plasmodium vivax',
      'Plasmodium malariae',
      'Plasmodium ovale'
    ],
    correctAnswerIndex: 2,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'P. malariae infects older senescent RBCs, replicates every 72 hours (quartan fever), displays band-form trophozoites, and causes chronic immune-complex deposition yielding quartan malarial nephropathy.',
    clinicalPearl: 'Periodicity: P. falciparum = irregular/daily; P. vivax & ovale = 48h (tertian); P. malariae = 72h (quartan).'
  },
  {
    id: 'q-micro-07',
    subjectId: 'subj-microbiology',
    topicId: 'topic-malaria-parasitology',
    topicTitle: 'Medical Parasitology: Plasmodium falciparum, Malaria Life Cycle & Helminths',
    title: 'Blackwater Fever Complication',
    type: 'clinical_vignette',
    clinicalVignette: 'A patient with severe falciparum malaria suddenly passes dark mahogany/cola-colored urine, develops worsening pallor, jaundice, and acute oliguric renal failure. Urinalysis is strongly positive for blood on dipstick, but microscopy shows NO intact RBCs.',
    question: 'What defines this life-threatening syndrome?',
    options: [
      'Massive intravascular hemolysis with hemoglobinuria ("blackwater fever") causing acute tubular necrosis',
      'Acute bacterial cystitis',
      'Schistosoma haematobium bladder ulceration',
      'IgA nephropathy'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Positive dipstick heme with ABSENT microscopic RBCs distinguishes hemoglobinuria (or myoglobinuria) from hematuria. Massive intravascular hemolysis in severe P. falciparum (or quinine/G6PD triggers) blocks renal tubules and triggers ATN.',
    clinicalPearl: 'Always check blood glucose AND urine output in severe malaria (hypoglycemia + AKI are major killers!).'
  },
  {
    id: 'q-micro-08',
    subjectId: 'subj-microbiology',
    topicId: 'topic-malaria-parasitology',
    topicTitle: 'Medical Parasitology: Plasmodium falciparum, Malaria Life Cycle & Helminths',
    title: 'Onchocerca volvulus (River Blindness)',
    type: 'clinical_vignette',
    clinicalVignette: 'A 46-year-old farmer living near fast-flowing rivers in northern Nigeria presents with intensely pruritic depigmented "leopard skin" on his shins, firm subcutaneous nodules over the iliac crest, and progressive visual loss.',
    question: 'Which vector transmits this filarial helminth, and what is the drug of choice?',
    options: [
      'Female Anopheles mosquito; praziquantel',
      'Female blackfly (Simulium); ivermectin',
      'Tsetse fly (Glossina); suramin',
      'Sandfly (Phlebotomus); amphotericin B'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Onchocerca volvulus microfilariae cause river blindness and dermatitis ("hanging groin", "leopard skin"). Transmitted by Simulium blackflies near swift rivers; treated with community-wide ivermectin (kills microfilariae; doxycycline targets Wolbachia endosymbiont).',
    clinicalPearl: 'Blackfly + river + leopard skin + blindness = Onchocerca volvulus -> IVERmectin!'
  },
  {
    id: 'q-micro-09',
    subjectId: 'subj-microbiology',
    topicId: 'topic-malaria-parasitology',
    topicTitle: 'Medical Parasitology: Plasmodium falciparum, Malaria Life Cycle & Helminths',
    title: 'Wuchereria bancrofti Lymphatic Filariasis',
    type: 'mcq',
    question: 'Why should peripheral blood smears for Wuchereria bancrofti microfilariae (elephantiasis) usually be drawn between 10 PM and 2 AM?',
    options: [
      'Adult worms only lay eggs after alcohol ingestion',
      'Microfilariae exhibit nocturnal periodicity matching night-biting mosquito vectors',
      'Staining dye only works in darkness',
      'RBCs lyse spontaneously during daytime'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'In most endemic areas, W. bancrofti microfilariae stay sequestered in pulmonary capillaries by day and emerge into peripheral blood at night when Culex/Anopheles vectors bite. Treat with diethylcarbamazine (DEC) or ivermectin + albendazole.',
    clinicalPearl: 'Nocturnal microfilariae = Wuchereria bancrofti (hydrocele/elephantiasis). Diurnal = Loa loa (eye worm, Calabar swelling).'
  },
  {
    id: 'q-micro-10',
    subjectId: 'subj-microbiology',
    topicId: 'topic-malaria-parasitology',
    topicTitle: 'Medical Parasitology: Plasmodium falciparum, Malaria Life Cycle & Helminths',
    title: 'Hookworm Iron-Deficiency Anemia',
    type: 'clinical_vignette',
    clinicalVignette: 'A 10-year-old boy who walks barefoot on farmland presents with extreme pallor, koilonychia, fatigue, eosinophilia, and microcytic hypochromic anemia (Hb 6.8 g/dL). Stool shows thin-shelled oval eggs.',
    question: 'How does Ancylostoma duodenale / Necator americanus enter the human host?',
    options: [
      'Ingestion of cysts in unboiled water',
      'Direct penetration of filariform larvae through intact skin of the feet',
      'Bite of a tsetse fly',
      'Inhalation of airborne spores'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Soil-transmitted hookworm filariform larvae pierce barefoot skin -> venous blood -> lungs -> coughed & swallowed -> attach to small intestinal mucosa sucking blood (~0.2 mL/worm/day). Treat with albendazole/mebendazole + iron.',
    clinicalPearl: 'Skin-penetrating nematodes ("SANd"): Strongyloides, Ancylostoma, Necator.'
  },
  {
    id: 'q-micro-11',
    subjectId: 'subj-microbiology',
    topicId: 'topic-malaria-parasitology',
    topicTitle: 'Medical Parasitology: Plasmodium falciparum, Malaria Life Cycle & Helminths',
    title: 'Trypanosoma brucei Sleeping Sickness',
    type: 'mcq',
    question: 'African sleeping sickness (Trypanosoma brucei gambiense/rhodesiense) is transmitted by the tsetse fly and evades host immunity through:',
    options: [
      'Intracellular hiding inside hepatocytes',
      'Constant antigenic variation of its surface variant surface glycoprotein (VSG) coat',
      'Secretion of beta-lactamase',
      'Formation of brain calcified cysts'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Trypanosoma brucei expresses >1,000 genes for variant surface glycoprotein (VSG), periodically switching coats to evade host antibodies -> undulating fevers, Winterbottom sign (posterior cervical lymphadenopathy), and daytime somnolence/night insomnia.',
    clinicalPearl: 'Early blood stage = suramin (rhodesiense) / pentamidine (gambiense). CNS stage = melarsoprol / eflornithine or fexinidazole.'
  },
  {
    id: 'q-micro-12',
    subjectId: 'subj-microbiology',
    topicId: 'topic-malaria-parasitology',
    topicTitle: 'Medical Parasitology: Plasmodium falciparum, Malaria Life Cycle & Helminths',
    title: 'Entamoeba histolytica Flask-Shaped Ulcers',
    type: 'clinical_vignette',
    clinicalVignette: 'A 38-year-old man presents with right upper quadrant pain, spiking fever, and tender hepatomegaly 4 weeks after recovering from bloody mucoid diarrhea. Ultrasound finds a solitary right-lobe hepatic abscess containing reddish-brown "anchovy-paste" fluid.',
    question: 'Which diagnostic finding on stool microscopy confirms the causative organism?',
    options: [
      'Trophozoites containing ingested red blood cells (erythrophagocytosis)',
      'Eggs with a terminal spine',
      'Acid-fast oocysts',
      'Flagellated pear-shaped trophozoites with two nuclei'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Entamoeba histolytica causes flask-shaped colonic ulcers and solitary right-lobe liver abscesses with anchovy-paste necrotic debris. Seeing trophozoites with phagocytosed RBCs is pathognomonic. Treat with metronidazole followed by luminal agent (iodoquinol/paromomycin).',
    clinicalPearl: 'Entamoeba = ingested RBCs, flask ulcers, anchovy-paste abscess. Giardia = greasy foul stools, owl-eye pear trophozoite.'
  },
  {
    id: 'q-micro-13',
    subjectId: 'subj-microbiology',
    topicId: 'topic-malaria-parasitology',
    topicTitle: 'Medical Parasitology: Plasmodium falciparum, Malaria Life Cycle & Helminths',
    title: 'Diphyllobothrium latum B12 Deficiency',
    type: 'mcq',
    question: 'Ingestion of raw freshwater fish transmits which giant tapeworm that uniquely competes with the host for vitamin B12, causing megaloblastic anemia?',
    options: [
      'Taenia solium',
      'Diphyllobothrium latum',
      'Echinococcus granulosus',
      'Ascaris lumbricoides'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Diphyllobothrium latum (fish tapeworm) absorbs vitamin B12 across its proglottids in the small intestine, depleting host B12 stores and producing megaloblastic anemia and subacute combined degeneration.',
    clinicalPearl: 'Raw pork = Taenia solium (neurocysticercosis). Raw freshwater fish = Diphyllobothrium latum (B12 deficiency).'
  }
];
