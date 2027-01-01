import { ATLAS_3D_STRUCTURES, AtlasRegion, AtlasStructure3D, AtlasSystem } from './anatomyAtlas3DData.ts';
import type { AtlasPlateKey } from './atlasPlates.ts';
import { resolvePublicUrl } from '../utils/api.ts';

export type LabSystemId =
  | 'skeletal'
  | 'muscular'
  | 'nervous'
  | 'cardiovascular'
  | 'respiratory'
  | 'digestive'
  | 'urinary'
  | 'reproductive'
  | 'lymphatic'
  | 'endocrine';

export type AnatomicalDepth = 'superficial' | 'deep' | 'visceral';
export type LabLearningMode = 'explore' | 'study' | 'clinical' | 'exam' | 'viva';

export interface LabSystemMeta {
  id: LabSystemId;
  label: string;
  shortLabel: string;
  swatch: string;
  colorHex: number;
  summary: string;
  hasLocalPlate: boolean;
  localPlateKind?: 'full_body_3d' | 'regional_3d';
  anteriorPlate?: AtlasPlateKey;
  posteriorPlate?: AtlasPlateKey;
  expectedGlbPath: string;
  statusNote: string;
}

export type ZAnatomyModuleId =
  | 'skeletal'
  | 'muscular'
  | 'nervous'
  | 'cardiovascular'
  | 'visceral'
  | 'lymphatic'
  | 'joints';

export const Z_ANATOMY_MODULE_URLS: Record<ZAnatomyModuleId, string> = {
  skeletal: resolvePublicUrl('/models/skeletal.glb'),
  muscular: resolvePublicUrl('/models/muscular.glb'),
  nervous: resolvePublicUrl('/models/nervous.glb'),
  cardiovascular: resolvePublicUrl('/models/cardiovascular.glb'),
  visceral: resolvePublicUrl('/models/visceral.glb'),
  lymphatic: resolvePublicUrl('/models/lymphatic.glb'),
  joints: resolvePublicUrl('/models/joints.glb')
};

export function classifyVisceralStructure(name: string): LabSystemId {
  const n = name.toLowerCase();
  if (
    /lung|bronch|trachea|pleura|epiglottis|nasal|laryngopharynx|nasopharynx|oropharynx/.test(n)
  ) {
    return 'respiratory';
  }
  if (/kidney|renal|ureter|bladder|urethra/.test(n)) {
    return 'urinary';
  }
  if (
    /prostate|testis|epididymis|ductus deferens|ejaculatory|seminal|penis|uterus|ovary|fallopian|vagina/.test(
      n
    )
  ) {
    return 'reproductive';
  }
  if (
    /thyroid|parathyroid|suprarenal|adrenal|hypophysis|pituitary|pineal/.test(n)
  ) {
    return 'endocrine';
  }
  return 'digestive';
}

export function getRequiredModulesForSystem(
  sys: LabSystemId | 'all',
  boneFrameMode: 'off' | 'ghost' | 'solid'
): ZAnatomyModuleId[] {
  if (sys === 'all') {
    return [
      'skeletal',
      'joints',
      'muscular',
      'visceral',
      'cardiovascular',
      'nervous',
      'lymphatic'
    ];
  }
  const mods = new Set<ZAnatomyModuleId>();
  if (sys === 'skeletal') {
    mods.add('skeletal');
    mods.add('joints');
  } else if (sys === 'muscular') {
    mods.add('muscular');
    if (boneFrameMode !== 'off') mods.add('skeletal');
  } else if (sys === 'nervous') {
    mods.add('nervous');
    if (boneFrameMode !== 'off') mods.add('skeletal');
  } else if (sys === 'cardiovascular') {
    mods.add('cardiovascular');
    if (boneFrameMode !== 'off') mods.add('skeletal');
  } else if (sys === 'lymphatic') {
    mods.add('lymphatic');
    if (boneFrameMode !== 'off') mods.add('skeletal');
  } else {
    // respiratory, digestive, urinary, reproductive, endocrine live inside visceral.glb
    mods.add('visceral');
    if (boneFrameMode !== 'off') mods.add('skeletal');
  }
  return Array.from(mods);
}

export const LAB_SYSTEMS: LabSystemMeta[] = [
  {
    id: 'skeletal',
    label: 'Skeletal',
    shortLabel: 'Bone',
    swatch: 'bg-amber-500',
    colorHex: 0xd97706,
    summary: 'Skull, vertebral column, thoracic cage, upper limbs, pelvis, lower limbs, and joints.',
    hasLocalPlate: true,
    localPlateKind: 'full_body_3d',
    anteriorPlate: 'skeletal_anterior',
    posteriorPlate: 'skeletal_posterior',
    expectedGlbPath: resolvePublicUrl('/models/skeletal.glb'),
    statusNote: 'Full 3D Z-Anatomy multi-mesh osteology & joints active.'
  },
  {
    id: 'muscular',
    label: 'Muscular',
    shortLabel: 'Muscle',
    swatch: 'bg-rose-600',
    colorHex: 0xe11d48,
    summary: 'Superficial and deep muscles, compartments, origins, insertions, and joint actions.',
    hasLocalPlate: true,
    localPlateKind: 'full_body_3d',
    anteriorPlate: 'muscular_anterior',
    posteriorPlate: 'muscular_posterior',
    expectedGlbPath: resolvePublicUrl('/models/muscular.glb'),
    statusNote: 'Full 3D Z-Anatomy multi-mesh myology active.'
  },
  {
    id: 'nervous',
    label: 'Nervous',
    shortLabel: 'Nerves',
    swatch: 'bg-yellow-500',
    colorHex: 0xeab308,
    summary: 'Brain, spinal cord, cranial nerves, brachial/lumbar/sacral plexuses, and peripheral nerves.',
    hasLocalPlate: true,
    localPlateKind: 'full_body_3d',
    anteriorPlate: 'nervous_anterior',
    posteriorPlate: 'nervous_posterior',
    expectedGlbPath: resolvePublicUrl('/models/nervous.glb'),
    statusNote: 'Full 3D Z-Anatomy brain, spinal & peripheral nerves active.'
  },
  {
    id: 'cardiovascular',
    label: 'Cardiovascular',
    shortLabel: 'Vessels',
    swatch: 'bg-red-600',
    colorHex: 0xdc2626,
    summary: 'Heart, aorta, venae cavae, coronary circulation, and major arterial/venous trees.',
    hasLocalPlate: true,
    localPlateKind: 'full_body_3d',
    anteriorPlate: 'cardiovascular_anterior',
    posteriorPlate: 'cardiovascular_posterior',
    expectedGlbPath: resolvePublicUrl('/models/cardiovascular.glb'),
    statusNote: 'Full 3D Z-Anatomy heart, arteries & veins active.'
  },
  {
    id: 'respiratory',
    label: 'Respiratory',
    shortLabel: 'Lungs',
    swatch: 'bg-sky-500',
    colorHex: 0x0ea5e9,
    summary: 'Larynx, trachea, bronchi, pulmonary lobes, pleura, and pharynx.',
    hasLocalPlate: true,
    localPlateKind: 'regional_3d',
    anteriorPlate: 'lungs_thorax',
    expectedGlbPath: resolvePublicUrl('/models/visceral.glb'),
    statusNote: 'Full 3D Z-Anatomy airways & lungs active.'
  },
  {
    id: 'digestive',
    label: 'Digestive',
    shortLabel: 'GI',
    swatch: 'bg-emerald-500',
    colorHex: 0x10b981,
    summary: 'Esophagus, stomach, liver segments, gallbladder, pancreas, small & large intestines.',
    hasLocalPlate: true,
    expectedGlbPath: resolvePublicUrl('/models/visceral.glb'),
    statusNote: 'Full 3D Z-Anatomy GI tract & hepatobiliary organs active.'
  },
  {
    id: 'urinary',
    label: 'Urinary',
    shortLabel: 'Renal',
    swatch: 'bg-cyan-500',
    colorHex: 0x06b6d4,
    summary: 'Kidneys, renal pelvis, ureters, urinary bladder, and urethra.',
    hasLocalPlate: true,
    expectedGlbPath: resolvePublicUrl('/models/visceral.glb'),
    statusNote: 'Full 3D Z-Anatomy renal & urinary organs active.'
  },
  {
    id: 'reproductive',
    label: 'Reproductive',
    shortLabel: 'Repro',
    swatch: 'bg-fuchsia-500',
    colorHex: 0xd946ef,
    summary: 'Prostate, testes, epididymis, ductus deferens, seminal glands, and pelvic structures.',
    hasLocalPlate: true,
    expectedGlbPath: resolvePublicUrl('/models/visceral.glb'),
    statusNote: 'Full 3D Z-Anatomy reproductive organs active.'
  },
  {
    id: 'lymphatic',
    label: 'Lymphatic',
    shortLabel: 'Lymph',
    swatch: 'bg-lime-500',
    colorHex: 0x84cc16,
    summary: 'Thymus, thoracic duct, cisterna chyli, and regional lymph node chains.',
    hasLocalPlate: true,
    expectedGlbPath: resolvePublicUrl('/models/lymphatic.glb'),
    statusNote: 'Full 3D Z-Anatomy lymphatic trunks & node basins active.'
  },
  {
    id: 'endocrine',
    label: 'Endocrine',
    shortLabel: 'Endo',
    swatch: 'bg-violet-500',
    colorHex: 0x8b5cf6,
    summary: 'Pituitary, pineal, thyroid, parathyroid, adrenal glands, and pancreas.',
    hasLocalPlate: true,
    expectedGlbPath: resolvePublicUrl('/models/visceral.glb'),
    statusNote: 'Full 3D Z-Anatomy endocrine glands active.'
  }
];

