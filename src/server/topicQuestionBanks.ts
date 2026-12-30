import type { Question } from '../types/index.ts';

export const COMPREHENSIVE_TOPIC_QUESTIONS: Question[] = [
  // =========================================================================
  // 1. HEAD & NECK, CAVERNOUS SINUS & CRANIAL NERVES (topic-head-neck)
  // =========================================================================
  {
    id: 'q-hn-1',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck',
    topicTitle: 'Cranial Nerves & Cavernous Sinus',
    title: 'Septic Cavernous Sinus Thrombosis Nerve Vulnerability',
    type: 'clinical_vignette',
    question: 'A 26-year-old medical student develops a furuncle over the bridge of her nose that she attempts to squeeze. Two days later, she presents to the ED with severe bilateral periorbital edema, chemosis, high fever, and proptosis. Physical examination reveals an inability to abduct her left eye on lateral gaze. Which nerve is earliest and most severely affected in cavernous sinus thrombosis due to its free-floating course in the center of the venous lumen?',
    options: [
      'Abducens nerve (CN VI)',
      'Oculomotor nerve (CN III)',
      'Trochlear nerve (CN IV)',
      'Ophthalmic division of trigeminal (CN V1)'
    ],
    correctAnswerIndex: 0,
    explanation: 'The abducens nerve (CN VI) is the only cranial nerve that courses directly through the venous lumen of the cavernous sinus adjacent to the internal carotid artery (ICA). In contrast, CN III, IV, V1, and V2 are shielded within the fibrous lateral dural wall. Therefore, CN VI is the first nerve compressed by septic cavernous sinus thrombosis, causing lateral rectus palsy.',
    clinicalPearl: 'Cavernous sinus contents: CN VI and Internal Carotid Artery are inside the sinus lumen; CN III, IV, V1, V2 are embedded in the lateral wall. CN V3 DOES NOT enter the sinus.',
    difficulty: 'hard',
    isOfficial: true,
    diagramId: 'diagram-cavernous-sinus'
  },
  {
    id: 'q-hn-2',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck',
    topicTitle: 'Cranial Nerves & Cavernous Sinus',
    title: 'Skull Base Foramen for Mandibular Nerve (V3)',
    type: 'mcq',
    question: 'A 45-year-old woman undergoes a percutaneous radiofrequency ablation for severe refractory trigeminal neuralgia involving her lower jaw and chin. Through which skull base foramen must the needle be advanced to target the mandibular nerve (CN V3) as it exits the middle cranial fossa?',
    options: [
      'Foramen Ovale',
      'Foramen Rotundum',
      'Superior Orbital Fissure',
      'Jugular Foramen'
    ],
    correctAnswerIndex: 0,
    explanation: 'The mandibular division of the trigeminal nerve (CN V3) exits the middle cranial fossa via the Foramen Ovale ("Ovale = V3"). The maxillary division (CN V2) exits via Foramen Rotundum ("Rotundum = V2"), and the ophthalmic division (CN V1) passes through the Superior Orbital Fissure ("Standing Room Only": S-R-O for V1-V2-V3).',
    clinicalPearl: 'Mnemonic: "Standing Room Only" → Superior orbital fissure (V1), foramen Rotundum (V2), foramen Ovale (V3).',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-hn-3',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck',
    topicTitle: 'Cranial Nerves & Cavernous Sinus',
    title: 'Trochlear Nerve (CN IV) Deficit on Stairs',
    type: 'clinical_vignette',
    question: 'A 52-year-old man presents complaining of vertical diplopia that is most prominent when walking down stairs or reading books. On examination, he tilts his head toward his left shoulder to compensate for diplopia in his right eye. Which muscle and cranial nerve are compromised?',
    options: [
      'Right Superior Oblique muscle innervated by CN IV (Trochlear nerve)',
      'Right Inferior Rectus muscle innervated by CN III (Oculomotor nerve)',
      'Left Lateral Rectus muscle innervated by CN VI (Abducens nerve)',
      'Right Superior Rectus muscle innervated by CN III (Oculomotor nerve)'
    ],
    correctAnswerIndex: 0,
    explanation: 'The superior oblique muscle intorts, depresses, and abducts the eye. Its primary downward action occurs when the eye is adducted (looking down and in, as when reading or descending stairs). Trochlear nerve (CN IV) palsy causes vertical diplopia when looking down. Patients characteristically tilt their head away from the affected side (to the contralateral shoulder) to compensate for loss of intorsion.',
    clinicalPearl: 'CN IV is the only cranial nerve that exits from the dorsal (posterior) surface of the brainstem and has the longest intracranial course.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-hn-4',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck',
    topicTitle: 'Cranial Nerves & Cavernous Sinus',
    title: 'Bell Palsy vs Central UMN Facial Stroke',
    type: 'clinical_vignette',
    question: 'A 38-year-old pregnant woman awakens with sudden right-sided facial weakness. On examination, she is unable to close her right eye, cannot wrinkle her right forehead, and has right facial droop and hyperacusis. In contrast to a central UMN cortical stroke, why does a peripheral lesion of CN VII affect the forehead?',
    options: [
      'The upper motor neurons to the forehead receive bilateral cortical innervation; peripheral CN VII lesions paralyze all ipsilateral upper and lower facial muscles',
      'The forehead is innervated by CN V1, which is compressed concurrently with CN VII in the parotid gland',
      'Upper facial muscles are supplied solely by contralateral cerebral cortex pathways',
      'Stapedius muscle paralysis selectively recruits contralateral facial motor fibers'
    ],
    correctAnswerIndex: 0,
    explanation: 'The forehead receives bilateral cortical UMN innervation. Therefore, an upper motor neuron stroke spares the forehead (the contralateral cortex continues to innervate the forehead). A lower motor neuron lesion of the facial nerve (CN VII, as in Bell Palsy) destroys the final common pathway to all ipsilateral facial muscles, paralyzing both the upper and lower face (including forehead wrinkling and eye closure).',
    clinicalPearl: 'Stroke spares the forehead (bilateral UMN supply). Bell\'s Palsy paralyzes the entire half of the face including the forehead.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-hn-5',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck',
    topicTitle: 'Cranial Nerves & Cavernous Sinus',
    title: 'Jugular Foramen Syndrome (Vernet Syndrome)',
    type: 'mcq',
    question: 'A glomus jugulare tumor expanding through the jugular foramen of the posterior cranial fossa will compress which triad of cranial nerves?',
    options: [
      'CN IX (Glossopharyngeal), CN X (Vagus), and CN XI (Accessory)',
      'CN VII (Facial), CN VIII (Vestibulocochlear), and CN IX (Glossopharyngeal)',
      'CN X (Vagus), CN XI (Accessory), and CN XII (Hypoglossal)',
      'CN III (Oculomotor), CN IV (Trochlear), and CN VI (Abducens)'
    ],
    correctAnswerIndex: 0,
    explanation: 'The jugular foramen transmits CN IX (glossopharyngeal), CN X (vagus), CN XI (accessory), and the internal jugular vein. Compression here (Jugular Foramen / Vernet Syndrome) causes loss of gag reflex (CN IX/X), dysphagia, vocal cord paralysis/hoarseness (CN X), and weakness of sternocleidomastoid and trapezius muscles (CN XI). CN XII exits separately via the hypoglossal canal.',
    clinicalPearl: 'Jugular foramen transmits CN IX, X, XI and internal jugular vein. Hypoglossal canal transmits CN XII separately.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-hn-6',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck',
    topicTitle: 'Cranial Nerves & Cavernous Sinus',
    title: 'Afferent Limb of the Corneal Reflex',
    type: 'short_answer',
    question: 'When a sterile wisp of cotton gently touches the cornea of the eye, which cranial nerve carries the sensory (afferent) limb of the corneal blink reflex?',
    shortAnswerKeywords: ['cn v1', 'v1', 'ophthalmic', 'trigeminal', 'nasociliary', 'cn v'],
    modelAnswer: 'Ophthalmic division of the Trigeminal nerve (CN V1), specifically the nasociliary branch.',
    explanation: 'The corneal reflex afferent sensory limb is mediated by CN V1 (ophthalmic division of the trigeminal nerve). The efferent motor limb is mediated bilaterally by the temporal and zygomatic branches of the Facial nerve (CN VII), innervating the orbicularis oculi muscles to produce blinking.',
    clinicalPearl: 'Corneal reflex: Afferent = CN V1; Efferent = CN VII (bilateral orbicularis oculi contraction).',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-hn-7',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck',
    topicTitle: 'Cranial Nerves & Cavernous Sinus',
    title: 'Carotid-Cavernous Fistula Diagnostic Sign',
    type: 'short_answer',
    question: 'What distinctive bedside physical examination finding, heard over the orbit with a stethoscope, indicates a traumatic high-flow carotid-cavernous sinus fistula?',
    shortAnswerKeywords: ['ocular bruit', 'bruit', 'pulsatile proptosis', 'orbital bruit'],
    modelAnswer: 'Pulsatile ocular/orbital bruit (accompanied by pulsatile proptosis).',
    explanation: 'Rupture of the intracavernous internal carotid artery into the cavernous sinus creates a direct arteriovenous communication. High arterial pressures cause retrograde engorgement of ophthalmic veins, producing pulsatile exophthalmos, chemosis, and a classic systolic ocular bruit audible with a stethoscope over the closed eyelid.',
    clinicalPearl: 'Pulsatile exophthalmos + orbital bruit after skull base trauma = Carotid-cavernous fistula.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-hn-8',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck',
    topicTitle: 'Cranial Nerves & Cavernous Sinus',
    title: 'Clinical Case Essay: Cavernous Sinus Apex Anatomy and Pathology',
    type: 'essay',
    question: 'A 60-year-old male with poorly controlled diabetes presents with right ophthalmoplegia, right facial numbness, and diplopia. MRI shows a mass compressing the superior orbital fissure and apex of the cavernous sinus.\n\n1. Enumerate the four cranial nerves passing through the superior orbital fissure.\n2. Detail the exact anatomical relationship of the internal carotid artery and abducens nerve inside the cavernous sinus.\n3. Explain why a lesion of the cavernous sinus produces Horner syndrome in addition to cranial neuropathies.',
    modelAnswer: '1. Superior Orbital Fissure Nerves: CN III (Oculomotor), CN IV (Trochlear), CN V1 (Ophthalmic division of Trigeminal with frontal, lacrimal, nasociliary branches), and CN VI (Abducens).\n\n2. Internal Carotid Artery & CN VI Relations: The internal carotid artery (siphon portion) courses through the center of the cavernous sinus venous channels. The Abducens nerve (CN VI) runs inferolateral to the artery, directly bathed in the venous blood of the sinus lumen, making it vulnerable to aneurysms or thrombophlebitis.\n\n3. Horner Syndrome Mechanism: Postganglionic sympathetic fibers from the superior cervical ganglion ascend as a carotid plexus surrounding the internal carotid artery within the cavernous sinus before hitchhiking on CN V1 to the dilator pupillae and superior tarsal (Müller) muscle. Compression inside the sinus destroys these sympathetic fibers, causing miosis and partial ptosis.',
    essayRubric: [
      { criteria: 'Correctly identifies CN III, IV, V1, VI through superior orbital fissure', points: 3 },
      { criteria: 'Describes intracavernous position of ICA and CN VI in the sinus lumen', points: 4 },
      { criteria: 'Explains the sympathetic plexus wrapping around the ICA causing Horner syndrome', points: 3 }
    ],
    explanation: 'The cavernous sinus contains the internal carotid artery and CN VI within its venous lumen, with CN III, IV, V1, V2 in its lateral wall. Lesions affecting the apex also disrupt pericarotid sympathetic plexus fibers, producing an ipsilateral Horner syndrome.',
    clinicalPearl: 'Cavernous sinus apex syndrome produces ophthalmoplegia (CN III, IV, VI), facial sensory loss (V1, V2), and Horner syndrome (sympathetics).',
    difficulty: 'difficult',
    isOfficial: true
  },

  // =========================================================================
  // 2. LOWER LIMB ANATOMY, LUMBAR PLEXUS & PELVIC FLOOR (topic-lower-limb)
  // =========================================================================
  {
    id: 'q-ll-1',
    subjectId: 'subj-anatomy',
    topicId: 'topic-lower-limb',
    topicTitle: 'Lower Limb Anatomy, Lumbar Plexus & Pelvic Floor',
    title: 'Common Fibular (Peroneal) Nerve Fracture Deficit',
    type: 'clinical_vignette',
    question: 'A 19-year-old soccer player sustains a direct tackle to the lateral aspect of his right knee, resulting in a fracture of the fibular neck. On physical examination, he has "foot drop" and is unable to dorsiflex or evert his right foot. Sensation is lost over the dorsum of the foot and lateral leg. Which nerve has been lacerated?',
    options: [
      'Common fibular (peroneal) nerve',
      'Tibial nerve',
      'Femoral nerve',
      'Obturator nerve'
    ],
    correctAnswerIndex: 0,
    explanation: 'The common fibular (peroneal) nerve wraps superficially around the lateral aspect of the neck of the fibula, making it the most frequently injured nerve in the lower extremity. Injury causes paralysis of the anterior compartment (deep fibular nerve: tibialis anterior → loss of dorsiflexion = foot drop) and lateral compartment (superficial fibular nerve: fibularis longus/brevis → loss of eversion), producing an equinovarus foot and high-steppage gait.',
    clinicalPearl: 'Mnemonic: "PED" = Peroneal Everts and Dorsiflexes, foot drops if injured; "TIP" = Tibial Inverts and Plantarflexes, cannot stand on TIPtoes if injured.',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-ll-2',
    subjectId: 'subj-anatomy',
    topicId: 'topic-lower-limb',
    topicTitle: 'Lower Limb Anatomy, Lumbar Plexus & Pelvic Floor',
    title: 'Trendelenburg Sign & Superior Gluteal Nerve',
    type: 'clinical_vignette',
    question: 'A 68-year-old woman presents 6 months after total hip replacement surgery with an abnormal gait. When she lifts her left foot off the ground while standing on her right leg, her left pelvis sags downward (positive Trendelenburg test). Which nerve was damaged during the hip arthroplasty, and which muscle is paralyzed?',
    options: [
      'Right Superior Gluteal nerve; Gluteus medius and minimus',
      'Left Inferior Gluteal nerve; Gluteus maximus',
      'Right Obturator nerve; Adductor magnus',
      'Left Femoral nerve; Iliopsoas'
    ],
    correctAnswerIndex: 0,
    explanation: 'The gluteus medius and gluteus minimus are innervated by the superior gluteal nerve (L4-S1). During single-leg stance, they contract to abduct the supported hip and keep the contralateral unsupported pelvis level. Injury to the right superior gluteal nerve weakens right gluteus medius/minimus, causing the opposite (left) pelvis to drop when standing on the right leg (Positive Right Trendelenburg Sign).',
    clinicalPearl: 'Trendelenburg sign: Pelvis drops on the side OPPOSITE the nerve lesion (stance leg has the weak gluteus medius/superior gluteal nerve lesion).',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-ll-3',
    subjectId: 'subj-anatomy',
    topicId: 'topic-lower-limb',
    topicTitle: 'Lower Limb Anatomy, Lumbar Plexus & Pelvic Floor',
    title: 'Femoral Triangle Lateral to Medial Contents',
    type: 'mcq',
    question: 'In the femoral triangle beneath the inguinal ligament, what is the anatomical relationship of structures from lateral to medial?',
    options: [
      'Femoral Nerve, Femoral Artery, Femoral Vein, Empty space (Femoral canal), Lymphatics (NAVEL)',
      'Femoral Vein, Femoral Artery, Femoral Nerve, Lymphatics',
      'Femoral Artery, Femoral Nerve, Femoral Vein, Canal',
      'Lymphatics, Femoral Vein, Femoral Artery, Femoral Nerve'
    ],
    correctAnswerIndex: 0,
    explanation: 'From lateral to medial, the contents of the femoral triangle are: Femoral Nerve, Femoral Artery, Femoral Vein, Empty space (femoral canal containing deep inguinal lymph node of Cloquet), Lymphatics. This is remembered by the classic mnemonic NAVEL.',
    clinicalPearl: 'Mnemonic: Lateral to Medial = NAVEL (Nerve, Artery, Vein, Empty space, Lymphatics). Femoral hernia protrudes into the femoral canal (medial to femoral vein).',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-ll-4',
    subjectId: 'subj-anatomy',
    topicId: 'topic-lower-limb',
    topicTitle: 'Lower Limb Anatomy, Lumbar Plexus & Pelvic Floor',
    title: 'Obturator Nerve Canal Injury Deficit',
    type: 'clinical_vignette',
    question: 'A 42-year-old woman sustains an anterior pelvic ring fracture involving the pubic rami. On examination, she is unable to adduct her right thigh against resistance and has sensory loss over the medial aspect of the middle thigh. Which nerve traverses the obturator canal to innervate these structures?',
    options: [
      'Obturator nerve (L2-L4)',
      'Femoral nerve (L2-L4)',
      'Genitofemoral nerve (L1-L2)',
      'Lateral femoral cutaneous nerve (L2-L3)'
    ],
    correctAnswerIndex: 0,
    explanation: 'The obturator nerve arises from the anterior divisions of the ventral rami of L2-L4 in the lumbar plexus. It passes through the obturator canal in the pelvis to enter the medial compartment of the thigh, where it innervates the adductor longus, adductor brevis, gracilis, and obturator externus, providing sensory innervation to the medial thigh.',
    clinicalPearl: 'Pelvic fracture or anterior hip surgery with loss of thigh adduction = Obturator nerve injury.',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-ll-5',
    subjectId: 'subj-anatomy',
    topicId: 'topic-lower-limb',
    topicTitle: 'Lower Limb Anatomy, Lumbar Plexus & Pelvic Floor',
    title: 'Pudendal Nerve Block Anatomical Landmark',
    type: 'short_answer',
    question: 'During vaginal delivery, an obstetrician palpates which bony landmark transvaginally to guide needle placement for a pudendal nerve block?',
    shortAnswerKeywords: ['ischial spine', 'spine of the ischium', 'sacrospinous ligament'],
    modelAnswer: 'Ischial spine (near the sacrospinous ligament).',
    explanation: 'The pudendal nerve (S2-S4) exits the pelvis via the greater sciatic foramen, hooks around the ischial spine and sacrospinous ligament, and re-enters the perineum through the lesser sciatic foramen into Alcock\'s pudendal canal. Palpation of the ischial spine provides the direct landmark for infiltration.',
    clinicalPearl: 'Pudendal nerve block landmark = Ischial spine. Anesthetizes perineum and external genitalia for episiotomy.',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-ll-6',
    subjectId: 'subj-anatomy',
    topicId: 'topic-lower-limb',
    topicTitle: 'Lower Limb Anatomy, Lumbar Plexus & Pelvic Floor',
    title: 'Anterior Cruciate Ligament (ACL) Lachman Test',
    type: 'mcq',
    question: 'During a pivot-and-deceleration move in a basketball game, a player feels a loud "pop" in his knee followed by immediate hemarthrosis. On examination with the knee flexed at 30 degrees, anterior translation of the tibia with a soft endpoint is demonstrated (positive Lachman test). What ligament is torn and where does it attach to the femur?',
    options: [
      'Anterior Cruciate Ligament (ACL); attaches to lateral femoral condyle',
      'Posterior Cruciate Ligament (PCL); attaches to lateral femoral condyle',
      'Medial Collateral Ligament (MCL); attaches to medial tibial condyle',
      'Lateral Collateral Ligament (LCL); attaches to fibular head'
    ],
    correctAnswerIndex: 0,
    explanation: 'The ACL prevents anterior displacement of the tibia relative to the femur. It originates from the anterior intercondylar area of the tibia and inserts into the medial aspect of the lateral femoral condyle (mnemonic: LAMP - Lateral condyle = ACL, Medial condyle = PCL). Lachman test is the most sensitive physical exam test for ACL rupture.',
    clinicalPearl: 'Mnemonic: "LAMP" → Lateral condyle gets ACL; Medial condyle gets PCL.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-ll-7',
    subjectId: 'subj-anatomy',
    topicId: 'topic-lower-limb',
    topicTitle: 'Lower Limb Anatomy, Lumbar Plexus & Pelvic Floor',
    title: 'Safe Quadrant for Intramuscular Gluteal Injections',
    type: 'short_answer',
    question: 'To avoid iatrogenic injury to the large sciatic nerve, in which specific quadrant of the buttock should intramuscular gluteal injections be administered?',
    shortAnswerKeywords: ['upper outer', 'superolateral', 'upper lateral', 'outer upper'],
    modelAnswer: 'Upper outer (superolateral) quadrant.',
    explanation: 'The sciatic nerve exits the greater sciatic foramen inferior to the piriformis muscle and descends through the inferomedial and inferolateral quadrants of the gluteal region. Injections are restricted to the upper outer (superolateral) quadrant (or ventrogluteal site) where only gluteus medius is pierced, safe from the sciatic nerve.',
    clinicalPearl: 'Gluteal injection rule: Upper outer quadrant only! Injections in medial quadrants risk permanent foot drop and sciatic nerve palsy.',
    difficulty: 'simple',
    isOfficial: true
  },

  // =========================================================================
  // 3. CARDIAC CYCLE, HEMODYNAMICS & ECG (topic-cardiac-electrophys)
  // =========================================================================
  {
    id: 'q-ep-1',
    subjectId: 'subj-physiology',
    topicId: 'topic-cardiac-electrophys',
    topicTitle: 'Cardiac Cycle, Hemodynamics & ECG Electrophysiology',
    title: 'Ventricular Action Potential Phase 0 Ion Channel',
    type: 'mcq',
    question: 'In human ventricular myocytes and His-Purkinje tissue, which ionic current is responsible for the rapid, steep depolarization seen in Phase 0 of the action potential?',
    options: [
      'Inward sodium current (INa) through voltage-gated fast Na+ channels',
      'Inward calcium current (ICa-L) through L-type voltage-gated Ca2+ channels',
      'Outward potassium current (IKr) through delayed rectifier K+ channels',
      'Hyperpolarization-activated funny current (If) carrying sodium'
    ],
    correctAnswerIndex: 0,
    explanation: 'Phase 0 of the ventricular action potential is characterized by rapid upstroke depolarization driven by the massive opening of fast voltage-gated Na+ channels (INa). This is distinct from nodal pacemaker tissue (SA/AV node), where Phase 0 upstroke is slower and driven by L-type Ca2+ channels (ICa-L).',
    clinicalPearl: 'Ventricular Phase 0 = fast Na+ influx (blocked by Class I antiarrhythmics). Nodal Phase 0 = slow Ca2+ influx (blocked by Class IV verapamil/diltiazem).',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-ep-2',
    subjectId: 'subj-physiology',
    topicId: 'topic-cardiac-electrophys',
    topicTitle: 'Cardiac Cycle, Hemodynamics & ECG Electrophysiology',
    title: 'SA Node Phase 4 Pacemaker Potential Current',
    type: 'mcq',
    question: 'What unique membrane current, activated by membrane hyperpolarization at the end of repolarization, produces the spontaneous diastolic depolarization (automaticity) of the Sinoatrial (SA) node?',
    options: [
      'Funny current (If) carrying inward Na+ ions',
      'Outward delayed rectifier potassium current (IK)',
      'Transient outward potassium current (Ito)',
      'Sarcoplasmic ryanodine receptor calcium spark'
    ],
    correctAnswerIndex: 0,
    explanation: 'SA nodal automaticity is driven by Phase 4 spontaneous diastolic depolarization. As the membrane repolarizes to -65 mV, hyperpolarization-activated cyclic nucleotide-gated (HCN) channels open, generating the "funny current" (If), a slow inward Na+ current. Ivabradine selectively blocks this channel to reduce heart rate without affecting contractility.',
    clinicalPearl: 'Funny current (If) produces pacemaker automaticity. Selectively blocked by Ivabradine in heart failure and angina.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-ep-3',
    subjectId: 'subj-physiology',
    topicId: 'topic-cardiac-electrophys',
    topicTitle: 'Cardiac Cycle, Hemodynamics & ECG Electrophysiology',
    title: 'Wiggers Diagram: Mitral Valve Closure Timing',
    type: 'mcq',
    question: 'On the classic Wiggers diagram of the cardiac cycle, at which precise hemodynamic event does the Mitral valve snap shut, generating the First Heart Sound (S1)?',
    options: [
      'When left ventricular pressure exceeds left atrial pressure at the onset of isovolumetric contraction',
      'When aortic pressure exceeds left ventricular pressure at the onset of isovolumetric relaxation',
      'At peak ventricular systolic pressure during rapid ejection',
      'During passive ventricular filling after the v-wave'
    ],
    correctAnswerIndex: 0,
    explanation: 'The first heart sound (S1) is caused by the closure of the atrioventricular valves (Mitral and Tricuspid). This occurs at the very beginning of ventricular systole, when left ventricular pressure rises above left atrial pressure, pushing the mitral leaflets closed and initiating Isovolumetric Contraction (ventricle contracts with all valves closed).',
    clinicalPearl: 'S1 = Mitral & Tricuspid valve closure (onset of isovolumetric contraction). S2 = Aortic & Pulmonic valve closure (onset of isovolumetric relaxation).',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-ep-4',
    subjectId: 'subj-physiology',
    topicId: 'topic-cardiac-electrophys',
    topicTitle: 'Cardiac Cycle, Hemodynamics & ECG Electrophysiology',
    title: 'Delta Wave in Wolff-Parkinson-White Syndrome',
    type: 'clinical_vignette',
    question: 'A 22-year-old athlete experiences recurrent episodes of sudden palpitations and lightheadedness. A baseline resting ECG reveals a PR interval of 90 ms (shortened), a slurred initial upstroke of the QRS complex (delta wave), and widened QRS. Which abnormal anatomical structure is responsible for this pre-excitation syndrome?',
    options: [
      'Accessory atrioventricular pathway (Bundle of Kent) bypassing the AV node',
      'Aberrant Purkinje fiber arborization in the left bundle branch',
      'Hypertrophy of the crista terminalis in the right atrium',
      'Congenital hypoplasia of the internodal Bachmann bundle'
    ],
    correctAnswerIndex: 0,
    explanation: 'Wolff-Parkinson-White (WPW) syndrome is caused by an accessory pathway (Bundle of Kent) that directly bridges the atria and ventricles, bypassing the normal rate-delaying AV node. Electrical impulses conduct rapidly down this bypass tract, initiating ventricular depolarization prematurely to produce a shortened PR interval (<120 ms) and a slurred QRS upstroke (delta wave).',
    clinicalPearl: 'WPW triad: Short PR interval, Delta wave (slurred QRS upstroke), and wide QRS. Do NOT give AV-nodal blockers (verapamil, beta-blockers) in WPW with atrial fibrillation!',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-ep-5',
    subjectId: 'subj-physiology',
    topicId: 'topic-cardiac-electrophys',
    topicTitle: 'Cardiac Cycle, Hemodynamics & ECG Electrophysiology',
    title: 'Phase 2 Plateau Ion Balance',
    type: 'short_answer',
    question: 'During Phase 2 (the plateau phase) of the ventricular myocardial action potential, which inward ion influx balances outward potassium efflux to sustain prolonged depolarization?',
    shortAnswerKeywords: ['calcium', 'ca2+', 'l-type calcium', 'ica-l'],
    modelAnswer: 'Inward Calcium influx (Ca2+ through L-type voltage-gated calcium channels).',
    explanation: 'Phase 2 plateau is unique to cardiac myocytes. It is maintained by an exact balance between inward Ca2+ current through slow L-type channels and outward K+ current through delayed rectifier channels. This prolonged plateau prevents tetanic contractions in the heart by ensuring a long refractory period.',
    clinicalPearl: 'Cardiac myocytes have a long refractory period (Phase 2 Ca2+ plateau) preventing tetanic contraction, allowing cyclical filling and pumping.',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-ep-6',
    subjectId: 'subj-physiology',
    topicId: 'topic-cardiac-electrophys',
    topicTitle: 'Cardiac Cycle, Hemodynamics & ECG Electrophysiology',
    title: 'Third-Degree (Complete) AV Block Definition',
    type: 'short_answer',
    question: 'On an electrocardiogram, when P waves and QRS complexes fire at regular but entirely independent, dissociated rates with no relationship between them, what grade of heart block is present?',
    shortAnswerKeywords: ['third degree', 'third-degree', 'complete av block', '3rd degree', 'complete heart block'],
    modelAnswer: 'Third-degree (Complete) Atrioventricular (AV) Block.',
    explanation: 'In 3rd-degree (complete) AV block, no atrial impulses conduct through the AV node to the ventricles. The atria beat at the SA node intrinsic rate (~75 bpm) while the ventricles are driven by a slow escape pacemaker (junctional ~40-50 bpm or ventricular ~30-40 bpm), producing AV dissociation.',
    clinicalPearl: '3rd-degree AV block = Complete AV dissociation (regular P-P intervals, regular R-R intervals, but P waves have NO relation to QRS).',
    difficulty: 'simple',
    isOfficial: true
  },

  // =========================================================================
  // 4. CARBOHYDRATE METABOLISM & GLYCOLYSIS (topic-glycolysis-tca)
  // =========================================================================
  {
    id: 'q-bio-1',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-glycolysis-tca',
    topicTitle: 'Carbohydrate Metabolism: Glycolysis & TCA Cycle',
    title: 'Committed Rate-Limiting Step of Glycolysis',
    type: 'mcq',
    question: 'Which enzyme catalyzes the primary committed, rate-limiting step of glycolysis, converting Fructose-6-phosphate to Fructose-1,6-bisphosphate while consuming one ATP molecule?',
    options: [
      'Phosphofructokinase-1 (PFK-1)',
      'Hexokinase',
      'Pyruvate kinase',
      'Glyceraldehyde-3-phosphate dehydrogenase'
    ],
    correctAnswerIndex: 0,
    explanation: 'Phosphofructokinase-1 (PFK-1) catalyzes the phosphorylation of Fructose-6-P to Fructose-1,6-bisP. It is the major committed, rate-limiting step of glycolysis. It is allosterically activated by AMP and Fructose-2,6-bisphosphate, and allosterically inhibited by ATP and Citrate.',
    clinicalPearl: 'PFK-1 is the rate-limiting enzyme of glycolysis. Potently activated by Fructose-2,6-bisphosphate (which is elevated in the fed state by insulin).',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-bio-2',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-glycolysis-tca',
    topicTitle: 'Carbohydrate Metabolism: Glycolysis & TCA Cycle',
    title: 'Pyruvate Dehydrogenase Cofactor Deficiency (Wernicke Encephalopathy)',
    type: 'clinical_vignette',
    question: 'A 54-year-old chronic alcohol-dependent man is brought to the hospital with confusion, horizontal nystagmus, bilateral sixth nerve palsies, and an ataxic wide-based gait (Wernicke encephalopathy). If he is given intravenous glucose before vitamin supplementation, severe lactic acidosis can be triggered. Which cofactor is required by Pyruvate Dehydrogenase and Alpha-Ketoglutarate Dehydrogenase?',
    options: [
      'Thiamine pyrophosphate (Vitamin B1)',
      'Pyridoxal phosphate (Vitamin B6)',
      'Niacin (Vitamin B3)',
      'Cobalamin (Vitamin B12)'
    ],
    correctAnswerIndex: 0,
    explanation: 'Pyruvate dehydrogenase (PDH), alpha-ketoglutarate dehydrogenase, and branched-chain alpha-ketoacid dehydrogenase require five cofactors: Thiamine pyrophosphate (B1), Lipoic acid, Coenzyme A (B5), FAD (B2), and NAD+ (B3) (mnemonic: "Tender Loving Care For Nancy"). In thiamine deficiency, glucose infusion drives pyruvate accumulation that cannot enter the TCA cycle, converting to lactic acid via LDH.',
    clinicalPearl: 'Always administer Thiamine BEFORE dextrose in malnourished/alcoholic patients to prevent worsening Wernicke encephalopathy and fatal lactic acidosis.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-bio-3',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-glycolysis-tca',
    topicTitle: 'Carbohydrate Metabolism: Glycolysis & TCA Cycle',
    title: 'Hexokinase vs Glucokinase Kinetics',
    type: 'mcq',
    question: 'Compared to tissue Hexokinase, liver and pancreatic beta-cell Glucokinase has which unique kinetic properties that enable it to serve as a physiological glucose sensor?',
    options: [
      'Higher Km (lower affinity) and Higher Vmax; not inhibited by glucose-6-phosphate',
      'Lower Km (higher affinity) and Lower Vmax; strongly inhibited by glucose-6-phosphate',
      'Identical Km and Vmax, but localized solely to mitochondrial matrix',
      'Irreversible inactivation by glucagon phosphorylation'
    ],
    correctAnswerIndex: 0,
    explanation: 'Glucokinase operates with a high Km (low affinity, meaning it is active only when blood glucose levels are high postprandially) and high Vmax (high capacity to process large glucose influx). Unlike Hexokinase, Glucokinase is NOT feedback-inhibited by its product Glucose-6-phosphate, permitting continuous liver glycogen synthesis during hyperglycemia.',
    clinicalPearl: 'Glucokinase (liver/pancreas) = High Km, High Vmax, NO feedback inhibition by G6P. Heterozygous loss-of-function mutation causes MODY2 (Maturity-Onset Diabetes of the Young).',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-bio-4',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-glycolysis-tca',
    topicTitle: 'Carbohydrate Metabolism: Glycolysis & TCA Cycle',
    title: 'Arsenic Poisoning Inhibition of Lipoic Acid',
    type: 'clinical_vignette',
    question: 'A farm worker presents with abdominal pain, vomiting, diarrhea, garlic-scented breath, and hyperkeratosis of palms and soles. Laboratory testing confirms acute arsenic poisoning. Arsenite inhibits cellular respiration by binding tightly to sulfhydryl groups of which required coenzyme of the pyruvate dehydrogenase complex?',
    options: [
      'Lipoic acid (Lipoamide)',
      'Thiamine pyrophosphate (TPP)',
      'Coenzyme A',
      'Flavin adenine dinucleotide (FAD)'
    ],
    correctAnswerIndex: 0,
    explanation: 'Arsenic (arsenite) binds to the sulfhydryl (-SH) groups of dihydrolipoic acid, inhibiting the E2 subunit of Pyruvate Dehydrogenase and Alpha-Ketoglutarate Dehydrogenase. This arrests the link between glycolysis and the TCA cycle, starving the cell of ATP and precipitating severe lactic acidosis.',
    clinicalPearl: 'Arsenic binds lipoic acid → inhibits pyruvate dehydrogenase → garlic breath, vomiting, QT prolongation, and lactic acidosis.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-bio-5',
    subjectId: 'subj-biochemistry',
    topicId: 'topic-glycolysis-tca',
    topicTitle: 'Carbohydrate Metabolism: Glycolysis & TCA Cycle',
    title: 'Substrate-Level Phosphorylation in TCA Cycle',
    type: 'short_answer',
    question: 'In the Krebs TCA cycle, the conversion of Succinyl-CoA to Succinate is coupled to the direct production of which high-energy nucleotide molecule by substrate-level phosphorylation?',
    shortAnswerKeywords: ['gtp', 'guanosine triphosphate', 'atp'],
    modelAnswer: 'GTP (Guanosine Triphosphate), synthesized by Succinyl-CoA synthetase.',
    explanation: 'Succinyl-CoA synthetase (succinate thiokinase) couples the cleavage of the high-energy thioester bond of succinyl-CoA to the phosphorylation of GDP to GTP. This represents the sole substrate-level phosphorylation step directly within the citric acid cycle.',
    clinicalPearl: 'Succinyl-CoA synthetase produces 1 GTP per cycle via substrate-level phosphorylation.',
    difficulty: 'simple',
    isOfficial: true
  },

  // =========================================================================
  // 5. AUTONOMIC PHARMACOLOGY & RECEPTORS (topic-autonomic-drugs)
  // =========================================================================
  {
    id: 'q-ph-1',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-autonomic-drugs',
    topicTitle: 'Autonomic Pharmacology & Receptor Signaling',
    title: 'Organophosphate Poisoning & Pralidoxime Reversal',
    type: 'clinical_vignette',
    question: 'A 45-year-old agricultural worker is brought to the emergency department after accidental exposure to an organophosphate insecticide. He presents diaphoretic with pinpoint pupils (miosis), copious salivation, lacrimation, wheezing, and bradycardia. While Atropine relieves his muscarinic symptoms, it fails to restore his muscle strength. Which antidote must be administered to regenerate Acetylcholinesterase at the nicotinic neuromuscular junction before chemical "aging" occurs?',
    options: [
      'Pralidoxime (2-PAM)',
      'Physostigmine',
      'Neostigmine',
      'Scopolamine'
    ],
    correctAnswerIndex: 0,
    explanation: 'Organophosphates irreversibly inactivate acetylcholinesterase via covalent organophosphorylation. Atropine is a competitive muscarinic receptor antagonist that blocks visceral symptoms (SLUDGE/DUMBBELLS) but has NO effect on nicotinic receptors at the skeletal neuromuscular junction. Pralidoxime (2-PAM) nucleophilically cleaves the organophosphate-enzyme bond, regenerating active acetylcholinesterase and reversing muscle paralysis if given before covalent "aging".',
    clinicalPearl: 'Organophosphate overdose: Atropine reverses muscarinic symptoms (CNS and autonomic); Pralidoxime (2-PAM) regenerates AChE and reverses nicotinic skeletal muscle paralysis.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-ph-2',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-autonomic-drugs',
    topicTitle: 'Autonomic Pharmacology & Receptor Signaling',
    title: 'Pheochromocytoma Alpha-Blockade Rule',
    type: 'clinical_vignette',
    question: 'A 35-year-old woman with a newly diagnosed adrenal pheochromocytoma is being prepared for laparoscopic adrenalectomy. Why must she receive an irreversible alpha-adrenergic antagonist (Phenoxybenzamine) for 10 days prior to initiating beta-blocker therapy?',
    options: [
      'Administering beta-blockers first leaves alpha-1 receptors unopposed, precipitating hypertensive crisis',
      'Beta-blockers accelerate catecholamine release from the adrenal tumor medulla',
      'Phenoxybenzamine induces hepatic CYP enzymes to clear circulating catecholamines',
      'Alpha-blockade protects against reflex vagal bradycardia'
    ],
    correctAnswerIndex: 0,
    explanation: 'In pheochromocytoma, high circulating epinephrine and norepinephrine stimulate both alpha (vasoconstriction) and beta (vasodilation via beta-2, cardiac inotropy via beta-1) receptors. If a beta-blocker is given alone, blockade of beta-2 vasodilation leaves alpha-1-mediated vasoconstriction completely UNOPPOSED, precipitating a catastrophic hypertensive crisis. Therefore, alpha-blockade must ALWAYS precede beta-blockade.',
    clinicalPearl: 'Pheochromocytoma surgery rule: Alpha-blockade FIRST (Phenoxybenzamine), beta-blockade SECOND. NEVER give beta-blockers first!',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-ph-3',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-autonomic-drugs',
    topicTitle: 'Autonomic Pharmacology & Receptor Signaling',
    title: 'G-Protein Signaling Pathways: HAVe 1 M&M',
    type: 'mcq',
    question: 'Which second-messenger signaling cascade is activated upon agonist stimulation of Alpha-1 adrenergic receptors on vascular smooth muscle?',
    options: [
      'Gq protein → Phospholipase C activation → IP3 and DAG generation → Increased intracellular Ca2+',
      'Gs protein → Adenylyl cyclase activation → Increased cAMP → Protein Kinase A activation',
      'Gi protein → Adenylyl cyclase inhibition → Decreased cAMP',
      'Receptor tyrosine kinase dimerization and autophosphorylation'
    ],
    correctAnswerIndex: 0,
    explanation: 'Alpha-1 receptors couple to Gq proteins. Gq activates phospholipase C (PLC), which cleaves PIP2 into Inositol trisphosphate (IP3, which releases Ca2+ from sarcoplasmic reticulum) and Diacylglycerol (DAG, which activates protein kinase C). This produces smooth muscle contraction and vasoconstriction.',
    clinicalPearl: 'Mnemonic: "HAVe 1 M&M" = H1, A1 (Alpha-1), V1, M1, M3 all signal via Gq (PLC → IP3/DAG → Ca2+).',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-ph-4',
    subjectId: 'subj-pharmacology',
    topicId: 'topic-autonomic-drugs',
    topicTitle: 'Autonomic Pharmacology & Receptor Signaling',
    title: 'Atropine Overdose Toxidrome Mnemonic',
    type: 'short_answer',
    question: 'What classic historical medical aphorism describes the physical signs of anticholinergic (Atropine) poisoning ("Blind as a bat, mad as a hatter, red as a beet..."), specifically regarding skin moisture and temperature?',
    shortAnswerKeywords: ['dry as a bone', 'hot as a hare', 'dry as a bone hot as a hare'],
    modelAnswer: '"Dry as a bone" (anhidrosis/lack of sweat) and "Hot as a hare" (hyperthermia from inability to sweat).',
    explanation: 'Anticholinergic toxidrome blocks muscarinic receptors: "Blind as a bat" (cycloplegia/mydriasis), "Mad as a hatter" (delirium), "Red as a beet" (cutaneous flushing), "Hot as a hare" (hyperthermia due to absence of sweating), "Dry as a bone" (anhidrosis, dry mouth), "Full as a flask" (urinary retention).',
    clinicalPearl: 'Anticholinergic overdose = Mydriasis, dry skin (anhidrosis), hyperthermia, tachycardia, urinary retention. Reversal = Physostigmine.',
    difficulty: 'simple',
    isOfficial: true
  },

  // =========================================================================
  // 6. CELL INJURY, PATTERNS OF NECROSIS & APOPTOSIS (topic-cell-injury)
  // =========================================================================
  {
    id: 'q-path-1',
    subjectId: 'subj-pathology',
    topicId: 'topic-cell-injury',
    topicTitle: 'Cell Injury, Patterns of Necrosis & Apoptosis',
    title: 'Liquefactive Necrosis in Brain Infarction',
    type: 'clinical_vignette',
    question: 'An 81-year-old hypertensive male dies 3 weeks following an ischemic stroke involving the middle cerebral artery territory. Autopsy reveals a fluid-filled cystic cavity in the parietal lobe containing necrotic debris and lipid-laden macrophages. Unlike solid organs where ischemia produces coagulative necrosis, why does the brain undergo liquefactive necrosis?',
    options: [
      'The central nervous system is rich in hydrolytic lysosomal enzymes and lack of fibrous stroma causes enzymatic autodigestion into a liquid viscous mass',
      'Cerebral ischemia selectively activates caspase-dependent extrinsic apoptosis',
      'Bacterial infection uniformly contaminates cerebral infarcts via the choroid plexus',
      'The blood-brain barrier concentrates systemic neutrophils that calcify necrotic vessels'
    ],
    correctAnswerIndex: 0,
    explanation: 'Liquefactive necrosis is characteristic of ischemic brain injury and bacterial abscesses. The brain contains high concentrations of hydrolytic enzymes and lipids with minimal supporting collagenous connective tissue stroma. Cellular death leads to rapid enzymatic digestion of tissue, converting the parenchyma into a liquid viscous cyst cleared by microglial macrophages.',
    clinicalPearl: 'Ischemic necrosis rules: Brain ischemia = Liquefactive necrosis (cavity formation). All other solid organs (heart, kidney, spleen) = Coagulative necrosis (ghost cell architecture).',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-path-2',
    subjectId: 'subj-pathology',
    topicId: 'topic-cell-injury',
    topicTitle: 'Cell Injury, Patterns of Necrosis & Apoptosis',
    title: 'Fat Necrosis & Saponification in Acute Pancreatitis',
    type: 'mcq',
    question: 'During laparotomy for severe gallstone pancreatitis, the surgeon observes chalky-white flecks scattered across the peripancreatic mesentery and omentum. What biochemical process explains these gross deposits?',
    options: [
      'Saponification: Pancreatic lipases release free fatty acids that bind calcium ions forming insoluble soaps',
      'Fibrinoid necrosis resulting from antigen-antibody immune complex vasculitis',
      'Metastatic calcification caused by hyperparathyroidism and elevated serum phosphate',
      'Caseous necrosis caused by tuberculous mycobacterial granulomatous inflammation'
    ],
    correctAnswerIndex: 0,
    explanation: 'Fat necrosis occurs in acute pancreatitis when activated pancreatic lipases liquefy peripancreatic adipocyte membranes. Released free fatty acids combine with ionized calcium (Ca2+) to form chalky-white calcium soaps (saponification). This precipitation of calcium is what drives hypocalcemia in severe acute pancreatitis.',
    clinicalPearl: 'Acute pancreatitis: Activated lipases + Fatty acids + Ca2+ = Chalky white saponification (Fat Necrosis) → Hypocalcemia.',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-path-3',
    subjectId: 'subj-pathology',
    topicId: 'topic-cell-injury',
    topicTitle: 'Cell Injury, Patterns of Necrosis & Apoptosis',
    title: 'Intrinsic (Mitochondrial) Apoptosis Pathway',
    type: 'mcq',
    question: 'In the intrinsic (mitochondrial) pathway of apoptosis triggered by DNA damage, the release of which protein from the mitochondrial intermembrane space into the cytosol binds Apaf-1 to form the apoptosome and activate caspase-9?',
    options: [
      'Cytochrome c',
      'Perforin',
      'Granzyme B',
      'Tumor Necrosis Factor (TNF-alpha)'
    ],
    correctAnswerIndex: 0,
    explanation: 'The intrinsic apoptotic pathway is regulated by the Bcl-2 family. Pro-apoptotic proteins (BAX and BAK) form pores in the outer mitochondrial membrane, releasing Cytochrome c into the cytoplasm. Cytochrome c binds to Apaf-1 (apoptotic protease activating factor-1) to form the wheel-shaped apoptosome, which cleaves procaspase-9 into active caspase-9 to trigger the executioner caspase cascade.',
    clinicalPearl: 'Intrinsic apoptosis: BAX/BAK pore → Cytochrome c release → Apaf-1 + Caspase-9 apoptosome → Caspase-3/6/7 executioners. Bcl-2 and Bcl-xL are anti-apoptotic.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-path-4',
    subjectId: 'subj-pathology',
    topicId: 'topic-cell-injury',
    topicTitle: 'Cell Injury, Patterns of Necrosis & Apoptosis',
    title: 'Fibrinoid Necrosis Landmark in Malignant Hypertension',
    type: 'short_answer',
    question: 'What pattern of necrosis is characterized by immune complexes and leaked plasma proteins depositing within blood vessel walls, producing a smudgy, bright pink (eosinophilic) microscopic appearance on H&E staining in malignant hypertension and polyarteritis nodosa?',
    shortAnswerKeywords: ['fibrinoid', 'fibrinoid necrosis'],
    modelAnswer: 'Fibrinoid necrosis.',
    explanation: 'Fibrinoid necrosis occurs in immune-mediated vasculitis (e.g., Polyarteritis Nodosa) and malignant hypertension. Severe endothelial damage permits plasma proteins (including fibrin) to leak into the media of vessel walls, where they precipitate and stain bright eosinophilic pink resembling fibrin.',
    clinicalPearl: 'Bright pink smudgy arterial wall necrosis on H&E = Fibrinoid necrosis (seen in Polyarteritis Nodosa & Malignant Hypertension).',
    difficulty: 'simple',
    isOfficial: true
  },

  // =========================================================================
  // 7. EPITHELIAL HISTOLOGY & JUNCTIONS (topic-epithelial-tissues)
  // =========================================================================
  {
    id: 'q-hist-1',
    subjectId: 'subj-histology',
    topicId: 'topic-epithelial-tissues',
    topicTitle: 'Epithelial Tissue Classifications & Junctional Complexes',
    title: 'Pemphigus Vulgaris Autoantibody Target',
    type: 'clinical_vignette',
    question: 'A 42-year-old woman presents with flaccid, easily ruptured bullae and painful oral mucosal erosions. Gentle lateral pressure on normal-appearing skin causes epidermal detachment (positive Nikolsky sign). Direct immunofluorescence reveals an intraepidermal "fishnet" pattern of IgG deposition. Which junctional structure and specific adhesion molecule are targeted by autoantibodies?',
    options: [
      'Desmosomes targeting Desmoglein-1 and Desmoglein-3 (cadherin family)',
      'Hemidesmosomes targeting BP180 and BP230 (integrin family)',
      'Tight junctions (zonula occludens) targeting Claudin-1',
      'Adherens junctions targeting E-cadherin'
    ],
    correctAnswerIndex: 0,
    explanation: 'Pemphigus vulgaris is caused by autoimmune IgG antibodies against desmoglein-3 and desmoglein-1, which are cadherin proteins that form desmosomes (macula adherens) anchoring adjacent keratinocytes together. Disruption of desmosomes causes acantholysis (loss of intercellular connections) resulting in intraepidermal flaccid blisters with positive Nikolsky sign.',
    clinicalPearl: 'Pemphigus Vulgaris = Desmosomes (anti-Desmoglein) → Intraepidermal flaccid blisters, oral lesions, positive Nikolsky sign, "fishnet" immunofluorescence.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-hist-2',
    subjectId: 'subj-histology',
    topicId: 'topic-epithelial-tissues',
    topicTitle: 'Epithelial Tissue Classifications & Junctional Complexes',
    title: 'Bullous Pemphigoid vs Pemphigus Vulgaris Distinction',
    type: 'mcq',
    question: 'In contrast to Pemphigus vulgaris, Bullous pemphigoid produces tense, deep subepidermal bullae with a NEGATIVE Nikolsky sign and linear IgG deposition along the basement membrane. What junctional complex anchors epithelial basal cells to the underlying basement membrane?',
    options: [
      'Hemidesmosomes',
      'Desmosomes (macula adherens)',
      'Gap junctions (nexus)',
      'Zonula adherens'
    ],
    correctAnswerIndex: 0,
    explanation: 'Hemidesmosomes anchor the basal plasma membrane of epithelial cells to the underlying basement membrane (dermal-epidermal junction). In Bullous pemphigoid, autoantibodies target hemidesmosomal proteins BP180 and BP230, producing deep subepidermal blisters that are tense and resistant to rupture with negative Nikolsky sign.',
    clinicalPearl: 'Bullous Pemphigoid = Hemidesmosomes (anti-BP180/BP230) → Subepidermal tense blisters, spares oral mucosa, negative Nikolsky sign, linear basement membrane immunofluorescence.',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-hist-3',
    subjectId: 'subj-histology',
    topicId: 'topic-epithelial-tissues',
    topicTitle: 'Epithelial Tissue Classifications & Junctional Complexes',
    title: 'Tight Junction (Zonula Occludens) Function',
    type: 'mcq',
    question: 'Which apical intercellular junction forms the primary paracellular diffusion barrier preventing the free passage of water and solutes between adjacent epithelial cells in the blood-brain barrier and renal tubules?',
    options: [
      'Tight junctions (Zonula occludens) composed of Claudins and Occludins',
      'Gap junctions composed of Connexins',
      'Desmosomes composed of Desmocollins',
      'Hemidesmosomes composed of Alpha-6-beta-4 integrins'
    ],
    correctAnswerIndex: 0,
    explanation: 'Tight junctions (zonula occludens) are the most apical component of the junctional complex. Composed of claudin and occludin transmembrane proteins, they encircle the cell to seal adjacent plasma membranes, establishing cell polarity and forming a selective permeability barrier across paracellular pathways.',
    clinicalPearl: 'Tight junctions (Zonula occludens) = Claudins & Occludins. Located most apically; prevents paracellular transport (forms Blood-Brain Barrier).',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-hist-4',
    subjectId: 'subj-histology',
    topicId: 'topic-epithelial-tissues',
    topicTitle: 'Epithelial Tissue Classifications & Junctional Complexes',
    title: 'Gap Junction Channels and Connexons',
    type: 'short_answer',
    question: 'Which hexameric protein complexes form transmembrane cylindrical channels that allow direct electrical coupling and bidirectional exchange of small ions (<1 kDa) between cardiac myocytes and osteocytes?',
    shortAnswerKeywords: ['connexon', 'connexons', 'connexin', 'connexins', 'gap junctions'],
    modelAnswer: 'Connexons (composed of six Connexin subunits).',
    explanation: 'Gap junctions (nexus) are composed of pairs of hemichannels called connexons, each formed by six transmembrane connexin proteins. When aligned, they create an aqueous pore permitting metabolic and electrical coupling (rapid action potential spread across intercalated discs in myocardium).',
    clinicalPearl: 'Gap junctions = Connexin hexamers (Connexons). Allow direct ion and secondary messenger communication between cells.',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-hist-5',
    subjectId: 'subj-histology',
    topicId: 'topic-epithelial-tissues',
    topicTitle: 'Epithelial Tissue Classifications & Junctional Complexes',
    title: 'Respiratory Epithelium Histological Classification',
    type: 'short_answer',
    question: 'What specific histological classification describes the typical lining epithelium of the trachea and major bronchi, characterized by nuclei situated at varied levels but all cells contacting the basement membrane?',
    shortAnswerKeywords: ['pseudostratified ciliated columnar', 'pseudostratified columnar', 'pseudostratified ciliated', 'pseudostratified'],
    modelAnswer: 'Pseudostratified ciliated columnar epithelium (with goblet cells).',
    explanation: 'The classic "respiratory epithelium" is pseudostratified ciliated columnar epithelium. It appears multilayered because cell nuclei reside at varying heights, but electron microscopy confirms that all individual epithelial cells maintain contact with the underlying basement membrane.',
    clinicalPearl: 'Trachea/bronchi = Pseudostratified ciliated columnar epithelium. Chronic tobacco smoking causes squamous metaplasia to stratified squamous epithelium.',
    difficulty: 'simple',
    isOfficial: true
  },

  // --- ADDITIONAL CARDIAC ANATOMY QUESTIONS ---
  {
    id: 'q-heart-ext-1',
    subjectId: 'subj-anatomy',
    topicId: 'topic-heart-anatomy',
    topicTitle: 'Cardiac Anatomy & Coronary Vasculature',
    title: 'Transverse Pericardial Sinus Surgical Access',
    type: 'mcq',
    question: 'During cardiac bypass surgery, a cardiovascular surgeon passes an index finger through a pericardial space directly posterior to the ascending aorta and pulmonary trunk, and anterior to the superior vena cava and left atrium, to place a cross-clamp. What is this space called?',
    options: [
      'Transverse pericardial sinus',
      'Oblique pericardial sinus',
      'Coronary sulcus',
      'Fossa ovalis'
    ],
    correctAnswerIndex: 0,
    explanation: 'The transverse pericardial sinus lies behind the ascending aorta and pulmonary trunk, and in front of the superior vena cava and left atrium. Clamping across this sinus occludes blood flow through the aorta and pulmonary trunk during cardiopulmonary bypass.',
    clinicalPearl: 'Transverse pericardial sinus separates great outflow arteries (aorta, PA) anteriorly from veins (SVC, LA) posteriorly.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-heart-ext-2',
    subjectId: 'subj-anatomy',
    topicId: 'topic-heart-anatomy',
    topicTitle: 'Cardiac Anatomy & Coronary Vasculature',
    title: 'Tetralogy of Fallot Primary Embryological Defect',
    type: 'mcq',
    question: 'A 2-month-old infant turns cyanotic during crying bouts that improve when his mother pulls his knees to his chest (squatting). Echocardiography confirms Tetralogy of Fallot. What is the single primary embryological anomaly that produces all four anatomical hallmarks?',
    options: [
      'Anterosuperior displacement of the infundibular (conal) septum',
      'Failure of neural crest cells to migrate into the branchial arches',
      'Incomplete fusion of the superior and inferior endocardial cushions',
      'Persistent patency of the embryonic truncus arteriosus'
    ],
    correctAnswerIndex: 0,
    explanation: 'Tetralogy of Fallot is caused by anterosuperior displacement of the infundibular (outlet) septum. This single developmental defect results in: 1) Pulmonary infundibular stenosis (most important for prognosis), 2) Ventricular septal defect (VSD), 3) Overriding aorta, and 4) Right ventricular hypertrophy (mnemonic: PROVe).',
    clinicalPearl: 'Tetralogy of Fallot mnemonic: "PROVe" = Pulmonary stenosis, RVH, Overriding aorta, VSD. Caused by anterior displacement of infundibular septum.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-heart-ext-3',
    subjectId: 'subj-anatomy',
    topicId: 'topic-heart-anatomy',
    topicTitle: 'Cardiac Anatomy & Coronary Vasculature',
    title: 'Coronary Sinus Ostium Location',
    type: 'short_answer',
    question: 'Into which cardiac chamber does the Coronary Sinus drain the majority of deoxygenated myocardial venous blood, entering just medial to the orifice of the inferior vena cava?',
    shortAnswerKeywords: ['right atrium', 'ra'],
    modelAnswer: 'Right Atrium.',
    explanation: 'The coronary sinus courses in the posterior atrioventricular groove and empties directly into the right atrium between the opening of the inferior vena cava and the right atrioventricular (tricuspid) orifice.',
    clinicalPearl: 'All cardiac veins except anterior cardiac veins drain into the Coronary Sinus, which empties into the Right Atrium.',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-heart-ext-4',
    subjectId: 'subj-anatomy',
    topicId: 'topic-heart-anatomy',
    topicTitle: 'Cardiac Anatomy & Coronary Vasculature',
    title: 'Patent Foramen Ovale vs Secundum ASD',
    type: 'mcq',
    question: 'A 32-year-old diver experiences a paradoxical stroke from a lower extremity deep vein thrombosis. Transesophageal echocardiography reveals an incomplete fusion between the septum primum and septum secundum. What is this congenital cardiac variant?',
    options: [
      'Patent Foramen Ovale (PFO)',
      'Ostium secundum atrial septal defect',
      'Ostium primum atrial septal defect',
      'Ventricular membranous defect'
    ],
    correctAnswerIndex: 0,
    explanation: 'A patent foramen ovale (PFO) occurs when the septum primum and septum secundum fail to fuse after birth (remains a flap-like valve). While normally closed by higher left atrial pressure, transient rises in right atrial pressure (Valsalva, coughing) push the flap open, allowing paradoxical emboli from venous DVT to enter systemic arterial circulation to the brain.',
    clinicalPearl: 'PFO = Failure of septum primum and secundum to fuse (flap valve). Secundum ASD = Actual tissue deficiency/resorption of septum secundum.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-heart-ext-5',
    subjectId: 'subj-anatomy',
    topicId: 'topic-heart-anatomy',
    topicTitle: 'Cardiac Anatomy & Coronary Vasculature',
    title: 'Papillary Muscle Single vs Dual Blood Supply',
    type: 'short_answer',
    question: 'Which specific papillary muscle of the mitral valve has a solitary blood supply from the Posterior Descending Artery (PDA), making it uniquely prone to ischemic rupture 2-7 days after myocardial infarction?',
    shortAnswerKeywords: ['posteromedial', 'posteromedial papillary', 'posteromedial papillary muscle'],
    modelAnswer: 'Posteromedial papillary muscle.',
    explanation: 'The posteromedial papillary muscle has a single blood supply from the PDA (from RCA in right-dominant hearts). Rupture causes acute severe mitral regurgitation and cardiogenic shock. In contrast, the anterolateral papillary muscle has dual blood supply from both LAD and LCx.',
    clinicalPearl: 'Posteromedial papillary muscle = single PDA supply (ruptures post-MI). Anterolateral papillary muscle = dual LAD + LCx supply (spared).',
    difficulty: 'hard',
    isOfficial: true
  },

  // --- ADDITIONAL RENAL PHYSIOLOGY QUESTIONS ---
  {
    id: 'q-renal-ext-1',
    subjectId: 'subj-physiology',
    topicId: 'topic-renal-countercurrent',
    topicTitle: 'Renal Countercurrent Multiplier & Nephron Physiology',
    title: 'Macula Densa Tubuloglomerular Feedback Sensor',
    type: 'mcq',
    question: 'The macula densa cells of the juxtaglomerular apparatus are specialized sensor cells located in the wall of which nephron segment, and what specific chemical parameter do they sense to modulate renin secretion?',
    options: [
      'Early Distal Convoluted Tubule; senses luminal NaCl concentration and delivery rate',
      'Proximal Convoluted Tubule; senses luminal glucose concentration',
      'Medullary Collecting Duct; senses interstitial urea concentration',
      'Thin Descending Limb; senses tubular fluid osmolarity'
    ],
    correctAnswerIndex: 0,
    explanation: 'The macula densa is composed of tightly packed, specialized columnar epithelial cells in the early distal convoluted tubule (adjacent to the afferent and efferent arterioles). They sense luminal NaCl delivery via NKCC2 cotransporters. Low NaCl delivery (due to decreased renal perfusion) triggers macula densa cells to stimulate juxtaglomerular (JG) cells to release renin and dilate the afferent arteriole.',
    clinicalPearl: 'Macula densa in early DCT senses NaCl delivery. Decreased NaCl delivery → Renin release from JG cells + Afferent arteriolar vasodilation.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-renal-ext-2',
    subjectId: 'subj-physiology',
    topicId: 'topic-renal-countercurrent',
    topicTitle: 'Renal Countercurrent Multiplier & Nephron Physiology',
    title: 'Thiazide Diuretics & Calcium Homeostasis Mechanism',
    type: 'mcq',
    question: 'Why do thiazide diuretics (hydrochlorothiazide, chlorthalidone) decrease urinary calcium excretion, making them useful in preventing recurrent calcium oxalate nephrolithiasis?',
    options: [
      'Inhibition of luminal NCCT in the DCT lowers intracellular Na+, enhancing basolateral 3Na+/Ca2+ antiporter exchange and passive apical Ca2+ entry',
      'Direct stimulation of the NKCC2 symporter in the thick ascending limb',
      'Inhibition of the parathyroid hormone receptor on principal cells',
      'Upregulation of proximal tubule organic anion transporters'
    ],
    correctAnswerIndex: 0,
    explanation: 'Thiazides block the apical Na+/Cl- cotransporter (NCCT) in the distal convoluted tubule. This lowers intracellular Na+ within DCT cells, dramatically increasing the chemical gradient driving the basolateral 3Na+/Ca2+ antiporter (NCX). As intracellular Ca2+ is pumped out into the interstitium, apical Ca2+ channels (TRPV5) pull more calcium from the urine into the cell, reducing calciuria.',
    clinicalPearl: '"Loops lose calcium, Thiazides take calcium back." Thiazides are first-line for idiopathic hypercalciuria with recurrent calcium kidney stones.',
    difficulty: 'difficult',
    isOfficial: true
  },
  {
    id: 'q-renal-ext-3',
    subjectId: 'subj-physiology',
    topicId: 'topic-renal-countercurrent',
    topicTitle: 'Renal Countercurrent Multiplier & Nephron Physiology',
    title: 'Aquaporin-2 Translocation by Antidiuretic Hormone (ADH)',
    type: 'short_answer',
    question: 'Antidiuretic hormone (Vasopressin) acts on V2 Gs-coupled receptors in principal cells of the collecting duct to trigger the apical membrane insertion of which specific water channel protein?',
    shortAnswerKeywords: ['aquaporin-2', 'aquaporin 2', 'aqp2', 'aqp-2'],
    modelAnswer: 'Aquaporin-2 (AQP2).',
    explanation: 'ADH binds basolateral V2 receptors on principal cells, activating Gs → adenylyl cyclase → cAMP → Protein Kinase A. PKA phosphorylates intracellular vesicles containing Aquaporin-2, inducing their exocytic translocation to the luminal apical membrane to permit water reabsorption.',
    clinicalPearl: 'V2 receptor → cAMP → Aquaporin-2 luminal insertion. Aquaporin-3 and Aquaporin-4 are constitutively active on the basolateral membrane.',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-renal-ext-4',
    subjectId: 'subj-physiology',
    topicId: 'topic-renal-countercurrent',
    topicTitle: 'Renal Countercurrent Multiplier & Nephron Physiology',
    title: 'Spironolactone Mechanism of Action in Principal Cells',
    type: 'mcq',
    question: 'A 56-year-old cirrhotic patient with massive ascites and secondary hyperaldosteronism is prescribed spironolactone. By which mechanism does spironolactone promote natriuresis while preventing potassium loss?',
    options: [
      'Competitive antagonism of intracellular mineralocorticoid receptors, preventing synthesis of luminal ENaC and basolateral Na+/K+-ATPase',
      'Direct pore blockade of the luminal ENaC channel (similar to amiloride)',
      'Inhibition of 11-beta-hydroxysteroid dehydrogenase type 2',
      'Allosteric stimulation of the renal medullary Na+/H+ exchanger'
    ],
    correctAnswerIndex: 0,
    explanation: 'Spironolactone and eplerenone are competitive mineralocorticoid receptor antagonists. They enter principal cells and block cytoplasmic aldosterone receptors, preventing nuclear translocation and transcription of Epithelial Sodium Channels (ENaC) and basolateral Na+/K+ ATPases. This decreases Na+ reabsorption and eliminates the lumen-negative potential that drives K+ and H+ secretion.',
    clinicalPearl: 'Spironolactone = Mineralocorticoid receptor blocker. Amiloride & Triamterene = Direct ENaC channel blockers.',
    difficulty: 'hard',
    isOfficial: true
  },

  // --- ADDITIONAL EPITHELIAL HISTOLOGY QUESTIONS ---
  {
    id: 'q-hist-ext-1',
    subjectId: 'subj-histology',
    topicId: 'topic-epithelial-tissues',
    topicTitle: 'Epithelial Tissue Classifications & Junctional Complexes',
    title: 'Barrett Esophagus Metaplasia Classification',
    type: 'mcq',
    question: 'In chronic gastroesophageal reflux disease (GERD), the normal non-keratinized stratified squamous epithelium of the distal esophagus undergoes glandular metaplasia to what specific epithelial lining containing mucin-secreting goblet cells?',
    options: [
      'Non-ciliated simple columnar epithelium with goblet cells (intestinal metaplasia)',
      'Pseudostratified ciliated columnar epithelium',
      'Keratinized stratified squamous epithelium',
      'Transitional epithelium (urothelium)'
    ],
    correctAnswerIndex: 0,
    explanation: 'In Barrett esophagus, persistent acid and bile reflux causes reprogramming of esophageal stem cells, transforming normal non-keratinized stratified squamous epithelium into simple columnar epithelium with goblet cells (specialized intestinal metaplasia). This is a premalignant condition predisposing to esophageal adenocarcinoma.',
    clinicalPearl: 'Barrett esophagus = Stratified squamous → Non-ciliated simple columnar with goblet cells (Intestinal metaplasia). Risk for adenocarcinoma.',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-hist-ext-2',
    subjectId: 'subj-histology',
    topicId: 'topic-epithelial-tissues',
    topicTitle: 'Epithelial Tissue Classifications & Junctional Complexes',
    title: 'Urothelium (Transitional Epithelium) Umbrella Cells',
    type: 'mcq',
    question: 'Which unique histological epithelial lining is characterized by large, dome-shaped superficial "umbrella cells" capable of flattening as the organ fills to withstand hypertonic urine and mechanical stretching in the renal pelvis, ureters, and bladder?',
    options: [
      'Transitional epithelium (Urothelium)',
      'Simple cuboidal epithelium',
      'Stratified columnar epithelium',
      'Stratified squamous keratinized epithelium'
    ],
    correctAnswerIndex: 0,
    explanation: 'Transitional epithelium (urothelium) lines the urinary tract from the minor calyces to the proximal urethra. Its apical layer consists of large, polyploid dome-shaped "umbrella cells" with specialized asymmetric unit membranes (plaques) that unfold during bladder distension, protecting underlying tissues from hypertonic and toxic urine.',
    clinicalPearl: 'Urinary tract = Transitional epithelium (urothelium) with umbrella cells. Cancers here are Urothelial (transitional cell) carcinomas.',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-hist-ext-3',
    subjectId: 'subj-histology',
    topicId: 'topic-epithelial-tissues',
    topicTitle: 'Epithelial Tissue Classifications & Junctional Complexes',
    title: 'Kartagener Syndrome (Primary Ciliary Dyskinesia) Motor Protein',
    type: 'clinical_vignette',
    question: 'A 28-year-old male with recurrent sinusitis, bronchiectasis, and situs inversus (dextrocardia) presents with infertility due to immotile spermatozoa. Electron microscopy of bronchial respiratory epithelial biopsies reveals absent outer and inner arms in the 9+2 axoneme of cilia. Which motor protein ATPase is deficient in Kartagener syndrome?',
    options: [
      'Dynein arms (axonemal dynein ATPase)',
      'Kinesin motor proteins',
      'Myosin light chain kinase',
      'Tropomyosin'
    ],
    correctAnswerIndex: 0,
    explanation: 'Kartagener syndrome (primary ciliary dyskinesia) is caused by mutations in genes encoding axonemal dynein arms (most commonly DNAH5 or DNAI1), which generate the sliding force between adjacent microtubule doublets in the 9+2 axonemal ring. Absent dynein arms cause immotile respiratory cilia (sinusitis, bronchiectasis), immotile sperm flagella (infertility), and failure of embryonic nodal ciliary rotation (situs inversus).',
    clinicalPearl: 'Kartagener syndrome triad: Situs inversus, Bronchiectasis, Chronic sinusitis. Cause: Axonemal dynein arm defect.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-hist-ext-4',
    subjectId: 'subj-histology',
    topicId: 'topic-epithelial-tissues',
    topicTitle: 'Epithelial Tissue Classifications & Junctional Complexes',
    title: 'Adherens Junction (Zonula Adherens) Anchor',
    type: 'short_answer',
    question: 'Directly below the tight junction, the Zonula Adherens (adherens junction) utilizes calcium-dependent E-cadherins that link intracellularly to which cytoskeletal filament network?',
    shortAnswerKeywords: ['actin', 'actin microfilaments', 'actin filaments', 'microfilaments'],
    modelAnswer: 'Actin microfilaments (via catenins).',
    explanation: 'Zonula adherens connects adjacent cells via transmembrane cadherins. Intracellularly, cadherins bind to alpha- and beta-catenins, which anchor directly into the cytoplasmic Actin microfilament terminal web. Loss of E-cadherin expression is a hallmark of epithelial-mesenchymal transition (EMT) and cancer metastasis.',
    clinicalPearl: 'Adherens junctions anchor to ACTIN microfilaments. Desmosomes anchor to INTERMEDIATE filaments (keratin). Loss of E-cadherin = tumor metastasis.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-hist-ext-5',
    subjectId: 'subj-histology',
    topicId: 'topic-epithelial-tissues',
    topicTitle: 'Epithelial Tissue Classifications & Junctional Complexes',
    title: 'Exocrine Gland Secretion Modes (Merocrine vs Apocrine vs Holocrine)',
    type: 'mcq',
    question: 'Sebaceous glands of the skin release their lipid sebum via complete cellular lysis, where the entire cell disintegrates to become the secretory product. What is this mode of exocrine secretion?',
    options: [
      'Holocrine secretion',
      'Merocrine (eccrine) secretion',
      'Apocrine secretion',
      'Paracrine secretion'
    ],
    correctAnswerIndex: 0,
    explanation: 'Exocrine gland secretion modes: 1) Merocrine (eccrine): secretory vesicles released by exocytosis with NO cell loss (salivary, pancreas, most sweat glands); 2) Apocrine: apical cytoplasm pinches off with product (mammary glands, axillary scent glands); 3) Holocrine: entire mature cell ruptures and dies (sebaceous glands, meibomian glands of eyelid).',
    clinicalPearl: 'Mnemonic: Holocrine = "Whole" cell dies (Sebaceous glands). Apocrine = "Apex" pinches off. Merocrine = exocytosis "Merely" leaves cell intact.',
    difficulty: 'simple',
    isOfficial: true
  },
  // Additional Head & Neck Questions
  {
    id: 'q-hn-add-1',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck',
    topicTitle: 'Cranial Nerves & Cavernous Sinus',
    title: 'Hypoglossal Nerve (CN XII) Laceration Tongue Deviation',
    type: 'clinical_vignette',
    question: 'A 58-year-old man undergoes right carotid endarterectomy. Postoperatively, when asked to stick out his tongue, the apex of the tongue deviates markedly to the right side. Which nerve was injured during the surgical dissection in the carotid triangle, and which muscle is paralyzed?',
    options: [
      'Right Hypoglossal nerve (CN XII); Genioglossus muscle',
      'Left Hypoglossal nerve (CN XII); Styloglossus muscle',
      'Right Glossopharyngeal nerve (CN IX); Palatoglossus muscle',
      'Right Lingual nerve (V3); Hyoglossus muscle'
    ],
    correctAnswerIndex: 0,
    explanation: 'The hypoglossal nerve (CN XII) innervates all intrinsic and extrinsic muscles of the tongue except the palatoglossus (which is CN X). The genioglossus muscle normally protrudes the tongue by pushing it anteriorly and toward the contralateral side. When one genioglossus is paralyzed (here, the right), the unopposed action of the normal left genioglossus pushes the tongue toward the affected (right) side ("the tongue licks the lesion").',
    clinicalPearl: 'Lower motor neuron CN XII lesion: Tongue deviates TOWARDS the side of the lesion ("Licks the lesion").',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-hn-add-2',
    subjectId: 'subj-anatomy',
    topicId: 'topic-head-neck',
    topicTitle: 'Cranial Nerves & Cavernous Sinus',
    title: 'Upper vs Lower Motor Neuron Facial Palsy (Forehead Sparing)',
    type: 'clinical_vignette',
    question: 'A 64-year-old hypertensive male presents with acute right facial droop and inability to close his right eye or wrinkle his right forehead. In contrast, another patient with a left MCA cortical stroke has right lower facial droop but can fully wrinkle both sides of his forehead. What anatomical arrangement explains forehead sparing in central UMN strokes?',
    options: [
      'Bilateral corticobulbar innervation of the upper facial motor nucleus',
      'Ipsilateral innervation from the trigeminal motor nucleus',
      'Crossover of facial fibers in the cavernous sinus',
      'Dual vascular supply from the anterior cerebral artery'
    ],
    correctAnswerIndex: 0,
    explanation: 'The facial motor nucleus has two divisions: the upper half (innervating the frontalis and orbicularis oculi of the forehead) receives BILATERAL corticobulbar tract projections from both cerebral hemispheres. The lower half (innervating lower facial muscles) receives only CONTRALATERAL corticobulbar projections. Therefore, a unilateral central cortical stroke spares the forehead, while a peripheral CN VII lesion (e.g. Bell\'s palsy) paralyzes the entire hemiface including the forehead.',
    clinicalPearl: 'Bell Palsy (LMN): Paralyzes upper AND lower face (forehead involved). Stroke (UMN): Forehead is SPARED due to bilateral cortical input.',
    difficulty: 'hard',
    isOfficial: true
  },
  // Additional Lower Limb Questions
  {
    id: 'q-ll-add-1',
    subjectId: 'subj-anatomy',
    topicId: 'topic-lower-limb',
    topicTitle: 'Lower Limb Anatomy, Lumbar Plexus & Pelvic Floor',
    title: 'Femoral Triangle Sheath Anatomy & Femoral Hernia',
    type: 'clinical_vignette',
    question: 'A 74-year-old multiparous female presents with acute severe groin pain, vomiting, and a tender mass in the upper medial thigh below the inguinal ligament. Surgical exploration reveals an incarcerated femoral hernia. Through which anatomical space within the femoral sheath does this hernia protrude, and what structure lies immediately lateral to it?',
    options: [
      'Femoral canal (empty space); Femoral vein lies immediately lateral',
      'Inguinal canal; Inferior epigastric artery lies lateral',
      'Obturator canal; Obturator nerve lies lateral',
      'Saphenous opening; Femoral artery lies lateral'
    ],
    correctAnswerIndex: 0,
    explanation: 'The femoral sheath encloses the femoral artery, femoral vein, and femoral canal (containing lymphatics of Cloquet and fat) from lateral to medial. The femoral nerve lies OUTSIDE the sheath lateral to the artery ("NAVEL"). A femoral hernia passes through the femoral ring into the femoral canal, medial to the femoral vein and lateral to the lacunar ligament. Because the femoral ring is rigid, femoral hernias carry the highest rate of incarceration and strangulation among abdominal hernias.',
    clinicalPearl: 'Femoral hernia is BELOW the inguinal ligament, medial to the femoral vein, and lateral to the pubic tubercle. Femoral nerve is NOT in the femoral sheath!',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-ll-add-2',
    subjectId: 'subj-anatomy',
    topicId: 'topic-lower-limb',
    topicTitle: 'Lower Limb Anatomy, Lumbar Plexus & Pelvic Floor',
    title: 'Saphenous Nerve Cutaneous Territory Following Vein Stripping',
    type: 'clinical_vignette',
    question: 'A 49-year-old woman undergoes surgical harvesting of the great saphenous vein for coronary artery bypass grafting. Following surgery, she complains of persistent cutaneous numbness along the medial aspect of her lower leg and medial arch of the foot. Motor strength and deep tendon reflexes are completely intact. Which nerve was injured during the vein harvest?',
    options: [
      'Saphenous nerve (terminal sensory branch of the Femoral nerve)',
      'Sural nerve (branch of Tibial/Common fibular)',
      'Superficial fibular nerve',
      'Tibial nerve'
    ],
    correctAnswerIndex: 0,
    explanation: 'The saphenous nerve is the longest cutaneous branch of the femoral nerve (L2-L4). It travels through the adductor (Hunter) canal and runs in close anatomical intimacy with the great saphenous vein along the medial knee and lower leg down to the medial malleolus. Iatrogenic injury during great saphenous vein stripping causes sensory loss over the medial calf and medial border of the foot, with no motor deficit.',
    clinicalPearl: 'Saphenous nerve = purely sensory; runs with Great Saphenous Vein. Sural nerve = runs with Small (Short) Saphenous Vein.',
    difficulty: 'simple',
    isOfficial: true
  },
  // Additional Histology Questions
  {
    id: 'q-hist-add-1',
    subjectId: 'subj-histology',
    topicId: 'topic-epithelial-tissues',
    topicTitle: 'Epithelial Tissue Classifications & Junctional Complexes',
    title: 'Tight Junction (Zonula Occludens) Claudin/Occludin Target',
    type: 'mcq',
    question: 'Food poisoning caused by Clostridium perfringens type A produces a pore-forming enterotoxin (CPE) that binds to and dissolves transmembrane proteins of which intercellular junction, leading to massive paracellular fluid loss and secretory diarrhea?',
    options: [
      'Zonula Occludens (Tight junctions / Claudins)',
      'Macula Adherens (Desmosomes / Desmoglein)',
      'Zonula Adherens (Cadherins)',
      'Nexus (Gap junctions / Connexins)'
    ],
    correctAnswerIndex: 0,
    explanation: 'Clostridium perfringens enterotoxin binds directly to claudin-3 and claudin-4 in the Zonula Occludens (tight junctions) of intestinal enterocytes. This disintegrates the tight junction barrier, opening the paracellular pathway and causing massive water and electrolyte efflux into the intestinal lumen, presenting as acute food poisoning diarrhea.',
    clinicalPearl: 'Tight junctions (Claudin & Occludin) maintain the paracellular epithelial seal. C. perfringens enterotoxin attacks claudins.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-hist-add-2',
    subjectId: 'subj-histology',
    topicId: 'topic-epithelial-tissues',
    topicTitle: 'Epithelial Tissue Classifications & Junctional Complexes',
    title: 'Barrett Esophagus Epithelial Metaplasia Marker',
    type: 'short_answer',
    question: 'In Barrett esophagus, chronic acid reflux induces intestinal metaplasia where the normal non-keratinized stratified squamous epithelium is replaced by simple columnar epithelium containing which diagnostic mucin-secreting cell type?',
    shortAnswerKeywords: ['goblet cell', 'goblet cells', 'intestinal goblet cell'],
    modelAnswer: 'Goblet cells (intestinal-type simple columnar with goblet cells).',
    explanation: 'Barrett esophagus is defined histopathologically by intestinal metaplasia: replacing esophageal stratified squamous epithelium with simple columnar epithelium containing Alcian-blue positive mucus-filled Goblet cells. The presence of goblet cells is required for the definitive diagnosis of Barrett esophagus.',
    clinicalPearl: 'Barrett Esophagus hallmark: Stratified squamous → Simple columnar with GOBLET CELLS (Alcian blue positive).',
    difficulty: 'simple',
    isOfficial: true
  },

  // =========================================================================
  // THORAX, LUNGS & PLEURA (topic-thorax-lungs)
  // =========================================================================
  {
    id: 'q-tx-1',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Foreign Body Aspiration Bronchial Geometry',
    type: 'clinical_vignette',
    question: 'A 2-year-old child aspirates a whole raw peanut while laughing. Bronchoscopy is performed to retrieve the foreign object. Into which bronchial passage did the aspirated object most likely lodge, and what anatomical feature accounts for this predilection?',
    options: [
      'Right mainstem bronchus; it is wider, shorter, and more vertically oriented',
      'Left mainstem bronchus; it has a wider lumen to accommodate aortic pulsation',
      'Left superior lobar bronchus; it branches at a sharper horizontal angle',
      'Right middle lobar bronchus; it arises anteriorly directly from the carina'
    ],
    correctAnswerIndex: 0,
    explanation: 'The right mainstem (principal) bronchus is wider, shorter (~2.5 cm vs 5 cm), and runs more vertically (25° angle from the vertical vs 45° for the left). Consequently, aspirated foreign bodies (peanuts, teeth, food particles) preferentially enter the right mainstem bronchus and settle in the right lower or middle lobes.',
    clinicalPearl: 'Foreign body aspiration rule: Right mainstem bronchus = wider, shorter, more vertical.',
    difficulty: 'simple',
    isOfficial: true,
    diagramId: 'diagram-lungs'
  },
  {
    id: 'q-tx-2',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Intercostal Neurovascular Bundle Protection Landmark',
    type: 'mcq',
    question: 'When performing a thoracentesis or placing a chest thoracostomy tube for pleural effusion, along which rib margin should the needle or trocar be advanced to avoid lacerating the intercostal neurovascular bundle?',
    options: [
      'Directly on the superior border of the lower rib',
      'Directly on the inferior border of the upper rib',
      'Directly through the middle of the intercostal space',
      'Immediately beneath the subcostal groove'
    ],
    correctAnswerIndex: 0,
    explanation: 'The intercostal neurovascular bundle courses in the subcostal groove along the INFERIOR border of each rib in the order of VAN (Vein superior, Artery intermediate, Nerve inferior). To avoid injuring these structures, any thoracentesis needle or chest tube must be placed directly over the SUPERIOR border of the lower rib.',
    clinicalPearl: 'VAN bundle: Vein, Artery, Nerve in the subcostal groove at the inferior margin of the rib. Needle passes OVER the superior border of the rib below.',
    difficulty: 'hard',
    isOfficial: true,
    diagramId: 'diagram-lungs'
  },
  {
    id: 'q-tx-3',
    subjectId: 'subj-anatomy',
    topicId: 'topic-thorax-lungs',
    topicTitle: 'Thoracic Wall, Lungs, Pleura & Tracheobronchial Tree',
    title: 'Thoracentesis Safe Zone & Pleural Recess',
    type: 'short_answer',
    question: 'What is the recommended anatomical intercostal level for diagnostic thoracentesis at the midaxillary line during full expiration to tap the costodiaphragmatic recess without puncturing the abdominal diaphragm or liver?',
    shortAnswerKeywords: ['8th to 10th', '8 to 10', '8th-10th', '8-10', '9th intercostal', '8th or 9th'],
    modelAnswer: 'Between the 8th and 10th intercostal spaces at the midaxillary line.',
    explanation: 'The lungs end at rib 8 at the midaxillary line, but the parietal pleura extends down to rib 10, creating the costodiaphragmatic recess. Performing thoracentesis between ribs 8 and 10 (commonly 9th intercostal space) during expiration safely samples fluid without piercing lung parenchyma or penetrating the abdominal viscera.',
    clinicalPearl: 'Midaxillary line thoracentesis: 8th to 10th intercostal space (lung ends at rib 8; pleura ends at rib 10).',
    difficulty: 'hard',
    isOfficial: true,
    diagramId: 'diagram-lungs'
  },

  // =========================================================================
  // ABDOMEN & INGUINAL CANAL (topic-abdomen-peritoneum)
  // =========================================================================
  {
    id: 'q-abd-1',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Direct vs Indirect Inguinal Hernia Vessel Landmark',
    type: 'clinical_vignette',
    question: 'During laparoscopic repair of a groin hernia, the surgeon identifies a peritoneal defect that protrudes through the abdominal wall MEDIAL to the inferior epigastric artery and vein within the floor of Hesselbach triangle. What type of hernia is this, and what is its primary predisposing factor?',
    options: [
      'Direct inguinal hernia; acquired weakness of the transversalis fascia',
      'Indirect inguinal hernia; patent embryonic processus vaginalis',
      'Femoral hernia; enlargement of the femoral ring',
      'Obturator hernia; relaxation of the pelvic diaphragm'
    ],
    correctAnswerIndex: 0,
    explanation: 'Direct inguinal hernias occur MEDIAL to the inferior epigastric vessels through the floor of Hesselbach triangle, caused by acquired mechanical weakness of the transversalis fascia in older adults. Indirect hernias occur LATERAL to the inferior epigastric vessels through the deep inguinal ring due to a patent processus vaginalis.',
    clinicalPearl: 'Mnemonic: "MDs don\'t lie" → Medial to epigastrics = Direct; Lateral to epigastrics = Indirect.',
    difficulty: 'hard',
    isOfficial: true,
    diagramId: 'diagram-inguinal'
  },
  {
    id: 'q-abd-2',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Internal Spermatic Fascia Origin Layer',
    type: 'mcq',
    question: 'As the testicle descends during embryogenesis, it carries successive layers of the anterior abdominal wall into the scrotum. The innermost covering of the spermatic cord, the Internal Spermatic Fascia, is directly derived from which anatomical structure?',
    options: [
      'Transversalis fascia',
      'Internal oblique muscle aponeurosis',
      'External oblique muscle aponeurosis',
      'Transversus abdominis muscle'
    ],
    correctAnswerIndex: 0,
    explanation: 'The internal spermatic fascia is derived from the transversalis fascia at the deep inguinal ring. The cremasteric muscle and fascia are derived from the internal oblique muscle. The external spermatic fascia is derived from the external oblique aponeurosis at the superficial ring. Note: Transversus abdominis DOES NOT contribute to the spermatic cord coverings!',
    clinicalPearl: 'Spermatic cord coverings mnemonic: "ICE T" → Internal spermatic (Transversalis), Cremasteric (Internal oblique), External spermatic (External oblique). Transversus abdominis is absent.',
    difficulty: 'difficult',
    isOfficial: true,
    diagramId: 'diagram-inguinal'
  },
  {
    id: 'q-abd-3',
    subjectId: 'subj-anatomy',
    topicId: 'topic-abdomen-peritoneum',
    topicTitle: 'Anterior Abdominal Wall, Inguinal Canal & Peritoneal Cavity',
    title: 'Femoral Hernia Boundary & Incarceration Risk',
    type: 'short_answer',
    question: 'Which rigid ligament forms the medial boundary of the femoral ring, accounting for the exceptionally high risk of strangulation in femoral hernias?',
    shortAnswerKeywords: ['lacunar ligament', 'lacunar', 'gimbernat', 'gimbernat ligament'],
    modelAnswer: 'Lacunar ligament (Gimbernat ligament).',
    explanation: 'The femoral ring is bounded anteriorly by the inguinal ligament, posteriorly by the pectineal (Cooper) ligament, laterally by the femoral vein, and medially by the sharp, rigid crescentic margin of the Lacunar ligament (Gimbernat). This unyielding medial border makes femoral hernias prone to acute incarceration and strangulation.',
    clinicalPearl: 'Femoral ring boundaries: Inguinal ligament (anterior), Lacunar ligament (medial), Femoral vein (lateral), Pectineal ligament (posterior).',
    difficulty: 'hard',
    isOfficial: true,
    diagramId: 'diagram-inguinal'
  },

  // =========================================================================
  // NEUROANATOMY, BRAINSTEM & CIRCLE OF WILLIS (topic-neuroanatomy-brainstem)
  // =========================================================================
  {
    id: 'q-na-1',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Lateral Medullary (Wallenberg) Syndrome Vascular Occlusion',
    type: 'clinical_vignette',
    question: 'A 60-year-old male with atrial fibrillation presents with sudden severe vertigo, nystagmus, hoarseness, dysphagia, right Horner syndrome, right limb ataxia, and loss of pain and temperature sensation over the right face and left body. Occlusion of which cerebral artery accounts for this clinical constellation?',
    options: [
      'Posterior Inferior Cerebellar Artery (PICA)',
      'Anterior Inferior Cerebellar Artery (AICA)',
      'Basilar Artery paramedian branches',
      'Posterior Cerebral Artery (PCA)'
    ],
    correctAnswerIndex: 0,
    explanation: 'This describes Lateral Medullary (Wallenberg) syndrome caused by occlusion of the Posterior Inferior Cerebellar Artery (PICA) or vertebral artery. Infarction of the nucleus ambiguus (CN IX, X) causes hoarseness and dysphagia; spinal trigeminal nucleus causes ipsilateral facial numbness; spinothalamic tract causes contralateral body numbness; sympathetic tracts cause ipsilateral Horner syndrome; and vestibular nuclei cause vertigo and nystagmus.',
    clinicalPearl: 'Mnemonic: "Don\'t pick a (PICA) horse that can\'t eat": PICA infarct = Nucleus ambiguus damage = Dysphagia and Hoarseness.',
    difficulty: 'difficult',
    isOfficial: true,
    diagramId: 'diagram-circle-of-willis'
  },
  {
    id: 'q-na-2',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Anterior Communicating Artery (ACom) Saccular Aneurysm Deficit',
    type: 'mcq',
    question: 'A 42-year-old woman experiences severe progressive headaches. Visual field testing demonstrates bitemporal hemianopsia. Cerebral angiography identifies an expanding unruptured saccular (berry) aneurysm of the Circle of Willis. Which artery is the aneurysm originating from?',
    options: [
      'Anterior Communicating Artery (ACom)',
      'Middle Cerebral Artery (MCA) bifurcation',
      'Posterior Communicating Artery (PCom)',
      'Superior Cerebellar Artery (SCA)'
    ],
    correctAnswerIndex: 0,
    explanation: 'The Anterior Communicating Artery (ACom) is the single most common site for saccular (berry) aneurysms of the Circle of Willis (accounting for ~40% of cases). As an ACom aneurysm expands inferiorly, it compresses the central optic chiasm, producing bitemporal hemianopsia (loss of peripheral temporal visual fields in both eyes).',
    clinicalPearl: 'ACom aneurysm = Optic chiasm compression → Bitemporal hemianopsia. PCom aneurysm = CN III compression → Mydriasis, ptosis, down-and-out pupil.',
    difficulty: 'hard',
    isOfficial: true,
    diagramId: 'diagram-circle-of-willis'
  },
  {
    id: 'q-na-3',
    subjectId: 'subj-anatomy',
    topicId: 'topic-neuroanatomy-brainstem',
    topicTitle: 'Brainstem, Spinal Cord Tracts & Circle of Willis',
    title: 'Brown-Séquard Spinal Cord Hemisection Deficits',
    type: 'clinical_vignette',
    question: 'A 28-year-old man sustains a penetrating stab wound to his back that results in complete hemisection of the right half of his thoracic spinal cord at the T8 level (Brown-Séquard syndrome). Which of the following neurological deficits will be observed below the level of the lesion?',
    options: [
      'Ipsilateral motor paralysis and vibration loss; contralateral pain and temperature loss',
      'Contralateral motor paralysis and vibration loss; ipsilateral pain and temperature loss',
      'Bilateral loss of pain and temperature with preserved motor power',
      'Ipsilateral loss of all modalities with preserved contralateral function'
    ],
    correctAnswerIndex: 0,
    explanation: 'In Brown-Séquard syndrome (spinal cord hemisection): The lateral corticospinal tract and dorsal columns have already decussated higher up (in the medulla), producing IPSILATERAL spastic motor paralysis and IPSILATERAL loss of vibration/proprioception. The spinothalamic tract decussates 1-2 spinal levels above entry, so its transection produces CONTRALATERAL loss of pain and temperature sensation below the lesion.',
    clinicalPearl: 'Brown-Séquard rule: Same-side (ipsilateral) motor & vibration loss; Opposite-side (contralateral) pain & temperature loss.',
    difficulty: 'difficult',
    isOfficial: true,
    diagramId: 'diagram-circle-of-willis'
  },

  // =========================================================================
  // PULMONARY MECHANICS & SPIROMETRY (topic-respiratory-mechanics)
  // =========================================================================
  {
    id: 'q-resp-1',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'Lung Volume Non-Measurable by Simple Spirometry',
    type: 'mcq',
    question: 'A 50-year-old patient undergoes routine pulmonary function testing. Which of the following lung volumes or capacities CANNOT be determined by standard simple spirometry alone?',
    options: [
      'Residual Volume (RV) and Functional Residual Capacity (FRC)',
      'Vital Capacity (VC) and Tidal Volume (TV)',
      'Inspiratory Capacity (IC) and Inspiratory Reserve Volume (IRV)',
      'Expiratory Reserve Volume (ERV) and Forced Vital Capacity (FVC)'
    ],
    correctAnswerIndex: 0,
    explanation: 'Simple spirometry measures only the volume of gas that can be actively moved into or out of the lungs. Because the Residual Volume (RV) remains trapped in the alveoli even after maximal forced expiration, it cannot be exhaled into the spirometer. Consequently, any capacity that includes RV (such as Functional Residual Capacity [FRC = ERV + RV] and Total Lung Capacity [TLC = VC + RV]) requires body plethysmography or helium dilution.',
    clinicalPearl: 'Simple spirometry CANNOT measure RV, FRC, or TLC. (Remember: Anything containing RV cannot be measured by spirometry alone!).',
    difficulty: 'simple',
    isOfficial: true,
    diagramId: 'diagram-spirometry'
  },
  {
    id: 'q-resp-2',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'Diagnostic FEV1/FVC Ratio in Obstructive Lung Disease',
    type: 'short_answer',
    question: 'According to GOLD international guidelines, a post-bronchodilator FEV1/FVC ratio below what percentage threshold is the diagnostic criteria confirming airflow limitation in Chronic Obstructive Pulmonary Disease (COPD)?',
    shortAnswerKeywords: ['70%', '70 percent', '0.70', '0.7', '70'],
    modelAnswer: 'Less than 70% (0.70).',
    explanation: 'A fixed post-bronchodilator FEV1/FVC ratio of < 0.70 (< 70%) confirms the presence of persistent airflow limitation diagnostic of COPD. In restrictive lung disease, the ratio is normal or elevated (≥ 80%).',
    clinicalPearl: 'FEV1/FVC < 70% = Obstructive defect (Asthma, COPD). FEV1/FVC ≥ 80% with low TLC = Restrictive defect (Idiopathic Pulmonary Fibrosis).',
    difficulty: 'simple',
    isOfficial: true,
    diagramId: 'diagram-spirometry'
  },
  {
    id: 'q-resp-3',
    subjectId: 'subj-physiology',
    topicId: 'topic-respiratory-mechanics',
    topicTitle: 'Pulmonary Mechanics, Gas Exchange & Spirometry',
    title: 'Alveolar Gas Equation & A-a Gradient',
    type: 'mcq',
    question: 'A 24-year-old male with severe heroin overdose is brought to the emergency department with a respiratory rate of 6 breaths/min. Arterial blood gas shows PaO2 60 mmHg and PaCO2 64 mmHg breathing ambient room air at sea level (PIO2 = 150 mmHg, respiratory quotient R = 0.8). What is his calculated A-a oxygen gradient, and what does it reveal about his lung parenchyma?',
    options: [
      '10 mmHg; normal A-a gradient confirming pure hypoventilation without intrinsic lung disease',
      '35 mmHg; elevated A-a gradient indicating acute aspiration pneumonia',
      '0 mmHg; complete alveolar equilibration',
      '50 mmHg; severe ventilation-perfusion mismatch'
    ],
    correctAnswerIndex: 0,
    explanation: 'Using the Alveolar Gas Equation: PAO2 = PIO2 - (PaCO2 / R) = 150 - (64 / 0.8) = 150 - 80 = 70 mmHg. The A-a gradient is PAO2 - PaO2 = 70 - 60 = 10 mmHg. A normal A-a gradient (< 15 mmHg) confirms that the hypoxemia is caused exclusively by central hypoventilation (CNS depression from opioids), not intrinsic pulmonary pathology.',
    clinicalPearl: 'Hypoxemia with NORMAL A-a gradient = Hypoventilation (opioids, neuromuscular weakness) or High Altitude. Hypoxemia with ELEVATED A-a gradient = V/Q mismatch, Diffusion defect, or Shunt.',
    difficulty: 'difficult',
    isOfficial: true,
    diagramId: 'diagram-spirometry'
  },

  // =========================================================================
  // ENDOCRINE PHYSIOLOGY & AXES (topic-endocrine-axes)
  // =========================================================================
  {
    id: 'q-endo-1',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: 'High-Dose Dexamethasone Suppression in Cushing Disease',
    type: 'clinical_vignette',
    question: 'A 35-year-old woman presents with purple abdominal striae, central obesity, and proximal muscle weakness. Laboratory evaluation reveals elevated 24-hour urinary free cortisol that fails to suppress with 1 mg of dexamethasone. However, administration of high-dose (8 mg) dexamethasone results in a 75% reduction in morning serum cortisol. What is the diagnosis?',
    options: [
      'Cushing Disease (ACTH-secreting pituitary adenoma)',
      'Ectopic ACTH secretion from small cell lung cancer',
      'Cortisol-secreting adrenal adenoma',
      'Primary adrenal cortical carcinoma'
    ],
    correctAnswerIndex: 0,
    explanation: 'Cushing Disease is caused by a benign ACTH-secreting pituitary corticotrope adenoma. These adenomatous cells retain partial negative feedback sensitivity: they do not suppress with low-dose dexamethasone, but high-dose dexamethasone suppresses ACTH and cortisol by >50%. In contrast, ectopic ACTH tumors and adrenal cortisol-producing adenomas do not suppress even with high doses.',
    clinicalPearl: 'High-dose dexamethasone suppression test: Suppresses = Cushing Disease (pituitary adenoma); Fails to suppress = Ectopic ACTH (small cell lung cancer) or Adrenal tumor.',
    difficulty: 'hard',
    isOfficial: true
  },
  {
    id: 'q-endo-2',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: 'Mechanism of Hyperpigmentation in Addison Disease',
    type: 'short_answer',
    question: 'In primary adrenal insufficiency (Addison disease), generalized hyperpigmentation of palmar creases and buccal mucosa occurs because excessive ACTH synthesis from the anterior pituitary shares which common precursor polypeptide that also yields alpha-MSH?',
    shortAnswerKeywords: ['pro-opiomelanocortin', 'proopiomelanocortin', 'pomc'],
    modelAnswer: 'Pro-opiomelanocortin (POMC).',
    explanation: 'Loss of adrenal cortisol production removes negative feedback on the hypothalamus and pituitary, triggering massive transcription of the pro-opiomelanocortin (POMC) gene. Cleavage of POMC produces both ACTH and alpha-Melanocyte-Stimulating Hormone (alpha-MSH), which stimulates melanin synthesis in cutaneous melanocytes.',
    clinicalPearl: 'Addison disease hyperpigmentation is due to elevated POMC cleavage into ACTH and MSH. Secondary adrenal insufficiency (pituitary failure) does NOT cause hyperpigmentation.',
    difficulty: 'simple',
    isOfficial: true
  },
  {
    id: 'q-endo-3',
    subjectId: 'subj-physiology',
    topicId: 'topic-endocrine-axes',
    topicTitle: 'Endocrine Axes: Hypothalamic-Pituitary, Thyroid & Adrenal',
    title: 'Parathyroid Hormone (PTH) Renal Transport Actions',
    type: 'mcq',
    question: 'Parathyroid Hormone (PTH) maintains extracellular ionized calcium concentration through direct actions on the renal tubular nephron. Which dual tubular transport alterations are mediated by PTH?',
    options: [
      'Increases Ca2+ reabsorption in the DCT; decreases phosphate reabsorption in the PCT',
      'Increases both Ca2+ and phosphate reabsorption in the thick ascending limb',
      'Decreases Ca2+ reabsorption in the DCT; increases phosphate reabsorption in the PCT',
      'Inhibits all divalent cation reabsorption in the collecting duct'
    ],
    correctAnswerIndex: 0,
    explanation: 'PTH acts on the Distal Convoluted Tubule (DCT) to stimulate TRPV5 channels and basolateral Na+/Ca2+ exchangers, increasing calcium reabsorption. Concurrently, PTH acts on the Proximal Convoluted Tubule (PCT) to downregulate sodium-phosphate cotransporters (NaPi-IIa), promoting urinary phosphate excretion ("Phosphate Trashing Hormone") to prevent calcium phosphate precipitation in tissues.',
    clinicalPearl: 'PTH actions: Increases serum Ca2+, decreases serum Phosphate ("Phosphate Trashing Hormone"), and stimulates renal 1-alpha-hydroxylase to activate Vitamin D.',
    difficulty: 'simple',
    isOfficial: true
  }
];


