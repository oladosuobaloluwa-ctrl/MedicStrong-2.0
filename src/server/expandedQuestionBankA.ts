import type { Question } from '../types/index.ts';

export const EXPANDED_QUESTIONS_A: Question[] = [
  // =========================================================================
  // EMBRYOLOGY: GASTRULATION, TRILAMINAR DISC & NEURULATION (12 Qs)
  // =========================================================================
  {
    id: 'q-emb-01',
    subjectId: 'subj-embryology',
    topicId: 'topic-embryo-gastrulation',
    topicTitle: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
    title: 'Primitive Streak Origin & Germ Layers',
    type: 'mcq',
    question: 'During week 3 of embryonic development, gastrulation converts the bilaminar embryonic disc into a trilaminar disc. From which layer do ALL three definitive germ layers (ectoderm, mesoderm, and endoderm) originate?',
    options: [
      'Hypoblast',
      'Epiblast via migration through the primitive streak',
      'Cytotrophoblast',
      'Extraembryonic splanchnic mesoderm'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'During gastrulation, epiblast cells migrate medially toward the primitive streak, invaginate through the primitive groove, displace the hypoblast to form definitive endoderm, populate the middle space to form intraembryonic mesoderm, and remaining epiblast cells become definitive ectoderm.',
    clinicalPearl: 'Rule of 3s in Week 3: Gastrulation forms 3 germ layers, all derived from the epiblast via the primitive streak.'
  },
  {
    id: 'q-emb-02',
    subjectId: 'subj-embryology',
    topicId: 'topic-embryo-gastrulation',
    topicTitle: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
    title: 'Sacrococcygeal Teratoma Embryology',
    type: 'clinical_vignette',
    clinicalVignette: 'A newborn girl is delivered by cesarean section after prenatal ultrasound identified a large, lobulated, partly cystic mass protruding from the sacral region. Serum AFP is elevated. Histopathology shows mature elements of skin, cartilage, intestinal epithelium, and neural tissue.',
    question: 'Failure of normal regression of which embryonic structure accounts for this tumor?',
    options: [
      'Allantois',
      'Primitive streak',
      'Vitelline (omphalomesenteric) duct',
      'Rathke pouch'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Sacrococcygeal teratoma is the most common germ cell tumor in newborns (female-to-male 3:1). It arises from pluripotent remnants of the primitive streak that fail to degenerate by week 4, explaining why the tumor contains tissues from all three germ layers.',
    clinicalPearl: 'Persistent primitive streak = sacrococcygeal teratoma. Persistent notochord = chordoma (usually skull base or sacrococcygeal).'
  },
  {
    id: 'q-emb-03',
    subjectId: 'subj-embryology',
    topicId: 'topic-embryo-gastrulation',
    topicTitle: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
    title: 'Notochord Signaling in Neurulation',
    type: 'mcq',
    question: 'Which morphogen secreted by the notochord and floor plate induces ventral neural tube differentiation (motor neurons)?',
    options: [
      'Bone Morphogenetic Protein 4 (BMP-4)',
      'Sonic Hedgehog (SHH)',
      'Wnt-7A',
      'Retinoic acid from the placenta'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The notochord induces the overlying ectoderm to thicken into the neural plate. It secretes Sonic Hedgehog (SHH) to pattern the ventral basal plate (motor neurons), while the roof plate secretes BMP-4 and Wnt proteins to pattern the dorsal alar plate (sensory neurons).',
    clinicalPearl: 'SHH = ventral basal plate = motor; BMP/Wnt = dorsal alar plate = sensory. Loss of SHH causes holoprosencephaly and cyclopia.'
  },
  {
    id: 'q-emb-04',
    subjectId: 'subj-embryology',
    topicId: 'topic-embryo-gastrulation',
    topicTitle: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
    title: 'Adult Remnant of the Notochord',
    type: 'mcq',
    question: 'In a healthy adult vertebral column, the notochord persists solely as which anatomical structure?',
    options: [
      'Annulus fibrosus',
      'Nucleus pulposus',
      'Ligamentum flavum',
      'Posterior longitudinal ligament'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'While sclerotome cells derived from paraxial mesoderm surround the notochord to form vertebral bodies and the annulus fibrosus, the notochord itself degenerates between vertebrae and persists solely as the gelatinous nucleus pulposus of the intervertebral discs.',
    clinicalPearl: 'Annulus fibrosus = sclerotome (mesoderm); Nucleus pulposus = notochord remnant.'
  },
  {
    id: 'q-emb-05',
    subjectId: 'subj-embryology',
    topicId: 'topic-embryo-gastrulation',
    topicTitle: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
    title: 'Cranial Neuropore Closure Defect',
    type: 'clinical_vignette',
    clinicalVignette: 'A 22-year-old primigravida in Enugu with no preconception folic acid supplementation presents for an anomaly scan at 18 weeks. Ultrasound shows absent calvarium above the orbits, frog-like eyes, and polyhydramnios. Maternal serum AFP and acetylcholinesterase are markedly elevated.',
    question: 'Which embryologic event failed around embryonic day 25?',
    options: [
      'Closure of the caudal (posterior) neuropore',
      'Closure of the cranial (anterior) neuropore',
      'Migration of cardiac neural crest cells',
      'Rotation of the midgut loop'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The cranial (anterior) neuropore closes around day 25; failure results in anencephaly, characterized by absent cranial vault and forebrain degeneration, leading to impaired fetal swallowing and polyhydramnios. The caudal neuropore closes around day 27–28; failure causes spina bifida.',
    clinicalPearl: 'Anterior neuropore closes Day 25 (anencephaly); Posterior neuropore closes Day 28 (spina bifida).'
  },
  {
    id: 'q-emb-06',
    subjectId: 'subj-embryology',
    topicId: 'topic-embryo-gastrulation',
    topicTitle: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
    title: 'Neural Crest Cell Derivatives',
    type: 'mcq',
    question: 'Which set of structures consists EXCLUSIVELY of neural crest cell derivatives?',
    options: [
      'Adrenal medulla, melanocytes, dorsal root ganglia, aorticopulmonary septum',
      'Adrenal cortex, oligodendrocytes, anterior horn motor neurons, spleen',
      'Kidney nephrons, heart myocardium, liver hepatocytes, alveolar type I cells',
      'Cerebral cortex neurons, pineal gland, posterior pituitary, skeletal muscle'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Neural crest cells ("the fourth germ layer") form the PNS (DRG, autonomic ganglia, Schwann cells), adrenal medulla (chromaffin cells), melanocytes, craniofacial cartilage/bones, odontoblasts, parafollicular C cells, enteric ganglia, and the aorticopulmonary septum of the heart.',
    clinicalPearl: 'Adrenal cortex = mesoderm; Adrenal medulla = neural crest. Oligodendrocytes = neural tube; Schwann cells = neural crest.'
  },
  {
    id: 'q-emb-07',
    subjectId: 'subj-embryology',
    topicId: 'topic-embryo-gastrulation',
    topicTitle: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
    title: 'Somite Subdivisions & Axial Development',
    type: 'mcq',
    question: 'Paraxial mesoderm segments into paired somites that differentiate into three regions. Which region gives rise to the dermis of the back?',
    options: [
      'Sclerotome',
      'Myotome',
      'Dermatome',
      'Intermediate mesoderm'
    ],
    correctAnswerIndex: 2,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Each somite differentiates into: sclerotome (vertebrae and ribs), myotome (skeletal muscle of trunk and limbs), and dermatome (dermis of the dorsal body wall). Intermediate mesoderm forms the urogenital system.',
    clinicalPearl: 'Remember SMD: Sclerotome (skeleton), Myotome (muscle), Dermatome (dermis).'
  },
  {
    id: 'q-emb-08',
    subjectId: 'subj-embryology',
    topicId: 'topic-embryo-gastrulation',
    topicTitle: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
    title: 'Spina Bifida Occulta vs Cystica',
    type: 'clinical_vignette',
    clinicalVignette: 'A healthy 8-year-old boy has a routine lumbar spine radiograph after minor sports trauma. The film incidentally reveals failure of fusion of the vertebral arch at L5. Physical exam shows a small tuft of coarse hair over the sacrum, normal lower limb power, and intact bladder control.',
    question: 'Which laboratory profile would have been expected in his mother’s serum during mid-trimester screening?',
    options: [
      'Markedly elevated AFP and elevated amniotic fluid acetylcholinesterase',
      'Normal maternal serum AFP',
      'Markedly decreased AFP with high hCG',
      'Absent maternal AFP with elevated estriol'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'In spina bifida occulta, intact skin covers the bony vertebral defect (tuft of hair or dimple is a classic clue). Because neural tissue and meninges are not exposed to amniotic fluid, AFP and acetylcholinesterase levels remain normal, unlike meningocele or myelomeningocele.',
    clinicalPearl: 'AFP is elevated in open neural tube defects (myelomeningocele, anencephaly), NOT in spina bifida occulta.'
  },
  {
    id: 'q-emb-09',
    subjectId: 'subj-embryology',
    topicId: 'topic-embryo-gastrulation',
    topicTitle: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
    title: 'Kartagener Syndrome & Left-Right Asymmetry',
    type: 'clinical_vignette',
    clinicalVignette: 'A 19-year-old man presents with chronic productive cough, recurrent sinusitis, bronchiectasis, and male infertility. Chest X-ray shows the cardiac apex pointing toward the right hemithorax (dextrocardia).',
    question: 'Disruption of which gastrulation process during week 3 caused his situs inversus?',
    options: [
      'Immotile nodal cilia failing to establish leftward Nodal/Lefty-2 flow',
      'Defective closure of the primitive pit causing persistent neurenteric canal',
      'Failure of lateral plate mesoderm splitting',
      'Absence of FGF-8 inhibition by retinoic acid'
    ],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'At the primitive node, motile cilia sweep extracellular fluid leftward, triggering asymmetric expression of Nodal and Lefty-2 on the left side to guide cardiac looping and visceral positioning. Dynein arm defects (Kartagener syndrome) immobilize nodal cilia, resulting in randomized laterality (50% situs inversus).',
    clinicalPearl: 'Dynein defect = immotile cilia = Kartagener triad (situs inversus, chronic sinusitis/bronchiectasis, infertility).'
  },
  {
    id: 'q-emb-10',
    subjectId: 'subj-embryology',
    topicId: 'topic-embryo-gastrulation',
    topicTitle: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
    title: 'Prechordal Region & Absence of Mesoderm',
    type: 'mcq',
    question: 'At which TWO midline regions of the trilaminar embryonic disc do ectoderm and endoderm fuse directly with NO intervening mesoderm?',
    options: [
      'Neural groove and primitive node',
      'Buccopharyngeal (oropharyngeal) membrane and cloacal membrane',
      'Septum transversum and cardiogenic plate',
      'Anterior and posterior neuropores'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The oropharyngeal (buccopharyngeal) membrane cranially and the cloacal membrane caudally consist solely of tightly apposed ectoderm and endoderm without mesoderm. They later rupture to form the openings of the oral cavity and urogenital/anal canals.',
    clinicalPearl: 'No mesoderm at the two ends of the gut tube: oropharyngeal membrane (week 4 rupture) & cloacal membrane (week 7 rupture).'
  },
  {
    id: 'q-emb-11',
    subjectId: 'subj-embryology',
    topicId: 'topic-embryo-gastrulation',
    topicTitle: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
    title: 'Valproate Teratogenicity & Folate Protection',
    type: 'clinical_vignette',
    clinicalVignette: 'A woman with epilepsy maintained on sodium valproate wishes to conceive. Her obstetrician advises high-dose preconception folic acid supplementation (4 mg daily) and switching to a safer antiepileptic if feasible.',
    question: 'Sodium valproate carries the highest risk of which major developmental anomaly during weeks 3–4 of gestation?',
    options: [
      'Neural tube defects (spina bifida/myelomeningocele)',
      'Ebstein anomaly of the tricuspid valve',
      'Phocomelia of upper limbs',
      'Clear cell adenocarcinoma of vagina'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Valproic acid inhibits histone deacetylase and interferes with folate metabolism, markedly increasing the risk of open neural tube defects (1–2% risk). High-risk mothers require 4 mg/day folic acid starting at least 1 month before conception through the first trimester.',
    clinicalPearl: 'Valproate = NTDs (4 mg folate). Lithium = Ebstein anomaly. Thalidomide = phocomelia. DES = vaginal clear cell carcinoma.'
  },
  {
    id: 'q-emb-12',
    subjectId: 'subj-embryology',
    topicId: 'topic-embryo-gastrulation',
    topicTitle: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
    title: 'Lateral Plate Mesoderm Splitting',
    type: 'mcq',
    question: 'When the lateral plate mesoderm splits around the intraembryonic coelom, which structures arise from the splanchnic (visceral) layer?',
    options: [
      'Parietal pleura and dermis of the ventral abdominal wall',
      'Smooth muscle and connective tissue of the gut wall and heart myocardium',
      'Axial skeleton and paraspinal musculature',
      'Renal collecting ducts and ureters'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The somatic (parietal) lateral plate mesoderm joins ectoderm to form the body wall, limbs, and serous parietal linings. The splanchnic (visceral) lateral plate mesoderm joins endoderm to form visceral smooth muscle, gut connective tissue, visceral pleura/pericardium, and heart myocardium.',
    clinicalPearl: 'Somatic = body wall & parietal membranes. Splanchnic = gut tube, smooth muscle, visceral membranes & heart.'
  },

  // =========================================================================
  // ANATOMY: THORACIC WALL, LUNGS, PLEURA & TRACHEOBRONCHIAL TREE (10 Qs)
  // =========================================================================
  {
    id: 'q-thor-01',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Intercostal Neurovascular Bundle Order',
    type: 'mcq',
    question: 'When performing a diagnostic thoracentesis or inserting a chest tube, why must the needle be advanced immediately SUPERIOR to the upper border of the lower rib?',
    options: [
      'To avoid the intercostal vein, artery, and nerve traveling in the costal groove along the inferior border',
      'To penetrate the parietal pleura closer to the mediastinum',
      'To avoid injuring the internal thoracic artery posteriorly',
      'To stay clear of the sympathetic chain in the anterior intercostal space'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The intercostal neurovascular bundle runs in the costal groove along the inferior margin of each rib between the internal and innermost intercostal muscles. From superior to inferior, the order is Vein, Artery, Nerve (VAN). Entering above the superior border of a rib avoids injuring these vessels and nerve.',
    clinicalPearl: 'Needle goes OVER the rib (superior border) to dodge the costal groove VAN bundle.'
  },
  {
    id: 'q-thor-02',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Surface Landmark of Pleura vs Lung',
    type: 'mcq',
    question: 'In the midaxillary line, what are the inferior borders of the lung and the parietal pleura during quiet respiration?',
    options: [
      'Lung at rib 6; pleura at rib 8',
      'Lung at rib 8; pleura at rib 10',
      'Lung at rib 10; pleura at rib 12',
      'Lung at rib 4; pleura at rib 6'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Follow the "Rule of Even Numbers" (6-8-10 for lung, 8-10-12 for pleura): midclavicular line = lung rib 6 / pleura rib 8; midaxillary line = lung rib 8 / pleura rib 10; scapular/paravertebral line = lung rib 10 / pleura rib 12.',
    clinicalPearl: 'Safe thoracentesis sits between the lung and pleura borders (costodiaphragmatic recess): ~7th–9th ICS midaxillary/posteriorly.'
  },
  {
    id: 'q-thor-03',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Aspiration Pneumonia Segment Localization',
    type: 'clinical_vignette',
    clinicalVignette: 'A 4-year-old boy aspirates a small groundnut while playing. Chest X-ray demonstrates hyperinflation of one lung and mild mediastinal shift. Bronchoscopy is prepared to retrieve the foreign body.',
    question: 'Which main bronchus is most likely to contain the aspirated groundnut, and why?',
    options: [
      'Left main bronchus because it is longer and more horizontal',
      'Right main bronchus because it is wider, shorter, and more vertical',
      'Left superior lobar bronchus because of the cardiac notch',
      'Right middle lobar bronchus because it branches anteriorly'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The right main bronchus is wider, shorter (~2.5 cm), and descends more vertically in direct continuity with the trachea, so aspirated foreign bodies enter it far more often than the longer, narrower, more horizontal left main bronchus.',
    clinicalPearl: 'Aspirated object: upright = right inferior lobe (posterior basal segment); supine = superior segment of right lower lobe or posterior segment of right upper lobe.'
  },
  {
    id: 'q-thor-04',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Hilum of Right vs Left Lung Arrangement',
    type: 'mcq',
    question: 'At the hilum of the RIGHT lung, which structure lies most SUPERIOR?',
    options: [
      'Right pulmonary artery',
      'Right superior pulmonary vein',
      'Eparterial (right superior lobar) bronchus',
      'Inferior pulmonary vein'
    ],
    correctAnswerIndex: 2,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'On the RIGHT lung root, the superior lobar bronchus passes superior to the pulmonary artery (termed the eparterial bronchus). On the LEFT lung root, the pulmonary artery is the most superior structure, arcing above the left main bronchus (hyparterial).',
    clinicalPearl: 'RALS mnemonic: Right Anterior/Above = bronchus? No — Pulmonary Artery is Anterior on Right, Superior on Left! So Right superior = Eparterial Bronchus.'
  },
  {
    id: 'q-thor-05',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Sternal Angle (Angle of Louis) Landmarks',
    type: 'mcq',
    question: 'The sternal angle (manubriosternal joint) corresponds to the T4–T5 intervertebral disc plane and marks ALL of the following EXCEPT:',
    options: [
      'Articulation of the 2nd costal cartilage',
      'Bifurcation of the trachea (carina)',
      'Beginning and end of the aortic arch',
      'Hiatus of the inferior vena cava through the diaphragm'
    ],
    correctAnswerIndex: 3,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'At the T4/T5 plane (Angle of Louis): 2nd rib articulates, trachea bifurcates, aortic arch starts and ends, azygos vein enters SVC, and thoracic duct crosses to the left. The IVC pierces the diaphragm much lower at T8.',
    clinicalPearl: 'Diaphragm levels ("I Ate 10 Eggs At 12"): IVC = T8, Esophagus/Vagus = T10, Aorta/Azygos/Thoracic duct = T12.'
  },
  {
    id: 'q-thor-06',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Pleural Pain Innervation',
    type: 'clinical_vignette',
    clinicalVignette: 'A 32-year-old woman with tuberculous pleurisy experiences sharp, knife-like right chest pain exacerbated by deep inspiration and coughing, with referred pain to the tip of her right shoulder.',
    question: 'Irritation of which pleural layer causes sharp localized chest pain and shoulder-tip referral?',
    options: [
      'Visceral pleura via pulmonary vagal afferents',
      'Mediastinal and central diaphragmatic parietal pleura via the phrenic nerve (C3–C5)',
      'Costal visceral pleura via cardiac plexus',
      'Endothoracic fascia via sympathetic trunk'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Visceral pleura has only autonomic innervation and is insensitive to sharp pain. Parietal pleura is richly innervated by somatic afferents: costal and peripheral diaphragmatic pleura via intercostal nerves, and mediastinal and central diaphragmatic pleura via the phrenic nerve (C3–C5), causing referred pain to the C3–C5 shoulder tip dermatome.',
    clinicalPearl: 'C3, 4, 5 keeps the diaphragm alive — and refers diaphragmatic irritation pain to the shoulder tip.'
  },
  {
    id: 'q-thor-07',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Bronchial Artery Supply',
    type: 'mcq',
    question: 'Which vessels supply oxygenated systemic blood to the conducting airways and structural parenchyma of the lungs?',
    options: [
      'Pulmonary arteries',
      'Bronchial arteries (typically two left, one right)',
      'Internal thoracic arteries',
      'Pericardiophrenic arteries'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Bronchial arteries supply nutritive oxygenated blood to the bronchial tree down to the terminal bronchioles and visceral pleura. Usually, two left bronchial arteries branch directly from the thoracic aorta, while one right bronchial artery arises from the 3rd posterior intercostal artery or upper left bronchial artery.',
    clinicalPearl: 'Massive hemoptysis in pulmonary TB or bronchiectasis typically bleeds from high-pressure bronchial arteries, not low-pressure pulmonary arteries.'
  },
  {
    id: 'q-thor-08',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Thoracic Duct Course & Injury',
    type: 'clinical_vignette',
    clinicalVignette: 'Two days after esophageal resection for squamous cell carcinoma, a patient develops milky, triglyceride-rich fluid draining from the left chest tube (chylothorax).',
    question: 'Where does the thoracic duct typically drain into the venous system?',
    options: [
      'Right subclavian vein',
      'Junction of the left internal jugular and left subclavian veins',
      'Superior vena cava at T4',
      'Azygos vein at T5'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The thoracic duct begins at the cisterna chyli (L1–L2), enters the thorax through the aortic hiatus (T12), ascends between the azygos vein and descending aorta, crosses to the left at T5, and empties into the left venous angle (junction of left internal jugular and left subclavian veins).',
    clinicalPearl: 'Thoracic duct injury below T5 = RIGHT chylothorax; above T5 = LEFT chylothorax.'
  },
  {
    id: 'q-thor-09',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Aortic Coarctation & Rib Notching',
    type: 'clinical_vignette',
    clinicalVignette: 'A 16-year-old adolescent evaluated for hypertension has strong radial pulses, weak delayed femoral pulses, and a systolic murmur heard over the back. Chest radiograph reveals bilateral inferior rib notching involving ribs 3 through 8.',
    question: 'Dilated collateral flow through which vessels directly erodes the inferior costal grooves?',
    options: [
      'Posterior intercostal arteries fed via internal thoracic and anterior intercostal collaterals',
      'Phrenic arteries anastomosing with iliac vessels',
      'Bronchial arteries connecting to pulmonary veins',
      'Superior epigastric veins draining into the SVC'
    ],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'In postductal coarctation distal to the left subclavian artery, blood reaches the lower body via internal thoracic -> anterior intercostal -> retrograde flow through posterior intercostal arteries (3–11) into the descending aorta. The dilated, high-pressure posterior intercostal arteries notch the inferior borders of ribs 3–8 (ribs 1–2 come from the costocervical trunk and are spared).',
    clinicalPearl: 'Ribs 1 and 2 do NOT notch in coarctation because their posterior intercostals originate from the costocervical trunk above the coarctation.'
  },
  {
    id: 'q-thor-10',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Tension Pneumothorax Needle Decompression',
    type: 'clinical_vignette',
    clinicalVignette: 'A young man stabbed in the right lateral chest develops acute severe dyspnea, hypotension, distended neck veins, absent right breath sounds, hyperresonance to percussion, and leftward tracheal deviation.',
    question: 'What is the immediate life-saving anatomical site for emergency needle decompression (or chest tube placement)?',
    options: [
      '2nd intercostal space midclavicular line (or 4th–5th ICS anterior/midaxillary line)',
      '8th intercostal space paravertebral line',
      '1st intercostal space sternal border',
      'Subxiphoid midline aimed toward left shoulder'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Tension pneumothorax causes a one-way valve collapse of the lung and mediastinal shift compressing the IVC/SVC (obstructive shock). Emergency decompression is performed immediately at the 2nd ICS midclavicular line or 4th–5th ICS anterior/midaxillary line (preferred by ATLS 10th ed. in adults) above the superior border of the rib.',
    clinicalPearl: 'Never delay tension pneumothorax decompression to obtain a chest X-ray — it is a clinical diagnosis!'
  },

  // =========================================================================
  // ANATOMY: ANTERIOR ABDOMINAL WALL, INGUINAL CANAL & PERITONEUM (10 Qs)
  // =========================================================================
  {
    id: 'q-abd-01',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Direct vs Indirect Inguinal Hernia Landmark',
    type: 'mcq',
    question: 'Which vessel serves as the definitive surgical landmark distinguishing a direct from an indirect inguinal hernia?',
    options: [
      'Femoral artery',
      'Inferior epigastric artery',
      'Superficial circumflex iliac artery',
      'Obliterated umbilical artery'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'An INDIRECT inguinal hernia enters the deep inguinal ring LATERAL to the inferior epigastric vessels and traverses the entire inguinal canal (often into the scrotum). A DIRECT inguinal hernia protrudes through Hesselbach triangle MEDIAL to the inferior epigastric vessels.',
    clinicalPearl: 'MD (Medial = Direct) and LI (Lateral = Indirect) relative to the Inferior Epigastric Vessels.'
  },
  {
    id: 'q-abd-02',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Boundaries of Hesselbach Triangle',
    type: 'mcq',
    question: 'All THREE boundaries of Hesselbach (inguinal) triangle are:',
    options: [
      'Inguinal ligament, pectineal ligament, femoral vein',
      'Inferior epigastric vessels, lateral border of rectus abdominis, inguinal ligament',
      'Internal oblique, external oblique aponeurosis, transversalis fascia',
      'Sartorius, adductor longus, inguinal ligament'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Hesselbach triangle is bounded laterally by the inferior epigastric vessels, medially by the lateral border of the rectus abdominis muscle, and inferiorly by the inguinal ligament. Direct inguinal hernias push directly through its weak floor (transversalis fascia).',
    clinicalPearl: 'Do not confuse Hesselbach triangle (direct hernia) with the Femoral Triangle (sartorius, adductor longus, inguinal ligament).'
  },
  {
    id: 'q-abd-03',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Rectus Sheath Below the Arcuate Line',
    type: 'mcq',
    question: 'Inferior to the arcuate line (semicircular line of Douglas), what lies immediately POSTERIOR to the rectus abdominis muscle?',
    options: [
      'Posterior layer of internal oblique and transversus abdominis aponeuroses',
      'Transversalis fascia, extraperitoneal fat, and parietal peritoneum only',
      'External oblique aponeurosis alone',
      'Lacunar ligament'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Below the arcuate line (about halfway between umbilicus and pubic symphysis), ALL three flat abdominal muscle aponeuroses pass ANTERIOR to the rectus abdominis. Therefore, posteriorly only transversalis fascia, extraperitoneal tissue, and parietal peritoneum separate the muscle from the abdominal cavity.',
    clinicalPearl: 'The inferior epigastric vessels enter the rectus sheath at the arcuate line, making this a common site for rectus sheath hematoma.'
  },
  {
    id: 'q-abd-04',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Layers of Spermatic Cord Origin',
    type: 'mcq',
    question: 'Which layer of the anterior abdominal wall gives rise to the cremaster muscle and fascia of the spermatic cord?',
    options: [
      'External oblique aponeurosis',
      'Internal oblique muscle and fascia',
      'Transversalis fascia',
      'Scarpa fascia'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'External oblique -> external spermatic fascia; Internal oblique -> cremasteric muscle & fascia (innervated by genital branch of genitofemoral nerve); Transversalis fascia -> internal spermatic fascia.',
    clinicalPearl: 'Cremasteric reflex: afferent = femoral branch of genitofemoral (L1); efferent = genital branch of genitofemoral (L1–L2).'
  },
  {
    id: 'q-abd-05',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Epiploic Foramen of Winslow & Pringle Maneuver',
    type: 'clinical_vignette',
    clinicalVignette: 'During emergency laparotomy for severe hepatic trauma with brisk hemorrhage, the surgeon inserts a finger into the epiploic foramen (of Winslow) and compresses the anterior border to temporarily arrest bleeding.',
    question: 'Which THREE structures are compressed inside the hepatoduodenal ligament during the Pringle maneuver?',
    options: [
      'Inferior vena cava, right kidney, duodenum',
      'Portal vein, hepatic artery proper, common bile duct',
      'Splenic vein, splenic artery, pancreatic duct',
      'Hepatic veins, celiac trunk, thoracic duct'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The anterior border of the epiploic foramen of Winslow is the free edge of the lesser omentum (hepatoduodenal ligament), containing the portal triad: portal vein (posterior), common bile duct (anterior right), and hepatic artery proper (anterior left). If bleeding continues during Pringle maneuver, suspect IVC or hepatic vein injury.',
    clinicalPearl: 'Persistent bright/dark bleeding AFTER Pringle maneuver = hepatic veins or retrohepatic IVC injury!'
  },
  {
    id: 'q-abd-06',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Retroperitoneal Organs (SAD PUCKER)',
    type: 'mcq',
    question: 'Which of the following organs is predominantly INTRAPERITONEAL rather than retroperitoneal?',
    options: [
      'Descending colon',
      'Head and body of pancreas',
      'Transverse colon',
      'Suprarenal (adrenal) glands'
    ],
    correctAnswerIndex: 2,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'SAD PUCKER lists retroperitoneal organs: Suprarenal glands, Aorta/IVC, Duodenum (2nd–4th parts), Pancreas (except tail), Ureters, Colon (ascending & descending), Kidneys, Esophagus, Rectum (distal). The transverse colon, sigmoid colon, and tail of pancreas are intraperitoneal.',
    clinicalPearl: 'Secondarily retroperitoneal structures (ascending/descending colon, pancreas head/body, duodenum 2–4) lack a complete mesentery.'
  },
  {
    id: 'q-abd-07',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Femoral Hernia Anatomical Course',
    type: 'clinical_vignette',
    clinicalVignette: 'A 58-year-old multiparous woman presents with a painful, irreducible, tender swelling located inferior and lateral to the pubic tubercle, accompanied by bilious vomiting.',
    question: 'Through which anatomical ring did this hernia protrude, and why is strangulation risk so high?',
    options: [
      'Deep inguinal ring; compressed by internal oblique',
      'Femoral ring; rigidly bordered by the lacunar ligament medially and inguinal ligament anteriorly',
      'Superficial inguinal ring; twisted by the cremaster muscle',
      'Obturator canal; narrowed by the pectineus muscle'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'A femoral hernia exits BELOW the inguinal ligament and LATERAL/INFERIOR to the pubic tubercle via the femoral ring (medial compartment of the femoral sheath). Because the ring is rigid (inguinal ligament anteriorly, lacunar ligament medially, pectineal ligament posteriorly), femoral hernias have the highest risk of incarceration and strangulation.',
    clinicalPearl: 'Inguinal hernia = above & medial to pubic tubercle. Femoral hernia = below & lateral to pubic tubercle (more common in women).'
  },
  {
    id: 'q-abd-08',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Posterior Perforated Peptic Ulcer Space',
    type: 'clinical_vignette',
    clinicalVignette: 'A 46-year-old man with chronic NSAID use presents with severe epigastric pain radiating straight through to his back. CT shows air and gastric fluid trapped immediately posterior to the stomach and anterior to the pancreas.',
    question: 'Which peritoneal compartment contains this leaked fluid?',
    options: [
      'Hepatorenal pouch (Morison pouch)',
      'Lesser sac (omental bursa)',
      'Rectovesical pouch',
      'Right paracolic gutter'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Perforation of the posterior gastric wall spills gastric contents directly into the lesser sac (omental bursa), located behind the stomach and lesser omentum and in front of the pancreas and left kidney.',
    clinicalPearl: 'Morison pouch (hepatorenal recess) is the most dependent intraperitoneal recess in a SUPINE patient; Pouch of Douglas (rectouterine) is lowest when UPRIGHT.'
  },
  {
    id: 'q-abd-09',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Scarpa Fascia Continuity & Urine Extravasation',
    type: 'clinical_vignette',
    clinicalVignette: 'A construction worker suffers a straddle injury tearing the bulbar (spongy) urethra. Urine extravasates into the scrotum, shaft of penis, and anterior abdominal wall, but does NOT track down the medial thighs.',
    question: 'Which fascial attachment prevents urine from entering the thighs?',
    options: [
      'Colles fascia fuses with the fascia lata just below the inguinal ligament',
      'Camper fascia stops abruptly at the pubic symphysis',
      'Buck fascia attaches directly to the iliac crest',
      'Transversalis fascia closes the femoral canal'
    ],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Scarpa fascia (membranous superficial abdominal fascia) is continuous with Colles fascia in the perineum and dartos fascia in the scrotum. Inferiorly, Scarpa fascia fuses tightly with the fascia lata of the thigh (Holden line) ~1 cm below the inguinal ligament, restricting extravasated urine/blood from descending into the thigh.',
    clinicalPearl: 'Ruptured bulbar urethra = urine in superficial perineal pouch -> scrotum, penis, anterior abdominal wall (NOT thighs!).'
  },
  {
    id: 'q-abd-10',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Deep Inguinal Ring Surface Marking',
    type: 'mcq',
    question: 'Where is the surface anatomical landmark of the deep (internal) inguinal ring?',
    options: [
      '1 cm superomedial to the pubic tubercle',
      '1.25 cm superior to the midpoint of the inguinal ligament',
      'Midway between the pubic symphysis and iliac crest',
      'Immediately inferior to the mid-inguinal point'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The deep inguinal ring lies ~1.25 cm above the midpoint of the inguinal ligament (halfway between ASIS and pubic tubercle), lateral to the inferior epigastric artery. By contrast, the femoral artery crosses the mid-inguinal point (halfway between ASIS and pubic symphysis).',
    clinicalPearl: 'Midpoint of inguinal ligament = deep ring. Mid-inguinal point = femoral artery pulse.'
  },

  // =========================================================================
  // ANATOMY: BRAINSTEM, SPINAL CORD TRACTS & CIRCLE OF WILLIS (10 Qs)
  // =========================================================================
  {
    id: 'q-neuro-01',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Lateral Medullary (Wallenberg) Syndrome',
    type: 'clinical_vignette',
    clinicalVignette: 'A 62-year-old hypertensive man develops sudden vertigo, hoarseness, dysphagia, hiccups, ipsilateral facial pain/temperature loss, contralateral body pain/temperature loss, and ipsilateral Horner syndrome.',
    question: 'Occlusion of which artery causes this classic brainstem stroke?',
    options: [
      'Anterior spinal artery',
      'Posterior inferior cerebellar artery (PICA)',
      'Anterior inferior cerebellar artery (AICA)',
      'Superior cerebellar artery (SCA)'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'PICA occlusion produces Wallenberg (lateral medullary) syndrome: nucleus ambiguus (hoarseness/dysphagia), vestibular nuclei (vertigo), spinal trigeminal nucleus (ipsilateral facial pain/temp loss), spinothalamic tract (contralateral body pain/temp loss), and descending sympathetic fibers (ipsilateral Horner syndrome).',
    clinicalPearl: 'Don’t pick PICA for hoarseness? YES — hoarseness/dysphagia = nucleus ambiguus = PICA! Facial paralysis = AICA.'
  },
  {
    id: 'q-neuro-02',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Medial Medullary Syndrome Triad',
    type: 'mcq',
    question: 'Occlusion of the anterior spinal artery in the medulla produces contralateral spastic hemiparesis, contralateral loss of vibration/proprioception, and:',
    options: [
      'Ipsilateral tongue deviation toward the side of the lesion',
      'Ipsilateral facial droop and hearing loss',
      'Contralateral homonymous hemianopia',
      'Ipsilateral gaze palsy'
    ],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Anterior spinal artery supplies the medial medulla (Rule of 4s "M"s): Motor pathway/pyramid (contralateral hemiparesis), Medial lemniscus (contralateral proprioception/vibration loss), and Motor cranial nerve XII (ipsilateral LMN tongue weakness causing deviation toward the lesion).',
    clinicalPearl: 'Medial brainstem strokes = Motor + Medial lemniscus + Motor CN (3, 6, 12).'
  },
  {
    id: 'q-neuro-03',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Berry Aneurysm & CN III Palsy',
    type: 'clinical_vignette',
    clinicalVignette: 'A 44-year-old woman presents with a sudden "down-and-out" right eye, complete ptosis, and a fixed dilated right pupil ("blown pupil"), followed two days later by a thunderclap headache.',
    question: 'An unruptured saccular (berry) aneurysm of which artery in the Circle of Willis most commonly compresses the oculomotor nerve?',
    options: [
      'Anterior communicating artery (ACom)',
      'Posterior communicating artery (PCom)',
      'Middle cerebral artery (MCA)',
      'Basilar tip'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The parasympathetic pupilloconstrictor fibers travel on the SUPERFICIAL outer rim of CN III. External compression by a PCom aneurysm compresses these superficial fibers first, producing a fixed dilated pupil alongside ptosis and down-and-out eye. (By contrast, ischemic diabetic CN III palsy spares the pupil!)',
    clinicalPearl: 'Blown pupil + CN III palsy = PCom aneurysm (surgical compression) until proven otherwise. Pupil-sparing CN III palsy = microvascular ischemia (diabetes).'
  },
  {
    id: 'q-neuro-04',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Brown-Séquard Hemisection Syndrome',
    type: 'clinical_vignette',
    clinicalVignette: 'A man sustains a stab wound causing clean hemisection of the right half of the spinal cord at the T8 vertebral level.',
    question: 'Which neurologic deficit occurs IPSILATERALLY below the level of the lesion?',
    options: [
      'Loss of pain and temperature sensation',
      'Loss of voluntary motor power (UMN) and vibration/proprioception',
      'Loss of pain and temperature only',
      'Flaccid paralysis of the contralateral leg'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'In Brown-Séquard hemisection: lateral corticospinal tract (motor) and dorsal column-medial lemniscus (vibration/proprioception) have NOT yet crossed below the lesion, so deficits are IPSILATERAL. The spinothalamic tract crosses 1–2 levels above entry, causing CONTRALATERAL loss of pain/temperature 1–2 levels below the lesion.',
    clinicalPearl: 'Hemisection = Ipsilateral UMN + Dorsal Column; Contralateral Spinothalamic (pain/temp).'
  },
  {
    id: 'q-neuro-05',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Anterior Cerebral Artery (ACA) Stroke',
    type: 'mcq',
    question: 'Occlusion of the left anterior cerebral artery (ACA) predominantly affects which body regions on the contralateral side?',
    options: [
      'Face and upper extremity',
      'Lower extremity (leg and foot) with urinary incontinence',
      'Isolated homonymous hemianopia with macular sparing',
      'Bilateral locked-in paralysis'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The medial cerebral cortex (supplied by the ACA) represents the leg and foot in the motor and sensory homunculus and also houses the micturition inhibition center. Thus, ACA strokes cause contralateral leg weakness/sensory loss and disinhibited bladder.',
    clinicalPearl: 'ACA = legs; MCA = face & arms; PCA = vision (occipital cortex).'
  },
  {
    id: 'q-neuro-06',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Syringomyelia Cape-Like Sensory Loss',
    type: 'clinical_vignette',
    clinicalVignette: 'A 28-year-old man repeatedly burns his fingers while cooking without noticing pain. Exam shows bilateral loss of pain and temperature over both shoulders, arms, and hands ("cape-like distribution") with completely intact vibration and light touch.',
    question: 'Which anatomical structure is initially destroyed by the expanding fluid-filled syrinx in the cervical cord?',
    options: [
      'Dorsal columns (fasciculus gracilis)',
      'Anterior white commissure carrying decussating spinothalamic fibers',
      'Lateral corticospinal tract',
      'Anterior horn cells first'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Syringomyelia expands around the central canal (often at C8–T1 in Chiari I malformation), destroying crossing spinothalamic pain/temperature fibers in the anterior white commissure first. This yields bilateral dissociated "cape-like" sensory loss sparing dorsal columns.',
    clinicalPearl: 'Dissociated sensory loss in a bilateral cape distribution = anterior white commissure (syringomyelia).'
  },
  {
    id: 'q-neuro-07',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Epidural vs Subdural Hematoma Vessels',
    type: 'clinical_vignette',
    clinicalVignette: 'A 22-year-old rugby player is struck on the right temple (pterion). After briefly losing consciousness, he wakes up and talks normally ("lucid interval"), then deteriorates into coma 2 hours later. Non-contrast CT shows a hyperdense biconvex (lens-shaped) collection that does NOT cross cranial suture lines.',
    question: 'Which vessel was torn?',
    options: [
      'Superior sagittal sinus bridging veins',
      'Middle meningeal artery',
      'Middle cerebral artery trunk',
      'Anterior communicating artery'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Trauma to the pterion fractures the thin temporal/parietal bone and lacerates the middle meningeal artery, causing an acute epidural hematoma. The lens-shaped (biconvex) hematoma stops at cranial sutures where periosteal dura attaches tightly.',
    clinicalPearl: 'Epidural = lens, MMA, lucid interval, respects sutures. Subdural = crescent, bridging veins, crosses sutures.'
  },
  {
    id: 'q-neuro-08',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Decussation Levels of Major Tracts',
    type: 'mcq',
    question: 'Where do the fibers of the dorsal column–medial lemniscus (fine touch, vibration, proprioception) decussate?',
    options: [
      'Within 1–2 spinal cord segments of entry',
      'As internal arcuate fibers in the caudal medulla',
      'At the decussation of the pyramids only',
      'In the ventral thalamus'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'First-order dorsal column axons ascend ipsilaterally in fasciculus gracilis (lower body) and cuneatus (upper body) to synapse in the nucleus gracilis/cuneatus of the caudal medulla. Second-order neurons decussate immediately as internal arcuate fibers to form the contralateral medial lemniscus.',
    clinicalPearl: 'Corticospinal = medullary pyramids. Dorsal column = internal arcuate fibers (medulla). Spinothalamic = anterior white commissure (spinal cord).'
  },
  {
    id: 'q-neuro-09',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Basilar Artery Locked-In Syndrome',
    type: 'clinical_vignette',
    clinicalVignette: 'After an acute vertebrobasilar thrombosis, a 68-year-old patient is completely quadriplegic, mute, and unable to move his eyes horizontally, yet retains full consciousness, vertical eye movement, and blinking.',
    question: 'Which region of the brainstem is spared to preserve vertical eye movements and alertness?',
    options: [
      'Basis pontis (ventral pons)',
      'Midbrain tegmentum and reticular activating system (RAS)',
      'Medullary pyramids',
      'Fourth ventricle choroid plexus'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Paramedian basilar artery occlusion infarcts the ventral pons (corticospinal and corticobulbar tracts plus horizontal gaze center/PPRF), while sparing the dorsal midbrain tegmentum, reticular activating system (consciousness), and vertical gaze center (riMLF/CN III).',
    clinicalPearl: 'Locked-in syndrome = preserved vertical gaze + blinking + intact consciousness (ventral pons lesion).'
  },
  {
    id: 'q-neuro-10',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Subarachnoid Space CSF Termination',
    type: 'mcq',
    question: 'During a lumbar puncture in an adult, the spinal cord typically terminates at the L1–L2 vertebral level, whereas the dural sac and subarachnoid space extend down to which level?',
    options: [
      'L3',
      'L5',
      'S2',
      'Coccyx'
    ],
    correctAnswerIndex: 2,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'In adults, the conus medullaris ends at L1–L2 (L3 in neonates), while the dural sac/subarachnoid space continues to S2. Therefore, L3–L4 or L4–L5 (intercristal/Tuffier line) allows safe sampling of CSF around the floating cauda equina roots.',
    clinicalPearl: 'Needle layers for LP: Skin -> Subcut -> Supraspinous -> Interspinous -> Ligamentum flavum ("pop") -> Epidural -> Dura -> Arachnoid.'
  },

  // =========================================================================
  // ANATOMY: CERVICAL TRIANGLES, THYROID & PHARYNGEAL ARCHES (8 Qs)
  // =========================================================================
  {
    id: 'q-neck-01',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck-triangles',
    topicTitle: 'Cervical Triangles, Thyroid Gland & Pharyngeal Arches',
    title: 'Thyroglossal Duct Cyst Movement',
    type: 'clinical_vignette',
    clinicalVignette: 'A 9-year-old boy has a painless, smooth, midline anterior neck swelling at the level of the hyoid bone. On exam, the mass visibly moves upward when he swallows AND when he protrudes his tongue.',
    question: 'What is the embryologic origin and definitive surgical procedure?',
    options: [
      'Second branchial cleft remnant; simple drainage',
      'Persistent thyroglossal duct; Sistrunk procedure (excision with central body of hyoid bone)',
      'First pharyngeal pouch remnant; superficial parotidectomy',
      'Thymopharyngeal duct; radiation therapy'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Thyroglossal duct cysts lie in the midline (vs branchial cleft cysts laterally anterior to SCM) and elevate with BOTH swallowing and tongue protrusion because of attachment to the foramen cecum of the tongue and hyoid bone. Excision requires removing the central body of the hyoid bone (Sistrunk operation) to prevent recurrence.',
    clinicalPearl: 'Midline neck cyst moves on tongue protrusion = thyroglossal duct cyst. Lateral anterior SCM border = 2nd branchial cleft cyst.'
  },
  {
    id: 'q-neck-02',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck-triangles',
    topicTitle: 'Cervical Triangles, Thyroid Gland & Pharyngeal Arches',
    title: 'Danger Space of the Neck Spread',
    type: 'mcq',
    question: 'Deep neck space infections (e.g., retropharyngeal abscess) entering the "danger space" between the alar and prevertebral fasciae can track directly inferiorly into which cavity?',
    options: [
      'Anterior mediastinum only',
      'Posterior mediastinum down to the diaphragm',
      'Subdural space of the cranium',
      'Lesser sac of the abdomen'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The danger space lies between the alar fascia anteriorly and prevertebral fascia posteriorly, extending continuously from the skull base into the posterior mediastinum all the way to the diaphragm. This allows rapid spread of fatal descending necrotizing mediastinitis.',
    clinicalPearl: 'True retropharyngeal space stops at T1–T2; the Danger Space runs all the way from skull base to the diaphragm!'
  },
  {
    id: 'q-neck-03',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck-triangles',
    topicTitle: 'Cervical Triangles, Thyroid Gland & Pharyngeal Arches',
    title: 'Pharyngeal Arch 2 Derivatives & Nerve',
    type: 'mcq',
    question: 'The muscles of facial expression, stapedius, stylohyoid, and posterior belly of digastric derive from which pharyngeal arch and cranial nerve?',
    options: [
      '1st arch (CN V3)',
      '2nd arch (CN VII)',
      '3rd arch (CN IX)',
      '4th arch (CN X)'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Second pharyngeal arch (Reichert cartilage) gives rise to stapes, styloid process, stylohyoid ligament, lesser horn & upper body of hyoid, muscles of facial expression, stapedius, stylohyoid, and posterior belly of digastric — ALL innervated by the facial nerve (CN VII).',
    clinicalPearl: 'Arch 1 = V (mastication), Arch 2 = VII (facial expression), Arch 3 = IX (stylopharyngeus), Arch 4 & 6 = X (pharynx/larynx).'
  },
  {
    id: 'q-neck-04',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck-triangles',
    topicTitle: 'Cervical Triangles, Thyroid Gland & Pharyngeal Arches',
    title: 'DiGeorge Syndrome Pouch Defect',
    type: 'clinical_vignette',
    clinicalVignette: 'A neonate with a conotruncal cardiac defect (truncus arteriosus) develops hypocalcemic tetanic seizures on day 3 of life. Chest X-ray reveals an absent thymic shadow.',
    question: 'Failure of development of which pharyngeal pouches explains BOTH the hypocalcemia and T-cell immunodeficiency?',
    options: [
      '1st and 2nd pharyngeal pouches',
      '3rd and 4th pharyngeal pouches',
      '2nd and 3rd pharyngeal clefts',
      '4th and 6th pharyngeal arches'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: '22q11.2 deletion (DiGeorge syndrome) disrupts neural crest migration into the 3rd and 4th pharyngeal pouches. Pouch 3 forms the thymus and INFERIOR parathyroids; Pouch 4 forms the SUPERIOR parathyroids. Absence causes T-cell immunodeficiency and severe hypocalcemia.',
    clinicalPearl: 'Pouch 3 = thymus & inferior parathyroids (remember 3 descends lower than 4!). Pouch 4 = superior parathyroids.'
  },
  {
    id: 'q-neck-05',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck-triangles',
    topicTitle: 'Cervical Triangles, Thyroid Gland & Pharyngeal Arches',
    title: 'Recurrent Laryngeal Nerve Pathway',
    type: 'mcq',
    question: 'Around which vascular structure does the LEFT recurrent laryngeal nerve hook in the thorax before ascending in the tracheoesophageal groove?',
    options: [
      'Left subclavian artery',
      'Aortic arch (ligamentum arteriosum)',
      'Left common carotid artery',
      'Left brachiocephalic vein'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The right RLN loops beneath the right subclavian artery (4th arch). Because the left 5th arch degenerates and left 6th arch persists as the ductus/ligamentum arteriosum, the left RLN hooks under the aortic arch just posterior to the ligamentum arteriosum.',
    clinicalPearl: 'Mitral stenosis (enlarged left atrium) or bronchogenic carcinoma can compress the left RLN causing hoarseness (Ortner syndrome).'
  },
  {
    id: 'q-neck-06',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck-triangles',
    topicTitle: 'Cervical Triangles, Thyroid Gland & Pharyngeal Arches',
    title: 'Internal Jugular Central Line Triangle',
    type: 'mcq',
    question: 'When inserting a right internal jugular central venous catheter via the anterior approach, the needle enters at the apex of the triangle formed by which borders?',
    options: [
      'Sternal head of SCM, clavicular head of SCM, and clavicle',
      'Trapezius, SCM, and clavicle',
      'Anterior and posterior bellies of digastric and mandible',
      'Superior belly of omohyoid, SCM, and midline'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The lesser supraclavicular fossa (Sedillot triangle) sits between the sternal and clavicular heads of the sternocleidomastoid above the clavicle; the internal jugular vein lies directly deep inside this triangle, lateral to the common carotid artery.',
    clinicalPearl: 'Prefer the RIGHT IJV for central lines: straighter path to SVC and avoids injuring the left-sided thoracic duct.'
  },
  {
    id: 'q-neck-07',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck-triangles',
    topicTitle: 'Cervical Triangles, Thyroid Gland & Pharyngeal Arches',
    title: 'Cricothyroid Membrane Emergency Airway',
    type: 'clinical_vignette',
    clinicalVignette: 'A patient with severe anaphylactic laryngeal edema cannot be intubated or ventilated. The emergency physician prepares for a rapid surgical cricothyroidotomy.',
    question: 'Between which two cartilages is the midline avascular cricothyroid membrane incised?',
    options: [
      'Hyoid bone and thyroid cartilage',
      'Thyroid cartilage and cricoid cartilage',
      'Cricoid cartilage and first tracheal ring',
      'Epiglottis and arytenoid cartilage'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The cricothyroid membrane spans between the inferior border of the thyroid cartilage and the superior border of the cricoid cartilage (the only complete ring in the airway). It sits superficial and relatively avascular, allowing rapid emergency access.',
    clinicalPearl: 'Cricoid cartilage (C6 level) is the ONLY complete cartilaginous ring in the entire tracheobronchial tree.'
  },
  {
    id: 'q-neck-08',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck-triangles',
    topicTitle: 'Cervical Triangles, Thyroid Gland & Pharyngeal Arches',
    title: 'Strap Muscles & Ansa Cervicalis',
    type: 'mcq',
    question: 'ALL infrahyoid ("strap") muscles are innervated by the ansa cervicalis (C1–C3) EXCEPT which muscle?',
    options: [
      'Sternohyoid',
      'Sternothyroid',
      'Thyrohyoid',
      'Omohyoid'
    ],
    correctAnswerIndex: 2,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The thyrohyoid muscle is uniquely supplied by C1 fibers hitchhiking directly on the hypoglossal nerve (CN XII), NOT via the ansa cervicalis loop. Sternohyoid, sternothyroid, and omohyoid receive C1–C3 via the ansa cervicalis.',
    clinicalPearl: 'Exception alert: Thyrohyoid (infrahyoid) and Geniohyoid (suprahyoid) are both supplied by C1 via CN XII!'
  },

  // =========================================================================
  // ANATOMY: GI ANATOMY — CELIAC, MESENTERIC & PORTAL SYSTEM (10 Qs)
  // =========================================================================
  {
    id: 'q-gi-01',
    subjectId: 'subj-anatomy',
    topicId: 'topic-gi-anatomy',
    topicTitle: 'Gastrointestinal Anatomy: Celiac Trunk, Mesenteric Vasculature & Portal System',
    title: 'Posterior Gastric Ulcer Hemorrhage',
    type: 'clinical_vignette',
    clinicalVignette: 'A 52-year-old man presents with massive hematemesis and hypotension. Endoscopy locates a deep, actively spurting ulcer on the POSTERIOR wall of the first part of the duodenum.',
    question: 'Which artery has most likely been eroded?',
    options: [
      'Left gastric artery',
      'Gastroduodenal artery',
      'Right gastroepiploic artery',
      'Inferior mesenteric artery'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The gastroduodenal artery (branch of the common hepatic artery) descends directly behind the superior (1st) part of the duodenum, making it vulnerable to erosion by posterior duodenal ulcers. Lesser curvature gastric ulcers erode the left gastric artery.',
    clinicalPearl: 'Posterior duodenal ulcer = gastroduodenal artery. Lesser curvature gastric ulcer = left gastric artery.'
  },
  {
    id: 'q-gi-02',
    subjectId: 'subj-anatomy',
    topicId: 'topic-gi-anatomy',
    topicTitle: 'Gastrointestinal Anatomy: Celiac Trunk, Mesenteric Vasculature & Portal System',
    title: 'Watershed Zones of the Colon',
    type: 'clinical_vignette',
    clinicalVignette: 'A 74-year-old woman experiences prolonged hypotension during aortic aneurysm repair. Two days post-op she develops crampy left-sided abdominal pain and bloody diarrhea.',
    question: 'Which colonic watershed zone is most classically susceptible to ischemic colitis?',
    options: [
      'Cecum at the ileocecal junction',
      'Splenic flexure (Griffiths point, SMA/IMA border)',
      'Mid-transverse colon',
      'Anal canal below pectinate line'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The two colonic watershed zones with poor collateralization are the splenic flexure (Griffiths point, where SMA and IMA meet) and the rectosigmoid junction (Sudeck point, where sigmoid arteries meet superior rectal artery). Splenic flexure is the classic site for ischemic colitis.',
    clinicalPearl: 'Remember "Griffiths at the flexure, Sudeck at the sigmoid."'
  },
  {
    id: 'q-gi-03',
    subjectId: 'subj-anatomy',
    topicId: 'topic-gi-anatomy',
    topicTitle: 'Gastrointestinal Anatomy: Celiac Trunk, Mesenteric Vasculature & Portal System',
    title: 'Formation of the Hepatic Portal Vein',
    type: 'mcq',
    question: 'The hepatic portal vein is typically formed directly posterior to the neck of the pancreas by the union of which two veins?',
    options: [
      'Splenic vein and inferior mesenteric vein',
      'Superior mesenteric vein and splenic vein',
      'Hepatic vein and superior mesenteric vein',
      'Left gastric vein and right gastric vein'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The hepatic portal vein forms behind the neck of the pancreas (L1–L2) from the union of the superior mesenteric vein (SMV) and the splenic vein. The inferior mesenteric vein (IMV) usually drains into the splenic vein first.',
    clinicalPearl: 'Portal vein supplies ~75% of hepatic blood flow (nutrient-rich) and ~50% of oxygen; hepatic artery provides 25% flow / 50% oxygen.'
  },
  {
    id: 'q-gi-04',
    subjectId: 'subj-anatomy',
    topicId: 'topic-gi-anatomy',
    topicTitle: 'Gastrointestinal Anatomy: Celiac Trunk, Mesenteric Vasculature & Portal System',
    title: 'Portocaval Anastomoses in Portal Hypertension',
    type: 'mcq',
    question: 'In cirrhosis with portal hypertension, which venous anastomosis produces caput medusae around the umbilicus?',
    options: [
      'Left gastric vein <-> esophageal (azygos) veins',
      'Paraumbilical veins <-> superior/inferior epigastric veins',
      'Superior rectal vein <-> middle/inferior rectal veins',
      'Colic veins <-> retroperitoneal lumbar veins'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Recanalization of the paraumbilical veins (running in the falciform ligament/ligamentum teres) anastomoses the left branch of the portal vein with the superficial/superior/inferior epigastric systemic veins radiating from the umbilicus (caput medusae).',
    clinicalPearl: '4 classic portocaval shunts: Esophageal varices (left gastric–azygos), Caput medusae (paraumbilical–epigastric), Hemorrhoids (superior–mid/inf rectal), Retroperitoneal.'
  },
  {
    id: 'q-gi-05',
    subjectId: 'subj-anatomy',
    topicId: 'topic-gi-anatomy',
    topicTitle: 'Gastrointestinal Anatomy: Celiac Trunk, Mesenteric Vasculature & Portal System',
    title: 'Pectinate Line Dual Characteristics',
    type: 'clinical_vignette',
    clinicalVignette: 'A 40-year-old man presents with painless bright red rectal bleeding on toilet paper and prolapsing mucosal cushions. Another patient presents with excruciating sharp anal pain on defecation.',
    question: 'Which statement accurately contrasts anatomy ABOVE versus BELOW the pectinate (dentate) line?',
    options: [
      'Above = somatic pain, squamous epithelium, superficial inguinal nodes',
      'Above = visceral/painless, columnar epithelium, internal iliac nodes; Below = somatic/painful, squamous epithelium, superficial inguinal nodes',
      'Below = drained by superior rectal vein into portal system',
      'Above = derived from ectoderm (proctodeum)'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Above the pectinate line is hindgut (endoderm): columnar epithelium, superior rectal artery/vein (portal), internal iliac nodes, visceral afferents (internal hemorrhoids are painless). Below is proctodeum (ectoderm): stratified squamous epithelium, inferior rectal artery/vein (systemic), superficial inguinal nodes, pudendal nerve somatic fibers (external hemorrhoids & fissures are painfully sharp).',
    clinicalPearl: 'Internal hemorrhoids = painless, above pectinate line. External hemorrhoids / anal fissures = excruciating pain, below pectinate line.'
  },
  {
    id: 'q-gi-06',
    subjectId: 'subj-anatomy',
    topicId: 'topic-gi-anatomy',
    topicTitle: 'Gastrointestinal Anatomy: Celiac Trunk, Mesenteric Vasculature & Portal System',
    title: 'Nutcracker Syndrome Compression',
    type: 'clinical_vignette',
    clinicalVignette: 'A thin 21-year-old student presents with intermittent gross hematuria, left flank pain, and a left-sided varicocele that does not decompress when supine.',
    question: 'Compression of which vein between the abdominal aorta and the superior mesenteric artery (SMA) causes this syndrome?',
    options: [
      'Right renal vein',
      'Left renal vein',
      'Left common iliac vein',
      'Inferior mesenteric vein'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The left renal vein crosses anteriorly between the abdominal aorta and the acute origin of the SMA. Compression causes left renal venous hypertension (hematuria, flank pain) and backup into the left gonadal (testicular) vein, producing a left varicocele.',
    clinicalPearl: 'Two structures trapped between Aorta and SMA: Left Renal Vein (Nutcracker syndrome) and 3rd part of Duodenum (SMA syndrome).'
  },
  {
    id: 'q-gi-07',
    subjectId: 'subj-anatomy',
    topicId: 'topic-gi-anatomy',
    topicTitle: 'Gastrointestinal Anatomy: Celiac Trunk, Mesenteric Vasculature & Portal System',
    title: 'Calot Triangle (Hepatocystic Triangle)',
    type: 'mcq',
    question: 'Which key artery is routinely identified and ligated inside Calot (hepatocystic) triangle during a laparoscopic cholecystectomy?',
    options: [
      'Proper hepatic artery',
      'Cystic artery',
      'Gastroduodenal artery',
      'Right gastric artery'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Calot (hepatocystic) triangle is bounded medially by the common hepatic duct, inferiorly by the cystic duct, and superiorly by the inferior surface of the liver. It contains the cystic artery (usually branching from the right hepatic artery) and Lund lymph node.',
    clinicalPearl: 'Identify the "critical view of safety" inside Calot triangle to avoid clipping the common bile duct or right hepatic artery!'
  },
  {
    id: 'q-gi-08',
    subjectId: 'subj-anatomy',
    topicId: 'topic-gi-anatomy',
    topicTitle: 'Gastrointestinal Anatomy: Celiac Trunk, Mesenteric Vasculature & Portal System',
    title: 'Typhoid Perforation Anatomical Site',
    type: 'clinical_vignette',
    clinicalVignette: 'A 16-year-old boy in Ibadan with two weeks of untreated step-ladder fever and abdominal pain suddenly develops rigid board-like peritonitis and free air under the diaphragm on erect chest X-ray.',
    question: 'In typhoid (enteric) fever, longitudinal ulcerations and perforations classically occur in which intestinal segment?',
    options: [
      'Anterior wall of stomach',
      'Antimesenteric border of the terminal ileum (Peyer patches)',
      'Sigmoid colon diverticula',
      'Transverse colon taenia coli'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Salmonella Typhi proliferates in Peyer patches located along the antimesenteric border of the terminal ileum. Hyperplasia and necrosis produce longitudinal ulcers parallel to the long axis of the bowel, leading to perforation (typically in week 3).',
    clinicalPearl: 'MDCN High-Yield: Typhoid = longitudinal ulcers on antimesenteric terminal ileum. Intestinal TB = transverse/circumferential ulcers.'
  },
  {
    id: 'q-gi-09',
    subjectId: 'subj-anatomy',
    topicId: 'topic-gi-anatomy',
    topicTitle: 'Gastrointestinal Anatomy: Celiac Trunk, Mesenteric Vasculature & Portal System',
    title: 'Meckel Diverticulum Rule of 2s',
    type: 'mcq',
    question: 'Meckel diverticulum represents a persistent remnant of which embryologic structure, and where is it located?',
    options: [
      'Urachus; dome of urinary bladder',
      'Vitelline (omphalomesenteric) duct; antimesenteric border of distal ileum (~2 ft from ileocecal valve)',
      'Processus vaginalis; inguinal canal',
      'Ductus venosus; fissure of ligamentum venosum'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Failure of the vitelline duct to obliterate creates a true diverticulum containing ALL 3 layers of the bowel wall. Rule of 2s: 2% of population, 2 inches long, within 2 feet of ileocecal valve, 2 types of ectopic tissue (gastric & pancreatic), presents by age 2.',
    clinicalPearl: 'Painless hematochezia in a toddler -> technetium-99m pertechnetate ("Meckel") scan detects ectopic gastric mucosa.'
  },
  {
    id: 'q-gi-10',
    subjectId: 'subj-anatomy',
    topicId: 'topic-gi-anatomy',
    topicTitle: 'Gastrointestinal Anatomy: Celiac Trunk, Mesenteric Vasculature & Portal System',
    title: 'Referred Pain from Acute Appendicitis',
    type: 'mcq',
    question: 'Why does early acute appendicitis present with vague periumbilical pain before migrating sharply to the right iliac fossa (McBurney point)?',
    options: [
      'Early pain travels via T10 visceral sympathetics (midgut dermatome); late pain irritates parietal peritoneum (somatic)',
      'The appendix begins in the midline and physically slides to the right',
      'Vagus nerve fibers carry somatic pain to the umbilicus',
      'Obstructed appendiceal artery refers pain to L4'
    ],
    correctAnswerIndex: 0,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'The appendix is a midgut organ; visceral stretch/ischemia initially transmits via sympathetic afferents to spinal segment T10, felt poorly localized around the umbilicus (T10 dermatome). Once inflammation involves the overlying parietal peritoneum, sharp somatic pain localizes precisely to McBurney point.',
    clinicalPearl: 'Foregut (epigastric, T5–T9), Midgut (periumbilical, T10), Hindgut (suprapubic, T11–L1).'
  },

  // =========================================================================
  // HISTOLOGY: COMPACT BONE MICROARCHITECTURE & HAVERSIAN OSTEON (10 Qs)
  // =========================================================================
  {
    id: 'q-hist-b-01',
    subjectId: 'subj-histology',
    topicId: 'topic-connective-bone',
    topicTitle: 'Compact Bone Microarchitecture & Haversian Osteon Histology',
    title: 'Volkmann Canals vs Haversian Canals',
    type: 'mcq',
    question: 'Which microscopic channels run TRANSVERSELY/obliquely across compact bone to connect adjacent Haversian (central) canals with the periosteum and endosteum?',
    options: [
      'Canaliculi',
      'Volkmann (perforating) canals',
      'Howship lacunae',
      'Sharpey fibers'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Haversian canals run longitudinally inside osteons, while Volkmann (perforating) canals run transversely/obliquely without surrounding concentric lamellae, carrying blood vessels and nerves between periosteum, osteons, and marrow cavity.',
    clinicalPearl: 'Volkmann canals are NOT surrounded by concentric lamellae; Haversian canals ARE.'
  },
  {
    id: 'q-hist-b-02',
    subjectId: 'subj-histology',
    topicId: 'topic-connective-bone',
    topicTitle: 'Compact Bone Microarchitecture & Haversian Osteon Histology',
    title: 'Osteocyte Gap Junction Communication',
    type: 'mcq',
    question: 'How do osteocytes buried deep inside mineralized bone matrix exchange nutrients and respond to mechanical stress?',
    options: [
      'Through cytoplasmic processes running in canaliculi linked by gap junctions',
      'By migrating freely through lacunae toward the periosteum',
      'Via desmosomes directly contacting osteoclasts',
      'Through simple diffusion across thick hydroxyapatite crystals'
    ],
    correctAnswerIndex: 0,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Osteocytes reside in lacunae and extend long dendritic processes through tiny tunnels called canaliculi. Gap junctions connect neighboring osteocytes to each other and to bone-lining cells near the Haversian canal, permitting nutrient transport and mechanotransduction.',
    clinicalPearl: 'Canaliculi are the tiny nutrient lifelines of osteons; without them, mineralized bone would starve osteocytes.'
  },
  {
    id: 'q-hist-b-03',
    subjectId: 'subj-histology',
    topicId: 'topic-connective-bone',
    topicTitle: 'Compact Bone Microarchitecture & Haversian Osteon Histology',
    title: 'RANKL / OPG Bone Remodeling Axis',
    type: 'clinical_vignette',
    clinicalVignette: 'A 66-year-old postmenopausal woman with severe osteoporosis is started on denosumab, a monoclonal antibody that mimics the endogenous decoy receptor osteoprotegerin (OPG).',
    question: 'Which cell-surface ligand does denosumab bind and neutralize to inhibit osteoclast differentiation and bone resorption?',
    options: [
      'PTH1R on osteoblasts',
      'RANKL secreted by osteoblasts/osteocytes',
      'Calcitonin receptor on osteoclasts',
      'Cathepsin K inside Howship lacunae'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Osteoblasts secrete RANKL, which binds RANK on monocyte/macrophage osteoclast precursors to trigger fusion and activation. Osteoprotegerin (OPG) acts as a natural decoy receptor blocking RANKL. Denosumab mimics OPG by neutralizing RANKL. Estrogen normally upregulates OPG, so menopause accelerates resorption.',
    clinicalPearl: 'Estrogen stimulates OPG -> protects bone. Intermittent PTH = bone building (teriparatide). Continuous PTH = bone resorption via RANKL.'
  },
  {
    id: 'q-hist-b-04',
    subjectId: 'subj-histology',
    topicId: 'topic-connective-bone',
    topicTitle: 'Compact Bone Microarchitecture & Haversian Osteon Histology',
    title: 'Type I Collagen in Osteogenesis Imperfecta',
    type: 'clinical_vignette',
    clinicalVignette: 'A 5-year-old child presents with a history of multiple low-impact long-bone fractures, blue sclerae, dentinogenesis imperfecta, and conductive hearing loss.',
    question: 'This disorder results from a genetic defect in which structural protein of bone matrix?',
    options: [
      'Type II collagen',
      'Type I collagen (COL1A1 / COL1A2)',
      'Type IV collagen',
      'Fibrillin-1'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Osteoid (the unmineralized organic matrix of bone) consists ~90% of Type I collagen. Mutations in COL1A1 or COL1A2 cause Osteogenesis Imperfecta (brittle bone disease), thin translucent sclera showing underlying choroidal veins (blue sclerae), and brittle teeth.',
    clinicalPearl: 'Collagen mnemonic: Type I = Bone/Tendon/Skin; Type II = Cartilage; Type III = Reticulin/Vessels; Type IV = Basement membrane.'
  },
  {
    id: 'q-hist-b-05',
    subjectId: 'subj-histology',
    topicId: 'topic-connective-bone',
    topicTitle: 'Compact Bone Microarchitecture & Haversian Osteon Histology',
    title: 'Osteopetrosis Carbonic Anhydrase II Defect',
    type: 'clinical_vignette',
    clinicalVignette: 'An infant develops dense, chalk-like brittle bones ("marble bone disease"), hepatosplenomegaly, pancytopenia, and cranial nerve palsies. Bone biopsy shows narrow marrow cavities and osteoclasts lacking a ruffled border.',
    question: 'Which enzymatic failure impairs osteoclasts from dissolving hydroxyapatite in Howship lacunae?',
    options: [
      'Alkaline phosphatase',
      'Carbonic anhydrase II',
      'Lysyl oxidase',
      'Vitamin K epoxide reductase'
    ],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Osteoclasts rely on carbonic anhydrase II to generate H+ ions pumped into the sealed Howship lacunae (via H+-ATPase) to dissolve hydroxyapatite, alongside cathepsin K to degrade collagen. Loss yields thick, brittle, poorly remodeled bone with obliterated marrow space (causing extramedullary hematopoiesis).',
    clinicalPearl: 'Osteopetrosis = bone overgrowth WITH pancytopenia & CN palsies ("bone in bone" radiograph).'
  },
  {
    id: 'q-hist-b-06',
    subjectId: 'subj-histology',
    topicId: 'topic-connective-bone',
    topicTitle: 'Compact Bone Microarchitecture & Haversian Osteon Histology',
    title: 'Epiphyseal Growth Plate Zones',
    type: 'mcq',
    question: 'In endochondral ossification, which zone of the epiphyseal growth plate contains dead chondrocytes inside calcified matrix undergoing invasion by capillaries and osteoblasts?',
    options: [
      'Zone of reserve cartilage',
      'Zone of proliferation',
      'Zone of hypertrophy',
      'Zone of calcification and ossification'
    ],
    correctAnswerIndex: 3,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Order from epiphysis to diaphysis: Reserve -> Proliferation (stacked coins/isogenous groups) -> Hypertrophy (swollen chondrocytes secreting alkaline phosphatase) -> Calcification (matrix calcifies, chondrocytes die) -> Ossification (osteoprogenitors/capillaries invade and lay down osteoid).',
    clinicalPearl: 'Rickets / osteomalacia impairs mineralization in the zone of calcification, causing widened, frayed, cupped metaphyses.'
  },
  {
    id: 'q-hist-b-07',
    subjectId: 'subj-histology',
    topicId: 'topic-connective-bone',
    topicTitle: 'Compact Bone Microarchitecture & Haversian Osteon Histology',
    title: 'Sharpey Fibers Function',
    type: 'mcq',
    question: 'What are Sharpey (perforating) fibers in bone histology?',
    options: [
      'Elastic fibers inside arterial walls',
      'Bundles of periosteal Type I collagen anchoring periosteum, tendons, and ligaments tightly into outer circumferential lamellae',
      'Reticular fibers supporting red bone marrow',
      'Calcified cartilage bridges inside growth plates'
    ],
    correctAnswerIndex: 1,
    difficulty: 'simple',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Sharpey fibers are thick bundles of Type I collagen extending directly from the fibrous outer layer of the periosteum (and tendon/ligament insertions) into the underlying outer circumferential lamellae of cortical bone.',
    clinicalPearl: 'Sharpey fibers also anchor tooth cementum into the alveolar bone via the periodontal ligament.'
  },
  {
    id: 'q-hist-b-08',
    subjectId: 'subj-histology',
    topicId: 'topic-connective-bone',
    topicTitle: 'Compact Bone Microarchitecture & Haversian Osteon Histology',
    title: 'Woven vs Lamellar Bone',
    type: 'mcq',
    question: 'Compared with mature lamellar bone, primary woven bone (as seen in early fracture callus) is characterized by:',
    options: [
      'Highly organized concentric Haversian osteons and maximum tensile strength',
      'Randomly oriented collagen fibers, lower mineral content, and higher osteocyte density',
      'Complete absence of osteoblasts',
      'Presence of hyaline cartilage instead of Type I collagen'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Woven bone forms rapidly during fetal development, early fracture healing, and Paget disease. Its collagen fibers are laid down haphazardly, making it mechanically weak until remodeled into organized lamellar bone.',
    clinicalPearl: 'Paget disease of bone shows a classic "mosaic pattern" of irregular cement lines with alternating osteolytic/osteoblastic activity.'
  },
  {
    id: 'q-hist-b-09',
    subjectId: 'subj-histology',
    topicId: 'topic-connective-bone',
    topicTitle: 'Compact Bone Microarchitecture & Haversian Osteon Histology',
    title: 'Cartilage Lacks Perichondrium Exception',
    type: 'mcq',
    question: 'Which two cartilage locations/types normally LACK a perichondrium and therefore rely on synovial fluid or adjacent tissue diffusion?',
    options: [
      'Elastic cartilage of auricle and tracheal rings',
      'Articular (hyaline) cartilage and fibrocartilage',
      'Costal cartilage and epiglottis',
      'Nasal septum and thyroid cartilage'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Articular hyaline cartilage (on joint surfaces) and fibrocartilage (intervertebral discs, pubic symphysis, menisci) do NOT have a perichondrium, severely limiting their regenerative capacity after injury.',
    clinicalPearl: 'Because cartilage is avascular, chondrocytes thrive under low oxygen tension and regenerate poorly.'
  },
  {
    id: 'q-hist-b-10',
    subjectId: 'subj-histology',
    topicId: 'topic-connective-bone',
    topicTitle: 'Compact Bone Microarchitecture & Haversian Osteon Histology',
    title: 'Interstitial Lamellae Origin',
    type: 'mcq',
    question: 'What do the irregular, angular interstitial lamellae found between intact circular osteons represent?',
    options: [
      'Newly formed blood vessels awaiting calcification',
      'Remnants of older, partially resorbed osteons left behind during continuous bone remodeling',
      'Deposits of unmineralized elastic fibers',
      'Cartilage rests from fetal growth plates'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    isOfficial: true,
    creatorName: 'MedicStrong Faculty Board',
    explanation: 'Because bone continuously remodels throughout life, osteoclasts excavate new cutting cones across existing osteons. Leftover fragments of older concentric lamellae fill the gaps between newly formed osteons as interstitial lamellae.',
    clinicalPearl: 'Compact bone contains 4 lamellar systems: concentric (osteon), interstitial, outer circumferential, and inner circumferential.'
  }
];