export interface VivaPrompt {
  question: string;
  modelAnswer: string;
}

export interface LabStructure {
  id: string;
  name: string;
  system: LabSystemId;
  region: AtlasRegion | 'Abdomen & Pelvis' | 'Thorax';
  depth: AnatomicalDepth;
  plateKey?: AtlasPlateKey;
  pin?: { x: number; y: number };
  /** Candidate mesh names used to bind automatically inside loaded GLB/glTF anatomical models */
  meshKeywords: string[];
  definition: string;
  location: string;
  relations: string;
  structureComponents: string;
  origin?: string;
  insertion?: string;
  functionText: string;
  bloodSupply: string;
  nerveSupply: string;
  clinicalAnatomy: string;
  clinicalCorrelations: string;
  examPoints: string[];
  vivaPrompts: VivaPrompt[];
  neighbourIds: string[];
}

export interface RequiredGlbAssetSpec {
  file: string;
  system: LabSystemId;
  requiredMeshes: string[];
  recommendedSource: string;
}

export const REQUIRED_GLB_ASSETS: RequiredGlbAssetSpec[] = [
  {
    file: resolvePublicUrl('/models/human_body_complete.glb'),
    system: 'skeletal',
    requiredMeshes: ['Named anatomical meshes across all 10 systems (single unified scene preferred)'],
    recommendedSource: 'Z-Anatomy (Blender CC BY-SA) or BodyParts3D (CC BY-SA 2.1 JP)'
  },
  {
    file: resolvePublicUrl('/models/skeletal.glb'),
    system: 'skeletal',
    requiredMeshes: ['skull', 'mandible', 'cervical_vertebrae', 'thoracic_cage', 'clavicle', 'scapula', 'humerus', 'radius', 'ulna', 'pelvis', 'femur', 'tibia', 'fibula'],
    recommendedSource: 'BodyParts3D / Z-Anatomy osteology collection'
  },
  {
    file: resolvePublicUrl('/models/muscular.glb'),
    system: 'muscular',
    requiredMeshes: ['scm', 'deltoid', 'pectoralis_major', 'biceps_brachii', 'triceps_brachii', 'rectus_abdominis', 'gluteus_maximus', 'quadriceps', 'gastrocnemius'],
    recommendedSource: 'Z-Anatomy superficial & deep myology layers'
  },
  {
    file: resolvePublicUrl('/models/nervous.glb'),
    system: 'nervous',
    requiredMeshes: ['brain', 'cerebellum', 'brainstem', 'spinal_cord', 'brachial_plexus', 'median_nerve', 'ulnar_nerve', 'radial_nerve', 'sciatic_nerve', 'femoral_nerve'],
    recommendedSource: 'Z-Anatomy neuroanatomy export'
  },
  {
    file: resolvePublicUrl('/models/cardiovascular.glb'),
    system: 'cardiovascular',
    requiredMeshes: ['heart', 'aortic_arch', 'descending_aorta', 'superior_vena_cava', 'inferior_vena_cava', 'brachial_artery', 'femoral_artery', 'carotid_artery'],
    recommendedSource: 'BodyParts3D / Open Anatomy Project'
  },
  {
    file: resolvePublicUrl('/models/respiratory.glb'),
    system: 'respiratory',
    requiredMeshes: ['larynx', 'trachea', 'right_lung', 'left_lung', 'bronchial_tree', 'diaphragm'],
    recommendedSource: 'BodyParts3D respiratory collection'
  },
  {
    file: resolvePublicUrl('/models/digestive.glb'),
    system: 'digestive',
    requiredMeshes: ['esophagus', 'stomach', 'liver', 'gallbladder', 'pancreas', 'duodenum', 'small_intestine', 'colon'],
    recommendedSource: 'BodyParts3D / Z-Anatomy splanchnology'
  },
  {
    file: resolvePublicUrl('/models/urinary.glb'),
    system: 'urinary',
    requiredMeshes: ['right_kidney', 'left_kidney', 'right_ureter', 'left_ureter', 'urinary_bladder', 'urethra'],
    recommendedSource: 'BodyParts3D urogenital collection'
  },
  {
    file: resolvePublicUrl('/models/reproductive.glb'),
    system: 'reproductive',
    requiredMeshes: ['uterus', 'ovary', 'fallopian_tube', 'prostate', 'testis', 'ductus_deferens'],
    recommendedSource: 'BodyParts3D / Z-Anatomy pelvis'
  },
  {
    file: resolvePublicUrl('/models/lymphatic.glb'),
    system: 'lymphatic',
    requiredMeshes: ['spleen', 'thymus', 'thoracic_duct', 'cervical_nodes', 'axillary_nodes', 'inguinal_nodes'],
    recommendedSource: 'Z-Anatomy lymphatic module'
  },
  {
    file: resolvePublicUrl('/models/endocrine.glb'),
    system: 'endocrine',
    requiredMeshes: ['pituitary_gland', 'thyroid_gland', 'parathyroid_glands', 'adrenal_glands', 'endocrine_pancreas'],
    recommendedSource: 'BodyParts3D endocrine glands'
  }
];

