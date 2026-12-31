import type { Subject, MedicalDiagram, Question, Achievement, LeaderboardUser, Flashcard } from '../types/index.ts';
import { QUESTION_BANK } from './questionBank.ts';
import { createInitialsAvatarUri } from '../utils/avatar.ts';

export const MEDICAL_DIAGRAMS: MedicalDiagram[] = [
  {
    id: 'diagram-clavicle-osteology',
    title: 'Clavicle & Pectoral Girdle Osteology, Attachments & Fractures',
    category: 'Gross Anatomy',
    type: 'clavicle',
    description: 'Superior and inferior perspectives of the clavicle, articulating sternoclavicular and acromioclavicular joints, muscular attachments, and fracture biomechanics.',
    credit: 'MedicStrong Osteology & Trauma Atlas / Netter Plate 401',
    labels: [
      {
        id: 'lbl-clav-shaft',
        name: 'Clavicular Shaft & Curvatures',
        x: 50,
        y: 45,
        description: 'S-shaped long bone with no medullary cavity. Medial two-thirds convex anteriorly; lateral third concave anteriorly. Acts as a rigid strut keeping upper limb away from trunk.',
        clinicalSignificance: 'First bone to ossify in embryo (intramembranous) and last to fuse (age 21-25).'
      },
      {
        id: 'lbl-clav-fracture',
        name: 'Middle & Lateral Third Fracture Junction (80%)',
        x: 62,
        y: 42,
        description: 'The weakest point of the clavicle where the curvature transitions. Medial fragment is elevated superiorly by SCM muscle; lateral fragment is depressed by arm weight and pectoralis major.',
        clinicalSignificance: 'Most frequently fractured bone in the human body, commonly resulting from FOOSH (fall on outstretched hand) or direct lateral shoulder impact.'
      },
      {
        id: 'lbl-clav-subclavius',
        name: 'Subclavius Muscle & Subclavian Buffer',
        x: 40,
        y: 60,
        description: 'Originates at 1st costal cartilage and inserts into subclavius groove on inferior clavicle. Acts as a protective soft-tissue buffer for underlying neurovascular structures.',
        clinicalSignificance: 'Shields the underlying Subclavian Artery, Subclavian Vein, and trunks of the Brachial Plexus from sharp bone fragments during fracture.'
      },
      {
        id: 'lbl-clav-conoid',
        name: 'Conoid Tubercle & Trapezoid Line',
        x: 78,
        y: 55,
        description: 'Bony landmarks on the inferior surface of the lateral third for attachment of the conoid and trapezoid ligaments (components of the coracoclavicular ligament).',
        clinicalSignificance: 'Essential for suspending the scapula and upper limb from the clavicle; rupture leads to AC joint separation (shoulder dislocation).'
      },
      {
        id: 'lbl-clav-scapula',
        name: 'Acromioclavicular (AC) & Sternoclavicular (SC) Joints',
        x: 18,
        y: 45,
        description: 'SC joint is the only bony articulation between the upper limb and axial skeleton (synovial saddle joint with articular disc). AC joint permits gliding rotation of scapula.',
        clinicalSignificance: 'SC joint dislocation posteriorly is a surgical emergency due to potential compression of great vessels in superior mediastinum.'
      }
    ]
  },
  {
    id: 'diagram-heart-coronary',
    title: 'Anatomy of the Human Heart & Coronary Circulation',
    category: 'Anatomy & Physiology',
    type: 'heart',
    description: 'Anterior external and chamber view of the human heart showing coronary arteries, great vessels, cardiac chambers, and heart valves.',
    credit: 'MedicStrong Medical Illustrations / Adapted from Netter & Gray Anatomy Guidelines',
    labels: [
      {
        id: 'lbl-aorta',
        name: 'Ascending Aorta',
        x: 48,
        y: 18,
        description: 'Main systemic arterial trunk originating from the left ventricle. Gives rise to right and left coronary arteries from aortic sinuses.',
        clinicalSignificance: 'Site of aortic dissection (Stanford Type A requires immediate surgical repair).'
      },
      {
        id: 'lbl-lad',
        name: 'Left Anterior Descending (LAD) Artery',
        x: 52,
        y: 56,
        description: 'Branch of the left coronary artery coursing in the anterior interventricular sulcus. Supplies anterior 2/3 of interventricular septum and anterior LV wall.',
        clinicalSignificance: 'Known colloquially as the "Widowmaker"; most frequently occluded coronary artery in myocardial infarction.'
      },
      {
        id: 'lbl-rca',
        name: 'Right Coronary Artery (RCA)',
        x: 34,
        y: 45,
        description: 'Arises from anterior aortic sinus. Gives off marginal branch and, in 85% of people (right-dominant), the posterior descending artery (PDA).',
        clinicalSignificance: 'Supplies the SA node (60%) and AV node (90%). Occlusion frequently produces bradyarrhythmias and inferior STEMI (leads II, III, aVF).'
      },
      {
        id: 'lbl-rv',
        name: 'Right Ventricle',
        x: 42,
        y: 68,
        description: 'Crescentic low-pressure muscular chamber that propels deoxygenated blood through the pulmonary valve into the pulmonary trunk.',
        clinicalSignificance: 'Susceptible to acute cor pulmonale from massive pulmonary embolism; shows hypertrophy in Tetralogy of Fallot.'
      },
      {
        id: 'lbl-lv',
        name: 'Left Ventricle',
        x: 64,
        y: 65,
        description: 'Thick-walled (8-12 mm) high-pressure conical chamber generating systemic arterial pressure through the aortic valve.',
        clinicalSignificance: 'Undergoes concentric hypertrophy in systemic hypertension and aortic stenosis; eccentric hypertrophy in dilated cardiomyopathy.'
      },
      {
        id: 'lbl-pa',
        name: 'Pulmonary Trunk & Arteries',
        x: 38,
        y: 28,
        description: 'Carries deoxygenated blood from right ventricle to left and right pulmonary capillary beds for gas exchange.',
        clinicalSignificance: 'Target of saddle embolus in deep vein thrombosis (DVT), causing sudden hemodynamic collapse.'
      }
    ]
  },
  {
    id: 'diagram-brachial-plexus',
    title: 'The Brachial Plexus (C5-T1)',
    category: 'Anatomy',
    type: 'brachial_plexus',
    description: 'Somatic nerve plexus formed by anterior rami of spinal nerves C5 through T1 providing motor and sensory innervation to the entire upper limb.',
    credit: 'MedicStrong Preclinical Neuroanatomy Atlas',
    labels: [
      {
        id: 'lbl-roots',
        name: 'Roots (C5, C6, C7, C8, T1)',
        x: 15,
        y: 42,
        description: 'Ventral rami of C5-T1 emerge between anterior and middle scalene muscles in the posterior triangle of the neck.',
        clinicalSignificance: 'Long thoracic nerve (C5-C7) arises directly from roots; injury causes winged scapula (serratus anterior paralysis).'
      },
      {
        id: 'lbl-trunks',
        name: 'Trunks (Superior, Middle, Inferior)',
        x: 35,
        y: 42,
        description: 'C5+C6 merge to form Superior trunk; C7 continues as Middle trunk; C8+T1 merge to form Inferior trunk.',
        clinicalSignificance: 'Erb-Duchenne palsy involves upper trunk (C5-C6) injury ("waiter\'s tip" posture: adducted, internally rotated shoulder, extended elbow).'
      },
      {
        id: 'lbl-cords',
        name: 'Cords (Lateral, Posterior, Medial)',
        x: 60,
        y: 42,
        description: 'Named according to their relationship with the second part of the axillary artery deep to pectoralis minor.',
        clinicalSignificance: 'Posterior cord supplies extensors via Radial and Axillary nerves.'
      },
      {
        id: 'lbl-radial',
        name: 'Radial Nerve (C5-T1)',
        x: 82,
        y: 35,
        description: 'Largest branch of posterior cord; traverses radial groove of humerus to innervate all extensor muscles of arm and forearm.',
        clinicalSignificance: 'Midshaft humeral fracture leads to wrist drop (inability to extend wrist/fingers) and sensory loss on dorsum of hand.'
      },
      {
        id: 'lbl-median',
        name: 'Median Nerve (C5-T1)',
        x: 84,
        y: 52,
        description: 'Formed by contributions from lateral and medial cords. Travels through carpal tunnel under flexor retinaculum.',
        clinicalSignificance: 'Supracondylar humeral fracture or Carpal Tunnel Syndrome causes "hand of benediction" or ape hand deformity.'
      },
      {
        id: 'lbl-ulnar',
        name: 'Ulnar Nerve (C8-T1)',
        x: 82,
        y: 70,
        description: 'Direct continuation of medial cord; passes posterior to medial epicondyle ("funny bone").',
        clinicalSignificance: 'Medial epicondyle fracture or hook of hamate fracture leads to "claw hand" deformity and loss of abduction/adduction of fingers.'
      }
    ]
  },
  {
    id: 'diagram-nephron',
    title: 'The Nephron & Renal Countercurrent Mechanism',
    category: 'Physiology & Pharmacology',
    type: 'nephron',
    description: 'Functional microscopic unit of the kidney illustrating tubular segments, transport pumps, and drug target sites.',
    credit: 'MedicStrong Renal Physiology Series',
    labels: [
      {
        id: 'lbl-glomerulus',
        name: 'Glomerulus & Bowman Capsule',
        x: 22,
        y: 25,
        description: 'High-pressure capillary tuft formed by afferent arteriole. Filters ~180 L/day of plasma based on size and negative charge barrier.',
        clinicalSignificance: 'Nephrotic syndrome causes podocyte effacement (Minimal Change Disease) with heavy proteinuria (>3.5g/day).'
      },
      {
        id: 'lbl-pct',
        name: 'Proximal Convoluted Tubule (PCT)',
        x: 38,
        y: 28,
        description: 'Reabsorbs 65% of filtered Na+, H2O, Cl-, and 100% of filtered glucose and amino acids via SGLT2 cotransporters.',
        clinicalSignificance: 'Site of action of Carbonic Anhydrase inhibitors (Acetazolamide) and SGLT-2 inhibitors (Empagliflozin).'
      },
      {
        id: 'lbl-tal',
        name: 'Thick Ascending Limb (Loop of Henle)',
        x: 52,
        y: 65,
        description: 'Impermeable to water; actively reabsorbs Na+, K+, and 2Cl- via NKCC2 cotransporter, creating medullary hyperosmolar gradient.',
        clinicalSignificance: 'Target of Loop Diuretics (Furosemide); mutation causes Bartter syndrome.'
      },
      {
        id: 'lbl-dct',
        name: 'Distal Convoluted Tubule (DCT)',
        x: 68,
        y: 32,
        description: 'Reabsorbs Na+ and Cl- via NCCT cotransporter. Parathyroid hormone (PTH) stimulates calcium reabsorption here.',
        clinicalSignificance: 'Target of Thiazide diuretics (Hydrochlorothiazide); mutation causes Gitelman syndrome.'
      },
      {
        id: 'lbl-cd',
        name: 'Collecting Duct (Principal & Intercalated Cells)',
        x: 85,
        y: 50,
        description: 'Fine-tunes final urine concentration. Aldosterone stimulates ENaC channels; ADH (Vasopressin) inserts Aquaporin-2 water channels.',
        clinicalSignificance: 'Target of Potassium-sparing diuretics (Spironolactone, Amiloride). Impaired ADH response causes Nephrogenic Diabetes Insipidus.'
      }
    ]
  },
  {
    id: 'diagram-ecg-cycle',
    title: 'The Cardiac Cycle & Normal Electrocardiogram (ECG)',
    category: 'Physiology',
    type: 'ecg',
    description: 'Correlation between electrical vector activation (P, QRS, T waves) and ventricular pressure/volume changes.',
    credit: 'MedicStrong Electrophysiology Core',
    labels: [
      {
        id: 'lbl-pwave',
        name: 'P Wave',
        x: 18,
        y: 50,
        description: 'Atrial depolarization originating from SA node. Normal duration <120 ms; amplitude <2.5 mm in lead II.',
        clinicalSignificance: 'Absent in Atrial Fibrillation; "P pulmonale" (peaked) in right atrial enlargement; "P mitrale" (notched) in left atrial enlargement.'
      },
      {
        id: 'lbl-pr',
        name: 'PR Interval',
        x: 28,
        y: 60,
        description: 'Time from start of atrial depolarization to start of ventricular depolarization; represents AV nodal conduction delay (120-200 ms).',
        clinicalSignificance: 'Prolongation (>200 ms) defines First-Degree AV Block; short PR seen in Wolff-Parkinson-White (WPW) syndrome.'
      },
      {
        id: 'lbl-qrs',
        name: 'QRS Complex',
        x: 45,
        y: 20,
        description: 'Rapid ventricular depolarization via His-Purkinje system. Normal duration 80-120 ms.',
        clinicalSignificance: 'Widened QRS (>120 ms) occurs in Bundle Branch Blocks, ventricular pacing, and Ventricular Tachycardia.'
      },
      {
        id: 'lbl-st',
        name: 'ST Segment',
        x: 62,
        y: 52,
        description: 'Plateau phase of ventricular action potential (Phase 2, Ca2+ influx). Normally isoelectric with the TP segment.',
        clinicalSignificance: 'ST Elevation indicates transmural ischemia/infarction (STEMI); ST depression indicates subendocardial ischemia.'
      },
      {
        id: 'lbl-twave',
        name: 'T Wave',
        x: 78,
        y: 42,
        description: 'Ventricular repolarization (Phase 3, outward K+ currents). Usually concordant with QRS polarity.',
        clinicalSignificance: 'Tall peaked T waves are a sensitive early hallmark of Hyperkalemia; flattened or inverted T waves with U waves indicate Hypokalemia.'
      }
    ]
  },
  {
    id: 'diagram-glycolysis',
    title: 'Glycolysis & Metabolic Control Checkpoints',
    category: 'Medical Biochemistry',
    type: 'glycolysis',
    description: 'Cytosolic breakdown of 1 glucose molecule into 2 pyruvate molecules, generating net 2 ATP and 2 NADH.',
    credit: 'MedicStrong Biochemistry Pathway Map',
    labels: [
      {
        id: 'lbl-hexokinase',
        name: 'Hexokinase / Glucokinase (Step 1)',
        x: 22,
        y: 20,
        description: 'Phosphorylates Glucose to Glucose-6-Phosphate (trapping glucose intracellularly). Consumes 1 ATP.',
        clinicalSignificance: 'Glucokinase (liver/beta-cells) has high Km/high Vmax, functioning as a glucose sensor. Mutations cause MODY-2.'
      },
      {
        id: 'lbl-pfk1',
        name: 'Phosphofructokinase-1 (PFK-1) (Step 3)',
        x: 48,
        y: 35,
        description: 'The committed and primary rate-limiting step: converts Fructose-6-P to Fructose-1,6-BP. Consumes 1 ATP.',
        clinicalSignificance: 'Allosterically activated by AMP and Fructose-2,6-bisphosphate (stimulated by insulin); inhibited by ATP and Citrate.'
      },
      {
        id: 'lbl-pyruvatekinase',
        name: 'Pyruvate Kinase (Step 10)',
        x: 75,
        y: 75,
        description: 'Irreversible conversion of Phosphoenolpyruvate (PEP) to Pyruvate, generating ATP via substrate-level phosphorylation.',
        clinicalSignificance: 'Pyruvate Kinase deficiency is the 2nd most common cause of hereditary hemolytic anemia (RBCs rely solely on glycolysis for ATP).'
      }
    ]
  },
  {
    id: 'diagram-cavernous-sinus',
    title: 'Coronal Anatomy of the Cavernous Sinus & Cranial Nerves',
    category: 'Neuroanatomy',
    type: 'cavernous_sinus',
    description: 'Bilateral venous sinus surrounding the sella turcica, displaying the path of the internal carotid artery, abducens nerve, and lateral wall cranial nerves (CN III, IV, V1, V2).',
    credit: 'MedicStrong Preclinical Neuroanatomy Atlas / Gray-Netter Correlation',
    labels: [
      {
        id: 'lbl-ica',
        name: 'Internal Carotid Artery (ICA)',
        x: 48,
        y: 48,
        description: 'Traverses the cavernous sinus surrounded by its sympathetic plexus. Directly bathed in venous blood.',
        clinicalSignificance: 'Cavernous ICA aneurysm or carotid-cavernous fistula produces pulsating exophthalmos and CN VI palsy.'
      },
      {
        id: 'lbl-cn6',
        name: 'Abducens Nerve (CN VI)',
        x: 62,
        y: 52,
        description: 'Courses freely inside the sinus lumen directly inferolateral to the internal carotid artery.',
        clinicalSignificance: 'Most vulnerable nerve in the cavernous sinus! First to be damaged by cavernous sinus thrombosis or increased intracranial pressure (loss of lateral rectus, internal strabismus).'
      },
      {
        id: 'lbl-cn3',
        name: 'Oculomotor Nerve (CN III)',
        x: 28,
        y: 28,
        description: 'Highest cranial nerve situated within the fibrous lateral wall of the cavernous sinus.',
        clinicalSignificance: 'Compression produces ptosis, "down-and-out" pupil, and parasympathetic pupillary dilation (mydriasis).'
      },
      {
        id: 'lbl-cn4',
        name: 'Trochlear Nerve (CN IV)',
        x: 28,
        y: 44,
        description: 'Runs within the lateral wall immediately below CN III. Innervates the superior oblique muscle.',
        clinicalSignificance: 'Palsy causes vertical diplopia when looking down and in (difficulty walking down stairs).'
      },
      {
        id: 'lbl-cnv1',
        name: 'Ophthalmic Nerve (CN V1)',
        x: 28,
        y: 60,
        description: 'First division of trigeminal nerve in the lateral wall; exits through superior orbital fissure.',
        clinicalSignificance: 'Loss of corneal reflex (afferent limb via V1) and sensory deficit over forehead.'
      },
      {
        id: 'lbl-cnv2',
        name: 'Maxillary Nerve (CN V2)',
        x: 28,
        y: 76,
        description: 'Lowest structure in the lateral wall; exits the skull via Foramen Rotundum.',
        clinicalSignificance: 'Provides sensation to midface, upper teeth, and palate; involved in trigeminal neuralgia.'
      },
      {
        id: 'lbl-pituitary',
        name: 'Pituitary Gland & Sella Turcica',
        x: 50,
        y: 20,
        description: 'Centrally situated hypophysis sitting within the bony sella turcica of the sphenoid bone.',
        clinicalSignificance: 'Pituitary adenoma expands laterally into the cavernous sinus or superiorly compressing optic chiasm (bitemporal hemianopsia).'
      }
    ]
  },
  {
    id: 'diagram-autonomic-receptors',
    title: 'Autonomic Receptor Signaling & G-Protein Couplings',
    category: 'Pharmacology & Physiology',
    type: 'autonomic_receptors',
    description: 'Comprehensive signal transduction cascade for sympathetic (Alpha-1, Alpha-2, Beta-1, Beta-2) and parasympathetic (M1, M2, M3) receptors.',
    credit: 'MedicStrong Pharmacodynamics Core Map',
    labels: [
      {
        id: 'lbl-alpha1',
        name: 'Alpha-1 Adrenergic (Gq Coupling)',
        x: 20,
        y: 35,
        description: 'Activates Phospholipase C (PLC) → cleaves PIP2 into IP3 and DAG → intracellular Ca2+ surge and smooth muscle contraction.',
        clinicalSignificance: 'Mediates vascular constriction (Phenylephrine) and pupillary dilation. Blocked by Prazosin/Tamsulosin for BPH and hypertension.'
      },
      {
        id: 'lbl-alpha2',
        name: 'Alpha-2 Adrenergic (Gi Coupling)',
        x: 35,
        y: 70,
        description: 'Inhibits Adenylyl Cyclase → decreases cAMP → suppresses neurotransmitter exocytosis. Acts as negative feedback autoreceptor.',
        clinicalSignificance: 'Clonidine and Methyldopa stimulate central alpha-2 receptors to reduce sympathetic outflow in hypertensive crises.'
      },
      {
        id: 'lbl-beta1',
        name: 'Beta-1 Adrenergic (Gs Coupling)',
        x: 55,
        y: 35,
        description: 'Stimulates Adenylyl Cyclase → increases cAMP → activates PKA. Prominently located in cardiac SA node, AV node, and ventricular myocytes.',
        clinicalSignificance: 'Increases heart rate (+chronotropy) and contractility (+inotropy). Target of cardioselective Beta-blockers (Metoprolol, Atenolol).'
      },
      {
        id: 'lbl-beta2',
        name: 'Beta-2 Adrenergic (Gs Coupling)',
        x: 75,
        y: 35,
        description: 'Increases cAMP in bronchial and vascular smooth muscle, activating PKA which phosphorylates MLCK to promote smooth muscle relaxation.',
        clinicalSignificance: 'Albuterol provides rapid bronchodilation in acute asthma exacerbations. Stimulates glycogenolysis and insulin release.'
      },
      {
        id: 'lbl-m2',
        name: 'Muscarinic M2 Receptor (Gi Coupling)',
        x: 55,
        y: 70,
        description: 'Cardiac parasympathetic receptor coupled to Gi and opening GIRK potassium channels, hyperpolarizing pacemaker cells.',
        clinicalSignificance: 'Vagal stimulation releases ACh onto M2 receptors to cause bradycardia. Blocked by Atropine to treat symptomatic AV block.'
      },
      {
        id: 'lbl-m3',
        name: 'Muscarinic M3 Receptor (Gq Coupling)',
        x: 85,
        y: 70,
        description: 'Gq coupled to IP3/Ca2+. Promotes exocrine gland secretion (sweat, saliva, tears), pupillary constriction (miosis), and bladder detrusor contraction.',
        clinicalSignificance: 'Bethanechol treats urinary retention; Pilocarpine treats open-angle glaucoma; Organophosphates overstimulate causing DUMBBELSS.'
      }
    ]
  },
  {
    id: 'diagram-cellular-necrosis',
    title: 'Morphological Patterns of Tissue Necrosis & Histopathology',
    category: 'Pathology',
    type: 'cellular_necrosis',
    description: 'Comparative histopathological hallmarks of irreversible cellular death across human organ systems.',
    credit: 'MedicStrong Robbins & Cotran Pathology Atlas',
    labels: [
      {
        id: 'lbl-coag',
        name: 'Coagulative Necrosis (Ischemic Infarction)',
        x: 20,
        y: 30,
        description: 'Preservation of basic cellular outline ("ghost cells") with loss of nuclei (karyolysis, pyknosis). Denaturation of structural and enzymatic proteins.',
        clinicalSignificance: 'Classic in myocardial infarction, renal infarction, and splenic infarction. Exception: Ischemic infarction of the brain yields liquefactive necrosis!'
      },
      {
        id: 'lbl-liq',
        name: 'Liquefactive Necrosis (Abscess & CNS Infarcts)',
        x: 50,
        y: 30,
        description: 'Rapid enzymatic digestion of dead tissue by neutrophil hydrolytic enzymes, transforming tissue into a viscous liquid mass (pus).',
        clinicalSignificance: 'Hallmark of cerebral stroke (brain tissue rich in lipids and hydrolytic enzymes) and bacterial/fungal pyogenic infections.'
      },
      {
        id: 'lbl-caseous',
        name: 'Caseous Necrosis ("Cheesy" Granulomatous)',
        x: 80,
        y: 30,
        description: 'Friable yellow-white appearance. Histologically shows structureless amorphous eosinophilic granular debris surrounded by epithelioid histiocytes and Langhans giant cells.',
        clinicalSignificance: 'Pathognomonic for Mycobacterium tuberculosis and systemic fungal infections (Histoplasmosis, Coccidioidomycosis).'
      },
      {
        id: 'lbl-fat',
        name: 'Fat Necrosis (Enzymatic Saponification)',
        x: 30,
        y: 75,
        description: 'Activated pancreatic lipases liquefy adipocyte membranes; released fatty acids combine with calcium to form chalky-white calcium soaps (saponification).',
        clinicalSignificance: 'Seen in acute pancreatitis (retroperitoneal peripancreatic fat) and traumatic breast tissue injury (often mimics carcinoma on mammogram).'
      },
      {
        id: 'lbl-fibrinoid',
        name: 'Fibrinoid Necrosis (Immune Vascular Injury)',
        x: 70,
        y: 75,
        description: 'Bright pink smudgy homogenous arterial wall necrosis caused by deposition of antigen-antibody complexes combined with extravasated fibrin.',
        clinicalSignificance: 'Hallmark of malignant hypertension, Polyarteritis Nodosa (PAN), and Type III hypersensitivity reactions.'
      }
    ]
  },
  {
    id: 'diagram-femoral-triangle',
    title: 'The Femoral Triangle & NAVeL Topographical Anatomy',
    category: 'Anatomy',
    type: 'femoral_triangle',
    description: 'Subfascial space in the superomedial thigh displaying the anatomical relations of the femoral nerve, sheath, artery, vein, canal, and deep inguinal lymphatics.',
    credit: 'MedicStrong Preclinical Anatomy Atlas / Moore Clinically Oriented Anatomy',
    labels: [
      {
        id: 'lbl-ft-ing',
        name: 'Inguinal Ligament (Poupart)',
        x: 50,
        y: 16,
        description: 'Forms superior boundary of the triangle. Extends from Anterior Superior Iliac Spine (ASIS) to Pubic Tubercle; derived from external oblique aponeurosis.',
        clinicalSignificance: 'Femoral hernias emerge INFERIOR to this ligament (medial to femoral vein), whereas inguinal hernias emerge SUPERIOR to it.'
      },
      {
        id: 'lbl-ft-sart',
        name: 'Sartorius Muscle',
        x: 22,
        y: 50,
        description: 'Forms the lateral boundary. Originates from ASIS and inserts onto medial proximal tibia (pes anserinus). Innervated by Femoral Nerve (L2-L4).',
        clinicalSignificance: 'Longest strap muscle in the body; flexes, abducts, and laterally rotates the thigh at the hip.'
      },
      {
        id: 'lbl-ft-add',
        name: 'Adductor Longus Muscle',
        x: 75,
        y: 50,
        description: 'Forms the medial boundary. Originates from pubic body and inserts on middle third of linea aspera. Innervated by Obturator Nerve (anterior branch).',
        clinicalSignificance: 'Marks medial margin for femoral arterial puncture and cannulation.'
      },
      {
        id: 'lbl-ft-nerve',
        name: 'Femoral Nerve (L2-L4)',
        x: 36,
        y: 45,
        description: 'Largest branch of lumbar plexus. Lies OUTSIDE the femoral sheath, lateral to the femoral artery.',
        clinicalSignificance: 'Supplies quadriceps femoris (knee extension) and pectineus. Injury abolishes the patellar deep tendon reflex.'
      },
      {
        id: 'lbl-ft-art',
        name: 'Femoral Artery & Deep Femoral (Profunda)',
        x: 48,
        y: 45,
        description: 'Continuation of external iliac artery beneath inguinal ligament at midinguinal point. Lies inside the lateral compartment of the femoral sheath.',
        clinicalSignificance: 'Primary site for left heart cardiac catheterization, arterial blood gas sampling, and emergency femoral pulse palpation.'
      },
      {
        id: 'lbl-ft-vein',
        name: 'Femoral Vein & Great Saphenous Confluence',
        x: 58,
        y: 45,
        description: 'Located medial to femoral artery within the intermediate compartment of the femoral sheath. Receives the great saphenous vein.',
        clinicalSignificance: 'Site for central venous line access and transvenous cardiac pacemaker lead insertion.'
      },
      {
        id: 'lbl-ft-canal',
        name: 'Femoral Canal & Ring',
        x: 65,
        y: 45,
        description: 'Medial compartment of femoral sheath containing lymphatics and Cloquet node. Femoral ring is bounded medially by lacunar ligament.',
        clinicalSignificance: 'Site of Femoral Hernias. High rate of strangulation/incarceration due to rigid unyielding borders (lacunar ligament medially).'
      }
    ]
  },
  {
    id: 'diagram-lungs',
    title: 'Thoracic Lungs, Pleural Reflections & Tracheobronchial Tree',
    category: 'Anatomy & Physiology',
    type: 'lungs',
    description: 'Bilateral lung lobes, fissures, bronchial bifurcation, cardiac notch, and pleural recesses governing pulmonary auscultation and thoracentesis.',
    credit: 'MedicStrong Pulmonary Anatomy Core',
    labels: [
      {
        id: 'lbl-lg-trach',
        name: 'Trachea & Carina (T4/T5 Level)',
        x: 50,
        y: 15,
        description: 'Fibrocartilaginous tube extending from cricoid cartilage (C6) to bifurcation at carina (sternal angle of Louis, T4/T5).',
        clinicalSignificance: 'Carina is densely lined with sensory cough receptors (vagus nerve CN X); widening of carinal angle indicates subcarinal lymphadenopathy.'
      },
      {
        id: 'lbl-lg-rb',
        name: 'Right Principal (Mainstem) Bronchus',
        x: 35,
        y: 35,
        description: 'Wider, shorter (2.5 cm), and runs more vertically than the left mainstem bronchus.',
        clinicalSignificance: 'Aspirated foreign bodies (e.g. peanuts, dental fragments) preferentially lodge in the right mainstem bronchus and right lower lobe.'
      },
      {
        id: 'lbl-lg-lb',
        name: 'Left Principal (Mainstem) Bronchus',
        x: 65,
        y: 35,
        description: 'Narrower, longer (5 cm), and courses more horizontally under the aortic arch and anterior to the esophagus.',
        clinicalSignificance: 'Less vulnerable to aspiration due to acute horizontal take-off angle from the carina.'
      },
      {
        id: 'lbl-lg-rl',
        name: 'Right Lung (3 Lobes & 2 Fissures)',
        x: 25,
        y: 60,
        description: 'Divided into Superior, Middle, and Inferior lobes by the Horizontal fissure (along 4th rib) and Oblique fissure (6th rib).',
        clinicalSignificance: 'Middle lobe syndrome: Bronchiectasis/atelectasis of middle lobe due to compression of its slender bronchus by peribronchial lymph nodes.'
      },
      {
        id: 'lbl-lg-ll',
        name: 'Left Lung (2 Lobes, Cardiac Notch & Lingula)',
        x: 75,
        y: 60,
        description: 'Divided into Superior and Inferior lobes by a single oblique fissure. Features anterior cardiac impression and lingula (homologue of right middle lobe).',
        clinicalSignificance: 'Cardiac notch accommodates apex of the left ventricle.'
      },
      {
        id: 'lbl-lg-diaph',
        name: 'Costodiaphragmatic Recess & Pleural Reflections',
        x: 50,
        y: 88,
        description: 'Potential space between costal and diaphragmatic parietal pleura. Extends 2 ribs lower than the lung base (Rib 8-10 midclavicular/midaxillary).',
        clinicalSignificance: 'Safe site for thoracentesis (pleural tap) between ribs 8 and 10 at midaxillary line during full expiration to avoid diaphragmatic puncture.'
      }
    ]
  },
  {
    id: 'diagram-inguinal',
    title: 'Anterior Abdominal Wall Layers, Inguinal Canal & Hernia Landmarks',
    category: 'Anatomy',
    type: 'inguinal',
    description: 'Topographical anatomy of the inguinal canal, deep and superficial rings, inferior epigastric vessels, and Hesselbach triangle differentiating direct from indirect inguinal hernias.',
    credit: 'MedicStrong Surgical Anatomy Board',
    labels: [
      {
        id: 'lbl-ing-deep',
        name: 'Deep (Internal) Inguinal Ring',
        x: 68,
        y: 50,
        description: 'Oval opening in the transversalis fascia located 1.5 cm superior to midinguinal point, LATERAL to inferior epigastric vessels.',
        clinicalSignificance: 'Origin of Indirect Inguinal Hernias due to failed closure of embryonic processus vaginalis. Extends through full canal into scrotum.'
      },
      {
        id: 'lbl-ing-sup',
        name: 'Superficial (External) Inguinal Ring',
        x: 25,
        y: 70,
        description: 'Triangular defect in the external oblique aponeurosis located immediately superolateral to the pubic tubercle.',
        clinicalSignificance: 'Palpated on physical exam by invaginating scrotal skin along spermatic cord. Hernia impulse felt on fingertip during Valsalva.'
      },
      {
        id: 'lbl-ing-epig',
        name: 'Inferior Epigastric Artery & Vein',
        x: 48,
        y: 35,
        description: 'Branch of external iliac vessels coursing superomedially within the extraperitoneal fat. Forms the lateral border of Hesselbach triangle.',
        clinicalSignificance: 'Surgical landmark: Hernias LATERAL to epigastrics = Indirect; Hernias MEDIAL to epigastrics = Direct (Hesselbach).'
      },
      {
        id: 'lbl-ing-hessel',
        name: 'Hesselbach Triangle (Inguinal Triangle)',
        x: 38,
        y: 55,
        description: 'Boundaries: Inguinal ligament (inferior), Inferior epigastric vessels (lateral), Lateral border of rectus abdominis (medial). Floor formed by transversalis fascia.',
        clinicalSignificance: 'Site of Direct Inguinal Hernias in older men due to acquired mechanical weakness of transversalis fascia. Covered only by external spermatic fascia.'
      },
      {
        id: 'lbl-ing-cord',
        name: 'Spermatic Cord (Round Ligament in Females)',
        x: 50,
        y: 60,
        description: 'Contains ductus deferens, testicular artery, pampiniform venous plexus, and genital branch of genitofemoral nerve. Wrapped in 3 fascial layers.',
        clinicalSignificance: 'Coverings rule: External oblique → External spermatic fascia; Internal oblique → Cremasteric muscle/fascia; Transversalis fascia → Internal spermatic fascia.'
      }
    ]
  },
  {
    id: 'diagram-circle-of-willis',
    title: 'Circle of Willis & Cerebral Arterial Territory Map',
    category: 'Neuroanatomy',
    type: 'circle_of_willis',
    description: 'Hexagonal anastomotic arterial ring at the skull base connecting internal carotid and vertebrobasilar systems, with cortical perfusion vascular territories.',
    credit: 'MedicStrong Preclinical Neuroanatomy Atlas',
    labels: [
      {
        id: 'lbl-cw-acom',
        name: 'Anterior Communicating Artery (ACom)',
        x: 50,
        y: 15,
        description: 'Short anastomotic channel connecting left and right anterior cerebral arteries (ACA).',
        clinicalSignificance: 'Most frequent site of saccular (berry) aneurysms (40%). Rupture causes subarachnoid hemorrhage; compression yields bitemporal hemianopsia.'
      },
      {
        id: 'lbl-cw-aca',
        name: 'Anterior Cerebral Artery (ACA)',
        x: 38,
        y: 20,
        description: 'Supplies anteromedial cerebral cortex (motor and sensory homunculus for the contralateral lower extremity, foot, and bladder controls).',
        clinicalSignificance: 'ACA stroke produces contralateral lower limb weakness, sensory deficit, and urinary incontinence with spared face and arm.'
      },
      {
        id: 'lbl-cw-mca',
        name: 'Middle Cerebral Artery (MCA)',
        x: 20,
        y: 38,
        description: 'Direct lateral continuation of internal carotid through Sylvian fissure. Supplies lateral convexity (face, arm motor/sensory homunculus, Broca & Wernicke areas).',
        clinicalSignificance: 'Most commonly occluded cerebral artery in ischemic stroke. Contralateral face/arm hemiplegia, sensory loss, and global or expressive aphasia.'
      },
      {
        id: 'lbl-cw-pcom',
        name: 'Posterior Communicating Artery (PCom)',
        x: 36,
        y: 50,
        description: 'Connects internal carotid to posterior cerebral artery. Courses in close proximity to Oculomotor Nerve (CN III).',
        clinicalSignificance: 'PCom aneurysm expansion causes uncal herniation or direct CN III compression: Ipsilateral ptosis, dilated non-reactive pupil, and "down-and-out" eye.'
      },
      {
        id: 'lbl-cw-pca',
        name: 'Posterior Cerebral Artery (PCA)',
        x: 75,
        y: 65,
        description: 'Terminal bifurcation of basilar artery. Supplies occipital lobe, primary visual cortex (calcarine sulcus), and inferior temporal lobe.',
        clinicalSignificance: 'PCA stroke produces contralateral homonymous hemianopsia with MACULAR SPARING (due to collateral MCA perfusion to the occipital pole).'
      },
      {
        id: 'lbl-cw-basilar',
        name: 'Basilar Artery (Pons Perfusion)',
        x: 50,
        y: 75,
        description: 'Formed at pontomedullary junction by union of bilateral vertebral arteries. Gives off AICA, pontine paramedian branches, and superior cerebellar arteries.',
        clinicalSignificance: 'Basilar artery thrombotic occlusion causes "Locked-In Syndrome" (bilateral pontine ventral infarct paralyzing all extremities and lower cranial nerves; only vertical eye movements spared).'
      }
    ]
  },
  {
    id: 'diagram-spirometry',
    title: 'Pulmonary Volumes, Capacities & Dynamic Spirometry',
    category: 'Physiology',
    type: 'spirometry',
    description: 'Diagnostic spirometric tracing illustrating lung volumes (TV, IRV, ERV, RV), composite capacities (VC, FRC, TLC), and obstructive vs restrictive disease differentials.',
    credit: 'MedicStrong Respiratory Physiology Core / West Respiratory Guidelines',
    labels: [
      {
        id: 'lbl-sp-tv',
        name: 'Tidal Volume (TV = ~500 mL)',
        x: 30,
        y: 45,
        description: 'Volume of air inhaled or exhaled with each normal quiet breath during resting respiration.',
        clinicalSignificance: 'Dead space ratio: VD/VT = (PaCO2 - PECO2) / PaCO2 (Bohr equation).'
      },
      {
        id: 'lbl-sp-irv',
        name: 'Inspiratory Reserve Volume (IRV = ~3000 mL)',
        x: 52,
        y: 20,
        description: 'Maximum extra volume of air that can be forcefully inspired over and above normal tidal volume.',
        clinicalSignificance: 'Reflects inspiratory muscle strength (diaphragm and external intercostals) and pulmonary compliance.'
      },
      {
        id: 'lbl-sp-erv',
        name: 'Expiratory Reserve Volume (ERV = ~1100 mL)',
        x: 70,
        y: 65,
        description: 'Maximum additional volume of air that can be expired by active contraction of abdominal muscles and internal intercostals following quiet tidal exhalation.',
        clinicalSignificance: 'Markedly reduced in morbid obesity and thoracic kyphoscoliosis.'
      },
      {
        id: 'lbl-sp-rv',
        name: 'Residual Volume (RV = ~1200 mL)',
        x: 50,
        y: 80,
        description: 'Volume of air remaining in the lungs after maximal forceful expiration. CANNOT be measured by simple spirometry (requires helium dilution or plethysmography).',
        clinicalSignificance: 'Elevated in obstructive lung disease (air trapping in COPD/Asthma); decreased in restrictive lung disease.'
      },
      {
        id: 'lbl-sp-vc',
        name: 'Vital Capacity (VC = TV + IRV + ERV = ~4700 mL)',
        x: 50,
        y: 93,
        description: 'Maximum volume of gas expired after a maximal inspiration. Reflects usable functional pulmonary reserve.',
        clinicalSignificance: 'Monitored serially at bedside in Guillain-Barré syndrome and Myasthenia Gravis to determine timing of mechanical intubation (danger if < 15 mL/kg).'
      }
    ]
  },
  {
    id: 'diagram-gluconeogenesis',
    title: 'Gluconeogenesis Bypass Enzymes & Metabolic Interlocks',
    category: 'Biochemistry',
    type: 'gluconeogenesis',
    description: 'Hepatic biochemical pathway synthesizing glucose from non-carbohydrate precursors (pyruvate, lactate, glycerol, amino acids) featuring the 4 irreversible thermodynamic bypass steps.',
    credit: 'MedicStrong Biochemistry Pathway Core / Harper & Lehninger',
    labels: [
      {
        id: 'lbl-gn-pc',
        name: 'Pyruvate Carboxylase (Mitochondrial)',
        x: 50,
        y: 88,
        description: 'Converts Pyruvate → Oxaloacetate (OAA) inside mitochondria. Obligately requires Biotin (Vitamin B7) and ATP. Allosterically activated by Acetyl-CoA.',
        clinicalSignificance: 'First bypass step in gluconeogenesis. When acetyl-CoA levels are high (from beta-oxidation), pyruvate is diverted away from TCA cycle toward gluconeogenesis.'
      },
      {
        id: 'lbl-gn-pepck',
        name: 'PEP Carboxykinase (PEPCK)',
        x: 50,
        y: 70,
        description: 'Converts Oxaloacetate → Phosphoenolpyruvate (PEP) in cytosol. Requires GTP. Induced by glucagon and cortisol.',
        clinicalSignificance: 'Second bypass reaction circumventing pyruvate kinase; rate is transcriptionally stimulated during fasting states.'
      },
      {
        id: 'lbl-gn-fbp',
        name: 'Fructose-1,6-Bisphosphatase-1 (FBPase-1)',
        x: 50,
        y: 45,
        description: 'RATE-LIMITING enzyme of gluconeogenesis. Hydrolyzes Fructose-1,6-BP → Fructose-6-P. Inhibited by AMP and Fructose-2,6-bisphosphate; stimulated by ATP and citrate.',
        clinicalSignificance: 'Fructose-2,6-bisphosphate is the master reciprocal regulator: It activates glycolysis (PFK-1) and inhibits gluconeogenesis (FBPase-1).'
      },
      {
        id: 'lbl-gn-g6p',
        name: 'Glucose-6-Phosphatase (ER Lumen)',
        x: 50,
        y: 20,
        description: 'Dephosphorylates Glucose-6-P → Free Glucose, allowing glucose to exit hepatocytes via GLUT2 into the systemic circulation. Located in the endoplasmic reticulum.',
        clinicalSignificance: 'Deficient in Glycogen Storage Disease Type I (Von Gierke disease): Severe fasting hypoglycemia, massive hepatomegaly, lactic acidosis, and hyperuricemia.'
      }
    ]
  },
  {
    id: 'diagram-celiac-trunk',
    title: 'Celiac Trunk & Mesenteric Vasculature (Foregut, Midgut, Hindgut)',
    category: 'Gastrointestinal Anatomy',
    type: 'celiac_trunk',
    description: 'Unpaired anterior visceral branches of the abdominal aorta supplying abdominal GI viscera from lower esophagus to upper anal canal.',
    credit: 'MedicStrong Medical Illustrations / Adapted from Netter & Moore Clinically Oriented Anatomy',
    labels: [
      {
        id: 'lbl-celiac',
        name: 'Celiac Trunk (T12)',
        x: 50,
        y: 25,
        description: 'First unpaired visceral aortic branch emerging at T12 immediately below the aortic hiatus of the diaphragm. Supplies embryonic foregut.',
        clinicalSignificance: 'Median Arcuate Ligament Syndrome: Compression of celiac trunk by fibrous arch of diaphragm causing postprandial epigastric pain and weight loss.'
      },
      {
        id: 'lbl-left-gastric',
        name: 'Left Gastric Artery',
        x: 44,
        y: 13,
        description: 'Smallest branch of celiac trunk. Ascends to gastroesophageal junction, gives esophageal branches, then courses along lesser curvature of stomach.',
        clinicalSignificance: 'Bleeding gastric ulcers on lesser curvature of stomach classically erode the left gastric artery.'
      },
      {
        id: 'lbl-splenic',
        name: 'Splenic Artery (Tortuous)',
        x: 75,
        y: 22,
        description: 'Courses tortuously along the superior border of the pancreas in the splenorenal ligament to reach the splenic hilum. Gives short gastric arteries and left gastro-omental artery.',
        clinicalSignificance: 'Short gastric arteries lack anastomoses; splenic vein thrombosis (from pancreatitis) causes gastric varices isolated to the fundus.'
      },
      {
        id: 'lbl-common-hepatic',
        name: 'Common Hepatic Artery',
        x: 30,
        y: 20,
        description: 'Passes rightward towards the liver, dividing into gastroduodenal artery and proper hepatic artery within the hepatoduodenal ligament (portal triad).',
        clinicalSignificance: 'The Pringle maneuver (cross-clamping hepatoduodenal ligament) compresses the proper hepatic artery and portal vein to control hepatic hemorrhage.'
      },
      {
        id: 'lbl-sma',
        name: 'Superior Mesenteric Artery (SMA - L1)',
        x: 50,
        y: 47,
        description: 'Arises at L1 behind neck of pancreas, crosses anterior to uncinate process and 3rd (horizontal) part of duodenum. Supplies embryonic midgut.',
        clinicalSignificance: 'SMA Syndrome: Acute angulation of SMA over 3rd part of duodenum causes duodenal obstruction, particularly in severely cachectic or anorexic patients.'
      },
      {
        id: 'lbl-ima',
        name: 'Inferior Mesenteric Artery (IMA - L3)',
        x: 50,
        y: 75,
        description: 'Arises at L3 approximately 3-4 cm above aortic bifurcation. Supplies embryonic hindgut (distal 1/3 transverse colon, descending, sigmoid, upper rectum).',
        clinicalSignificance: 'Water-shed ischemia: Splenic flexure (Griffiths point, SMA-IMA junction) and rectosigmoid junction (Sudeck point) are most vulnerable to ischemic colitis.'
      }
    ]
  },
  {
    id: 'diagram-cervical-triangles',
    title: 'Anterior & Posterior Triangles of the Neck & Neurovascular Bundles',
    category: 'Head & Neck Anatomy',
    type: 'cervical_triangles',
    description: 'Topographical triangles of the neck demarcated by the Sternocleidomastoid (SCM), trapezius, and digastric muscles.',
    credit: 'MedicStrong Medical Illustrations / Adapted from Netter & Last Anatomy',
    labels: [
      {
        id: 'lbl-scm',
        name: 'Sternocleidomastoid Muscle (SCM - CN XI)',
        x: 52,
        y: 57,
        description: 'Key diagonal landmark of the neck dividing anterior and posterior cervical triangles. Innervated by Spinal Accessory Nerve (CN XI).',
        clinicalSignificance: 'Congenital Torticollis (Wry neck): SCM fibrosis/shortening causes ipsilateral head tilt and contralateral chin rotation.'
      },
      {
        id: 'lbl-carotid-triangle',
        name: 'Carotid Triangle (Carotid Sheath)',
        x: 38,
        y: 50,
        description: 'Bounded by SCM, superior belly of omohyoid, and posterior belly of digastric. Houses the Carotid Sheath: Common Carotid, Internal Jugular Vein, and Vagus Nerve (CN X).',
        clinicalSignificance: 'Site for carotid endarterectomy; hazards include Hypoglossal nerve (CN XII), Vagus nerve (recurrent laryngeal), and Ansa cervicalis.'
      },
      {
        id: 'lbl-submandibular',
        name: 'Submandibular (Digastric) Triangle',
        x: 48,
        y: 22,
        description: 'Bounded by lower border of mandible and bellies of digastric muscle. Contains submandibular salivary gland, facial artery/vein, and hypoglossal nerve.',
        clinicalSignificance: 'Ludwig Angina: Rapidly spreading bilateral submandibular and sublingual cellulitis from mandibular dental infection risking acute airway compromise.'
      },
      {
        id: 'lbl-posterior-triangle',
        name: 'Posterior Triangle (Accessory Nerve & Plexus)',
        x: 74,
        y: 58,
        description: 'Bounded by SCM, trapezius, and middle 1/3 of clavicle. Traversed by CN XI, cutaneous branches of cervical plexus, and trunks of brachial plexus.',
        clinicalSignificance: 'CN XI courses superficial to prevertebral fascia in roof of posterior triangle, making it highly vulnerable to iatrogenic transection during lymph node biopsy.'
      },
      {
        id: 'lbl-muscular-triangle',
        name: 'Muscular Triangle & Thyroid Gland',
        x: 26,
        y: 67,
        description: 'Bounded by anterior midline, superior belly of omohyoid, and lower SCM. Contains infrahyoid "strap" muscles, thyroid gland, and trachea.',
        clinicalSignificance: 'Thyroidectomy hazard: External branch of Superior Laryngeal Nerve (innervates cricothyroid) and Recurrent Laryngeal Nerve (vocal cords).'
      }
    ]
  },
  {
    id: 'diagram-acid-base',
    title: 'Acid-Base Davenport Nomogram & Arterial Blood Gas (ABG) Matrix',
    category: 'Renal & Respiratory Physiology',
    type: 'acid_base',
    description: 'Systematic clinical diagnostic matrix correlating arterial pH, PaCO2, and serum bicarbonate (HCO3-) with acute and chronic compensatory responses.',
    credit: 'MedicStrong Medical Physiology / Adapted from Costanzo & West Respiratory Physiology',
    labels: [
      {
        id: 'lbl-abg-normal',
        name: 'Normal ABG Homeostatic Baseline',
        x: 52,
        y: 47,
        description: 'Arterial pH: 7.35 - 7.45 (optimal 7.40); PaCO2: 35 - 45 mmHg (optimal 40); [HCO3-]: 22 - 26 mEq/L (optimal 24).',
        clinicalSignificance: 'Henderson-Hasselbalch equation: pH = 6.1 + log([HCO3-] / [0.03 × PaCO2]). Ratio of HCO3- to PaCO2 dictates pH.'
      },
      {
        id: 'lbl-met-acidosis',
        name: 'Metabolic Acidosis (MUDPILES / High Anion Gap)',
        x: 32,
        y: 65,
        description: 'Primary fall in [HCO3-] below 22 mEq/L causing pH < 7.35. Anion Gap = Na - (Cl + HCO3); normal is 8 - 12 mEq/L.',
        clinicalSignificance: 'High Anion Gap Acidosis (MUDPILES): Methanol, Uremia, DKA, Propylene glycol, Iron/INH, Lactic acidosis, Ethylene glycol, Salicylates. Winter\'s formula: Expected PCO2 = 1.5(HCO3-) + 8 ± 2.'
      },
      {
        id: 'lbl-met-alkalosis',
        name: 'Metabolic Alkalosis (Vomiting & Diuretics)',
        x: 75,
        y: 25,
        description: 'Primary elevation in [HCO3-] > 26 mEq/L causing pH > 7.45. Compensatory hypoventilation increases PaCO2.',
        clinicalSignificance: 'Saline-responsive (Urine Cl < 20): Vomiting, gastric suction, loop/thiazide diuretics. Saline-unresponsive (Urine Cl > 20): Hyperaldosteronism (Conn syndrome), Cushing syndrome.'
      },
      {
        id: 'lbl-resp-acidosis',
        name: 'Respiratory Acidosis (Alveolar Hypoventilation)',
        x: 33,
        y: 25,
        description: 'Primary elevation in PaCO2 > 45 mmHg causing pH < 7.35 due to central depression (opioids), neuromuscular weakness (ALS, GBS), or COPD.',
        clinicalSignificance: 'Renal compensation: In acute acidosis, kidneys retain 1 mEq/L HCO3- per 10 mmHg PaCO2 rise; in chronic acidosis (e.g. COPD), kidneys retain 3.5 mEq/L HCO3-.'
      },
      {
        id: 'lbl-resp-alkalosis',
        name: 'Respiratory Alkalosis (Hyperventilation)',
        x: 75,
        y: 65,
        description: 'Primary reduction in PaCO2 < 35 mmHg causing pH > 7.45. Triggered by panic attacks, high-altitude hypoxia, pulmonary embolism, or early sepsis.',
        clinicalSignificance: 'Early salicylate toxicity causes primary respiratory alkalosis (direct medullary stimulation), followed by anion gap metabolic acidosis (mixed disorder).'
      }
    ]
  },
  {
    id: 'diagram-malaria-lifecycle',
    title: 'Plasmodium Falciparum Life Cycle & Erythrocytic Schizogony',
    category: 'Medical Parasitology & Microbiology',
    type: 'malaria_lifecycle',
    description: 'Biphasic developmental cycle of Plasmodium species: sexual sporogony in female Anopheles mosquito and asexual schizogony in human liver and erythrocytes.',
    credit: 'MedicStrong Tropical Medicine & Infectious Disease / Adapted from Manson Tropical Diseases',
    labels: [
      {
        id: 'lbl-sporozoite',
        name: 'Sporozoite Inoculation & Hepatic Invasion',
        x: 25,
        y: 22,
        description: 'Female Anopheles mosquito injects motile sporozoites during blood meal. Sporozoites travel hematogenously to liver and invade hepatocytes within 30 minutes.',
        clinicalSignificance: 'Pre-erythrocytic phase is asymptomatic; sporozoites bind circumsporozoite protein (CSP) on hepatocyte surface (target of RTS,S / R21 malaria vaccines).'
      },
      {
        id: 'lbl-hepatic-schizogony',
        name: 'Hepatic Schizogony & Hypnozoites',
        x: 25,
        y: 35,
        description: 'Sporozoites replicate asexually into thousands of merozoites per liver schizont over 6-16 days.',
        clinicalSignificance: 'P. vivax and P. ovale form dormant hepatic hypnozoites that cause relapsing malaria months later; Primaquine or Tafenoquine is mandatory for radical cure.'
      },
      {
        id: 'lbl-ring-stage',
        name: 'Erythrocytic Ring Stage Trophozoite',
        x: 22,
        y: 58,
        description: 'Merozoites invade erythrocytes. Early trophozoite appears on Giemsa stain as a delicate blue cytoplasmic ring with red chromatin dot ("headphone" sign).',
        clinicalSignificance: 'P. falciparum exhibits multiple ring forms per RBC, appliqué/accolé forms on RBC periphery, and high parasitemia (>5% RBCs infected).'
      },
      {
        id: 'lbl-schizont-rupture',
        name: 'Erythrocytic Schizont Rupture & Paroxysm',
        x: 32,
        y: 60,
        description: 'Mature schizont containing 8-24 merozoites ruptures, releasing pyrogens and heme pigment (hemozoin) into the circulation.',
        clinicalSignificance: 'Triggers the classic malaria paroxysm (cold shake → high spike fever → diaphoresis). P. falciparum paroxysms are malignant tertian (every 48 hrs or continuous).'
      },
      {
        id: 'lbl-gametocyte',
        name: 'Crescent-Shaped Gametocyte (P. falciparum)',
        x: 64,
        y: 50,
        description: 'Some merozoites differentiate into sexual microgametocytes (male) and macrogametocytes (female). In P. falciparum, they are uniquely crescent or banana-shaped.',
        clinicalSignificance: 'Gametocytes do not cause symptoms in humans but are taken up by female Anopheles mosquitoes to perpetuate malaria transmission in Nigeria and Sub-Saharan Africa.'
      },
      {
        id: 'lbl-mosquito-cycle',
        name: 'Mosquito Midgut Fertilization (Sporogony)',
        x: 75,
        y: 75,
        description: 'Inside mosquito midgut, gametes fertilize to form a motile ookinete, which penetrates gut wall to become an oocyst. Oocyst bursts to release sporozoites into salivary glands.',
        clinicalSignificance: 'Mosquito vector control with Insecticide-Treated Nets (ITNs) and indoor residual spraying disrupts the sporogonic cycle.'
      }
    ]
  },
  {
    id: 'diagram-antimicrobial-targets',
    title: 'Antimicrobial Drug Targets & Mechanisms of Bacterial/Parasitic Inhibition',
    category: 'Medical Pharmacology',
    type: 'antimicrobial_targets',
    description: 'Molecular targets of major antibacterial and antimalarial classes: Cell wall synthesis, 30S/50S ribosomes, DNA gyrase, and folate synthesis.',
    credit: 'MedicStrong Clinical Pharmacology / Adapted from Katzung & Rang & Dale Pharmacology',
    labels: [
      {
        id: 'lbl-target-cellwall',
        name: 'Cell Wall Synthesis (Beta-Lactams & Glycopeptides)',
        x: 30,
        y: 22,
        description: 'Penicillins, Cephalosporins, and Carbapenems bind Penicillin-Binding Proteins (PBPs / transpeptidases) to block peptidoglycan cross-linking. Vancomycin binds D-Ala-D-Ala.',
        clinicalSignificance: 'MRSA resistance is mediated by mecA gene encoding PBP2a, which has low affinity for beta-lactams. Vancomycin resistance (VRE) is due to D-Ala-D-Lactate alteration.'
      },
      {
        id: 'lbl-target-30s',
        name: '30S Ribosomal Subunit ("Buy AT 30")',
        x: 30,
        y: 42,
        description: 'Aminoglycosides (Gentamicin, Amikacin) bind 30S to cause mRNA misreading (bactericidal). Tetracyclines/Doxycycline block aminoacyl-tRNA attachment to A-site (bacteriostatic).',
        clinicalSignificance: 'Aminoglycosides cause dose-dependent nephrotoxicity (acute tubular necrosis) and irreversible ototoxicity. Tetracyclines cause tooth discoloration in children <8 years.'
      },
      {
        id: 'lbl-target-50s',
        name: '50S Ribosomal Subunit ("CELL at 50")',
        x: 70,
        y: 42,
        description: 'Macrolides (Azithromycin, Erythromycin) and Clindamycin block peptide translocation; Chloramphenicol blocks peptidyl transferase; Linezolid prevents 50S/30S initiation complex.',
        clinicalSignificance: 'Clindamycin is classically associated with Clostridioides difficile pseudomembranous colitis. Chloramphenicol causes aplastic anemia and Gray Baby Syndrome.'
      },
      {
        id: 'lbl-target-gyrase',
        name: 'DNA Topoisomerase / Gyrase (Fluoroquinolones)',
        x: 30,
        y: 62,
        description: 'Ciprofloxacin and Levofloxacin inhibit bacterial DNA gyrase (Topoisomerase II) in Gram-negatives and Topoisomerase IV in Gram-positives, causing DNA strand breaks.',
        clinicalSignificance: 'Black Box Warning: Tendonitis and tendon rupture (especially Achilles tendon), QT prolongation, and cartilage damage (contraindicated in pregnancy/children).'
      },
      {
        id: 'lbl-target-folate',
        name: 'Folate Synthesis Pathway (TMP-SMX)',
        x: 70,
        y: 62,
        description: 'Sulfamethoxazole inhibits Dihydropteroate Synthase (PABA analog). Trimethoprim inhibits Dihydrofolate Reductase (DHFR). Sequential blockade is bactericidal.',
        clinicalSignificance: 'First-line for Pneumocystis jirovecii prophylaxis/treatment and uncomplicated UTIs. Adverse effects: Hyperkalemia, bone marrow suppression, Stevens-Johnson syndrome.'
      },
      {
        id: 'lbl-target-antimalarials',
        name: 'Artemisinin-Based Combination Therapies (ACTs)',
        x: 50,
        y: 80,
        description: 'Artemisinin derivatives (Artemether, Artesunate) possess an endoperoxide bridge cleaved by intraerythrocytic iron, generating free radicals that alkylate parasitic proteins.',
        clinicalSignificance: 'WHO and Nigerian National Guidelines first-line treatment for uncomplicated P. falciparum malaria: Artemether-Lumefantrine (AL) or Artesunate-Amodiaquine.'
      }
    ]
  },
  {
    id: 'diagram-lipoproteins',
    title: 'Lipoprotein Metabolism & Transport (Chylomicron, VLDL, LDL, HDL)',
    category: 'Medical Biochemistry',
    type: 'lipoproteins',
    description: 'Pathways of dietary (exogenous) and hepatic (endogenous) lipid transport, receptor-mediated endocytosis, and reverse cholesterol transport.',
    credit: 'MedicStrong Biochemistry Core / Adapted from Harper Illustrated Biochemistry & Lehninger',
    labels: [
      {
        id: 'lbl-chylomicron',
        name: 'Chylomicrons & Dietary Triglycerides (Apo B-48)',
        x: 17,
        y: 20,
        description: 'Assembled in enterocytes carrying dietary triglycerides and fat-soluble vitamins. Characterized by Apo B-48 (truncated B-100 via mRNA editing).',
        clinicalSignificance: 'Acquires Apo C-II (activates Lipoprotein Lipase in adipose/muscle) and Apo E (hepatic remnant uptake) from HDL. Deficient LPL causes Familial Chylomicronemia (Type I).'
      },
      {
        id: 'lbl-vldl',
        name: 'VLDL & Endogenous Triglycerides (Apo B-100)',
        x: 17,
        y: 60,
        description: 'Synthesized and secreted by hepatocytes carrying endogenous triglycerides to peripheral tissues. Contains full-length Apo B-100.',
        clinicalSignificance: 'Hydrolysis of VLDL triglycerides by LPL generates Intermediate-Density Lipoprotein (IDL) and ultimately Low-Density Lipoprotein (LDL).'
      },
      {
        id: 'lbl-lpl',
        name: 'Lipoprotein Lipase (LPL) on Endothelium',
        x: 50,
        y: 45,
        description: 'Extracellular enzyme anchored to luminal surface of capillary endothelial cells in adipose tissue, skeletal muscle, and myocardium. Activated by Apo C-II.',
        clinicalSignificance: 'Insulin stimulates LPL in adipose tissue (promoting fat storage) while inhibiting hormone-sensitive lipase (preventing lipolysis).'
      },
      {
        id: 'lbl-ldl',
        name: 'LDL Particle & LDL Receptor (Apo B-100)',
        x: 83,
        y: 20,
        description: 'Principal carrier of cholesterol to peripheral cells. Internalized via clathrin-coated pits by the LDL Receptor (LDLR) binding Apo B-100.',
        clinicalSignificance: 'Familial Hypercholesterolemia (Type IIa): Mutation in LDLR or PCSK9 causes severe hypercholesterolemia, tendon xanthomas (Achilles tendon), and premature CAD.'
      },
      {
        id: 'lbl-hdl',
        name: 'HDL & Reverse Cholesterol Transport (Apo A-I)',
        x: 83,
        y: 60,
        description: 'Secreted by liver and intestine as nascent disk containing Apo A-I. Extracts free cholesterol from peripheral tissues and foam cells via ABCA1.',
        clinicalSignificance: 'LCAT (Lecithin-Cholesterol Acyltransferase) esterifies free cholesterol into hydrophobic core. Cardioprotective biomarker ("Good cholesterol").'
      }
    ]
  },
  {
    id: 'diagram-bone-haversian',
    title: 'Compact Bone Microarchitecture & The Osteon (Haversian System)',
    category: 'Histology & Bone Biology',
    type: 'bone_haversian',
    description: 'Structural unit of compact (cortical) bone: Concentric lamellae, osteocytes within lacunae, canalicular network, and central neurovascular bundle.',
    credit: 'MedicStrong Medical Histology / Adapted from Junqueira Basic Histology & Wheater Functional Histology',
    labels: [
      {
        id: 'lbl-haversian-canal',
        name: 'Haversian (Central) Canal & VAN',
        x: 50,
        y: 50,
        description: 'Longitudinal cylindrical channel running parallel to long axis of bone. Contains small blood vessels (arteriole, venule), unmyelinated nerves, and endosteal lining.',
        clinicalSignificance: 'Supplies nutrients and oxygen to surrounding osteocytes via radiating microscopic canalicular fluid channels.'
      },
      {
        id: 'lbl-lamellae',
        name: 'Concentric Lamellae (Collagen & Hydroxyapatite)',
        x: 50,
        y: 20,
        description: 'Parallel layers of bone matrix arranged concentrically (typically 4-20 rings) around the central canal. Composed of Type I collagen fibers alternating at 90° angles.',
        clinicalSignificance: 'Alternating collagen orientation across adjacent lamellae provides remarkable resistance to torsion and bending forces.'
      },
      {
        id: 'lbl-lacunae',
        name: 'Lacunae Housing Osteocytes',
        x: 62,
        y: 50,
        description: 'Small lenticular cavities between lamellae each containing a single mature osteocyte (former osteoblast trapped during matrix mineralization).',
        clinicalSignificance: 'Osteocytes are mechanosensory cells: They detect mechanical strain and secrete sclerostin to inhibit osteoblast differentiation when bone is underloaded.'
      },
      {
        id: 'lbl-canaliculi',
        name: 'Canaliculi & Osteocytic Gap Junctions',
        x: 75,
        y: 50,
        description: 'Microscopic radiating tubules connecting lacunae with each other and the central canal. Dendritic processes of osteocytes link via Connexin-43 gap junctions.',
        clinicalSignificance: 'Essential for metabolic exchange because mineralized bone matrix is impermeable to standard diffusion.'
      },
      {
        id: 'lbl-volkmann',
        name: 'Volkmann (Perforating) Canals',
        x: 50,
        y: 90,
        description: 'Transverse channels running perpendicularly to Haversian canals, transmitting vessels from the periosteum and endosteum.',
        clinicalSignificance: 'Do not have concentric lamellae; interconnect adjacent osteons and provide collateral vascular pathways during bone remodeling.'
      }
    ]
  },
  {
    id: 'diagram-action-potential',
    title: 'Neuronal Action Potential & Voltage-Gated Ion Conductances',
    category: 'Neurophysiology',
    type: 'action_potential',
    description: 'Electrophysiological trajectory of the action potential: Resting potential, threshold, rapid Phase 0 depolarization, repolarization, and hyperpolarizing afterpotential.',
    credit: 'MedicStrong Medical Physiology / Adapted from Guyton & Hall & Berne & Levy Physiology',
    labels: [
      {
        id: 'lbl-ap-resting',
        name: 'Resting Membrane Potential (-70 mV)',
        x: 25,
        y: 67,
        description: 'Maintained by high resting K+ permeability via non-gated "leak" channels and the electrogenic Na+/K+-ATPase pump (3 Na+ out, 2 K+ in).',
        clinicalSignificance: 'Hyperkalemia partially depolarizes resting membrane potential, bringing it closer to threshold and initially increasing excitability (arrhythmia risk).'
      },
      {
        id: 'lbl-ap-threshold',
        name: 'Threshold Potential (-55 mV)',
        x: 32,
        y: 57,
        description: 'Critical membrane potential at which the inward regenerative Na+ current exceeds the outward K+ current, initiating the all-or-none explosive upstroke.',
        clinicalSignificance: 'Local anesthetics (Lidocaine, Bupivacaine) block voltage-gated Na+ channels from the inside, preventing reaching threshold.'
      },
      {
        id: 'lbl-ap-depol',
        name: 'Phase 0 Rapid Depolarization (INa)',
        x: 38,
        y: 28,
        description: 'Massive, rapid activation of voltage-gated Na+ channels (m-gates open). Inward Na+ influx drives membrane potential towards ENa (+60 mV), peaking at ~+30 mV.',
        clinicalSignificance: 'Tetrodotoxin (Pufferfish) and Saxitoxin (Red tide) bind and block voltage-gated Na+ channels, paralyzing nerve and muscle action potentials.'
      },
      {
        id: 'lbl-ap-repol',
        name: 'Repolarization Phase (IK & Na+ Inactivation)',
        x: 65,
        y: 28,
        description: 'Voltage-gated Na+ channels inactivate (h-gates close). Delayed rectifier voltage-gated K+ channels open, permitting massive outward K+ efflux.',
        clinicalSignificance: 'Absolute refractory period extends from Phase 0 to late repolarization: Na+ channel inactivation prevents ANY second action potential.'
      },
      {
        id: 'lbl-ap-hyperpol',
        name: 'Hyperpolarizing Afterpotential (Undershoot to -90 mV)',
        x: 73,
        y: 82,
        description: 'Voltage-gated K+ channels remain open transiently after Vm reaches resting level, driving potential closer to the K+ equilibrium potential (EK = -90 mV).',
        clinicalSignificance: 'Corresponds to the relative refractory period: A supranormal stimulus can trigger an action potential because some Na+ channels have recovered from inactivation.'
      }
    ]
  },
  {
    id: 'diagram-virchow-triad',
    title: 'Virchow Triad & Pathogenesis of Intravascular Thrombosis',
    category: 'Medical Pathology',
    type: 'virchow_triad',
    description: 'The three classic pathophysiological determinants of thrombus formation: Endothelial injury, Stasis or turbulent blood flow, and Hypercoagulability.',
    credit: 'MedicStrong Pathology Core / Adapted from Robbins & Cotran Pathologic Basis of Disease',
    labels: [
      {
        id: 'lbl-triad-endothelial',
        name: 'Endothelial Injury (Dominant Arterial Driver)',
        x: 50,
        y: 13,
        description: 'Loss of normal antithrombotic endothelium (prostacyclin, nitric oxide, thrombomodulin, tPA) exposes prothrombotic subendothelial matrix (vWF, tissue factor, collagen).',
        clinicalSignificance: 'Primary cause of arterial thrombosis in atherosclerosis, acute myocardial infarction, hypertension, and vasculitis.'
      },
      {
        id: 'lbl-triad-stasis',
        name: 'Stasis / Turbulent Blood Flow (Venous Driver)',
        x: 18,
        y: 80,
        description: 'Stasis prevents dilution and clearance of activated clotting factors and allows platelets to contact endothelium. Turbulence causes endothelial injury and countercurrent pockets.',
        clinicalSignificance: 'Deep Vein Thrombosis (DVT) in bedridden/post-surgical patients, aneurysm sac thrombi, and left atrial appendage thrombus in Atrial Fibrillation (risk of stroke).'
      },
      {
        id: 'lbl-triad-hypercoagulable',
        name: 'Hypercoagulability (Thrombophilia)',
        x: 82,
        y: 80,
        description: 'Primary (inherited) or secondary (acquired) hypercoagulable state altering the balance of procoagulant and anticoagulant forces.',
        clinicalSignificance: 'Factor V Leiden (resistance to activated protein C), Prothrombin G20210A mutation, Antithrombin III deficiency, Antiphospholipid syndrome, and malignancy (Trousseau sign).'
      },
      {
        id: 'lbl-triad-zahn',
        name: 'Lines of Zahn & Thrombus Morphology',
        x: 50,
        y: 53,
        description: 'Gross and microscopic alternating pale laminations of platelets and fibrin admixed with darker erythrocyte-rich layers.',
        clinicalSignificance: 'Distinguishes an antemortem thrombus (formed in flowing blood) from a postmortem "currant jelly / chicken fat" clot (uniform, non-adherent).'
      }
    ]
  },
  {
    id: 'diagram-krebs-cycle',
    title: 'Krebs (TCA / Citric Acid) Cycle & Metabolic Checkpoints',
    category: 'Medical Biochemistry',
    type: 'krebs_cycle',
    description: 'The cyclic central metabolic hub inside the mitochondrial matrix that oxidizes Acetyl-CoA into CO2, producing high-energy electron carriers (3 NADH, 1 FADH2) and 1 GTP per turn.',
    credit: 'MedicStrong Biochemistry Pathway Map / Harper\'s Illustrated Biochemistry',
    labels: [
      {
        id: 'lbl-citrate-synthase',
        name: 'Citrate Synthase (Step 1)',
        x: 50,
        y: 12,
        description: 'Condenses Oxaloacetate (4C) + Acetyl-CoA (2C) -> Citrate (6C). Hydrolysis of high-energy thioester bond drives the reaction irreversibly forward.',
        clinicalSignificance: 'Inhibited by ATP, NADH, Citrate, and Succinyl-CoA; activated by ADP.'
      },
      {
        id: 'lbl-aconitase',
        name: 'Aconitase & Fluoroacetate Toxicity (Step 2)',
        x: 75,
        y: 24,
        description: 'Isomerizes Citrate to Isocitrate via the cis-aconitate intermediate containing an iron-sulfur [4Fe-4S] cluster.',
        clinicalSignificance: 'Fluoroacetate (rat poison / pesticide) is metabolized into fluorocitrate, which suicide-inhibits aconitase, shutting down cellular respiration and causing fatal cardiac/CNS toxicity.'
      },
      {
        id: 'lbl-isocitrate-dh',
        name: 'Isocitrate Dehydrogenase (RATE-LIMITING STEP 3)',
        x: 88,
        y: 48,
        description: 'Oxidative decarboxylation: converts Isocitrate (6C) -> alpha-Ketoglutarate (5C) + CO2, reducing NAD+ -> NADH. Primary rate-limiting enzyme of the TCA cycle.',
        clinicalSignificance: 'Allosterically ACTIVATED by ADP and Ca2+ (muscle contraction signal); strongly INHIBITED by ATP and NADH (energy excess).'
      },
      {
        id: 'lbl-alphakg-dh',
        name: 'alpha-Ketoglutarate Dehydrogenase & Arsenite Toxicity (Step 4)',
        x: 76,
        y: 72,
        description: 'Converts alpha-Ketoglutarate (5C) -> Succinyl-CoA (4C) + CO2, reducing NAD+ -> NADH. Multienzyme complex requiring the 5 TLCFN cofactors: Thiamine (B1), Lipoic acid, Coenzyme A (B5), FAD (B2), NAD+ (B3).',
        clinicalSignificance: 'Arsenite binds to the lipoic acid cofactor sulfhydryl groups, inhibiting alpha-KGDH and Pyruvate Dehydrogenase, producing garlic-odor breath, vomiting, QT prolongation, and encephalopathy.'
      },
      {
        id: 'lbl-succinyl-synthase',
        name: 'Succinyl-CoA Synthetase / Thiokinase (Step 5)',
        x: 50,
        y: 88,
        description: 'Cleaves the high-energy thioester bond of Succinyl-CoA to form Succinate. The only substrate-level phosphorylation step in the TCA cycle: generates 1 GTP (convertible to ATP).',
        clinicalSignificance: 'Succinyl-CoA is also a precursor for heme synthesis (condenses with glycine via ALA synthase, vitamin B6-dependent).'
      },
      {
        id: 'lbl-succinate-dh',
        name: 'Succinate Dehydrogenase / Complex II (Step 6)',
        x: 24,
        y: 72,
        description: 'Oxidizes Succinate to Fumarate, transferring electrons to FAD -> FADH2. This enzyme is embedded directly in the inner mitochondrial membrane as Complex II of the ETC.',
        clinicalSignificance: 'Direct physical link between the Citric Acid Cycle and the Electron Transport Chain. Malonate is a classic competitive inhibitor.'
      },
      {
        id: 'lbl-fumarase',
        name: 'Fumarase (Step 7)',
        x: 12,
        y: 48,
        description: 'Stereospecific trans-hydration of Fumarate to L-Malate across the double bond.',
        clinicalSignificance: 'Fumarase deficiency is a rare inborn error of metabolism causing severe infantile encephalopathy, hypotonia, and fumaric aciduria.'
      },
      {
        id: 'lbl-malate-dh',
        name: 'Malate Dehydrogenase (Step 8)',
        x: 24,
        y: 24,
        description: 'Oxidizes L-Malate back to Oxaloacetate (OAA), generating the 3rd molecule of NADH and completing the catalytic cycle.',
        clinicalSignificance: 'Also participates in the Malate-Aspartate Shuttle, which transfers cytosolic reducing equivalents from glycolysis into the mitochondrial matrix.'
      }
    ]
  },
  {
    id: 'diagram-electron-transport',
    title: 'Electron Transport Chain & Oxidative Phosphorylation',
    category: 'Medical Biochemistry',
    type: 'electron_transport',
    description: 'The inner mitochondrial membrane respiratory complexes (I-IV) that transfer electrons from NADH and FADH2 to Molecular Oxygen, generating a proton-motive gradient that drives ATP Synthase (Complex V).',
    credit: 'MedicStrong Biochemistry Core / Lehninger Principles of Biochemistry',
    labels: [
      {
        id: 'lbl-etc-complex1',
        name: 'Complex I (NADH Dehydrogenase / CoQ Oxidoreductase)',
        x: 16,
        y: 45,
        description: 'Transfers 2 electrons from NADH to Ubiquinone (CoQ), pumping 4 H+ across the inner mitochondrial membrane into the intermembrane space.',
        clinicalSignificance: 'Inhibited by Rotenone (fish poison/pesticide) and barbiturates. Leber Hereditary Optic Neuropathy (LHON) involves mtDNA mutations in Complex I.'
      },
      {
        id: 'lbl-etc-complex2',
        name: 'Complex II (Succinate Dehydrogenase)',
        x: 32,
        y: 60,
        description: 'Receives electrons from FADH2 (succinate -> fumarate in TCA cycle) and transfers them to Ubiquinone without pumping any protons across the membrane.',
        clinicalSignificance: 'Only respiratory complex that does NOT pump protons and the only complex entirely encoded by nuclear DNA (no mtDNA genes).'
      },
      {
        id: 'lbl-etc-coq',
        name: 'Coenzyme Q10 / Ubiquinone (Mobile Lipid Shuttle)',
        x: 42,
        y: 45,
        description: 'Small, lipophilic benzoquinone molecule freely diffusing within the lipid bilayer of the inner mitochondrial membrane. Accepts electrons from Complex I and II.',
        clinicalSignificance: 'Statin medications inhibit HMG-CoA reductase, which blocks synthesis of mevalonate and CoQ10, contributing to statin-induced myopathy.'
      },
      {
        id: 'lbl-etc-complex3',
        name: 'Complex III (Cytochrome bc1 Complex)',
        x: 54,
        y: 45,
        description: 'Transfers electrons from reduced CoQH2 through the Q-cycle to Cytochrome c, pumping 4 H+ into the intermembrane space.',
        clinicalSignificance: 'Inhibited by Antimycin A (antifungal toxin), halting downstream electron flow.'
      },
      {
        id: 'lbl-etc-complex4',
        name: 'Complex IV (Cytochrome c Oxidase & Cyanide / CO Target)',
        x: 72,
        y: 45,
        description: 'Transfers electrons from Cytochrome c to terminal electron acceptor O2, reducing it to H2O while pumping 2 H+ into the intermembrane space. Contains heme a3 and copper centers (CuA, CuB).',
        clinicalSignificance: 'LETHALLY INHIBITED by Cyanide (CN-), Carbon Monoxide (CO), Hydrogen Sulfide (H2S), and Azide. Inhibiting Complex IV arrests aerobic ATP production instantly.'
      },
      {
        id: 'lbl-etc-complex5',
        name: 'Complex V (ATP Synthase / F0F1 ATPase)',
        x: 88,
        y: 45,
        description: 'Harnesses the electrochemical proton gradient (proton-motive force) as H+ flow through the F0 rotor channel into the matrix, rotating the F1 headpiece to synthesize ATP from ADP + Pi.',
        clinicalSignificance: 'Inhibited directly by Oligomycin (blocks F0 pore). Without electron flow dissipation, the proton gradient builds up and halts electron flow.'
      },
      {
        id: 'lbl-etc-uncouplers',
        name: 'Chemical Uncouplers (2,4-DNP, Aspirin & Thermogenin)',
        x: 50,
        y: 18,
        description: 'Compounds that increase the inner membrane permeability to protons, allowing H+ to bypass ATP Synthase. Electron transport speeds up, but energy is dissipated entirely as HEAT.',
        clinicalSignificance: '2,4-Dinitrophenol (illicit weight-loss drug) and severe Aspirin (salicylate) overdose cause fatal hyperthermia, metabolic acidosis, and profuse sweating.'
      }
    ]
  },
  {
    id: 'diagram-urea-cycle',
    title: 'Urea Cycle & Hepatic Ammonia Detoxification',
    category: 'Medical Biochemistry',
    type: 'urea_cycle',
    description: 'The 5-enzyme hepatic pathway spanning the mitochondrial matrix and cytosol that detoxifies toxic ammonium (NH4+) into non-toxic urea for renal excretion.',
    credit: 'MedicStrong Biochemistry Core / Netter Illustrated Biochemistry',
    labels: [
      {
        id: 'lbl-cps1',
        name: 'Carbamoyl Phosphate Synthetase I (CPS-I, RATE-LIMITING)',
        x: 25,
        y: 22,
        description: 'Mitochondrial enzyme: CO2 + NH4+ + 2 ATP -> Carbamoyl Phosphate. Requires N-acetylglutamate (NAG) as an obligatory allosteric activator.',
        clinicalSignificance: 'CPS-I deficiency causes severe neonatal hyperammonemia, lethargy, and seizures WITHOUT orotic aciduria (distinguishes it from OTC deficiency).'
      },
      {
        id: 'lbl-otc',
        name: 'Ornithine Transcarbamylase / OTC (Most Common Deficiency)',
        x: 75,
        y: 22,
        description: 'Mitochondrial enzyme: combines Carbamoyl Phosphate + Ornithine -> Citrulline. Citrulline is then transported into the cytosol via the ORNT1 transporter.',
        clinicalSignificance: 'X-linked recessive inborn error (most common urea cycle disorder). Excess carbamoyl phosphate shunts into pyrimidine synthesis, causing massive urinary orotic acid with hyperammonemia.'
      },
      {
        id: 'lbl-ass',
        name: 'Argininosuccinate Synthetase (Step 3, Cytosol)',
        x: 82,
        y: 65,
        description: 'Cytosolic enzyme: combines Citrulline + Aspartate (source of the 2nd urea nitrogen) + ATP -> Argininosuccinate.',
        clinicalSignificance: 'Deficiency causes Classic Citrullinemia (Type I), characterized by elevated blood citrulline and hyperammonemia.'
      },
      {
        id: 'lbl-asl',
        name: 'Argininosuccinate Lyase (Step 4, Cytosol)',
        x: 50,
        y: 82,
        description: 'Cleaves Argininosuccinate -> Arginine + Fumarate. The generated Fumarate directly enters the Krebs cycle (the "Krebs bicycle" link).',
        clinicalSignificance: 'Deficiency produces Argininosuccinic aciduria; managed by arginine supplementation and nitrogen scavenger therapy (sodium phenylbutyrate).'
      },
      {
        id: 'lbl-arginase',
        name: 'Arginase (Step 5, Cytosol)',
        x: 18,
        y: 65,
        description: 'Hydrolyzes Arginine -> Urea + Ornithine. Urea enters the systemic circulation for renal excretion; Ornithine is shuttled back into the mitochondrial matrix to restart the cycle.',
        clinicalSignificance: 'Arginase deficiency causes hyperargininemia with progressive spastic diplegia, microcephaly, and ataxia, but milder hyperammonemia than other cycle defects.'
      }
    ]
  },
  {
    id: 'diagram-wiggers-cycle',
    title: 'Cardiac Cycle & Synchronous Wiggers Pressure-Volume Alignment',
    category: 'Medical Physiology',
    type: 'wiggers_diagram',
    description: 'The complete physiological alignment of Left Ventricular, Aortic, and Left Atrial pressure curves with Ventricular Volume, Surface ECG (P-QRS-T), and Phonocardiogram Heart Sounds (S1-S4).',
    credit: 'MedicStrong Cardiovascular Physiology / Guyton & Hall Textbook of Medical Physiology',
    labels: [
      {
        id: 'lbl-wiggers-s1',
        name: 'S1 Heart Sound & Mitral Valve Closure ("Lub")',
        x: 20,
        y: 88,
        description: 'Onset of ventricular systole. The steep rise in LV pressure above LA pressure snaps the Mitral and Tricuspid atrioventricular valves closed.',
        clinicalSignificance: 'Loudest at the cardiac apex. Corresponds to the peak of the R wave on ECG.'
      },
      {
        id: 'lbl-wiggers-isovol-contraction',
        name: 'Isovolumetric Contraction Phase (Systole)',
        x: 24,
        y: 42,
        description: 'Phase between Mitral valve closure and Aortic valve opening. All four heart valves are closed: LV volume remains constant at End-Diastolic Volume (EDV ~120 mL) while LV pressure surges dramatically from 10 to 80 mmHg.',
        clinicalSignificance: 'Steepest rate of pressure rise (max dP/dt), an accurate index of myocardial contractility.'
      },
      {
        id: 'lbl-wiggers-rapid-ejection',
        name: 'Rapid Ventricular Ejection & Peak Systolic Pressure',
        x: 36,
        y: 18,
        description: 'When LV pressure exceeds aortic diastolic pressure (80 mmHg), the aortic valve flies open. Stroke Volume (~70 mL) is rapidly propelled into the aorta, raising LV and aortic pressure to ~120 mmHg.',
        clinicalSignificance: 'Aortic Stenosis produces a harsh crescendo-decrescendo systolic ejection murmur during this phase radiating to the carotid arteries.'
      },
      {
        id: 'lbl-wiggers-s2',
        name: 'S2 Heart Sound & Aortic Valve Closure ("Dub")',
        x: 52,
        y: 88,
        description: 'End of ventricular systole. As the ventricle relaxes, aortic pressure exceeds LV pressure, snapping the Aortic and Pulmonic semilunar valves closed, creating the dicrotic notch (incisura).',
        clinicalSignificance: 'Loudest at the right 2nd intercostal space. Physiological splitting occurs on inspiration (A2 precedes P2 due to increased right-heart venous return).'
      },
      {
        id: 'lbl-wiggers-isovol-relaxation',
        name: 'Isovolumetric Relaxation Phase (Diastole)',
        x: 56,
        y: 45,
        description: 'Phase between Aortic valve closure and Mitral valve opening. All valves are closed: LV volume remains constant at End-Systolic Volume (ESV ~50 mL) while LV pressure plummets from 100 to near 0 mmHg.',
        clinicalSignificance: 'Active ATP-dependent SERCA calcium reuptake enables rapid diastolic relaxation (lusitropy).'
      },
      {
        id: 'lbl-wiggers-s3',
        name: 'Rapid Ventricular Inflow & S3 Heart Sound (Early Diastole)',
        x: 68,
        y: 88,
        description: 'When LV pressure drops below LA pressure, the mitral valve opens. Blood surges from atrium into ventricle, accounting for ~80% of ventricular filling.',
        clinicalSignificance: 'S3 ("Kentucky" gallop) is caused by sudden deceleration of rapid inflow into an overcompliant or dilated LV. Pathological in systolic heart failure and mitral regurgitation.'
      },
      {
        id: 'lbl-wiggers-s4',
        name: 'Atrial Kick & S4 Heart Sound (Late Diastole)',
        x: 88,
        y: 88,
        description: 'Atrial contraction (triggered by ECG P-wave) contributes the final ~20% of ventricular end-diastolic filling ("atrial kick").',
        clinicalSignificance: 'S4 ("Tennessee" gallop) occurs as atrium contracts against a stiff, non-compliant ventricle. Pathognomonic for LV hypertrophy (chronic hypertension, aortic stenosis, hypertrophic cardiomyopathy).'
      }
    ]
  },
  {
    id: 'diagram-nephron-countercurrent',
    title: 'Nephron Countercurrent Multiplier & Solute Transport',
    category: 'Medical Physiology',
    type: 'nephron_countercurrent',
    description: 'The architectural gradient of the juxtamedullary nephron and vasa recta that establishes a 300 to 1200 mOsm/kg medullary osmotic gradient, allowing urine concentration under the control of ADH.',
    credit: 'MedicStrong Renal Physiology / Vander\'s Renal Physiology',
    labels: [
      {
        id: 'lbl-nephron-glomerulus',
        name: 'Glomerulus & Bowman\'s Capsule (Filtration)',
        x: 18,
        y: 15,
        description: 'Glomerular filtration barrier composed of fenestrated endothelium, negative-charge basement membrane (heparan sulfate), and podocyte foot processes with slit diaphragms.',
        clinicalSignificance: 'Normal GFR = 120 mL/min. Nephrotic syndrome causes podocyte effacement with proteinuria >3.5 g/day and edema.'
      },
      {
        id: 'lbl-nephron-pct',
        name: 'Proximal Convoluted Tubule (PCT, 65% Reabsorption)',
        x: 32,
        y: 22,
        description: 'Reabsorbs 65% of filtered Na+, H2O, K+, and 100% of filtered Glucose and Amino Acids via Na+-dependent cotransporters (SGLT2). Brush border carbonic anhydrase reabsorbs HCO3-.',
        clinicalSignificance: 'Site of action for Carbonic Anhydrase inhibitors (Acetazolamide) and SGLT2 inhibitors (Empagliflozin). Fanconi syndrome is generalized PCT dysfunction.'
      },
      {
        id: 'lbl-nephron-descending',
        name: 'Thin Descending Limb (Water Permeable via AQP1)',
        x: 38,
        y: 55,
        description: 'Highly permeable to water via constitutive Aquaporin-1 channels; completely impermeable to NaCl. Water moves out into the hypertonic medullary interstitium, concentrating tubular fluid up to 1200 mOsm/kg at the hairpin turn.',
        clinicalSignificance: 'Osmotic diuretics (Mannitol) work here and in the PCT by retaining water in the tubular lumen.'
      },
      {
        id: 'lbl-nephron-tal',
        name: 'Thick Ascending Limb (TAL, NKCC2 Cotransporter & Loop Diuretics)',
        x: 52,
        y: 50,
        description: 'Impermeable to water. Actively reabsorbs Na+, K+, 2Cl- via the electroneutral NKCC2 cotransporter. Back-leak of K+ generates a lumen-positive transepithelial potential driving paracellular Ca2+ and Mg2+ reabsorption.',
        clinicalSignificance: 'LOOP DIURETICS (Furosemide, Bumetanide) inhibit NKCC2, dissipating the medullary osmotic gradient and causing profound diuresis + urinary loss of Ca2+ and Mg2+.'
      },
      {
        id: 'lbl-nephron-dct',
        name: 'Distal Convoluted Tubule (DCT, NCC Cotransporter & Thiazides)',
        x: 68,
        y: 22,
        description: 'Impermeable to water ("cortical diluting segment"). Reabsorbs Na+ and Cl- via the NCC cotransporter. Parathyroid Hormone (PTH) stimulates apical TRPV5 channels to reabsorb Ca2+.',
        clinicalSignificance: 'THIAZIDE DIURETICS inhibit NCC. Unlike loop diuretics, thiazides PROMOTE calcium retention, making them ideal for hypertensive patients with osteoporosis or recurrent calcium nephrolithiasis.'
      },
      {
        id: 'lbl-nephron-collecting',
        name: 'Cortical & Medullary Collecting Duct (Aldosterone & ADH V2 / AQP2)',
        x: 84,
        y: 48,
        description: 'Principal cells reabsorb Na+ via ENaC and secrete K+ under the control of Aldosterone. Antidiuretic Hormone (ADH / Vasopressin) binds basolateral V2 receptors (Gs -> cAMP), inserting Aquaporin-2 water channels into the apical membrane.',
        clinicalSignificance: 'Spironolactone and Amiloride block Aldosterone/ENaC (potassium-sparing). In Central Diabetes Insipidus (lack of ADH) or Nephrogenic DI (V2 resistance), urine cannot be concentrated, causing polyuria and hypernatremia.'
      }
    ]
  },
  {
    id: 'diagram-scapula-osteology',
    title: 'Scapula (Shoulder Blade): Anterior & Posterior Osteology',
    category: 'Gross Anatomy',
    type: 'scapula',
    description: 'Flat, triangular bone of the pectoral girdle articulating with the clavicle at the AC joint and the humerus at the glenohumeral joint, providing attachment for 17 muscles.',
    credit: 'MedicStrong Preclinical Osteology Atlas / Netter Plate 403',
    labels: [
      {
        id: 'lbl-scap-spine',
        name: 'Spine of the Scapula & Acromion',
        x: 52,
        y: 35,
        description: 'Prominent horizontal posterior ridge that separates the supraspinous fossa from the infraspinous fossa and terminates laterally in the flattened acromion process.',
        clinicalSignificance: 'Subacromial impingement syndrome occurs when the supraspinatus tendon is compressed beneath the acromion during overhead arm abduction.'
      },
      {
        id: 'lbl-scap-coracoid',
        name: 'Coracoid Process (Raven\'s Beak)',
        x: 28,
        y: 30,
        description: 'Hook-like anterolateral projection. Serves as origin for the short head of Biceps Brachii and Coracobrachialis, and insertion for Pectoralis Minor.',
        clinicalSignificance: 'Fractures can occur from direct trauma or avulsion by the coracoclavicular ligaments.'
      },
      {
        id: 'lbl-scap-glenoid',
        name: 'Glenoid Cavity & Labrum',
        x: 75,
        y: 38,
        description: 'Shallow pear-shaped articular fossa that accepts the humeral head. Deepened by the fibrocartilaginous glenoid labrum.',
        clinicalSignificance: 'Bankart lesion is an avulsion tear of the anteroinferior glenoid labrum following anterior shoulder dislocation.'
      },
      {
        id: 'lbl-scap-notch',
        name: 'Suprascapular Notch & Transverse Scapular Ligament',
        x: 42,
        y: 20,
        description: 'Notch on the superior border bridged by the superior transverse scapular ligament ("Army over Navy": Suprascapular Artery crosses OVER, Suprascapular Nerve passes UNDER).',
        clinicalSignificance: 'Nerve entrapment causes deep shoulder pain and wasting of Supraspinatus (weak abduction initiation) and Infraspinatus (weak external rotation).'
      }
    ]
  },
  {
    id: 'diagram-humerus-osteology',
    title: 'Humerus: Proximal, Shaft & Distal Osteology with Nerve Relations',
    category: 'Gross Anatomy',
    type: 'humerus',
    description: 'Long bone of the upper arm displaying high-yield anatomical relations with 3 major peripheral nerves: Axillary (surgical neck), Radial (radial groove), and Ulnar (medial epicondyle).',
    credit: 'MedicStrong Preclinical Osteology Atlas / Netter Plate 404',
    labels: [
      {
        id: 'lbl-hum-head',
        name: 'Humeral Head & Anatomical vs Surgical Neck',
        x: 35,
        y: 18,
        description: 'Hemispherical articular head. The anatomical neck is the obsolete epiphyseal plate line; the surgical neck is the constriction directly inferior to the tubercles.',
        clinicalSignificance: 'Surgical neck fracture injures the AXILLARY NERVE and posterior circumflex humeral artery, paralyzing the deltoid and teres minor with sensory loss over the lateral shoulder badge area.'
      },
      {
        id: 'lbl-hum-groove',
        name: 'Radial (Spiral) Groove of Midshaft',
        x: 50,
        y: 50,
        description: 'Oblique shallow groove on the posterior surface of the midshaft transmitting the Radial Nerve and Profunda Brachii (deep brachial) artery.',
        clinicalSignificance: 'Midshaft fracture lacerates or compresses the RADIAL NERVE, causing "wrist drop" and numbness over the dorsal first web space.'
      },
      {
        id: 'lbl-hum-medial-epicondyle',
        name: 'Medial Epicondyle & Ulnar Nerve Groove ("Funny Bone")',
        x: 28,
        y: 84,
        description: 'Prominent medial projection at the distal humerus; common flexor origin. The Ulnar Nerve passes directly behind it in the cubital tunnel.',
        clinicalSignificance: 'Fracture of the medial epicondyle or direct pressure damages the ULNAR NERVE, producing "claw hand" and numbness of digits 4 and 5.'
      },
      {
        id: 'lbl-hum-supracondylar',
        name: 'Supracondylar Region & Trochlea / Capitulum',
        x: 52,
        y: 86,
        description: 'Distal humerus flared region. The capitulum articulates with the radial head; the trochlea articulates with the trochlear notch of the ulna.',
        clinicalSignificance: 'Supracondylar humerus fracture in children threatens the Brachial Artery and Median Nerve, risking Volkmann ischemic contracture of the forearm.'
      }
    ]
  },
  {
    id: 'diagram-radius-ulna-osteology',
    title: 'Radius & Ulna: Forearm Bones, Interosseous Membrane & Fractures',
    category: 'Gross Anatomy',
    type: 'radius_ulna',
    description: 'The parallel bones of the forearm connected by the syndesmotic interosseous membrane, enabling pronation and supination around the longitudinal axis.',
    credit: 'MedicStrong Preclinical Osteology Atlas / Netter Plate 425',
    labels: [
      {
        id: 'lbl-ru-olecranon',
        name: 'Olecranon of Ulna & Trochlear Notch',
        x: 70,
        y: 18,
        description: 'Hook-shaped proximal projection forming the "point" of the elbow; site of insertion for the Triceps Brachii tendon.',
        clinicalSignificance: 'Fractures are intra-articular and displaced proximally by triceps pull; require open reduction and internal fixation (tension band wiring).'
      },
      {
        id: 'lbl-ru-radial-head',
        name: 'Radial Head & Annular Ligament',
        x: 32,
        y: 24,
        description: 'Disc-shaped head articulating with the capitulum of the humerus and radial notch of the ulna within the fibrous annular ligament.',
        clinicalSignificance: '"Nursemaid\'s elbow" (subluxation of radial head) in young children caused by a sudden longitudinal jerk on an extended, pronated arm.'
      },
      {
        id: 'lbl-ru-colles',
        name: 'Distal Radius Metaphysis (Colles vs Smith Fracture)',
        x: 32,
        y: 85,
        description: 'Flared cancellous bone of the distal radius articulating with the scaphoid and lunate carpal bones.',
        clinicalSignificance: 'Colles fracture: FOOSH injury with dorsal displacement of the distal fragment producing a classic "dinner-fork deformity". Smith fracture is a reverse Colles with volar displacement.'
      },
      {
        id: 'lbl-ru-monteggia',
        name: 'Monteggia vs Galeazzi Fracture Patterns',
        x: 50,
        y: 50,
        description: 'The interosseous membrane couples movement between radius and ulna, making isolated forearm fractures rare.',
        clinicalSignificance: 'Monteggia: fracture of proximal 1/3 of ulna WITH dislocation of radial head. Galeazzi: fracture of distal 1/3 of radius WITH dislocation of distal radioulnar joint (DRUJ).'
      }
    ]
  },
  {
    id: 'diagram-pelvis-sacrum-osteology',
    title: 'Pelvic Girdle & Sacrum: Bony Ring, Foramina & Diameters',
    category: 'Gross Anatomy',
    type: 'pelvis',
    description: 'The rigid bony basin formed by the fusion of the Ilium, Ischium, Pubis, and the Sacrum, transmitting body weight from the spine to the lower limbs.',
    credit: 'MedicStrong Preclinical Osteology Atlas / Netter Plate 474',
    labels: [
      {
        id: 'lbl-pelvis-acetabulum',
        name: 'Acetabulum & Triradiate Cartilage',
        x: 28,
        y: 55,
        description: 'Deep hemispherical socket formed at the junction of Ilium (superior 2/5), Ischium (posteroinferior 2/5), and Pubis (anteromedial 1/5).',
        clinicalSignificance: 'Developmental Dysplasia of the Hip (DDH) involves a shallow acetabulum with hip instability; tested via Ortolani and Barlow maneuvers.'
      },
      {
        id: 'lbl-pelvis-sciatic-notch',
        name: 'Greater Sciatic Foramen & Piriformis',
        x: 38,
        y: 42,
        description: 'Large notch converted into a foramen by the Sacrotuberous and Sacrospinous ligaments. Traversed by the Piriformis muscle.',
        clinicalSignificance: 'The Sciatic Nerve emerges below the piriformis into the buttock. Piriformis syndrome causes sciatica from sciatic nerve compression.'
      },
      {
        id: 'lbl-pelvis-spine',
        name: 'Ischial Spine & Pudendal Nerve Block',
        x: 35,
        y: 68,
        description: 'Pointed posterior projection of the ischium separating the greater and lesser sciatic notches.',
        clinicalSignificance: 'Crucial landmark in obstetrics: defines station "0" during fetal descent. The Pudendal Nerve passes behind the ischial spine; targeted for pudendal nerve block anesthesia during vaginal delivery.'
      },
      {
        id: 'lbl-pelvis-sacral-promontory',
        name: 'Sacral Promontory & Obstetric Conjugate',
        x: 50,
        y: 25,
        description: 'Prominent anterosuperior lip of the S1 vertebral body forming the posterior boundary of the pelvic inlet (brim).',
        clinicalSignificance: 'The Obstetric Conjugate (shortest anteroposterior diameter between sacral promontory and inner pubic symphysis, normal >=10.5 cm) determines whether the fetal head can engage.'
      }
    ]
  },
  {
    id: 'diagram-femur-osteology',
    title: 'Femur (Thigh Bone): Proximal Neck, Trochanters & Distal Condyles',
    category: 'Gross Anatomy',
    type: 'femur',
    description: 'The longest, heaviest, and strongest bone in the human body, displaying the critical neck-shaft angle (126 degrees) and blood supply to the femoral head.',
    credit: 'MedicStrong Preclinical Osteology Atlas / Netter Plate 478',
    labels: [
      {
        id: 'lbl-femur-head-artery',
        name: 'Femoral Head & Medial Circumflex Femoral Artery',
        x: 32,
        y: 18,
        description: 'Smooth spherical head articulating with the acetabulum. Vascularized predominantly by retinacular branches ascending from the Medial Circumflex Femoral Artery.',
        clinicalSignificance: 'Intracapsular femoral neck fractures shear retinacular arteries, leading to AVASCULAR NECROSIS (osteonecrosis) of the femoral head.'
      },
      {
        id: 'lbl-femur-trochanters',
        name: 'Greater & Lesser Trochanters',
        x: 48,
        y: 28,
        description: 'Large traction apophyses: Greater trochanter inserts Gluteus Medius and Minimus (hip abductors); Lesser trochanter inserts the powerful Iliopsoas tendon (hip flexor).',
        clinicalSignificance: 'Trendelenburg sign: weakness of Gluteus Medius/Minimus (Superior Gluteal Nerve damage) causes the contralateral pelvis to drop when standing on the affected leg.'
      },
      {
        id: 'lbl-femur-shaft',
        name: 'Femoral Shaft & Linea Aspera',
        x: 50,
        y: 55,
        description: 'Cylindrical shaft bowed anteriorly with a prominent posterior longitudinal ridge (linea aspera) for the attachment of thigh adductor muscles and vastus muscles.',
        clinicalSignificance: 'High-energy motor vehicle collision fractures can cause severe internal hemorrhage (up to 1.5 L of blood sequestered in the thigh).'
      },
      {
        id: 'lbl-femur-condyles',
        name: 'Medial & Lateral Femoral Condyles & Intercondylar Fossa',
        x: 50,
        y: 88,
        description: 'Distal flared articular surfaces rolling on the tibial plateau. The intercondylar notch houses the Anterior Cruciate Ligament (ACL) and Posterior Cruciate Ligament (PCL).',
        clinicalSignificance: 'The lateral condyle has a higher anterior ridge preventing lateral subluxation of the patella during quadriceps contraction.'
      }
    ]
  },
  {
    id: 'diagram-tibia-fibula-osteology',
    title: 'Tibia & Fibula: Leg Osteology, Compartments & Ankle Mortise',
    category: 'Gross Anatomy',
    type: 'tibia_fibula',
    description: 'The weight-bearing Tibia (shin bone) and lateral stabilizing Fibula, showing the common fibular nerve neck relation and ankle malleoli.',
    credit: 'MedicStrong Preclinical Osteology Atlas / Netter Plate 502',
    labels: [
      {
        id: 'lbl-tf-tibial-plateau',
        name: 'Tibial Plateau & Meniscal Articulations',
        x: 42,
        y: 20,
        description: 'Horizontal proximal articular surface receiving femoral condyles. Contains medial and lateral menisci and the intercondylar eminence.',
        clinicalSignificance: 'Tibial plateau fractures occur from lateral bumper impact on the knee; frequently associated with ACL and medial collateral ligament (MCL) tears.'
      },
      {
        id: 'lbl-tf-tuberosity',
        name: 'Tibial Tuberosity (Patellar Tendon Insertion)',
        x: 48,
        y: 30,
        description: 'Prominent anterior bony elevation on the proximal tibia where the patellar ligament inserts.',
        clinicalSignificance: 'Osgood-Schlatter disease: traction apophysitis in athletic adolescents causing localized pain and swelling from repetitive quadriceps pull.'
      },
      {
        id: 'lbl-tf-fibular-neck',
        name: 'Fibular Neck & Common Fibular (Peroneal) Nerve',
        x: 75,
        y: 28,
        description: 'Slender proximal neck of the fibula directly wrapped by the Common Fibular Nerve as it bifurcates into deep and superficial branches.',
        clinicalSignificance: 'MOST FREQUENTLY INJURED NERVE in the lower extremity. Trauma or tight cast causes FOOT DROP (loss of dorsiflexion and eversion) with a high-stepping equine gait.'
      },
      {
        id: 'lbl-tf-malleoli',
        name: 'Medial & Lateral Malleoli (Ankle Mortise)',
        x: 50,
        y: 88,
        description: 'Distal projections forming the socket for the talus. Medial malleolus (tibia) articulates with deltoid ligament; lateral malleolus (fibula) articulates with lateral ligaments.',
        clinicalSignificance: 'Inversion ankle sprain tears the Anterior Talofibular Ligament (ATFL, "Always Tears First"). Bimalleolar/Pott\'s fracture occurs in severe eversion/abduction trauma.'
      }
    ]
  },
  {
    id: 'diagram-vertebral-column-osteology',
    title: 'Vertebral Column: Regional Anatomy & Spinal Cord Protection',
    category: 'Gross Anatomy',
    type: 'vertebral_column',
    description: 'The flexible 33-vertebra axis (7 Cervical, 12 Thoracic, 5 Lumbar, 5 Sacral fused, 4 Coccygeal) housing and shielding the spinal cord and cauda equina.',
    credit: 'MedicStrong Preclinical Osteology Atlas / Netter Plate 153',
    labels: [
      {
        id: 'lbl-vert-cervical',
        name: 'Cervical Vertebrae (C1-C7) & Foramina Transversaria',
        x: 50,
        y: 18,
        description: 'Small bodies, bifid spinous processes, and oval Foramina Transversaria in transverse processes.',
        clinicalSignificance: 'Transverse foramina transmit the VERTEBRAL ARTERIES to the brainstem. C1 (Atlas) has no body; C2 (Axis) possesses the dens/odontoid peg (hangman fracture target).'
      },
      {
        id: 'lbl-vert-thoracic',
        name: 'Thoracic Vertebrae (T1-T12) & Costal Facets',
        x: 50,
        y: 42,
        description: 'Heart-shaped bodies, downward sloping overlapping spinous processes, and costal demifacets articulating with rib heads and tubercles.',
        clinicalSignificance: 'Rigid articulation with ribs limits mobility to protect the thoracic viscera; classic site for compression fractures in osteoporosis.'
      },
      {
        id: 'lbl-vert-lumbar-lp',
        name: 'Lumbar Vertebrae (L1-L5) & Lumbar Puncture Safe Zone',
        x: 50,
        y: 70,
        description: 'Massive kidney-shaped weight-bearing vertebral bodies, sturdy horizontal spinous processes, and wide interlaminar spaces.',
        clinicalSignificance: 'The spinal cord terminates at L1-L2 (conus medullaris). Lumbar puncture is safely performed at the L3-L4 or L4-L5 intervertebral space (level of iliac crests / Tuffier line) into the subarachnoid space without risking spinal cord puncture.'
      },
      {
        id: 'lbl-vert-herniation',
        name: 'Intervertebral Disc & Posterolateral Herniation',
        x: 50,
        y: 85,
        description: 'Fibrocartilaginous ring (Annulus Fibrosus) surrounding a gelatinous core (Nucleus Pulposus). Posterior longitudinal ligament is narrow, leaving the posterolateral aspect vulnerable.',
        clinicalSignificance: 'L4-L5 herniation compresses the traversing L5 nerve root (weak big toe extension / sensory loss over dorsum of foot); L5-S1 herniation compresses S1 (absent Achilles reflex, weak plantarflexion).'
      }
    ]
  },
  {
    id: 'diagram-sternum-ribs-osteology',
    title: 'Thoracic Cage: Sternum, Sternal Angle of Louis & Ribs',
    category: 'Gross Anatomy',
    type: 'sternum_ribs',
    description: 'The osteocartilaginous cage protecting heart and lungs, bounded by 12 pairs of ribs, costal cartilages, and the three-part sternum.',
    credit: 'MedicStrong Preclinical Osteology Atlas / Netter Plate 182',
    labels: [
      {
        id: 'lbl-stern-angle',
        name: 'Sternal Angle of Louis (Manubriosternal Joint)',
        x: 50,
        y: 28,
        description: 'Slight transverse ridge between manubrium and sternal body at vertebral level T4/T5. Marks articulation of the 2nd costal cartilage.',
        clinicalSignificance: 'CRITICAL CLINICAL LANDMARK: Corresponds to bifurcation of trachea (carina), beginning and end of aortic arch, azygos vein entering SVC, and division between superior and inferior mediastinum.'
      },
      {
        id: 'lbl-stern-ribs',
        name: 'True Ribs (1-7), False Ribs (8-10) & Floating Ribs (11-12)',
        x: 25,
        y: 50,
        description: 'True ribs (1-7) attach directly to sternum via costal cartilages; false ribs (8-10) attach to costal cartilage of rib above; floating ribs (11-12) have no anterior attachment.',
        clinicalSignificance: 'Flail chest: fracture of >=3 consecutive ribs in >=2 places produces a floating paradoxical segment that moves INWARD during inspiration and OUTWARD during expiration.'
      },
      {
        id: 'lbl-stern-costal-groove',
        name: 'Costal Groove & Neurovascular Bundle (VAN)',
        x: 75,
        y: 65,
        description: 'Groove along the inferior border of each rib protecting the Intercostal Vein, Artery, and Nerve arranged superior to inferior: V-A-N.',
        clinicalSignificance: 'Thoracocentesis (pleural tap) needles and chest drains must ALWAYS be inserted directly ABOVE the rib (superior border) to avoid lacerating the intercostal bundle in the costal groove below.'
      },
      {
        id: 'lbl-stern-xiphoid',
        name: 'Xiphoid Process & Subxiphoid Pericardiocentesis',
        x: 50,
        y: 82,
        description: 'Small cartilaginous inferior tip of the sternum that ossifies around age 40. Marks dermatome T7 and the infrasternal angle.',
        clinicalSignificance: 'Subxiphoid pericardiocentesis needle is inserted at a 45-degree angle pointing toward the left shoulder to aspirate fluid in life-threatening Cardiac Tamponade (Beck triad).'
      }
    ]
  },
  {
    id: 'diagram-skull-cranium-osteology',
    title: 'Skull & Neurocranium: Bones, Sutures & Pterion Vulnerability',
    category: 'Gross Anatomy',
    type: 'skull_cranium',
    description: 'The cranial vault and base formed by Frontal, Parietal, Temporal, Occipital, and Sphenoid bones, highlighting the landmark Pterion junction.',
    credit: 'MedicStrong Preclinical Neuroanatomy Atlas / Netter Plate 4',
    labels: [
      {
        id: 'lbl-skull-pterion',
        name: 'Pterion Junction & Middle Meningeal Artery (Lethal Trauma)',
        x: 42,
        y: 42,
        description: 'H-shaped suture convergence of 4 bones: Frontal, Parietal, Greater Wing of Sphenoid, and Squamous Temporal bone. Overlies the anterior division of the Middle Meningeal Artery.',
        clinicalSignificance: 'Blunt trauma to the temple fractures the thin pterion and lacerates the Middle Meningeal Artery, producing an EPIDURAL HEMATOMA (biconvex lenticular lens on CT with classic "lucid interval" before fatal herniation).'
      },
      {
        id: 'lbl-skull-sutures',
        name: 'Coronal, Sagittal & Lambdoid Sutures (Bregma & Lambda)',
        x: 50,
        y: 18,
        description: 'Fibrous synarthroses: Coronal (frontal/parietal), Sagittal (interparietal), Lambdoid (parietal/occipital). Anterior fontanelle becomes Bregma (closes 18-24 months); posterior becomes Lambda (closes 2-3 months).',
        clinicalSignificance: 'Bulging anterior fontanelle indicates elevated intracranial pressure (hydrocephalus, meningitis); sunken fontanelle indicates severe dehydration in infants.'
      },
      {
        id: 'lbl-skull-base-cribriform',
        name: 'Cribriform Plate of Ethmoid (Olfactory CN I)',
        x: 32,
        y: 28,
        description: 'Sieve-like horizontal plate in the anterior cranial fossa perforated by olfactory nerve rootlets ascending from the nasal cavity.',
        clinicalSignificance: 'Anterior skull base fracture causes Anosmia (loss of smell) and CSF Rhinorrhea (clear nasal drainage positive for beta-2 transferrin, risking ascending bacterial meningitis).'
      },
      {
        id: 'lbl-skull-foramen-magnum',
        name: 'Foramen Magnum & Tonsillar Herniation',
        x: 50,
        y: 86,
        description: 'Largest aperture in the occipital bone transmitting the medulla oblongata, spinal accessory nerves (CN XI), vertebral arteries, and anterior/posterior spinal arteries.',
        clinicalSignificance: 'Mass effect from severe cerebral edema causes downward Tonsillar Herniation (cerebellar tonsils forced through foramen magnum), compressing the medullary respiratory center and causing immediate apnea and death.'
      }
    ]
  }
];

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'subj-anatomy',
    name: 'Gross Anatomy & Neuroanatomy',
    code: 'ANAT',
    description: 'Human anatomical structures, topographical regions, neuroanatomy, and embryological origins.',
    iconName: 'Activity',
    color: '#0284C7',
    gradient: 'from-blue-600 to-cyan-500',
    topicsCount: 9,
    topics: [
      {
        id: 'topic-brachial-plexus',
        subjectId: 'subj-anatomy',
        title: 'Upper Limb Complete Masterclass: Osteology, Myology & Neurovascular Anatomy (Dr. Sameh Doss Edition)',
        order: 1,
        difficulty: 'hard',
        estimatedMinutes: 45,
        learningObjectives: [
          'Master the complete osteological architecture and key bony landmarks of the clavicle, scapula, humerus, radius, ulna, and 8 carpal bones.',
          'Analyze the origin, insertion, nerve supply, and precise biomechanical actions of all upper limb muscle groups (pectoral girdle, rotator cuff, arm, forearm, and intrinsic hand).',
          'Trace the arterial tree from subclavian to palmar arches and map the brachial plexus from roots (C5-T1) to terminal branches.',
          'Correlate clinical nerve lesions, compartment syndromes, and fracture-site neurovascular hazards with authoritative examiner precision.'
        ],
        summary: 'This definitive masterclass textbook chapter, structured in the rigorous pedagogical style of Prof. Dr. Sameh Doss and standard authoritative atlases (Netter, Moore, Gray\'s), provides an exhaustive breakdown of the human upper limb. It covers pectoral girdle osteology, muscular compartments, deep fascial planes, the brachial plexus, and major clinical syndromes.',
        fastGrabPoints: [
          'Clavicle: Most frequently fractured bone in the body; weakest point at junction of middle and outer thirds. Subclavian vessels and brachial plexus lie directly posterior.',
          'Rotator Cuff (SITS): Supraspinatus (Suprascapular n., abduction 0-15°), Infraspinatus (Suprascapular n., lateral rotation), Teres Minor (Axillary n., lateral rotation), Subscapularis (Upper/Lower subscapular n., medial rotation).',
          'Brachial Plexus Sequence: Roots (5) → Trunks (3) → Divisions (6) → Cords (3) → Branches (5). Mnemonic: Randy Travis Drinks Cold Beer.',
          'Humeral Fractures & Nerves: Surgical Neck = Axillary nerve + posterior circumflex humeral artery; Midshaft = Radial nerve + deep brachial artery; Supracondylar = Median nerve + brachial artery.',
          'Forearm Compartments: Anterior (Flexor-pronator group, mainly Median nerve except FCB and medial FDP supplied by Ulnar nerve); Posterior (Extensor-supinator group, entirely Radial/Posterior Interosseous nerve).'
        ],
        clinicalVignette: {
          patientAgeGender: '24-year-old male construction worker',
          chiefComplaint: 'Inability to extend left wrist following a severe midshaft humeral impact injury from falling scaffolding',
          historyAndExam: 'Patient presents with a complete inability to extend the metacarpophalangeal joints and thumb ("wrist drop"). Sensation is absent over the dorsal surface of the first interosseous web space. Triceps reflex and triceps muscle power are entirely normal and intact.',
          findings: 'Closed spiral fracture of the middle third of the humerus shaft with entrapment/laceration of the radial nerve in the spiral groove.',
          boardTakeaway: 'The radial nerve is tethered directly against the periosteum in the spiral groove of the humerus. Midshaft fractures spare the triceps brachii because its motor branches originate proximal to the spiral groove.'
        },
        pathophysiologyFlowchart: {
          title: 'Upper Limb Neurovascular Injury & Compartment Cascade',
          steps: [
            {
              stepNumber: 1,
              trigger: 'Anterior shoulder dislocation or surgical neck fracture',
              mechanism: 'Traction or impingement on the posterior cord / axillary nerve in quadrangular space',
              clinicalSign: 'Loss of shoulder abduction >15° (deltoid paralysis) and "regimental badge" sensory anesthesia.'
            },
            {
              stepNumber: 2,
              trigger: 'Midshaft humeral fracture (spiral groove trauma)',
              mechanism: 'Direct compression / laceration of radial nerve and deep brachial artery',
              clinicalSign: 'Classic wrist drop with preserved triceps function and dorsal hand sensory deficit.'
            },
            {
              stepNumber: 3,
              trigger: 'Supracondylar fracture of humerus in children',
              mechanism: 'Displacement compressing brachial artery and median nerve in cubital fossa',
              clinicalSign: 'Volkmann ischemic contracture, absent radial pulse, and "ape hand" deformity.'
            },
            {
              stepNumber: 4,
              trigger: 'Carpal tunnel retinacular hypertrophy / fluid retention',
              mechanism: 'Chronic compression of median nerve within rigid osteofascial carpal tunnel',
              clinicalSign: 'Thenar muscle wasting, nocturnal paresthesia in lateral 3.5 digits, positive Phalen and Tinel signs.'
            }
          ]
        },
        comparisonTable: {
          title: 'Comprehensive Upper Limb Peripheral Nerve Lesion Master Table',
          headers: ['Nerve (Roots)', 'Origin / Path', 'Motor Deficit & Deformity', 'Sensory Loss Zone', 'Key Clinical Syndrome'],
          rows: [
            { entity: 'Axillary Nerve (C5, C6)', columns: ['Posterior cord, passes through quadrangular space with posterior circumflex humeral vessels', 'Deltoid and teres minor paralysis; inability to abduct arm past 15°.', 'Lateral shoulder ("regimental badge" area).', 'Surgical neck fracture / anterior shoulder dislocation.'] },
            { entity: 'Radial Nerve (C5-T1)', columns: ['Posterior cord, spirals in radial groove of humerus with profunda brachii artery', 'All posterior compartment muscles of arm & forearm; wrist drop, inability to extend MCP joints.', 'Dorsal web space between thumb and index finger.', 'Saturday night palsy / midshaft humeral fracture.'] },
            { entity: 'Median Nerve (C6-T1)', columns: ['Lateral and medial cords, descends in anterior arm/forearm through carpal tunnel', 'Forearm pronators, wrist flexors, thenar muscles, lateral two lumbricals; "ape hand" and benediction sign.', 'Palmar surface of lateral 3.5 digits.', 'Supracondylar fracture / Carpal tunnel syndrome.'] },
            { entity: 'Ulnar Nerve (C8-T1)', columns: ['Medial cord, passes posterior to medial epicondyle (cubital tunnel) into Guyon canal', 'Flexor carpi ulnaris, medial FDP, intrinsic hand muscles; "ulnar claw hand" (fourth & fifth digits).', 'Medial 1.5 digits (palmar and dorsal).', 'Medial epicondylar fracture / handlebar neuropathy.'] }
          ]
        },
        examinerTraps: [
          'EXAMINER TRAP 1: Do not confuse the action of the supraspinatus with the deltoid! Supraspinatus initiates the first 15 degrees of arm abduction; the deltoid takes over from 15 to 90 degrees.',
          'EXAMINER TRAP 2: In carpal tunnel syndrome, sensation over the central palm is SPARED because the palmar cutaneous branch of the median nerve arises proximal to the flexor retinaculum and travels superficial to it!',
          'EXAMINER TRAP 3: When testing ulnar nerve function (Froment sign), a patient with ulnar paralysis uses the flexor pollicis longus (median nerve) to pinch paper, flexing the thumb IP joint instead of adducting with adductor pollicis.'
        ],
        figures: [
          {
            id: 'fig-bp-1',
            figureNumber: 'Fig. 1.1',
            title: 'Complete Brachial Plexus Architecture & Roots-to-Branches',
            subtitle: 'Prof. Dr. Sameh Doss Atlas Plate 14',
            diagramType: 'brachial_plexus',
            caption: 'Exhaustive mapping of ventral rami C5-T1, trunks (superior, middle, inferior), divisions (anterior/posterior), cords (lateral, medial, posterior), and 5 major terminal branches.',
            highYieldCallouts: ['Roots emerge in posterior triangle between scalenus anterior and medius', 'Posterior cord gives upper/lower subscapular, thoracodorsal, axillary, and radial nerves', 'Ulnar nerve is the direct continuation of the medial cord']
          },
          {
            id: 'fig-bp-2',
            figureNumber: 'Fig. 1.2',
            title: 'Upper Limb Osteology & Humeral Fracture Nerve Relations',
            subtitle: 'Netter Anatomy Plate 405',
            caption: 'Detailed correlation of surgical neck, midshaft, and supracondylar fracture landmarks with vulnerable neurovascular structures.',
            highYieldCallouts: ['Surgical neck = Axillary nerve', 'Midshaft = Radial nerve', 'Supracondylar = Median nerve & brachial artery']
          }
        ],
        keyConcepts: [
          {
            title: 'I. Exhaustive Bone-by-Bone Osteological Masterclass (Pectoral Girdle & Free Upper Limb)',
            content: '1. CLAVICLE: S-shaped strut; medial 2/3 convex forward (deltoid origin anteriorly, pectoralis major inferiorly, clavicular head of sternocleidomastoid superiorly), lateral 1/3 concave forward (trapezius superiorly, deltoid anteriorly). First bone to ossify in embryo (intramembranous) and last to fuse (age 21-25). Most fractured bone; weakest at middle/outer third junction.\n2. SCAPULA: Triangular flat bone. Landmarks: Glenoid cavity (articulates with humerus), coracoid process (attachment for coracobrachialis, short head of biceps, pectoralis minor), spine of scapula terminating in acromion, supraspinous fossa (supraspinatus), infraspinatus fossa (infraspinatus), subscapular fossa (subscapularis).\n3. HUMERUS: Long bone of arm. Proximal: Head, anatomical neck, surgical neck (axillary nerve & posterior circumflex humeral vessels), greater tubercle (supraspinatus, infraspinatus, teres minor), lesser tubercle (subscapularis), intertubercular sulcus / bicipital groove (latissimus dorsi, pectoralis major, teres major - "lady between two majors"). Shaft: Deltoid tuberosity, radial spiral groove (radial nerve & profunda brachii artery). Distal: Medial epicondyle (ulnar nerve), lateral epicondyle, trochlea (articulates with ulna), capitulum (articulates with radius), olecranon fossa.\n4. RADIUS & ULNA: Radius is lateral forearm bone (radial tuberosity for biceps brachii, styloid process). Ulna is medial forearm bone (olecranon process, trochlear notch, coronoid process, radial notch, ulnar styloid). Interosseus membrane binds them.\n5. CARPAL BONES (Proximal to distal, lateral to medial): Scaphoid (most frequently fractured, avascular necrosis risk), Lunate (most frequently dislocated), Triquetrum, Pisiform (sesamoid in FCU tendon); Trapezium, Trapezoid, Capitate (largest carpal), Hamate (hook of hamate protects ulnar nerve/vessels).',
            clinicalPearl: 'Fall on outstretched hand (FOOSH) transmits force through scaphoid, causing anatomical snuffbox tenderness and avascular necrosis of proximal fragment.'
          },
          {
            title: 'II. Exhaustive Muscle-by-Muscle Myology Masterclass (Attachments, Innervation & Actions)',
            content: '1. ROTATOR CUFF (SITS): \n   - Supraspinatus: Suprascapular n. (C5-C6). Origin: Supraspinous fossa. Insertion: Greater tubercle. Action: Initiates arm abduction (0-15°).\n   - Infraspinatus: Suprascapular n. (C5-C6). Origin: Infraspinous fossa. Insertion: Greater tubercle. Action: Lateral rotation of arm.\n   - Teres Minor: Axillary n. (C5-C6). Origin: Lateral border of scapula. Insertion: Greater tubercle. Action: Lateral rotation of arm.\n   - Subscapularis: Upper & Lower subscapular n. (C5-C6). Origin: Subscapular fossa. Insertion: Lesser tubercle. Action: Medial rotation of arm.\n2. ANTERIOR ARM COMPARTMENT (Flexors, Musculocutaneous n. C5-C7):\n   - Biceps Brachii: Short head (coracoid process) & Long head (supraglenoid tubercle). Insertion: Radial tuberosity. Action: Supination of forearm and flexion of elbow.\n   - Coracobrachialis: Insertion: Mid-shaft of humerus. Action: Flexion & adduction of arm.\n   - Brachialis: Origin: Anterior distal humerus. Insertion: Coronoid process of ulna. Action: Pure elbow flexion in all positions.\n3. POSTERIOR ARM COMPARTMENT (Extensors, Radial n. C6-T1):\n   - Triceps Brachii: Long head (infraglenoid tubercle), Lateral head (posterior humerus superior to spiral groove), Medial head (posterior humerus inferior to spiral groove). Insertion: Olecranon process. Action: Powerful forearm extension at elbow.\n4. FOREARM & INTRINSIC HAND: Anterior compartment flexes wrist/digits (mostly Median nerve, FCU and medial FDP by Ulnar nerve). Posterior compartment extends wrist/digits (Radial / PIN nerve). Intrinsic hand muscles (thenar, hypothenar, lumbricals, interossei) orchestrate fine pinch and grip (mostly Ulnar nerve C8-T1).',
            clinicalPearl: 'Rotator cuff tendinitis or tear involves most commonly the supraspinatus tendon due to its mechanical impingement beneath the coracoacromial arch.'
          },
          {
            title: 'III. Neurovascular Pathways: Subclavian to Palmar Arches',
            content: 'The arterial continuum flows from subclavian artery → axillary artery (divided into 3 parts by pectoralis minor) → brachial artery (in arm) → radial and ulnar arteries (in forearm). In the palm, they form the superficial palmar arterial arch (predominantly ulnar artery) and deep palmar arterial arch (predominantly radial artery), ensuring rich collateral circulation via the princeps pollicis and radialis indicis branches.',
            clinicalPearl: 'Allen test must be performed prior to radial artery cannulation or harvest to verify collateral patency of the superficial palmar arch.'
          },
          {
            title: 'IV. Brachial Plexus & Clinical Lesions Masterclass',
            content: 'The brachial plexus supplies motor and sensory innervation to the upper limb. Upper trunk lesions (Erb-Duchenne, C5-C6) result from excessive neck-lateral flexion (shoulder dystocia or motorcycle crashes), causing the classic "waiter\'s tip" posture. Lower trunk lesions (Klumpke, C8-T1) result from hyperabduction traction, causing total claw hand and possible Horner syndrome due to sympathetic T1 fiber disruption.',
            clinicalPearl: 'Erb palsy paralyzes C5-C6 muscles (deltoid, biceps, brachialis, supraspinatus, infraspinatus).'
          }
        ],
        clinicalCorrelations: [
          'Prof. Dr. Sameh Doss Clinical Pearl: In obstetric brachial plexus palsy, differentiating Erb-Duchenne from Klumpke palsy is tested in nearly every 2nd MBBS professional examination across Nigerian and West African medical colleges.',
          'Saturday Night Palsy occurs when an intoxicated individual falls asleep with their arm draped over the back of a chair or bench, compressing the radial nerve against the humeral shaft in the spiral groove.',
          'Cubital tunnel syndrome involves entrapment of the ulnar nerve behind the medial epicondyle of the humerus, causing numbness and paresthesia in the 4th and 5th digits and wasting of the interosseous muscles.'
        ],
        mnemonics: [
          {
            code: 'Some Lovers Try Positions That They Can\'t Handle',
            expansion: 'Scaphoid, Lunate, Triquetrum, Pisiform, Trapezium, Trapezoid, Capitate, Hamate',
            explanation: 'Classic anatomical mnemonic for the 8 carpal bones, starting from the proximal row (lateral to medial) then distal row (lateral to medial).'
          },
          {
            code: 'RANDY TRAVIS DRINKS COLD BEER',
            expansion: 'Roots, Trunks, Divisions, Cords, Branches',
            explanation: 'Sequential organization of the brachial plexus from proximal spinal roots to terminal peripheral nerves.'
          },
          {
            code: 'M–U–R–D–E–R (Upper Limb Nerve Lesions)',
            expansion: 'Median = Ape hand; Ulnar = Claw hand; Radial = Drop wrist',
            explanation: 'Instant recall for major nerve palsies and their characteristic hand/wrist deformities.'
          }
        ],
        diagramId: 'diagram-brachial-plexus',
        quizQuestionsCount: 45
      },
      {
        id: 'topic-heart-anatomy',
        subjectId: 'subj-anatomy',
        title: 'Cardiac Anatomy & Coronary Vasculature',
        order: 2,
        difficulty: 'hard',
        estimatedMinutes: 20,
        learningObjectives: [
          'Identify the four chambers, septa, and heart valve apparatus (papillary muscles, chordae tendineae).',
          'Map the right and left coronary arterial branching patterns and determine coronary dominance.',
          'Correlate coronary artery territories with ECG leads and myocardial infarction syndromes.'
        ],
        summary: 'The heart sits obliquely in the middle mediastinum. Arterial supply is provided by the left and right coronary arteries arising from the aortic sinuses right above the aortic valve cusps.',
        fastGrabPoints: [
          'Coronary Dominance: 85% Right-dominant (PDA arises from RCA); 8% Left-dominant (PDA from LCx); 7% Codominant.',
          'LAD ("Widowmaker"): Supplies anterior 2/3 of IV septum, anterior LV wall, and anterolateral papillary muscle.',
          'Posteromedial Papillary Muscle: Solitary blood supply from PDA → Most prone to rupture 2-7 days post-MI.',
          'SA node (60%) and AV node (90%) are supplied by RCA in right-dominant hearts.'
        ],
        clinicalVignette: {
          patientAgeGender: '62-year-old male diabetic smoker',
          chiefComplaint: 'Sudden substernal crushing chest pain radiating to left jaw with diaphoresis',
          historyAndExam: 'Pain started 45 minutes ago at rest. ECG demonstrates 4 mm ST-segment elevation across leads V1 through V4 with reciprocal ST depression in leads III and aVF. Troponin I is markedly elevated.',
          findings: 'Acute Anterior Wall STEMI caused by thrombotic occlusion of proximal Left Anterior Descending (LAD) artery.',
          boardTakeaway: 'The LAD artery runs in the anterior interventricular groove and supplies the anterior wall of the LV and the anterior two-thirds of the interventricular septum (leads V1-V4).'
        },
        pathophysiologyFlowchart: {
          title: 'Coronary Ischemia to Mechanical Rupture Cascade',
          steps: [
            {
              stepNumber: 1,
              trigger: 'Atherosclerotic plaque rupture in coronary artery',
              mechanism: 'Platelet aggregation & thrombus formation causing transmural ischemia',
              clinicalSign: 'Angina pectoris, diaphoresis, ST-segment elevation on ECG'
            },
            {
              stepNumber: 2,
              trigger: '0 to 24 hours of sustained coronary occlusion',
              mechanism: 'Coagulative necrosis with wavy myocyte fibers & early neutrophil infiltration',
              clinicalSign: 'Arrhythmias (ventricular fibrillation) causing sudden cardiac death'
            },
            {
              stepNumber: 3,
              trigger: 'Day 3 to 7 post-MI (macrophage tissue clearing)',
              mechanism: 'Lytic enzyme degradation of necrotic myocardium weakening wall tensile strength',
              clinicalSign: 'Posteromedial papillary muscle rupture → Acute holosystolic murmur of severe mitral regurgitation'
            },
            {
              stepNumber: 4,
              trigger: 'Day 5 to 14 post-MI (free wall rupture)',
              mechanism: 'Transmural LV wall perforation under high systolic intracavitary pressure',
              clinicalSign: 'Cardiac tamponade (Beck triad: hypotension, JVD, muffled heart sounds)'
            }
          ]
        },
        comparisonTable: {
          title: 'Coronary Arteries, Territories & Infarction ECG Leads',
          headers: ['Coronary Artery', 'Myocardial Territory Supplied', 'Diagnostic ECG Leads', 'Classic Clinical Complication'],
          rows: [
            { entity: 'LAD (Left Anterior Descending)', columns: ['Anterior LV wall & anterior 2/3 of septum', 'V1, V2, V3, V4', 'Cardiogenic shock, ventricular free wall rupture'] },
            { entity: 'LCx (Left Circumflex)', columns: ['Lateral LV free wall', 'I, aVL, V5, V6', 'Lateral infarction; ventricular arrhythmias'] },
            { entity: 'RCA (Right Coronary Artery)', columns: ['Right ventricle & inferior LV wall', 'II, III, aVF', 'Sinus bradycardia, complete AV block, RV infarct'] },
            { entity: 'PDA (from RCA in 85%)', columns: ['Posterior 1/3 septum, AV node, posteromedial pap muscle', 'V7, V8, V9 (or tall R in V1-V2)', 'Acute severe Mitral Regurgitation due to papillary rupture'] }
          ]
        },
        examinerTraps: [
          'Remember: Posteromedial papillary muscle has SINGLE blood supply from PDA, making it highly vulnerable to rupture. Anterolateral papillary muscle has DUAL blood supply (LAD + LCx), so it rarely ruptures!',
          'In Right Ventricular Myocardial Infarction (seen with inferior STEMI): Patients are PRELOAD-DEPENDENT! DO NOT administer nitroglycerin or diuretics because they cause catastrophic hypotension!'
        ],
        figures: [
          {
            id: 'fig-heart-1',
            figureNumber: 'Fig. 2.1',
            title: 'Coronary Arterial Tree & Myocardial Perfusion Territories',
            subtitle: 'Robbins & Netter Cardiovascular Correlation Plate',
            diagramType: 'heart',
            caption: 'Anterior and posterior surfaces of the heart showing branching of LAD, LCx, and RCA with the posterior descending artery (PDA).',
            highYieldCallouts: ['LAD: Most commonly occluded coronary artery', 'RCA: Supplies AV and SA nodes', 'Posteromedial papillary muscle: Solitary PDA blood supply']
          },
          {
            id: 'fig-heart-2',
            figureNumber: 'Fig. 2.2',
            title: '12-Lead Electrocardiogram Localization of Acute STEMI',
            subtitle: 'Precordial Lead Progression (V1-V4)',
            caption: 'Tombstone ST-elevation across leads V1-V4 with reciprocal depressions indicating anterior descending occlusion.',
            highYieldCallouts: ['V1-V2: Septal infarction', 'V3-V4: Anterior wall infarction', 'II, III, aVF: Inferior wall (RCA)']
          }
        ],
        keyConcepts: [
          {
            title: 'Coronary Dominance Definition',
            content: 'Coronary dominance is determined by which coronary artery gives rise to the Posterior Descending Artery (PDA), which supplies the posterior 1/3 of the interventricular septum. In 85% of individuals, the PDA arises from the Right Coronary Artery (Right-Dominant).',
            clinicalPearl: 'The AV node is supplied by the artery that gives off the PDA. Thus, in right-dominant hearts, inferior STEMI commonly produces complete heart block.'
          }
        ],
        clinicalCorrelations: [
          'Rupture of the posteromedial papillary muscle occurs 2-7 days post-MI because it has a solitary blood supply from the PDA, producing acute severe mitral regurgitation.',
          'Coronary artery bypass grafting (CABG) commonly utilizes the internal thoracic (mammary) artery or the great saphenous vein.'
        ],
        mnemonics: [
          {
            code: 'SALP (ECG Leads)',
            expansion: 'Septal (V1-V2: LAD), Anterior (V3-V4: LAD), Lateral (I, aVL, V5-V6: LCx), Posterior/Inferior (II, III, aVF: RCA)',
            explanation: 'Matches ECG lead groups with their coronary blood supplies.'
          }
        ],
        diagramId: 'diagram-heart-coronary',
        quizQuestionsCount: 12,},
      {
        id: 'topic-head-neck',
        subjectId: 'subj-anatomy',
        title: 'Cranial Nerves & Cavernous Sinus',
        order: 3,
        difficulty: 'difficult',
        estimatedMinutes: 30,
        learningObjectives: [
          'Trace the exit foramina of cranial nerves CN I through CN XII.',
          'Analyze the anatomical structures passing through the cavernous sinus.',
          'Explain cranial nerve deficits in brainstem stroke syndromes.'
        ],
        summary: 'Understanding the skull base foramina and cavernous sinus anatomy is foundational for localizing cranial neuropathies and intracranial masses.',
        fastGrabPoints: [
          'Sinus Center: Internal Carotid Artery (ICA) and CN VI (Abducens) pass directly through the venous lumen.',
          'Lateral Wall: CN III (Oculomotor), CN IV (Trochlear), CN V1 (Ophthalmic), CN V2 (Maxillary) are embedded in the fibrous wall.',
          'CN VI is the MOST vulnerable nerve: First affected by elevated intracranial pressure or cavernous sinus thrombosis.',
          'Retrograde infection from facial "danger triangle" reaches cavernous sinus via superior ophthalmic veins.'
        ],
        clinicalVignette: {
          patientAgeGender: '34-year-old female with severe facial acne',
          chiefComplaint: 'Bilateral periorbital edema, high fever, chemosis, and horizontal diplopia',
          historyAndExam: 'Patient squeezed a boil on the bridge of her nose three days prior. She now presents toxic, febrile (39.5°C), with marked proptosis and chemosis. Neurologic exam reveals inability to abduct either eye (bilateral CN VI palsies) and hypoesthesia over the forehead.',
          findings: 'Septic Cavernous Sinus Thrombosis resulting from retrograde venous spread through the ophthalmic veins.',
          boardTakeaway: 'The "danger triangle of the face" drains via the facial and angular veins into the superior ophthalmic vein, which empties directly into the cavernous sinus lacking venous valves.'
        },
        pathophysiologyFlowchart: {
          title: 'Facial Furuncle to Cavernous Sinus Thrombosis Cascade',
          steps: [
            {
              stepNumber: 1,
              trigger: 'Staphylococcus aureus furuncle in midface ("Danger Triangle")',
              mechanism: 'Bacterial invasion of valveless facial and angular veins',
              clinicalSign: 'Local erythema, tenderness, and inflammatory swelling'
            },
            {
              stepNumber: 2,
              trigger: 'Retrograde venous flow due to absence of venous valves',
              mechanism: 'Infection spreads into Superior and Inferior Ophthalmic veins',
              clinicalSign: 'Periorbital edema, chemosis (conjunctival swelling), and proptosis'
            },
            {
              stepNumber: 3,
              trigger: 'Septic thrombophlebitis inside the cavernous sinus',
              mechanism: 'Edema and thrombus compress CN VI floating freely in venous lumen beside ICA',
              clinicalSign: 'Abducens nerve palsy: Inability to abduct eye, horizontal diplopia'
            },
            {
              stepNumber: 4,
              trigger: 'Expansion of thrombus into fibrous lateral sinus wall',
              mechanism: 'Progressive compression of CN III, CN IV, and sensory divisions V1 and V2',
              clinicalSign: 'Complete ophthalmoplegia (fixed pupil, ptosis) + loss of corneal sensation'
            }
          ]
        },
        comparisonTable: {
          title: 'Cavernous Sinus Contents & Clinical Deficits',
          headers: ['Anatomical Structure', 'Location in Sinus', 'Normal Physiological Role', 'Clinical Deficit when Damaged'],
          rows: [
            { entity: 'CN VI (Abducens)', columns: ['Inside sinus lumen (adjacent to ICA)', 'Innervates Lateral Rectus muscle', 'Internal strabismus; inability to abduct eye (horizontal diplopia)'] },
            { entity: 'Internal Carotid Artery (ICA)', columns: ['Inside sinus lumen', 'Systemic brain cerebral perfusion', 'Carotid-cavernous fistula (pulsatile proptosis, ocular bruit)'] },
            { entity: 'CN III (Oculomotor)', columns: ['Highest in lateral wall', 'Eye adduction, elevation, depression, ptosis, miosis', 'Ptosis, "down-and-out" pupil, dilated non-reactive pupil (mydriasis)'] },
            { entity: 'CN IV (Trochlear)', columns: ['Below CN III in lateral wall', 'Superior Oblique muscle (intorsion & depression)', 'Vertical diplopia when looking down/in (trouble walking downstairs)'] },
            { entity: 'CN V1 (Ophthalmic)', columns: ['Lateral wall below CN IV', 'Forehead sensation, cornea sensation', 'Absent corneal reflex (afferent limb) & numbness of forehead'] },
            { entity: 'CN V2 (Maxillary)', columns: ['Lowest structure in lateral wall', 'Midface sensation, upper lip/teeth', 'Numbness of cheek, upper lip, and maxillary dental arch'] }
          ]
        },
        examinerTraps: [
          'CN VI passes THROUGH the center of the sinus beside the ICA, NOT in the lateral wall! Therefore, CN VI is affected FIRST in cavernous sinus thrombosis or aneurysms.',
          'CN V3 (Mandibular division) DOES NOT pass through the cavernous sinus! It exits the middle cranial fossa immediately via the Foramen Ovale.'
        ],
        figures: [
          {
            id: 'fig-cs-1',
            figureNumber: 'Fig. 3.1',
            title: 'Cavernous Sinus Coronal Cross-Section & Sella Turcica',
            subtitle: 'Netter Neuroanatomy Plate 104',
            diagramType: 'cavernous_sinus',
            caption: 'Coronal cross section showing relation of internal carotid artery and CN VI inside the lumen, and CN III, IV, V1, V2 in the fibrous lateral wall.',
            highYieldCallouts: ['ICA and CN VI in center', 'CN III, IV, V1, V2 in lateral wall', 'Pituitary gland centrally located in sella']
          }
        ],
        keyConcepts: [
          {
            title: 'Cavernous Sinus Contents',
            content: 'Structures in lateral wall: CN III (Oculomotor), CN IV (Trochlear), CN V1 (Ophthalmic), CN V2 (Maxillary). Structure passing directly through the center beside the internal carotid artery: CN VI (Abducens).',
            clinicalPearl: 'CN VI is the most vulnerable nerve to increased intracranial pressure and cavernous sinus thrombosis, causing lateral rectus palsy and diplopia.'
          }
        ],
        clinicalCorrelations: [
          'Cavernous sinus thrombosis presents with chemosis, proptosis, fever, and ophthalmoplegia due to retrograde spread of facial infections via the ophthalmic veins (danger triangle of the face).'
        ],
        mnemonics: [
          {
            code: 'Standing Room Only (Trigeminal branches)',
            expansion: 'V1 = Superior orbital fissure, V2 = Foramen Rotundum, V3 = Foramen Ovale',
            explanation: 'Exits for the three divisions of the trigeminal nerve from anterior to posterior.'
          },
          {
            code: 'OTOM CAT (Cavernous Sinus)',
            expansion: 'Oculomotor, Trochlear, Ophthalmic, Maxillary (Lateral Wall); Carotid, Abducens (Through Center)',
            explanation: 'Separates structures in the lateral wall from those traversing the sinus lumen.'
          }
        ],
        diagramId: 'diagram-cavernous-sinus',
        quizQuestionsCount: 11
      },
      {
        id: 'topic-lower-limb',
        subjectId: 'subj-anatomy',
        title: 'Lower Limb Anatomy, Lumbar Plexus & Pelvic Floor',
        order: 4,
        difficulty: 'hard',
        estimatedMinutes: 28,
        learningObjectives: [
          'Differentiate roots, motor compartments, and cutaneous territories of the Femoral, Obturator, Sciatic, Tibial, and Common Fibular nerves.',
          'Analyze functional gait abnormalities: Trendelenburg sign/lurch vs. high-steppage foot drop.',
          'Identify anatomical boundaries and neurovascular contents of the Femoral Triangle and Popliteal Fossa.',
          'Pinpoint precise landmarks for pudendal nerve blocks (ischial spine & sacrospinous ligament) and safe intragluteal injections.'
        ],
        summary: 'The lower extremity is anatomically engineered for bipedal locomotion, weight transfer, and upright posture. Motor and sensory innervation originates from the lumbar plexus (L1-L4) and sacral plexus (L4-S4), whose terminal peripheral branches supply distinct muscular compartments.',
        fastGrabPoints: [
          'Trendelenburg Sign: Superior gluteal nerve (L4-S1) lesion → Gluteus medius/minimus paralysis → Contralateral hemipelvis drops during stance phase.',
          'Foot Drop: Common fibular (peroneal) nerve compression at neck of fibula → loss of ankle dorsiflexion (deep fibular) and foot eversion (superficial fibular) → High-steppage gait.',
          'Tibial Nerve: Traverses tarsal tunnel posterior to medial malleolus; deficit impairs plantarflexion (inability to stand on tiptoes or curl toes) and abolishes plantar sensation.',
          'Femoral Nerve (L2-L4): Supplies anterior thigh (Quadriceps femoris); injury abolishes patellar tendon reflex and knee extension.',
          'Obturator Nerve (L2-L4): Traverses obturator foramen; injury causes loss of thigh adduction.',
          'Pudendal Nerve (S2-S4): Exits greater sciatic foramen, hooks around ischial spine near sacrospinous ligament to enter pudendal (Alcock) canal.'
        ],
        clinicalVignette: {
          patientAgeGender: '31-year-old male construction worker',
          chiefComplaint: 'Inability to lift right toes and numbness over top of foot following crush trauma to lateral knee',
          historyAndExam: 'Patient was struck directly on the lateral aspect of his right knee by a falling scaffolding pole. Radiographs confirm a non-displaced fracture of the neck of the fibula. Physical examination reveals an inability to dorsiflex the right ankle against resistance, absent toe extension (extensor hallucis longus), and inability to evert the foot. Ankle inversion is completely preserved. Cutaneous sensation is absent over the anterolateral leg and the entire dorsum of the foot, including the first dorsal web space. When walking, he lifts his right knee abnormally high to prevent his toes from dragging.',
          findings: 'Traumatic neuropathy of the Common Fibular (Peroneal) Nerve secondary to fracture of the neck of the fibula.',
          boardTakeaway: 'The common fibular nerve winds superficial and vulnerable around the neck of the fibula. Damage causes loss of dorsiflexion (deep branch) and eversion (superficial branch), producing foot drop with a compensatory high-steppage gait. Preserved foot inversion distinguishes common fibular nerve injury from an L5 radiculopathy.'
        },
        pathophysiologyFlowchart: {
          title: 'Lumbosacral Plexus Peripheral Nerve Injury & Gait Biomechanics Cascade',
          steps: [
            {
              stepNumber: 1,
              trigger: 'Fracture of the neck of the fibula or tight leg casting',
              mechanism: 'Direct compression/laceration of the common fibular nerve as it curves around the fibular head',
              clinicalSign: 'Paralysis of anterior compartment (tibialis anterior) and lateral compartment (fibularis longus/brevis) muscles'
            },
            {
              stepNumber: 2,
              trigger: 'Loss of ankle dorsiflexion during swing phase of locomotion',
              mechanism: 'Gravitational plantarflexion causes distal toes to drag along the ground ("foot drop")',
              clinicalSign: 'Compensatory high-steppage gait: Patient flexes hip and knee excessively high to clear the foot'
            },
            {
              stepNumber: 3,
              trigger: 'Posterior hip dislocation or superior gluteal nerve traction during total hip arthroplasty',
              mechanism: 'Denervation and atrophy of gluteus medius and gluteus minimus abductor muscles',
              clinicalSign: 'Positive Trendelenburg sign: Pelvis tilts downwards toward the unsupported contralateral side during single-leg stance'
            },
            {
              stepNumber: 4,
              trigger: 'Posterior knee dislocation or popliteal fossa trauma',
              mechanism: 'Laceration of the tibial nerve or popliteal artery',
              clinicalSign: 'Loss of plantarflexion, absent Achilles tendon reflex, and complete anesthesia of the plantar foot surface'
            }
          ]
        },
        comparisonTable: {
          title: 'Major Lower Extremity Peripheral Nerves: Roots, Motor Territories & Deficits',
          headers: ['Nerve & Spinal Roots', 'Motor Compartment Supplied', 'Cutaneous Sensory Zone', 'Classic Mechanism & Presentation'],
          rows: [
            { entity: 'Femoral Nerve (L2-L4)', columns: ['Anterior thigh (Quadriceps, Sartorius, Pectineus)', 'Anterior thigh & medial leg (via Saphenous nerve)', 'Pelvic fracture / retroperitoneal hematoma → Absent patellar reflex, impaired knee extension'] },
            { entity: 'Obturator Nerve (L2-L4)', columns: ['Medial thigh adductors (Adductor longus/brevis/magnus)', 'Small patch over medial middle thigh', 'Anterior pelvic fracture / obturator hernia → Loss of thigh adduction'] },
            { entity: 'Superior Gluteal (L4-S1)', columns: ['Gluteus medius, Gluteus minimus, Tensor fasciae latae', 'None (pure motor)', 'Posterior hip dislocation / THA → Trendelenburg sign (contralateral pelvic drop)'] },
            { entity: 'Inferior Gluteal (L5-S2)', columns: ['Gluteus maximus (primary hip extensor)', 'None (pure motor)', 'Posterior hip dislocation → Inability to rise from seated position or climb stairs'] },
            { entity: 'Common Fibular (L4-S2)', columns: ['Anterior (dorsiflexion) & Lateral (eversion) compartments', 'Anterolateral leg & entire dorsum of foot', 'Fibular neck fracture / tight cast → Foot drop, high-steppage gait'] },
            { entity: 'Tibial Nerve (L4-S3)', columns: ['Posterior thigh (hamstrings) & posterior leg (plantarflexion)', 'Sole of foot (plantar aspect via medial/lateral plantar)', 'Popliteal trauma / Tarsal tunnel syndrome → Inability to stand on tiptoes, lost Achilles reflex'] },
            { entity: 'Pudendal Nerve (S2-S4)', columns: ['External anal & urethral sphincters, perineal muscles', 'Perineum, external genitalia, perianal skin', 'Prolonged cycling / vaginal delivery stretch → Fecal/urinary incontinence, perineal numbness'] }
          ]
        },
        examinerTraps: [
          'TRENDELENBURG SIGN CONTRALATERAL RULE: When evaluating Trendelenburg, the pelvis drops on the side OPPOSITE to the nerve lesion when that opposite foot is lifted! (Right superior gluteal nerve lesion → Left pelvic drop when standing on the right leg).',
          'COMMON FIBULAR VS L5 RADICULOPATHY: An L5 radiculopathy impairs foot INVERSION (tibialis posterior is L5 via tibial nerve) as well as dorsiflexion. A common fibular nerve injury SPARES inversion!',
          'SAFE GLUTEAL INJECTION QUADRANT: Intramuscular injections must be administered strictly in the SUPEROLATERAL (upper-outer) quadrant of the buttock to avoid injuring the sciatic nerve emerging inferior to the piriformis muscle.'
        ],
        figures: [
          {
            id: 'fig-ll-1',
            figureNumber: 'Fig. 4.1',
            title: 'Lumbosacral Plexus Architecture & Peripheral Nerve Tracks',
            subtitle: 'Netter Clinical Anatomy Lower Extremity Plate 482',
            diagramType: 'lumbosacral_plexus',
            caption: 'Origin of lumbar plexus (L1-L4) and sacral plexus (L4-S4) showing bifurcation of the sciatic nerve into tibial and common fibular divisions.',
            highYieldCallouts: ['Femoral: L2-L4 anterior', 'Obturator: L2-L4 medial', 'Sciatic: L4-S3 posterior', 'Common Fibular: winds around neck of fibula']
          },
          {
            id: 'fig-ll-2',
            figureNumber: 'Fig. 4.2',
            title: 'Trendelenburg Test & Pelvic Abductor Kinematics',
            subtitle: 'Clinical Gait Biomechanics Plate',
            diagramType: 'trendelenburg_biomechanics',
            caption: 'Single-leg stance showing normal stabilization by ipsilateral gluteus medius/minimus versus contralateral drop in superior gluteal nerve paresis.',
            highYieldCallouts: ['Supported stance leg: Gluteus medius contracts', 'Unsupported leg: Drops if contralateral abductor is paralyzed', 'Compensatory trunk lurch over affected side']
          }
        ],
        keyConcepts: [
          {
            title: 'I. Exhaustive Bone-by-Bone Osteological Masterclass (Pelvic Girdle & Lower Limb)',
            content: '1. HIP BONE (OS COXAE): Fusion of Ilium, Ischium, and Pubis at the acetabulum (age 15-17). Landmarks: Iliac crest, anterior superior iliac spine (ASIS), posterior superior iliac spine (PSIS), greater sciatic notch, ischial spine, ischial tuberosity (weight-bearing in sitting), pubic tubercle, obturator foramen.\n2. FEMUR: Longest, strongest bone in body. Proximal: Head (fovea capitis for ligament of head of femur), neck (angle of inclination ~125°, vulnerable to transcervical fractures & avascular necrosis), greater trochanter, lesser trochanter, intertrochanteric line/crest. Shaft: Linea aspera. Distal: Lateral and medial epicondyles, lateral and medial condyles, intercondylar fossa, patellar surface.\n3. PATELLA: Largest sesamoid bone embedded in quadriceps tendon; apex points inferiorly, articular surface articulates with femoral condyles.\n4. TIBIA: Medial weight-bearing bone of leg. Proximal: Medial and lateral condyles, intercondylar eminence, tibial tuberosity (insertion of patellar ligament). Shaft: Anterior crest ("shin"). Distal: Medial malleolus, fibular notch.\n5. FIBULA: Lateral non-weight-bearing stabilizing strut. Proximal: Head and neck (common fibular nerve relation). Distal: Lateral malleolus.\n6. TARSAL BONES (7 bones): Talus (transmits weight to calcaneus and foot, articulates with tibia/fibula), Calcaneus (heel bone, attachment for Achilles tendon), Navicular, Cuboid, Cuneiforms (Medial, Intermediate, Lateral).',
            clinicalPearl: 'Femoral neck fractures disrupt the medial circumflex femoral artery, leading to high rates of avascular necrosis of the femoral head.'
          },
          {
            title: 'II. Exhaustive Muscle-by-Muscle Myology Masterclass (Lower Extremity Compartments)',
            content: '1. GLUTEAL REGION: Gluteus maximus (inferior gluteal n., hip extension/lateral rotation), Gluteus medius & minimus (superior gluteal n., hip abduction/pelvic stabilization), Tensor fasciae latae, Piriformis, Obturator internus, Gemelli, Quadratus femoris.\n2. ANTERIOR THIGH COMPARTMENT (Extensors, Femoral n. L2-L4): Quadriceps femoris (Rectus femoris, Vastus lateralis, Vastus medialis, Vastus intermedius) inserting via patellar tendon to tibial tuberosity; Sartorius (tailor\'s muscle).\n3. MEDIAL THIGH COMPARTMENT (Adductors, Obturator n. L2-L4): Pectineus, Adductor longus, Adductor brevis, Adductor magnus (dual innervation by obturator and tibial part of sciatic), Gracilis.\n4. POSTERIOR THIGH COMPARTMENT / HAMSTRINGS (Flexors, Sciatic n. tibial division L5-S3): Semitendinosus, Semimembranous, Biceps femoris (long head).\n5. LEG COMPARTMENTS: \n   - Anterior (Dorsiflexors, Deep fibular n.): Tibialis anterior, Extensor digitorum longus, Extensor hallucis longus.\n   - Lateral (Eversors, Superficial fibular n.): Fibularis longus and brevis.\n   - Posterior (Plantarflexors, Tibial n.): Gastrocnemius, Soleus, Plantaris (superficial); Popliteus, Flexor digitorum longus, Flexor hallucis longus, Tibialis posterior (deep).',
            clinicalPearl: 'Superior gluteal nerve injury causes Trendelenburg gait, characterized by contralateral pelvic drop during the stance phase of walking.'
          },
          {
            title: 'III. Lumbosacral Plexus Motor Territories & Gait Biomechanics',
            content: 'Femoral nerve (L2-L4) innervates anterior thigh quads and provides sensation to anterior thigh and medial leg (saphenous nerve). Obturator nerve (L2-L4) innervates thigh adductors. Sciatic nerve divides into Tibial (posterior compartment, plantarflexion) and Common Fibular (anterior/lateral compartments, dorsiflexion/eversion). Trendelenburg lurch and high-steppage foot drop gait represent classical peripheral nerve deficit patterns.',
            clinicalPearl: 'Pelvic fracture with inability to adduct thigh = Obturator nerve injury.'
          }
        ],
        clinicalCorrelations: [
          'Fibula neck fracture lacerates the common fibular (peroneal) nerve, resulting in foot drop, loss of sensation over dorsal foot, and a compensatory high-steppage gait.',
          'Intramuscular injections in the gluteal region must be administered strictly in the upper outer quadrant to prevent iatrogenic laceration of the sciatic nerve.',
          'Transvaginal pudendal nerve block uses the ischial spine and sacrospinous ligament as palpation landmarks to provide perineal anesthesia for episiotomy.'
        ],
        mnemonics: [
          {
            code: 'PED and TIP',
            expansion: 'Peroneal Everts and Dorsiflexes, drop if injured; Tibial Inverts and Plantarflexes, cannot stand on TIPtoes if injured',
            explanation: 'Lateral to medial arrangement of neurovascular structures in the femoral sheath and triangle.'
          }
        ],
        diagramId: 'diagram-femoral-triangle',
        quizQuestionsCount: 15
      },
      {
        id: 'topic-thorax-lungs',
        subjectId: 'subj-anatomy',
        title: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
        order: 5,
        difficulty: 'hard',
        estimatedMinutes: 26,
        learningObjectives: [
          'Differentiate bilateral lung lobar anatomy, fissures, and bronchopulmonary segments.',
          'Analyze structural differences between the right and left mainstem bronchi and explain foreign body aspiration.',
          'Identify the neurovascular bundle of the intercostal space (VAN) and landmarks for chest tube insertion.',
          'Differentiate costodiaphragmatic vs costomediastinal pleural recesses and explain thoracentesis safe zones.'
        ],
        summary: 'The thoracic cavity houses the vital respiratory apparatus. Bilateral lungs are encased within visceral and parietal pleural sacs. The right lung possesses three lobes separated by horizontal and oblique fissures, while the left lung possesses two lobes with a cardiac notch and lingula.',
        fastGrabPoints: [
          'Foreign Body Aspiration: Lodges in Right Principal Bronchus (wider, shorter, more vertical than left).',
          'Intercostal Neurovascular Bundle: VAN (Vein, Artery, Nerve) runs in subcostal groove at inferior rib border. Insert needle immediately SUPERIOR to lower rib to avoid VAN!',
          'Thoracentesis Landmark: Midaxillary line between 8th and 10th intercostal spaces during full expiration.',
          'Phrenic Nerve (C3-C5): "C3, 4, 5 keep the diaphragm alive"; courses anterior to anterior scalene and hilum of lung.'
        ],
        clinicalVignette: {
          patientAgeGender: '3-year-old boy',
          chiefComplaint: 'Sudden onset choking, violent coughing, and unilateral right-sided expiratory wheeze while eating peanuts',
          historyAndExam: 'Child was playing with older siblings when he suddenly choked. Auscultation reveals markedly decreased breath sounds over the right lower hemithorax with hyperresonance to percussion on the right.',
          findings: 'Aspirated foreign body (peanut) wedged in the Right Mainstem Bronchus causing a check-valve air-trapping mechanism.',
          boardTakeaway: 'The right mainstem bronchus is wider, shorter, and takes a more vertical descent (25° vs 45° on the left), making it the primary site for aspirated foreign material.'
        },
        pathophysiologyFlowchart: {
          title: 'Tension Pneumothorax Hemodynamic Collapse Cascade',
          steps: [
            {
              stepNumber: 1,
              trigger: 'Laceration of visceral pleura / penetrating chest wound',
              mechanism: 'One-way "flap valve" allows air into pleural space during inspiration but prevents egress during expiration',
              clinicalSign: 'Progressive ipsilateral hemithorax expansion, pleuritic chest pain, severe dyspnea'
            },
            {
              stepNumber: 2,
              trigger: 'Accumulation of positive intrapleural pressure',
              mechanism: 'Ipsilateral lung completely collapses; mediastinum and trachea shift to the CONTRALATERAL side',
              clinicalSign: 'Tracheal deviation away from affected side; hyperresonance with absent breath sounds'
            },
            {
              stepNumber: 3,
              trigger: 'High intrathoracic pressure compresses Superior and Inferior Vena Cava',
              mechanism: 'Severe impediment to venous return (preload) drastically reduces cardiac output',
              clinicalSign: 'Jugular venous distension (JVD) + severe hypotension (obstructive shock)'
            },
            {
              stepNumber: 4,
              trigger: 'Impending cardiac arrest',
              mechanism: 'Emergent needle decompression (2nd intercostal space midclavicular line or 5th ICS midaxillary line)',
              clinicalSign: 'Immediate audible hiss of escaping air followed by hemodynamic stabilization'
            }
          ]
        },
        comparisonTable: {
          title: 'Right Lung vs Left Lung Anatomical Differences',
          headers: ['Feature', 'Right Lung', 'Left Lung'],
          rows: [
            { entity: 'Number of Lobes', columns: ['3 (Superior, Middle, Inferior)', '2 (Superior, Inferior)'] },
            { entity: 'Fissures Present', columns: ['2 (Horizontal at 4th rib & Oblique)', '1 (Oblique fissure only)'] },
            { entity: 'Principal Bronchus', columns: ['Wider, shorter (2.5 cm), vertical take-off', 'Narrower, longer (5 cm), horizontal angle'] },
            { entity: 'Anterior Border Landmarks', columns: ['Straight vertical anterior border', 'Cardiac notch & Lingula (middle lobe homologue)'] },
            { entity: 'Aspiration Predilection', columns: ['Extremely common (Right Lower Lobe)', 'Rarely aspirated'] },
            { entity: 'Pulmonary Artery at Hilum', columns: ['Anterior/Inferior to eparterial bronchus', 'Superior to principal bronchus ("RAV / RALS")'] }
          ]
        },
        examinerTraps: [
          'Thoracentesis Rule: Always insert the needle SUPERIOR to the rib (on the upper border of the lower rib). The Intercostal VAN bundle runs along the INFERIOR costal groove of the upper rib!',
          'Tracheal deviation: Deviates TOWARD the lesion in atelectasis / lung collapse; deviates AWAY from the lesion in tension pneumothorax and massive pleural effusion.'
        ],
        mnemonics: [
          {
            code: 'VAN (Intercostal Space)',
            expansion: 'Vein (highest), Artery (middle), Nerve (lowest in subcostal groove)',
            explanation: 'Relationship of intercostal neurovascular bundle from superior to inferior.'
          },
          {
            code: 'C3, 4, 5 keep the diaphragm alive',
            expansion: 'C3, C4, C5 spinal roots form the Phrenic Nerve',
            explanation: 'Motor and sensory supply to the central diaphragm and pericardium.'
          }
        ],
        diagramId: 'diagram-lungs',
        quizQuestionsCount: 14
      },
      {
        id: 'topic-abdomen-peritoneum',
        subjectId: 'subj-anatomy',
        title: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
        order: 6,
        difficulty: 'difficult',
        estimatedMinutes: 28,
        learningObjectives: [
          'Trace the fascial layers of the anterior abdominal wall and their corresponding coverings of the spermatic cord.',
          'Differentiate indirect vs direct inguinal hernias based on the inferior epigastric artery landmark.',
          'Analyze the anatomical boundaries of Hesselbach triangle and the femoral ring.',
          'Delineate the peritoneal spaces: Lesser sac (omental bursa), Foramen of Winslow, and subphrenic spaces.'
        ],
        summary: 'The anterior abdominal wall consists of skin, superficial fascia (Camper and Scarpa), three flat muscle layers (External Oblique, Internal Oblique, Transversus Abdominis), transversalis fascia, and parietal peritoneum. The inguinal canal provides passage for the spermatic cord in males and the round ligament in females.',
        fastGrabPoints: [
          'Indirect Inguinal Hernia: Emerges LATERAL to Inferior Epigastric vessels through deep inguinal ring; due to patent processus vaginalis.',
          'Direct Inguinal Hernia: Emerges MEDIAL to Inferior Epigastric vessels through Hesselbach triangle; due to acquired transversalis fascia weakness.',
          'Spermatic Cord Layers: External spermatic fascia (from External oblique), Cremasteric muscle/fascia (from Internal oblique), Internal spermatic fascia (from Transversalis fascia).',
          'Femoral Hernia: Emerges BELOW inguinal ligament through femoral ring; highest risk of strangulation!'
        ],
        clinicalVignette: {
          patientAgeGender: '68-year-old male with chronic benign prostatic hyperplasia (BPH)',
          chiefComplaint: 'Painless bulge in the left groin that appears when standing or straining to urinate',
          historyAndExam: 'Physical exam shows a soft, hemispherical bulge situated superomedial to the pubic tubercle. On invaginating scrotal skin into the superficial ring, the impulse is felt on the SIDE (pulp) of the examining finger, not the fingertip.',
          findings: 'Direct Inguinal Hernia pushing directly forward through the floor of Hesselbach triangle.',
          boardTakeaway: 'Direct hernias push through Hesselbach triangle medial to the inferior epigastric vessels. Unlike indirect hernias, they do not pass through the deep ring and rarely descend into the scrotum.'
        },
        comparisonTable: {
          title: 'Direct vs Indirect vs Femoral Hernia Differential',
          headers: ['Diagnostic Feature', 'Indirect Inguinal Hernia', 'Direct Inguinal Hernia', 'Femoral Hernia'],
          rows: [
            { entity: 'Anatomical Origin', columns: ['Deep inguinal ring (Lateral to epigastrics)', 'Hesselbach triangle floor (Medial to epigastrics)', 'Femoral ring (Inferior to inguinal ligament)'] },
            { entity: 'Underlying Etiology', columns: ['Congenital: Patent processus vaginalis', 'Acquired: Weakness of transversalis fascia', 'Acquired: Increased pelvic intra-abdominal pressure'] },
            { entity: 'Descent into Scrotum', columns: ['Commonly descends into scrotum / labium majus', 'Rarely extends into scrotum', 'Never (bulges in upper medial thigh)'] },
            { entity: 'Impulse on Finger Exam', columns: ['Felt at the TIP of the examining finger', 'Felt against the SIDE (pulp) of the finger', 'Felt below the inguinal ligament'] },
            { entity: 'Risk of Strangulation', columns: ['Moderate', 'Low (wide neck)', 'EXTREMELY HIGH (rigid lacunar ligament border)'] }
          ]
        },
        examinerTraps: [
          'Remember the Epigastric Rule: LATERAL = Indirect (infants/young); MEDIAL = Direct (older men).',
          'Transversalis fascia forms the Internal Spermatic Fascia and the posterior wall of the inguinal canal; Transversus abdominis muscle does NOT contribute to the spermatic cord coverings!'
        ],
        mnemonics: [
          {
            code: 'MDs don\'t lie',
            expansion: 'Medial = Direct; Lateral = Indirect',
            explanation: 'Position of inguinal hernia relative to the inferior epigastric vessels.'
          },
          {
            code: 'ICE T (Coverings of Spermatic Cord)',
            expansion: 'Internal spermatic = transversalis; Cremasteric = Internal oblique; External spermatic = External oblique',
            explanation: 'Fascial origins of the three layers investing the spermatic cord.'
          }
        ],
        diagramId: 'diagram-inguinal',
        quizQuestionsCount: 16
      },
      {
        id: 'topic-neuroanatomy-brainstem',
        subjectId: 'subj-anatomy',
        title: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
        order: 7,
        difficulty: 'difficult',
        estimatedMinutes: 30,
        learningObjectives: [
          'Trace the three major spinal cord pathways: Dorsal Column-Medial Lemniscus (DCML), Lateral Spinothalamic, and Lateral Corticospinal.',
          'Analyze classical brainstem stroke syndromes: Wallenberg (Lateral Medullary) vs Dejerine (Medial Medullary).',
          'Map the arterial components of the Circle of Willis and correlate saccular aneurysm sites with cranial nerve compressions.',
          'Explain neurological deficits in spinal cord cross-sectional hemisection (Brown-Séquard syndrome).'
        ],
        summary: 'Neuroanatomy bridges central motor and sensory highways with cerebral vascular perfusion. The spinal cord carries ascending sensory pathways (DCML for vibration/proprioception; Spinothalamic for pain/temperature) and descending motor pathways (Corticospinal for voluntary movement). The brainstem houses cranial nerve nuclei III through XII.',
        fastGrabPoints: [
          'Spinothalamic Tract: Decussates at anterior white commissure 1-2 spinal levels above entry; loss causes CONTRALATERAL pain/temp deficit.',
          'DCML Tract: Ascends uncrossed in fasciculus gracilis/cuneatus; decussates in medulla (internal arcuate fibers); loss causes IPSILATERAL vibration/proprioception deficit.',
          'Corticospinal Tract: Decussates at medullary pyramids (85-90%); UMN lesion yields spastic paralysis, hyperreflexia, and positive Babinski sign.',
          'Wallenberg Syndrome (PICA): Nucleus ambiguus (dysphagia/hoarseness), Horner syndrome, vestibular nuclei (vertigo/nystagmus), and crossed sensory loss.'
        ],
        clinicalVignette: {
          patientAgeGender: '58-year-old male with hypertension',
          chiefComplaint: 'Sudden vertigo, severe dysphagia, hoarseness, and inability to feel hot water on the left side of his body',
          historyAndExam: 'Neurologic exam shows right facial numbness (CN V), right-sided ptosis and miosis (Horner syndrome), absent right gag reflex (CN IX/X), cerebellar ataxia of the right arm, and absent pain/temperature sensation over the left trunk and leg.',
          findings: 'Lateral Medullary Syndrome (Wallenberg syndrome) caused by thrombotic occlusion of the Right Posterior Inferior Cerebellar Artery (PICA).',
          boardTakeaway: 'PICA occlusion infarctions the lateral medulla. Key board differentiator: Dysphagia and hoarseness ("don\'t pick a [PICA] horse that can\'t eat") indicate nucleus ambiguus (CN IX, X) injury!'
        },
        comparisonTable: {
          title: 'Major Spinal Cord Tracts Differential Matrix',
          headers: ['Spinal Pathway', 'Modalities Carried', 'Site of Decussation', 'Clinical Deficit when Severed'],
          rows: [
            { entity: 'Lateral Corticospinal', columns: ['Voluntary motor control to limbs', 'Medullary pyramids (motor decussation)', 'Ipsilateral spastic paresis, hyperreflexia, Babinski (+)'] },
            { entity: 'Dorsal Columns (DCML)', columns: ['Fine touch, 2-point discrimination, vibration, conscious proprioception', 'Medulla (Internal arcuate fibers → Medial lemniscus)', 'Ipsilateral loss of vibration sense and proprioception (Romberg +)'] },
            { entity: 'Lateral Spinothalamic', columns: ['Pain and temperature sensation', 'Anterior white commissure (1-2 spinal levels above)', 'Contralateral loss of pain and temperature 1-2 segments below lesion'] }
          ]
        },
        examinerTraps: [
          'Brown-Séquard syndrome (spinal hemisection): Produces IPSILATERAL motor loss and vibration/proprioception loss, but CONTRALATERAL pain/temperature loss below the level of the lesion!',
          'PCom aneurysm compresses Oculomotor Nerve (CN III) causing a dilated, non-reactive pupil with ptosis. MCA aneurysm does NOT cause CN III palsy.'
        ],
        mnemonics: [
          {
            code: 'Don\'t pick a (PICA) horse that can\'t eat',
            expansion: 'PICA infarct = Nucleus ambiguus = Dysphagia (can\'t eat) and Hoarseness',
            explanation: 'Differentiates PICA (Wallenberg) from AICA (Lateral Pontine) syndrome.'
          },
          {
            code: 'Gracilis is for Grass, Cuneatus is for Clouds',
            expansion: 'Fasciculus Gracilis = Legs (lower body/ground); Fasciculus Cuneatus = Arms (upper body/clouds)',
            explanation: 'Medial-to-lateral organization of dorsal columns in the cervical spinal cord.'
          }
        ],
        diagramId: 'diagram-circle-of-willis',
        quizQuestionsCount: 18
      },

      {
        id: 'topic-head-neck-triangles',
        subjectId: 'subj-anatomy',
        title: 'Cervical Triangles, Thyroid Gland & Pharyngeal Arches',
        order: 8,
        difficulty: 'hard',
        estimatedMinutes: 28,
        learningObjectives: [
          'Differentiate anterior vs. posterior cervical triangles and identify their sub-boundaries.',
          'Identify contents of the Carotid Sheath (CCA, IJV, Vagus) and Carotid Triangle.',
          'Analyze surgical nerve hazards during thyroidectomy (External Laryngeal vs Recurrent Laryngeal Nerve).',
          'Map structures derived from pharyngeal arches 1 through 6.'
        ],
        summary: 'Topographical triangles of the neck demarcated by the sternocleidomastoid muscle provide anatomical landmarks for accessing great vessels and the thyroid gland.',
        fastGrabPoints: [
          'SCM Divider: Divides neck into anterior and posterior cervical triangles; innervated by CN XI.',
          'Carotid Sheath: Common Carotid artery (medial), Internal Jugular Vein (lateral), Vagus nerve (CN X, posterior).',
          'Thyroidectomy Hazards: External laryngeal nerve innervates cricothyroid (inability to hit high pitch); Recurrent laryngeal nerve innervates all other laryngeal muscles (hoarseness).',
          'Posterior Triangle: CN XI passes through roof; vulnerable during lymph node biopsies.'
        ],
        clinicalVignette: {
          patientAgeGender: '42-year-old female post-total thyroidectomy',
          chiefComplaint: 'Postoperative hoarseness and inability to project high-pitched singing voice',
          historyAndExam: 'Patient underwent thyroidectomy for multinodular goiter. Fiberoptic laryngoscopy demonstrates an immobile left vocal cord in the paramedian position and weakness of the cricothyroid muscle.',
          findings: 'Iatrogenic surgical injury to the Left Recurrent Laryngeal Nerve and external branch of the Superior Laryngeal Nerve.',
          boardTakeaway: 'Ligation of the superior thyroid artery risks injuring the external laryngeal nerve (cricothyroid loss → monotonic voice). Ligation of the inferior thyroid artery risks the recurrent laryngeal nerve (vocal cord paralysis → hoarseness).'
        },
        comparisonTable: {
          title: 'Cervical Triangle Topographical Matrix',
          headers: ['Triangle', 'Key Boundaries', 'Primary Contents', 'Clinical Hazard / Procedure'],
          rows: [
            { entity: 'Carotid Triangle', columns: ['SCM, Digastric posterior belly, Omohyoid superior belly', 'Common Carotid, IJV, Vagus (CN X), Hypoglossal (CN XII)', 'Carotid endarterectomy site; pulse palpation'] },
            { entity: 'Submandibular Triangle', columns: ['Mandible lower border, Anterior & Posterior Digastric', 'Submandibular gland, Facial artery/vein, CN XII', 'Ludwig angina, submandibular sialolithiasis'] },
            { entity: 'Muscular Triangle', columns: ['Midline, Omohyoid superior belly, SCM lower border', 'Infrahyoid strap muscles, Thyroid & Parathyroid glands, Trachea', 'Emergency tracheostomy, thyroidectomy'] },
            { entity: 'Posterior Triangle', columns: ['SCM posterior border, Trapezius anterior border, Clavicle', 'Spinal Accessory Nerve (CN XI), Trunks of Brachial Plexus', 'Cervical lymph node biopsy hazard to CN XI (shoulder droop)'] }
          ]
        },
        examinerTraps: [
          'External branch of Superior Laryngeal Nerve runs with Superior Thyroid Artery; injury impairs cricothyroid (loss of high pitch). Recurrent Laryngeal Nerve runs with Inferior Thyroid Artery; injury causes hoarseness.',
          'Long Thoracic Nerve is NOT in the carotid sheath or posterior triangle; it courses on the lateral thoracic wall over serratus anterior.'
        ],
        figures: [
          {
            id: 'fig-cerv-1',
            figureNumber: 'Fig. 8.1',
            title: 'Anterior & Posterior Cervical Triangles Topographical Map',
            subtitle: 'Netter Head & Neck Plate 126',
            diagramType: 'cervical_triangles',
            caption: 'Clear boundaries formed by SCM, trapezius, and digastric muscle bellies highlighting carotid sheath and posterior triangle.',
            highYieldCallouts: ['SCM: CN XI motor supply', 'Carotid sheath: CCA, IJV, Vagus', 'Posterior triangle: CN XI vulnerable in roof']
          }
        ],
        keyConcepts: [
          {
            title: 'Carotid Sheath Architecture',
            content: 'The carotid sheath is a condensation of deep cervical fascia surrounding the common and internal carotid arteries, internal jugular vein, and vagus nerve (CN X). The ansa cervicalis is embedded in its anterior wall.',
            clinicalPearl: 'The vagus nerve lies posterior in the groove between the carotid artery and internal jugular vein.'
          }
        ],
        clinicalCorrelations: [
          'Iatrogenic injury to CN XI in the posterior triangle during lymph node biopsy causes trapezius paralysis: Drooped shoulder, winged scapula with inability to abduct arm above 90°.'
        ],
        mnemonics: [
          {
            code: 'Some Anatomists Like Freaking Out Poor Medical Students',
            expansion: 'Superior thyroid, Ascending pharyngeal, Lingual, Facial, Occipital, Posterior auricular, Maxillary, Superficial temporal',
            explanation: 'The 8 branches of the external carotid artery.'
          }
        ],
        diagramId: 'diagram-cervical-triangles',
        quizQuestionsCount: 8
      },
      {
        id: 'topic-gi-anatomy',
        subjectId: 'subj-anatomy',
        title: 'Gastrointestinal Anatomy: Celiac Trunk, Mesenteric Vasculature & Portal System',
        order: 9,
        difficulty: 'medium',
        estimatedMinutes: 28,
        learningObjectives: [
          'Map branches of the celiac trunk (T12), SMA (L1), and IMA (L3) to foregut, midgut, and hindgut derivatives.',
          'Identify watershed zones vulnerable to non-occlusive mesenteric ischemia (Griffiths & Sudeck points).',
          'Differentiate four clinically significant portosystemic venous anastomoses.',
          'Analyze SMA syndrome mechanics compressing the 3rd part of the duodenum.'
        ],
        summary: 'Three unpaired visceral branches of the abdominal aorta supply the gastrointestinal tract corresponding to embryonic gut divisions.',
        fastGrabPoints: [
          'Foregut (Celiac Trunk - T12): Stomach, Liver, Spleen, Pancreas, 1st/2nd Duodenum.',
          'Midgut (SMA - L1): 3rd/4th Duodenum to proximal 2/3 transverse colon.',
          'Hindgut (IMA - L3): Distal 1/3 transverse colon to upper anal canal (pectinate line).',
          'Watershed Regions: Splenic flexure (SMA-IMA junction) and Rectosigmoid junction (IMA-Internal Iliac).'
        ],
        clinicalVignette: {
          patientAgeGender: '72-year-old male with severe peripheral vascular disease',
          chiefComplaint: 'Severe postprandial abdominal pain ("intestinal angina") and sudden hematochezia following cardiac bypass surgery',
          historyAndExam: 'Patient experienced a period of prolonged intraoperative hypotension. Abdominal CT angiogram shows severe mucosal edema and thumbprinting isolated to the splenic flexure.',
          findings: 'Ischemic Colitis involving Griffiths Point (splenic flexure watershed zone between SMA and IMA).',
          boardTakeaway: 'The splenic flexure and rectosigmoid junction are the two prime watershed zones of the GI tract most vulnerable to hypoperfusion and non-occlusive ischemia.'
        },
        comparisonTable: {
          title: 'Visceral Aortic Branches & Gut Divisions',
          headers: ['Artery & Level', 'Embryonic Division', 'Terminal Organ Supply', 'Clinical Correlation'],
          rows: [
            { entity: 'Celiac Trunk (T12)', columns: ['Foregut', 'Lower esophagus to 2nd part duodenum, liver, gallbladder, spleen, pancreas', 'Median Arcuate Ligament Syndrome; lesser curvature peptic ulcer bleed (left gastric)'] },
            { entity: 'SMA (L1)', columns: ['Midgut', '3rd part duodenum to proximal 2/3 transverse colon', 'SMA Syndrome (duodenal entrapment); Acute mesenteric ischemia (embolus)'] },
            { entity: 'IMA (L3)', columns: ['Hindgut', 'Distal 1/3 transverse colon to upper rectum', 'Ischemic colitis at splenic flexure (Griffiths point)'] }
          ]
        },
        examinerTraps: [
          'Duodenal ulcers on posterior wall erode the Gastroduodenal Artery causing massive life-threatening hemorrhage. Gastric ulcers on lesser curvature erode the Left Gastric Artery.',
          'The spleen is derived from mesoderm (NOT foregut endoderm), but is supplied by the celiac trunk (splenic artery) because of its topographical foregut relationship.'
        ],
        figures: [
          {
            id: 'fig-celiac-1',
            figureNumber: 'Fig. 9.1',
            title: 'Celiac Trunk & Mesenteric Vasculature Distribution',
            subtitle: 'Netter Gastrointestinal Plate 288',
            diagramType: 'celiac_trunk',
            caption: 'Visceral aortic branches showing celiac trunk, SMA, and IMA branching with watershed boundaries.',
            highYieldCallouts: ['Celiac trunk: T12 foregut', 'SMA: L1 midgut', 'IMA: L3 hindgut']
          }
        ],
        keyConcepts: [
          {
            title: 'Portosystemic Anastomoses',
            content: '1) Esophageal varices: Left gastric vein (portal) ↔ Azygos vein (systemic). 2) Caput medusae: Paraumbilical veins (portal) ↔ Superficial epigastric veins (systemic). 3) Anorectal varices: Superior rectal vein (portal) ↔ Middle/inferior rectal veins (systemic).',
            clinicalPearl: 'TIPS (Transjugular Intrahepatic Portosystemic Shunt) creates a channel between the portal vein and hepatic vein to relieve portal hypertension, but can precipitate hepatic encephalopathy.'
          }
        ],
        clinicalCorrelations: [
          'SMA syndrome occurs when the angle between aorta and SMA narrows (often from rapid weight loss and fat pad loss), compressing the third (horizontal) part of the duodenum and causing postprandial vomiting.'
        ],
        mnemonics: [
          {
            code: 'T12, L1, L3 (The Unpaired GI Three)',
            expansion: 'Celiac (T12), SMA (L1), IMA (L3)',
            explanation: 'Spinal levels of the three unpaired anterior visceral branches of the abdominal aorta.'
          }
        ],
        diagramId: 'diagram-celiac-trunk',
        quizQuestionsCount: 8
      }

    ]
  },
  {
    id: 'subj-embryology',
    name: 'Medical Embryology & Teratology',
    code: 'EMBRY',
    description: 'Human gametogenesis, fertilization, week-by-week embryogenesis, organogenesis, and congenital malformations.',
    iconName: 'Baby',
    color: '#8B5CF6',
    gradient: 'from-purple-600 to-indigo-500',
    topicsCount: 4,
    topics: [
      {
        id: 'topic-embryo-gastrulation',
        subjectId: 'subj-embryology',
        title: 'Gastrulation, Trilaminar Germ Disc & Neurulation Masterclass',
        order: 1,
        difficulty: 'hard',
        estimatedMinutes: 30,
        learningObjectives: [
          'Trace the transformation of the bilaminar embryonic disc into the trilaminar germ disc during Week 3 via gastrulation and the primitive streak.',
          'Identify derivatives of Ectoderm, Mesoderm (paraxial, intermediate, lateral plate), and Endoderm.',
          'Detail the formation of the notochord, neural plate, neural tube, and neural crest cells.',
          'Correlate neural tube defects (spina bifida, anencephaly) with maternal folate status and failure of cranial/caudal neuropore closure.'
        ],
        summary: 'Gastrulation in Week 3 is the foundational morphogenetic event transforming the bilaminar disc (epiblast and hypoblast) into a trilaminar embryo consisting of Ectoderm, Mesoderm, and Endoderm. Simultaneously, the notochord induces overlying ectoderm to form the neural plate, which folds into the neural tube.',
        fastGrabPoints: [
          'Primitive Streak: Appears caudal end of epiblast in Week 3; invagination of epiblast cells forms mesoderm and endoderm.',
          'Ectoderm Derivatives: Epidermis, CNS, PNS, neural crest (melanocytes, Schwann cells, odontoblasts, aorticopulmonary septum).',
          'Mesoderm Derivatives: Bone, skeletal/smooth/cardiac muscle, cardiovascular system, blood cells, spleen, kidneys, adrenal cortex.',
          'Endoderm Derivatives: Epithelial lining of GI tract, respiratory tract, urinary bladder, liver, pancreas, thyroid, thymus.',
          'Neural Tube Defects: Cranial neuropore closure failure = Anencephaly; Caudal neuropore closure failure = Spina bifida aperta. Prevented by maternal folic acid supplementation (400 mcg daily).'
        ],
        clinicalVignette: {
          patientAgeGender: '28-year-old primigravida at 18 weeks gestation',
          chiefComplaint: 'Routine antenatal anomaly scan demonstrates failure of cranial vault formation and exposed neural tissue',
          historyAndExam: 'Serum alpha-fetoprotein (AFP) is markedly elevated. Ultrasound reveals absent cranial bones and exposed, degenerating brain tissue (anencephaly).',
          findings: 'Failure of closure of the anterior (cranial) neuropore around Day 25 of embryogenesis.',
          boardTakeaway: 'Anencephaly results from failure of cranial neuropore closure, whereas spina bifida results from caudal neuropore closure failure. Both are associated with maternal folate deficiency.'
        },
        pathophysiologyFlowchart: {
          title: 'Week 3 Gastrulation to Neurulation Cascade',
          steps: [
            {
              stepNumber: 1,
              trigger: 'Week 3: Formation of primitive streak on epiblast surface',
              mechanism: 'Epiblast cells migrate inward through primitive node and streak',
              clinicalSign: 'Establishment of craniocaudal, dorsoventral, and left-right body axes'
            },
            {
              stepNumber: 2,
              trigger: 'Notochord induction of overlying ectoderm',
              mechanism: 'Notochord signals neuroectoderm thickening into neural plate',
              clinicalSign: 'Formation of neural folds and neural groove'
            },
            {
              stepNumber: 3,
              trigger: 'Day 25: Anterior neuropore closure',
              mechanism: 'Neural folds fuse cranially to form brain vesicles',
              clinicalSign: 'Failure yields anencephaly (fatal)'
            },
            {
              stepNumber: 4,
              trigger: 'Day 28: Posterior neuropore closure',
              mechanism: 'Neural folds fuse caudally to form spinal cord',
              clinicalSign: 'Failure yields spina bifida (occulta, meningocele, myelomeningocele)'
            }
          ]
        },
        comparisonTable: {
          title: 'Trilaminar Germ Disc Layer Derivatives Master Table',
          headers: ['Germ Layer', 'Epithelial & Structural Derivatives', 'Specialized & Neural Derivatives', 'Key Embryological Pathology'],
          rows: [
            { entity: 'Surface Ectoderm', columns: ['Epidermis, hair, nails, lens of eye, cornea, mammary & sweat glands', 'Adenohypophysis (Rathke pouch), enamel of teeth, inner ear labyrinth', 'Congenital cataracts, epidermal cysts'] },
            { entity: 'Neuroectoderm & Crest', columns: ['Central nervous system (brain, spinal cord), retina, posterior pituitary', 'Neural Crest: Melanocytes, Schwann cells, sympathetic/parasympathetic ganglia, odontoblasts, aorticopulmonary septum', 'Anencephaly, spina bifida, Hirschsprung disease (failure of neural crest migration)'] },
            { entity: 'Mesoderm (Paraxial, Intermediate, Lateral)', columns: ['Paraxial: Skeletal muscles, dermis, vertebrae. Intermediate: Kidneys, gonads. Lateral: Cardiovascular system, spleen, adrenal cortex', 'Smooth muscle of viscera, serous linings (peritoneum, pleura, pericardium)', 'Renal agenesis, tetralogy of Fallot, vascular anomalies'] },
            { entity: 'Endoderm', columns: ['Epithelial lining of primitive gut, respiratory tract, urinary bladder, urethra', 'Parenchyma of liver, pancreas, thyroid, parathyroid, thymus, tonsils', 'Tracheoesophageal fistula, Hirschsprung gut lining, thyroid agenesis'] }
          ]
        },
        examinerTraps: [
          'NEURAL CREST DERIVATIVES: Examiners love asking neural crest derivatives! Remember: "MOTEL PAS" — Melanocytes, Odontoblasts, Trigeminal/sensory ganglia, Enterochromaffin cells, Leptomeninges (pia/arachnoid), Schwann cells, Pharyngeal arch cartilage, APUD cells, Schwann cells, Sympathetic chain.',
          'SPINA BIFIDA OCCULTA vs APERTA: Spina bifida occulta is characterized by a tuft of hair over L5-S1 with closed skin and normal CSF AFP; Spina bifida cystica (meningocele or myelomeningocele) features an exposed neural sac with elevated amniotic/maternal AFP.'
        ],
        figures: [
          {
            id: 'fig-emb-1',
            figureNumber: 'Fig. E.1',
            title: 'Gastrulation & Formation of the Trilaminar Germ Disc',
            subtitle: 'Langman Medical Embryology Plate 5',
            diagramType: 'gastrulation',
            caption: 'Migration of epiblast cells through the primitive node to displace hypoblast (endoderm) and form intraembryonic mesoderm.',
            highYieldCallouts: ['Primitive node & streak', 'Epiblast to Ectoderm/Mesoderm/Endoderm', 'Notochordal process']
          }
        ],
        keyConcepts: [
          {
            title: 'Gastrulation & The Three Germ Layers',
            content: 'Gastrulation begins in Week 3 with the formation of the primitive streak. Epiblast cells invaginate through the streak: the first wave displaces hypoblast to form embryonic endoderm; the second wave spreads between epiblast and endoderm to form intraembryonic mesoderm; remaining epiblast becomes embryonic ectoderm.',
            clinicalPrecision: 'Sacrococcygeal teratoma arises from remnants of the primitive streak at the caudal end of the embryo, containing tissues from all three germ layers.'
          }
        ],
        clinicalCorrelations: [
          'Neural tube defects (anencephaly and spina bifida) are prevented by periconceptional maternal folic acid supplementation (400 mcg daily initiated at least 1 month prior to conception).',
          'Holoprosencephaly results from failure of the embryonic prosencephalon (forebrain) to divide into two hemispheres during Week 3-4, associated with Sonic Hedgehog (SHH) signaling mutations and fetal alcohol syndrome.'
        ],
        mnemonics: [
          {
            code: 'MOTEL PAS (Neural Crest Derivatives)',
            expansion: 'Melanocytes, Odontoblasts, Trigemination (ganglia), Enterochromaffin cells, Leptomeninges, Schwann cells, Pharyngeal arch cartilage, Autonomic ganglia, Suprarenal medulla',
            explanation: 'Comprehensive recall for the extensive derivatives of embryonic neural crest cells.'
          }
        ],
        diagramId: 'diagram-gastrulation',
        quizQuestionsCount: 12
      }
    ]
  },
  {
    id: 'subj-physiology',
    name: 'Physiology',
    code: 'PHYS',
    description: 'Cellular function, hemodynamics, renal mechanics, respiratory gas exchange, and neuro-endocrinology.',
    iconName: 'HeartPulse',
    color: '#059669',
    gradient: 'from-emerald-600 to-teal-500',
    topicsCount: 8,
    topics: [
      {
        id: 'topic-renal-countercurrent',
        subjectId: 'subj-physiology',
        title: 'Renal Countercurrent Multiplier & Nephron Physiology',
        order: 1,
        difficulty: 'difficult',
        estimatedMinutes: 25,
        learningObjectives: [
          'Examine the transport mechanisms across the PCT, Loop of Henle, DCT, and Collecting Duct.',
          'Describe the generation of the hyperosmolar medullary interstitial gradient by the countercurrent multiplier.',
          'Integrate hormonal regulation of renal water and electrolyte excretion (Aldosterone, ADH, ANP, PTH).'
        ],
        summary: 'The kidney maintains extracellular fluid volume, osmolarity, and acid-base homeostasis through high-pressure filtration at the glomerulus followed by differential segmental reabsorption and secretion in the nephron.',
        fastGrabPoints: [
          'PCT reabsorbs 65% of Na+/H2O and 100% of glucose & amino acids via SGLT2 cotransporters.',
          'Thin descending limb is water-permeable and concentrates tubular fluid up to 1200 mOsm/kg.',
          'Thick Ascending Limb (TAL) is water-impermeable; actively pumps Na+/K+/2Cl- via NKCC2 (blocked by Loop Diuretics).',
          'DCT reabsorbs Na+/Cl- via NCCT cotransporter (blocked by Thiazides); PTH stimulates Ca2+ reabsorption here.',
          'Collecting Duct: Aldosterone activates ENaC (Spironolactone blocks); ADH inserts Aquaporin-2 water channels.'
        ],
        clinicalVignette: {
          patientAgeGender: '59-year-old male with acute congestive heart failure',
          chiefComplaint: 'Severe orthopnea, bilateral pedal edema, and dyspnea on minimal exertion',
          historyAndExam: 'Patient presents in respiratory distress with 3+ bilateral pitting edema and bibasilar crackles. He receives IV furosemide. Over the next 2 hours, he diureses 1.8 liters of urine with rapid symptom relief. Follow-up electrolyte panel reveals serum potassium 3.1 mEq/L (hypokalemia) and metabolic alkalosis.',
          findings: 'Loop diuretic inhibition of the NKCC2 symporter in the thick ascending limb of the loop of Henle.',
          boardTakeaway: 'Loop diuretics block the luminal Na+/K+/2Cl- cotransporter in the thick ascending limb, abolishing the medullary hyperosmolar gradient and increasing urinary calcium excretion ("Loops Lose Calcium").'
        },
        pathophysiologyFlowchart: {
          title: 'Renin-Angiotensin-Aldosterone & Renal Countercurrent Cascade',
          steps: [
            {
              stepNumber: 1,
              trigger: 'Decreased renal perfusion pressure / hyponatremia',
              mechanism: 'Juxtaglomerular (JG) cells secrete Renin → cleaves Angiotensinogen to Angiotensin I',
              clinicalSign: 'Compensatory neurohormonal activation in shock or heart failure'
            },
            {
              stepNumber: 2,
              trigger: 'ACE in pulmonary endothelial capillaries',
              mechanism: 'Converts Angiotensin I to Angiotensin II (potent systemic vasoconstrictor)',
              clinicalSign: 'Efferent arteriolar vasoconstriction to maintain GFR; elevated blood pressure'
            },
            {
              stepNumber: 3,
              trigger: 'Angiotensin II acts on adrenal cortex zona glomerulosa',
              mechanism: 'Stimulates Aldosterone secretion → acts on principal and alpha-intercalated cells',
              clinicalSign: 'Upregulation of apical ENaC channels and basolateral Na+/K+ ATPases'
            },
            {
              stepNumber: 4,
              trigger: 'Enhanced Na+ reabsorption coupled to K+ and H+ urinary secretion',
              mechanism: 'Expansion of effective circulating arterial volume at expense of K+ and H+ loss',
              clinicalSign: 'Hypokalemia and contraction metabolic alkalosis'
            }
          ]
        },
        comparisonTable: {
          title: 'Major Diuretic Drug Classes, Nephron Sites & Electrolyte Impacts',
          headers: ['Diuretic Class', 'Nephron Target Segment', 'Transporter Blocked', 'Urinary Ca2+ Impact', 'Classic Adverse Effects'],
          rows: [
            { entity: 'CA Inhibitors (Acetazolamide)', columns: ['PCT (Proximal Tubule)', 'Carbonic anhydrase (blocks NaHCO3)', 'Neutral', 'Hyperchloremic metabolic acidosis, hypokalemia'] },
            { entity: 'Loop Diuretics (Furosemide)', columns: ['Thick Ascending Limb (TAL)', 'NKCC2 (Na+/K+/2Cl- symporter)', 'Increases excretion ("Loops lose Ca2+")', 'Ototoxicity, Hypocalcemia, Hypokalemia, Gout'] },
            { entity: 'Thiazides (Hydrochlorothiazide)', columns: ['DCT (Distal Tubule)', 'NCCT (Na+/Cl- cotransporter)', 'Decreases excretion ("Thiazides take Ca2+")', 'HyperGLUC (Glycemia, Lipidemia, Uricemia, Calcemia)'] },
            { entity: 'K+-Sparing (Spironolactone, ENaC)', columns: ['Cortical Collecting Duct', 'Aldosterone receptor / ENaC channel', 'Neutral', 'Hyperkalemia, Gynecomastia (Spironolactone)'] }
          ]
        },
        examinerTraps: [
          'Loop diuretics LOSE calcium ("Loops Lose Calcium" via abolition of lumen-positive potential). Thiazides TAKE calcium back ("Thiazides Retain Calcium"), which can precipitate hypercalcemia but protects against osteoporosis!',
          'Bartter syndrome is a congenital loss-of-function mutation in NKCC2 or ROMK, clinically mimicking lifelong loop diuretic overdose. Gitelman syndrome mimics lifelong thiazide use (NCCT defect).'
        ],
        figures: [
          {
            id: 'fig-neph-1',
            figureNumber: 'Fig. 4.1',
            title: 'Nephron Segments & Countercurrent Multiplier Architecture',
            subtitle: 'Costanzo Medical Physiology Core Plate',
            diagramType: 'nephron',
            caption: 'The corticomedullary osmotic gradient created by active NaCl pumping in the water-impermeable thick ascending limb.',
            highYieldCallouts: ['Descending limb: H2O permeable', 'Thick ascending: NKCC2 pump creates 1200 mOsm gradient', 'Collecting duct: ADH inserts Aquaporin-2']
          }
        ],
        keyConcepts: [
          {
            title: 'The Countercurrent Multiplier',
            content: 'The descending thin limb is water permeable (reabsorbs H2O, concentrating tubular fluid up to 1200 mOsm/L). The thick ascending limb is water impermeable and actively pumps Na+/K+/2Cl- into the medullary interstitium, building the steep osmotic gradient required for ADH-mediated water conservation.',
            clinicalPearl: 'Loop diuretics abolish the corticomedullary osmotic gradient, rendering the kidney unable to concentrate urine even in the presence of maximal ADH.'
          }
        ],
        clinicalCorrelations: [
          'Syndrome of Inappropriate ADH Secretion (SIADH) results in excessive water reabsorption, concentrated urine (>100 mOsm/kg), and dilutional hyponatremia with euvolemic status.',
          'In Congestive Heart Failure, reduced effective arterial blood volume triggers high Renin-Angiotensin-Aldosterone and ADH release, perpetuating fluid retention.'
        ],
        mnemonics: [
          {
            code: 'Aldosterone Sucks',
            expansion: 'Sucks Sodium & Water in, Spits Potassium & Hydrogen ions out',
            explanation: 'Action of aldosterone on principal and alpha-intercalated cells in the cortical collecting tubule.'
          }
        ],
        diagramId: 'diagram-nephron',
        quizQuestionsCount: 11
      },
      {
        id: 'topic-cardiac-electrophys',
        subjectId: 'subj-physiology',
        title: 'Cardiac Cycle, Hemodynamics & ECG Electrophysiology',
        order: 2,
        difficulty: 'hard',
        estimatedMinutes: 22,
        learningObjectives: [
          'Compare the action potential phases of cardiac ventricular myocytes vs. nodal pacemaker cells.',
          'Correlate the Wiggers diagram pressure curves with heart sounds S1, S2, S3, and S4.',
          'Interpret normal ECG intervals and calculate mean electrical axis.'
        ],
        summary: 'Cardiac contraction is driven by intrinsic electrical conduction coupling with myocyte calcium-induced calcium release. The resultant pressure gradients open and close heart valves in strict sequence.',
        fastGrabPoints: [
          'Ventricular Action Potential: Phase 0 (Rapid inward Na+), Phase 1 (transient K+ out), Phase 2 (Ca2+ influx plateau), Phase 3 (K+ repol), Phase 4 (-90mV resting).',
          'Nodal Pacemaker Potential: Phase 4 automaticity via "funny" If channels (Na+); Phase 0 driven by inward Ca2+ (no fast Na+ channels!).',
          'S3 Heart Sound: Rapid passive filling into dilated ventricle (volume overload / CHF / mitral regurgitation).',
          'S4 Heart Sound: Atrial contraction ("kick") against stiff non-compliant LV wall (chronic hypertension / aortic stenosis / hypertrophic cardiomyopathy).'
        ],
        clinicalVignette: {
          patientAgeGender: '48-year-old female with recurrent syncope',
          chiefComplaint: 'Sudden collapse with spontaneous recovery while taking azithromycin and ondansetron',
          historyAndExam: 'Patient presents after a syncopal episode. Hospital cardiac monitor captures polymorphic ventricular tachycardia with QRS complexes twisting rhythmically around the baseline at a rate of 230 bpm. Baseline 12-lead ECG demonstrates a QTc of 560 ms (normal < 440 ms).',
          findings: 'Drug-induced QT prolongation triggering Torsades de Pointes.',
          boardTakeaway: 'Pharmacological blockade of delayed rectifier potassium channels (IKr) delays Phase 3 ventricular repolarization, causing early afterdepolarizations (EADs) and polymorphic ventricular tachycardia (Torsades de Pointes). Treatment of choice is IV Magnesium Sulfate.'
        },
        pathophysiologyFlowchart: {
          title: 'Cardiac Electromechanical Cycle & Heart Sound Generation',
          steps: [
            {
              stepNumber: 1,
              trigger: 'Ventricular myocyte depolarization (QRS complex onset)',
              mechanism: 'Rapid Phase 0 Na+ influx elevates LV pressure above left atrial pressure',
              clinicalSign: 'S1 Heart Sound: Isovolumetric contraction begins with Mitral & Tricuspid valve closure'
            },
            {
              stepNumber: 2,
              trigger: 'LV pressure surpasses systemic aortic diastolic pressure (80 mmHg)',
              mechanism: 'Aortic valve cusps swing open',
              clinicalSign: 'Rapid systolic ejection phase begins; carotid pulse upstroke palpable'
            },
            {
              stepNumber: 3,
              trigger: 'Ventricular repolarization (T wave on ECG)',
              mechanism: 'LV pressure plunges below aortic root pressure',
              clinicalSign: 'S2 Heart Sound: Aortic and Pulmonic valves snap closed (onset of diastole)'
            },
            {
              stepNumber: 4,
              trigger: 'LV pressure drops below left atrial pressure',
              mechanism: 'Mitral valve opens allowing rapid early passive ventricular filling',
              clinicalSign: 'Physiologic or pathologic S3 sound heard in early diastole if LV is volume-overloaded'
            }
          ]
        },
        comparisonTable: {
          title: 'Ventricular Myocyte vs. Pacemaker Nodal Action Potentials',
          headers: ['Electrophysiological Phase', 'Ventricular Myocyte AP', 'SA / AV Nodal Pacemaker AP'],
          rows: [
            { entity: 'Phase 0 (Upstroke)', columns: ['Rapid depolarization via fast voltage-gated Na+ channels', 'Slow depolarization mediated by voltage-gated Ca2+ channels (L-type)'] },
            { entity: 'Phase 1 (Initial Repol)', columns: ['Brief transient outward K+ efflux', 'Absent in nodal pacemaker cells'] },
            { entity: 'Phase 2 (Plateau)', columns: ['Prolonged plateau: Inward Ca2+ (L-type) balanced by outward K+', 'Absent in nodal pacemaker cells'] },
            { entity: 'Phase 3 (Repolarization)', columns: ['Rapid repolarization via delayed rectifier outward K+ currents', 'Repolarization via outward K+ channels and inactivation of Ca2+'] },
            { entity: 'Phase 4 (Resting / Pacemaker)', columns: ['Stable resting membrane potential (-90 mV) maintained by IK1', 'Spontaneous diastolic depolarization via "funny" channels (If - Na+)'] }
          ]
        },
        examinerTraps: [
          'In pacemaker cells (SA/AV nodes), Phase 0 is mediated by CALCIUM (not sodium)! Thus, Class I antiarrhythmics (Na+ channel blockers) do not alter nodal conduction velocity; Class IV (Verapamil, Diltiazem) target nodal Phase 0!',
          'An S3 is normal in children, young adults, and pregnancy. An S4 is ALWAYS PATHOLOGIC and signifies decreased ventricular compliance (atrial kick into stiff wall).'
        ],
        figures: [
          {
            id: 'fig-ecg-1',
            figureNumber: 'Fig. 5.1',
            title: '12-Lead Electrocardiographic Waveforms & Vector Activation',
            subtitle: 'Wiggers Electromechanical Synchronization Plate',
            diagramType: 'ecg',
            caption: 'Correlation between P wave (atrial depolarization), PR interval (AV conduction delay), QRS complex (ventricular depolarization), and T wave (ventricular repolarization).',
            highYieldCallouts: ['PR interval: 120-200 ms', 'QRS duration: < 120 ms', 'QT interval: < 440 ms in men, < 460 ms in women']
          }
        ],
        keyConcepts: [
          {
            title: 'Ventricular vs Pacemaker Action Potentials',
            content: 'Ventricular myocytes show a rapid Phase 0 (inward Na+ via fast channels), Phase 1 (transient K+ out), Phase 2 plateau (inward Ca2+ via L-type channels balanced by K+ efflux), Phase 3 repolarization (delayed rectifier K+), and Phase 4 resting potential (-90 mV). In contrast, SA/AV nodal cells have automaticity driven by If ("funny") channels with Phase 0 mediated by inward Ca2+ rather than Na+.',
            clinicalPearl: 'Class I antiarrhythmics block Phase 0 in fast-response tissue; Class IV (Verapamil/Diltiazem) slow Phase 0 conduction in the AV node.'
          }
        ],
        clinicalCorrelations: [
          'An S3 gallop is heard in early diastole during rapid ventricular filling, classic in volume overload and heart failure.',
          'An S4 sound occurs in late diastole due to atrial kick into a stiff, non-compliant ventricle (e.g. chronic hypertension or aortic stenosis).'
        ],
        mnemonics: [
          {
            code: 'SL-AP (Heart Sounds)',
            expansion: 'S1 = Mitral/Tricuspid closure; S2 = Aortic/Pulmonic closure',
            explanation: 'Valve events that define the onset of systole and diastole.'
          }
        ],
        diagramId: 'diagram-ecg-cycle',
        quizQuestionsCount: 11
      },
      {
        id: 'topic-respiratory-mechanics',
        subjectId: 'subj-physiology',
        title: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
        order: 3,
        difficulty: 'difficult',
        estimatedMinutes: 28,
        learningObjectives: [
          'Differentiate static lung volumes and dynamic capacities (TV, IRV, ERV, RV, VC, FRC, TLC).',
          'Explain why Residual Volume (RV) cannot be determined by simple spirometry.',
          'Analyze the FEV1/FVC ratio and loop curves in Obstructive vs Restrictive lung disease.',
          'Calculate alveolar ventilation, alveolar gas equation (PAO2), and explain A-a gradient causes of hypoxemia.'
        ],
        summary: 'Pulmonary physiology governs the mechanical movement of air into and out of the lungs (ventilation) and the diffusion of oxygen and carbon dioxide across the thin blood-gas barrier. Compliance, airway resistance, surfactant, and ventilation-perfusion matching determine gas exchange efficiency.',
        fastGrabPoints: [
          'Residual Volume (RV) & FRC: CANNOT be measured by simple spirometry (requires body plethysmography or helium dilution).',
          'FEV1/FVC Ratio: Normal ~80%. Obstructive (COPD, Asthma) < 70% with high RV/TLC. Restrictive (Pulmonary Fibrosis) ≥ 80% with low TLC.',
          'Alveolar Gas Equation: PAO2 = PIO2 - (PaCO2 / R) = 150 - (PaCO2 / 0.8) at sea level breathing room air.',
          'A-a Gradient: Normal < 10-15 mmHg. High A-a gradient indicates V/Q mismatch (PE, COPD), diffusion impairment (fibrosis), or right-to-left shunt.'
        ],
        clinicalVignette: {
          patientAgeGender: '64-year-old male former smoker (50 pack-years)',
          chiefComplaint: 'Progressive exertional dyspnea, barrel chest, and chronic morning productive cough',
          historyAndExam: 'Physical exam shows prolonged expiratory phase with end-expiratory wheezing and pursed-lip breathing. Spirometry shows FEV1 of 1.4 L (42% of predicted), FVC of 2.8 L (75% of predicted), and an FEV1/FVC ratio of 50%. Total Lung Capacity (TLC) is 125% of predicted due to severe hyperinflation and air trapping.',
          findings: 'Severe Chronic Obstructive Pulmonary Disease (COPD / Emphysema) with irreversible airway limitation.',
          boardTakeaway: 'In obstructive lung diseases (Asthma, COPD, Bronchiectasis), FEV1 is reduced disproportionately more than FVC, dropping the FEV1/FVC ratio below 70%. Air trapping markedly elevates RV and TLC.'
        },
        comparisonTable: {
          title: 'Obstructive vs Restrictive Pulmonary Defect Differential',
          headers: ['Parameter', 'Normal Range', 'Obstructive Disease (Asthma/COPD)', 'Restrictive Disease (Fibrosis/Scoliosis)'],
          rows: [
            { entity: 'FEV1 / FVC Ratio', columns: ['75% - 85%', 'Markedly DECREASED (< 70%)', 'NORMAL or INCREASED (≥ 80%)'] },
            { entity: 'FEV1', columns: ['> 80% predicted', 'Markedly Decreased', 'Decreased in proportion to FVC'] },
            { entity: 'Total Lung Capacity (TLC)', columns: ['80% - 120%', 'Increased (Hyperinflation / Air trapping)', 'DECREASED (< 80% defining hallmark)'] },
            { entity: 'Residual Volume (RV)', columns: ['~1200 mL', 'Markedly Increased (Air trapping)', 'Decreased'] },
            { entity: 'Flow-Volume Loop Shape', columns: ['Normal asymmetric oval', 'Scooped out / coved expiratory limb', 'Witch\'s hat (miniature normal shape)'] }
          ]
        },
        examinerTraps: [
          'NEVER pick simple spirometry to measure Residual Volume (RV) or Functional Residual Capacity (FRC)! RV air never leaves the lungs during maximal expiration and requires gas dilution or plethysmography.',
          'In Restrictive Lung Disease: The FEV1/FVC ratio is NOT decreased; it is normal or even elevated (e.g. 85-90%) because high radial traction holds airways open!'
        ],
        mnemonics: [
          {
            code: 'LUMBRICAL (Lung Volumes)',
            expansion: 'TV (500) + IRV (3000) + ERV (1100) = Vital Capacity',
            explanation: 'Composite relationship of dynamic volumes that can be exhaled.'
          }
        ],
        diagramId: 'diagram-spirometry',
        quizQuestionsCount: 14
      },
      {
        id: 'topic-endocrine-axes',
        subjectId: 'subj-physiology',
        title: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
        order: 4,
        difficulty: 'difficult',
        estimatedMinutes: 28,
        learningObjectives: [
          'Differentiate hormone signaling mechanisms: G-protein coupled vs Steroid nuclear receptors.',
          'Analyze feedback loops in the HPA (Adrenal), HPT (Thyroid), and HPG (Gonadal) axes.',
          'Distinguish primary vs secondary endocrine disorders (Cushing syndrome vs Cushing disease; Addison vs secondary adrenal insufficiency).',
          'Integrate calcium and phosphate homeostasis: PTH vs Calcitonin vs Active 1,25-(OH)2 Vitamin D3.'
        ],
        summary: 'Endocrine physiology coordinates systemic homeostasis through chemical messengers secreted into the bloodstream. The hypothalamus integrates neural and metabolic cues to secrete releasing hormones that act on the anterior pituitary gland, which in turn orchestrates peripheral endocrine glands via negative feedback loops.',
        fastGrabPoints: [
          'Primary vs Secondary: In primary endocrine failure (target organ defect), target hormone is LOW and trophic pituitary hormone is HIGH. In secondary failure (pituitary defect), BOTH are LOW.',
          'Cushing Disease: ACTH-secreting pituitary adenoma (suppresses with HIGH-dose dexamethasone, does NOT suppress with low-dose).',
          'Addison Disease (Primary Adrenal Insufficiency): Loss of all 3 adrenal cortex zones → low cortisol, low aldosterone (hyperkalemia, hypotension) + HIGH ACTH causing hyperpigmentation.',
          'PTH (Parathyroid Hormone): Increases serum Ca2+ and decreases serum phosphate ("Phosphate Trashing Hormone").'
        ],
        clinicalVignette: {
          patientAgeGender: '38-year-old female',
          chiefComplaint: 'Weight gain, purple abdominal striae, proximal muscle weakness, and facial rounding ("moon facies")',
          historyAndExam: 'Physical exam shows central obesity with supraclavicular fat pad ("buffalo hump"), facial plethora, and violaceous striae >1 cm wide across her abdomen. 24-hour urinary free cortisol is markedly elevated. Low-dose (1 mg) dexamethasone suppression test fails to suppress morning cortisol. However, high-dose (8 mg) dexamethasone test suppresses serum cortisol by >65%. Plasma ACTH is elevated.',
          findings: 'Cushing Disease caused by an ACTH-secreting pituitary corticotrope microadenoma.',
          boardTakeaway: 'Pituitary ACTH-secreting adenomas (Cushing Disease) retain partial negative feedback and suppress with HIGH-dose dexamethasone. Ectopic ACTH tumors (small cell lung cancer) and adrenal cortisol-producing adenomas do NOT suppress with high-dose dexamethasone.'
        },
        comparisonTable: {
          title: 'Primary vs Secondary vs Ectopic Hypercortisolemia Differential',
          headers: ['Diagnostic Entity', 'Plasma ACTH', 'Low-Dose Dex Suppression', 'High-Dose Dex Suppression', 'Primary Pathophysiology'],
          rows: [
            { entity: 'Cushing Disease (Pituitary)', columns: ['High / Inappropriately Normal', 'No Suppression', 'SUPPRESSION (>50%)', 'Pituitary microadenoma'] },
            { entity: 'Ectopic ACTH Syndrome', columns: ['Extremely Elevated (>100 pg/mL)', 'No Suppression', 'NO Suppression', 'Small cell lung cancer or bronchial carcinoid'] },
            { entity: 'Adrenal Adenoma / Carcinoma', columns: ['UNDETECTABLE (<5 pg/mL)', 'No Suppression', 'NO Suppression', 'Autonomous cortisol production from adrenal cortex'] }
          ]
        },
        examinerTraps: [
          'In secondary adrenal insufficiency (pituitary ACTH failure or sudden steroid withdrawal): Aldosterone is SPARED because it is primarily regulated by the Renin-Angiotensin system, NOT ACTH! Therefore, hyperkalemia is absent!',
          'Hyperpigmentation occurs in primary adrenal insufficiency (Addison) because ACTH precursor POMC also produces MSH (Melanocyte-Stimulating Hormone).'
        ],
        mnemonics: [
          {
            code: 'GFR (Adrenal Cortex Layers)',
            expansion: 'Zona Glomerulosa (Mineralocorticoids), Fasciculata (Glucocorticoids), Reticularis (Androgens)',
            explanation: '"Salt, Sugar, Sex: The deeper you go, the sweeter it gets."'
          }
        ],
        quizQuestionsCount: 15
      },

      {
        id: 'topic-acid-base-abg',
        subjectId: 'subj-physiology',
        title: 'Acid-Base Homeostasis & Arterial Blood Gas (ABG) Davenport Analysis',
        order: 5,
        difficulty: 'hard',
        estimatedMinutes: 26,
        learningObjectives: [
          'Calculate and interpret the serum Anion Gap to differentiate causes of metabolic acidosis (MUDPILES).',
          'Apply Winter\'s formula to verify expected respiratory compensation in metabolic acidosis.',
          'Differentiate simple vs mixed acid-base disorders using the Davenport diagram nomogram.',
          'Analyze renal tubular mechanisms of H+ secretion and HCO3- reabsorption.'
        ],
        summary: 'Acid-base balance is tightly regulated by chemical buffers, rapid respiratory modulation of PaCO2, and renal elimination or retention of bicarbonate.',
        fastGrabPoints: [
          'Normal Setpoint: pH 7.40 (7.35-7.45), PaCO2 40 mmHg, HCO3- 24 mEq/L.',
          'Anion Gap: Na - (Cl + HCO3). Normal = 8 - 12 mEq/L; > 12 = High Anion Gap Metabolic Acidosis (MUDPILES).',
          'Winter\'s Formula: Expected PCO2 = 1.5 × [HCO3-] + 8 ± 2. If PCO2 is higher than expected → concomitant respiratory acidosis!',
          'Metabolic Alkalosis: Vomiting/diuretics; saline-responsive (Urine Cl < 20) vs saline-unresponsive (hyperaldosteronism).'
        ],
        clinicalVignette: {
          patientAgeGender: '21-year-old male with Type 1 Diabetes',
          chiefComplaint: 'Kussmaul rapid deep breathing, abdominal pain, nausea, and fruity acetone breath',
          historyAndExam: 'Patient missed multiple insulin doses. Serum glucose: 480 mg/dL. ABG: pH 7.18, PaCO2 18 mmHg, [HCO3-] 6 mEq/L. Serum Na+ 134, Cl- 96, K+ 5.4. Calculated Anion Gap = 134 - (96 + 6) = 32 mEq/L.',
          findings: 'Diabetic Ketoacidosis (DKA) presenting with High Anion Gap Metabolic Acidosis and compensatory respiratory hyperventilation.',
          boardTakeaway: 'Using Winter\'s formula: Expected PCO2 = 1.5(6) + 8 ± 2 = 17 ± 2 (range 15-19). Since measured PCO2 is 18, appropriate respiratory compensation is present (no secondary respiratory disorder).'
        },
        comparisonTable: {
          title: 'Primary Acid-Base Disorders & Compensatory Rules',
          headers: ['Disorder', 'Primary Change', 'Compensatory Response', 'Etiology / Board Triggers'],
          rows: [
            { entity: 'Metabolic Acidosis', columns: ['↓ [HCO3-]', '↓ PaCO2 (Hyperventilation; Winter formula)', 'DKA, Lactic acidosis, Methanol/Ethylene glycol, Salicylates, Diarrhea'] },
            { entity: 'Metabolic Alkalosis', columns: ['↑ [HCO3-]', '↑ PaCO2 (Hypoventilation)', 'Persistent vomiting (loss of HCl), Loop/thiazide diuretics, Hyperaldosteronism'] },
            { entity: 'Respiratory Acidosis', columns: ['↑ PaCO2', '↑ [HCO3-] (Renal retention)', 'COPD, Hypoventilation, Opioids, Guillain-Barré, Myasthenia gravis'] },
            { entity: 'Respiratory Alkalosis', columns: ['↓ PaCO2', '↓ [HCO3-] (Renal excretion)', 'Anxiety/panic hyperventilation, High altitude hypoxia, Pulmonary Embolism, Early Sepsis'] }
          ]
        },
        examinerTraps: [
          'Aspirin (Salicylate) overdose causes a MIXED disorder: Early direct respiratory center stimulation causes Respiratory Alkalosis; hours later, uncoupling of oxidative phosphorylation produces High Anion Gap Metabolic Acidosis.',
          'In DKA, total body potassium is severely DEPLETED (lost via osmotic diuresis) even if serum potassium appears normal or high due to extracellular acidotic shifting and insulin lack!'
        ],
        figures: [
          {
            id: 'fig-abg-1',
            figureNumber: 'Fig. 5.1',
            title: 'Davenport Diagram & Acid-Base Quadrant Map',
            subtitle: 'West & Costanzo Acid-Base Nomogram',
            diagramType: 'acid_base',
            caption: 'Plasma bicarbonate vs pH coordinates showing normal setpoint and four primary compensatory trajectories.',
            highYieldCallouts: ['Normal setpoint: 7.40 / 24', 'MUDPILES: High anion gap acidosis', 'Winter formula predicts compensation']
          }
        ],
        keyConcepts: [
          {
            title: 'MUDPILES Mnemonic for High Anion Gap Acidosis',
            content: 'Methanol, Uremia, Diabetic Ketoacidosis, Propylene glycol, Iron/Isoniazid, Lactic acidosis, Ethylene glycol, Salicylates. In normal anion gap acidosis (HARDASS: Hyperalimentation, Addison, Renal tubular acidosis, Diarrhea, Acetazolamide, Spironolactone, Saline infusion), bicarbonate loss is matched by chloride retention.',
            clinicalPearl: 'Diarrhea produces a NORMAL anion gap metabolic acidosis (loss of HCO3- with retention of Cl-).'
          }
        ],
        clinicalCorrelations: [
          'Renal Tubular Acidosis (RTA): Type 1 (Distal, defect in H+ secretion, urine pH > 5.5, hypokalemia, nephrolithiasis); Type 2 (Proximal, defect in HCO3- reabsorption); Type 4 (Hypoaldosteronism, HYPERkalemia).'
        ],
        mnemonics: [
          {
            code: 'MUDPILES',
            expansion: 'Methanol, Uremia, DKA, Propylene glycol, Iron/INH, Lactic acidosis, Ethylene glycol, Salicylates',
            explanation: 'The classic causes of High Anion Gap Metabolic Acidosis.'
          }
        ],
        diagramId: 'diagram-acid-base',
        quizQuestionsCount: 8
      },
      {
        id: 'topic-neuro-physiology',
        subjectId: 'subj-physiology',
        title: 'Neurophysiology: Action Potential Propagation, Synapses & Neurotransmitters',
        order: 6,
        difficulty: 'medium',
        estimatedMinutes: 26,
        learningObjectives: [
          'Chart changes in membrane potential and ion conductances (gNa, gK) during the neuronal action potential.',
          'Explain the biophysical basis of absolute and relative refractory periods.',
          'Analyze saltatory conduction in myelinated axons and calculate conduction velocity.',
          'Differentiate neurotransmitter action mechanisms at the neuromuscular junction and CNS synapses.'
        ],
        summary: 'Excitability in neurons relies on voltage-gated sodium and potassium channels generating rapid regenerative depolarization followed by repolarization.',
        fastGrabPoints: [
          'Resting Potential (-70 mV): Primarily driven by resting potassium leak channels; closest to K+ equilibrium potential (EK = -90 mV).',
          'Threshold (-55 mV): All-or-none trigger where inward Na+ current exceeds outward K+ current.',
          'Depolarization (Phase 0): Explosive activation of voltage-gated Na+ channels.',
          'Refractory Periods: Absolute refractory period is mediated by Na+ channel INACTIVATION (h-gate closed).'
        ],
        clinicalVignette: {
          patientAgeGender: '28-year-old female',
          chiefComplaint: 'Unilateral painful vision loss (optic neuritis) followed by lower extremity paresthesias and Lhermitte sign (electric shocks down spine on neck flexion)',
          historyAndExam: 'Visual evoked potentials show markedly delayed latency with preserved waveform morphology. Brain MRI demonstrates multiple periventricular Dawson fingers (hyperintense demyelinating plaques).',
          findings: 'Multiple Sclerosis (MS) resulting in autoimmune demyelination of central axons and disruption of saltatory conduction.',
          boardTakeaway: 'Myelin increases membrane resistance (Rm) and decreases membrane capacitance (Cm), dramatically increasing the length (space) constant and promoting rapid saltatory conduction between Nodes of Ranvier.'
        },
        comparisonTable: {
          title: 'Action Potential Phases & Channel Gating Matrix',
          headers: ['Phase', 'Membrane Potential (Vm)', 'Dominant Conductance', 'Channel Gate State'],
          rows: [
            { entity: 'Resting State', columns: ['-70 mV', 'High gK (leak channels), low gNa', 'Na+ channels: m-gate closed, h-gate open'] },
            { entity: 'Phase 0 (Upstroke)', columns: ['-55 mV → +30 mV', 'Massive surge in gNa (inward INa)', 'Na+ channels: both m-gate and h-gate open'] },
            { entity: 'Phase 1-2 (Repolarization)', columns: ['+30 mV → -70 mV', 'Falling gNa + Rising gK (outward IK)', 'Na+ channels: h-gate closed (inactivated); Kv channels open'] },
            { entity: 'Undershoot (Hyperpol)', columns: ['Approaches -90 mV', 'Persistent elevated gK', 'Kv channels slowly closing; Na+ h-gates reset'] }
          ]
        },
        examinerTraps: [
          'Tetrodotoxin (pufferfish) and Saxitoxin (red tide) block voltage-gated Na+ channels, abolishing the action potential upstroke. Ciguatoxin and Batrachotoxin keep Na+ channels permanently OPEN, preventing repolarization!',
          'Demyelination (MS, Guillain-Barré) causes conduction block because unmyelinated internodal membranes have a low density of voltage-gated Na+ channels.'
        ],
        figures: [
          {
            id: 'fig-ap-1',
            figureNumber: 'Fig. 6.1',
            title: 'Neuronal Action Potential Trace & Channel Gating Trajectory',
            subtitle: 'Guyton & Hall Medical Physiology Plate',
            diagramType: 'action_potential',
            caption: 'Sequential changes in Vm and corresponding voltage-gated Na+ and K+ channel gate conformations.',
            highYieldCallouts: ['Resting -70mV', 'Threshold -55mV', 'Spike to +30mV via Nav channels']
          }
        ],
        keyConcepts: [
          {
            title: 'Cable Properties: Length & Time Constants',
            content: 'Length Constant (lambda): Distance an electrical signal propagates passively before decaying to 37% of original amplitude. Lambda = sqrt(Rm / Ri). Myelination INCREASES membrane resistance (Rm), thereby INCREASING the length constant.',
            clinicalPearl: 'Time Constant (tau) = Rm × Cm. Myelination DECREASES capacitance (Cm), which DECREASES tau and speeds conduction velocity.'
          }
        ],
        clinicalCorrelations: [
          'Lambert-Eaton Myasthenic Syndrome (LEMS): Autoantibodies against presynaptic P/Q-type voltage-gated Ca2+ channels (associated with small cell lung cancer); muscle strength IMPROVES with repetitive nerve stimulation (unlike Myasthenia Gravis).'
        ],
        mnemonics: [
          {
            code: 'In Saltatory, Myelin Makes Sense',
            expansion: 'Increases length constant, Decreases time constant, Speeds conduction',
            explanation: 'The biophysical impact of myelin on axonal cable properties.'
          }
        ],
        diagramId: 'diagram-action-potential',
        quizQuestionsCount: 8
      }

    ]
  },
  {
    id: 'subj-biochemistry',
    name: 'Medical Biochemistry',
    code: 'BIOCH',
    description: 'Intermediary metabolism, enzyme kinetics, bioenergetics, vitamins, and molecular genetics.',
    iconName: 'FlaskConical',
    color: '#D97706',
    gradient: 'from-amber-600 to-yellow-500',
    topicsCount: 9,
    topics: [
      {
        id: 'topic-glycolysis-tca',
        subjectId: 'subj-biochemistry',
        title: 'Carbohydrate Metabolism: Glycolysis & TCA Cycle',
        order: 1,
        difficulty: 'hard',
        estimatedMinutes: 30,
        learningObjectives: [
          'Differentiate kinetic parameters and tissue roles of Hexokinase vs. Glucokinase (Km, Vmax, and product inhibition).',
          'Explain reciprocal allosteric regulation of PFK-1 and FBPase-1 by Fructose-2,6-bisphosphate via the bifunctional enzyme.',
          'Identify substrate-level phosphorylation steps in glycolysis (PGK, PK) and the Citric Acid Cycle (Succinyl-CoA Synthetase).',
          'Detail the 5 essential cofactors and 3 catalytic subunits of the Pyruvate Dehydrogenase (PDH) multienzyme complex.',
          'Analyze biochemical etiologies of lactic acidosis, pyruvate kinase deficiency, and Wernicke-Korsakoff syndrome.'
        ],
        summary: 'Glycolysis is the fundamental ten-step cytosolic pathway converting one mole of glucose into two moles of pyruvate with a net production of 2 ATP and 2 NADH. Under aerobic conditions, pyruvate translocates into the mitochondrial matrix to undergo oxidative decarboxylation by the Pyruvate Dehydrogenase complex, generating Acetyl-CoA to fuel the Citric Acid (Krebs) Cycle and oxidative phosphorylation.',
        fastGrabPoints: [
          'Hexokinase vs Glucokinase: Hexokinase (most tissues) has low Km (high affinity for glucose) and is feedback-inhibited by Glucose-6-phosphate. Glucokinase (liver & pancreatic beta-cells) has high Km (low affinity), high Vmax, is induced by insulin, and is NOT inhibited by G-6-P.',
          'Rate-Limiting Step: Phosphofructokinase-1 (PFK-1). Strongly activated by AMP and Fructose-2,6-bisphosphate (F-2,6-BP); inhibited by ATP and Citrate.',
          'Bifunctional Enzyme: Fed state (high insulin) → dephosphorylates PFK-2/FBPase-2 → activates PFK-2 → ↑ F-2,6-BP → stimulates PFK-1 (glycolysis ON). Fasting (high glucagon) → PKA phosphorylates enzyme → activates FBPase-2 → ↓ F-2,6-BP → gluconeogenesis ON.',
          'Substrate-Level Phosphorylation: Phosphoglycerate kinase and Pyruvate kinase produce ATP directly without oxygen. In TCA, Succinyl-CoA Synthetase produces GTP directly.',
          'PDH Complex 5 Cofactors: Thiamine pyrophosphate (B1), Lipoic acid, Coenzyme A (B5), FAD (B2), NAD+ (B3) — "Tender Loving Care For Nancy".',
          'Pyruvate Kinase Deficiency: Causes chronic hemolytic anemia due to membrane ATP starvation in mature red blood cells.'
        ],
        clinicalVignette: {
          patientAgeGender: '3-week-old infant male',
          chiefComplaint: 'Severe pallor, jaundice, dark urine, and splenomegaly since second week of life',
          historyAndExam: 'Full-term infant presents with progressive lethargy and scleral icterus. Hemoglobin is 7.1 g/dL (normal 13.5-19.5 g/dL), reticulocyte count is 14% (markedly elevated), and unconjugated bilirubin is 6.8 mg/dL. Direct Coombs test is negative. Glucose-6-phosphate dehydrogenase (G6PD) screen is normal. Peripheral blood smear reveals normocytic anemia with polychromasia and prominent echinocytes (burr cells). Red blood cell intraerythrocytic ATP concentration is less than 20% of age-matched controls, while 2,3-bisphosphoglycerate (2,3-BPG) levels are markedly elevated.',
          findings: 'Autosomal recessive Pyruvate Kinase Deficiency causing chronic nonspherocytic extravascular hemolytic anemia.',
          boardTakeaway: 'Mature erythrocytes lack mitochondria and rely exclusively on anaerobic glycolysis for ATP generation. In Pyruvate Kinase deficiency, failure of substrate-level ATP generation paralyzes RBC membrane Na+/K+ ATPases, resulting in cellular dehydration, membrane distortion (echinocytes), and splenic destruction. Upstream accumulation of 2,3-BPG shifts the oxygen-hemoglobin dissociation curve to the right, facilitating tissue oxygen release.'
        },
        pathophysiologyFlowchart: {
          title: 'Glycolysis to Citric Acid Cycle Aerobic Coupling & Allosteric Control Cascade',
          steps: [
            {
              stepNumber: 1,
              trigger: 'High postprandial glucose and elevated insulin-to-glucagon ratio',
              mechanism: 'Protein Phosphatase-1 dephosphorylates the PFK-2/FBPase-2 bifunctional enzyme, activating PFK-2',
              clinicalSign: 'Surge in cytosolic Fructose-2,6-bisphosphate, which allosterically overrides ATP inhibition of PFK-1'
            },
            {
              stepNumber: 2,
              trigger: 'Rapid conversion of Fructose-6-phosphate to Fructose-1,6-bisphosphate',
              mechanism: 'Irreversible commitment of glucose carbons to the glycolytic cascade (point of no return)',
              clinicalSign: 'Feedforward activation of downstream Pyruvate Kinase by Fructose-1,6-bisphosphate'
            },
            {
              stepNumber: 3,
              trigger: 'Cytosolic pyruvate enters mitochondrial matrix via mitochondrial pyruvate carrier (MPC)',
              mechanism: 'Pyruvate Dehydrogenase multienzyme complex catalyzes oxidative decarboxylation to Acetyl-CoA',
              clinicalSign: 'Requires 5 cofactors (B1, B2, B3, B5, Lipoic acid); generates 1 NADH and releases 1 CO2 per pyruvate'
            },
            {
              stepNumber: 4,
              trigger: 'Oxaloacetate condenses with Acetyl-CoA via Citrate Synthase to form Citrate',
              mechanism: 'Citric Acid Cycle oxidation yields 3 NADH, 1 FADH2, 1 GTP (substrate-level), and 2 CO2 per turn',
              clinicalSign: 'NADH and FADH2 deliver electrons to Electron Transport Chain Complexes I and II for oxidative phosphorylation'
            }
          ]
        },
        comparisonTable: {
          title: 'Hexokinase vs. Glucokinase & Key Glycolytic Regulatory Enzymes',
          headers: ['Enzyme / Checkpoint', 'Tissue Distribution', 'Km (Affinity) & Vmax (Capacity)', 'Feedback & Hormonal Modulators', 'Clinical / Metabolic Significance'],
          rows: [
            { entity: 'Hexokinase (Types I-III)', columns: ['Ubiquitous (brain, muscle, RBCs)', 'Low Km (high affinity); Low Vmax (low capacity)', 'Inhibited by Glucose-6-phosphate (G-6-P)', 'Ensures constant basal glucose trapping even during starvation/hypoglycemia'] },
            { entity: 'Glucokinase (Hexokinase IV)', columns: ['Hepatocytes and Pancreatic Beta-cells', 'High Km (low affinity); High Vmax (high capacity)', 'NOT inhibited by G-6-P; Induced by Insulin', 'Acts as physiological glucose sensor; mutational loss causes MODY-2 (maturity-onset diabetes of the young)'] },
            { entity: 'PFK-1 (Rate-limiting)', columns: ['Cytosol of all glycolytic tissues', 'Cooperative allosteric kinetics', 'Activated by AMP, F-2,6-BP; Inhibited by ATP, Citrate', 'Primary pacemaker of carbohydrate catabolism; couples ATP demand to glucose flux'] },
            { entity: 'Pyruvate Kinase', columns: ['Cytosol of liver, muscle, RBCs', 'Allosteric kinetics', 'Activated by F-1,6-BP (feedforward); Inhibited by ATP, Alanine', 'Deficiency is 2nd most common cause of hemolytic anemia after G6PD deficiency'] },
            { entity: 'PDH Complex', columns: ['Mitochondrial matrix (aerobic cells)', 'Multienzyme complex (E1, E2, E3)', 'Inactivated by PDH Kinase (high ATP, NADH, Acetyl-CoA)', 'Irreversible gateway to aerobic respiration; arsenic poisoning and beriberi disable it'] }
          ]
        },
        examinerTraps: [
          'GLUCOKINASE KINETICS: Examiners love testing that Glucokinase has a HIGH Km (low affinity) and HIGH Vmax. This allows the liver to clear large glucose surges following a carbohydrate-rich meal without saturating, while pancreatic beta-cells use it as a threshold sensor for insulin release.',
          'ARSENIC TOXICITY MECHANISM: Arsenic inhibits pyruvate dehydrogenase by binding to the sulfhydryl groups of LIPOIC ACID (cofactor E2). Symptoms: garlic-odor breath, vomiting, rice-water diarrhea, hyperkeratosis, and QT prolongation.',
          'THIAMINE BEFORE DEXTROSE: In a malnourished chronic alcoholic, administering IV dextrose before Thiamine (Vitamin B1) precipitates acute Wernicke encephalopathy because glucose metabolism rapidly exhausts residual thiamine pyrophosphate needed for PDH and alpha-ketoglutarate dehydrogenase.'
        ],
        figures: [
          {
            id: 'fig-gly-1',
            figureNumber: 'Fig. 6.1',
            title: 'Glycolytic Pathway Flow & Allosteric Checkpoints',
            subtitle: 'Harper Illustrated Biochemistry Metabolism Plate',
            diagramType: 'glycolysis',
            caption: 'Detailed schematic of the preparatory and payoff phases of glycolysis highlighting the three irreversible kinase checkpoints (Hexokinase, PFK-1, Pyruvate Kinase).',
            highYieldCallouts: ['Preparatory phase consumes 2 ATP', 'Payoff phase yields 4 ATP and 2 NADH', 'Net yield: 2 ATP + 2 NADH per glucose']
          },
          {
            id: 'fig-gly-2',
            figureNumber: 'Fig. 6.2',
            title: 'Pyruvate Dehydrogenase Multienzyme Complex & 5 Cofactors',
            subtitle: 'Metabolic Crossroads Biochemistry Plate',
            diagramType: 'pdh_complex',
            caption: 'The E1 (pyruvate decarboxylase), E2 (dihydrolipoyl transacetylase), and E3 (dihydrolipoyl dehydrogenase) catalytic cores utilizing B1, Lipoate, CoA, FAD, and NAD+.',
            highYieldCallouts: ['E1: Thiamine pyrophosphate (B1)', 'E2: Lipoic acid & CoA (B5)', 'E3: FAD (B2) & NAD+ (B3)']
          }
        ],
        keyConcepts: [
          {
            title: 'PFK-1 Regulation by F-2,6-BP & Bifunctional Enzyme Control',
            content: 'Phosphofructokinase-1 is the primary rate-limiting step of glycolysis. Insulin activates PFK-2 via dephosphorylation by Protein Phosphatase-1, increasing Fructose-2,6-bisphosphate levels, which strongly allosterically activates PFK-1 to stimulate glycolysis in the fed state. Glucagon activates Protein Kinase A (PKA), which phosphorylates the bifunctional enzyme, inactivating PFK-2 and activating Fructose-2,6-bisphosphatase (FBPase-2). This drops F-2,6-BP and shuts off glycolysis, favoring gluconeogenesis.',
            clinicalPearl: 'Fructose-2,6-bisphosphate is the most potent allosteric activator of glycolysis and simultaneously the most potent inhibitor of gluconeogenesis (reciprocal control).'
          },
          {
            title: 'Pyruvate Dehydrogenase 5 Cofactors & Metabolic Crossroads',
            content: 'The PDH complex requires: Thiamine pyrophosphate (B1), FAD (B2), NAD+ (B3), Coenzyme A (B5), and Lipoic Acid ("Tender Loving Care For Nancy"). Pyruvate can also be converted to Lactate (via LDH during hypoxia), Oxaloacetate (via Pyruvate Carboxylase to replenish TCA intermediates or start gluconeogenesis), or Alanine (via ALT in the Cahill glucose-alanine cycle).',
            clinicalPearl: 'Pyruvate dehydrogenase deficiency causes severe congenital lactic acidosis; dietary management requires a ketogenic diet rich in lysine and leucine (exclusively ketogenic amino acids).'
          },
          {
            title: 'TCA Cycle Substrate-Level Phosphorylation & Redox Economy',
            content: 'Each turn of the Citric Acid Cycle consumes one Acetyl-CoA and generates: 3 NADH, 1 FADH2, 1 GTP (via Succinyl-CoA Synthetase substrate-level phosphorylation), and releases 2 CO2. The rate-limiting enzyme of the cycle is Isocitrate Dehydrogenase, which is allosterically inhibited by ATP and NADH and activated by ADP.',
            clinicalPearl: 'Fluoroacetate inhibits aconitase, while Malonate is a classic competitive inhibitor of succinate dehydrogenase (Complex II).'
          }
        ],
        clinicalCorrelations: [
          'Pyruvate Kinase deficiency causes chronic nonspherocytic hemolytic anemia because mature RBCs have no mitochondria and rely 100% on glycolysis for ATP to power membrane Na+/K+ ATPases.',
          'Lactic acidosis occurs during tissue hypoxia, carbon monoxide poisoning, or cyanide poisoning when oxidative phosphorylation ceases and pyruvate is diverted to lactate by LDH to regenerate NAD+.',
          'Wernicke-Korsakoff syndrome presents with confusion, ataxia, and ophthalmoplegia due to thiamine (B1) deficiency crippling both PDH and Alpha-Ketoglutarate Dehydrogenase.'
        ],
        mnemonics: [
          {
            code: 'Tender Loving Care For Nancy',
            expansion: 'Thiamine (B1), Lipoic acid, Coenzyme A (B5), FAD (B2), NAD+ (B3)',
            explanation: 'The 5 required cofactors for Pyruvate Dehydrogenase, Alpha-Ketoglutarate Dehydrogenase, and Branched-Chain Alpha-Ketoacid Dehydrogenase.'
          },
          {
            code: 'Can I Keep Selling Sex For Money, Officer?',
            expansion: 'Citrate, Isocitrate, alpha-Ketoglutarate, Succinyl-CoA, Succinate, Fumarate, Malate, Oxaloacetate',
            explanation: 'Sequential intermediates of the Citric Acid (Krebs) Cycle in order.'
          }
        ],
        diagramId: 'diagram-glycolysis',
        quizQuestionsCount: 14
      },

      {
        id: 'topic-gluconeogenesis-glycogen',
        subjectId: 'subj-biochemistry',
        title: 'Gluconeogenesis Bypass Enzymes & Glycogen Storage Diseases',
        order: 2,
        difficulty: 'hard',
        estimatedMinutes: 28,
        learningObjectives: [
          'Identify the 4 irreversible bypass enzymes of gluconeogenesis and their subcellular locations.',
          'Explain reciprocal allosteric regulation by Fructose-2,6-bisphosphate on PFK-1 and FBPase-1.',
          'Differentiate Glycogen Storage Diseases Type I (Von Gierke), Type II (Pompe), and Type V (McArdle).',
          'Trace the Cori cycle and alanine glucose cycle during muscle exertion and fasting.'
        ],
        summary: 'Gluconeogenesis synthesizes glucose from lactate, glycerol, and amino acids during fasting, employing four irreversible enzymatic bypasses around glycolytic bottlenecks.',
        fastGrabPoints: [
          '4 Bypass Enzymes: Pyruvate Carboxylase (Mito, Biotin) → PEPCK (Cytosol, GTP) → FBPase-1 (Rate-limiting) → Glucose-6-Phosphatase (ER lumen).',
          'Von Gierke (Type I): Deficient Glucose-6-phosphatase → severe fasting hypoglycemia, massive hepatomegaly, lactic acidosis, hyperuricemia.',
          'Pompe (Type II): Deficient lysosomal alpha-1,4-glucosidase (acid maltase) → cardiomegaly, hypertrophic cardiomyopathy, "Pompe trashes the Pump".',
          'McArdle (Type V): Deficient muscle glycogen phosphorylase → painful muscle cramps, myoglobinuria with intense exercise; normal blood glucose.'
        ],
        clinicalVignette: {
          patientAgeGender: '6-month-old infant boy',
          chiefComplaint: 'Lethargy, seizures, extreme irritability after 4-hour fast, and protruding doll-like facial abdomen',
          historyAndExam: 'Serum glucose is 28 mg/dL. Severe lactic acidosis (pH 7.22), elevated triglycerides, and hyperuricemia are noted. Physical examination reveals massive hepatomegaly with liver edge 6 cm below costal margin.',
          findings: 'Von Gierke Disease (Glycogen Storage Disease Type Ia) caused by deficiency of Glucose-6-Phosphatase.',
          boardTakeaway: 'Glucose-6-phosphatase is the final step for BOTH gluconeogenesis and glycogenolysis in hepatocytes. Its deficiency completely blocks hepatic glucose output, leading to severe fasting hypoglycemia and shunt into lactic acid and uric acid.'
        },
        comparisonTable: {
          title: 'Glycogen Storage Diseases (GSD) Differential Matrix',
          headers: ['Disease & Type', 'Deficient Enzyme', 'Primary Organs Involved', 'Clinical Hallmarks'],
          rows: [
            { entity: 'Von Gierke (Type I)', columns: ['Glucose-6-Phosphatase', 'Liver & Kidneys', 'Severe fasting hypoglycemia, lactic acidosis, gout (hyperuricemia), doll-like face, hepatomegaly'] },
            { entity: 'Pompe (Type II)', columns: ['Lysosomal alpha-1,4-glucosidase (acid maltase)', 'Heart, Liver, Muscle', 'Cardiomegaly ("Pompe trashes the pump"), hypotonia, early death'] },
            { entity: 'Cori (Type III)', columns: ['Debranching enzyme (alpha-1,6-glucosidase)', 'Liver & Muscle', 'Milder hypoglycemia; normal blood lactate; accumulation of limit dextrin'] },
            { entity: 'McArdle (Type V)', columns: ['Skeletal muscle glycogen phosphorylase', 'Skeletal Muscle only', 'Painful exercise cramps, myoglobinuria (red urine), "second-wind" phenomenon; normal lactate rise during exercise'] }
          ]
        },
        examinerTraps: [
          'In McArdle disease (Type V), exercise does NOT increase serum lactic acid because glycogen cannot be converted into pyruvate/lactate in muscle!',
          'Ethanol metabolism (via alcohol dehydrogenase) produces massive excess NADH, which drives pyruvate → lactate and OAA → malate, starving gluconeogenesis and precipitating profound hypoglycemia!'
        ],
        figures: [
          {
            id: 'fig-gn-1',
            figureNumber: 'Fig. 2.1',
            title: 'Gluconeogenesis Bypass Reactions Schematic',
            subtitle: 'Harper Illustrated Biochemistry Plate',
            diagramType: 'gluconeogenesis',
            caption: 'The four bypass enzymes circumventing pyruvate kinase, PFK-1, and hexokinase.',
            highYieldCallouts: ['Pyruvate carboxylase requires Biotin', 'FBPase-1 is rate-limiting', 'G6Pase deficient in Von Gierke']
          }
        ],
        keyConcepts: [
          {
            title: 'Master Reciprocal Regulator: Fructose-2,6-Bisphosphate',
            content: 'Fructose-2,6-bisphosphate is synthesized by PFK-2 and degraded by FBPase-2 (a bifunctional enzyme). High insulin activates PFK-2 → ↑ F-2,6-BP → ACTIVATES PFK-1 (stimulates glycolysis). Glucagon activates PKA → phosphorylates PFK-2/FBPase-2 complex → activates FBPase-2 → ↓ F-2,6-BP → RELIEVES INHIBITION on FBPase-1 (stimulates gluconeogenesis).',
            clinicalPearl: 'Fructose-2,6-bisphosphate prevents a futile cycle between glycolysis and gluconeogenesis.'
          }
        ],
        clinicalCorrelations: [
          'Patients with Von Gierke disease must receive frequent nocturnal oral cornstarch feeds and avoid galactose and fructose, which cannot be converted to free glucose and exacerbate lactic acidosis.'
        ],
        mnemonics: [
          {
            code: 'Very Poor Carbohydrate Metabolism (GSD Types 1, 2, 3, 5)',
            expansion: 'Von Gierke (1), Pompe (2), Cori (3), McArdle (5)',
            explanation: 'Sequential order of the four most heavily tested glycogen storage disorders.'
          }
        ],
        diagramId: 'diagram-gluconeogenesis',
        quizQuestionsCount: 8
      },
      {
        id: 'topic-lipid-lipoprotein',
        subjectId: 'subj-biochemistry',
        title: 'Lipid Metabolism: Fatty Acid Beta-Oxidation & Lipoprotein Transport',
        order: 3,
        difficulty: 'medium',
        estimatedMinutes: 28,
        learningObjectives: [
          'Trace the Carnitine shuttle for long-chain fatty acid entry into mitochondrial matrix.',
          'Analyze the biochemical pathophysiology of Systemic Primary Carnitine Deficiency and MCAD Deficiency.',
          'Differentiate apolipoprotein functions: Apo B-48, Apo B-100, Apo C-II, Apo E, and Apo A-I.',
          'Differentiate Familial Dyslipidemias Types I, IIa, and IV.'
        ],
        summary: 'Lipids are packaged into macromolecular lipoprotein complexes for transport through the aqueous bloodstream and oxidized via beta-oxidation for high-yield ATP generation.',
        fastGrabPoints: [
          'Carnitine Shuttle (CPT-1): Translocates fatty acyl-CoA into mitochondria; allosterically inhibited by Malonyl-CoA (preventing simultaneous synthesis and breakdown).',
          'MCAD Deficiency: Medium-chain acyl-CoA dehydrogenase defect → hypoketotic hypoglycemia, dicarboxylic aciduria, sudden infant death risk.',
          'Apo B-48 vs B-100: B-48 is intestinal (chylomicrons); B-100 is hepatic (VLDL, IDL, LDL).',
          'Apo C-II: Activates Lipoprotein Lipase (LPL); Apo E: Mediates hepatic remnant uptake; Apo A-I: Activates LCAT on HDL.'
        ],
        clinicalVignette: {
          patientAgeGender: '34-year-old male',
          chiefComplaint: 'Bilateral Achilles tendon nodular swelling and premature acute anterior myocardial infarction',
          historyAndExam: 'Serum total cholesterol is 420 mg/dL; LDL is 340 mg/dL; triglycerides are normal. Physical examination reveals prominent xanthomas of the Achilles tendon and bilateral corneal arcus in his eyes. His father died of a myocardial infarction at age 38.',
          findings: 'Familial Hypercholesterolemia (Type IIa Dyslipidemia) caused by autosomal dominant mutation in the LDL Receptor (LDLR) gene.',
          boardTakeaway: 'Loss-of-function mutation in the LDL receptor prevents clathrin-coated endocytosis of LDL by hepatocytes, causing severe hypercholesterolemia, tendon xanthomas, and premature atherosclerosis.'
        },
        comparisonTable: {
          title: 'Major Familial Dyslipidemias Matrix',
          headers: ['Dyslipidemia Type', 'Inherited Defect', 'Elevated Lipoprotein & Lipid', 'Clinical Presentation'],
          rows: [
            { entity: 'Type I: Familial Chylomicronemia', columns: ['Lipoprotein Lipase (LPL) or Apo C-II deficiency', 'Chylomicrons; massive Triglycerides (>1000 mg/dL)', 'Acute recurrent pancreatitis, eruptive xanthomas, hepatosplenomegaly; NO premature CAD'] },
            { entity: 'Type IIa: Familial Hypercholesterolemia', columns: ['LDL receptor defect or PCSK9 gain-of-function', 'LDL; severe Cholesterol (>300 mg/dL)', 'Accelerated premature CAD, tendon xanthomas (Achilles), corneal arcus'] },
            { entity: 'Type III: Familial Dysbetalipoproteinemia', columns: ['Defective Apo E (E2/E2 homozygous)', 'Chylomicron remnants & IDL', 'Premature atherosclerosis, palmar xanthomas (tuberoeruptive)'] },
            { entity: 'Type IV: Familial Hypertriglyceridemia', columns: ['Hepatic overproduction of VLDL', 'VLDL; elevated Triglycerides', 'Associated with insulin resistance, obesity, and acute pancreatitis'] }
          ]
        },
        examinerTraps: [
          'MCAD deficiency vs Carnitine deficiency: Both cause hypoketotic hypoglycemia with fasting. But MCAD shows elevated C8-C10 acylcarnitines and dicarboxylic acids, whereas Primary Carnitine deficiency shows low serum free carnitine and low acylcarnitines!',
          'Ketone bodies (Acetoacetate, beta-hydroxybutyrate) CANNOT be used by the liver as fuel because hepatocytes lack the enzyme thiophorase (succinyl-CoA:3-ketoacid CoA transferase)!'
        ],
        figures: [
          {
            id: 'fig-lipo-1',
            figureNumber: 'Fig. 3.1',
            title: 'Lipoprotein Transport & Metabolism Schematic',
            subtitle: 'Lehninger Principles of Biochemistry Plate',
            diagramType: 'lipoproteins',
            caption: 'Exogenous chylomicron and endogenous VLDL/LDL pathways with apolipoprotein cofactors.',
            highYieldCallouts: ['Apo B-48: Chylomicron', 'Apo B-100: VLDL & LDL', 'Apo C-II: Activates LPL', 'Apo A-I: HDL reverse transport']
          }
        ],
        keyConcepts: [
          {
            title: 'Reverse Cholesterol Transport & HDL',
            content: 'HDL acts as a circulating reservoir for Apo C-II and Apo E. It extracts unesterified cholesterol from peripheral tissues using ABCA1/ABCG1 transporters. LCAT (Lecithin-Cholesterol Acyltransferase) esterifies the cholesterol into the core. Cholesterol Ester Transfer Protein (CETP) transfers cholesterol esters from HDL to VLDL/IDL/LDL.',
            clinicalPearl: 'Apo A-I is the structural apolipoprotein that activates LCAT on HDL particles.'
          }
        ],
        clinicalCorrelations: [
          'Statin drugs competitively inhibit HMG-CoA Reductase, the rate-limiting enzyme of cholesterol synthesis. Lower intracellular cholesterol upregulates LDL receptors on hepatocytes, increasing LDL clearance from plasma.'
        ],
        mnemonics: [
          {
            code: '1, 2, 3 (Apo Letters)',
            expansion: 'Apo A-I = HDL (1), Apo B-100 = LDL (Bad), Apo C-II = Capillary LPL activation',
            explanation: 'Quick association of apolipoproteins with their respective lipoprotein functions.'
          }
        ],
        diagramId: 'diagram-lipoproteins',
        quizQuestionsCount: 8
      }

    ]
  },
  {
    id: 'subj-pharmacology',
    name: 'Pharmacology',
    code: 'PHARM',
    description: 'Pharmacokinetics, pharmacodynamics, autonomic agents, antimicrobials, and cardiovascular drugs.',
    iconName: 'Pill',
    color: '#7C3AED',
    gradient: 'from-purple-600 to-indigo-500',
    topicsCount: 7,
    topics: [
      {
        id: 'topic-autonomic-drugs',
        subjectId: 'subj-pharmacology',
        title: 'Autonomic Pharmacology & Receptor Signaling',
        order: 1,
        difficulty: 'hard',
        estimatedMinutes: 24,
        learningObjectives: [
          'Differentiate G-protein coupling for sympathetic (alpha-1, alpha-2, beta-1, beta-2) and parasympathetic (M1, M2, M3) receptors.',
          'Predict hemodynamic effects of adrenergic agonists (Epinephrine, Norepinephrine, Phenylephrine, Isoproterenol).',
          'Evaluate clinical signs and antidote therapies for cholinergic and anticholinergic toxidromes.'
        ],
        summary: 'Autonomic drugs mimic or block endogenous acetylcholine and norepinephrine signaling across G-protein coupled receptors regulating vital organs.',
        fastGrabPoints: [
          'G-Protein Map (HAVe 1 M&M, MAD 2s): Gq (H1, A1, V1, M1, M3), Gi (M2, A2, D2), Gs (B1, B2, B3, D1, H2, V2).',
          'Gq Pathway: Activates Phospholipase C (PLC) → IP3/DAG → intracellular Ca2+ surge and smooth muscle contraction.',
          'Gs vs Gi: Gs stimulates Adenylyl Cyclase → ↑ cAMP → PKA; Gi inhibits Adenylyl Cyclase → ↓ cAMP.',
          'Organophosphate Toxicity: DUMBBELSS cholinergic toxidrome. Antidote: Atropine (muscarinic) + Pralidoxime (2-PAM, regenerates AChE).'
        ],
        clinicalVignette: {
          patientAgeGender: '44-year-old agricultural worker',
          chiefComplaint: 'Profuse salivation, wheezing, diarrhea, bradycardia, and pinpoint pupils after spraying insecticide',
          historyAndExam: 'Patient presents with severe diaphoresis, tears streaming from eyes, salivation, vomiting, and diffuse expiratory wheezes. Heart rate is 40 bpm, blood pressure is 80/50 mmHg, and pupils are constricted to 1 mm (miosis). Generalized muscular fasciculations are noted across upper and lower extremities.',
          findings: 'Organophosphate poisoning with irreversible inhibition of Acetylcholinesterase.',
          boardTakeaway: 'Organophosphates irreversibly inhibit Acetylcholinesterase, causing profound accumulation of Acetylcholine at both muscarinic and nicotinic receptors. Immediate antidote is Atropine (competitive muscarinic antagonist) followed by Pralidoxime (2-PAM) prior to enzyme aging.'
        },
        pathophysiologyFlowchart: {
          title: 'Autonomic Receptor G-Protein Transduction Cascades',
          steps: [
            {
              stepNumber: 1,
              trigger: 'Norepinephrine binds Alpha-1 receptor on vascular smooth muscle',
              mechanism: 'Gq activates PLC → cleaves PIP2 into IP3 and DAG',
              clinicalSign: 'IP3 releases Ca2+ from sarcoplasmic reticulum → vasoconstriction and elevated systemic blood pressure'
            },
            {
              stepNumber: 2,
              trigger: 'Epinephrine binds Beta-1 receptor on cardiac sinoatrial node',
              mechanism: 'Gs activates Adenylyl Cyclase → generates intracellular cAMP → activates PKA',
              clinicalSign: 'PKA phosphorylates L-type Ca2+ channels → increased heart rate (+chronotropy) and contractility'
            },
            {
              stepNumber: 3,
              trigger: 'Epinephrine binds Beta-2 receptor on bronchial smooth muscle',
              mechanism: 'Gs activates Adenylyl Cyclase → elevated cAMP phosphorylates MLCK',
              clinicalSign: 'Inactivation of MLCK leads to smooth muscle relaxation → rapid bronchodilation in asthma'
            },
            {
              stepNumber: 4,
              trigger: 'Clonidine binds presynaptic Alpha-2 autoreceptors in brainstem',
              mechanism: 'Gi inhibits Adenylyl Cyclase → decreases presynaptic Ca2+ influx',
              clinicalSign: 'Suppression of central sympathetic outflow → peripheral vasodilation and decreased heart rate'
            }
          ]
        },
        comparisonTable: {
          title: 'Autonomic Toxidromes: Cholinergic vs. Anticholinergic vs. Sympathomimetic',
          headers: ['Clinical Parameter', 'Cholinergic Crisis (Organophosphates)', 'Anticholinergic Crisis (Atropine)', 'Sympathomimetic (Cocaine, Amphetamines)'],
          rows: [
            { entity: 'Pupils', columns: ['Miosis (Pinpoint ≤ 1 mm)', 'Mydriasis (Dilated & unreactive)', 'Mydriasis (Dilated & reactive)'] },
            { entity: 'Heart Rate', columns: ['Bradycardia (M2 receptor)', 'Tachycardia (Loss of vagal brake)', 'Marked Tachycardia (Beta-1 stimulation)'] },
            { entity: 'Skin & Sweat', columns: ['Diaphoresis (Profusely wet)', 'Anhidrosis (Dry & flushed red)', 'Diaphoresis (Profusely wet)'] },
            { entity: 'Bowel Sounds', columns: ['Hyperactive + Diarrhea', 'Hypoactive / Absent + Constipation', 'Hyperactive / Normal'] },
            { entity: 'Mental Status', columns: ['Lethargy, seizures, coma', 'Delirium ("Mad as a hatter")', 'Agitation, paranoia, hyperthermia'] },
            { entity: 'Antidote Therapy', columns: ['Atropine + Pralidoxime (2-PAM)', 'Physostigmine (AChE inhibitor)', 'Benzodiazepines + Cooling'] }
          ]
        },
        examinerTraps: [
          'Atropine reverses MUSCARINIC symptoms (DUMBBELSS: bradycardia, secretions, bronchospasm) but DOES NOT reverse nicotinic symptoms (muscle weakness and diaphragmatic paralysis)! Pralidoxime (2-PAM) is required to regenerate AChE at the neuromuscular junction!',
          'Pralidoxime MUST be administered before enzyme "aging" occurs (chemical loss of an alkyl group makes phosphorylation irreversible)!'
        ],
        figures: [
          {
            id: 'fig-pharm-1',
            figureNumber: 'Fig. 6.1',
            title: 'G-Protein Coupled Receptor Signaling (Gq, Gs, Gi Map)',
            subtitle: 'Katzung Basic & Clinical Pharmacology Plate',
            diagramType: 'autonomic_receptors',
            caption: 'Signal transduction cascades showing Gq (PLC/IP3/DAG/Ca2+), Gs (AC/cAMP/PKA), and Gi (AC inhibition) with target organs.',
            highYieldCallouts: ['Alpha-1: Gq (Vasoconstriction)', 'Beta-1: Gs (Heart: +inotropy, +chronotropy)', 'Alpha-2: Gi (Presynaptic autoreceptor)']
          }
        ],
        keyConcepts: [
          {
            title: 'G-Protein Receptor Map',
            content: 'q-i-s-s-q-i-s-s: Alpha-1 (Gq), Alpha-2 (Gi), Beta-1 (Gs), Beta-2 (Gs). M1 (Gq), M2 (Gi), M3 (Gq). Gq activates Phospholipase C → IP3/DAG → Ca2+. Gs stimulates Adenylyl Cyclase → cAMP → PKA. Gi inhibits Adenylyl Cyclase.',
            clinicalPearl: 'Beta-blockers with intrinsic sympathomimetic activity (e.g. Pindolol, Acebutolol) act as partial agonists and should be avoided in post-MI patients.'
          }
        ],
        clinicalCorrelations: [
          'Organophosphate poisoning (irreversible AChE inhibition) causes cholinergic crisis: DUMBBELSS (Diarrhea, Urination, Miosis, Bronchospasm, Bradycardia, Emesis, Lacrimation, Salivation, Sweating). Antidote is Atropine (crosses BBB) plus Pralidoxime (regenerates AChE).',
          'Atropine overdose presents as: "Hot as a hare, dry as a bone, red as a beet, mad as a hatter, blind as a bat."'
        ],
        mnemonics: [
          {
            code: 'QISS QIQ',
            expansion: 'Alpha-1 (Q), Alpha-2 (I), Beta-1 (S), Beta-2 (S); M1 (Q), M2 (I), M3 (Q)',
            explanation: 'G-protein coupling sequence for major autonomic receptors.'
          }
        ],
        diagramId: 'diagram-autonomic-receptors',
        quizQuestionsCount: 15
      },

      {
        id: 'topic-antimicrobials-malaria',
        subjectId: 'subj-pharmacology',
        title: 'Antimicrobial & Antimalarial Pharmacology: ACTs, Beta-Lactams & Macrolides',
        order: 2,
        difficulty: 'hard',
        estimatedMinutes: 30,
        learningObjectives: [
          'Differentiate bacterial target mechanisms of cell wall, 30S ribosomal, 50S ribosomal, and DNA gyrase inhibitors.',
          'Analyze molecular mechanism and resistance profiles of Artemisinin-based Combination Therapies (ACTs) for Plasmodium falciparum.',
          'Identify specific high-yield drug adverse reactions: Red Man Syndrome, Gray Baby Syndrome, Achilles tendon rupture, and aplastic anemia.',
          'Explain synergistic sequential blockade by Trimethoprim-Sulfamethoxazole.'
        ],
        summary: 'Selective toxicity in antimicrobial pharmacology exploits biochemical differences between microbial and mammalian cells.',
        fastGrabPoints: [
          'Cell Wall: Beta-lactams bind PBPs; Vancomycin binds D-Ala-D-Ala (rapid infusion causes Red Man Syndrome via direct mast cell histamine release).',
          '30S Ribosome ("Buy AT 30"): Aminoglycosides (nephrotoxic ATN, ototoxic) & Tetracyclines (bone/teeth deposits, photosensitivity).',
          '50S Ribosome ("CELL at 50"): Chloramphenicol (aplastic anemia, Gray Baby), Clindamycin (C. difficile), Macrolides (motilin receptor stimulation, QT prolongation).',
          'Fluoroquinolones (Ciprofloxacin): Inhibit DNA gyrase; black box warning for tendonitis and tendon rupture.',
          'Artemisinin Derivatives (Artemether-Lumefantrine): Endoperoxide radical generation; first-line malaria cure in Nigeria.'
        ],
        clinicalVignette: {
          patientAgeGender: '26-year-old male athlete',
          chiefComplaint: 'Sudden "pop" in posterior ankle and inability to plantarflex while sprinting, 4 days after starting an antibiotic for acute bacterial prostatitis',
          historyAndExam: 'Patient was prescribed oral Ciprofloxacin. Physical exam reveals a palpable defect 4 cm above the calcaneus with a positive Thompson test (absence of plantarflexion upon calf squeeze).',
          findings: 'Achilles Tendon Rupture secondary to Fluoroquinolone therapy.',
          boardTakeaway: 'Fluoroquinolones (Ciprofloxacin, Levofloxacin) carry a classic Black Box Warning for tendonitis and tendon rupture (most commonly Achilles tendon) due to chondrocyte toxicity and collagen degradation.'
        },
        comparisonTable: {
          title: 'Antibiotic Mechanism & Toxicity Matrix',
          headers: ['Antibiotic Class', 'Molecular Target', 'Bactericidal vs Static', 'High-Yield Adverse Effect'],
          rows: [
            { entity: 'Penicillins & Cephalosporins', columns: ['PBPs (transpeptidases cross-linking peptidoglycan)', 'Bactericidal', 'Hypersensitivity (Type I anaphylaxis), Interstitial nephritis'] },
            { entity: 'Vancomycin', columns: ['Binds D-Ala-D-Ala terminus of cell wall peptidoglycan', 'Bactericidal', 'Red Man Syndrome (infusion histamine release; prevent with slow infusion), Nephrotoxicity, Ototoxicity'] },
            { entity: 'Aminoglycosides (Gentamicin)', columns: ['30S ribosomal subunit (causes mRNA misreading)', 'Bactericidal', 'Nephrotoxicity (Acute Tubular Necrosis), Irreversible Ototoxicity, Neuromuscular blockade'] },
            { entity: 'Tetracyclines (Doxycycline)', columns: ['30S subunit (blocks aminoacyl-tRNA binding to A-site)', 'Bacteriostatic', 'Teeth discoloration & enamel hypoplasia in children, photosensitivity'] },
            { entity: 'Macrolides (Azithromycin)', columns: ['50S subunit (blocks peptide translocation)', 'Bacteriostatic', 'Motility issues (stimulates motilin receptors), QT interval prolongation (Torsades risk)'] },
            { entity: 'Chloramphenicol', columns: ['50S subunit (peptidyl transferase)', 'Bacteriostatic', 'Aplastic anemia (irreversible), Gray Baby Syndrome (immature UDP-glucuronosyltransferase)'] }
          ]
        },
        examinerTraps: [
          'Red Man syndrome from vancomycin is an INFUSION-RELATED non-allergic histamine release (NOT IgE-mediated anaphylaxis). It is prevented by slowing the infusion rate and pretreating with antihistamines!',
          'Chloramphenicol causes Gray Baby Syndrome in neonates because their immature liver lacks UDP-glucuronosyltransferase, leading to toxic drug accumulation, circulatory collapse, and cyanosis.'
        ],
        figures: [
          {
            id: 'fig-anti-1',
            figureNumber: 'Fig. 2.1',
            title: 'Bacterial Cell Architecture & Antimicrobial Targets',
            subtitle: 'Katzung Basic & Clinical Pharmacology Plate',
            diagramType: 'antimicrobial_targets',
            caption: 'Detailed schematic showing cell wall, 30S and 50S ribosomal, DNA gyrase, and folate synthesis inhibitor targets.',
            highYieldCallouts: ['Beta-lactams: Cell wall transpeptidases', '30S: Aminoglycosides & Tetracyclines', '50S: Macrolides & Clindamycin', 'ACTs: Endoperoxide bridge cleavage']
          }
        ],
        keyConcepts: [
          {
            title: 'Artemisinin Combination Therapies (ACTs)',
            content: 'In Nigeria and malaria-endemic regions, Artemisinin-Based Combination Therapies (e.g. Artemether-Lumefantrine, Artesunate-Amodiaquine) are mandatory first-line therapies. Artemisinins kill parasites extremely rapidly (reducing parasite biomass by 10,000-fold per cycle) via free-radical production, while the partner drug (Lumefantrine) clears residual parasites with its longer half-life.',
            clinicalPearl: 'Severe P. falciparum malaria requires immediate intravenous Artesunate as first-line therapy (superior to IV Quinine).'
          }
        ],
        clinicalCorrelations: [
          'Sulfonamides and Trimethoprim exert synergistic sequential blockade on bacterial folic acid synthesis. They are contraindicated in patients with G6PD deficiency because oxidant stress triggers acute hemolytic anemia.'
        ],
        mnemonics: [
          {
            code: 'Buy AT 30, CELL at 50',
            expansion: '30S = Aminoglycosides, Tetracyclines; 50S = Chloramphenicol, Erythromycin (Macrolides), Linezolid, Clindamycin',
            explanation: 'Classifies major ribosomal protein synthesis inhibitors by target subunit.'
          }
        ],
        diagramId: 'diagram-antimicrobial-targets',
        quizQuestionsCount: 8
      }

    ]
  },
  {
    id: 'subj-pathology',
    name: 'Pathology',
    code: 'PATH',
    description: 'Cellular injury, necrosis vs apoptosis, acute & chronic inflammation, hemodynamic disorders, neoplasia.',
    iconName: 'Microscope',
    color: '#DC2626',
    gradient: 'from-red-600 to-rose-500',
    topicsCount: 8,
    topics: [
      {
        id: 'topic-cell-injury',
        subjectId: 'subj-pathology',
        title: 'Cell Injury, Patterns of Necrosis & Apoptosis',
        order: 1,
        difficulty: 'simple',
        estimatedMinutes: 18,
        learningObjectives: [
          'Contrast reversible vs. irreversible cellular injury hallmarks at light and electron microscopic levels.',
          'Categorize morphological patterns of necrosis (coagulative, liquefactive, caseous, fat, fibrinoid, gangrenous).',
          'Outline intrinsic (mitochondrial) vs extrinsic (death receptor) apoptotic pathways.'
        ],
        summary: 'Pathology begins at the cellular level. When adaptive responses are overwhelmed, cells suffer reversible swelling and fat deposition before membrane rupture triggers irreversible necrosis.',
        fastGrabPoints: [
          'Reversible Injury: Cellular swelling, blebbing, fatty change, ribosome detachment (due to ATP depletion).',
          'Irreversible Injury: Plasma membrane rupture, massive Ca2+ influx, nuclear breakdown (karyolysis, pyknosis, karyorrhexis).',
          'Coagulative Necrosis: Preserved outline ("ghost cells"); seen in all solid organ infarcts EXCEPT brain!',
          'Liquefactive Necrosis: Pus/cystic cavity from neutrophil enzymes; seen in BRAIN infarcts and bacterial abscesses.',
          'Caseous Necrosis: "Cheesy" granuloma with Langhans giant cells; pathognomonic for Tuberculosis.',
          'Fat Necrosis: Saponification (calcium soaps) in acute pancreatitis and traumatic breast injury.'
        ],
        clinicalVignette: {
          patientAgeGender: '52-year-old male with chronic alcoholism',
          chiefComplaint: 'Excruciating epigastric pain radiating to the back with nausea and vomiting',
          historyAndExam: 'Patient presents 12 hours after an alcohol binge with severe mid-epigastric tenderness and involuntary guarding. Abdominal CT demonstrates diffuse retroperitoneal inflammation and peripancreatic fluid with chalky-white fat necrosis. Serum lipase is 1,840 U/L (normal < 60 U/L) and serum calcium is 7.2 mg/dL (hypocalcemia).',
          findings: 'Acute Pancreatitis with Enzymatic Fat Necrosis and Calcium Saponification.',
          boardTakeaway: 'Activated pancreatic lipases digest retroperitoneal fat into free fatty acids, which complex with calcium to form insoluble chalky-white calcium soaps (saponification). Saponification consumes serum calcium, producing hypocalcemia.'
        },
        pathophysiologyFlowchart: {
          title: 'Ischemic Cellular Injury: From Reversible Swelling to Necrosis',
          steps: [
            {
              stepNumber: 1,
              trigger: 'Hypoxia / Ischemia ceases mitochondrial oxidative phosphorylation',
              mechanism: 'ATP depletion paralyzes plasma membrane Na+/K+ ATPase pump',
              clinicalSign: 'Intracellular Na+ and H2O accumulation: Reversible cellular swelling and loss of microvilli'
            },
            {
              stepNumber: 2,
              trigger: 'Shift to anaerobic glycolysis',
              mechanism: 'Lactic acid accumulation drops intracellular pH',
              clinicalSign: 'Nuclear chromatin clumping and enzyme denaturation'
            },
            {
              stepNumber: 3,
              trigger: 'Detachment of ribosomes from rough endoplasmic reticulum',
              mechanism: 'Impairment of protein synthesis and lipid export',
              clinicalSign: 'Reversible intracellular fatty change (steatosis)'
            },
            {
              stepNumber: 4,
              trigger: 'Rupture of lysosomal and plasma membranes (Point of No Return)',
              mechanism: 'Uncontrolled Ca2+ influx activates proteases, phospholipases, endonucleases',
              clinicalSign: 'Irreversible necrosis: Leakage of intracellular enzymes (Troponin, CK-MB, AST) into serum'
            }
          ]
        },
        comparisonTable: {
          title: 'Six Morphological Patterns of Tissue Necrosis',
          headers: ['Pattern of Necrosis', 'Gross & Microscopic Hallmark', 'Classic Etiology & Organ Sites', 'Pathophysiological Mechanism'],
          rows: [
            { entity: 'Coagulative Necrosis', columns: ['Ghost cells; preserved cell borders; lost nuclei', 'Myocardial, renal, splenic infarction', 'Denaturation of structural proteins; blocks autolysis (except brain)'] },
            { entity: 'Liquefactive Necrosis', columns: ['Liquid viscous mass (pus); cystic cavity', 'Brain stroke (ischemia); bacterial abscesses', 'Neutrophil hydrolytic enzymes digest dead tissue'] },
            { entity: 'Caseous Necrosis', columns: ['Cheesy friable debris; Langhans giant cells', 'Tuberculosis; systemic fungal infections', 'Macrophage-mediated delayed hypersensitivity (Type IV) granuloma'] },
            { entity: 'Fat Necrosis', columns: ['Chalky-white deposits; shadowy dead adipocytes', 'Acute pancreatitis; traumatic breast injury', 'Lipases liberate fatty acids that bind calcium (saponification)'] },
            { entity: 'Fibrinoid Necrosis', columns: ['Bright pink smudgy homogenous arterial wall', 'Malignant hypertension; Polyarteritis Nodosa', 'Immune complex & fibrin leakage into damaged blood vessel walls'] },
            { entity: 'Gangrenous Necrosis', columns: ['Dry coagulative mummification vs wet liquefaction', 'Lower extremity ischemia (diabetic foot)', 'Vascular occlusion ± secondary anaerobic bacterial infection'] }
          ]
        },
        examinerTraps: [
          'The brain is an exception to coagulative necrosis! Ischemic stroke in the brain produces LIQUEFACTIVE necrosis (not coagulative) due to high lipid and hydrolytic enzyme content.',
          'Apoptosis does NOT trigger inflammation! Necrosis ALWAYS triggers surrounding neutrophil inflammation and tissue damage due to plasma membrane rupture and DAMP leakage.'
        ],
        figures: [
          {
            id: 'fig-path-1',
            figureNumber: 'Fig. 7.1',
            title: 'Histopathological Patterns of Irreversible Tissue Necrosis',
            subtitle: 'Robbins & Cotran Pathologic Basis of Disease Plate',
            diagramType: 'cellular_necrosis',
            caption: 'Comparative morphology of coagulative ghost cells, liquefactive abscesses, caseous tuberculous granulomas, and fat saponification.',
            highYieldCallouts: ['Coagulative: Preserved outline', 'Liquefactive: Brain and abscesses', 'Caseous: Tuberculosis cheesy debris']
          }
        ],
        keyConcepts: [
          {
            title: 'Patterns of Tissue Necrosis',
            content: 'Coagulative necrosis (tissue architecture preserved, "ghost cells") is seen in all organ infarcts EXCEPT the brain. Liquefactive necrosis occurs in CNS infarcts and bacterial abscesses. Caseous ("cottage-cheese") necrosis characterizes tuberculosis and fungal infections. Fat necrosis (saponification with calcium) is seen in acute pancreatitis.',
            clinicalPearl: 'Fibrinoid necrosis occurs in malignant hypertension and immune complex vasculitis (Polyarteritis Nodosa).'
          }
        ],
        clinicalCorrelations: [
          'Troponin I/T and CK-MB release into blood reflects loss of plasma membrane integrity—the definitive hallmark of irreversible cell death.',
          'Bcl-2 family proteins govern the intrinsic apoptotic pathway: anti-apoptotic (Bcl-2, Bcl-xL) keep cytochrome c inside; pro-apoptotic (Bax, Bak) create pores in the outer mitochondrial membrane.'
        ],
        mnemonics: [
          {
            code: 'BAX Bakes holes',
            expansion: 'BAX and BAK are pro-apoptotic; Bcl-2 keeps cells alive',
            explanation: 'Distinguishes pro-apoptotic pore formers from anti-apoptotic oncogenic proteins.'
          }
        ],
        diagramId: 'diagram-cellular-necrosis',
        quizQuestionsCount: 13
      },

      {
        id: 'topic-thrombosis-shock',
        subjectId: 'subj-pathology',
        title: 'Hemodynamic Disorders: Virchow Triad, Thromboembolism & Shock States',
        order: 2,
        difficulty: 'hard',
        estimatedMinutes: 28,
        learningObjectives: [
          'Analyze the components of Virchow\'s Triad (endothelial injury, stasis/abnormal flow, hypercoagulability).',
          'Differentiate antemortem thrombi (Lines of Zahn) from postmortem clots.',
          'Examine the genetics and mechanisms of Factor V Leiden and Prothrombin G20210A mutations.',
          'Differentiate hemodynamic parameters across hypovolemic, cardiogenic, distributive (septic), and obstructive shock.'
        ],
        summary: 'Hemodynamic stability requires coordinated vascular endothelial integrity, fluid balance, and cardiac pump output.',
        fastGrabPoints: [
          'Virchow\'s Triad: 1) Endothelial injury (most important in arteries), 2) Stasis/abnormal flow (veins/atria), 3) Hypercoagulability.',
          'Lines of Zahn: Alternating layers of platelets/fibrin and red blood cells; diagnostic of thrombosis in living flowing circulation.',
          'Factor V Leiden: G1691A point mutation (Arg506Gln) making Factor V resistant to cleavage by Activated Protein C (most common hereditary thrombophilia).',
          'Shock Types: Septic/Distributive has LOW SVR (vasodilation) and warm extremities; Cardiogenic has HIGH PCWP and HIGH SVR; Hypovolemic has LOW PCWP and HIGH SVR.'
        ],
        clinicalVignette: {
          patientAgeGender: '31-year-old female',
          chiefComplaint: 'Acute onset unilateral pleuritic chest pain, sudden tachypnea, and hemoptysis 3 days following a 12-hour international flight',
          historyAndExam: 'Patient takes oral contraceptive pills. Physical exam shows tachycardia (HR 124 bpm), tachypnea (RR 28), and a swollen, tender left calf. CT pulmonary angiogram reveals a large saddle filling defect at the bifurcation of the main pulmonary artery.',
          findings: 'Massive Pulmonary Embolism (PE) originating from deep vein thrombosis (DVT) in the setting of prolonged venous stasis and estrogen-induced hypercoagulability.',
          boardTakeaway: 'DVT classically originates in deep femoral or popliteal veins (Virchow triad). Thrombi propagate, dislodge, and travel through the IVC and right heart into pulmonary arterial branches.'
        },
        comparisonTable: {
          title: 'Hemodynamic Profiles in Different Shock States',
          headers: ['Shock Category', 'PCWP (Preload)', 'Cardiac Output (CO)', 'SVR (Afterload)', 'Skin Temperature / Hallmarks'],
          rows: [
            { entity: 'Hypovolemic Shock', columns: ['Markedly DECREASED', 'DECREASED', 'INCREASED (compensatory vasoconstriction)', 'Cold, clammy skin; hemorrhage, burns, dehydration'] },
            { entity: 'Cardiogenic Shock', columns: ['Markedly ELEVATED (fluid backup)', 'Markedly DECREASED', 'INCREASED', 'Cold, clammy skin; acute MI, severe valve failure, JVD'] },
            { entity: 'Distributive (Septic)', columns: ['Decreased or Normal', 'INCREASED (early hyperdynamic)', 'Markedly DECREASED (pathologic vasodilation)', 'WARM, flushed skin; endotoxin / cytokine storm'] },
            { entity: 'Obstructive Shock', columns: ['ELEVATED', 'DECREASED', 'INCREASED', 'Tension pneumothorax, Cardiac tamponade (Beck triad), Saddle PE'] }
          ]
        },
        examinerTraps: [
          'DO NOT confuse postmortem clots with antemortem thrombi: Postmortem clots lack Lines of Zahn, are non-adherent to vessel walls, and settle into a dependent red "currant jelly" portion and yellow "chicken fat" supernatant!',
          'Warfarin-Induced Skin Necrosis occurs in patients with underlying Protein C deficiency when warfarin is initiated without heparin bridging (Protein C has a short half-life and drops first, causing transient hypercoagulability).'
        ],
        figures: [
          {
            id: 'fig-thromb-1',
            figureNumber: 'Fig. 2.1',
            title: 'Virchow Triad & Thrombosis Dynamics',
            subtitle: 'Robbins & Cotran Pathologic Basis of Disease Plate',
            diagramType: 'virchow_triad',
            caption: 'Interaction of vascular wall, rheology, and coagulation cascades in thrombus formation.',
            highYieldCallouts: ['Endothelial injury is primary arterial driver', 'Stasis is primary venous driver', 'Lines of Zahn prove antemortem thrombosis']
          }
        ],
        keyConcepts: [
          {
            title: 'Lines of Zahn Architecture',
            content: 'Lines of Zahn are microscopic and gross laminations consisting of pale layers of platelets and fibrin alternating with darker layers rich in red blood cells. They are the pathognomonic histological proof of antemortem thrombosis because flowing blood is required to form them.',
            clinicalPearl: 'Thrombi formed in veins are redder and contain fewer Lines of Zahn than arterial thrombi.'
          }
        ],
        clinicalCorrelations: [
          'Trousseau Syndrome (Migratory Thrombophlebitis): Spontaneous, recurrent venous thromboses migrating across different sites, strongly associated with occult visceral adenocarcinomas (particularly pancreatic cancer).'
        ],
        mnemonics: [
          {
            code: 'SHE Triad (Virchow)',
            expansion: 'Stasis, Hypercoagulability, Endothelial injury',
            explanation: 'The three pillars of intravascular thrombosis.'
          }
        ],
        diagramId: 'diagram-virchow-triad',
        quizQuestionsCount: 8
      }

    ]
  },
  {
    id: 'subj-histology',
    name: 'Histology',
    code: 'HISTO',
    description: 'Microscopic anatomy of tissues, epithelial linings, connective tissue, bone, and organ microarchitecture.',
    iconName: 'Eye',
    color: '#0D9488',
    gradient: 'from-teal-600 to-emerald-500',
    topicsCount: 6,
    topics: [
      {
        id: 'topic-epithelial-tissues',
        subjectId: 'subj-histology',
        title: 'Epithelial Tissue Classifications & Junctional Complexes',
        order: 1,
        difficulty: 'simple',
        estimatedMinutes: 22,
        learningObjectives: [
          'Classify epithelial linings based on layer stratification (simple, stratified, pseudostratified) and apical cellular morphology (squamous, cuboidal, columnar, transitional).',
          'Diagram the sequential apical-to-basal junctional complex (Zonula Occludens, Zonula Adherens, Macula Adherens, Gap Junction, Hemidesmosome).',
          'Contrast molecular targets, histopathology, and physical findings of Pemphigus Vulgaris vs. Bullous Pemphigoid.',
          'Correlate physiological metaplasia (e.g. Barrett esophagus, respiratory squamous metaplasia) with chronic environmental insult.'
        ],
        summary: 'Epithelial tissues line all external body surfaces, internal closed cavities, body tubes, and form the secretory units of glands. Epithelia are characterized by contiguous avascular cellular sheets, minimal intervening extracellular matrix, specialized intercellular junctional complexes, and attachment to an underlying basal lamina.',
        fastGrabPoints: [
          'Junctional Sequence (Apical to Basal): Zonula Occludens (Tight junction) → Zonula Adherens (Intermediate junction) → Macula Adherens (Desmosome) → Gap Junction → Hemidesmosome.',
          'Zonula Occludens (Tight Junctions): Composed of Claudins and Occludins. Creates paracellular barrier; targeted by Clostridium perfringens enterotoxin.',
          'Zonula Adherens: Cadherins (E-cadherin) requiring Ca2+, anchored to intracellular actin microfilaments via alpha/beta catenins.',
          'Macula Adherens (Desmosomes): Desmogleins and Desmocollins anchored to cytokeratin intermediate filaments. Targeted by autoantibodies in Pemphigus Vulgaris (flaccid blisters, oral ulcers, Nikolsky positive).',
          'Hemidesmosomes: Integrins (alpha-6 beta-4) binding basement membrane laminin. Targeted in Bullous Pemphigoid (tense bullae, Nikolsky negative).',
          'Simple Squamous: Endothelium (blood vessels), Mesothelium (pericardium, pleura, peritoneum), Bowman capsule thin limb.'
        ],
        clinicalVignette: {
          patientAgeGender: '47-year-old female schoolteacher',
          chiefComplaint: 'Painful oral ulcerations followed by widespread flaccid, easily ruptured blisters on trunk and scalp',
          historyAndExam: 'Patient presents with severe dysphagia due to extensive oral erosions that preceded cutaneous symptoms by 3 months. Physical examination reveals multiple flaccid, fluid-filled bullae and denuded erosions with crusting across the chest, back, and scalp. When lateral pressure is gently applied with a finger to healthy-appearing skin adjacent to a lesion, the superficial epidermis easily shears off (positive Nikolsky sign). Skin biopsy shows intraepidermal acantholysis with a preserved intact basal layer resting on the basement membrane ("tombstone pattern"). Direct immunofluorescence demonstrates IgG and C3 deposition in a net-like "fishnet" pattern outlining individual keratinocytes.',
          findings: 'Pemphigus Vulgaris with autoantibodies directed against Desmoglein-3 and Desmoglein-1 desmosomal cadherins.',
          boardTakeaway: 'Pemphigus Vulgaris involves IgG antibodies against Desmoglein-3/1, disrupting desmosomes to cause intraepidermal acantholysis, flaccid blisters, mucosal ulcerations, and a positive Nikolsky sign. In contrast, Bullous Pemphigoid involves IgG against hemidesmosomal BP180/BP230, producing deep, tense subepidermal blisters without acantholysis and a negative Nikolsky sign.'
        },
        pathophysiologyFlowchart: {
          title: 'Autoimmune Acantholysis & Epithelial Junction Breakdown Cascade',
          steps: [
            {
              stepNumber: 1,
              trigger: 'Circulating IgG autoantibodies bind Desmoglein-3 in stratum spinosum desmosomes',
              mechanism: 'Steric hindrance and intracellular signaling decouple desmosomal cadherin adhesion',
              clinicalSign: 'Loss of cohesion between neighboring squamous keratinocytes (acantholysis)'
            },
            {
              stepNumber: 2,
              trigger: 'Keratin intermediate filaments detach from desmosomal attachment plaques',
              mechanism: 'Keratinocytes round up, losing intercellular cytoplasmic bridges',
              clinicalSign: 'Intraepidermal cleavage plane forms directly above the basal cell layer'
            },
            {
              stepNumber: 3,
              trigger: 'Basal cells remain firmly anchored to basement membrane via hemidesmosomes',
              mechanism: 'Integrin-laminin hemidesmosomal adhesions remain completely intact',
              clinicalSign: 'Classic histopathologic "row of tombstones" appearance of intact basal layer'
            },
            {
              stepNumber: 4,
              trigger: 'Superficial, thin-roofed blister formation under hydrostatic tension',
              mechanism: 'Epidermal roof consists solely of upper stratum spinosum and stratum corneum',
              clinicalSign: 'Flaccid blisters that rupture easily leaving painful, bleeding, non-healing erosions (Nikolsky positive)'
            }
          ]
        },
        comparisonTable: {
          title: 'Pemphigus Vulgaris vs. Bullous Pemphigoid & Epithelial Adhesions',
          headers: ['Diagnostic Criterion', 'Pemphigus Vulgaris (PV)', 'Bullous Pemphigoid (BP)'],
          rows: [
            { entity: 'Autoantigen Target', columns: ['Desmoglein-1 & Desmoglein-3 (Desmosomes / Macula Adherens)', 'BP180 (Type XVII Collagen) & BP230 (Hemidesmosomes)'] },
            { entity: 'Blister Cleavage Plane', columns: ['Intraepidermal acantholysis (suprabasal split)', 'Subepidermal non-acantholytic (blister roof is entire epidermis)'] },
            { entity: 'Gross Blister Morphology', columns: ['Flaccid bullae, easily ruptured, leaves weeping erosions', 'Tense, firm bullae that resist mechanical rupture'] },
            { entity: 'Mucosal / Oral Involvement', columns: ['Nearly 100% of cases (often precedes skin lesions by months)', 'Rare and mild (usually skin only)'] },
            { entity: 'Nikolsky Sign', columns: ['Positive (lateral rubbing dislodges epidermis)', 'Negative (epidermis remains firmly bound)'] },
            { entity: 'Direct Immunofluorescence (DIF)', columns: ['Reticular / "Fishnet-like" IgG and C3 between keratinocytes', 'Linear continuous IgG and C3 along the dermoepidermal basement membrane'] },
            { entity: 'Microscopic Hallmark', columns: ['"Row of tombstones" basal cells; acantholytic Tzanck cells', 'Eosinophil-rich subepidermal cleft; intact full-thickness epidermis'] }
          ]
        },
        examinerTraps: [
          'NIKOLSKY SIGN DIFFERENTIATION: Pemphigus Vulgaris has a POSITIVE Nikolsky sign because the blister is superficial/intraepidermal. Bullous Pemphigoid has a NEGATIVE Nikolsky sign because the blister is subepidermal and the entire epidermis forms the roof!',
          'BARRETT ESOPHAGUS METAPLASIA: Chronic acid reflux converts non-keratinized stratified squamous epithelium of the distal esophagus into simple columnar epithelium with goblet cells (intestinal metaplasia), increasing the risk of esophageal adenocarcinoma.',
          'DESMOSOME VS HEMIDESMOSOME CYTOSKELETON: Desmosomes attach to KERATIN intermediate filaments (connecting cell-to-cell). Hemidesmosomes attach cell-to-EXTRACELLULAR MATRIX (laminin of basal lamina).'
        ],
        figures: [
          {
            id: 'fig-histo-1',
            figureNumber: 'Fig. 8.1',
            title: 'Apical-to-Basal Epithelial Junctional Complex & Cytoskeletal Anchors',
            subtitle: 'Junqueira Basic Histology Core Plate 12',
            diagramType: 'epithelial_junctions',
            caption: 'Detailed molecular view of Zonula Occludens (Claudins/Occludins), Zonula Adherens (E-Cadherin/Actin), Desmosomes (Desmoglein/Keratin), and Hemidesmosomes (Integrin/Laminin).',
            highYieldCallouts: ['Tight Junction: Claudin/Occludin paracellular seal', 'Adherens Junction: E-cadherin & actin microfilaments', 'Desmosome: Keratin tonofilaments & desmoglein', 'Hemidesmosome: Integrin binding laminin']
          },
          {
            id: 'fig-histo-2',
            figureNumber: 'Fig. 8.2',
            title: 'Epithelial Lining Morphologies Across Human Organ Systems',
            subtitle: 'Comparative Functional Histology Plate',
            diagramType: 'epithelial_types',
            caption: 'Survey of Simple Squamous (endothelium), Simple Cuboidal (renal tubules), Simple Columnar (gastrointestinal mucosa), Pseudostratified Ciliated (respiratory tree), and Transitional / Urothelium (bladder).',
            highYieldCallouts: ['Endothelium: Simple squamous', 'Proximal tubule: Simple cuboidal brush border', 'GI tract: Simple columnar microvilli', 'Trachea: Pseudostratified columnar with goblet cells', 'Bladder: Urothelium umbrella cells']
          }
        ],
        keyConcepts: [
          {
            title: 'Junctional Complex Architecture (Apical to Basal Sequence)',
            content: 'From apical to basal: Zonula occludens (tight junctions, Claudins/Occludins preventing paracellular solute flow), Zonula adherens (E-cadherin anchored to actin microfilaments via catenins), Macula adherens (Desmosomes, Desmoglein/Desmocollin anchored to keratin intermediate filaments providing shear strength), Gap junctions (Connexons composed of 6 connexin subunits permitting direct metabolic and electrical communication), and Hemidesmosomes (alpha-6 beta-4 Integrins binding basement membrane laminin).',
            clinicalPearl: 'Loss of E-cadherin expression is a crucial molecular hallmark of epithelial-mesenchymal transition (EMT) during carcinoma invasion and metastasis.'
          },
          {
            title: 'Epithelial Classifications Across Organ Systems',
            content: 'Simple Squamous lines blood vessels (endothelium) and body cavities (mesothelium). Simple Cuboidal lines thyroid follicles and renal tubules. Simple Columnar lines stomach, intestines, and gallbladder. Pseudostratified Ciliated Columnar with goblet cells lines respiratory airways (trachea, bronchi). Stratified Squamous non-keratinized lines wet surfaces (esophagus, vagina, oral cavity) while keratinized lines skin epidermis. Transitional Epithelium (Urothelium) lines urinary bladder and ureters, featuring apical umbrella cells that stretch.',
            clinicalPearl: 'Transitional epithelium (urothelium) is characterized by dome-shaped umbrella cells with apical plaques that prevent toxic urine reabsorption.'
          },
          {
            title: 'Autoimmune Bullous Dermatoses: Desmosomes vs Hemidesmosomes',
            content: 'Pemphigus vulgaris produces IgG autoantibodies against Desmoglein-3 and Desmoglein-1 in desmosomes, causing intraepidermal acantholysis, flaccid blisters, painful mucosal erosions, and a positive Nikolsky sign. Bullous pemphigoid produces IgG antibodies against BP180 and BP230 in hemidesmosomes, causing subepidermal tense bullae with eosinophils, rare mucosal involvement, and a negative Nikolsky sign.',
            clinicalPearl: 'Bullous Pemphigoid is "Below" the epidermis (subepidermal, hemidesmosomes, tense bullae, Nikolsky negative).'
          }
        ],
        clinicalCorrelations: [
          'Barrett esophagus is a classic metaplasia: stratified squamous epithelium of the lower esophagus transitions to non-ciliated simple columnar epithelium with goblet cells due to chronic gastroesophageal acid reflux.',
          'Respiratory squamous metaplasia occurs in chronic cigarette smokers when pseudostratified ciliated columnar respiratory epithelium is replaced by stratified squamous epithelium, causing loss of mucociliary clearance.',
          'Celiac disease causes blunting of duodenal intestinal villi and crypt hyperplasia, disrupting the simple columnar enterocyte absorptive surface.'
        ],
        mnemonics: [
          {
            code: 'Bullous Pemphigoid is Below',
            expansion: 'BP antibodies attack hemidesmosomes "Below" the epidermis, forming deep tense blisters with a negative Nikolsky sign',
            explanation: 'Differentiates Bullous Pemphigoid from Pemphigus Vulgaris.'
          },
          {
            code: 'To All Doctors, Good Health',
            expansion: 'Tight junction, Adherens junction, Desmosome, Gap junction, Hemidesmosome',
            explanation: 'Apical to basal sequence of intercellular and basal junctional complexes.'
          }
        ],
        quizQuestionsCount: 14
      },

      {
        id: 'topic-connective-bone',
        subjectId: 'subj-histology',
        title: 'Compact Bone Microarchitecture & Haversian Osteon Histology',
        order: 2,
        difficulty: 'medium',
        estimatedMinutes: 24,
        learningObjectives: [
          'Diagram the structural components of the Haversian system (osteon): Central canal, concentric lamellae, lacunae, and canaliculi.',
          'Differentiate Haversian canals from Volkmann (perforating) canals.',
          'Analyze the lineage, morphology, and functions of osteoblasts, osteocytes, and osteoclasts.',
          'Explain osteoclast bone resorption mechanics in Howship lacunae via RANKL and osteoprotegerin (OPG).'
        ],
        summary: 'Compact cortical bone is organized into cylindrical structural units termed osteons (Haversian systems), providing immense compressive and torsional strength.',
        fastGrabPoints: [
          'Haversian Canal: Central longitudinal channel containing neurovascular bundle (arteriole, venule, nerve).',
          'Concentric Lamellae: Mineralized Type I collagen rings arranged in alternating 90° orientations.',
          'Osteocytes: Mature bone cells trapped in lacunae; communicate via dendritic canalicular gap junctions (Connexin-43).',
          'Volkmann Canals: Perforating vascular channels running perpendicular to Haversian canals; lack concentric lamellae.',
          'Osteoclasts: Multinucleated giant cells derived from macrophage lineage; seal Howship lacunae and pump H+ and Cathepsin K.'
        ],
        clinicalVignette: {
          patientAgeGender: '74-year-old postmenopausal female',
          chiefComplaint: 'Sudden severe mid-back pain following lifting a bag of groceries, without prior trauma',
          historyAndExam: 'Thoracolumbar spine X-ray reveals an acute anterior compression fracture of the L2 vertebral body with significant generalized osteopenia. Bone mineral density (DEXA) T-score is -3.2 (diagnostic of osteoporosis).',
          findings: 'Postmenopausal Osteoporosis characterized by increased osteoclast resorption exceeding osteoblast formation due to estrogen deficiency.',
          boardTakeaway: 'Estrogen stimulates Osteoprotegerin (OPG) secretion by osteoblasts. OPG acts as a decoy receptor binding RANKL, preventing RANKL-RANK interaction on osteoclast precursors and suppressing bone resorption.'
        },
        comparisonTable: {
          title: 'Bone Cellular Components Differential Matrix',
          headers: ['Cell Type', 'Embryological Lineage', 'Histological Features', 'Primary Function / Secretions'],
          rows: [
            { entity: 'Osteoblast', columns: ['Mesenchymal stem cells', 'Plump cuboidal cells with basophilic cytoplasm; line bone surfaces', 'Synthesize osteoid (Type I collagen) and Alkaline Phosphatase (mineralization)'] },
            { entity: 'Osteocyte', columns: ['Derived from mature osteoblast', 'Spider-like dendritic morphology in lacunae', 'Maintain matrix, detect mechanical strain, secrete sclerostin'] },
            { entity: 'Osteoclast', columns: ['Hematopoietic monocyte / macrophage lineage', 'Multinucleated giant cell (5-50 nuclei) with ruffled border', 'Resorb bone via Carbonic Anhydrase II, H+-ATPase, and Cathepsin K in Howship lacunae'] }
          ]
        },
        examinerTraps: [
          'DO NOT confuse Haversian canals with Volkmann canals: Haversian canals run longitudinally (parallel to long axis) and are surrounded by concentric lamellae. Volkmann canals run transversely (perpendicular) and do NOT have concentric lamellae!',
          'Osteoclasts are NOT derived from mesenchymal bone precursors; they originate from the monocyte-macrophage hematopoietic cell line!'
        ],
        figures: [
          {
            id: 'fig-bone-1',
            figureNumber: 'Fig. 2.1',
            title: 'Haversian System (Osteon) Microarchitecture',
            subtitle: 'Junqueira Basic Histology Plate 15',
            diagramType: 'bone_haversian',
            caption: 'Cross-section of compact bone showing concentric lamellae, osteocyte lacunae, canaliculi, and central vascular canal.',
            highYieldCallouts: ['Haversian canal contains neurovascular bundle', 'Osteocytes reside in lacunae', 'Canaliculi enable gap junction transport']
          }
        ],
        keyConcepts: [
          {
            title: 'RANKL / OPG Axis in Bone Remodeling',
            content: 'Osteoblasts express RANKL (Receptor Activator of Nuclear Factor kappa-B Ligand). RANKL binds RANK on osteoclast precursors to stimulate osteoclast differentiation and bone resorption. Osteoprotegerin (OPG) is a soluble decoy receptor that binds RANKL, blocking its interaction with RANK and preserving bone density.',
            clinicalPearl: 'Denosumab is a monoclonal antibody that mimics OPG by binding RANKL, used to treat severe osteoporosis.'
          }
        ],
        clinicalCorrelations: [
          'Osteopetrosis ("Marble Bone Disease"): Defective osteoclastic bone resorption (often due to carbonic anhydrase II mutation) causing thick, dense, brittle bones with marrow failure (pancytopenia) and cranial nerve impingement.'
        ],
        mnemonics: [
          {
            code: 'Blasts Build, Clasts Consume',
            expansion: 'OsteoBlasts Build bone matrix; OsteoClasts Consume / resorb bone',
            explanation: 'Differentiates the opposing actions of osteoblasts and osteoclasts.'
          }
        ],
        diagramId: 'diagram-bone-haversian',
        quizQuestionsCount: 8
      }

    ]
  },

  {
    id: 'subj-microbiology',
    name: 'Medical Microbiology & Parasitology',
    code: 'MICR',
    description: 'Pathogenic bacteriology, tropical parasitology (Malaria, Helminths), virology, and clinical infectious diseases in Nigeria.',
    iconName: 'Shield',
    color: '#10B981',
    gradient: 'from-emerald-600 to-teal-500',
    topicsCount: 1,
    topics: [
      {
        id: 'topic-malaria-parasitology',
        subjectId: 'subj-microbiology',
        title: 'Medical Parasitology: Plasmodium falciparum, Malaria Life Cycle & Helminths',
        order: 1,
        difficulty: 'hard',
        estimatedMinutes: 32,
        learningObjectives: [
          'Differentiate stages of the Plasmodium falciparum life cycle in human and Anopheles mosquito hosts.',
          'Explain the cytoadherence mechanism of PfEMP-1 causing cerebral malaria and sequestration.',
          'Identify blood smear morphology: delicate headphone ring forms and crescent gametocytes.',
          'Differentiate clinical features and ova morphology of Schistosoma haematobium vs mansoni.'
        ],
        summary: 'Tropical infectious diseases in Nigeria are dominated by Plasmodium falciparum malaria, schistosomiasis, and soil-transmitted helminthiases.',
        fastGrabPoints: [
          'Vector: Female Anopheles mosquito transmits sporozoites during evening blood meals.',
          'P. falciparum: Multiple ring forms per RBC, crescent/banana-shaped gametocytes; causes severe cerebral malaria via PfEMP-1 cytoadherence to endothelial ICAM-1.',
          'Dormant Hypnozoites: Only P. vivax and P. ovale form liver hypnozoites (relapsing malaria; treated with Primaquine).',
          'Schistosoma haematobium: Terminal spine on ova; causes painless terminal hematuria and squamous cell carcinoma of the bladder in Nigeria.'
        ],
        clinicalVignette: {
          patientAgeGender: '7-year-old boy in Ibadan, Nigeria',
          chiefComplaint: 'High-grade cyclical fevers, severe pallor, dark brown urine ("blackwater"), and progressive lethargy progressing to unresponsiveness',
          historyAndExam: 'Axillary temperature: 39.8°C. Blood pressure: 85/50 mmHg. Deeply comatose (Blantyre Coma Score 1/5). Marked hepatosplenomegaly. Thick and thin Giemsa blood films show 12% parasitemia with delicate double-chromatin ring forms and crescent-shaped gametocytes.',
          findings: 'Severe Cerebral Malaria caused by Plasmodium falciparum with severe hemolytic anemia and hemoglobinuria.',
          boardTakeaway: 'P. falciparum causes severe disease because infected erythrocytes express PfEMP-1 knobs that bind CD36 and ICAM-1 on microvascular endothelial cells, sequestering parasitized RBCs in the cerebral microcirculation and causing ischemic coma.'
        },
        comparisonTable: {
          title: 'Plasmodium Species Medical Differential Matrix',
          headers: ['Species', 'Fever Cycle & Severity', 'Unique Smear Morphology', 'Liver Hypnozoites / Relapse'],
          rows: [
            { entity: 'P. falciparum', columns: ['Malignant tertian (irregular 48h / continuous); SEVERE life-threatening', 'Delicate rings ("headphones"), multiple rings per RBC, crescent/banana gametocytes', 'NO hypnozoites; NO late hepatic relapses'] },
            { entity: 'P. vivax', columns: ['Benign tertian (every 48 hours)', 'Enlarged RBCs, ameboid trophozoites, Schüffner dots', 'YES (Hypnozoites in liver; requires Primaquine)'] },
            { entity: 'P. ovale', columns: ['Benign tertian (every 48 hours)', 'Oval RBCs with fimbriated ragged edges, Schüffner dots', 'YES (Hypnozoites in liver; requires Primaquine)'] },
            { entity: 'P. malariae', columns: ['Quartan (every 72 hours); chronic recrudescence', 'Band-form trophozoites, rosette schizonts', 'NO hypnozoites; recrudescence from persistent blood forms'] }
          ]
        },
        examinerTraps: [
          'ALWAYS screen for G6PD Deficiency before administering Primaquine! Primaquine triggers severe, life-threatening acute intravascular hemolytic anemia in G6PD-deficient patients.',
          'Sickle cell trait (HbAS) and G6PD deficiency confer evolutionary survival advantages against severe lethal P. falciparum malaria, explaining their high prevalence across Nigeria and West Africa.'
        ],
        figures: [
          {
            id: 'fig-mal-1',
            figureNumber: 'Fig. 1.1',
            title: 'Plasmodium Falciparum Life Cycle & Vector Transmission',
            subtitle: 'Manson Tropical Infectious Diseases Plate',
            diagramType: 'malaria_lifecycle',
            caption: 'Exoerythrocytic liver schizogony, erythrocytic replication, and Anopheles sporogony.',
            highYieldCallouts: ['Sporozoites invade hepatocytes within 30 min', 'Ring stage: delicate headphone form', 'Crescent gametocyte is diagnostic for P. falciparum']
          }
        ],
        keyConcepts: [
          {
            title: 'PfEMP-1 & Cytoadherence Pathogenesis',
            content: 'Plasmodium falciparum Erythrocyte Membrane Protein 1 (PfEMP-1) is encoded by approximately 60 var genes. It appears on the surface of infected RBCs as electron-dense "knobs". PfEMP-1 binds host endothelial receptors including ICAM-1, CD36, and chondroitin sulfate A. This mediates cytoadherence and sequestration of mature trophozoites/schizonts in deep capillary beds (brain, placenta), preventing their clearance by the spleen.',
            clinicalPearl: 'Because mature trophozoites and schizonts sequester in microvessels, peripheral blood smears typically show ONLY ring forms and gametocytes.'
          }
        ],
        clinicalCorrelations: [
          'Schistosoma haematobium cercariae penetrate human skin in freshwater rivers. Adult flukes inhabit the vesical venous plexus. Eggs with terminal spines induce granulomatous inflammation, leading to hydronephrosis, hematuria, and squamous cell bladder cancer.'
        ],
        mnemonics: [
          {
            code: 'Tertian vs Quartan',
            expansion: 'Tertian = Falciparum, Vivax, Ovale (3-day cycle, 48 hrs); Quartan = Malariae (4-day cycle, 72 hrs)',
            explanation: 'Fever recurrence cycles in human malaria.'
          }
        ],
        diagramId: 'diagram-malaria-lifecycle',
        quizQuestionsCount: 8
      }
    ]
  }

];

export const INITIAL_QUESTIONS: Question[] = QUESTION_BANK;

// Keep every topic's question count strictly synced with the real bank
for (const subject of INITIAL_SUBJECTS) {
  for (const topic of subject.topics) {
    topic.quizQuestionsCount = INITIAL_QUESTIONS.filter(q => q.topicId === topic.id).length;
  }
}

export const INITIAL_LEADERBOARD: LeaderboardUser[] = [
  {
    rank: 1,
    id: 'user-aisha',
    name: 'Dr. Aisha Al-Mansoor',
    avatar: createInitialsAvatarUri('Dr. Aisha Al-Mansoor'),
    university: 'Johns Hopkins School of Medicine',
    levelOfStudy: 'Year 2 Preclinical',
    xp: 3510,
    level: 5,
    levelTitle: 'Preclinical Pro',
    currentStreak: 11,
    accuracy: 91,
    quizzesTaken: 38
  },
  {
    rank: 2,
    id: 'user-marcus',
    name: 'Marcus Sterling',
    avatar: createInitialsAvatarUri('Marcus Sterling'),
    university: 'King\'s College London',
    levelOfStudy: 'MBBS Year 1',
    xp: 3120,
    level: 5,
    levelTitle: 'Preclinical Pro',
    currentStreak: 9,
    accuracy: 88,
    quizzesTaken: 35
  },
  {
    rank: 3,
    id: 'user-elena',
    name: 'Elena Rostova',
    avatar: createInitialsAvatarUri('Elena Rostova'),
    university: 'Karolinska Institute',
    levelOfStudy: 'Year 2 Preclinical',
    xp: 2890,
    level: 4,
    levelTitle: 'Medical Scholar',
    currentStreak: 8,
    accuracy: 86,
    quizzesTaken: 31
  },
  {
    rank: 4,
    id: 'user-kwame',
    name: 'Kwame Asante',
    avatar: createInitialsAvatarUri('Kwame Asante'),
    university: 'University of Ghana Medical School',
    levelOfStudy: 'MBBS Year 2',
    xp: 2640,
    level: 4,
    levelTitle: 'Medical Scholar',
    currentStreak: 6,
    accuracy: 85,
    quizzesTaken: 29
  },
  {
    rank: 5,
    id: 'user-sophia',
    name: 'Sophia Chen',
    avatar: createInitialsAvatarUri('Sophia Chen'),
    university: 'Stanford School of Medicine',
    levelOfStudy: 'MS1 Preclinical',
    xp: 2450,
    level: 4,
    levelTitle: 'Medical Scholar',
    currentStreak: 12,
    accuracy: 92,
    quizzesTaken: 26
  }
];

export const INITIAL_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc-1',
    userId: 'system',
    subjectId: 'subj-anatomy',
    subjectName: 'Anatomy',
    topicId: 'topic-brachial-plexus',
    topicTitle: 'Brachial Plexus',
    front: 'Which nerve innervates the deltoid and teres minor muscles, and where does it emerge?',
    back: 'Axillary Nerve (C5-C6). Arises from the posterior cord and traverses the quadrangular space alongside the posterior circumflex humeral artery.',
    highYieldFact: 'Surgical neck fracture of humerus or anterior shoulder dislocation injures the axillary nerve.',
    repetitions: 3,
    rating: 'easy'
  },
  {
    id: 'fc-2',
    userId: 'system',
    subjectId: 'subj-anatomy',
    subjectName: 'Anatomy',
    topicId: 'topic-brachial-plexus',
    topicTitle: 'Brachial Plexus',
    front: 'What is the motor and sensory deficit of an ulnar nerve injury at the wrist (hook of hamate)?',
    back: 'Claw hand (digits 4 & 5). Loss of finger abduction/adduction (interossei) and hypothenar muscles. Sensory loss over palmar and dorsal aspects of medial 1.5 digits.',
    highYieldFact: 'Cyclists who press palms against handlebars can develop ulnar neuropathy at Guyon canal.',
    repetitions: 2,
    rating: 'medium'
  },
  {
    id: 'fc-3',
    userId: 'system',
    subjectId: 'subj-physiology',
    subjectName: 'Physiology',
    topicId: 'topic-renal-countercurrent',
    topicTitle: 'Renal Physiology',
    front: 'Where in the nephron does Parathyroid Hormone (PTH) promote calcium reabsorption, and via which transporter?',
    back: 'Distal Convoluted Tubule (DCT). Stimulates TRPV5 apical calcium channels and basolateral Na+/Ca2+ exchangers (NCX1).',
    highYieldFact: 'PTH also simultaneously inhibits Na+/phosphate cotransport in the proximal tubule ("phosphate trashing").',
    repetitions: 4,
    rating: 'easy'
  },
  {
    id: 'fc-4',
    userId: 'system',
    subjectId: 'subj-biochemistry',
    subjectName: 'Medical Biochemistry',
    topicId: 'topic-glycolysis-tca',
    topicTitle: 'Carbohydrate Metabolism',
    front: 'Which enzyme catalyzes the only substrate-level phosphorylation step inside the Citric Acid Cycle (TCA)?',
    back: 'Succinyl-CoA Synthetase (Succinate Thiokinase). Converts Succinyl-CoA + GDP + Pi into Succinate + GTP + CoA-SH.',
    highYieldFact: 'Generates GTP directly, which can interconvert with ATP via nucleoside diphosphate kinase.',
    repetitions: 1,
    rating: 'hard'
  }
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  // =========================================================================
  // XP MILESTONES
  // =========================================================================
  {
    id: 'ach-xp-500',
    title: 'Initiate Scholar',
    description: 'Reach 500 total XP through preclinical practice and topic study.',
    icon: 'Sparkles',
    category: 'xp',
    xpReward: 50,
    unlocked: true,
    unlockedAt: '2026-09-15',
    maxProgress: 500,
    tier: 'bronze',
    badgeColor: 'from-amber-500 to-orange-400',
    lore: 'The journey of a thousand clinical diagnoses begins with foundational comprehension.'
  },
  {
    id: 'ach-xp-1000',
    title: 'Clinical Cadet',
    description: 'Accumulate 1,000 XP in validated learning activities and board quizzes.',
    icon: 'ShieldCheck',
    category: 'xp',
    xpReward: 100,
    unlocked: true,
    unlockedAt: '2026-09-22',
    maxProgress: 1000,
    tier: 'bronze',
    badgeColor: 'from-teal-500 to-emerald-400',
    lore: 'Demonstrating steady preclinical competence across primary disciplines.'
  },
  {
    id: 'ach-xp-2500',
    title: 'Ward Rounds Master',
    description: 'Cross the 2,500 XP threshold across preclinical subjects.',
    icon: 'Stethoscope',
    category: 'xp',
    xpReward: 250,
    unlocked: false,
    maxProgress: 2500,
    tier: 'silver',
    badgeColor: 'from-blue-600 to-cyan-400',
    lore: 'Your clinical reasoning is sharpening, bridging basic sciences with disease presentations.'
  },
  {
    id: 'ach-xp-5000',
    title: 'MedicStrong Scholar',
    description: 'Achieve 5,000 XP in comprehensive medical board mastery.',
    icon: 'Crown',
    category: 'xp',
    xpReward: 500,
    unlocked: false,
    maxProgress: 5000,
    tier: 'gold',
    badgeColor: 'from-amber-400 to-yellow-500',
    lore: 'Preclinical excellence recognized among the top echelon of medical students.'
  },
  {
    id: 'ach-xp-10000',
    title: 'Chief Medical Resident',
    description: 'Surpass 10,000 XP through sustained diagnostics and question mastery.',
    icon: 'Award',
    category: 'xp',
    xpReward: 1000,
    unlocked: false,
    maxProgress: 10000,
    tier: 'gold',
    badgeColor: 'from-purple-600 to-indigo-500',
    lore: 'Encyclopedic preclinical recall coupled with rapid-fire problem-solving instincts.'
  },
  {
    id: 'ach-xp-20000',
    title: 'Distinguished Attending',
    description: 'Cross 20,000 XP: The highest tier of preclinical erudition.',
    icon: 'Flame',
    category: 'xp',
    xpReward: 2000,
    unlocked: false,
    maxProgress: 20000,
    tier: 'diamond',
    badgeColor: 'from-rose-500 via-purple-600 to-teal-400',
    lore: 'A master of preclinical medicine who inspires and guides future physicians.'
  },

  // =========================================================================
  // SUBJECT MODULE COMPLETION BADGES
  // =========================================================================
  {
    id: 'ach-module-anatomy',
    title: "Gray's Anatomist",
    description: 'Complete all topics in the Anatomy subject module.',
    icon: 'Activity',
    category: 'module',
    subjectId: 'subj-anatomy',
    xpReward: 300,
    unlocked: false,
    tier: 'gold',
    badgeColor: 'from-blue-600 to-cyan-500',
    lore: 'Master of human topographical structures, fascial planes, and neurovascular courses.'
  },
  {
    id: 'ach-module-physiology',
    title: 'Guyton & Hall Physiologist',
    description: 'Complete all topics in the Physiology subject module.',
    icon: 'HeartPulse',
    category: 'module',
    subjectId: 'subj-physiology',
    xpReward: 300,
    unlocked: false,
    tier: 'gold',
    badgeColor: 'from-emerald-600 to-teal-500',
    lore: 'Master of homeostatic feedback loops, tubular transport, and cardiovascular hemodynamics.'
  },
  {
    id: 'ach-module-biochemistry',
    title: "Harper's Biochemist",
    description: 'Complete all topics in the Medical Biochemistry subject module.',
    icon: 'FlaskConical',
    category: 'module',
    subjectId: 'subj-biochemistry',
    xpReward: 300,
    unlocked: false,
    tier: 'gold',
    badgeColor: 'from-amber-600 to-yellow-500',
    lore: 'Master of metabolic pathways, rate-limiting enzymes, cofactors, and bioenergetics.'
  },
  {
    id: 'ach-module-pharmacology',
    title: 'Katzung Pharmacologist',
    description: 'Complete all topics in the Pharmacology subject module.',
    icon: 'Pill',
    category: 'module',
    subjectId: 'subj-pharmacology',
    xpReward: 300,
    unlocked: false,
    tier: 'gold',
    badgeColor: 'from-purple-600 to-indigo-500',
    lore: 'Master of drug-receptor mechanics, second messenger cascades, toxidromes, and antidotes.'
  },
  {
    id: 'ach-module-pathology',
    title: 'Robbins Pathologist',
    description: 'Complete all topics in the Pathology subject module.',
    icon: 'Layers',
    category: 'module',
    subjectId: 'subj-pathology',
    xpReward: 300,
    unlocked: false,
    tier: 'gold',
    badgeColor: 'from-rose-600 to-pink-500',
    lore: 'Master of morphological tissue injury, necrosis hallmarks, and disease mechanisms.'
  },
  {
    id: 'ach-module-histology',
    title: 'Junqueira Histologist',
    description: 'Complete all topics in the Histology subject module.',
    icon: 'Eye',
    category: 'module',
    subjectId: 'subj-histology',
    xpReward: 300,
    unlocked: false,
    tier: 'gold',
    badgeColor: 'from-teal-600 to-emerald-500',
    lore: 'Master of microscopic tissue architecture, junctional complexes, and epithelial linings.'
  },
  {
    id: 'ach-module-all',
    title: 'Preclinical Polymath',
    description: 'Master every single subject module in the MedicStrong preclinical curriculum.',
    icon: 'Trophy',
    category: 'module',
    xpReward: 1000,
    unlocked: false,
    tier: 'diamond',
    badgeColor: 'from-slate-900 via-teal-600 to-amber-500',
    lore: 'Complete multi-disciplinary preclinical mastery across all six core basic sciences.'
  },

  // =========================================================================
  // CONSISTENT LEARNING & HABIT BADGES
  // =========================================================================
  {
    id: 'ach-streak-3',
    title: 'Tri-Day Commitment',
    description: 'Maintain a continuous 3-day study streak.',
    icon: 'Flame',
    category: 'streak',
    xpReward: 75,
    unlocked: true,
    unlockedAt: '2026-09-23',
    maxProgress: 3,
    tier: 'bronze',
    badgeColor: 'from-orange-500 to-amber-400',
    lore: 'Habit formation in motion: Three consecutive days of preclinical engagement.'
  },
  {
    id: 'ach-streak-7',
    title: '7-Day Synapse',
    description: 'Maintain a continuous 7-day study streak.',
    icon: 'Flame',
    category: 'streak',
    xpReward: 150,
    unlocked: true,
    unlockedAt: '2026-09-27',
    maxProgress: 7,
    tier: 'silver',
    badgeColor: 'from-amber-500 to-red-500',
    lore: 'Neuroplasticity solidified: One unbroken week of active medical recall.'
  },
  {
    id: 'ach-streak-14',
    title: 'Fortnight of Fortitude',
    description: 'Maintain a 14-day study streak without pause.',
    icon: 'Zap',
    category: 'streak',
    xpReward: 300,
    unlocked: true,
    unlockedAt: '2026-10-04',
    maxProgress: 14,
    tier: 'silver',
    badgeColor: 'from-yellow-400 to-orange-600',
    lore: 'Fourteen straight days of deliberate practice shaping clinical intuition.'
  },
  {
    id: 'ach-streak-30',
    title: 'Monthly Consistency Master',
    description: 'Maintain a continuous 30-day medical study streak.',
    icon: 'Crown',
    category: 'streak',
    xpReward: 600,
    unlocked: false,
    maxProgress: 30,
    tier: 'gold',
    badgeColor: 'from-teal-500 to-blue-600',
    lore: 'A full month of relentless consistency—the true hallmark of a top percentile student.'
  },
  {
    id: 'ach-focus-pomodoro',
    title: 'Deep Work Healer',
    description: 'Complete a full 25-minute Pomodoro focus study session.',
    icon: 'Clock',
    category: 'streak',
    xpReward: 100,
    unlocked: false,
    maxProgress: 1,
    tier: 'bronze',
    badgeColor: 'from-rose-500 to-amber-500',
    lore: 'Unbroken, distraction-free concentration is the highest leverage study skill in medical school.'
  },
  {
    id: 'ach-first-quiz',
    title: 'First Diagnosis',
    description: 'Complete your first preclinical quiz attempt.',
    icon: 'Award',
    category: 'quiz',
    xpReward: 50,
    unlocked: true,
    unlockedAt: '2026-09-20',
    maxProgress: 1,
    tier: 'bronze',
    badgeColor: 'from-teal-500 to-cyan-500',
    lore: 'Stepping into the clinic: Your initial diagnostic inquiry recorded.'
  },
  {
    id: 'ach-quiz-veteran',
    title: 'Diagnostic Veteran',
    description: 'Complete 25 preclinical quizzes across board subjects.',
    icon: 'CheckCircle',
    category: 'quiz',
    xpReward: 250,
    unlocked: false,
    maxProgress: 25,
    tier: 'silver',
    badgeColor: 'from-indigo-500 to-teal-500',
    lore: 'Hundreds of vignettes analyzed, forging sharp pattern-recognition instincts.'
  },
  {
    id: 'ach-perfect-score',
    title: 'Flawless Rounds',
    description: 'Attain 100% accuracy on a Difficult-tier quiz.',
    icon: 'Sparkles',
    category: 'quiz',
    xpReward: 200,
    unlocked: true,
    unlockedAt: '2026-10-02',
    tier: 'gold',
    badgeColor: 'from-amber-400 to-yellow-500',
    lore: 'Flawless diagnostic precision under challenging board-style examination.'
  },
  {
    id: 'ach-host-quiz',
    title: 'Grand Rounds Host',
    description: 'Create and host a Live Quiz competition room for peers.',
    icon: 'Radio',
    category: 'competition',
    xpReward: 150,
    unlocked: true,
    unlockedAt: '2026-10-01',
    tier: 'bronze',
    badgeColor: 'from-teal-500 to-emerald-500',
    lore: 'Teaching and testing peers—the classic medical aphorism: See one, do one, teach one.'
  }
];
