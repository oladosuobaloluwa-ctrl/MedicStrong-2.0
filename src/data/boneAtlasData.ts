export interface BoneAtlasPlate {
  id: string;
  boneName: string;
  region: 'Upper Limb' | 'Lower Limb' | 'Axial & Thorax' | 'Skull & Neurocranium';
  type: string;
  title: string;
  anatomicalClassification: string;
  overview: string;
  ossification: string;
  majorLandmarks: Array<{
    name: string;
    location: string;
    clinicalSignificance: string;
  }>;
  oinaSummary: {
    musclesOriginating: string;
    musclesInserting: string;
    innervationRoots: string;
    keyKinematicAction: string;
  };
  fractureBiomechanics: string;
  highYieldBoardPearls: string[];
  svg: string;
}

export const BONE_ATLAS_PLATES: BoneAtlasPlate[] = [
  // 1. CLAVICLE
  {
    id: 'plate-clavicle',
    boneName: 'Clavicle (Collar Bone)',
    region: 'Upper Limb',
    type: 'clavicle',
    title: 'Clavicle: Superior & Inferior Osteology, Muscular Attachments & Fracture Dynamics',
    anatomicalClassification: 'Modified Long Bone (Horizontal long bone lacking a true medullary marrow cavity)',
    overview: 'The clavicle is an S-shaped modified long bone that acts as a rigid horizontal strut holding the upper limb away from the thoracic wall to maximize arm mobility. It articulates medially with the manubrium sterni at the sternoclavicular (SC) joint and laterally with the acromion of the scapula at the acromioclavicular (AC) joint.',
    ossification: 'The FIRST bone in the human body to begin ossification (weeks 5–6 of intrauterine life via intramembranous ossification). The sternal secondary epiphysis is the LAST in the body to fuse (ages 21–25).',
    majorLandmarks: [
      { name: 'Sternal End (Medial 2/3)', location: 'Medial articular facet, convex anteriorly', clinicalSignificance: 'Forms SC joint with fibrocartilaginous disc. Posterior SC dislocation is a life-threatening trauma emergency due to compression of the trachea, esophagus, and great mediastinal vessels.' },
      { name: 'Fracture Zone (Junction of Middle & Lateral 1/3)', location: 'Transition between medial convex curvature and lateral concave curvature', clinicalSignificance: 'Weakest structural point of the bone (80% of all clavicular fractures). Medial fragment is pulled superiorly by Sternocleidomastoid (SCM); lateral fragment is pulled inferomedially by arm gravity and Pectoralis Major.' },
      { name: 'Subclavian Groove & Subclavius', location: 'Inferior surface of middle third of shaft', clinicalSignificance: 'Houses subclavius muscle, which forms a soft-tissue shield cushioning the underlying Subclavian Artery, Subclavian Vein, and Brachial Plexus from sharp fracture fragments.' },
      { name: 'Conoid Tubercle & Trapezoid Line', location: 'Inferior surface of lateral third', clinicalSignificance: 'Attachments for the bipartite Coracoclavicular Ligament (conoid & trapezoid bands). Rupture causes complete acromioclavicular dislocation (Grade III AC separation with "piano-key" sign).' }
    ],
    oinaSummary: {
      musclesOriginating: 'Pectoralis Major (clavicular head: anterior medial 1/2), Deltoid (anterior border of lateral 1/3), Sternocleidomastoid (superior surface medial 1/3)',
      musclesInserting: 'Trapezius (posterior border lateral 1/3), Subclavius (subclavian groove)',
      innervationRoots: 'Supraclavicular nerves (C3, C4) provide cutaneous sensation over clavicle; Nerve to subclavius (C5, C6); CN XI & C3-C4 for Trapezius; Lateral Pectoral n. for Pec Major',
      keyKinematicAction: 'Strut transmission of forces from upper extremity to axial skeleton; elevation and axial rotation during overhead arm abduction'
    },
    fractureBiomechanics: 'FOOSH (Fall On Outstretched Hand) transmits kinetic shock up radius and humerus into clavicle. The abrupt change in cross-sectional curvature at the junction of the medial two-thirds and lateral third concentrates shear stress, causing transverse or comminuted fractures with step-off deformity.',
    highYieldBoardPearls: [
      'First bone to ossify (week 5–6 intramembranously) and last epiphysis to fuse (sternal end at age 21–25).',
      'In middle-third fracture: SCM pulls medial fragment UP; Gravity + Pec Major pull lateral fragment DOWN and IN.',
      'The subclavius muscle shields the subclavian vessels and brachial plexus directly posterior to the middle third.'
    ],
    svg: `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
      <defs>
        <linearGradient id="clavGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc" />
          <stop offset="30%" stop-color="#e2e8f0" />
          <stop offset="70%" stop-color="#cbd5e1" />
          <stop offset="100%" stop-color="#94a3b8" />
        </linearGradient>
        <filter id="boneShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="3" dy="5" stdDeviation="5" flood-color="#000" flood-opacity="0.6" />
        </filter>
      </defs>
      <rect width="800" height="520" fill="#0b1120" rx="16" />
      <g opacity="0.06" stroke="#38bdf8" stroke-width="1">
        <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
        <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
      </g>
      <!-- SUPERIOR ASPECT -->
      <g transform="translate(0, 10)">
        <text x="40" y="30" fill="#38bdf8" font-size="13" font-weight="900" letter-spacing="1">A. SUPERIOR VIEW (SMOOTH SUBCUTANEOUS ASPECT)</text>
        <text x="40" y="46" fill="#94a3b8" font-size="10" font-weight="600">Medial 2/3 Convex Anteriorly · Lateral 1/3 Concave Anteriorly · Easily Palpable Subcutaneously</text>
        <!-- Bone body -->
        <path d="M 80 110 C 80 80, 130 75, 170 85 C 260 105, 360 115, 460 90 C 560 65, 660 70, 710 95 C 730 105, 730 130, 705 140 C 640 160, 550 145, 450 135 C 340 125, 230 150, 150 145 C 100 140, 80 130, 80 110 Z" 
              fill="url(#clavGrad)" stroke="#64748b" stroke-width="3" filter="url(#boneShadow)" />
        <!-- Pectoralis Major origin -->
        <path d="M 140 145 C 230 150, 320 135, 410 130" stroke="#f43f5e" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.9" />
        <text x="240" y="168" fill="#f43f5e" font-size="9.5" font-weight="800">● Origin: Pectoralis Major (Clavicular Head)</text>
        <!-- SCM origin -->
        <path d="M 100 85 C 150 78, 220 88, 260 95" stroke="#f43f5e" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9" />
        <text x="120" y="65" fill="#f43f5e" font-size="9.5" font-weight="800">● Origin: Sternocleidomastoid (SCM Head)</text>
        <!-- Deltoid origin -->
        <path d="M 520 120 C 600 135, 680 135, 700 125" stroke="#f43f5e" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9" />
        <text x="540" y="155" fill="#f43f5e" font-size="9.5" font-weight="800">● Origin: Deltoid (Anterior)</text>
        <!-- Trapezius insertion -->
        <path d="M 530 75 C 600 70, 670 75, 705 90" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9" />
        <text x="560" y="60" fill="#38bdf8" font-size="9.5" font-weight="800">■ Insertion: Trapezius</text>
        <!-- Sternal & Acromial Facets -->
        <circle cx="85" cy="115" r="7" fill="#10b981" stroke="#fff" stroke-width="2" />
        <text x="30" y="138" fill="#10b981" font-size="9" font-weight="800">Sternal End (SC Joint)</text>
        <circle cx="715" cy="108" r="7" fill="#10b981" stroke="#fff" stroke-width="2" />
        <text x="690" y="130" fill="#10b981" font-size="9" font-weight="800">Acromial End (AC Joint)</text>
        <!-- Fracture line -->
        <line x1="470" y1="60" x2="470" y2="160" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="4,4" />
        <rect x="410" y="100" width="125" height="22" rx="4" fill="#78350f" stroke="#fbbf24" stroke-width="1.5" />
        <text x="472" y="115" fill="#fef08a" font-size="9" font-weight="900" text-anchor="middle">⚡ 80% FRACTURE ZONE</text>
      </g>
      <!-- INFERIOR ASPECT -->
      <g transform="translate(0, 240)">
        <text x="40" y="30" fill="#38bdf8" font-size="13" font-weight="900" letter-spacing="1">B. INFERIOR VIEW (ROUGH LIGAMENTOUS LANDMARKS & SUBCLAVIAN GROOVE)</text>
        <text x="40" y="46" fill="#94a3b8" font-size="10" font-weight="600">Costoclavicular Impression · Subclavian Groove · Conoid Tubercle · Trapezoid Line</text>
        <!-- Bone body -->
        <path d="M 80 110 C 80 80, 130 75, 170 85 C 260 105, 360 115, 460 90 C 560 65, 660 70, 710 95 C 730 105, 730 130, 705 140 C 640 160, 550 145, 450 135 C 340 125, 230 150, 150 145 C 100 140, 80 130, 80 110 Z" 
              fill="url(#clavGrad)" stroke="#64748b" stroke-width="3" filter="url(#boneShadow)" />
        <!-- Costoclavicular Impression -->
        <ellipse cx="140" cy="118" rx="18" ry="10" fill="#334155" stroke="#94a3b8" stroke-width="1.5" />
        <text x="140" y="145" fill="#cbd5e1" font-size="9" font-weight="800" text-anchor="middle">Costoclavicular Impression</text>
        <text x="140" y="157" fill="#64748b" font-size="8" text-anchor="middle">(Anchors to 1st Rib Cartilage)</text>
        <!-- Subclavian Groove -->
        <rect x="290" y="105" width="160" height="16" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5" />
        <text x="370" y="117" fill="#38bdf8" font-size="9" font-weight="800" text-anchor="middle">Subclavian Groove (Subclavius Insertion)</text>
        <text x="370" y="142" fill="#f43f5e" font-size="8.5" font-weight="700" text-anchor="middle">Buffers Subclavian Artery, Vein & Brachial Plexus</text>
        <!-- Conoid Tubercle & Trapezoid Line -->
        <circle cx="580" cy="122" r="9" fill="#f59e0b" stroke="#fff" stroke-width="2" />
        <text x="580" y="150" fill="#fbbf24" font-size="9" font-weight="800" text-anchor="middle">Conoid Tubercle</text>
        <line x1="620" y1="110" x2="665" y2="125" stroke="#f59e0b" stroke-width="5" stroke-linecap="round" />
        <text x="650" y="150" fill="#fbbf24" font-size="9" font-weight="800" text-anchor="middle">Trapezoid Line</text>
      </g>
      <!-- Clinical Summary Footnote -->
      <g transform="translate(40, 465)">
        <rect width="720" height="42" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1" />
        <text x="20" y="18" fill="#a5b4fc" font-size="9.5" font-weight="800">CLINICAL DISPLACEMENT VECTOR IN FRACTURES:</text>
        <text x="20" y="32" fill="#e0e7ff" font-size="9" font-weight="500">Medial fragment elevated SUPERIORLY by Sternocleidomastoid (SCM) · Lateral fragment depressed INFEROMEDIALLY by arm weight & Pectoralis Major</text>
      </g>
    </svg>`
  },

  // 2. SCAPULA
  {
    id: 'plate-scapula',
    boneName: 'Scapula (Shoulder Blade)',
    region: 'Upper Limb',
    type: 'scapula',
    title: 'Scapula: Anterior (Costal) & Posterior Osteology, Rotator Cuff Beds & Landmarks',
    anatomicalClassification: 'Flat Triangular Bone (Pectoral girdle posterior anchor)',
    overview: 'The scapula is a flat, triangular bone located on the posterolateral aspect of the thoracic cage spanning ribs 2 through 7. It provides attachments for 17 muscles and forms the glenohumeral joint with the humerus head and the acromioclavicular joint with the clavicle.',
    ossification: 'One primary center in the body (appears week 8 embryo). Seven or more secondary centers: coracoid process (first year), acromion (puberty, fuses age 20), medial border, inferior angle.',
    majorLandmarks: [
      { name: 'Spine of Scapula & Acromion', location: 'Prominent posterior ridge continuing laterally as flattened acromion', clinicalSignificance: 'Separates supraspinous and infraspinous fossae. Subacromial space houses supraspinatus tendon; subacromial bursitis and impingement syndrome occur here during arm abduction.' },
      { name: 'Coracoid Process', location: 'Hook-like anterolateral projection superior to glenoid cavity', clinicalSignificance: 'Attachment for Coracobrachialis, Biceps brachii (short head), Pectoralis Minor ("Three muscles attach to coracoid"). Also anchors coracoacromial and coracoclavicular ligaments.' },
      { name: 'Glenoid Cavity & Tubercles', location: 'Shallow pear-shaped lateral articular socket', clinicalSignificance: 'Articulates with head of humerus. Glenoid labrum deepens socket (SLAP tear: Superior Labrum Anterior to Posterior). Supraglenoid tubercle = Long head of Biceps; Infraglenoid tubercle = Long head of Triceps.' },
      { name: 'Suprascapular Notch', location: 'Medial to root of coracoid on superior border', clinicalSignificance: 'Bridged by Superior Transverse Scapular Ligament. Mnemonic: "Army [Suprascapular Artery] goes over the bridge; Navy [Suprascapular Nerve] goes under". Nerve entrapment causes wasting of Supraspinatus and Infraspinatus.' },
      { name: 'Medial Border & Winged Scapula', location: 'Vertebral border parallel to spinous processes', clinicalSignificance: 'Site of Serratus Anterior insertion. Lesion of Long Thoracic Nerve (C5, C6, C7 - "Wings fly to heaven") causes paralysis of Serratus Anterior and classic Winged Scapula when pushing against a wall.' }
    ],
    oinaSummary: {
      musclesOriginating: 'Supraspinatus, Infraspinatus, Subscapularis, Teres Minor, Teres Major, Biceps Brachii (Short & Long heads), Triceps (Long head), Omohyoid, Coracobrachialis, Deltoid',
      musclesInserting: 'Trapezius, Serratus Anterior, Pectoralis Minor, Levator Scapulae, Rhomboid Major, Rhomboid Minor',
      innervationRoots: 'Suprascapular n. (C5, C6); Axillary n. (C5, C6); Long Thoracic n. (C5-C7); Dorsal Scapular n. (C5); Subscapular nerves (C5, C6)',
      keyKinematicAction: 'Scapulohumeral rhythm (2:1 ratio: for every 3° of arm abduction, 2° occurs at glenohumeral joint and 1° occurs through scapular rotation)'
    },
    fractureBiomechanics: 'Protected by thick muscular cushions (subscapularis anteriorly, infraspinatus posteriorly). High-energy blunt trauma (motor vehicle collision, crushing injury) is required to fracture the scapular body. Frequently associated with pulmonary contusions, rib fractures, and pneumothorax.',
    highYieldBoardPearls: [
      'Army over bridge, Navy under bridge: Suprascapular artery passes ABOVE transverse ligament; Suprascapular nerve passes BELOW notch.',
      'Winging of scapula = Damage to Long Thoracic Nerve (roots C5-C7) during radical mastectomy or axillary node dissection.',
      'Rotator Cuff muscles (SITS): Supraspinatus (abduction 0-15°), Infraspinatus (external rotation), Teres Minor (external rotation), Subscapularis (internal rotation).'
    ],
    svg: `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
      <defs>
        <linearGradient id="scapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc" />
          <stop offset="35%" stop-color="#e2e8f0" />
          <stop offset="70%" stop-color="#cbd5e1" />
          <stop offset="100%" stop-color="#94a3b8" />
        </linearGradient>
      </defs>
      <rect width="800" height="520" fill="#090d16" rx="16" />
      <g opacity="0.06" stroke="#38bdf8" stroke-width="1">
        <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
        <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
      </g>
      <!-- LEFT: ANTERIOR (COSTAL) VIEW -->
      <g transform="translate(40, 20)">
        <text x="10" y="24" fill="#38bdf8" font-size="13" font-weight="900">A. ANTERIOR (COSTAL) SURFACE</text>
        <text x="10" y="40" fill="#94a3b8" font-size="10" font-weight="600">Subscapular Fossa · Coracoid Process · Serratus Anterior Bed</text>
        <!-- Scapula triangular body -->
        <path d="M 120 70 C 180 65, 230 75, 260 90 C 270 120, 265 170, 250 220 C 210 320, 150 410, 110 430 C 95 410, 60 260, 50 160 C 45 100, 70 75, 120 70 Z" 
              fill="url(#scapGrad)" stroke="#64748b" stroke-width="2.5" />
        <!-- Subscapular fossa ridges -->
        <path d="M 80 180 Q 150 200, 220 180" stroke="#94a3b8" stroke-width="2" fill="none" opacity="0.5" />
        <path d="M 90 230 Q 160 250, 210 240" stroke="#94a3b8" stroke-width="2" fill="none" opacity="0.5" />
        <path d="M 100 280 Q 150 300, 190 300" stroke="#94a3b8" stroke-width="2" fill="none" opacity="0.5" />
        <text x="150" y="220" fill="#334155" font-size="10" font-weight="900" text-anchor="middle">SUBSCAPULAR FOSSA</text>
        <text x="150" y="235" fill="#e11d48" font-size="9" font-weight="800" text-anchor="middle">(Origin: Subscapularis)</text>
        <!-- Coracoid Process -->
        <path d="M 230 85 C 220 60, 240 40, 270 45 C 290 50, 290 70, 260 85 Z" fill="#cbd5e1" stroke="#475569" stroke-width="2" />
        <text x="290" y="45" fill="#f59e0b" font-size="9" font-weight="800">Coracoid Process</text>
        <text x="290" y="58" fill="#94a3b8" font-size="7.5">(Biceps short, Coracobrachialis, Pec Minor)</text>
        <!-- Acromion peaking over -->
        <path d="M 270 95 C 310 90, 320 120, 290 140 Z" fill="#94a3b8" stroke="#475569" stroke-width="2" />
        <text x="325" y="115" fill="#38bdf8" font-size="9" font-weight="800">Acromion</text>
        <!-- Glenoid cavity lateral edge -->
        <ellipse cx="260" cy="140" rx="10" ry="24" fill="#38bdf8" opacity="0.4" stroke="#0284c7" stroke-width="2" />
        <text x="260" y="180" fill="#38bdf8" font-size="9" font-weight="800" text-anchor="middle">Glenoid Cavity</text>
        <!-- Medial border - Serratus Anterior -->
        <path d="M 50 160 L 110 430" stroke="#10b981" stroke-width="5" stroke-linecap="round" fill="none" />
        <text x="20" y="320" fill="#10b981" font-size="9" font-weight="800" transform="rotate(-75 20,320)">■ Insertion: Serratus Anterior (Long Thoracic n.)</text>
      </g>
      <!-- RIGHT: POSTERIOR VIEW -->
      <g transform="translate(420, 20)">
        <text x="10" y="24" fill="#38bdf8" font-size="13" font-weight="900">B. POSTERIOR SURFACE & SPINE</text>
        <text x="10" y="40" fill="#94a3b8" font-size="10" font-weight="600">Spine · Acromion · Supraspinous & Infraspinous Fossae</text>
        <!-- Posterior body -->
        <path d="M 230 70 C 170 65, 120 75, 90 90 C 80 120, 85 170, 100 220 C 140 320, 200 410, 240 430 C 255 410, 290 260, 300 160 C 305 100, 280 75, 230 70 Z" 
              fill="url(#scapGrad)" stroke="#64748b" stroke-width="2.5" />
        <!-- Prominent Spine of Scapula running to Acromion -->
        <path d="M 280 130 C 220 150, 120 150, 40 100 C 30 80, 50 70, 80 85 L 280 130 Z" fill="#475569" stroke="#334155" stroke-width="2" />
        <text x="160" y="130" fill="#f8fafc" font-size="10" font-weight="900">SPINE OF SCAPULA</text>
        <!-- Supraspinous Fossa above spine -->
        <rect x="120" y="80" width="100" height="25" rx="4" fill="#e11d48" fill-opacity="0.2" stroke="#f43f5e" stroke-width="1" />
        <text x="170" y="96" fill="#fecdd3" font-size="8.5" font-weight="800" text-anchor="middle">SUPRASPINOUS FOSSA</text>
        <text x="170" y="116" fill="#f43f5e" font-size="7.5" font-weight="700" text-anchor="middle">(Origin: Supraspinatus - Abducts 0-15°)</text>
        <!-- Infraspinous Fossa below spine -->
        <rect x="130" y="190" width="120" height="35" rx="4" fill="#e11d48" fill-opacity="0.2" stroke="#f43f5e" stroke-width="1" />
        <text x="190" y="208" fill="#fecdd3" font-size="9" font-weight="800" text-anchor="middle">INFRASPINOUS FOSSA</text>
        <text x="190" y="221" fill="#f43f5e" font-size="7.5" font-weight="700" text-anchor="middle">(Origin: Infraspinatus - External Rotator)</text>
        <!-- Suprascapular Notch & Ligament -->
        <circle cx="210" cy="65" r="8" fill="#fbbf24" stroke="#fff" stroke-width="2" />
        <text x="210" y="50" fill="#fbbf24" font-size="9" font-weight="800" text-anchor="middle">Suprascapular Notch</text>
        <text x="210" y="38" fill="#94a3b8" font-size="7.5" text-anchor="middle">Army OVER bridge (Artery), Navy UNDER (Nerve)</text>
        <!-- Acromion Process shelf -->
        <path d="M 40 100 C 20 120, 20 150, 50 160 C 60 140, 60 120, 40 100 Z" fill="#94a3b8" stroke="#334155" stroke-width="2" />
        <text x="40" y="180" fill="#38bdf8" font-size="9" font-weight="800">Acromion Process</text>
        <!-- Rotator Cuff insertion indicator -->
        <rect x="100" y="350" width="190" height="40" rx="6" fill="#1e1b4b" stroke="#6366f1" stroke-width="1" />
        <text x="195" y="367" fill="#c7d2fe" font-size="9" font-weight="800" text-anchor="middle">SITS ROTATOR CUFF ATTACHMENTS:</text>
        <text x="195" y="380" fill="#e0e7ff" font-size="7.5" font-weight="600" text-anchor="middle">Supraspinatus · Infraspinatus · Teres Minor · Subscapularis</text>
      </g>
      <!-- Bottom Clinical Banner -->
      <g transform="translate(40, 470)">
        <rect width="720" height="38" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="1" />
        <text x="20" y="16" fill="#fca5a5" font-size="9.5" font-weight="800">BOARD FAVORITE HIGH-YIELD PATHOLOGY:</text>
        <text x="20" y="29" fill="#fee2e2" font-size="8.5" font-weight="500">Winging of Scapula = Long Thoracic Nerve (C5-C7) lesion causing Serratus Anterior paralysis · Suprascapular nerve entrapment = Supraspinatus/Infraspinatus atrophy</text>
      </g>
    </svg>`
  },

  // 3. HUMERUS
  {
    id: 'plate-humerus',
    boneName: 'Humerus (Arm Bone)',
    region: 'Upper Limb',
    type: 'humerus',
    title: 'Humerus: Proximal to Distal Osteology, Fractures & Peripheral Nerve Hazards',
    anatomicalClassification: 'Typical Long Bone of the Brachium',
    overview: 'The humerus is the largest and longest bone of the upper extremity. It consists of a proximal expanded end (head, necks, tubercles), a cylindrical shaft with a spiral groove, and a broadened distal condyle (trochlea, capitulum, epicondyles) articulating with radius and ulna at the elbow.',
    ossification: 'One primary center for shaft (week 8 intrauterine). Seven secondary centers: head (age 1), greater tubercle (age 2), lesser tubercle (age 5), capitulum (age 2), medial epicondyle (age 5), trochlea (age 10), lateral epicondyle (age 12). Mnemonic for elbow ossification: CRITOE.',
    majorLandmarks: [
      { name: 'Surgical Neck & Axillary Nerve', location: 'Constriction immediately distal to greater and lesser tubercles', clinicalSignificance: 'Most common fracture site in elderly osteoporotic patients. Intimately related to Axillary Nerve (C5, C6) and Posterior Circumflex Humeral Artery. Damage causes deltoid paralysis (loss of abduction >15°) and regimental badge numbness.' },
      { name: 'Intertubercular (Bicipital) Sulcus', location: 'Deep groove separating greater and lesser tubercles', clinicalSignificance: 'Houses tendon of long head of Biceps Brachii. Three muscles insert: Pectoralis Major (lateral lip), Teres Major (medial lip), Latissimus Dorsi (floor). Mnemonic: "A Lady [Latissimus] between two Majors".' },
      { name: 'Radial (Spiral) Groove & Radial Nerve', location: 'Oblique shallow depression traversing middle 1/3 of posterior shaft', clinicalSignificance: 'Carries the Radial Nerve and Profunda Brachii (Deep Brachial) Artery against periosteum. Midshaft fracture causes Radial Nerve palsy producing classic "Wrist Drop", while triceps extension is preserved because its motor branches branch proximally.' },
      { name: 'Medial Epicondyle & Ulnar Nerve', location: 'Prominent subcutaneous medial projection above trochlea', clinicalSignificance: 'Origin of common flexor tendon. Ulnar nerve passes directly behind medial epicondyle ("funny bone") in cubital tunnel. Fracture or compression causes claw hand deformity of 4th and 5th digits.' },
      { name: 'Distal Condyle (Capitulum & Trochlea)', location: 'Lateral rounded capitulum (articulates with radial head); medial spool-like trochlea (articulates with ulnar trochlear notch)', clinicalSignificance: 'Supracondylar fracture in children (FOOSH with hyperextended elbow) risks injury to the Median Nerve and Brachial Artery, precipitating Volkmann Ischemic Contracture.' }
    ],
    oinaSummary: {
      musclesOriginating: 'Brachialis (distal anterior shaft), Brachioradialis (lateral supracondylar ridge), Extensor Carpi Radialis Longus, Common Extensor Tendon (lateral epicondyle), Common Flexor Tendon (medial epicondyle)',
      musclesInserting: 'Supraspinatus, Infraspinatus, Teres Minor (greater tubercle facets); Subscapularis (lesser tubercle); Pectoralis Major, Latissimus Dorsi, Teres Major (bicipital groove); Deltoid (deltoid tuberosity); Coracobrachialis (medial midshaft)',
      innervationRoots: 'Axillary n. (C5, C6); Radial n. (C5-T1); Median n. (C6-T1); Ulnar n. (C8, T1); Musculocutaneous n. (C5-C7)',
      keyKinematicAction: 'Glenohumeral multi-axial circumduction, flexion, extension, abduction; elbow hinge flexion/extension'
    },
    fractureBiomechanics: 'The "ARM" peripheral nerve risk rule along the humerus: 1) Axillary Nerve at Surgical Neck; 2) Radial Nerve at Midshaft spiral groove; 3) Median Nerve (or Ulnar) at Distal supracondylar region.',
    highYieldBoardPearls: [
      'ARM mnemonic: Axillary nerve (Surgical neck), Radial nerve (Midshaft), Median nerve (Supracondylar).',
      'Midshaft humeral fracture causes Wrist Drop, but TRICEPS REFLEX AND ELBOW EXTENSION ARE PRESERVED because branches to triceps leave proximal to spiral groove.',
      'Supracondylar fracture in child + absent radial pulse = Brachial artery compression -> emergency reduction to prevent Volkmann ischemic contracture!'
    ],
    svg: `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
      <defs>
        <linearGradient id="humGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc" />
          <stop offset="30%" stop-color="#e2e8f0" />
          <stop offset="70%" stop-color="#cbd5e1" />
          <stop offset="100%" stop-color="#94a3b8" />
        </linearGradient>
      </defs>
      <rect width="800" height="520" fill="#090d16" rx="16" />
      <g opacity="0.06" stroke="#38bdf8" stroke-width="1">
        <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
        <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
      </g>
      <!-- ANTERIOR VIEW (LEFT) -->
      <g transform="translate(60, 20)">
        <text x="30" y="24" fill="#38bdf8" font-size="13" font-weight="900">A. ANTERIOR VIEW (OSTEOLOGY & NERVE RISKS)</text>
        <text x="30" y="40" fill="#94a3b8" font-size="10" font-weight="600">Head · Tubercles · Bicipital Sulcus · Deltoid Tuberosity · Condyles</text>
        <!-- Humerus bone silhouette -->
        <path d="M 120 70 C 90 70, 70 95, 75 125 C 80 145, 100 155, 105 175 L 115 360 C 105 380, 80 400, 70 425 C 70 445, 90 455, 120 450 C 140 445, 160 455, 180 450 C 200 445, 210 425, 200 405 C 190 380, 165 365, 155 350 L 145 175 C 150 155, 170 140, 175 115 C 180 85, 150 70, 120 70 Z" 
              fill="url(#humGrad)" stroke="#64748b" stroke-width="2.5" />
        <!-- Head -->
        <circle cx="100" cy="100" r="26" fill="#38bdf8" fill-opacity="0.2" stroke="#38bdf8" stroke-width="1.5" />
        <text x="60" y="90" fill="#38bdf8" font-size="9" font-weight="800">Head (Spherical)</text>
        <!-- Greater & Lesser Tubercles -->
        <rect x="145" y="95" width="28" height="24" rx="4" fill="#f59e0b" fill-opacity="0.3" stroke="#f59e0b" stroke-width="1.5" />
        <text x="180" y="105" fill="#fbbf24" font-size="8.5" font-weight="800">Greater Tubercle</text>
        <text x="180" y="117" fill="#94a3b8" font-size="7.5">(SIT: Supra, Infra, Teres min)</text>
        <circle cx="125" cy="120" r="8" fill="#f59e0b" stroke="#fff" stroke-width="1.5" />
        <text x="140" y="132" fill="#fbbf24" font-size="8">Lesser Tubercle (Subscapularis)</text>
        <!-- Bicipital Groove -->
        <line x1="135" y1="110" x2="135" y2="170" stroke="#f43f5e" stroke-width="3" stroke-dasharray="3,3" />
        <text x="140" y="155" fill="#f43f5e" font-size="8" font-weight="800">Bicipital Groove ("Lady between 2 Majors")</text>
        <!-- Surgical Neck hazard -->
        <line x1="75" y1="145" x2="175" y2="145" stroke="#ef4444" stroke-width="3" stroke-dasharray="4,4" />
        <rect x="185" y="135" width="135" height="26" rx="4" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
        <text x="252" y="147" fill="#fca5a5" font-size="8.5" font-weight="900" text-anchor="middle">⚡ SURGICAL NECK FRACTURE</text>
        <text x="252" y="157" fill="#fee2e2" font-size="7.5" font-weight="700" text-anchor="middle">Axillary Nerve & Post Circumflex Artery</text>
        <!-- Deltoid Tuberosity -->
        <path d="M 152 230 C 165 245, 160 260, 150 270" stroke="#8b5cf6" stroke-width="4" stroke-linecap="round" fill="none" />
        <text x="165" y="255" fill="#c4b5fd" font-size="8.5" font-weight="800">Deltoid Tuberosity</text>
        <!-- Supracondylar fracture hazard -->
        <line x1="75" y1="390" x2="195" y2="390" stroke="#ef4444" stroke-width="3" stroke-dasharray="4,4" />
        <rect x="205" y="375" width="145" height="26" rx="4" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
        <text x="277" y="387" fill="#fca5a5" font-size="8.5" font-weight="900" text-anchor="middle">⚡ SUPRACONDYLAR FRACTURE</text>
        <text x="277" y="397" fill="#fee2e2" font-size="7.5" font-weight="700" text-anchor="middle">Median Nerve & Brachial Artery Risk</text>
        <!-- Medial & Lateral Epicondyles -->
        <circle cx="78" cy="430" r="10" fill="#10b981" stroke="#fff" stroke-width="1.5" />
        <text x="30" y="445" fill="#10b981" font-size="8.5" font-weight="800">Medial Epicondyle</text>
        <text x="30" y="456" fill="#6ee7b7" font-size="7.5">Ulnar Nerve posterior</text>
        <circle cx="192" cy="430" r="9" fill="#3b82f6" stroke="#fff" stroke-width="1.5" />
        <text x="210" y="435" fill="#38bdf8" font-size="8.5" font-weight="800">Capitulum (Radius)</text>
        <text x="135" y="445" fill="#f8fafc" font-size="8.5" font-weight="800">Trochlea (Ulna)</text>
      </g>
      <!-- POSTERIOR VIEW & RADIAL GROOVE (RIGHT) -->
      <g transform="translate(460, 20)">
        <text x="30" y="24" fill="#38bdf8" font-size="13" font-weight="900">B. POSTERIOR VIEW & RADIAL GROOVE</text>
        <text x="30" y="40" fill="#94a3b8" font-size="10" font-weight="600">Spiral Groove · Olecranon Fossa · Cubital Tunnel</text>
        <!-- Posterior silhouette -->
        <path d="M 120 70 C 90 70, 70 95, 75 125 C 80 145, 100 155, 105 175 L 115 360 C 105 380, 80 400, 70 425 C 70 445, 90 455, 120 450 C 140 445, 160 455, 180 450 C 200 445, 210 425, 200 405 C 190 380, 165 365, 155 350 L 145 175 C 150 155, 170 140, 175 115 C 180 85, 150 70, 120 70 Z" 
              fill="url(#humGrad)" stroke="#64748b" stroke-width="2.5" />
        <!-- Radial Spiral Groove -->
        <path d="M 105 210 C 120 235, 140 260, 155 285" stroke="#eab308" stroke-width="6" stroke-linecap="round" fill="none" />
        <rect x="165" y="240" width="135" height="30" rx="4" fill="#713f12" stroke="#eab308" stroke-width="1.5" />
        <text x="232" y="253" fill="#fef08a" font-size="9" font-weight="900" text-anchor="middle">⚡ RADIAL (SPIRAL) GROOVE</text>
        <text x="232" y="265" fill="#fef9c3" font-size="7.5" font-weight="700" text-anchor="middle">Radial n. + Profunda Brachii (Wrist Drop)</text>
        <!-- Olecranon Fossa -->
        <ellipse cx="135" cy="415" rx="18" ry="14" fill="#1e293b" stroke="#64748b" stroke-width="2" />
        <text x="135" y="418" fill="#f8fafc" font-size="8.5" font-weight="900" text-anchor="middle">OLECRANON</text>
        <text x="135" y="428" fill="#94a3b8" font-size="7.5" text-anchor="middle">FOSSA</text>
        <!-- Ulnar groove behind medial epicondyle -->
        <path d="M 72 415 C 65 430, 68 445, 78 450" stroke="#f59e0b" stroke-width="4" fill="none" />
        <text x="10" y="440" fill="#f59e0b" font-size="8" font-weight="800">Ulnar Nerve Groove</text>
        <text x="10" y="450" fill="#cbd5e1" font-size="7">("Funny Bone" Cubital Tunnel)</text>
        <!-- ARM mnemonic block -->
        <g transform="translate(10, 100)">
          <rect width="130" height="90" rx="6" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.5" />
          <text x="15" y="20" fill="#a5b4fc" font-size="10" font-weight="900">"ARM" NERVE RULE:</text>
          <text x="15" y="38" fill="#c7d2fe" font-size="8.5" font-weight="700">A = Axillary (Surgical neck)</text>
          <text x="15" y="56" fill="#c7d2fe" font-size="8.5" font-weight="700">R = Radial (Midshaft)</text>
          <text x="15" y="74" fill="#c7d2fe" font-size="8.5" font-weight="700">M = Median (Supracondylar)</text>
        </g>
      </g>
      <!-- Bottom Board Takeaway -->
      <g transform="translate(40, 480)">
        <rect width="720" height="30" rx="6" fill="#0f172a" stroke="#334155" stroke-width="1" />
        <text x="360" y="19" fill="#38bdf8" font-size="9" font-weight="700" text-anchor="middle">EXAMINER PEARL: Midshaft fracture causes wrist drop due to radial nerve damage, but elbow extension remains intact because triceps branches arise proximal to groove.</text>
      </g>
    </svg>`
  },

  // 4. RADIUS & ULNA
  {
    id: 'plate-radius-ulna',
    boneName: 'Radius & Ulna (Forearm Bones)',
    region: 'Upper Limb',
    type: 'radius_ulna',
    title: 'Radius & Ulna: Antebrachial Osteology, Radio-Ulnar Joints & Classic Fractures',
    anatomicalClassification: 'Parallel Long Bones of the Forearm linked by Syndesmosis',
    overview: 'The radius (lateral) and ulna (medial) form the skeletal framework of the forearm. The radius pivots around the fixed ulna during pronation and supination. They articulate at the proximal radioulnar joint (PRUJ), middle radioulnar syndesmosis (interosseous membrane), and distal radioulnar joint (DRUJ).',
    ossification: 'Both ossify from 1 primary center in shaft (week 8) and 2 secondary centers (distal end age 1-2, proximal end age 4-9). Distal radial epiphysis is the growing end and fuses last (age 20).',
    majorLandmarks: [
      { name: 'Radial Head & Annular Ligament', location: 'Cylindrical proximal disk of radius', clinicalSignificance: 'Pivots inside radial notch of ulna, held by annular ligament. Nursemaid’s Elbow (subluxation of radial head): sudden traction on an extended and pronated arm slips radial head out of annular ligament in toddlers.' },
      { name: 'Radial (Bicipital) Tuberosity', location: 'Medial oval prominence distal to radial neck', clinicalSignificance: 'Insertion point for Biceps Brachii tendon. Biceps is the most powerful SUPINATOR of the flexed forearm, pulling the tuberosity laterally.' },
      { name: 'Dorsal Tubercle of Lister', location: 'Prominent bony pulley on posterior distal radius', clinicalSignificance: 'Acts as a pulley for the Extensor Pollicis Longus (EPL) tendon. Late attrition rupture of the EPL tendon can occur weeks after a Colles’ fracture due to friction against this tubercle.' },
      { name: 'Ulnar Olecranon & Coronoid Process', location: 'Massive proximal hook-like projections of ulna', clinicalSignificance: 'Olecranon receives the Triceps brachii tendon. Coronoid process receives the Brachialis tendon and prevents posterior elbow dislocation. Trochlear notch articulates tightly with humeral trochlea.' },
      { name: 'Radial Styloid vs Ulnar Styloid', location: 'Distal projections at wrist', clinicalSignificance: 'Radial styloid projects ~1 cm more distal than ulnar styloid. In Colles’ fracture, loss of this normal 1 cm height difference confirms radial impaction.' }
    ],
    oinaSummary: {
      musclesOriginating: 'Flexor Digitorum Profundus (ulna), Flexor Pollicis Longus (radius), Pronator Quadratus, Extensors of thumb and index finger (posterior surfaces)',
      musclesInserting: 'Biceps Brachii (radial tuberosity), Brachialis (ulnar coronoid/tuberosity), Triceps (olecranon), Pronator Teres (lateral radial midshaft), Supinator, Brachioradialis (radial styloid base)',
      innervationRoots: 'Median Nerve (Anterior Interosseous n. C8-T1); Radial Nerve (Posterior Interosseous n. C7-C8); Ulnar Nerve (C8-T1)',
      keyKinematicAction: 'Pronation (Pronator Teres & Pronator Quadratus) and Supination (Biceps Brachii & Supinator)'
    },
    fractureBiomechanics: 'High-yield eponymous fracture pairs: 1) Colles’ Fracture: extra-articular distal radius fracture with DORSAL displacement ("dinner fork"); 2) Smith’s Fracture: reverse Colles with VOLAR displacement ("garden spade"); 3) Monteggia Fracture: proximal 1/3 ulna fracture + radial head dislocation; 4) Galeazzi Fracture: distal 1/3 radius fracture + DRUJ dislocation. Mnemonic: "MU-GR" (Monteggia = Ulna; Galeazzi = Radius).',
    highYieldBoardPearls: [
      'Colles’ = Dorsal displacement ("dinner fork"). Smith’s = Volar displacement ("garden spade").',
      'MU-GR mnemonic: Monteggia (Ulna fractured, radial head dislocated); Galeazzi (Radius fractured, ulnar DRUJ dislocated).',
      'Lister’s tubercle on dorsal radius is the anatomical pulley for Extensor Pollicis Longus (EPL) tendon.'
    ],
    svg: `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
      <defs>
        <linearGradient id="forearmGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc" />
          <stop offset="30%" stop-color="#e2e8f0" />
          <stop offset="70%" stop-color="#cbd5e1" />
          <stop offset="100%" stop-color="#94a3b8" />
        </linearGradient>
      </defs>
      <rect width="800" height="520" fill="#090d16" rx="16" />
      <g opacity="0.06" stroke="#38bdf8" stroke-width="1">
        <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
        <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
      </g>
      <!-- FOREARM BONES (RADIUS & ULNA) -->
      <g transform="translate(60, 20)">
        <text x="30" y="24" fill="#38bdf8" font-size="13" font-weight="900">RADIUS (LATERAL) & ULNA (MEDIAL) ANTERIOR VIEW</text>
        <text x="30" y="40" fill="#94a3b8" font-size="10" font-weight="600">PRUJ · Interosseous Membrane · DRUJ · Eponymous Fracture Matrix</text>
        <!-- RADIUS (LATERAL - LEFT SIDE OF THIS ARM) -->
        <path d="M 120 90 C 105 90, 105 105, 115 115 L 115 140 C 120 145, 130 150, 125 160 L 100 350 C 95 380, 80 400, 75 425 C 80 440, 120 445, 135 435 L 140 350 L 135 165 C 130 155, 135 145, 130 115 L 135 90 Z" 
              fill="url(#forearmGrad)" stroke="#64748b" stroke-width="2.5" />
        <text x="95" y="80" fill="#38bdf8" font-size="9" font-weight="800">Radial Head (PRUJ)</text>
        <!-- Radial Tuberosity -->
        <circle cx="132" cy="155" r="7" fill="#ef4444" stroke="#fff" stroke-width="1.5" />
        <text x="145" y="158" fill="#fca5a5" font-size="8" font-weight="800">Radial Tuberosity (Biceps Brachii)</text>
        <!-- Radial Styloid -->
        <circle cx="75" cy="425" r="7" fill="#38bdf8" stroke="#fff" stroke-width="1.5" />
        <text x="20" y="435" fill="#38bdf8" font-size="8.5" font-weight="800">Radial Styloid</text>
        <text x="20" y="445" fill="#94a3b8" font-size="7">(Projects 1cm distal to ulna)</text>
        <!-- ULNA (MEDIAL - RIGHT SIDE) -->
        <path d="M 230 70 C 205 70, 200 95, 205 115 C 215 130, 215 150, 210 170 L 205 370 C 205 400, 215 415, 220 430 C 230 435, 245 430, 240 415 L 235 170 C 235 145, 245 125, 245 95 C 245 80, 240 70, 230 70 Z" 
              fill="url(#forearmGrad)" stroke="#64748b" stroke-width="2.5" />
        <text x="225" y="60" fill="#38bdf8" font-size="9" font-weight="800">Olecranon (Triceps)</text>
        <circle cx="205" cy="115" r="6" fill="#f59e0b" stroke="#fff" stroke-width="1" />
        <text x="220" y="118" fill="#fbbf24" font-size="8">Trochlear Notch</text>
        <!-- Ulnar Styloid -->
        <circle cx="225" cy="430" r="6" fill="#38bdf8" stroke="#fff" stroke-width="1.5" />
        <text x="235" y="440" fill="#38bdf8" font-size="8.5" font-weight="800">Ulnar Styloid</text>
        <!-- INTEROSSEOUS MEMBRANE -->
        <g stroke="#38bdf8" stroke-width="1.5" opacity="0.4" stroke-dasharray="3,3">
          <line x1="126" y1="180" x2="210" y2="200" />
          <line x1="120" y1="210" x2="208" y2="230" />
          <line x1="115" y1="240" x2="206" y2="260" />
          <line x1="110" y1="270" x2="205" y2="290" />
          <line x1="105" y1="300" x2="205" y2="320" />
          <line x1="102" y1="330" x2="205" y2="350" />
        </g>
        <text x="165" y="270" fill="#7dd3fc" font-size="8" font-weight="700" text-anchor="middle">INTEROSSEOUS MEMBRANE</text>
        <!-- Colles vs Smith fracture zone on radius -->
        <line x1="75" y1="390" x2="140" y2="390" stroke="#fbbf24" stroke-width="3" stroke-dasharray="4,4" />
        <rect x="15" y="360" width="120" height="24" rx="4" fill="#78350f" stroke="#fbbf24" stroke-width="1" />
        <text x="75" y="375" fill="#fef08a" font-size="8" font-weight="900" text-anchor="middle">⚡ COLLES / SMITH ZONE</text>
      </g>
      <!-- RIGHT: EPONYMOUS FRACTURE BREAKDOWN TABLE -->
      <g transform="translate(410, 40)">
        <rect width="350" height="420" rx="12" fill="#0f172a" stroke="#334155" stroke-width="1.5" />
        <text x="20" y="30" fill="#38bdf8" font-size="12" font-weight="900">FOREARM EPONYMOUS FRACTURE MATRIX</text>
        <text x="20" y="46" fill="#94a3b8" font-size="9" font-weight="600">High-Yield USMLE / Medical Board Comparisons</text>
        <!-- 1. Colles Fracture -->
        <g transform="translate(15, 60)">
          <rect width="320" height="70" rx="6" fill="#1e1b4b" stroke="#6366f1" stroke-width="1" />
          <text x="12" y="20" fill="#a5b4fc" font-size="10" font-weight="900">1. COLLES' FRACTURE (FOOSH on Extended Hand)</text>
          <text x="12" y="36" fill="#e0e7ff" font-size="8.5">● Transverse fracture of distal radius ~2 cm proximal to wrist</text>
          <text x="12" y="50" fill="#fef08a" font-size="8.5" font-weight="700">● DORSAL (posterior) displacement producing "Dinner Fork Deformity"</text>
          <text x="12" y="64" fill="#94a3b8" font-size="7.5">● Complications: Median nerve compression, EPL tendon late rupture</text>
        </g>
        <!-- 2. Smith Fracture -->
        <g transform="translate(15, 140)">
          <rect width="320" height="65" rx="6" fill="#1e293b" stroke="#475569" stroke-width="1" />
          <text x="12" y="20" fill="#cbd5e1" font-size="10" font-weight="900">2. SMITH'S FRACTURE (Reverse Colles')</text>
          <text x="12" y="36" fill="#e2e8f0" font-size="8.5">● Fall on FLEXED wrist or direct blow to dorsal forearm</text>
          <text x="12" y="50" fill="#fca5a5" font-size="8.5" font-weight="700">● VOLAR (anterior) displacement producing "Garden Spade Deformity"</text>
        </g>
        <!-- 3. Monteggia Fracture -->
        <g transform="translate(15, 215)">
          <rect width="320" height="70" rx="6" fill="#450a0a" stroke="#ef4444" stroke-width="1" />
          <text x="12" y="20" fill="#fca5a5" font-size="10" font-weight="900">3. MONTEGGIA FRACTURE (Mnemonic: MU-gr)</text>
          <text x="12" y="36" fill="#fee2e2" font-size="8.5">● Fracture of PROXIMAL 1/3 OF ULNA</text>
          <text x="12" y="50" fill="#fef08a" font-size="8.5" font-weight="700">● Anterior dislocation of the RADIAL HEAD</text>
          <text x="12" y="64" fill="#cbd5e1" font-size="7.5">● High risk of injury to Posterior Interosseous Nerve (Radial n.)</text>
        </g>
        <!-- 4. Galeazzi Fracture -->
        <g transform="translate(15, 295)">
          <rect width="320" height="70" rx="6" fill="#14532d" stroke="#22c55e" stroke-width="1" />
          <text x="12" y="20" fill="#86efac" font-size="10" font-weight="900">4. GALEAZZI FRACTURE (Mnemonic: mu-GR)</text>
          <text x="12" y="36" fill="#dcfce7" font-size="8.5">● Fracture of DISTAL 1/3 OF RADIUS</text>
          <text x="12" y="50" fill="#fef08a" font-size="8.5" font-weight="700">● Dislocation of DISTAL RADIOULNAR JOINT (DRUJ)</text>
          <text x="12" y="64" fill="#cbd5e1" font-size="7.5">● Ulnar nerve and anterior interosseous nerve at risk</text>
        </g>
        <!-- Mnemonic Box -->
        <g transform="translate(15, 375)">
          <rect width="320" height="35" rx="6" fill="#78350f" stroke="#fbbf24" stroke-width="1.5" />
          <text x="160" y="16" fill="#fef08a" font-size="9" font-weight="900" text-anchor="middle">MNEMONIC: "MU - GR"</text>
          <text x="160" y="28" fill="#fffbeb" font-size="8" font-weight="700" text-anchor="middle">Monteggia = Ulna fracture | Galeazzi = Radius fracture</text>
        </g>
      </g>
    </svg>`
  },

  // 5. CARPAL BONES & HAND
  {
    id: 'plate-carpal-hand',
    boneName: 'Carpal Bones & Hand Skeleton',
    region: 'Upper Limb',
    type: 'carpal_hand',
    title: 'Carpus & Hand: 8 Carpal Bones, Avascular Necrosis & Guyon Canal',
    anatomicalClassification: 'Short Irregular Bones of the Wrist arranged in Two Arched Rows',
    overview: 'The carpus consists of 8 short bones arranged in proximal and distal rows of four. The proximal row (Scaphoid, Lunate, Triquetrum, Pisiform) articulates with the radius and articular disc. The distal row (Trapezium, Trapezoid, Capitate, Hamate) articulates with the five metacarpal bases. Together they form the carpal arch, roofed by the flexor retinaculum to create the carpal tunnel.',
    ossification: 'All carpal bones are cartilaginous at birth. Capitate ossifies first (age 1-3 months); Pisiform ossifies last (age 9-12 years). Useful pediatric skeletal age marker.',
    majorLandmarks: [
      { name: 'Scaphoid & Retrograde Blood Flow', location: 'Most lateral bone of proximal row in anatomical snuffbox', clinicalSignificance: 'Most commonly fractured carpal bone (70%). Arterial supply enters distally and flows retrograde. Fracture across the waist disrupts blood supply to the proximal pole, leading to AVASCULAR NECROSIS (AVN) and nonunion.' },
      { name: 'Lunate & Median Nerve', location: 'Crescent-shaped center of proximal row', clinicalSignificance: 'Most commonly DISLOCATED carpal bone (spills anteriorly into the carpal tunnel). Compresses the median nerve, producing acute carpal tunnel syndrome and tingling in lateral 3.5 digits.' },
      { name: 'Pisiform (Sesamoid Bone)', location: 'Pea-shaped bone on anterior surface of Triquetrum', clinicalSignificance: 'A sesamoid bone embedded within the tendon of Flexor Carpi Ulnaris (FCU). Forms the medial boundary of the carpal tunnel.' },
      { name: 'Trapezium (Articulates with Thumb)', location: 'Most lateral bone of distal row', clinicalSignificance: 'Forms the saddle-shaped carpometacarpal (CMC) joint with Metacarpal 1, permitting opposable thumb movements. High site of osteoarthritis (rhizarthrosis).' },
      { name: 'Hook of Hamate & Guyon Canal', location: 'Medial bone of distal row with curved anterior hook', clinicalSignificance: 'Hook of hamate and pisiform form the boundaries of Guyon Canal (Ulnar Tunnel). Cyclist palsy / fracture from baseball bat causes ulnar nerve entrapment with loss of intrinsic hand muscle function.' }
    ],
    oinaSummary: {
      musclesOriginating: 'Intrinsic hand muscles (Thenar, Hypothenar, Lumbricals, Interossei)',
      musclesInserting: 'Flexor Carpi Ulnaris (pisiform, hook of hamate), Flexor Carpi Radialis (bases of metacarpals 2-3), Extensor Carpi Radialis Longus/Brevis, Extensor Carpi Ulnaris',
      innervationRoots: 'Median Nerve (Recurrent thenar branch C8-T1); Deep Branch of Ulnar Nerve (C8-T1)',
      keyKinematicAction: 'Wrist flexion, extension, radial deviation (abduction), ulnar deviation (adduction); thumb opposition'
    },
    fractureBiomechanics: 'FOOSH with impact on thenar eminence concentrates force on scaphoid waist. Anatomical snuffbox tenderness to palpation is pathognomonic; initial X-rays can be falsely negative, requiring repeat radiography in 10-14 days or immediate MRI.',
    highYieldBoardPearls: [
      'Mnemonic for 8 carpals: "Some Lovers Try Positions That They Can\'t Handle" (Scaphoid, Lunate, Triquetrum, Pisiform, Trapezium, Trapezoid, Capitate, Hamate).',
      'Scaphoid = Most commonly FRACTURED carpal (avascular necrosis of proximal pole due to retrograde blood supply).',
      'Lunate = Most commonly DISLOCATED carpal (displaces anteriorly, compressing Median Nerve in carpal tunnel).'
    ],
    svg: `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
      <rect width="800" height="520" fill="#090d16" rx="16" />
      <g opacity="0.06" stroke="#38bdf8" stroke-width="1">
        <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
        <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
      </g>
      <!-- CARPAL BONES ARCHITECTURE (LEFT) -->
      <g transform="translate(40, 20)">
        <text x="20" y="24" fill="#38bdf8" font-size="13" font-weight="900">THE 8 CARPAL BONES (PALMAR ANTERIOR VIEW)</text>
        <text x="20" y="40" fill="#94a3b8" font-size="10" font-weight="600">Proximal Row (Lateral to Medial) · Distal Row (Lateral to Medial)</text>
        <!-- Distal Radius & Ulna Bases -->
        <path d="M 60 70 L 170 70 L 160 110 L 60 110 Z" fill="#334155" stroke="#475569" stroke-width="2" />
        <text x="110" y="95" fill="#94a3b8" font-size="9" font-weight="800" text-anchor="middle">DISTAL RADIUS</text>
        <path d="M 180 70 L 250 70 L 240 105 L 180 105 Z" fill="#1e293b" stroke="#334155" stroke-width="2" />
        <text x="215" y="92" fill="#94a3b8" font-size="8.5" font-weight="800" text-anchor="middle">ULNA</text>
        <!-- PROXIMAL ROW -->
        <!-- 1. Scaphoid -->
        <g transform="translate(65, 125)">
          <path d="M 10 10 C 35 5, 45 25, 40 50 C 35 70, 15 65, 5 45 Z" fill="#ef4444" stroke="#fca5a5" stroke-width="2" />
          <text x="22" y="38" fill="#fff" font-size="9" font-weight="900" text-anchor="middle">S</text>
          <text x="-5" y="70" fill="#fca5a5" font-size="8" font-weight="800">Scaphoid (AVN)</text>
        </g>
        <!-- 2. Lunate -->
        <g transform="translate(115, 120)">
          <path d="M 10 15 C 25 5, 40 15, 40 45 C 25 55, 10 45, 10 15 Z" fill="#f59e0b" stroke="#fde047" stroke-width="2" />
          <text x="25" y="35" fill="#000" font-size="9" font-weight="900" text-anchor="middle">L</text>
          <text x="25" y="65" fill="#fde047" font-size="8" font-weight="800" text-anchor="middle">Lunate (Dislocation)</text>
        </g>
        <!-- 3. Triquetrum -->
        <g transform="translate(165, 125)">
          <path d="M 5 15 C 25 5, 35 25, 30 50 C 15 55, 5 40, 5 15 Z" fill="#8b5cf6" stroke="#c4b5fd" stroke-width="2" />
          <text x="18" y="35" fill="#fff" font-size="9" font-weight="900" text-anchor="middle">T</text>
          <text x="18" y="65" fill="#c4b5fd" font-size="8" font-weight="800" text-anchor="middle">Triquetrum</text>
        </g>
        <!-- 4. Pisiform (on top of Triquetrum) -->
        <g transform="translate(195, 140)">
          <circle cx="12" cy="12" r="10" fill="#10b981" stroke="#fff" stroke-width="2" />
          <text x="12" y="16" fill="#fff" font-size="9" font-weight="900" text-anchor="middle">P</text>
          <text x="12" y="35" fill="#6ee7b7" font-size="8" font-weight="800" text-anchor="middle">Pisiform</text>
        </g>
        <!-- DISTAL ROW -->
        <!-- 5. Trapezium -->
        <g transform="translate(55, 215)">
          <path d="M 10 10 C 35 10, 40 35, 35 55 C 15 55, 5 35, 10 10 Z" fill="#06b6d4" stroke="#67e8f9" stroke-width="2" />
          <text x="22" y="36" fill="#000" font-size="9" font-weight="900" text-anchor="middle">Tm</text>
          <text x="22" y="70" fill="#67e8f9" font-size="8" font-weight="800" text-anchor="middle">Trapezium (Thumb)</text>
        </g>
        <!-- 6. Trapezoid -->
        <g transform="translate(100, 220)">
          <path d="M 10 10 C 25 10, 30 35, 25 50 C 10 50, 5 30, 10 10 Z" fill="#3b82f6" stroke="#93c5fd" stroke-width="2" />
          <text x="18" y="34" fill="#fff" font-size="9" font-weight="900" text-anchor="middle">Td</text>
          <text x="18" y="65" fill="#93c5fd" font-size="8" font-weight="800" text-anchor="middle">Trapezoid</text>
        </g>
        <!-- 7. Capitate (Largest) -->
        <g transform="translate(135, 210)">
          <path d="M 15 5 C 35 5, 45 35, 40 65 C 20 65, 5 45, 15 5 Z" fill="#ec4899" stroke="#fbcfe8" stroke-width="2" />
          <text x="26" y="38" fill="#fff" font-size="10" font-weight="900" text-anchor="middle">C</text>
          <text x="26" y="75" fill="#fbcfe8" font-size="8" font-weight="800" text-anchor="middle">Capitate (Largest)</text>
        </g>
        <!-- 8. Hamate & Hook -->
        <g transform="translate(185, 215)">
          <path d="M 10 10 C 35 10, 40 40, 35 60 C 15 60, 5 40, 10 10 Z" fill="#eab308" stroke="#fef08a" stroke-width="2" />
          <circle cx="28" cy="40" r="5" fill="#713f12" stroke="#fef08a" stroke-width="1.5" />
          <text x="20" y="35" fill="#000" font-size="9" font-weight="900" text-anchor="middle">H</text>
          <text x="20" y="72" fill="#fef08a" font-size="8" font-weight="800" text-anchor="middle">Hamate (Hook)</text>
        </g>
        <!-- Metacarpals 1 to 5 bases -->
        <g transform="translate(50, 310)" stroke="#64748b" stroke-width="2">
          <rect x="10" y="0" width="22" height="60" rx="4" fill="#1e293b" />
          <text x="21" y="35" fill="#94a3b8" font-size="8" font-weight="800" text-anchor="middle">MC 1</text>
          <rect x="50" y="0" width="22" height="65" rx="4" fill="#1e293b" />
          <text x="61" y="35" fill="#94a3b8" font-size="8" font-weight="800" text-anchor="middle">MC 2</text>
          <rect x="90" y="0" width="22" height="70" rx="4" fill="#1e293b" />
          <text x="101" y="35" fill="#94a3b8" font-size="8" font-weight="800" text-anchor="middle">MC 3</text>
          <rect x="130" y="0" width="22" height="65" rx="4" fill="#1e293b" />
          <text x="141" y="35" fill="#94a3b8" font-size="8" font-weight="800" text-anchor="middle">MC 4</text>
          <rect x="170" y="0" width="22" height="60" rx="4" fill="#1e293b" />
          <text x="181" y="35" fill="#94a3b8" font-size="8" font-weight="800" text-anchor="middle">MC 5</text>
        </g>
      </g>
      <!-- MNEMONIC & CLINICAL DEEP DIVE (RIGHT) -->
      <g transform="translate(380, 30)">
        <rect width="380" height="440" rx="12" fill="#0f172a" stroke="#334155" stroke-width="1.5" />
        <text x="20" y="30" fill="#38bdf8" font-size="12" font-weight="900">THE CLASSIC MEDICAL MNEMONIC</text>
        <text x="20" y="46" fill="#fef08a" font-size="10" font-weight="800">"Some Lovers Try Positions That They Can't Handle"</text>
        <!-- Rows breakdown -->
        <g transform="translate(15, 60)" font-size="8.5">
          <rect width="350" height="150" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1" />
          <text x="15" y="22" fill="#a5b4fc" font-size="9.5" font-weight="900">PROXIMAL ROW (Lateral to Medial):</text>
          <text x="15" y="42" fill="#fca5a5" font-weight="700">● S = Scaphoid: Snuffbox tenderness; retrograde blood supply; AVN risk.</text>
          <text x="15" y="62" fill="#fde047" font-weight="700">● L = Lunate: Most commonly dislocated; anterior displacement compresses Median n.</text>
          <text x="15" y="82" fill="#c4b5fd" font-weight="700">● T = Triquetrum: 3-cornered bone, articulates with articular disc & pisiform.</text>
          <text x="15" y="102" fill="#6ee7b7" font-weight="700">● P = Pisiform: Pea-shaped sesamoid inside Flexor Carpi Ulnaris (FCU) tendon.</text>
          <text x="15" y="128" fill="#a5b4fc" font-size="9.5" font-weight="900">DISTAL ROW (Lateral to Medial):</text>
          <text x="15" y="146" fill="#67e8f9" font-weight="700">● Tm = Trapezium: "TrapeziUM under the thUMB" (saddle joint for thumb opposition).</text>
        </g>
        <g transform="translate(15, 225)" font-size="8.5">
          <rect width="350" height="105" rx="8" fill="#1e293b" stroke="#475569" stroke-width="1" />
          <text x="15" y="20" fill="#93c5fd" font-weight="700">● Td = Trapezoid: Wedge-shaped, articulates with Index metacarpal (MC 2).</text>
          <text x="15" y="40" fill="#fbcfe8" font-weight="700">● C = Capitate: LARGEST carpal bone, head articulates in concavity of lunate/scaphoid.</text>
          <text x="15" y="60" fill="#fef08a" font-weight="700">● H = Hamate: Hook of hamate bounds Guyon canal (Ulnar nerve & artery).</text>
          <text x="15" y="85" fill="#fca5a5" font-size="8.5" font-weight="800">⚡ CYCLIST PALSY: Compression of Ulnar nerve in Guyon tunnel against hook of hamate.</text>
        </g>
        <!-- Scaphoid Fracture Pearl -->
        <g transform="translate(15, 345)">
          <rect width="350" height="75" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
          <text x="15" y="20" fill="#fca5a5" font-size="9.5" font-weight="900">BOARD ALERT: SCAPHOID AVASCULAR NECROSIS</text>
          <text x="15" y="38" fill="#fee2e2" font-size="8">Radial artery branches enter at the DISTAL pole and run RETROGRADE to the proximal pole.</text>
          <text x="15" y="52" fill="#fee2e2" font-size="8">Transverse waist fracture cuts off proximal blood supply -> AVASCULAR NECROSIS & NONUNION.</text>
          <text x="15" y="66" fill="#fef08a" font-size="8" font-weight="700">Treat with thumb spica cast even if initial X-ray is negative!</text>
        </g>
      </g>
    </svg>`
  },

  // 6. FEMUR
  {
    id: 'plate-femur',
    boneName: 'Femur (Thigh Bone)',
    region: 'Lower Limb',
    type: 'femur',
    title: 'Femur: Head, Neck Fractures, Trochanters & Blood Supply to Femoral Head',
    anatomicalClassification: 'Longest, Strongest, Heaviest Bone in the Human Body',
    overview: 'The femur transmits body weight from the pelvic acetabulum to the tibia. It consists of a head with fovea capitis, an oblique neck (angle of inclination ~126° in adults), greater and lesser trochanters, a bowed cylindrical shaft with the linea aspera, and distal medial and lateral condyles articulating at the knee joint.',
    ossification: 'One primary center for shaft (week 7 intrauterine). Secondary center for distal end appears at month 9 intrauterine (cardinal medico-legal sign of full-term maturity). Proximal centers: head (age 1), greater trochanter (age 4), lesser trochanter (age 12).',
    majorLandmarks: [
      { name: 'Femoral Head & Fovea Capitis', location: 'Smooth 2/3 sphere articulating with acetabulum', clinicalSignificance: 'Fovea capitis attaches ligamentum teres containing the artery of the ligamentum teres (branch of obturator artery, patent mainly in childhood).' },
      { name: 'Femoral Neck & Retinacular Vessels', location: 'Angled bridge (~126°) connecting head to shaft', clinicalSignificance: 'INTRACAPSULAR NECK FRACTURES tear the ascending retinacular arteries (primarily from the Medial Femoral Circumflex Artery), leading to AVASCULAR NECROSIS (AVN) of the femoral head and requiring hemiarthroplasty. EXTRACAPSULAR (intertrochanteric) fractures spare these vessels and rarely cause AVN.' },
      { name: 'Angle of Inclination (Coxa Vara vs Valga)', location: 'Angle between femoral neck axis and femoral shaft axis', clinicalSignificance: 'Normal adult angle is 120°–130° (average 126°). Coxa Vara (<120°) increases shear stress on neck (associated with Slipped Capital Femoral Epiphysis - SCFE in obese adolescents). Coxa Valga (>135°) increases compressive joint load.' },
      { name: 'Greater & Lesser Trochanters', location: 'Traction apophyses at neck-shaft junction', clinicalSignificance: 'Greater trochanter inserts Gluteus Medius & Minimus (Trendelenburg gait / pelvic tilt if paralyzed). Lesser trochanter inserts Iliopsoas (chief hip flexor).' },
      { name: 'Linea Aspera & Adductor Tubercle', location: 'Prominent longitudinal ridge on posterior shaft', clinicalSignificance: 'Splits distally into medial and lateral supracondylar lines. Adductor tubercle on medial epicondyle receives the hamstring part of Adductor Magnus (innervated by tibial division of sciatic nerve).' }
    ],
    oinaSummary: {
      musclesOriginating: 'Vastus Lateralis, Vastus Medialis, Vastus Intermedius (quadriceps femoris), Gastrocnemius (medial & lateral heads above condyles), Plantaris, Popliteus',
      musclesInserting: 'Gluteus Medius, Gluteus Minimus, Piriformis, Obturator Internus/Externus (greater trochanter); Iliopsoas (lesser trochanter); Gluteus Maximus (gluteal tuberosity); Adductor Longus/Brevis/Magnus, Pectineus (linea aspera)',
      innervationRoots: 'Femoral Nerve (L2-L4); Obturator Nerve (L2-L4); Sciatic Nerve (L4-S3)',
      keyKinematicAction: 'Hip joint multi-axial ball-and-socket kinematics; knee joint bicondylar flexion/extension'
    },
    fractureBiomechanics: 'Subcapital / transcervical neck fractures are intracapsular. The intracapsular retinacular arteries cannot form a collateral bypass if sheared, causing high nonunion and femoral head osteonecrosis. In contrast, intertrochanteric fractures occur through vascular cancellous bone and heal well with fixation.',
    highYieldBoardPearls: [
      'Medial Femoral Circumflex Artery provides the MAIN arterial supply to the femoral head via retinacular branches.',
      'Intracapsular femoral neck fracture = High risk of AVASCULAR NECROSIS (AVN). Extracapsular / Intertrochanteric fracture = Preserved blood supply.',
      'Trendelenburg sign: Weakness of Gluteus Medius/Minimus (Superior Gluteal Nerve lesion) causes the pelvis to DROP on the CONTRALATERAL unsupported side during single-leg stance.'
    ],
    svg: `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
      <defs>
        <linearGradient id="femGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc" />
          <stop offset="30%" stop-color="#e2e8f0" />
          <stop offset="70%" stop-color="#cbd5e1" />
          <stop offset="100%" stop-color="#94a3b8" />
        </linearGradient>
      </defs>
      <rect width="800" height="520" fill="#090d16" rx="16" />
      <g opacity="0.06" stroke="#38bdf8" stroke-width="1">
        <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
        <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
      </g>
      <!-- LEFT: ANTERIOR VIEW OF FEMUR -->
      <g transform="translate(60, 20)">
        <text x="30" y="24" fill="#38bdf8" font-size="13" font-weight="900">A. ANTERIOR VIEW OF RIGHT FEMUR</text>
        <text x="30" y="40" fill="#94a3b8" font-size="10" font-weight="600">Head · Neck (~126°) · Trochanters · Shaft · Condyles</text>
        <!-- Femur outline -->
        <path d="M 90 70 C 60 70, 50 95, 60 120 C 70 140, 90 140, 110 150 L 130 380 C 120 400, 90 420, 85 440 C 90 460, 120 465, 140 455 C 160 465, 190 460, 195 440 C 190 420, 165 400, 155 380 L 145 160 C 160 160, 190 140, 195 110 C 195 90, 175 90, 160 110 C 145 125, 120 120, 110 95 C 105 75, 100 70, 90 70 Z" 
              fill="url(#femGrad)" stroke="#64748b" stroke-width="2.5" />
        <!-- Head -->
        <circle cx="80" cy="100" r="24" fill="#38bdf8" fill-opacity="0.2" stroke="#38bdf8" stroke-width="1.5" />
        <circle cx="75" cy="102" r="4" fill="#ef4444" />
        <text x="75" y="65" fill="#38bdf8" font-size="8.5" font-weight="800" text-anchor="middle">Head & Fovea Capitis</text>
        <!-- Neck & Angle of Inclination -->
        <line x1="80" y1="100" x2="140" y2="140" stroke="#f59e0b" stroke-width="2" />
        <line x1="140" y1="140" x2="140" y2="300" stroke="#f59e0b" stroke-width="2" stroke-dasharray="3,3" />
        <text x="120" y="125" fill="#fbbf24" font-size="9" font-weight="900">~126°</text>
        <text x="120" y="135" fill="#fef08a" font-size="7.5">Angle of Inclination</text>
        <!-- Greater Trochanter -->
        <rect x="175" y="95" width="26" height="30" rx="4" fill="#8b5cf6" fill-opacity="0.3" stroke="#8b5cf6" stroke-width="1.5" />
        <text x="210" y="105" fill="#c4b5fd" font-size="8.5" font-weight="800">Greater Trochanter</text>
        <text x="210" y="117" fill="#94a3b8" font-size="7.5">(Gluteus Medius & Minimus)</text>
        <!-- Lesser Trochanter -->
        <circle cx="115" cy="165" r="7" fill="#8b5cf6" stroke="#fff" stroke-width="1.5" />
        <text x="40" y="170" fill="#c4b5fd" font-size="8.5" font-weight="800">Lesser Trochanter (Iliopsoas)</text>
        <!-- Intracapsular fracture line -->
        <line x1="95" y1="110" x2="125" y2="150" stroke="#ef4444" stroke-width="3" stroke-dasharray="3,3" />
        <rect x="135" y="170" width="145" height="26" rx="4" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
        <text x="207" y="182" fill="#fca5a5" font-size="8" font-weight="900" text-anchor="middle">⚡ INTRACAPSULAR NECK FRACTURE</text>
        <text x="207" y="192" fill="#fee2e2" font-size="7" font-weight="700" text-anchor="middle">Tears Medial Femoral Circumflex (AVN!)</text>
        <!-- Distal Condyles -->
        <text x="70" y="475" fill="#38bdf8" font-size="8.5" font-weight="800">Medial Condyle</text>
        <text x="170" y="475" fill="#38bdf8" font-size="8.5" font-weight="800">Lateral Condyle</text>
        <text x="140" y="430" fill="#94a3b8" font-size="8" font-weight="700" text-anchor="middle">Patellar Surface</text>
      </g>
      <!-- RIGHT: BLOOD SUPPLY & CLINICAL HIGHLIGHTS -->
      <g transform="translate(420, 30)">
        <rect width="340" height="440" rx="12" fill="#0f172a" stroke="#334155" stroke-width="1.5" />
        <text x="20" y="30" fill="#38bdf8" font-size="12" font-weight="900">BLOOD SUPPLY TO FEMORAL HEAD</text>
        <text x="20" y="46" fill="#94a3b8" font-size="9" font-weight="600">Why Intracapsular Fractures Lead to Necrosis</text>
        <!-- Blood supply diagram box -->
        <g transform="translate(15, 60)">
          <rect width="310" height="130" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1" />
          <text x="15" y="22" fill="#a5b4fc" font-size="10" font-weight="900">THREE ARTERIAL SOURCES TO THE HEAD:</text>
          <text x="15" y="45" fill="#fca5a5" font-size="8.5" font-weight="800">1. Medial Circumflex Femoral Artery (MFCA):</text>
          <text x="25" y="60" fill="#e0e7ff" font-size="8">Gives off posterosuperior & posteroinferior retinacular arteries. Supplies >80% of the adult femoral head!</text>
          <text x="15" y="80" fill="#fde047" font-size="8.5" font-weight="800">2. Lateral Circumflex Femoral Artery (LFCA):</text>
          <text x="25" y="95" fill="#e0e7ff" font-size="8">Supplies anterior base of neck and trochanteric region.</text>
          <text x="15" y="115" fill="#6ee7b7" font-size="8.5" font-weight="800">3. Artery of Ligamentum Teres (from Obturator a.):</text>
          <text x="25" y="125" fill="#94a3b8" font-size="7.5">Minor supply to fovea; clinically insufficient to prevent AVN alone.</text>
        </g>
        <!-- Intracapsular vs Extracapsular Comparison -->
        <g transform="translate(15, 205)">
          <rect width="310" height="110" rx="8" fill="#1e293b" stroke="#475569" stroke-width="1" />
          <text x="15" y="20" fill="#fef08a" font-size="10" font-weight="900">INTRACAPSULAR VS EXTRACAPSULAR FRACTURES:</text>
          <text x="15" y="40" fill="#ef4444" font-size="8.5" font-weight="800">● Intracapsular (Subcapital/Transcervical):</text>
          <text x="25" y="55" fill="#cbd5e1" font-size="8">Tears retinacular vessels within synovial reflection -> HIGH AVN RATE -> Treated with Hemiarthroplasty / Total Hip.</text>
          <text x="15" y="75" fill="#10b981" font-size="8.5" font-weight="800">● Extracapsular (Intertrochanteric):</text>
          <text x="25" y="90" fill="#cbd5e1" font-size="8">Through richly vascularized cancellous trochanteric bone -> EXCELLENT HEALING -> Dynamic Hip Screw (DHS).</text>
        </g>
        <!-- Trendelenburg Sign Card -->
        <g transform="translate(15, 325)">
          <rect width="310" height="95" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
          <text x="15" y="20" fill="#fca5a5" font-size="9.5" font-weight="900">TRENDELENBURG SIGN (GLUTEUS MEDIUS/MINIMUS)</text>
          <text x="15" y="36" fill="#fee2e2" font-size="8">Innervated by the SUPERIOR GLUTEAL NERVE (L4, L5, S1).</text>
          <text x="15" y="50" fill="#fee2e2" font-size="8">In right-sided hip abductor paralysis, standing on the RIGHT leg causes the LEFT pelvis to SAG / DROP downwards.</text>
          <text x="15" y="70" fill="#fef08a" font-size="8" font-weight="700">Patient leans trunk toward paralyzed side to balance center of gravity.</text>
        </g>
      </g>
    </svg>`
  },

  // 7. PELVIS & HIP BONE
  {
    id: 'plate-pelvis',
    boneName: 'Pelvis & Hip Bone (Os Coxae)',
    region: 'Lower Limb',
    type: 'pelvis',
    title: 'Pelvis: Ilium, Ischium, Pubis, Acetabulum & Sciatic Foramina',
    anatomicalClassification: 'Large Irregular Bone meeting at Triradiate Cartilage in Acetabulum',
    overview: 'The bony pelvis consists of the two hip bones (os coxae), sacrum, and coccyx. Each hip bone is formed by the fusion of three bones: Ilium (superior blade), Ischium (postero-inferior weight-bearing), and Pubis (antero-medial). They fuse at the cup-shaped acetabulum, which articulates with the femoral head.',
    ossification: 'Three primary centers: Ilium (week 8 intrauterine), Ischium (month 3), Pubis (month 4-5). Fused together by puberty at the Y-shaped triradiate cartilage within the acetabulum (fuses age 15-17).',
    majorLandmarks: [
      { name: 'Anterior Superior Iliac Spine (ASIS)', location: 'Anterior terminal point of iliac crest', clinicalSignificance: 'Attachment for Sartorius muscle and lateral end of Inguinal Ligament. Landmark for measuring true leg length (ASIS to medial malleolus) and locating the Lateral Femoral Cutaneous Nerve (entrapment causes Meralgia Paresthetica).' },
      { name: 'Acetabulum & Triradiate Cartilage', location: 'Deep lateral hemispherical socket', clinicalSignificance: 'Formed by Ilium (~2/5), Ischium (~2/5), and Pubis (~1/5). Central acetabular fossa is non-articular; lunate surface is covered with hyaline cartilage. Transverse acetabular ligament bridges the notch inferiorly.' },
      { name: 'Greater & Lesser Sciatic Notches', location: 'Posterior border of hip bone separated by Ischial Spine', clinicalSignificance: 'Sacrospinous and sacrotuberous ligaments convert notches into foramina. Piriformis muscle traverses the Greater Sciatic Foramen, dividing it into suprapiriform (superior gluteal vessels/nerve) and infrapiriform (Sciatic nerve, inferior gluteal vessels/nerve, pudendal neurovascular bundle) spaces.' },
      { name: 'Ischial Spine & Tuberosity', location: 'Ischial spine projects medially; tuberosity forms inferior prominence', clinicalSignificance: 'Ischial spine is the landmark palpated per vaginam for PUDENDAL NERVE BLOCK during obstetric delivery. Ischial tuberosity bears body weight in sitting and is the origin for all true Hamstring muscles.' },
      { name: 'Obturator Foramen & Canal', location: 'Large opening bounded by ischium and pubis', clinicalSignificance: 'Closed by obturator membrane except at the superior obturator canal, which transmits the Obturator Nerve and vessels into the medial thigh (adductor compartment).' }
    ],
    oinaSummary: {
      musclesOriginating: 'Ilium: Gluteus Maximus, Medius, Minimus, Tensor Fasciae Latae, Sartorius (ASIS), Rectus Femoris (AIIS). Ischium: Biceps Femoris, Semitendinosus, Semimembranosus (hamstrings). Pubis: Adductor Longus, Brevis, Gracilis, Pectineus',
      musclesInserting: 'Iliacus, Psoas Minor (pectineal line), External Oblique (iliac crest), Internal Oblique, Transversus Abdominis',
      innervationRoots: 'Superior Gluteal n. (L4-S1); Inferior Gluteal n. (L5-S2); Femoral n. (L2-L4); Obturator n. (L2-L4); Sciatic n. (L4-S3); Pudendal n. (S2-S4)',
      keyKinematicAction: 'Load-bearing transmission from spine to lower limbs; pelvic tilt stabilization during bipedal gait'
    },
    fractureBiomechanics: 'Pelvic ring fractures (e.g. open book fracture from motorcycle crush) disrupt the sacroiliac ligaments and pubic symphysis, tearing the presacral venous plexus and internal iliac branches with severe life-threatening retroperitoneal hemorrhage (can hold >3–4 liters of blood).',
    highYieldBoardPearls: [
      'Pudendal nerve block landmark: Ischial spine palpated transvaginally (anesthetizes S2-S4 for episiotomy).',
      'Hamstring muscles (Biceps femoris long head, Semitendinosus, Semimembranosus) all originate from the ISCHIAL TUBEROSITY and are innervated by the Tibial division of Sciatic nerve.',
      'ASIS is origin for Sartorius; AIIS is origin for Rectus Femoris.'
    ],
    svg: `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
      <defs>
        <linearGradient id="pelvGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc" />
          <stop offset="35%" stop-color="#e2e8f0" />
          <stop offset="70%" stop-color="#cbd5e1" />
          <stop offset="100%" stop-color="#94a3b8" />
        </linearGradient>
      </defs>
      <rect width="800" height="520" fill="#090d16" rx="16" />
      <g opacity="0.06" stroke="#38bdf8" stroke-width="1">
        <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
        <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
      </g>
      <!-- LATERAL VIEW OF RIGHT HIP BONE -->
      <g transform="translate(60, 20)">
        <text x="30" y="24" fill="#38bdf8" font-size="13" font-weight="900">LATERAL (EXTERNAL) VIEW OF RIGHT HIP BONE</text>
        <text x="30" y="40" fill="#94a3b8" font-size="10" font-weight="600">Ilium · Ischium · Pubis · Acetabular Cup · Sciatic Notches</text>
        <!-- Ilium blade -->
        <path d="M 60 140 C 70 80, 160 50, 260 70 C 290 80, 310 110, 315 150 C 285 165, 270 200, 260 230 C 240 240, 210 230, 190 230 C 140 220, 90 200, 60 140 Z" 
              fill="url(#pelvGrad)" stroke="#64748b" stroke-width="2.5" />
        <text x="180" y="125" fill="#1e293b" font-size="11" font-weight="900" text-anchor="middle">ILIUM BLADE</text>
        <text x="180" y="140" fill="#475569" font-size="8.5" font-weight="700" text-anchor="middle">(Gluteal Lines: Maximus, Medius, Minimus)</text>
        <!-- ASIS & AIIS -->
        <circle cx="60" cy="140" r="7" fill="#10b981" stroke="#fff" stroke-width="2" />
        <text x="10" y="130" fill="#10b981" font-size="8.5" font-weight="800">ASIS</text>
        <text x="10" y="142" fill="#6ee7b7" font-size="7">(Sartorius & Inguinal lig)</text>
        <circle cx="90" cy="190" r="6" fill="#10b981" stroke="#fff" stroke-width="1.5" />
        <text x="25" y="195" fill="#10b981" font-size="8">AIIS (Rectus Femoris)</text>
        <!-- Acetabulum Socket -->
        <circle cx="180" cy="275" r="38" fill="#1e293b" stroke="#38bdf8" stroke-width="3" />
        <path d="M 155 260 C 165 245, 195 245, 205 260 C 215 285, 205 305, 180 305 C 160 305, 150 285, 155 260 Z" fill="#334155" />
        <text x="180" y="275" fill="#38bdf8" font-size="9" font-weight="900" text-anchor="middle">ACETABULUM</text>
        <text x="180" y="288" fill="#94a3b8" font-size="7.5" text-anchor="middle">Triradiate Cartilage Fusion</text>
        <!-- Pubis anteriorly -->
        <path d="M 150 300 C 140 330, 110 350, 100 370 C 115 385, 140 380, 160 350 Z" fill="url(#pelvGrad)" stroke="#64748b" stroke-width="2" />
        <text x="60" y="365" fill="#f59e0b" font-size="9" font-weight="800">PUBIS</text>
        <text x="60" y="377" fill="#94a3b8" font-size="7">(Adductor Group)</text>
        <!-- Ischium posteriorly & Ischial Tuberosity -->
        <path d="M 210 300 C 235 320, 260 360, 240 410 C 210 430, 170 420, 160 370 Z" fill="url(#pelvGrad)" stroke="#64748b" stroke-width="2" />
        <circle cx="230" cy="405" r="10" fill="#ef4444" stroke="#fff" stroke-width="2" />
        <text x="245" y="415" fill="#fca5a5" font-size="9" font-weight="900">ISCHIAL TUBEROSITY</text>
        <text x="245" y="427" fill="#cbd5e1" font-size="7.5">Hamstrings Origin · Sitting Weight-Bearer</text>
        <!-- Obturator Foramen -->
        <ellipse cx="160" cy="360" rx="22" ry="16" fill="#090d16" stroke="#475569" stroke-width="2" />
        <text x="160" y="363" fill="#64748b" font-size="7.5" font-weight="700" text-anchor="middle">OBTURATOR FORAMEN</text>
        <!-- Greater Sciatic Notch & Ischial Spine -->
        <path d="M 315 150 C 270 190, 280 230, 265 260" stroke="#f43f5e" stroke-width="4" fill="none" />
        <text x="310" y="210" fill="#f43f5e" font-size="8.5" font-weight="800">Greater Sciatic Notch (Piriformis)</text>
        <polygon points="265,260 280,265 265,272" fill="#fbbf24" stroke="#fff" stroke-width="1" />
        <text x="288" y="270" fill="#fbbf24" font-size="8.5" font-weight="900">Ischial Spine</text>
        <text x="288" y="282" fill="#94a3b8" font-size="7">(Pudendal Nerve Block Landmark)</text>
      </g>
      <!-- RIGHT: CLINICAL & ANATOMICAL CORRELATIONS -->
      <g transform="translate(430, 30)">
        <rect width="330" height="440" rx="12" fill="#0f172a" stroke="#334155" stroke-width="1.5" />
        <text x="20" y="30" fill="#38bdf8" font-size="12" font-weight="900">PELVIC FORAMINA & CLINICAL ANATOMY</text>
        <text x="20" y="46" fill="#94a3b8" font-size="9" font-weight="600">Pudendal Block, Piriformis & Open-Book Trauma</text>
        <!-- Pudendal Block Card -->
        <g transform="translate(15, 60)">
          <rect width="300" height="105" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1" />
          <text x="15" y="20" fill="#a5b4fc" font-size="10" font-weight="900">1. PUDENDAL NERVE BLOCK (S2, S3, S4)</text>
          <text x="15" y="38" fill="#e0e7ff" font-size="8">● Injection site: Infiltrate local anesthetic near ISCHIAL SPINE.</text>
          <text x="15" y="52" fill="#e0e7ff" font-size="8">● Needle guides transvaginally toward sacrospinous ligament.</text>
          <text x="15" y="66" fill="#fef08a" font-size="8" font-weight="700">● Anesthetizes perineum, posterior labia/scrotum for episiotomy.</text>
          <text x="15" y="80" fill="#94a3b8" font-size="7.5">● Spares anterior perineum (supplied by Ilioinguinal nerve L1).</text>
        </g>
        <!-- Piriformis & Sciatic Nerve -->
        <g transform="translate(15, 180)">
          <rect width="300" height="110" rx="8" fill="#1e293b" stroke="#475569" stroke-width="1" />
          <text x="15" y="20" fill="#fef08a" font-size="10" font-weight="900">2. GREATER SCIATIC FORAMEN CONTENTS</text>
          <text x="15" y="38" fill="#cbd5e1" font-size="8">Traversed by PIRIFORMIS MUSCLE, dividing it into:</text>
          <text x="15" y="54" fill="#38bdf8" font-size="8" font-weight="700">A. Suprapiriform foramen: Superior Gluteal nerve & artery.</text>
          <text x="15" y="72" fill="#ef4444" font-size="8" font-weight="700">B. Infrapiriform foramen: SCIATIC NERVE (L4-S3), Inferior Gluteal n./a., Pudendal n., Internal Pudendal a.</text>
          <text x="15" y="92" fill="#fca5a5" font-size="7.5">Piriformis hypertrophy/spasm causes Piriformis Syndrome (sciatica).</text>
        </g>
        <!-- Open Book Pelvic Fracture -->
        <g transform="translate(15, 305)">
          <rect width="300" height="115" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
          <text x="15" y="20" fill="#fca5a5" font-size="9.5" font-weight="900">3. "OPEN BOOK" PELVIC FRACTURE</text>
          <text x="15" y="38" fill="#fee2e2" font-size="8">● Anteroposterior compression (APC) disrupts pubic symphysis.</text>
          <text x="15" y="52" fill="#fee2e2" font-size="8">● Tears Sacroiliac ligaments and internal iliac venous plexus.</text>
          <text x="15" y="68" fill="#fef08a" font-size="8" font-weight="800">● MASSIVE RETROPERITONEAL HEMORRHAGE (>3 liters!).</text>
          <text x="15" y="84" fill="#fee2e2" font-size="8">● Emergency intervention: Pelvic binder / sheet around GREATER TROCHANTERS to close the pelvic volume immediately.</text>
        </g>
      </g>
    </svg>`
  },

  // 8. TIBIA & FIBULA
  {
    id: 'plate-tibia-fibula',
    boneName: 'Tibia & Fibula (Leg Bones)',
    region: 'Lower Limb',
    type: 'tibia_fibula',
    title: 'Tibia & Fibula: Plateau, Malleoli, Compartments & Foot Drop Hazard',
    anatomicalClassification: 'Parallel Long Bones of the Crus (Tibia = Weight-bearing; Fibula = Muscle anchor)',
    overview: 'The leg skeleton consists of the medial weight-bearing tibia and the lateral slender fibula. The tibia articulates proximally with the femur at the knee joint and distally with the talus at the ankle joint. The fibula does NOT enter into the knee joint and bears no significant axial weight, but stabilizes the lateral mortise of the ankle and provides muscle origins.',
    ossification: 'Both ossify from 1 primary center in shaft (week 7-8). Secondary center for proximal tibia appears at birth (month 9); distal centers appear in 1st-2nd year.',
    majorLandmarks: [
      { name: 'Tibial Plateau & Intercondylar Eminence', location: 'Broad proximal articular surface of tibia', clinicalSignificance: 'Articulates with femoral condyles via medial and lateral menisci. Intercondylar eminence attaches Anterior Cruciate Ligament (ACL) and Posterior Cruciate Ligament (PCL). Plateau fractures (Schatzker classification) cause hemarthrosis and ligamentous instability.' },
      { name: 'Tibial Tuberosity & Osgood-Schlatter', location: 'Prominent anterior subcutaneous tuberosity below condyles', clinicalSignificance: 'Receives the Patellar Ligament (transmitting pull of Quadriceps femoris). Osgood-Schlatter disease: traction apophysitis of the tibial tuberosity in jumping adolescents causing localized pain and swelling.' },
      { name: 'Fibular Neck & Common Fibular Nerve', location: 'Slender constriction distal to fibular head', clinicalSignificance: 'The Common Fibular (Peroneal) Nerve (L4-S2) wraps intimately around the lateral aspect of the fibular neck. Fracture of the fibular neck or compression by a tight plaster cast lacerates the nerve, producing complete FOOT DROP (inability to dorsiflex or evert foot) with high-stepping gait.' },
      { name: 'Medial & Lateral Malleoli', location: 'Distal expansions grasping the talus', clinicalSignificance: 'Form the ankle mortise. Medial malleolus (tibia) anchors Deltoid Ligament (resists eversion). Lateral malleolus (fibula) projects more distally and anchors anterior/posterior talofibular and calcaneofibular ligaments (inversion ankle sprain).' }
    ],
    oinaSummary: {
      musclesOriginating: 'Tibialis Anterior (lateral tibia), Extensor Digitorum Longus, Extensor Hallucis Longus, Peroneus Longus & Brevis (fibula), Soleus, Tibialis Posterior, Flexor Digitorum Longus',
      musclesInserting: 'Sartorius, Gracilis, Semitendinosus (PES ANSERINUS on upper medial tibia - mnemonic: "Say Grace before Tea"); Patellar tendon (tibial tuberosity); Biceps Femoris (fibular head)',
      innervationRoots: 'Deep Fibular n. (Anterior compartment - dorsiflexion); Superficial Fibular n. (Lateral compartment - eversion); Tibial n. (Posterior compartment - plantarflexion)',
      keyKinematicAction: 'Ankle dorsiflexion/plantarflexion; subtalar inversion/eversion; knee extension'
    },
    fractureBiomechanics: 'Because the anterior surface of the tibia is entirely subcutaneous ("shin"), it is the most frequent site of OPEN (compound) bone fractures in the body, with high rates of infection, osteomyelitis, and compartment syndrome.',
    highYieldBoardPearls: [
      'Common Fibular Nerve wraps around the FIBULAR NECK: injury causes FOOT DROP (loss of dorsiflexion & eversion) + loss of sensation over dorsum of foot.',
      'Pes Anserinus ("Goose\'s foot") on proximal medial tibia: Sartorius (Femoral n.), Gracilis (Obturator n.), Semitendinosus (Sciatic n.) -> Mnemonic: "SGT (Sergeant)".',
      'Anterior compartment syndrome in leg: high tissue pressure compresses Deep Fibular Nerve -> numbness in first interdigital web space.'
    ],
    svg: `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
      <defs>
        <linearGradient id="legGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc" />
          <stop offset="30%" stop-color="#e2e8f0" />
          <stop offset="70%" stop-color="#cbd5e1" />
          <stop offset="100%" stop-color="#94a3b8" />
        </linearGradient>
      </defs>
      <rect width="800" height="520" fill="#090d16" rx="16" />
      <g opacity="0.06" stroke="#38bdf8" stroke-width="1">
        <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
        <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
      </g>
      <!-- LEFT: ANTERIOR VIEW OF TIBIA & FIBULA -->
      <g transform="translate(60, 20)">
        <text x="30" y="24" fill="#38bdf8" font-size="13" font-weight="900">TIBIA (MEDIAL) & FIBULA (LATERAL) ANTERIOR VIEW</text>
        <text x="30" y="40" fill="#94a3b8" font-size="10" font-weight="600">Plateau · Pes Anserinus · Fibular Neck & Foot Drop · Ankle Mortise</text>
        <!-- TIBIA SILHOUETTE (MEDIAL) -->
        <path d="M 110 70 C 85 70, 75 95, 80 115 C 90 135, 115 150, 115 170 L 115 380 C 110 405, 95 420, 85 435 C 90 445, 120 450, 140 435 L 145 375 L 155 160 C 160 145, 175 130, 180 115 C 185 95, 160 70, 110 70 Z" 
              fill="url(#legGrad)" stroke="#64748b" stroke-width="2.5" />
        <text x="130" y="60" fill="#38bdf8" font-size="9" font-weight="800" text-anchor="middle">Tibial Plateau (Condyles)</text>
        <!-- Tibial Tuberosity -->
        <circle cx="130" cy="135" r="7" fill="#ef4444" stroke="#fff" stroke-width="1.5" />
        <text x="145" y="138" fill="#fca5a5" font-size="8" font-weight="800">Tibial Tuberosity (Patellar Ligament / Osgood-Schlatter)</text>
        <!-- Pes Anserinus on medial upper tibia -->
        <rect x="60" y="145" width="45" height="18" rx="4" fill="#10b981" fill-opacity="0.3" stroke="#10b981" stroke-width="1.5" />
        <text x="82" y="157" fill="#6ee7b7" font-size="7.5" font-weight="800" text-anchor="middle">PES ANSERINUS</text>
        <text x="82" y="172" fill="#94a3b8" font-size="6.5" text-anchor="middle">(Sartorius, Gracilis, Semitendinosus)</text>
        <!-- Medial Malleolus -->
        <circle cx="85" cy="435" r="7" fill="#38bdf8" stroke="#fff" stroke-width="1.5" />
        <text x="35" y="445" fill="#38bdf8" font-size="8.5" font-weight="800">Medial Malleolus</text>
        <text x="35" y="456" fill="#94a3b8" font-size="7">(Deltoid Ligament)</text>
        <!-- FIBULA SILHOUETTE (LATERAL) -->
        <path d="M 215 95 C 205 95, 205 110, 210 120 L 210 380 C 205 405, 215 425, 220 445 C 230 450, 240 440, 235 425 L 230 380 L 230 120 C 235 110, 230 95, 215 95 Z" 
              fill="url(#legGrad)" stroke="#64748b" stroke-width="2" />
        <text x="215" y="85" fill="#94a3b8" font-size="8" font-weight="800" text-anchor="middle">Head of Fibula</text>
        <!-- Common Fibular Nerve winding around neck -->
        <path d="M 200 115 C 215 125, 240 125, 250 140" stroke="#fbbf24" stroke-width="4" stroke-linecap="round" fill="none" />
        <rect x="250" y="115" width="130" height="28" rx="4" fill="#78350f" stroke="#fbbf24" stroke-width="1.5" />
        <text x="315" y="128" fill="#fef08a" font-size="8.5" font-weight="900" text-anchor="middle">⚡ FIBULAR NECK HAZARD</text>
        <text x="315" y="139" fill="#fef9c3" font-size="7.5" font-weight="700" text-anchor="middle">Common Fibular n. (FOOT DROP!)</text>
        <!-- Lateral Malleolus -->
        <circle cx="220" cy="445" r="7" fill="#38bdf8" stroke="#fff" stroke-width="1.5" />
        <text x="235" y="455" fill="#38bdf8" font-size="8.5" font-weight="800">Lateral Malleolus</text>
        <text x="235" y="466" fill="#94a3b8" font-size="7">(Projects more distal)</text>
      </g>
      <!-- RIGHT: CLINICAL PEARLS & FOOT DROP -->
      <g transform="translate(460, 30)">
        <rect width="300" height="440" rx="12" fill="#0f172a" stroke="#334155" stroke-width="1.5" />
        <text x="20" y="30" fill="#38bdf8" font-size="12" font-weight="900">COMMON FIBULAR NERVE LESION</text>
        <text x="20" y="46" fill="#fef08a" font-size="10" font-weight="800">The Classic Board Exam "Foot Drop"</text>
        <!-- Foot Drop explanation box -->
        <g transform="translate(15, 60)">
          <rect width="270" height="135" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
          <text x="12" y="20" fill="#fca5a5" font-size="9.5" font-weight="900">MECHANISM & CONSEQUENCES:</text>
          <text x="12" y="38" fill="#fee2e2" font-size="8">● Nerve wraps superficially around NECK OF FIBULA.</text>
          <text x="12" y="52" fill="#fee2e2" font-size="8">● Vulnerable to fibular neck fracture, blunt knee trauma, or tight casting/leg crossing.</text>
          <text x="12" y="70" fill="#fef08a" font-size="8.5" font-weight="800">● MOTOR LOSS: Foot Drop (paralysis of anterior & lateral compartment muscles).</text>
          <text x="12" y="86" fill="#e0e7ff" font-size="8">● Inability to DORSIFLEX (Tibialis Ant) or EVERT foot.</text>
          <text x="12" y="102" fill="#e0e7ff" font-size="8">● GAIT: Steppage gait (high knee-lift) + foot slap.</text>
          <text x="12" y="118" fill="#fca5a5" font-size="7.5">● SENSORY LOSS: Dorsum of foot & web space.</text>
        </g>
        <!-- Pes Anserinus Mnemonic -->
        <g transform="translate(15, 210)">
          <rect width="270" height="100" rx="8" fill="#14532d" stroke="#22c55e" stroke-width="1" />
          <text x="12" y="20" fill="#86efac" font-size="9.5" font-weight="900">PES ANSERINUS ("Goose's Foot")</text>
          <text x="12" y="36" fill="#dcfce7" font-size="8">Three muscles inserting onto proximal medial tibia:</text>
          <text x="12" y="52" fill="#fef08a" font-size="8.5" font-weight="800">S = Sartorius (Femoral n. - L2-L4)</text>
          <text x="12" y="66" fill="#fef08a" font-size="8.5" font-weight="800">G = Gracilis (Obturator n. - L2-L4)</text>
          <text x="12" y="80" fill="#fef08a" font-size="8.5" font-weight="800">T = Semitendinosus (Sciatic/Tibial - L5-S2)</text>
          <text x="12" y="94" fill="#a7f3d0" font-size="7.5">Mnemonic: "Say Grace before Tea" (S-G-T)</text>
        </g>
        <!-- Osgood-Schlatter Disease -->
        <g transform="translate(15, 325)">
          <rect width="270" height="90" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1" />
          <text x="12" y="20" fill="#a5b4fc" font-size="9.5" font-weight="900">OSGOOD-SCHLATTER DISEASE</text>
          <text x="12" y="36" fill="#e0e7ff" font-size="8">● Repetitive traction microtrauma on tibial tuberosity.</text>
          <text x="12" y="50" fill="#e0e7ff" font-size="8">● Seen in active adolescent athletes (basketball/soccer).</text>
          <text x="12" y="64" fill="#fee2e2" font-size="8">● Localized tenderness, prominent bone bump over tuberosity.</text>
          <text x="12" y="78" fill="#fef08a" font-size="7.5" font-weight="700">● Self-limiting; manage with rest, ice, and stretching.</text>
        </g>
      </g>
    </svg>`
  },

  // 9. VERTEBRAL COLUMN & RIBS
  {
    id: 'plate-vertebrae',
    boneName: 'Vertebral Column & Thoracic Cage',
    region: 'Axial & Thorax',
    type: 'vertebral_column',
    title: 'Vertebral Column & Thorax: Cervical, Thoracic, Lumbar Osteology & LP Landmarks',
    anatomicalClassification: 'Axial Skeleton Segmental Vertebrae (7C, 12T, 5L, 5S, 4Co) & Ribs',
    overview: 'The vertebral column protects the spinal cord, supports the skull and trunk, and transmits weight to the pelvic girdle. Each typical vertebra comprises a vertebral body anteriorly and a vertebral arch posteriorly (pedicles and laminae) enclosing the vertebral foramen. Regional specializations differentiate cervical (transverse foramina), thoracic (costal facets), and lumbar (massive bodies).',
    ossification: 'Typical vertebra has 3 primary centers: 1 in centrum (body) and 2 in neural arch halves (week 8). Five secondary centers appear at puberty (tips of spinous process, transverse processes, anular epiphyses on body surfaces).',
    majorLandmarks: [
      { name: 'Atlas (C1) & Axis (C2)', location: 'First two cervical vertebrae', clinicalSignificance: 'Atlas lacks a body and spinous process; articulates with occipital condyles ("yes" nod). Axis features the DENS (odontoid process) secured by the transverse ligament ("no" rotation). Jefferson fracture = burst fracture of C1 ring; Hangman fracture = fracture through pedicles of C2.' },
      { name: 'Foramen Transversarium (C1–C6)', location: 'Perforations in cervical transverse processes', clinicalSignificance: 'Transmits the VERTEBRAL ARTERY into the skull via foramen magnum (C7 transmits only accessory vertebral veins). Vertebrobasilar insufficiency occurs during extreme head rotation in patients with cervical osteophytes.' },
      { name: 'Lumbar Puncture Landmark (L3/L4 or L4/L5)', location: 'Tuffier’s line (intercristal line between highest points of iliac crests) crosses L4 spinous process', clinicalSignificance: 'Spinal cord terminates at L1-L2 in adults (conus medullaris). Lumbar puncture is safely performed at L3/L4 or L4/L5 interspace into subarachnoid space (cauda equina cistern) without risk of spinal cord puncture.' },
      { name: 'Sternal Angle of Louis (T4/T5)', location: 'Manubriosternal joint at level of 2nd costal cartilage', clinicalSignificance: 'Crucial surface anatomy landmark: 1) T4/T5 vertebral disc level; 2) Bifurcation of trachea into main bronchi (carina); 3) Aortic arch begins and ends; 4) Division of superior and inferior mediastinum; 5) Azygos vein arches over right bronchus.' },
      { name: 'Costal Groove & Neurovascular Bundle (VAN)', location: 'Inferior border of internal surface of each rib', clinicalSignificance: 'Arranged superior to inferior: Vein, Artery, Nerve (VAN). In thoracocentesis (chest tube/needle decompression), the needle MUST be inserted directly OVER the UPPER BORDER of the lower rib to avoid lacerating the intercostal VAN bundle.' }
    ],
    oinaSummary: {
      musclesOriginating: 'Erector spinae (Iliocostalis, Longissimus, Spinalis), Psoas Major (T12-L5 bodies), Transversus Abdominis, Diaphragm',
      musclesInserting: 'Sternocleidomastoid, Trapezius, Latissimus Dorsi, Rhomboids, Levator Scapulae, Splenius capitis/cervicis',
      innervationRoots: 'Posterior rami of spinal nerves (deep back muscles); Anterior rami (intercostal nerves T1-T11)',
      keyKinematicAction: 'Flexion, extension, lateral bending, axial rotation; thoracic expansion during respiration'
    },
    fractureBiomechanics: 'Whiplash injuries hyper-extend the cervical spine, tearing the Anterior Longitudinal Ligament. Chance fractures (horizontal flexion-distraction split through lumbar vertebra) occur in motor vehicle crashes with lap seatbelts. Flail chest occurs when ≥3 adjacent ribs are fractured in ≥2 places, resulting in paradoxical chest wall motion.',
    highYieldBoardPearls: [
      'Adult spinal cord terminates at L1-L2 (conus medullaris). Lumbar puncture is done at L3/L4 or L4/L5 (Tuffier\'s line at iliac crests).',
      'Costal groove bundle arranged superior to inferior: VEIN, ARTERY, NERVE (VAN). Insert chest needle over the TOP of rib.',
      'Sternal Angle of Louis marks T4/T5 vertebral level, bifurcation of trachea (carina), and beginning/end of aortic arch.'
    ],
    svg: `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
      <defs>
        <linearGradient id="vertGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc" />
          <stop offset="35%" stop-color="#e2e8f0" />
          <stop offset="70%" stop-color="#cbd5e1" />
          <stop offset="100%" stop-color="#94a3b8" />
        </linearGradient>
      </defs>
      <rect width="800" height="520" fill="#090d16" rx="16" />
      <g opacity="0.06" stroke="#38bdf8" stroke-width="1">
        <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
        <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
      </g>
      <!-- LEFT: TYPICAL LUMBAR VERTEBRA SUPERIOR VIEW -->
      <g transform="translate(40, 20)">
        <text x="20" y="24" fill="#38bdf8" font-size="13" font-weight="900">A. TYPICAL LUMBAR VERTEBRA (SUPERIOR VIEW)</text>
        <text x="20" y="40" fill="#94a3b8" font-size="10" font-weight="600">Massive Kidney-Shaped Body · Pedicles · Laminae · Spinous Process</text>
        <!-- Massive kidney body -->
        <path d="M 120 70 C 180 65, 230 85, 225 130 C 220 165, 175 160, 150 155 C 125 160, 80 165, 75 130 C 70 85, 100 70, 120 70 Z" 
              fill="url(#vertGrad)" stroke="#64748b" stroke-width="2.5" />
        <text x="150" y="115" fill="#1e293b" font-size="10" font-weight="900" text-anchor="middle">VERTEBRAL BODY</text>
        <text x="150" y="128" fill="#475569" font-size="8" text-anchor="middle">(Kidney-Shaped Massive Core)</text>
        <!-- Vertebral Foramen -->
        <ellipse cx="150" cy="185" rx="28" ry="24" fill="#090d16" stroke="#38bdf8" stroke-width="2" />
        <text x="150" y="188" fill="#38bdf8" font-size="8" font-weight="900" text-anchor="middle">VERTEBRAL</text>
        <text x="150" y="198" fill="#38bdf8" font-size="7" font-weight="700" text-anchor="middle">FORAMEN</text>
        <!-- Pedicles & Transverse Processes -->
        <path d="M 85 145 L 30 170 C 20 175, 25 190, 40 185 L 95 170" fill="url(#vertGrad)" stroke="#64748b" stroke-width="2" />
        <text x="20" y="165" fill="#f59e0b" font-size="8" font-weight="800">Transverse Process</text>
        <path d="M 215 145 L 270 170 C 280 175, 275 190, 260 185 L 205 170" fill="url(#vertGrad)" stroke="#64748b" stroke-width="2" />
        <text x="235" y="165" fill="#f59e0b" font-size="8" font-weight="800">Transverse Process</text>
        <!-- Laminae & Sturdy Spinous Process -->
        <path d="M 125 205 L 140 280 C 145 295, 155 295, 160 280 L 175 205" fill="url(#vertGrad)" stroke="#64748b" stroke-width="2.5" />
        <rect x="110" y="295" width="80" height="20" rx="4" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.5" />
        <text x="150" y="308" fill="#c7d2fe" font-size="8.5" font-weight="900" text-anchor="middle">Spinous Process</text>
        <!-- Regional Comparison Matrix Box -->
        <g transform="translate(15, 335)">
          <rect width="270" height="120" rx="8" fill="#0f172a" stroke="#334155" stroke-width="1" />
          <text x="12" y="18" fill="#38bdf8" font-size="9" font-weight="900">REGIONAL VERTEBRAE DIFFERENTIATION:</text>
          <text x="12" y="36" fill="#fca5a5" font-size="8" font-weight="700">● Cervical (C1-C7): Foramen transversarium (vertebral artery C1-C6); bifid spinous process.</text>
          <text x="12" y="58" fill="#fde047" font-size="8" font-weight="700">● Thoracic (T1-T12): Heart body; costal facets for ribs; long sloping spinous process.</text>
          <text x="12" y="80" fill="#a7f3d0" font-size="8" font-weight="700">● Lumbar (L1-L5): Massive kidney body; sturdy horizontal spines; safe LP window.</text>
          <text x="12" y="102" fill="#94a3b8" font-size="7.5">Sacrum: 5 fused vertebrae; Sacral hiatus landmark for caudal epidural block.</text>
        </g>
      </g>
      <!-- RIGHT: LUMBAR PUNCTURE & THORAX CLINICAL ANATOMY -->
      <g transform="translate(420, 20)">
        <text x="20" y="24" fill="#38bdf8" font-size="13" font-weight="900">B. HIGH-YIELD CLINICAL PROCEDURES</text>
        <text x="20" y="40" fill="#94a3b8" font-size="10" font-weight="600">Lumbar Puncture (L3/L4) · Sternal Angle of Louis · Intercostal VAN</text>
        <!-- 1. Lumbar Puncture Card -->
        <g transform="translate(10, 55)">
          <rect width="330" height="135" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.5" />
          <text x="15" y="20" fill="#a5b4fc" font-size="10" font-weight="900">1. LUMBAR PUNCTURE LANDMARKS & LAYERS</text>
          <text x="15" y="36" fill="#e0e7ff" font-size="8">● Spinal cord terminates at L1-L2 (Conus Medullaris) in adults.</text>
          <text x="15" y="50" fill="#fef08a" font-size="8.5" font-weight="800">● Needle inserted at L3/L4 or L4/L5 (Intercristal line / Tuffier's line).</text>
          <text x="15" y="66" fill="#cbd5e1" font-size="8" font-weight="700">ANATOMICAL LAYERS TRAVERSED (Outside to Inside):</text>
          <text x="15" y="82" fill="#c7d2fe" font-size="7.5">1) Skin -> 2) Subcutaneous fat -> 3) Supraspinous ligament</text>
          <text x="15" y="96" fill="#c7d2fe" font-size="7.5">-> 4) Interspinous ligament -> 5) Ligamentum flavum ("First Pop!")</text>
          <text x="15" y="110" fill="#c7d2fe" font-size="7.5">-> 6) Epidural space -> 7) Dura mater ("Second Pop!")</text>
          <text x="15" y="124" fill="#6ee7b7" font-size="8" font-weight="800">-> 8) Arachnoid mater into SUBARACHNOID SPACE (CSF flows!)</text>
        </g>
        <!-- 2. Sternal Angle of Louis Card -->
        <g transform="translate(10, 205)">
          <rect width="330" height="115" rx="8" fill="#1e293b" stroke="#475569" stroke-width="1" />
          <text x="15" y="20" fill="#fef08a" font-size="10" font-weight="900">2. STERNAL ANGLE OF LOUIS (T4/T5 LEVEL)</text>
          <text x="15" y="36" fill="#cbd5e1" font-size="8">Manubriosternal joint at 2nd costal cartilage. Crucial landmarks:</text>
          <text x="15" y="52" fill="#38bdf8" font-size="8">● Tracheal bifurcation into right and left main bronchi (Carina).</text>
          <text x="15" y="66" fill="#38bdf8" font-size="8">● Beginning and end of the AORTIC ARCH.</text>
          <text x="15" y="80" fill="#38bdf8" font-size="8">● Division between SUPERIOR and INFERIOR mediastinum.</text>
          <text x="15" y="94" fill="#38bdf8" font-size="8">● Azygos vein arches over the right pulmonary hilum.</text>
          <text x="15" y="108" fill="#94a3b8" font-size="7.5">● Thoracic duct crosses from right to left side of vertebral column.</text>
        </g>
        <!-- 3. Intercostal VAN Bundle Card -->
        <g transform="translate(10, 335)">
          <rect width="330" height="115" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
          <text x="15" y="20" fill="#fca5a5" font-size="9.5" font-weight="900">3. COSTAL GROOVE & INTERCOSTAL "VAN" BUNDLE</text>
          <text x="15" y="36" fill="#fee2e2" font-size="8">Located along the INFERIOR border of each rib, arranged Top-to-Bottom:</text>
          <text x="25" y="52" fill="#38bdf8" font-size="8.5" font-weight="900">V = Intercostal VEIN (Highest)</text>
          <text x="25" y="66" fill="#ef4444" font-size="8.5" font-weight="900">A = Intercostal ARTERY (Middle)</text>
          <text x="25" y="80" fill="#fbbf24" font-size="8.5" font-weight="900">N = Intercostal NERVE (Lowest - most exposed)</text>
          <text x="15" y="98" fill="#fef08a" font-size="8" font-weight="800">THORACOCENTESIS RULE: Always insert needle OVER the UPPER BORDER of lower rib to avoid lacerating the VAN bundle!</text>
        </g>
      </g>
    </svg>`
  },

  // 10. SKULL & PTERION
  {
    id: 'plate-skull',
    boneName: 'Skull & Neurocranium (Pterion & Calvaria)',
    region: 'Skull & Neurocranium',
    type: 'skull_cranium',
    title: 'Skull & Neurocranium: Pterion, Middle Meningeal Artery & Epidural Hematoma',
    anatomicalClassification: 'Flat and Irregular Cranial Bones united by Immovable Sutures (Synarthroses)',
    overview: 'The skull comprises the neurocranium (8 bones housing the brain: Frontal, 2 Parietal, 2 Temporal, Occipital, Sphenoid, Ethmoid) and viscerocranium (14 facial bones). Calvarial bones ossify intramembranously and meet at sutures (coronal, sagittal, lambdoid, squamous). The Pterion is an H-shaped junction on the lateral skull vault of supreme clinical importance.',
    ossification: 'Calvaria bones ossify intramembranously from primary ossification centers; fontanelles (anterior closes at 18 months, posterior closes at 2–3 months) permit brain growth and birth canal molding. Skull base bones ossify endochondrally.',
    majorLandmarks: [
      { name: 'Pterion & Epidural Hematoma', location: 'Lateral temple, 2 fingerbreadths superior to zygomatic arch; junction of Frontal, Parietal, Temporal, and Sphenoid (greater wing)', clinicalSignificance: 'Thinnest area of lateral calvaria. Directly overlies the anterior division of the MIDDLE MENINGEAL ARTERY (branch of maxillary artery). Blunt blow to temple fractures pterion, tearing the artery and producing an EPIDURAL (EXTRADURAL) HEMATOMA with a classic "lucid interval" followed by rapid herniation and biconvex (lens-shaped) CT hyperdensity.' },
      { name: 'Foramen Magnum & Inion', location: 'Base of occipital bone', clinicalSignificance: 'Transmits medulla oblongata, spinal accessory nerves (CN XI), vertebral arteries, and anterior/posterior spinal arteries. Tonsillar herniation (coning) compresses medulla causing respiratory arrest.' },
      { name: 'Base of Skull Foramina Matrix', location: 'Cribriform plate (CN I), Optic canal (CN II), Superior orbital fissure (CN III, IV, V1, VI), Foramen rotundum (V2), Foramen ovale (V3), Foramen spinosum (Middle meningeal a.)', clinicalSignificance: 'Basilar skull fracture (Battle sign / racoon eyes / CSF rhinorrhea) can shear cranial nerves and lacerate internal carotid artery in cavernous sinus.' },
      { name: 'Cavernous Sinus & Cranial Nerves', location: 'Lateral to sella turcica', clinicalSignificance: 'Traversed by Internal Carotid Artery and CN VI (abducens) centrally; CN III, IV, V1, V2 in lateral wall. Cavernous sinus thrombosis precipitates ophthalmoplegia and facial sensory loss.' }
    ],
    oinaSummary: {
      musclesOriginating: 'Temporalis (temporal fossa), Masseter (zygomatic arch), Facial expression muscles',
      musclesInserting: 'Sternocleidomastoid (mastoid process), Trapezius (superior nuchal line), Splenius capitis, Digastric posterior belly',
      innervationRoots: 'Trigeminal Nerve CN V (Sensory face); Facial Nerve CN VII (Motor muscles of facial expression); Mandibular nerve V3 (Muscles of mastication)',
      keyKinematicAction: 'Protection of brain and special sensory organs; mastication kinematics at temporomandibular joint (TMJ)'
    },
    fractureBiomechanics: 'Pterion fracture is the textbook board emergency. Because the dura is tightly adherent to inner calvarial bone, arterial bleeding strips dura from bone in a lens-shaped / biconvex contour limited by suture lines.',
    highYieldBoardPearls: [
      'PTERION: H-shaped suture junction overlying MIDDLE MENINGEAL ARTERY (from Maxillary artery entering via Foramen Spinosum).',
      'Epidural Hematoma = Arterial bleed (Middle Meningeal a.) -> LUCID INTERVAL -> Biconvex/lens-shaped hyperdensity that does NOT cross sutures.',
      'Subdural Hematoma = Venous bleed (Bridging veins) -> Crescent-shaped concavity that CAN cross suture lines (seen in elderly & shaken infants).'
    ],
    svg: `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
      <defs>
        <linearGradient id="skullGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc" />
          <stop offset="35%" stop-color="#e2e8f0" />
          <stop offset="70%" stop-color="#cbd5e1" />
          <stop offset="100%" stop-color="#94a3b8" />
        </linearGradient>
      </defs>
      <rect width="800" height="520" fill="#090d16" rx="16" />
      <g opacity="0.06" stroke="#38bdf8" stroke-width="1">
        <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
        <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
      </g>
      <!-- LEFT: LATERAL CRANIUM & PTERION -->
      <g transform="translate(40, 20)">
        <text x="20" y="24" fill="#38bdf8" font-size="13" font-weight="900">LATERAL CRANIUM (NORMA LATERALIS) & PTERION</text>
        <text x="20" y="40" fill="#94a3b8" font-size="10" font-weight="600">Frontal · Parietal · Temporal · Sphenoid · Middle Meningeal Artery</text>
        <!-- Cranial Vault Dome -->
        <path d="M 80 260 C 50 200, 60 120, 140 70 C 230 40, 310 80, 330 180 C 340 240, 310 320, 260 340 L 220 330 L 190 350 L 150 330 L 120 340 L 80 260 Z" 
              fill="url(#skullGrad)" stroke="#64748b" stroke-width="2.5" />
        <!-- Frontal Bone -->
        <text x="110" y="115" fill="#1e293b" font-size="10" font-weight="900">FRONTAL BONE</text>
        <!-- Parietal Bone -->
        <text x="230" y="115" fill="#1e293b" font-size="10" font-weight="900">PARIETAL BONE</text>
        <!-- Temporal Bone -->
        <text x="210" y="245" fill="#334155" font-size="10" font-weight="900">TEMPORAL BONE</text>
        <text x="210" y="258" fill="#64748b" font-size="7.5">(Squamous & Mastoid)</text>
        <!-- Zygomatic Arch -->
        <path d="M 90 280 C 130 270, 180 275, 210 290" stroke="#475569" stroke-width="5" stroke-linecap="round" fill="none" />
        <text x="145" y="295" fill="#94a3b8" font-size="8" font-weight="700">Zygomatic Arch</text>
        <!-- External Acoustic Meatus -->
        <circle cx="230" cy="290" r="7" fill="#090d16" stroke="#64748b" stroke-width="1.5" />
        <text x="242" y="294" fill="#64748b" font-size="7">EAM</text>
        <!-- Mastoid Process -->
        <path d="M 250 310 L 260 340 L 245 340 Z" fill="#94a3b8" stroke="#475569" stroke-width="1.5" />
        <text x="265" y="345" fill="#94a3b8" font-size="7.5">Mastoid (SCM)</text>
        <!-- THE PTERION (H-SHAPED SUTURE JUNCTION) -->
        <circle cx="160" cy="180" r="16" fill="#ef4444" fill-opacity="0.3" stroke="#ef4444" stroke-width="2" />
        <text x="160" y="184" fill="#fca5a5" font-size="11" font-weight="900" text-anchor="middle">H</text>
        <!-- Middle Meningeal Artery branches branching beneath Pterion -->
        <path d="M 160 270 L 160 195 Q 155 160, 140 130" stroke="#ef4444" stroke-width="3" stroke-linecap="round" fill="none" />
        <path d="M 160 195 Q 185 165, 230 145" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" fill="none" />
        <path d="M 160 195 Q 210 205, 250 215" stroke="#ef4444" stroke-width="2" stroke-linecap="round" fill="none" />
        <!-- Callout Banner -->
        <g transform="translate(20, 360)">
          <rect width="320" height="75" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
          <text x="15" y="20" fill="#fca5a5" font-size="10" font-weight="900">⚡ PTERION (TEMPLE) TRAUMA RISK:</text>
          <text x="15" y="36" fill="#fee2e2" font-size="8.5">H-shaped junction of Frontal, Parietal, Temporal, & Sphenoid.</text>
          <text x="15" y="50" fill="#fee2e2" font-size="8.5">Overlies Anterior Branch of MIDDLE MENINGEAL ARTERY.</text>
          <text x="15" y="66" fill="#fef08a" font-size="8.5" font-weight="800">Fracture = Epidural Hematoma (Lucid interval -> Rapid Herniation!)</text>
        </g>
      </g>
      <!-- RIGHT: EPIDURAL VS SUBDURAL CT & CLINICAL COMPARISON -->
      <g transform="translate(420, 20)">
        <rect width="340" height="440" rx="12" fill="#0f172a" stroke="#334155" stroke-width="1.5" />
        <text x="20" y="30" fill="#38bdf8" font-size="12" font-weight="900">EPIDURAL VS SUBDURAL HEMATOMA MATRIX</text>
        <text x="20" y="46" fill="#94a3b8" font-size="9" font-weight="600">The Ultimate Preclinical Board Comparison</text>
        <!-- Epidural Card -->
        <g transform="translate(15, 60)">
          <rect width="310" height="150" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.5" />
          <text x="15" y="20" fill="#a5b4fc" font-size="10.5" font-weight="900">A. EPIDURAL (EXTRADURAL) HEMATOMA</text>
          <text x="15" y="38" fill="#fca5a5" font-size="8.5" font-weight="800">● Vessel: Middle Meningeal Artery (MMA - arterial pressure!)</text>
          <text x="15" y="52" fill="#e0e7ff" font-size="8">● Cause: Skull fracture across Pterion in temple region.</text>
          <text x="15" y="68" fill="#fef08a" font-size="8.5" font-weight="800">● Presentation: "LUCID INTERVAL" (brief loss of consciousness, apparent recovery for hours, then rapid herniation and coma!).</text>
          <text x="15" y="86" fill="#67e8f9" font-size="8.5" font-weight="800">● Non-Contrast CT: BICONVEX / LENS-SHAPED hyperdensity.</text>
          <text x="15" y="102" fill="#cbd5e1" font-size="8">● Suture Boundaries: Does NOT cross cranial suture lines (dura is firmly anchored to sutures).</text>
          <text x="15" y="122" fill="#fca5a5" font-size="8" font-weight="700">● Management: Emergency neurosurgical burr hole / craniotomy!</text>
        </g>
        <!-- Subdural Card -->
        <g transform="translate(15, 225)">
          <rect width="310" height="145" rx="8" fill="#1e293b" stroke="#475569" stroke-width="1" />
          <text x="15" y="20" fill="#cbd5e1" font-size="10.5" font-weight="900">B. SUBDURAL HEMATOMA</text>
          <text x="15" y="38" fill="#93c5fd" font-size="8.5" font-weight="800">● Vessel: Bridging Veins (cortical veins tearing into dural sinus).</text>
          <text x="15" y="52" fill="#e2e8f0" font-size="8">● Cause: Shear acceleration/deceleration trauma; high risk in elderly with brain atrophy & infants (shaken baby).</text>
          <text x="15" y="68" fill="#fef08a" font-size="8.5" font-weight="800">● Presentation: Insidious progressive headache, confusion, fluctuating consciousness over days to weeks.</text>
          <text x="15" y="86" fill="#67e8f9" font-size="8.5" font-weight="800">● Non-Contrast CT: CRESCENT-SHAPED concavity along vault.</text>
          <text x="15" y="102" fill="#cbd5e1" font-size="8">● Suture Boundaries: CAN cross cranial suture lines (within subdural space); stopped only by falx cerebri & tentorium.</text>
          <text x="15" y="120" fill="#94a3b8" font-size="8">● Low venous pressure causes gradual, delayed expansion.</text>
        </g>
        <!-- Foramen Spinosum hook -->
        <g transform="translate(15, 380)">
          <rect width="310" height="42" rx="6" fill="#713f12" stroke="#eab308" stroke-width="1" />
          <text x="15" y="16" fill="#fef08a" font-size="8.5" font-weight="800">FORAMEN SPINOUSUM MNEMONIC:</text>
          <text x="15" y="30" fill="#fffbeb" font-size="8">Middle Meningeal Artery enters skull through Foramen SPINOUSUM ("Spinousum spins the artery").</text>
        </g>
      </g>
    </svg>`
  }
];

export function getBonePlateByType(type: string): BoneAtlasPlate | undefined {
  return BONE_ATLAS_PLATES.find(p => p.type === type);
}