function slugifyKeywords(name: string): string[] {
  const clean = name.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  const parts = clean.split(/\s+/).filter(Boolean);
  const joined = parts.join('_');
  const firstTwo = parts.slice(0, 2).join('_');
  return Array.from(new Set([joined, firstTwo, parts[0]].filter(x => x && x.length >= 3)));
}

function inferDepth(s: AtlasStructure3D): AnatomicalDepth {
  if (s.system === 'muscular') {
    const n = s.name.toLowerCase();
    return n.includes('deep') || n.includes('psoas') || n.includes('piriformis') || n.includes('supinator')
      ? 'deep'
      : 'superficial';
  }
  return s.system === 'cardiovascular' && s.name.toLowerCase().includes('heart') ? 'visceral' : 'deep';
}

function enrichExistingStructure(s: AtlasStructure3D): LabStructure {
  const baseName = s.name.replace(/\s*\(.*?\)\s*/g, '').trim();
  const isMuscle = s.system === 'muscular';
  const examPts: string[] = [
    `Primary innervation/roots: ${s.innervationOrRoots}.`,
    `Key blood supply: ${s.bloodSupply}.`,
    s.lesionTest ? `Bedside test: ${s.lesionTest}` : `High-yield region: ${s.region}.`
  ];
  return {
    id: s.id,
    name: s.name,
    system: s.system as LabSystemId,
    region: s.region,
    depth: inferDepth(s),
    plateKey: s.plateKey,
    pin: s.pin,
    meshKeywords: slugifyKeywords(baseName),
    definition: `${s.name} is a key anatomical structure of the ${s.system} system located in the ${s.region.toLowerCase()}.`,
    location: s.originOrLocation || `${s.region} compartment.`,
    relations: s.insertionOrRelations || `Closely related to neighbouring neurovascular bundles in the ${s.region}.`,
    structureComponents: isMuscle
      ? `Striated skeletal muscle belly with proximal/distal tendinous attachments.`
      : s.system === 'skeletal'
      ? `Cortical outer shell surrounding trabecular (cancellous) bone and marrow cavity.`
      : s.system === 'nervous'
      ? `Myelinated and unmyelinated axons bundled into fascicles inside epineurium / meninges.`
      : `Layered muscular/elastic wall lined internally by endothelium (tunica intima).`,
    origin: isMuscle ? s.originOrLocation : undefined,
    insertion: isMuscle ? s.insertionOrRelations : undefined,
    functionText: s.actionOrFunction,
    bloodSupply: s.bloodSupply,
    nerveSupply: s.innervationOrRoots,
    clinicalAnatomy: s.lesionTest || `Essential surgical and surface anatomy landmark within the ${s.region}.`,
    clinicalCorrelations: s.clinicalCorrelation,
    examPoints: examPts,
    vivaPrompts: [
      {
        question: `Describe the nerve supply, blood supply, and primary function of the ${baseName}.`,
        modelAnswer: `Nerve/Roots: ${s.innervationOrRoots}. Blood supply: ${s.bloodSupply}. Function: ${s.actionOrFunction}.`
      },
      {
        question: `What clinical deficit or pathology occurs when the ${baseName} is injured or compromised?`,
        modelAnswer: s.clinicalCorrelation
      }
    ],
    neighbourIds: []
  };
}

// Detailed MBBS entries for the 6 visceral/systemic systems (Respiratory, Digestive, Urinary, Reproductive, Lymphatic, Endocrine)
const VISCERAL_AND_SPECIAL_STRUCTURES: LabStructure[] = [
  // RESPIRATORY (mapped to real regional lungs_thorax.jpg plate!)
  {
    id: 'resp-trachea',
    name: 'Trachea & Carina',
    system: 'respiratory',
    region: 'Thorax',
    depth: 'visceral',
    plateKey: 'lungs_thorax',
    pin: { x: 50, y: 24 },
    meshKeywords: ['trachea', 'carina', 'windpipe'],
    definition: 'A fibrocartilaginous conducting airway extending from the cricoid cartilage (C6) to the carina (T4/T5 sternal angle).',
    location: 'Anterior to the esophagus in the inferior neck and superior mediastinum.',
    relations: 'Anterior: thyroid isthmus (rings 2–4), brachiocephalic trunk, left brachiocephalic vein. Posterior: esophagus. Lateral: common carotid arteries, recurrent laryngeal nerves.',
    structureComponents: '16–20 C-shaped hyaline cartilage rings connected posteriorly by trachealis smooth muscle; pseudostratified ciliated columnar epithelium.',
    functionText: 'Conducts, warms, humidifies, and clears inspired air via the mucociliary escalator.',
    bloodSupply: 'Inferior thyroid arteries (superiorly) and bronchial arteries (inferiorly).',
    nerveSupply: 'Vagus nerve (CN X) parasympathetic + recurrent laryngeal nerves (sensory below vocal folds).',
    clinicalAnatomy: 'At the carina, the right main bronchus is wider, shorter, and more vertical than the left.',
    clinicalCorrelations: 'Aspirated foreign bodies lodge preferentially in the right main bronchus. Emergency tracheostomy is performed between rings 2–4.',
    examPoints: [
      'Begins at C6 (cricoid) and bifurcates at T4/T5 (sternal angle of Louis).',
      'Carina irritation triggers the strongest cough reflex in the body.'
    ],
    vivaPrompts: [
      {
        question: 'At what vertebral level does the trachea bifurcate, and why do foreign bodies usually enter the right bronchus?',
        modelAnswer: 'It bifurcates at T4/T5 (sternal angle). The right main bronchus is wider, shorter, and more vertical than the left.'
      }
    ],
    neighbourIds: ['resp-right-lung', 'resp-left-lung', 'endo-thyroid']
  },
  {
    id: 'resp-right-lung',
    name: 'Right Lung (3 Lobes)',
    system: 'respiratory',
    region: 'Thorax',
    depth: 'visceral',
    plateKey: 'lungs_thorax',
    pin: { x: 35, y: 52 },
    meshKeywords: ['right_lung', 'lung_r', 'lung_right'],
    definition: 'The larger, heavier, slightly shorter of the two spongy paired respiratory organs.',
    location: 'Right pleural cavity occupying the right hemithorax above the right hemidiaphragm.',
    relations: 'Mediastinal surface contacts right atrium, SVC, IVC, azygos arch, and esophagus. Inferiorly sits over the right lobe of the liver.',
    structureComponents: 'Superior, middle, and inferior lobes separated by oblique and horizontal fissures; 10 bronchopulmonary segments.',
    functionText: 'Alveolar-capillary gas exchange (O₂ uptake, CO₂ elimination) and pulmonary surfactant production.',
    bloodSupply: 'Functional: right pulmonary artery. Nutritive: single right bronchial artery (from 3rd posterior intercostal).',
    nerveSupply: 'Pulmonary plexus (CN X parasympathetic bronchoconstriction; T2–T5 sympathetic bronchodilation).',
    clinicalAnatomy: 'At the right hilum, the eparterial bronchus lies superior to the pulmonary artery (RALS mnemonic).',
    clinicalCorrelations: 'Middle lobe syndrome from enlarged peribronchial lymph nodes; pleural effusion blunts the right costodiaphragmatic recess first.',
    examPoints: [
      '3 lobes, 2 fissures (horizontal + oblique), 10 bronchopulmonary segments.',
      'RALS: Right Anterior to bronchus is pulmonary artery — bronchus is most superior.'
    ],
    vivaPrompts: [
      {
        question: 'Compare the hilar arrangement of the right and left lungs.',
        modelAnswer: 'Right lung (RALS): pulmonary artery lies anterior to the bronchus. Left lung: pulmonary artery lies superior to the left main bronchus.'
      }
    ],
    neighbourIds: ['resp-trachea', 'resp-diaphragm', 'resp-left-lung']
  },
  {
    id: 'resp-left-lung',
    name: 'Left Lung & Lingula',
    system: 'respiratory',
    region: 'Thorax',
    depth: 'visceral',
    plateKey: 'lungs_thorax',
    pin: { x: 65, y: 52 },
    meshKeywords: ['left_lung', 'lung_l', 'lung_left', 'lingula'],
    definition: 'The narrower, slightly longer paired respiratory organ shaped to accommodate the heart.',
    location: 'Left pleural cavity.',
    relations: 'Cardiac notch and lingula embrace the left ventricle/pericardium; descending thoracic aorta grooves its posterior mediastinal surface.',
    structureComponents: 'Superior and inferior lobes separated by a single oblique fissure; lingula is the homolog of the right middle lobe.',
    functionText: 'Gas exchange across type I pneumocytes and blood-air barrier.',
    bloodSupply: 'Left pulmonary artery; two left bronchial arteries arising directly from descending thoracic aorta.',
    nerveSupply: 'Left pulmonary plexus (CN X & sympathetic trunk T2–T5).',
    clinicalAnatomy: 'Left cardiac notch exposes the anterior pericardium at the 4th–5th left intercostal spaces (pericardiocentesis / chest tube safety landmark).',
    clinicalCorrelations: 'Left-sided pleural tap must stay superior to the rib margin to spare the intercostal VAN bundle.',
    examPoints: [
      '2 lobes, 1 oblique fissure, cardiac notch & lingula.',
      'Pulmonary artery sits superior to the left main bronchus at the hilum.'
    ],
    vivaPrompts: [
      {
        question: 'What is the lingula and where is it located?',
        modelAnswer: 'A tongue-like projection of the inferior part of the left superior lobe, homologous to the right middle lobe.'
      }
    ],
    neighbourIds: ['resp-trachea', 'resp-right-lung', 'resp-diaphragm']
  },
  {
    id: 'resp-diaphragm',
    name: 'Thoracic Diaphragm',
    system: 'respiratory',
    region: 'Thorax',
    depth: 'visceral',
    plateKey: 'lungs_thorax',
    pin: { x: 50, y: 78 },
    meshKeywords: ['diaphragm'],
    definition: 'Dome-shaped fibromuscular partition separating the thoracic and abdominal cavities.',
    location: 'Forms the floor of the thorax and roof of the abdomen.',
    relations: 'Superior: pericardium, diaphragmatic pleura, lung bases. Inferior: liver, fundus of stomach, spleen, kidneys.',
    structureComponents: 'Sternal, costal, and lumbar muscular parts converging onto the central tendon; 3 major apertures (T8 IVC, T10 esophagus, T12 aorta).',
    functionText: 'Primary muscle of quiet inspiration (accounts for ~75% of tidal volume change).',
    bloodSupply: 'Pericardiacophrenic, musculophrenic, superior & inferior phrenic arteries.',
    nerveSupply: 'Phrenic nerve (C3, C4, C5 — "keeps the diaphragm alive").',
    clinicalAnatomy: 'T8 = IVC + right phrenic; T10 = Esophagus + vagal trunks; T12 = Aorta + thoracic duct + azygos vein.',
    clinicalCorrelations: 'Phrenic irritation causes referred pain to the C4 shoulder tip (Kehr sign in splenic rupture).',
    examPoints: [
      'Remember "I 8 10 Eggs At 12" for the three diaphragmatic apertures.',
      'Right dome sits slightly higher than left dome due to the liver.'
    ],
    vivaPrompts: [
      {
        question: 'Name the three major openings of the diaphragm and their vertebral levels.',
        modelAnswer: 'IVC hiatus at T8, esophageal hiatus at T10, and aortic hiatus at T12.'
      }
    ],
    neighbourIds: ['resp-right-lung', 'resp-left-lung', 'dig-liver', 'dig-stomach']
  },
  // DIGESTIVE
  {
    id: 'dig-stomach',
    name: 'Stomach',
    system: 'digestive',
    region: 'Abdomen & Pelvis',
    depth: 'visceral',
    meshKeywords: ['stomach', 'gaster'],
    definition: 'J-shaped dilated muscular reservoir of the foregut connecting the esophagus to the duodenum.',
    location: 'Epigastric, umbilical, and left hypochondriac regions.',
    relations: 'Anterior: liver, diaphragm, anterior abdominal wall. Posterior (stomach bed): pancreas, spleen, left kidney/adrenal, splenic artery.',
    structureComponents: 'Cardia, fundus, body, pyloric antrum, pyloric canal, and pyloric sphincter; rugae and 3 smooth muscle layers (oblique, circular, longitudinal).',
    functionText: 'Mechanical churning, HCl/pepsinogen secretion, intrinsic factor production (vitamin B12), and regulated gastric emptying.',
    bloodSupply: 'Celiac trunk: left/right gastric (lesser curvature), left/right gastroepiploic (greater curvature), short gastrics (fundus).',
    nerveSupply: 'Anterior/posterior vagal trunks (CN X) & greater splanchnic sympathetic fibers (T5–T9).',
    clinicalAnatomy: 'Posterior gastric ulcer can erode through the stomach bed into the splenic artery causing massive hemorrhage.',
    clinicalCorrelations: 'Congenital hypertrophic pyloric stenosis presents with projectile non-bilious vomiting and olive-shaped mass in infants.',
    examPoints: [
      'Three muscle layers (adds inner oblique layer for churning).',
      'Perforated duodenal ulcer is commonly anterior; bleeding duodenal ulcer erodes the gastroduodenal artery posteriorly.'
    ],
    vivaPrompts: [
      {
        question: 'Which vessel is at risk in a bleeding posterior gastric ulcer versus a posterior duodenal ulcer?',
        modelAnswer: 'Posterior gastric ulcer: splenic artery. Posterior duodenal ulcer: gastroduodenal artery.'
      }
    ],
    neighbourIds: ['dig-liver', 'dig-pancreas', 'lymph-spleen', 'resp-diaphragm']
  },
  {
    id: 'dig-liver',
    name: 'Liver (Hepar)',
    system: 'digestive',
    region: 'Abdomen & Pelvis',
    depth: 'visceral',
    meshKeywords: ['liver', 'hepar'],
    definition: 'The largest internal solid organ and gland (~1.5 kg), central to metabolic homeostasis and bile synthesis.',
    location: 'Right hypochondriac and epigastric regions under the right hemidiaphragm.',
    relations: 'Diaphragmatic surface contacts diaphragm/pleura; visceral surface contacts gallbladder, duodenum, hepatic flexure, stomach, right kidney.',
    structureComponents: 'Anatomical right, left, caudate, and quadrate lobes; 8 functional Couinaud segments organized around portal triads.',
    functionText: 'Bile production, gluconeogenesis, glycogen storage, plasma protein synthesis, urea cycle, and detoxification.',
    bloodSupply: 'Dual supply: ~75% portal vein (nutrient-rich), ~25% hepatic artery proper (oxygen-rich); drains via hepatic veins to IVC.',
    nerveSupply: 'Hepatic plexus (CN X parasympathetic & T7–T9 sympathetic via celiac plexus).',
    clinicalAnatomy: 'Hepatoduodenal ligament contains the portal triad (bile duct right, hepatic artery left, portal vein posterior). Pringle maneuver clamps this edge.',
    clinicalCorrelations: 'Portal hypertension produces portosystemic anastomoses (esophageal varices, caput medusae, hemorrhoids).',
    examPoints: [
      'Pringle maneuver compresses the hepatoduodenal ligament at the epiploic foramen of Winslow.',
      'Dual blood supply makes hepatic infarction rare.'
    ],
    vivaPrompts: [
      {
        question: 'Name the three structures inside the free edge of the lesser omentum and their relative positions.',
        modelAnswer: 'Common bile duct (anterior right), hepatic artery proper (anterior left), and portal vein (posterior).'
      }
    ],
    neighbourIds: ['dig-gallbladder', 'dig-stomach', 'dig-pancreas', 'resp-diaphragm']
  },
  {
    id: 'dig-gallbladder',
    name: 'Gallbladder & Biliary Tree',
    system: 'digestive',
    region: 'Abdomen & Pelvis',
    depth: 'visceral',
    meshKeywords: ['gallbladder', 'gall_bladder', 'biliary'],
    definition: 'Pear-shaped fibromuscular sac that stores and concentrates hepatic bile.',
    location: 'Gallbladder fossa on the visceral surface of the liver; fundus projects at right 9th costal cartilage (midclavicular line).',
    relations: 'Posterior: transverse colon and superior (1st) part of duodenum.',
    structureComponents: 'Fundus, body, neck (Hartmann pouch), and cystic duct with spiral valve of Heister.',
    functionText: 'Concentrates bile and contracts in response to CCK after fatty meals.',
    bloodSupply: 'Cystic artery (usually from right hepatic artery inside Calot triangle).',
    nerveSupply: 'Celiac plexus (sympathetic) and vagus nerve (parasympathetic).',
    clinicalAnatomy: 'Calot (cystohepatic) triangle: bounded by cystic duct, common hepatic duct, and inferior liver border — contains the cystic artery.',
    clinicalCorrelations: 'Murphy sign (inspiratory arrest on RUQ palpation) indicates acute cholecystitis; gallstones can erode into duodenum causing gallstone ileus.',
    examPoints: [
      'Fundus surface marking: tip of right 9th costal cartilage along midclavicular line.',
      'Identify the cystic artery inside Calot triangle before ligation.'
    ],
    vivaPrompts: [
      {
        question: 'Define the boundaries and main content of Calot triangle.',
        modelAnswer: 'Medially: common hepatic duct; inferiorly: cystic duct; superiorly: inferior surface of liver. Content: cystic artery (and Lund node).'
      }
    ],
    neighbourIds: ['dig-liver', 'dig-pancreas']
  },
  {
    id: 'dig-pancreas',
    name: 'Pancreas',
    system: 'digestive',
    region: 'Abdomen & Pelvis',
    depth: 'visceral',
    meshKeywords: ['pancreas'],
    definition: 'Secondarily retroperitoneal mixed exocrine-endocrine gland spanning transversely across L1–L2.',
    location: 'Epigastric and left hypochondriac regions posterior to stomach (lesser sac floor).',
    relations: 'Head nestled inside the C-loop of duodenum; neck overlies SMV/portal vein confluence; tail sits inside splenorenal ligament.',
    structureComponents: 'Head, uncinate process, neck, body, tail; main pancreatic duct (Wirsung) & accessory duct (Santorini).',
    functionText: 'Exocrine: digestive enzymes & HCO₃⁻. Endocrine: insulin, glucagon, somatostatin (islets of Langerhans).',
    bloodSupply: 'Superior/inferior pancreaticoduodenal arteries (head) and splenic artery branches (body/tail).',
    nerveSupply: 'Celiac & superior mesenteric plexuses (CN X & splanchnic nerves).',
    clinicalAnatomy: 'Main pancreatic duct joins CBD at the hepatopancreatic ampulla of Vater, opening on the major duodenal papilla (D2).',
    clinicalCorrelations: 'Pancreatic head carcinoma causes painless obstructive jaundice (Courvoisier law); pancreatitis radiates straight to the back.',
    examPoints: [
      'All retroperitoneal EXCEPT the tail (intraperitoneal inside splenorenal ligament).',
      'Uncinate process lies posterior to the SMA/SMV.'
    ],
    vivaPrompts: [
      {
        question: 'Why does carcinoma of the head of pancreas cause painless obstructive jaundice?',
        modelAnswer: 'It compresses the distal common bile duct passing through/behind the pancreatic head, leading to a dilated palpable gallbladder (Courvoisier law).'
      }
    ],
    neighbourIds: ['dig-stomach', 'dig-liver', 'lymph-spleen', 'endo-adrenal']
  },
  // URINARY
  {
    id: 'uri-kidney',
    name: 'Kidney & Renal Hilum',
    system: 'urinary',
    region: 'Abdomen & Pelvis',
    depth: 'visceral',
    meshKeywords: ['kidney', 'right_kidney', 'left_kidney', 'renal'],
    definition: 'Paired bean-shaped retroperitoneal organs responsible for blood filtration, fluid/electrolyte balance, and hormone secretion.',
    location: 'Posterior abdominal wall at T12–L3; right kidney sits 1–2 cm lower due to the liver.',
    relations: 'Anterior right: liver, duodenum (D2), hepatic flexure. Anterior left: stomach, spleen, pancreas tail, jejunum, splenic flexure. Posterior: diaphragm, psoas major, quadratus lumborum, 11th/12th ribs.',
    structureComponents: 'Renal cortex, medulla (pyramids), minor/major calyces, renal pelvis; wrapped in fibrous capsule, perirenal fat, Gerota fascia, pararenal fat.',
    functionText: 'GFR filtration, tubular reabsorption/secretion, acid-base control, erythropoietin, renin, and calcitriol activation.',
    bloodSupply: 'Renal arteries directly off abdominal aorta (L1/L2); renal veins to IVC (left renal vein crosses anterior to aorta, under SMA).',
    nerveSupply: 'Renal plexus (T10–L1 sympathetic via splanchnic nerves).',
    clinicalAnatomy: 'Hilum order from anterior to posterior: Vein — Artery — Pelvis (VAP).',
    clinicalCorrelations: 'Nutcracker syndrome compresses the left renal vein between the SMA and abdominal aorta → left varicocele and hematuria.',
    examPoints: [
      'Hilum order (A→P): Renal Vein, Renal Artery, Renal Pelvis.',
      'Left gonadal vein drains into the left renal vein (explaining why varicoceles are far more common on the left).'
    ],
    vivaPrompts: [
      {
        question: 'Explain why a left renal cell carcinoma can cause a sudden left-sided varicocele.',
        modelAnswer: 'Tumor thrombus in the left renal vein blocks the left testicular vein, which drains directly into the left renal vein at a 90° angle.'
      }
    ],
    neighbourIds: ['uri-ureter', 'uri-bladder', 'endo-adrenal']
  },
  {
    id: 'uri-ureter',
    name: 'Ureter',
    system: 'urinary',
    region: 'Abdomen & Pelvis',
    depth: 'visceral',
    meshKeywords: ['ureter', 'right_ureter', 'left_ureter'],
    definition: 'Muscular retroperitoneal tube (~25–30 cm) conveying urine by peristalsis from renal pelvis to urinary bladder.',
    location: 'Descends anterior to psoas major, crosses pelvic brim at common iliac bifurcation, enters bladder posterolaterally.',
    relations: 'In females: passes UNDER the uterine artery ("water under the bridge"). In males: passes under the ductus deferens.',
    structureComponents: 'Transitional epithelium (urothelium), smooth muscle layers, adventitia; 3 anatomical constrictions.',
    functionText: 'Unidirectional peristaltic transport of urine with oblique intramural anti-reflux valve at bladder wall.',
    bloodSupply: 'Segmental branches from renal, gonadal, abdominal aorta, common/internal iliac, and vesical arteries.',
    nerveSupply: 'Renal, aortic, and hypogastric plexuses (L1–L2 pain referral: "loin to groin").',
    clinicalAnatomy: 'Three narrowest sites for renal stones: pelviureteric junction (PUJ), pelvic brim (iliac crossing), and vesicoureteric junction (VUJ).',
    clinicalCorrelations: 'Ureter is vulnerable during hysterectomy when ligating the uterine artery.',
    examPoints: [
      '"Water under the bridge" — ureter runs inferior to the uterine artery.',
      '3 stone impaction sites: PUJ, pelvic brim, VUJ.'
    ],
    vivaPrompts: [
      {
        question: 'Name the three physiological constrictions of the ureter where calculi commonly lodge.',
        modelAnswer: 'Ureteropelvic junction, crossing the pelvic brim over the common iliac bifurcation, and the ureterovesical junction (intramural part).'
      }
    ],
    neighbourIds: ['uri-kidney', 'uri-bladder', 'repro-uterus']
  },
  {
    id: 'uri-bladder',
    name: 'Urinary Bladder & Trigone',
    system: 'urinary',
    region: 'Abdomen & Pelvis',
    depth: 'visceral',
    meshKeywords: ['urinary_bladder', 'bladder'],
    definition: 'Hollow distensible muscular organ acting as a temporary urine reservoir.',
    location: 'True pelvis posterior to pubic symphysis; rises into abdomen when distended (allows suprapubic aspiration).',
    relations: 'Posterior: rectum/seminal vesicles (male); uterus/vagina (female).',
    structureComponents: 'Detrusor smooth muscle, folded urothelial mucosa, smooth triangular trigone between the two ureteric orifices and internal urethral orifice.',
    functionText: 'Low-pressure urine storage and coordinated voluntary micturition.',
    bloodSupply: 'Superior and inferior vesical (or vaginal) arteries from internal iliac artery.',
    nerveSupply: 'Parasympathetic S2–S4 (pelvic splanchnics: detrusor contraction); Sympathetic T11–L2 (relaxation + internal sphincter contraction); Pudendal S2–S4 (external sphincter).',
    clinicalAnatomy: 'Trigone derives from mesonephric duct (mesoderm), remaining smooth even when empty.',
    clinicalCorrelations: 'Extraperitoneal bladder rupture occurs in pelvic fractures; intraperitoneal rupture involves the dome into the peritoneal cavity.',
    examPoints: [
      'Pontine micturition center coordinates detrusor contraction with sphincter relaxation.',
      'S2, S3, S4 keeps the pee off the floor (pudendal nerve + pelvic splanchnics).'
    ],
    vivaPrompts: [
      {
        question: 'What is the embryological origin of the bladder trigone?',
        modelAnswer: 'It arises from the caudal mesonephric (Wolffian) ducts (intermediate mesoderm), unlike the rest of the bladder (urogenital sinus endoderm).'
      }
    ],
    neighbourIds: ['uri-ureter', 'repro-prostate', 'repro-uterus']
  },
  // REPRODUCTIVE
  {
    id: 'repro-uterus',
    name: 'Uterus, Ovary & Broad Ligament',
    system: 'reproductive',
    region: 'Abdomen & Pelvis',
    depth: 'visceral',
    meshKeywords: ['uterus', 'ovary', 'fallopian_tube', 'cervix'],
    definition: 'Thick-walled fibromuscular female pelvic organ for implantation, fetal growth, and childbirth.',
    location: 'True pelvis between urinary bladder (anterior) and rectum (posterior); normally anteverted and anteflexed.',
    relations: 'Lateral: broad ligament, uterine artery crossing superior to ureter, cardinal/uterosacral ligaments.',
    structureComponents: 'Fundus, body, isthmus, cervix (supravaginal/vaginal), endometrium, myometrium, perimetrium; paired fallopian tubes & ovaries.',
    functionText: 'Cyclic endometrial preparation, implantation site, gestation, and parturition.',
    bloodSupply: 'Uterine artery (internal iliac) anastomosing with ovarian artery (abdominal aorta).',
    nerveSupply: 'Uterovaginal plexus (T12–L1 sympathetic pain from body; S2–S4 parasympathetic pain from cervix).',
    clinicalAnatomy: 'Uterine artery crosses OVER the ureter 2 cm lateral to the cervix.',
    clinicalCorrelations: 'Ectopic pregnancy implants most commonly in the ampulla of the fallopian tube; cervical cancer spreads first to obturator/internal iliac nodes.',
    examPoints: [
      'Normal position: anteverted (cervix-to-vagina) and anteflexed (body-to-cervix).',
      'Lymph drainage: fundus → para-aortic nodes; body/cervix → internal/external iliac & obturator.'
    ],
    vivaPrompts: [
      {
        question: 'State the lymphatic drainage of the uterine fundus versus the cervix.',
        modelAnswer: 'Fundus drains along ovarian vessels to para-aortic nodes; body and cervix drain mainly to internal/external iliac and obturator nodes.'
      }
    ],
    neighbourIds: ['uri-ureter', 'uri-bladder']
  },
  {
    id: 'repro-prostate',
    name: 'Prostate & Testis (Male Pelvis)',
    system: 'reproductive',
    region: 'Abdomen & Pelvis',
    depth: 'visceral',
    meshKeywords: ['prostate', 'testis', 'ductus_deferens'],
    definition: 'Walnut-sized fibromuscular accessory gland encircling the prostatic urethra plus paired gonads.',
    location: 'Prostate sits inferior to bladder neck and anterior to rectum (palpable on DRE).',
    relations: 'Posterior: rectum (separated by Denonvilliers fascia). Contains ejaculatory ducts & prostatic utricle.',
    structureComponents: 'Transition zone (BPH), peripheral zone (carcinoma), central zone; anterior fibromuscular stroma.',
    functionText: 'Secretes alkaline, PSA-rich fluid forming ~30% of semen volume.',
    bloodSupply: 'Inferior vesical, middle rectal, and internal pudendal arteries; drains to prostatic venous plexus → Batson vertebral plexus.',
    nerveSupply: 'Inferior hypogastric (pelvic) plexus; cavernous nerves run posterolaterally.',
    clinicalAnatomy: 'Posterior peripheral zone is easily palpated on digital rectal exam.',
    clinicalCorrelations: 'BPH enlarges the transition zone (urinary obstruction); prostate adenocarcinoma arises in the peripheral zone and metastasizes to lumbar spine via Batson valveless veins.',
    examPoints: [
      'BPH = Transition zone; Carcinoma = Peripheral zone.',
      'Batson venous plexus explains osteoblastic lumbar spine metastases.'
    ],
    vivaPrompts: [
      {
        question: 'By what venous route does prostate cancer spread early to the lumbar vertebrae?',
        modelAnswer: 'Via the valveless internal vertebral venous plexus of Batson communicating with the prostatic venous plexus.'
      }
    ],
    neighbourIds: ['uri-bladder']
  },
  // LYMPHATIC
  {
    id: 'lymph-spleen',
    name: 'Spleen (Lien)',
    system: 'lymphatic',
    region: 'Abdomen & Pelvis',
    depth: 'visceral',
    meshKeywords: ['spleen', 'lien'],
    definition: 'Largest secondary lymphoid organ, filtering blood and removing senescent erythrocytes.',
    location: 'Left hypochondriac region tucked beneath left ribs 9–11 (axis along 10th rib).',
    relations: 'Protected by left 9th–11th ribs; contacts stomach (gastrosplenic), left kidney (splenorenal), diaphragm, and left colic flexure.',
    structureComponents: 'Thin fibrous capsule, trabeculae, white pulp (lymphocytes/immune response), red pulp (macrophages/RBC filtration).',
    functionText: 'Immune surveillance against encapsulated bacteria, RBC culling, platelet reservoir.',
    bloodSupply: 'Splenic artery (tortuous branch of celiac trunk) & splenic vein (joins SMV to form portal vein).',
    nerveSupply: 'Celiac plexus sympathetic fibers along splenic artery.',
    clinicalAnatomy: 'Tail of pancreas runs inside the splenorenal ligament right to the splenic hilum.',
    clinicalCorrelations: 'Most commonly ruptured abdominal organ in blunt trauma; splenectomy mandates vaccination against encapsulated organisms (SHiN: S. pneumoniae, H. influenzae, N. meningitidis).',
    examPoints: [
      'Lies under ribs 9–11 along the long axis of the 10th rib ("1, 3, 5, 7, 9, 11" rule).',
      'Kehr sign: left shoulder tip pain from diaphragmatic irritation by blood.'
    ],
    vivaPrompts: [
      {
        question: 'What is the "1, 3, 5, 7, 9, 11" rule of the spleen?',
        modelAnswer: '1×3×5 inches, weighs ~7 oz, lies beneath left ribs 9–11.'
      }
    ],
    neighbourIds: ['dig-stomach', 'dig-pancreas', 'lymph-thoracic-duct']
  },
  {
    id: 'lymph-thoracic-duct',
    name: 'Thoracic Duct & Lymph Nodes',
    system: 'lymphatic',
    region: 'Thorax',
    depth: 'deep',
    meshKeywords: ['thoracic_duct', 'cisterna_chyli', 'axillary_nodes', 'inguinal_nodes'],
    definition: 'Largest lymphatic vessel draining ~75% of the body (everything except right upper quadrant).',
    location: 'Begins at cisterna chyli (L1/L2), enters thorax via aortic hiatus (T12), crosses left at T5.',
    relations: 'Ascends between aorta (left) and azygos vein (right), posterior to esophagus.',
    structureComponents: 'Thin-walled valved vessel, cisterna chyli, plus regional filters (cervical, axillary, inguinal node basins).',
    functionText: 'Returns interstitial fluid, proteins, and absorbed dietary chylomicrons (chyle) to systemic venous circulation.',
    bloodSupply: 'Micro-vasa vasorum along adjacent mediastinal vessels.',
    nerveSupply: 'Autonomic fibers along mediastinal plexuses.',
    clinicalAnatomy: 'Empties into the junction of the left internal jugular and left subclavian veins (left venous angle).',
    clinicalCorrelations: 'Virchow node (left supraclavicular node) enlargement signals GI/thoracic malignancy (Troisier sign); duct injury causes chylothorax.',
    examPoints: [
      'Crosses from right to left at vertebral level T5.',
      'Drains into left venous angle (left IJV + left subclavian vein).'
    ],
    vivaPrompts: [
      {
        question: 'Which quadrant of the body is NOT drained by the thoracic duct?',
        modelAnswer: 'The right upper quadrant (right head/neck, right upper limb, right hemithorax), which drains via the right lymphatic duct into the right venous angle.'
      }
    ],
    neighbourIds: ['lymph-spleen']
  },
  // ENDOCRINE
  {
    id: 'endo-thyroid',
    name: 'Thyroid & Parathyroid Glands',
    system: 'endocrine',
    region: 'Head & Neck',
    depth: 'superficial',
    meshKeywords: ['thyroid', 'thyroid_gland', 'parathyroid'],
    definition: 'Butterfly-shaped bilobed endocrine gland clasping the anterior trachea with four posterior parathyroid glands.',
    location: 'Anterior neck (C5–T1); isthmus lies over tracheal rings 2–4.',
    relations: 'Posteriorly: carotid sheath, recurrent laryngeal nerve (in tracheoesophageal groove), four parathyroid glands.',
    structureComponents: 'Right/left lobes, isthmus, occasional pyramidal lobe; thyroid follicles (T3/T4), parafollicular C-cells (calcitonin).',
    functionText: 'Regulates basal metabolic rate, heat production, growth, and serum calcium homeostasis (calcitonin & PTH).',
    bloodSupply: 'Superior thyroid artery (ECA), inferior thyroid artery (thyrocervical trunk), occasional thyroidea ima.',
    nerveSupply: 'Cervical sympathetic ganglia; intimately related to external branch of SLN (superior artery) and RLN (inferior artery).',
    clinicalAnatomy: 'Pretracheal fascia anchors thyroid to larynx — so thyroid masses move UP on swallowing!',
    clinicalCorrelations: 'External laryngeal nerve injury during superior pole ligation → weak high-pitch voice; bilateral RLN injury → stridor/airway crisis.',
    examPoints: [
      'Ligate superior thyroid artery CLOSE to gland (spares external laryngeal nerve).',
      'Ligate inferior thyroid artery AWAY from gland (spares recurrent laryngeal nerve).'
    ],
    vivaPrompts: [
      {
        question: 'Why does a thyroid swelling move upward when a patient swallows?',
        modelAnswer: 'Because the thyroid is enclosed by the pretracheal layer of deep cervical fascia, which is attached to the hyoid bone and thyroid/cricoid cartilages.'
      }
    ],
    neighbourIds: ['resp-trachea', 'endo-pituitary']
  },
  {
    id: 'endo-pituitary',
    name: 'Pituitary Gland (Hypophysis)',
    system: 'endocrine',
    region: 'Head & Neck',
    depth: 'visceral',
    meshKeywords: ['pituitary', 'pituitary_gland', 'hypophysis'],
    definition: 'Pea-sized master endocrine gland suspended from the hypothalamus by the infundibulum.',
    location: 'Sella turcica (hypophyseal fossa) of the sphenoid bone.',
    relations: 'Superior: diaphragma sellae & optic chiasm. Lateral: cavernous sinuses (CN III, IV, V1, V2, VI, internal carotid artery). Inferior: sphenoid sinus.',
    structureComponents: 'Adenohypophysis (anterior — Rathke pouch) & neurohypophysis (posterior — neural ectoderm).',
    functionText: 'Anterior: FSH, LH, ACTH, TSH, Prolactin, GH. Posterior: releases ADH and oxytocin.',
    bloodSupply: 'Superior & inferior hypophyseal arteries (ICA); hypothalamic-hypophyseal portal system.',
    nerveSupply: 'Supraoptic & paraventricular hypothalamic nuclei project directly into posterior lobe.',
    clinicalAnatomy: 'Transsphenoidal surgical approach reaches the sella directly through the sphenoid air sinus.',
    clinicalCorrelations: 'Pituitary adenoma compressing the central optic chiasm causes classic bitemporal hemianopia; lateral spread involves CN VI first inside cavernous sinus.',
    examPoints: [
      'Anterior lobe = Rathke pouch (oral ectoderm); Posterior lobe = Neuroectoderm.',
      'Chiasm compression → bitemporal hemianopia.'
    ],
    vivaPrompts: [
      {
        question: 'What visual field defect occurs with a pituitary macroadenoma compressing the optic chiasm, and why?',
        modelAnswer: 'Bitemporal hemianopia, because the decussating nasal retinal fibers (which carry the temporal visual fields) are compressed centrally.'
      }
    ],
    neighbourIds: ['endo-thyroid']
  },
  {
    id: 'endo-adrenal',
    name: 'Adrenal (Suprarenal) Glands',
    system: 'endocrine',
    region: 'Abdomen & Pelvis',
    depth: 'visceral',
    meshKeywords: ['adrenal', 'adrenal_gland', 'suprarenal'],
    definition: 'Paired retroperitoneal endocrine glands sitting superomedial to each kidney inside Gerota fascia.',
    location: 'Right adrenal is pyramidal (behind IVC); left is semilunar (near pancreas tail & splenic vessels).',
    relations: 'Separated from the kidney by a thin fibrous septum (remains in place during nephrectomy!).',
    structureComponents: 'Outer mesodermal cortex (zona glomerulosa, fasciculata, reticularis) & inner neural crest medulla (chromaffin cells).',
    functionText: 'Cortex: aldosterone, cortisol, androgens. Medulla: epinephrine & norepinephrine.',
    bloodSupply: '3 arterial sources: superior (inferior phrenic), middle (aorta), inferior (renal). Single vein: right → IVC; left → left renal vein.',
    nerveSupply: 'Direct preganglionic sympathetic fibers (T10–L1 via greater splanchnic nerve) to chromaffin cells.',
    clinicalAnatomy: 'Chromaffin cells act as modified postganglionic sympathetic neurons.',
    clinicalCorrelations: 'Pheochromocytoma causes episodic hypertension, headache, palpitations, sweating; Waterhouse-Friderichsen syndrome causes acute hemorrhagic adrenal crisis.',
    examPoints: [
      'GFR salt-sugar-sex cortex rule (Glomerulosa = aldosterone, Fasciculata = cortisol, Reticularis = androgens).',
      'Right suprarenal vein drains straight into IVC (short, risky in surgery).'
    ],
    vivaPrompts: [
      {
        question: 'State the embryonic origins and three layers of the adrenal cortex.',
        modelAnswer: 'Cortex derives from intermediate mesoderm (zona glomerulosa, fasciculata, reticularis). Medulla derives from neural crest cells.'
      }
    ],
    neighbourIds: ['uri-kidney', 'dig-pancreas']
  }
];

export const ALL_LAB_STRUCTURES: LabStructure[] = [
  ...ATLAS_3D_STRUCTURES.map(enrichExistingStructure),
  ...VISCERAL_AND_SPECIAL_STRUCTURES
];

export function getLabSystemMeta(id: LabSystemId): LabSystemMeta {
  return LAB_SYSTEMS.find(s => s.id === id) || LAB_SYSTEMS[0];
}

export function getStructuresBySystem(id: LabSystemId): LabStructure[] {
  return ALL_LAB_STRUCTURES.filter(s => s.system === id);
}

export function findLabStructureByMeshName(meshName: string): LabStructure | undefined {
  const cleaned = meshName
    .toLowerCase()
    .replace(/\.(l|r)\b/g, '')
    .replace(/\(.*?\)/g, ' ')
    .replace(/oesophagus/g, 'esophagus')
    .replace(/suprarenal/g, 'adrenal')
    .replace(/adenohypophysis|neurohypophysis/g, 'pituitary')
    .replace(/anterior interventricular artery/g, 'lad_coronary')
    .trim();
  const norm = cleaned.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

  let best: { struct: LabStructure; score: number } | null = null;
  for (const s of ALL_LAB_STRUCTURES) {
    const structBase = s.name
      .toLowerCase()
      .replace(/\(.*?\)/g, ' ')
      .trim()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    if (norm === structBase) return s;

    for (const kw of s.meshKeywords) {
      const k = kw.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
      if (!k || k.length < 3) continue;
      if (norm === k) return s;
      if ((norm.includes(k) || k.includes(norm)) && (!best || k.length > best.score)) {
        best = { struct: s, score: k.length };
      }
    }
  }
  return best?.struct;
}
