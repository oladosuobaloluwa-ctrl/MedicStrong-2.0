import React from 'react';
import {
  AnatomyPalette,
  DiagramSurface,
  RealisticAnatomyDefs,
  getSurfaceColors,
} from './diagramPalette.tsx';

interface PlateProps {
  type: string;
  p: AnatomyPalette;
  surface: DiagramSurface;
}

/** 3-layer realistic glossy cylindrical vessel (artery or vein) */
const Vessel: React.FC<{
  d: string;
  w: number;
  kind: 'artery' | 'vein';
  p: AnatomyPalette;
  dashed?: string;
}> = ({ d, w, kind, p, dashed }) => {
  const c = kind === 'artery' ? p.artery : p.vein;
  return (
    <g>
      <path d={d} fill="none" stroke={c.dark} strokeWidth={w + 2.2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed} />
      <path d={d} fill="none" stroke={c.base} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed} />
      <path d={d} fill="none" stroke={c.light} strokeWidth={Math.max(1.2, w * 0.56)} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed} opacity="0.88" />
      <path d={d} fill="none" stroke={c.specular} strokeWidth={Math.max(0.7, w * 0.22)} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed} opacity="0.72" />
    </g>
  );
};

/** 3-layer realistic fascicled golden-yellow nerve cord */
const Nerve: React.FC<{
  d: string;
  w: number;
  p: AnatomyPalette;
  dashed?: string;
}> = ({ d, w, p, dashed }) => (
  <g>
    <path d={d} fill="none" stroke={p.nerve.dark} strokeWidth={w + 1.8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed} />
    <path d={d} fill="none" stroke={p.nerve.base} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed} />
    <path d={d} fill="none" stroke={p.nerve.light} strokeWidth={Math.max(1, w * 0.62)} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed} />
    <path d={d} fill="none" stroke={p.nerve.specular} strokeWidth={Math.max(0.6, w * 0.22)} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed} opacity="0.78" />
  </g>
);

/** Crisp textbook label with subtle background halo for guaranteed contrast */
const HaloText: React.FC<{
  x: number;
  y: number;
  fill: string;
  halo: string;
  size?: number;
  weight?: number | string;
  anchor?: 'start' | 'middle' | 'end';
  transform?: string;
  letterSpacing?: string;
  children: React.ReactNode;
}> = ({ x, y, fill, halo, size = 8, weight = 800, anchor = 'start', transform, letterSpacing, children }) => (
  <text
    x={x}
    y={y}
    fill={fill}
    fontSize={size}
    fontWeight={weight}
    textAnchor={anchor}
    transform={transform}
    letterSpacing={letterSpacing}
    stroke={halo}
    strokeWidth={2.6}
    strokeLinejoin="round"
    style={{ paintOrder: 'stroke' }}
  >
    {children}
  </text>
);

/** Subtle parchment border frame for authentic atlas plate feel */
const PlateFrame: React.FC<{ surface: DiagramSurface }> = ({ surface }) => {
  const s = getSurfaceColors(surface);
  return (
    <>
      <rect width="400" height="300" fill="url(#anatCanvasBg)" />
      <rect
        x="6"
        y="6"
        width="388"
        height="288"
        rx="4"
        fill="none"
        stroke={s.divider}
        strokeWidth="0.9"
        strokeOpacity={surface === 'parchment' ? 0.55 : 0.32}
      />
    </>
  );
};

export const ANATOMICAL_PLATE_TYPES = new Set([
  'clavicle',
  'heart',
  'brachial_plexus',
  'nephron',
  'cavernous_sinus',
  'cellular_necrosis',
  'femoral_triangle',
  'lungs',
  'inguinal',
  'circle_of_willis',
  'celiac_trunk',
  'cervical_triangles',
  'bone_haversian',
  'nephron_countercurrent',
]);

export const RealisticAnatomicalPlates: React.FC<PlateProps> = ({ type, p, surface }) => {
  const s = getSurfaceColors(surface);
  const isParch = surface === 'parchment';
  const artTxt = isParch ? p.artery.textParchment : p.artery.textDark;
  const veinTxt = isParch ? p.vein.textParchment : p.vein.textDark;
  const musTxt = isParch ? p.muscle.textParchment : p.muscle.textDark;
  const nrvTxt = isParch ? p.nerve.textParchment : p.nerve.textDark;
  const boneTxt = isParch ? p.bone.textParchment : p.bone.textDark;

  switch (type) {
    /* 1. CLAVICLE & PECTORAL GIRDLE */
    case 'clavicle':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* First Rib arch subtle background */}
          <path d="M 68 158 C 125 210, 235 215, 290 165" fill="none" stroke="url(#ivoryBoneH)" strokeWidth="14" strokeLinecap="round" opacity="0.55" />
          <path d="M 68 158 C 125 210, 235 215, 290 165" fill="none" stroke={p.bone.outline} strokeWidth="1.2" opacity="0.5" />

          {/* Underlying Neurovascular Bundle (Subclavian Artery, Vein & Brachial Plexus) */}
          <g filter="url(#anatShadowSoft)">
            <Vessel d="M 88 156 Q 178 175, 288 152" w={7.5} kind="artery" p={p} />
            <Vessel d="M 88 169 Q 178 188, 288 165" w={8.5} kind="vein" p={p} />
            <Nerve d="M 96 181 Q 182 199, 286 177" w={4.8} p={p} />
          </g>

          {/* Subclavius Muscle cushion (striated brown) */}
          <g filter="url(#anatShadowSoft)">
            <path d="M 102 135 C 148 128, 200 148, 232 149 C 228 160, 152 158, 98 150 Z" fill="url(#muscleBellyH)" stroke={p.muscle.dark} strokeWidth="1.3" />
            <path d="M 102 135 C 148 128, 200 148, 232 149 C 228 160, 152 158, 98 150 Z" fill="url(#muscleStriationsHoriz)" />
          </g>

          {/* SCM Muscle belly pulling medial fragment UP */}
          <g filter="url(#anatShadowSoft)">
            <path d="M 104 113 C 120 76, 138 48, 158 26 L 176 34 C 155 58, 140 86, 128 111 Z" fill="url(#muscleBellyV)" stroke={p.muscle.dark} strokeWidth="1.4" />
            <path d="M 104 113 C 120 76, 138 48, 158 26 L 176 34 C 155 58, 140 86, 128 111 Z" fill="url(#muscleStriationsNeg)" />
            {/* White tendinous attachment */}
            <path d="M 104 113 L 128 111 L 124 101 L 109 103 Z" fill="url(#ligamentGrad)" opacity="0.88" />
          </g>

          {/* Pectoralis Major / Deltoid fibers pulling lateral fragment DOWN */}
          <g filter="url(#anatShadowSoft)">
            <path d="M 268 139 C 292 178, 310 212, 336 244 L 312 252 C 292 218, 272 182, 254 146 Z" fill="url(#muscleBellyV)" stroke={p.muscle.dark} strokeWidth="1.4" />
            <path d="M 268 139 C 292 178, 310 212, 336 244 L 312 252 C 292 218, 272 182, 254 146 Z" fill="url(#muscleStriationsSteep)" />
          </g>

          {/* Manubrium / Sternum on Left */}
          <g filter="url(#anatShadow)">
            <path d="M 32 104 C 44 112, 60 112, 72 104 L 78 142 L 68 205 C 58 210, 44 210, 34 205 L 28 142 Z" fill="url(#ivoryBoneV)" stroke={p.bone.outline} strokeWidth="1.8" />
            <path d="M 32 104 C 44 112, 60 112, 72 104 L 78 142 L 68 205 C 58 210, 44 210, 34 205 L 28 142 Z" fill="url(#trabeculae)" />
            {/* SC Joint hyaline cartilage */}
            <ellipse cx="73" cy="126" rx="5" ry="13" fill="url(#cartilageGrad)" stroke={p.cartilage.outline} strokeWidth="1" />
          </g>

          {/* Scapula & Acromion on Right */}
          <g filter="url(#anatShadow)">
            <path d="M 316 86 C 350 96, 368 140, 362 185 C 356 218, 338 238, 326 236 L 298 168 L 306 112 Z" fill="url(#ivoryBoneV)" stroke={p.bone.outline} strokeWidth="1.8" />
            <path d="M 316 86 C 350 96, 368 140, 362 185 C 356 218, 338 238, 326 236 L 298 168 L 306 112 Z" fill="url(#trabeculae)" />
            {/* Coracoid process & coracoclavicular ligaments */}
            <path d="M 288 158 C 296 150, 314 150, 322 158 C 316 168, 298 168, 288 158 Z" fill="url(#ivoryBoneH)" stroke={p.bone.outline} strokeWidth="1.2" />
            <path d="M 286 126 L 296 154 M 302 122 L 310 153" stroke="url(#ligamentGrad)" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M 286 126 L 296 154 M 302 122 L 310 153" stroke={p.ligament.outline} strokeWidth="1" />
            {/* AC Joint capsule */}
            <ellipse cx="308" cy="117" rx="5" ry="11" fill="url(#cartilageGrad)" stroke={p.cartilage.outline} strokeWidth="1" />
          </g>

          {/* The Clavicle S-Shaped Ivory Bone Strut */}
          <g filter="url(#anatShadow)">
            <path
              d="M 73 114 C 122 86, 174 106, 224 123 C 258 134, 286 116, 307 107 C 316 104, 317 125, 307 128 C 282 138, 252 152, 218 141 C 170 124, 122 110, 73 139 Z"
              fill="url(#ivoryBoneH)"
              stroke={p.bone.outline}
              strokeWidth="2"
            />
            <path
              d="M 73 114 C 122 86, 174 106, 224 123 C 258 134, 286 116, 307 107 C 316 104, 317 125, 307 128 C 282 138, 252 152, 218 141 C 170 124, 122 110, 73 139 Z"
              fill="url(#trabeculae)"
            />
            {/* Glossy cortical highlight along shaft */}
            <path d="M 86 120 C 128 97, 174 114, 222 130 C 254 140, 280 124, 300 114" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.58" />
          </g>

          {/* Fracture Zone at Middle/Lateral Third Junction */}
          <path d="M 244 116 L 239 128 L 248 136 L 242 150" fill="none" stroke="#b91c1c" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="244" cy="132" r="15" fill="#dc2626" fillOpacity="0.16" stroke="#dc2626" strokeWidth="1.5" strokeDasharray="3,2" />

          {/* Clean Atlas Annotations */}
          <HaloText x={52} y={160} fill={boneTxt} halo={s.halo} size={7.8} weight={800} anchor="middle" transform="rotate(-90 52,160)">MANUBRIUM</HaloText>
          <HaloText x={338} y={154} fill={boneTxt} halo={s.halo} size={7.2} weight={800} anchor="middle">SCAPULA</HaloText>
          <HaloText x={338} y={163} fill={s.inkMuted} halo={s.halo} size={6.5} weight={700} anchor="middle">& Acromion</HaloText>
          <HaloText x={175} y={96} fill={boneTxt} halo={s.halo} size={9} weight={900} anchor="middle">CLAVICLE (S-Shaped Strut)</HaloText>
          <HaloText x={182} y={40} fill={musTxt} halo={s.halo} size={8} weight={800}>↑ SCM Muscle</HaloText>
          <HaloText x={182} y={50} fill={s.inkMuted} halo={s.halo} size={6.6} weight={700}>Pulls medial fragment up</HaloText>
          <HaloText x={244} y={110} fill="#b91c1c" halo={s.halo} size={7.2} weight={900} anchor="middle">80% FRACTURE SITE</HaloText>
          <HaloText x={264} y={240} fill={musTxt} halo={s.halo} size={7.8} weight={800} anchor="end">↓ Deltoid / Pec. Major</HaloText>
          <HaloText x={264} y={250} fill={s.inkMuted} halo={s.halo} size={6.5} weight={700} anchor="end">Arm weight pulls lateral down</HaloText>
          <HaloText x={190} y={214} fill={artTxt} halo={s.halo} size={7.2} weight={800} anchor="middle">Subclavian Artery ({p.arteryLabel}) · <tspan fill={veinTxt}>Vein ({p.veinLabel})</tspan> · <tspan fill={nrvTxt}>Brachial Plexus</tspan></HaloText>
          <HaloText x={165} y={152} fill={s.halo === 'rgba(248, 243, 232, 0.92)' ? '#fef3c7' : '#fef3c7'} halo={p.muscle.dark} size={6.2} weight={800} anchor="middle">Subclavius</HaloText>
        </svg>
      );

    /* 2. HEART & CORONARY CIRCULATION */
    case 'heart':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Subtle Pericardial Halo */}
          <ellipse cx="195" cy="175" rx="115" ry="102" fill={isParch ? '#dfd2ba' : '#1e293b'} fillOpacity={isParch ? 0.35 : 0.28} />

          {/* Great Vessels — IVC & SVC (Veins) */}
          <g filter="url(#anatShadow)">
            <Vessel d="M 122 195 L 122 256" w={22} kind="vein" p={p} />
            <Vessel d="M 124 38 L 124 128" w={24} kind="vein" p={p} />
            {/* Brachiocephalic venous tributary */}
            <Vessel d="M 92 50 L 124 68" w={13} kind="vein" p={p} />
            {/* Left & Right Pulmonary Veins (entering LA) */}
            <Vessel d="M 244 126 L 280 120" w={9} kind="vein" p={p} />
            <Vessel d="M 246 142 L 282 142" w={9} kind="vein" p={p} />
            <Vessel d="M 102 128 L 76 122" w={8} kind="vein" p={p} />
          </g>

          {/* Aortic Arch & 3 Head/Arm Branches (Arteries) */}
          <g filter="url(#anatShadow)">
            <Vessel d="M 186 52 L 178 20" w={9.5} kind="artery" p={p} />
            <Vessel d="M 205 46 L 204 17" w={8.5} kind="artery" p={p} />
            <Vessel d="M 222 50 L 234 22" w={8.5} kind="artery" p={p} />
            <Vessel d="M 180 116 C 170 42, 240 32, 236 118 L 234 260" w={26} kind="artery" p={p} />
            {/* Open luminal ellipses at branch tops */}
            <ellipse cx="178" cy="20" rx="4.5" ry="2.2" fill={p.artery.dark} stroke={p.artery.specular} strokeWidth="0.7" />
            <ellipse cx="204" cy="17" rx="4" ry="2" fill={p.artery.dark} stroke={p.artery.specular} strokeWidth="0.7" />
            <ellipse cx="234" cy="22" rx="4" ry="2" fill={p.artery.dark} stroke={p.artery.specular} strokeWidth="0.7" />
            <ellipse cx="124" cy="38" rx="11.5" ry="4.5" fill={p.vein.dark} stroke={p.vein.specular} strokeWidth="0.8" />
          </g>

          {/* Fibrous Ligamentum Arteriosum */}
          <line x1="205" y1="68" x2="202" y2="85" stroke="url(#ligamentGrad)" strokeWidth="4" strokeLinecap="round" />

          {/* Pulmonary Trunk & Bifurcation (Artery leaving RV) */}
          <g filter="url(#anatShadow)">
            <Vessel d="M 162 126 C 154 88, 184 78, 250 86" w={21} kind="artery" p={p} />
            <Vessel d="M 170 92 C 152 88, 128 90, 108 92" w={14} kind="artery" p={p} />
            <ellipse cx="250" cy="86" rx="4" ry="9.5" fill={p.artery.dark} stroke={p.artery.specular} strokeWidth="0.8" />
          </g>

          {/* Pericardial Fibrous Reflections at Root */}
          <path d="M 110 116 Q 145 102 182 118 L 175 132 Q 145 118 112 132 Z" fill="url(#ligamentGrad)" stroke={p.ligament.outline} strokeWidth="0.8" opacity="0.85" />

          {/* Right Atrium & Auricle (striated brown-red myocardium) */}
          <g filter="url(#anatShadow)">
            <path d="M 106 116 C 78 148, 86 196, 126 210 L 146 144 C 138 124, 122 114, 106 116 Z" fill="url(#cardiacRV)" stroke={p.cardiac.dark} strokeWidth="1.8" />
            <path d="M 106 116 C 78 148, 86 196, 126 210 L 146 144 C 138 124, 122 114, 106 116 Z" fill="url(#muscleStriationsSteep)" />
          </g>

          {/* Left Atrium & Auricle */}
          <g filter="url(#anatShadow)">
            <path d="M 222 110 C 254 114, 268 140, 254 160 C 242 168, 224 162, 212 146 Z" fill="url(#cardiacLV)" stroke={p.cardiac.dark} strokeWidth="1.6" />
            <path d="M 222 110 C 254 114, 268 140, 254 160 C 242 168, 224 162, 212 146 Z" fill="url(#muscleStriationsNeg)" />
          </g>

          {/* Ventricular Mass: Thick Striated Brown-Red Cardiac Myocardium */}
          <g filter="url(#anatShadow)">
            {/* Left Ventricle (Thick Wall 8–12mm) */}
            <path d="M 192 122 C 266 132, 294 202, 268 250 C 250 278, 220 284, 198 278 C 178 232, 178 170, 192 122 Z" fill="url(#cardiacLV)" stroke={p.cardiac.dark} strokeWidth="2.2" />
            <path d="M 192 122 C 266 132, 294 202, 268 250 C 250 278, 220 284, 198 278 C 178 232, 178 170, 192 122 Z" fill="url(#muscleStriations)" />

            {/* Right Ventricle (Thinner Wall 3–5mm) */}
            <path d="M 136 132 C 102 174, 106 236, 152 264 C 168 274, 184 278, 198 278 C 180 230, 178 168, 192 122 C 172 118, 150 122, 136 132 Z" fill="url(#cardiacRV)" stroke={p.cardiac.dark} strokeWidth="2.2" />
            <path d="M 136 132 C 102 174, 106 236, 152 264 C 168 274, 184 278, 198 278 C 180 230, 178 168, 192 122 C 172 118, 150 122, 136 132 Z" fill="url(#muscleStriationsNeg)" />

            {/* Subtle glistening epicardial sheen */}
            <ellipse cx="164" cy="186" rx="22" ry="34" fill="#ffffff" fillOpacity="0.09" transform="rotate(-18 164 186)" />
          </g>

          {/* Epicardial Adipose Cushion in Sulci (Warm Golden Fat) */}
          <path d="M 122 140 Q 134 196 154 246" fill="none" stroke={p.fat.light} strokeWidth="11" strokeLinecap="round" opacity="0.52" />
          <path d="M 194 126 Q 186 196 202 272" fill="none" stroke={p.fat.light} strokeWidth="12" strokeLinecap="round" opacity="0.52" />
          <path d="M 138 134 Q 170 120 226 134" fill="none" stroke={p.fat.light} strokeWidth="9" strokeLinecap="round" opacity="0.46" />

          {/* Great Cardiac & Small Cardiac Veins (Vein Color) */}
          <Vessel d="M 206 266 Q 194 196 202 132 Q 230 132 256 150" w={3.2} kind="vein" p={p} />
          <Vessel d="M 202 184 Q 232 204 252 232" w={2} kind="vein" p={p} />
          <Vessel d="M 148 242 Q 124 194 134 142" w={2.8} kind="vein" p={p} />

          {/* Coronary Arteries — LAD, Diagonals, LCx, RCA, Marginal (Artery Color!) */}
          <Vessel d="M 193 128 Q 184 192 199 272" w={4.6} kind="artery" p={p} />
          <Vessel d="M 189 166 Q 222 184 248 212" w={2.8} kind="artery" p={p} />
          <Vessel d="M 191 206 Q 218 224 238 248" w={2.1} kind="artery" p={p} />
          <Vessel d="M 190 184 Q 168 202 156 220" w={1.9} kind="artery" p={p} />
          <Vessel d="M 195 130 Q 228 134 258 156" w={3.2} kind="artery" p={p} />
          <Vessel d="M 145 135 Q 116 184 148 248" w={4} kind="artery" p={p} />
          <Vessel d="M 128 190 Q 152 212 168 232" w={2.2} kind="artery" p={p} />

          {/* Labels */}
          <HaloText x={100} y={36} fill={veinTxt} halo={s.halo} size={7.8} weight={800} anchor="end">SVC</HaloText>
          <HaloText x={252} y={40} fill={artTxt} halo={s.halo} size={8} weight={900}>Aortic Arch</HaloText>
          <HaloText x={260} y={88} fill={artTxt} halo={s.halo} size={7.2} weight={800}>Pulmonary A.</HaloText>
          <HaloText x={286} y={136} fill={veinTxt} halo={s.halo} size={6.8} weight={800}>Pulm. Veins</HaloText>
          <HaloText x={82} y={168} fill={musTxt} halo={s.halo} size={7.2} weight={800} anchor="end">Right Atrium</HaloText>
          <HaloText x={112} y={248} fill={artTxt} halo={s.halo} size={7.5} weight={900} anchor="end">RCA</HaloText>
          <HaloText x={156} y={208} fill="#fff7ed" halo={p.cardiac.dark} size={8} weight={800} anchor="middle">RV</HaloText>
          <HaloText x={156} y={217} fill="#fed7aa" halo={p.cardiac.dark} size={5.8} weight={700} anchor="middle">3–5 mm</HaloText>
          <HaloText x={236} y={200} fill="#fff7ed" halo={p.cardiac.dark} size={8.5} weight={800} anchor="middle">LV</HaloText>
          <HaloText x={236} y={210} fill="#fed7aa" halo={p.cardiac.dark} size={5.8} weight={700} anchor="middle">8–12 mm</HaloText>
          <HaloText x={282} y={258} fill={artTxt} halo={s.halo} size={7.5} weight={900}>LAD ({p.arteryLabel})</HaloText>
          <HaloText x={282} y={268} fill={veinTxt} halo={s.halo} size={6.8} weight={800}>Cardiac V. ({p.veinLabel})</HaloText>
        </svg>
      );

    /* 3. BRACHIAL PLEXUS (C5–T1) */
    case 'brachial_plexus':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Subtle Anatomical Column Guides */}
          {[
            { x: 12, w: 72, label: 'ROOTS' },
            { x: 89, w: 74, label: 'TRUNKS' },
            { x: 168, w: 68, label: 'DIVISIONS' },
            { x: 241, w: 68, label: 'CORDS' },
            { x: 314, w: 74, label: 'BRANCHES' },
          ].map((col, i) => (
            <g key={col.label}>
              <rect
                x={col.x}
                y="18"
                width={col.w}
                height="264"
                rx="4"
                fill={isParch ? (i % 2 === 0 ? '#e6dac3' : '#efe6d5') : (i % 2 === 0 ? '#162032' : '#0f172a')}
                fillOpacity={isParch ? 0.42 : 0.45}
              />
              <text x={col.x + col.w / 2} y="32" fill={s.inkMuted} fontSize="7.4" fontWeight="800" textAnchor="middle" letterSpacing="0.06em">
                {col.label}
              </text>
            </g>
          ))}

          {/* Cervical Vertebral Column lateral border (Ivory bone) */}
          <g opacity="0.88">
            {[54, 94, 140, 190, 232].map((vy, i) => (
              <rect key={vy} x="10" y={vy - 12} width="26" height="24" rx="4" fill="url(#ivoryBoneV)" stroke={p.bone.outline} strokeWidth="1.2" />
            ))}
          </g>

          {/* Scalene Muscles backdrop (Anterior & Middle — striated brown) */}
          <g opacity="0.82" filter="url(#anatShadowSoft)">
            <path d="M 60 40 C 72 95, 76 175, 86 258 L 106 258 C 96 175, 92 95, 78 40 Z" fill="url(#muscleBellyV)" stroke={p.muscle.dark} strokeWidth="1.1" />
            <path d="M 60 40 C 72 95, 76 175, 86 258 L 106 258 C 96 175, 92 95, 78 40 Z" fill="url(#muscleStriationsSteep)" />
          </g>
          <HaloText x={82} y={272} fill={musTxt} halo={s.halo} size={6.2} weight={800} anchor="middle">Scalenes (Ant/Mid)</HaloText>

          {/* Clavicle cross-landmark over Divisions (translucent ivory strut) */}
          <path d="M 192 38 L 210 38 L 204 268 L 186 268 Z" fill="url(#ivoryBoneV)" stroke={p.bone.outline} strokeWidth="1" opacity="0.28" />
          <HaloText x={198} y={272} fill={boneTxt} halo={s.halo} size={6} weight={800} anchor="middle">Behind Clavicle</HaloText>

          {/* Axillary Artery & Vein coursing through Cords (Named relative to Artery!) */}
          <g filter="url(#anatShadowSoft)" opacity="0.92">
            <Vessel d="M 225 148 C 258 148, 290 150, 326 154" w={10} kind="artery" p={p} />
            <Vessel d="M 225 174 C 258 176, 290 180, 326 186" w={9.5} kind="vein" p={p} />
          </g>

          {/* Pectoralis Minor crossing Cords (subtle brown band) */}
          <path d="M 262 38 L 284 38 L 292 258 L 270 258 Z" fill="url(#muscleBellyV)" stroke={p.muscle.dark} strokeWidth="0.9" opacity="0.22" />

          {/* Golden-Yellow Brachial Plexus Neural Fibers (Realistic fascicle look) */}
          <g filter="url(#anatShadowSoft)">
            {/* Roots C5–T1 */}
            <Nerve d="M 38 60 Q 75 68 112 82" w={4.8} p={p} />
            <Nerve d="M 38 100 Q 75 94 112 86" w={4.8} p={p} />
            <Nerve d="M 38 150 L 112 150" w={5.2} p={p} />
            <Nerve d="M 38 200 Q 75 206 112 212" w={4.8} p={p} />
            <Nerve d="M 38 240 Q 75 228 112 216" w={4.8} p={p} />

            {/* Trunks (Superior, Middle, Inferior) */}
            <Nerve d="M 110 84 L 174 84" w={6.6} p={p} />
            <Nerve d="M 110 150 L 174 150" w={6.4} p={p} />
            <Nerve d="M 110 214 L 174 214" w={6.6} p={p} />

            {/* Posterior Divisions (slightly dashed/deep behind artery) */}
            <Nerve d="M 174 84 C 206 102, 222 132, 246 144" w={3.6} p={p} dashed="4,2" />
            <Nerve d="M 174 150 L 246 144" w={3.6} p={p} dashed="4,2" />
            <Nerve d="M 174 214 C 206 196, 222 162, 246 144" w={3.6} p={p} dashed="4,2" />

            {/* Anterior Divisions (superficial) */}
            <Nerve d="M 174 84 Q 210 76 246 76" w={4.2} p={p} />
            <Nerve d="M 174 150 C 204 128, 220 92, 246 76" w={4} p={p} />
            <Nerve d="M 174 214 Q 210 220 246 220" w={4.2} p={p} />

            {/* Cords (Lateral, Posterior, Medial) */}
            <Nerve d="M 244 76 L 314 72" w={6} p={p} />
            <Nerve d="M 244 144 L 314 140" w={6.2} p={p} />
            <Nerve d="M 244 220 L 314 222" w={6} p={p} />

            {/* 5 Terminal Branches ("M" shape!) */}
            <Nerve d="M 314 72 Q 350 62 384 54" w={4.2} p={p} />
            <Nerve d="M 314 72 Q 336 122 352 158" w={3.8} p={p} />
            <Nerve d="M 314 140 Q 350 116 384 106" w={3.8} p={p} />
            <Nerve d="M 314 140 Q 350 132 384 134" w={5} p={p} />
            <Nerve d="M 314 222 Q 336 186 352 158" w={3.8} p={p} />
            <Nerve d="M 352 158 L 384 166" w={4.8} p={p} />
            <Nerve d="M 314 222 Q 350 232 384 240" w={4.5} p={p} />
          </g>

          {/* Root Vertebral Labels */}
          {(['C5', 'C6', 'C7', 'C8', 'T1'] as const).map((r, i) => {
            const ys = [64, 104, 154, 204, 244];
            return <HaloText key={r} x={23} y={ys[i]} fill={boneTxt} halo={s.halo} size={9} weight={900} anchor="middle">{r}</HaloText>;
          })}

          {/* Trunk / Cord / Vessel / Branch Labels */}
          <HaloText x={142} y={73} fill={nrvTxt} halo={s.halo} size={7.6} weight={800} anchor="middle">Superior</HaloText>
          <HaloText x={142} y={139} fill={nrvTxt} halo={s.halo} size={7.6} weight={800} anchor="middle">Middle</HaloText>
          <HaloText x={142} y={203} fill={nrvTxt} halo={s.halo} size={7.6} weight={800} anchor="middle">Inferior</HaloText>

          <HaloText x={278} y={66} fill={nrvTxt} halo={s.halo} size={7.6} weight={800} anchor="middle">Lateral</HaloText>
          <HaloText x={278} y={133} fill={nrvTxt} halo={s.halo} size={7.6} weight={800} anchor="middle">Posterior</HaloText>
          <HaloText x={278} y={211} fill={nrvTxt} halo={s.halo} size={7.6} weight={800} anchor="middle">Medial</HaloText>
          <HaloText x={278} y={163} fill={artTxt} halo={s.halo} size={5.8} weight={900} anchor="middle">Axillary A.</HaloText>
          <HaloText x={278} y={189} fill={veinTxt} halo={s.halo} size={5.8} weight={900} anchor="middle">Axillary V.</HaloText>

          <HaloText x={383} y={48} fill={nrvTxt} halo={s.halo} size={6.8} weight={800} anchor="end">Musculocut.</HaloText>
          <HaloText x={383} y={100} fill={nrvTxt} halo={s.halo} size={7} weight={800} anchor="end">Axillary N.</HaloText>
          <HaloText x={383} y={128} fill={nrvTxt} halo={s.halo} size={7.6} weight={900} anchor="end">Radial N.</HaloText>
          <HaloText x={383} y={177} fill={nrvTxt} halo={s.halo} size={7.6} weight={900} anchor="end">Median N.</HaloText>
          <HaloText x={383} y={252} fill={nrvTxt} halo={s.halo} size={7.6} weight={900} anchor="end">Ulnar N.</HaloText>
        </svg>
      );

    /* 4. THE NEPHRON & DIURETIC SITES */
    case 'nephron':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Realistic Renal Corticomedullary Tissue Zones */}
          <rect x="7" y="7" width="386" height="286" rx="3" fill="url(#renalTissueGrad)" opacity="0.88" />
          <line x1="12" y1="126" x2="388" y2="126" stroke={s.ink} strokeOpacity="0.28" strokeDasharray="4,4" strokeWidth="1.4" />
          <HaloText x={22} y={118} fill={s.ink} halo={s.halo} size={7.6} weight={900}>RENAL CORTEX</HaloText>
          <HaloText x={22} y={138} fill={s.ink} halo={s.halo} size={7.6} weight={900}>RENAL MEDULLA</HaloText>

          {/* Vasa Recta / Peritubular Capillary Hairpin (Artery -> Vein Transition) */}
          <g opacity="0.82">
            <Vessel d="M 104 68 C 122 52, 165 62, 188 92 L 188 232 Q 202 254 214 238" w={3.2} kind="artery" p={p} />
            <Vessel d="M 214 238 L 242 232 L 242 108 C 242 86, 200 100, 178 118 L 154 118" w={3.4} kind="vein" p={p} />
            <Vessel d="M 18 112 L 48 112 L 48 76" w={4} kind="artery" p={p} />
            <Vessel d="M 18 122 L 154 122" w={4.5} kind="vein" p={p} />
          </g>

          {/* Glomerulus Capillary Tuft & Bowman's Capsule */}
          <g filter="url(#anatShadowSoft)">
            <path d="M 60 50 C 40 70, 42 108, 84 110 C 106 110, 118 90, 110 66" fill={isParch ? '#f5ead6' : '#1e293b'} fillOpacity="0.72" stroke="#8c6239" strokeWidth="4.2" strokeLinecap="round" />
            <Vessel d="M 46 76 L 68 76" w={5.5} kind="artery" p={p} />
            <Vessel d="M 96 74 L 114 66" w={3.8} kind="artery" p={p} />
            <Vessel d="M 68 76 C 64 58, 84 56, 82 72 C 80 88, 98 86, 94 70 C 90 56, 72 64, 74 82 C 76 92, 92 90, 96 74" w={3.2} kind="artery" p={p} />
          </g>

          {/* Epithelial Renal Tubules (Warm organic shaded tubes) */}
          <g filter="url(#anatShadowSoft)">
            {/* PCT Coils */}
            <path d="M 110 66 Q 134 42 152 72 T 178 100 T 200 84" fill="none" stroke="#78350f" strokeWidth="9.5" strokeLinecap="round" />
            <path d="M 110 66 Q 134 42 152 72 T 178 100 T 200 84" fill="none" stroke="#d97706" strokeWidth="6.8" strokeLinecap="round" />
            <path d="M 110 66 Q 134 42 152 72 T 178 100 T 200 84" fill="none" stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />

            {/* Thin Descending Loop of Henle */}
            <path d="M 200 84 L 200 246 Q 215 268 230 246 L 230 218" fill="none" stroke="#134e4a" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M 200 84 L 200 246 Q 215 268 230 246 L 230 218" fill="none" stroke="#14b8a6" strokeWidth="4.2" strokeLinecap="round" />

            {/* Thick Ascending Limb (TAL) */}
            <path d="M 230 220 L 230 84" fill="none" stroke="#064e3b" strokeWidth="10.5" strokeLinecap="round" />
            <path d="M 230 220 L 230 84" fill="none" stroke="#10b981" strokeWidth="7.8" strokeLinecap="round" />
            <path d="M 230 220 L 230 84" fill="none" stroke="#a7f3d0" strokeWidth="2" strokeLinecap="round" opacity="0.6" />

            {/* Distal Convoluted Tubule (DCT) */}
            <path d="M 230 84 Q 258 52 282 82 T 320 76" fill="none" stroke="#581c87" strokeWidth="8.5" strokeLinecap="round" />
            <path d="M 230 84 Q 258 52 282 82 T 320 76" fill="none" stroke="#9333ea" strokeWidth="5.8" strokeLinecap="round" />
            <path d="M 230 84 Q 258 52 282 82 T 320 76" fill="none" stroke="#e9d5ff" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />

            {/* Collecting Duct */}
            <path d="M 325 34 L 325 280" fill="none" stroke="#3f2e18" strokeWidth="12" strokeLinecap="round" />
            <path d="M 325 34 L 325 280" fill="none" stroke="#b48a55" strokeWidth="9" strokeLinecap="round" />
            <path d="M 325 34 L 325 280" fill="none" stroke="#f5e6cc" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
          </g>

          <HaloText x={78} y={40} fill={artTxt} halo={s.halo} size={7.8} weight={900} anchor="middle">Glomerulus</HaloText>
          <HaloText x={152} y={46} fill={s.ink} halo={s.halo} size={7.4} weight={800} anchor="middle">PCT (SGLT2 / CA)</HaloText>
          <HaloText x={176} y={208} fill={s.ink} halo={s.halo} size={6.8} weight={800} anchor="end">Thin Descending</HaloText>
          <HaloText x={176} y={218} fill={s.inkMuted} halo={s.halo} size={6} weight={700} anchor="end">(H₂O permeable)</HaloText>
          <HaloText x={247} y={174} fill={s.ink} halo={s.halo} size={7.2} weight={800}>TAL (NKCC2)</HaloText>
          <HaloText x={247} y={184} fill={s.inkMuted} halo={s.halo} size={6.2} weight={700}>Loop Diuretics</HaloText>
          <HaloText x={274} y={48} fill={s.ink} halo={s.halo} size={7.2} weight={800} anchor="middle">DCT (Thiazides)</HaloText>
          <HaloText x={337} y={76} fill={s.ink} halo={s.halo} size={6.8} weight={800}>Cortical CD</HaloText>
          <HaloText x={337} y={86} fill={s.inkMuted} halo={s.halo} size={5.8} weight={700}>ENaC / Aldo</HaloText>
          <HaloText x={337} y={230} fill={s.ink} halo={s.halo} size={6.8} weight={800}>Medullary CD</HaloText>
          <HaloText x={337} y={240} fill={s.inkMuted} halo={s.halo} size={5.8} weight={700}>ADH / AQP2</HaloText>
          <HaloText x={215} y={280} fill={artTxt} halo={s.halo} size={6.3} weight={800} anchor="middle">Vasa Recta: Artery ({p.arteryLabel}) → <tspan fill={veinTxt}>Vein ({p.veinLabel})</tspan></HaloText>
        </svg>
      );

    /* 5. CAVERNOUS SINUS CORONAL ANATOMY */
    case 'cavernous_sinus':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Temporal lobes flanking superiorly */}
          <path d="M 10 30 Q 65 28 70 80 L 42 185 L 10 190 Z" fill="url(#brainCortex)" stroke={p.brain.outline} strokeWidth="1.2" opacity="0.48" />
          <path d="M 390 30 Q 335 28 330 80 L 358 185 L 390 190 Z" fill="url(#brainCortex)" stroke={p.brain.outline} strokeWidth="1.2" opacity="0.48" />

          {/* Sphenoid Bone Body & Sella Turcica (Warm Ivory Bone) */}
          <g filter="url(#anatShadow)">
            <path d="M 30 220 L 124 205 L 136 104 C 138 158, 262 158, 264 104 L 276 205 L 370 220 L 370 286 L 30 286 Z" fill="url(#ivoryBoneH)" stroke={p.bone.outline} strokeWidth="2" />
            <path d="M 30 220 L 124 205 L 136 104 C 138 158, 262 158, 264 104 L 276 205 L 370 220 L 370 286 L 30 286 Z" fill="url(#trabeculae)" />
            {/* Air-filled Sphenoid Sinus Cavities */}
            <path d="M 122 212 C 120 184, 152 170, 196 172 L 196 254 C 154 256, 124 242, 122 212 Z" fill={isParch ? '#d4c3a4' : '#0f172a'} stroke={p.bone.outline} strokeWidth="1.5" />
            <path d="M 278 212 C 280 184, 248 170, 204 172 L 204 254 C 246 256, 276 242, 278 212 Z" fill={isParch ? '#d4c3a4' : '#0f172a'} stroke={p.bone.outline} strokeWidth="1.5" />
          </g>

          {/* Optic Chiasm above Pituitary (Golden-yellow neural tissue) */}
          <g filter="url(#anatShadowSoft)">
            <path d="M 155 44 C 175 48, 225 48, 245 44 C 242 54, 222 56, 200 56 C 178 56, 158 54, 155 44 Z" fill="url(#nerveGrad)" stroke={p.nerve.dark} strokeWidth="1.2" />
            <HaloText x={200} y={38} fill={nrvTxt} halo={s.halo} size={6.8} weight={800} anchor="middle">Optic Chiasm (CN II)</HaloText>
          </g>

          {/* Pituitary Stalk & Gland (Warm Rose-Tan Endocrine Gland) */}
          <g filter="url(#anatShadow)">
            <path d="M 194 56 L 192 92 L 208 92 L 206 56 Z" fill="url(#glandGrad)" stroke={p.gland.dark} strokeWidth="1.1" />
            <ellipse cx="200" cy="112" rx="34" ry="23" fill="url(#glandGrad)" stroke={p.gland.dark} strokeWidth="1.8" />
            <path d="M 164 89 L 236 89" stroke="url(#ligamentGrad)" strokeWidth="3.5" strokeLinecap="round" />
          </g>

          {/* Left Cavernous Sinus (Venous Plexus — Vein Color!) */}
          <g filter="url(#anatShadow)">
            <path d="M 60 72 C 62 46, 134 46, 138 102 C 142 192, 82 204, 58 174 C 52 146, 54 102, 60 72 Z" fill="url(#veinCavern)" stroke={p.vein.dark} strokeWidth="2.4" />
            {/* Fibrous venous trabeculae */}
            <path d="M 68 95 Q 100 105 132 95 M 64 162 Q 102 174 132 162" fill="none" stroke={p.vein.specular} strokeWidth="1" opacity="0.32" />
            {/* Internal Carotid Artery inside lumen (Artery Color!) */}
            <circle cx="100" cy="136" r="21" fill="url(#arterySphere)" stroke={p.artery.dark} strokeWidth="2.4" />
            <circle cx="100" cy="136" r="14" fill={p.artery.dark} fillOpacity="0.45" />
            <text x="100" y="139" fill="#ffffff" fontSize="9" fontWeight="900" textAnchor="middle">ICA</text>
            {/* CN VI (Abducens) floating beside ICA */}
            <circle cx="123" cy="150" r="8.5" fill="url(#nerveNode)" stroke={p.nerve.dark} strokeWidth="1.6" />
            <text x="123" y="153" fill="#241d15" fontSize="7" fontWeight="900" textAnchor="middle">VI</text>
            {/* Lateral Wall Nerves: III, IV, V1, V2 */}
            {[
              { y: 80, lbl: 'III' },
              { y: 110, lbl: 'IV' },
              { y: 140, lbl: 'V1' },
              { y: 170, lbl: 'V2' },
            ].map((cn) => (
              <g key={cn.lbl}>
                <circle cx="62" cy={cn.y} r="8" fill="url(#nerveNode)" stroke={p.nerve.dark} strokeWidth="1.5" />
                <text x="62" y={cn.y + 2.8} fill="#241d15" fontSize="6.6" fontWeight="900" textAnchor="middle">{cn.lbl}</text>
              </g>
            ))}
          </g>

          {/* Right Mirror Cavernous Sinus (Complete bilateral realism) */}
          <g filter="url(#anatShadowSoft)" opacity="0.88">
            <path d="M 340 72 C 338 46, 266 46, 262 102 C 258 192, 318 204, 342 174 C 348 146, 346 102, 340 72 Z" fill="url(#veinCavern)" stroke={p.vein.dark} strokeWidth="2" />
            <circle cx="300" cy="136" r="19" fill="url(#arterySphere)" stroke={p.artery.dark} strokeWidth="2" />
            <circle cx="300" cy="136" r="12" fill={p.artery.dark} fillOpacity="0.42" />
            <text x="300" y="139" fill="#ffffff" fontSize="8" fontWeight="900" textAnchor="middle">ICA</text>
            <circle cx="278" cy="150" r="7" fill="url(#nerveNode)" stroke={p.nerve.dark} strokeWidth="1.2" />
            <text x="278" y="152.5" fill="#241d15" fontSize="6" fontWeight="900" textAnchor="middle">VI</text>
            {[80, 110, 140, 170].map((cy) => (
              <circle key={cy} cx="338" cy={cy} r="6.5" fill="url(#nerveNode)" stroke={p.nerve.dark} strokeWidth="1.2" />
            ))}
          </g>

          <HaloText x={200} y={115} fill="#fff7ed" halo={p.gland.dark} size={8} weight={900} anchor="middle">Pituitary</HaloText>
          <HaloText x={98} y={56} fill={veinTxt} halo={s.halo} size={7.8} weight={900} anchor="middle">Cavernous Sinus ({p.veinLabel})</HaloText>
          <HaloText x={300} y={56} fill={veinTxt} halo={s.halo} size={7.2} weight={800} anchor="middle">Right Sinus</HaloText>
          <HaloText x={36} y={128} fill={s.inkMuted} halo={s.halo} size={7} weight={800} anchor="middle" transform="rotate(-90 36,128)">DURAL LATERAL WALL</HaloText>
          <HaloText x={200} y={273} fill={boneTxt} halo={s.halo} size={8.4} weight={900} anchor="middle">Sphenoid Bone & Air Sinuses</HaloText>
        </svg>
      );

    /* 6. CELLULAR NECROSIS (H&E Histopathology Micrographs) */
    case 'cellular_necrosis':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Panel 1: Coagulative Necrosis (Eosinophilic H&E myocardium) */}
          <g filter="url(#anatShadowSoft)">
            <rect x="14" y="18" width="178" height="122" rx="7" fill={isParch ? '#f5d0d8' : '#3b1524'} stroke="#be123c" strokeWidth="1.6" />
            {/* Eosinophilic striated ghost myocyte bundles */}
            {[56, 72, 88].map((y, i) => (
              <g key={y}>
                <rect x="26" y={y} width="46" height="12" rx="4" fill="#e1708a" fillOpacity="0.58" stroke="#9f1239" strokeWidth="1" />
                <rect x="78" y={y} width="50" height="12" rx="4" fill="#d9627e" fillOpacity="0.6" stroke="#9f1239" strokeWidth="1" />
                <rect x="134" y={y} width="44" height="12" rx="4" fill="#e58098" fillOpacity="0.52" stroke="#9f1239" strokeWidth="1" />
                {i === 0 && <ellipse cx="44" cy={y + 6} rx="3.5" ry="2" fill="#4c1d95" opacity="0.35" />}
              </g>
            ))}
            <HaloText x={103} y={35} fill={isParch ? '#881337' : '#fecdd3'} halo={isParch ? '#fce7f3' : '#2a0c18'} size={8.8} weight={900} anchor="middle">COAGULATIVE NECROSIS</HaloText>
            <HaloText x={103} y={47} fill={isParch ? '#9f1239' : '#fda4af'} halo={isParch ? '#fce7f3' : '#2a0c18'} size={6.8} weight={700} anchor="middle">Solid organ infarcts (Heart, Kidney)</HaloText>
            <HaloText x={103} y={115} fill={isParch ? '#4c0519' : '#fff1f2'} halo={isParch ? '#fce7f3' : '#2a0c18'} size={7.2} weight={800} anchor="middle">Eosinophilic "Ghost Cells" · Lost Nuclei</HaloText>
            <HaloText x={103} y={128} fill={isParch ? '#881337' : '#fecdd3'} halo={isParch ? '#fce7f3' : '#2a0c18'} size={6.5} weight={700} anchor="middle">Preserved tissue architecture (H&E)</HaloText>
          </g>

          {/* Panel 2: Liquefactive Necrosis (Brain / Abscess cavity) */}
          <g filter="url(#anatShadowSoft)">
            <rect x="208" y="18" width="178" height="122" rx="7" fill={isParch ? '#eed9cf' : '#1e2438'} stroke="#6d4c41" strokeWidth="1.6" />
            {/* Cystic liquefied pocket with neutrophils & foamy macrophages */}
            <path d="M 244 80 C 242 56, 352 54, 354 80 C 356 106, 246 108, 244 80 Z" fill={isParch ? '#f8f2d8' : '#0f172a'} stroke="#8d6e63" strokeWidth="2" strokeDasharray="3,2" />
            {[
              [266, 76], [282, 86], [298, 74], [314, 88], [330, 76], [274, 90], [322, 72],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r="4.2" fill="#e9d5ff" stroke="#7e22ce" strokeWidth="0.7" />
                <circle cx={cx - 1} cy={cy} r="1.2" fill="#4c1d95" />
                <circle cx={cx + 1.3} cy={cy + 0.5} r="1.1" fill="#4c1d95" />
              </g>
            ))}
            <HaloText x={297} y={35} fill={isParch ? '#4a2c20' : '#dbeafe'} halo={isParch ? '#faf0e8' : '#111827'} size={8.8} weight={900} anchor="middle">LIQUEFACTIVE NECROSIS</HaloText>
            <HaloText x={297} y={47} fill={isParch ? '#6d4c41' : '#93c5fd'} halo={isParch ? '#faf0e8' : '#111827'} size={6.8} weight={700} anchor="middle">Brain Stroke & Bacterial Abscess</HaloText>
            <HaloText x={297} y={115} fill={isParch ? '#3e2723' : '#f8fafc'} halo={isParch ? '#faf0e8' : '#111827'} size={7.2} weight={800} anchor="middle">Cystic Liquefied Cavity / Pus</HaloText>
            <HaloText x={297} y={128} fill={isParch ? '#5d4037' : '#cbd5e1'} halo={isParch ? '#faf0e8' : '#111827'} size={6.5} weight={700} anchor="middle">Enzymatic digestion · Foamy macrophages</HaloText>
          </g>

          {/* Panel 3: Caseous Necrosis (TB Granuloma) */}
          <g filter="url(#anatShadowSoft)">
            <rect x="14" y="154" width="178" height="126" rx="7" fill={isParch ? '#efe3e8' : '#2d1c2e'} stroke="#7c3a21" strokeWidth="1.6" />
            {/* Lymphocytic rim */}
            <circle cx="103" cy="216" r="34" fill="#d8b4fe" fillOpacity="0.32" stroke="#6b21a8" strokeWidth="2.5" strokeDasharray="2,2.5" />
            {/* Cheesy amorphous pink-cream core */}
            <path d="M 80 216 C 78 196, 128 196, 126 216 C 128 236, 78 236, 80 216 Z" fill="#f5e6c8" stroke="#c28e5c" strokeWidth="1.6" />
            {/* Langhans Giant Cell (horseshoe nuclei) */}
            <ellipse cx="66" cy="214" rx="10" ry="7" fill="#f0abbc" stroke="#9d174d" strokeWidth="1" />
            <path d="M 60 212 A 5 5 0 0 1 72 212" fill="none" stroke="#4c1d95" strokeWidth="2.2" strokeDasharray="1.5,1.2" />
            <HaloText x={103} y={171} fill={isParch ? '#581c87' : '#fde68a'} halo={isParch ? '#f5edf2' : '#1f1221'} size={8.8} weight={900} anchor="middle">CASEOUS NECROSIS</HaloText>
            <HaloText x={103} y={183} fill={isParch ? '#6b21a8' : '#fcd34d'} halo={isParch ? '#f5edf2' : '#1f1221'} size={6.8} weight={700} anchor="middle">Tuberculosis & Systemic Fungi</HaloText>
            <HaloText x={103} y={219} fill="#5c3a1e" halo="#f5e6c8" size={6.6} weight={900} anchor="middle">"Cheesy" Core</HaloText>
            <HaloText x={103} y={266} fill={isParch ? '#4a1d4f' : '#fef3c7'} halo={isParch ? '#f5edf2' : '#1f1221'} size={6.5} weight={700} anchor="middle">Granuloma · Langhans Giant Cells</HaloText>
          </g>

          {/* Panel 4: Fat & Fibrinoid Necrosis */}
          <g filter="url(#anatShadowSoft)">
            <rect x="208" y="154" width="178" height="126" rx="7" fill={isParch ? '#f4ecd8' : '#261e30'} stroke="#9333ea" strokeWidth="1.6" />
            {/* Adipocytes + chalky basophilic Ca2+ soap deposits */}
            <circle cx="246" cy="216" r="14" fill="#fef3c7" stroke="#b45309" strokeWidth="1.2" />
            <circle cx="268" cy="224" r="12" fill="#e2e8f0" stroke="#4338ca" strokeWidth="2" />
            <circle cx="264" cy="202" r="9" fill="#fef3c7" stroke="#b45309" strokeWidth="1.2" />
            {/* Fibrinoid vessel cross-section (Artery ring with thick bright-pink fibrin wall) */}
            <circle cx="334" cy="216" r="21" fill="none" stroke="#ec4899" strokeWidth="8.5" />
            <circle cx="334" cy="216" r="24" fill="none" stroke={p.artery.base} strokeWidth="2" />
            <circle cx="334" cy="216" r="13" fill={isParch ? '#fff1f2' : '#1e1b4b'} />
            <HaloText x={297} y={171} fill={isParch ? '#581c87' : '#e9d5ff'} halo={isParch ? '#faf4e6' : '#1a1423'} size={8.4} weight={900} anchor="middle">FAT & FIBRINOID</HaloText>
            <HaloText x={297} y={183} fill={isParch ? '#7e22ce' : '#d8b4fe'} halo={isParch ? '#faf4e6' : '#1a1423'} size={6.8} weight={700} anchor="middle">Pancreatitis · Malignant HTN / PAN</HaloText>
            <HaloText x={256} y={248} fill={isParch ? '#4a3210' : '#fef3c7'} halo={s.halo} size={6.4} weight={800} anchor="middle">Ca²⁺ Soaps</HaloText>
            <HaloText x={334} y={248} fill={isParch ? '#831843' : '#fbcfe8'} halo={s.halo} size={6.4} weight={800} anchor="middle">Fibrinoid Wall</HaloText>
            <HaloText x={297} y={266} fill={isParch ? '#4a1d4f' : '#e9d5ff'} halo={s.halo} size={6.2} weight={700} anchor="middle">Saponification · Immune Complex Deposit</HaloText>
          </g>
        </svg>
      );

    /* 7. FEMORAL TRIANGLE (NAVeL) */
    case 'femoral_triangle':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Muscular Floor of Triangle: Iliopsoas (lateral) & Pectineus (medial) — shaded brown striated muscle */}
          <g filter="url(#anatShadowSoft)">
            <polygon points="72,56 198,56 196,246" fill="url(#muscleBellyV)" stroke={p.muscle.dark} strokeWidth="1" opacity="0.72" />
            <polygon points="72,56 198,56 196,246" fill="url(#muscleStriationsSteep)" opacity="0.72" />
            <polygon points="198,56 326,56 204,246" fill="url(#muscleBellyH)" stroke={p.muscle.dark} strokeWidth="1" opacity="0.62" />
            <polygon points="198,56 326,56 204,246" fill="url(#muscleStriationsNeg)" opacity="0.68" />
          </g>

          {/* Femoral Sheath Fascia (Translucent pearly sleeve wrapping A, V, eL — NOT Nerve!) */}
          <path d="M 174 58 L 274 58 L 266 206 L 178 206 Z" fill={isParch ? '#ffffff' : '#94a3b8'} fillOpacity={isParch ? 0.34 : 0.14} stroke={p.ligament.outline} strokeWidth="1.5" strokeDasharray="4,3" rx="6" />

          {/* NAVeL Contents (Lateral → Medial) */}
          <g filter="url(#anatShadowSoft)">
            {/* N: Femoral Nerve (Golden-yellow branching nerve OUTSIDE sheath) */}
            <Nerve d="M 140 50 Q 148 128 158 214" w={7} p={p} />
            <Nerve d="M 145 104 Q 128 136 120 158" w={3} p={p} />
            <Nerve d="M 149 124 Q 162 156 166 178" w={2.6} p={p} />

            {/* A: Femoral Artery + Profunda Femoris (Artery Color — BLUE default!) */}
            <Vessel d="M 192 48 L 194 236" w={11.5} kind="artery" p={p} />
            <Vessel d="M 193 128 Q 178 164 172 196" w={5.5} kind="artery" p={p} />

            {/* V: Femoral Vein + Great Saphenous Confluence (Vein Color — RED default!) */}
            <Vessel d="M 228 48 L 218 236" w={12.5} kind="vein" p={p} />
            <Vessel d="M 224 134 Q 248 168 258 198" w={4.8} kind="vein" p={p} />

            {/* e: Femoral Canal / Ring */}
            <rect x="247" y="84" width="18" height="48" rx="4" fill={isParch ? '#f5efe2' : '#1e293b'} fillOpacity="0.82" stroke={p.ligament.outline} strokeWidth="1.3" />

            {/* L: Deep Inguinal Lymph Nodes (Cloquet — Emerald Green) */}
            <ellipse cx="256" cy="148" rx="6.5" ry="9" fill="url(#lymphNode)" stroke={p.lymph.dark} strokeWidth="1.2" />
            <ellipse cx="266" cy="116" rx="4.5" ry="6" fill="url(#lymphNode)" stroke={p.lymph.dark} strokeWidth="1" />
            <path d="M 256 139 L 264 122 M 256 157 L 254 182" stroke={p.lymph.base} strokeWidth="1.4" />
          </g>

          {/* Sartorius Muscle (Lateral border — Rich Brown Striated Strap Muscle) */}
          <g filter="url(#anatShadow)">
            <path d="M 42 46 L 78 52 L 204 268 L 170 274 Z" fill="url(#muscleBellyV)" stroke={p.muscle.dark} strokeWidth="1.8" />
            <path d="M 42 46 L 78 52 L 204 268 L 170 274 Z" fill="url(#muscleStriationsSteep)" />
            {/* Silvery fascial tendon near ASIS */}
            <path d="M 42 46 L 78 52 L 88 70 L 54 66 Z" fill="url(#ligamentGrad)" opacity="0.72" />
          </g>

          {/* Adductor Longus Muscle (Medial border — Rich Brown Striated Muscle) */}
          <g filter="url(#anatShadow)">
            <path d="M 356 46 L 320 52 L 196 268 L 230 274 Z" fill="url(#muscleBellyV)" stroke={p.muscle.dark} strokeWidth="1.8" />
            <path d="M 356 46 L 320 52 L 196 268 L 230 274 Z" fill="url(#muscleStriationsNeg)" />
            <path d="M 356 46 L 320 52 L 310 70 L 344 66 Z" fill="url(#ligamentGrad)" opacity="0.72" />
          </g>

          {/* Inguinal Ligament (Poupart — Pearly White Fibrous Band ASIS → Pubic Tubercle) */}
          <g filter="url(#anatShadow)">
            <circle cx="44" cy="48" r="10" fill="url(#ivoryBoneV)" stroke={p.bone.outline} strokeWidth="1.5" />
            <circle cx="356" cy="48" r="9" fill="url(#ivoryBoneV)" stroke={p.bone.outline} strokeWidth="1.5" />
            <path d="M 42 42 Q 200 54 358 42 L 358 56 Q 200 66 42 56 Z" fill="url(#ligamentGrad)" stroke={p.ligament.outline} strokeWidth="1.6" />
            <path d="M 52 48 Q 200 59 348 48" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.8" />
          </g>

          {/* Labels */}
          <HaloText x={200} y={33} fill={s.ink} halo={s.halo} size={8.8} weight={900} anchor="middle">INGUINAL LIGAMENT (ASIS → Pubic Tubercle)</HaloText>
          <HaloText x={108} y={168} fill="#fff7ed" halo={p.muscle.dark} size={8.2} weight={900} anchor="middle" transform="rotate(60 108,168)">SARTORIUS (Lateral)</HaloText>
          <HaloText x={292} y={168} fill="#fff7ed" halo={p.muscle.dark} size={8} weight={900} anchor="middle" transform="rotate(-60 292,168)">ADDUCTOR LONGUS</HaloText>
          <HaloText x={224} y={73} fill={s.ink} halo={s.halo} size={6.5} weight={900} anchor="middle">FEMORAL SHEATH</HaloText>
          <HaloText x={132} y={96} fill={nrvTxt} halo={s.halo} size={7.4} weight={900} anchor="end">Nerve</HaloText>
          <HaloText x={192} y={118} fill={artTxt} halo={s.halo} size={7.2} weight={900} anchor="middle">Artery</HaloText>
          <HaloText x={226} y={118} fill={veinTxt} halo={s.halo} size={7.2} weight={900} anchor="middle">Vein</HaloText>
          <HaloText x={256} y={110} fill={s.ink} halo={s.halo} size={5.8} weight={800} anchor="middle">Canal</HaloText>
          <text x="256" y="151" fill="#ffffff" fontSize="6.5" fontWeight="900" textAnchor="middle">L</text>
          <HaloText x={200} y={286} fill={s.inkMuted} halo={s.halo} size={7.2} weight={800} anchor="middle">Floor: Iliopsoas & Pectineus · Apex → Adductor (Hunter) Canal</HaloText>
        </svg>
      );

    /* 8. LUNGS, PLEURA & TRACHEOBRONCHIAL TREE */
    case 'lungs':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Muscular Diaphragm Dome (Rich Striated Brown Muscle + Pearly Central Tendon) */}
          <g filter="url(#anatShadow)">
            <path d="M 32 274 Q 112 218 200 242 Q 288 218 368 274 L 368 292 Q 288 248 200 264 Q 112 248 32 292 Z" fill="url(#muscleBellyH)" stroke={p.muscle.dark} strokeWidth="1.6" />
            <path d="M 32 274 Q 112 218 200 242 Q 288 218 368 274 L 368 292 Q 288 248 200 264 Q 112 248 32 292 Z" fill="url(#muscleStriationsHoriz)" />
            {/* Central tendon of diaphragm */}
            <path d="M 166 238 Q 200 232 234 238 Q 222 256 200 258 Q 178 256 166 238 Z" fill="url(#ligamentGrad)" stroke={p.ligament.outline} strokeWidth="0.9" />
          </g>

          {/* Trachea & Bifurcating Main Bronchi (Hyaline Cartilage C-Rings) */}
          <g filter="url(#anatShadowSoft)">
            {/* Larynx thyroid cartilage top */}
            <path d="M 183 18 Q 200 25 217 18 L 214 34 L 186 34 Z" fill="url(#cartilageGrad)" stroke={p.cartilage.outline} strokeWidth="1.3" />
            {/* Trachea tube */}
            <rect x="188" y="32" width="24" height="58" rx="3" fill="url(#cartilageGrad)" stroke={p.cartilage.outline} strokeWidth="1.6" />
            {[40, 48, 56, 64, 72, 80].map((y) => (
              <path key={y} d={`M 189 ${y} Q 200 ${y + 2.5} 211 ${y}`} fill="none" stroke={p.cartilage.outline} strokeWidth="1.6" />
            ))}
            {/* Right Main Bronchus (wider, more vertical — aspiration risk) */}
            <path d="M 194 86 L 144 124" stroke={p.cartilage.outline} strokeWidth="12.5" strokeLinecap="round" />
            <path d="M 194 86 L 144 124" stroke="url(#cartilageGrad)" strokeWidth="9.8" strokeLinecap="round" />
            {/* Left Main Bronchus (longer, more horizontal) */}
            <path d="M 206 86 L 260 128" stroke={p.cartilage.outline} strokeWidth="10" strokeLinecap="round" />
            <path d="M 206 86 L 260 128" stroke="url(#cartilageGrad)" strokeWidth="7.4" strokeLinecap="round" />
          </g>

          {/* Right Lung (3 Lobes, 2 Fissures — Spongy Rose-Coral Parenchyma) */}
          <g filter="url(#anatShadow)">
            <path
              d="M 148 76 C 118 68, 72 96, 56 144 C 42 188, 42 232, 60 252 C 96 244, 134 234, 162 240 C 168 202, 166 132, 160 100 C 158 88, 154 78, 148 76 Z"
              fill="url(#lungParenchymaR)"
              stroke={p.lung.outline}
              strokeWidth="2"
            />
            <path
              d="M 148 76 C 118 68, 72 96, 56 144 C 42 188, 42 232, 60 252 C 96 244, 134 234, 162 240 C 168 202, 166 132, 160 100 C 158 88, 154 78, 148 76 Z"
              fill="url(#lungLobules)"
            />
            {/* Horizontal fissure (4th rib) */}
            <path d="M 55 152 Q 108 148 164 156" fill="none" stroke={p.lung.fissure} strokeWidth="2.2" />
            {/* Oblique fissure (6th rib) */}
            <path d="M 52 222 Q 104 190 163 156" fill="none" stroke={p.lung.fissure} strokeWidth="2.2" />
          </g>

          {/* Left Lung (2 Lobes, Cardiac Notch & Lingula) */}
          <g filter="url(#anatShadow)">
            <path
              d="M 252 76 C 282 68, 328 96, 344 144 C 358 188, 358 232, 340 252 C 304 244, 268 236, 240 242 C 236 226, 250 216, 260 200 C 266 184, 248 166, 238 144 C 236 118, 240 86, 252 76 Z"
              fill="url(#lungParenchymaL)"
              stroke={p.lung.outline}
              strokeWidth="2"
            />
            <path
              d="M 252 76 C 282 68, 328 96, 344 144 C 358 188, 358 232, 340 252 C 304 244, 268 236, 240 242 C 236 226, 250 216, 260 200 C 266 184, 248 166, 238 144 C 236 118, 240 86, 252 76 Z"
              fill="url(#lungLobules)"
            />
            {/* Oblique fissure */}
            <path d="M 242 132 Q 294 176 346 214" fill="none" stroke={p.lung.fissure} strokeWidth="2.2" />
          </g>

          {/* Pulmonary Hilar Vessels (Blue Arteries & Red Veins by default!) */}
          <g filter="url(#anatShadowSoft)">
            <Vessel d="M 186 128 L 146 132" w={6.5} kind="artery" p={p} />
            <Vessel d="M 146 132 L 122 118 M 146 132 L 124 148" w={3.4} kind="artery" p={p} />
            <Vessel d="M 186 144 L 148 148" w={6} kind="vein" p={p} />
            <Vessel d="M 214 128 L 256 132" w={6.5} kind="artery" p={p} />
            <Vessel d="M 256 132 L 280 118 M 256 132 L 278 148" w={3.4} kind="artery" p={p} />
            <Vessel d="M 214 144 L 254 148" w={6} kind="vein" p={p} />
          </g>

          {/* Subtle Labels */}
          <HaloText x={200} y={13} fill={s.ink} halo={s.halo} size={8} weight={900} anchor="middle">Trachea & Carina (T4/T5)</HaloText>
          <HaloText x={144} y={64} fill={s.ink} halo={s.halo} size={6.5} weight={800} anchor="end">R. Bronchus: Wide/Vertical</HaloText>
          <HaloText x={256} y={64} fill={s.ink} halo={s.halo} size={6.5} weight={800}>L. Bronchus: Horizontal</HaloText>
          <HaloText x={106} y={118} fill="#4a1c17" halo="#f5d8d3" size={7.2} weight={800} anchor="middle">Superior</HaloText>
          <HaloText x={106} y={172} fill="#4a1c17" halo="#f5d8d3" size={7.2} weight={800} anchor="middle">Middle</HaloText>
          <HaloText x={118} y={224} fill="#4a1c17" halo="#f5d8d3" size={7.2} weight={800} anchor="middle">Inferior</HaloText>
          <HaloText x={294} y={128} fill="#4a1c17" halo="#f5d8d3" size={7.2} weight={800} anchor="middle">Superior</HaloText>
          <HaloText x={296} y={222} fill="#4a1c17" halo="#f5d8d3" size={7.2} weight={800} anchor="middle">Inferior</HaloText>
          <HaloText x={242} y={186} fill={s.ink} halo={s.halo} size={6.5} weight={900} anchor="end">Cardiac Notch</HaloText>
          <HaloText x={254} y={230} fill="#4a1c17" halo="#f5d8d3" size={6.2} weight={800}>Lingula</HaloText>
          <HaloText x={200} y={280} fill="#fff7ed" halo={p.muscle.dark} size={7.6} weight={900} anchor="middle">Diaphragm (Phrenic C3–C5)</HaloText>
        </svg>
      );

    /* 9. INGUINAL CANAL & HESSELBACH'S TRIANGLE */
    case 'inguinal':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Abdominal Wall Musculature Backdrop (Internal Oblique / Transversus — striated brown) */}
          <rect x="26" y="34" width="348" height="196" rx="8" fill="url(#muscleBellyH)" opacity="0.34" />
          <rect x="26" y="34" width="348" height="196" rx="8" fill="url(#muscleStriationsHoriz)" opacity="0.45" />

          {/* Rectus Abdominis Muscle (Medial border of Hesselbach — vertical striated brown!) */}
          <g filter="url(#anatShadowSoft)">
            <path d="M 32 42 L 116 42 L 116 228 L 32 228 Z" fill="url(#muscleBellyV)" stroke={p.muscle.dark} strokeWidth="1.6" />
            <path d="M 32 42 L 116 42 L 116 228 L 32 228 Z" fill="url(#muscleStriationsSteep)" />
            {/* Tendinous intersections */}
            <line x1="34" y1="112" x2="114" y2="112" stroke="url(#ligamentGrad)" strokeWidth="4" opacity="0.8" />
            <line x1="34" y1="176" x2="114" y2="176" stroke="url(#ligamentGrad)" strokeWidth="4" opacity="0.8" />
          </g>
          <HaloText x={64} y={148} fill="#fff7ed" halo={p.muscle.dark} size={6.8} weight={800} anchor="middle" transform="rotate(-90 64,148)">RECTUS ABDOMINIS</HaloText>

          {/* Hesselbach's Triangle (Direct Hernia floor) */}
          <polygon points="118,225 186,225 186,108" fill={isParch ? '#fef3c7' : '#78350f'} fillOpacity={isParch ? 0.65 : 0.35} stroke="#d97706" strokeWidth="2" strokeDasharray="4,2" />

          {/* Inferior Epigastric Artery & Vein (Key Landmark!) */}
          <g filter="url(#anatShadowSoft)">
            <Vessel d="M 190 232 L 190 36" w={6.5} kind="artery" p={p} />
            <Vessel d="M 200 232 L 200 36" w={6} kind="vein" p={p} />
          </g>

          {/* Deep (Internal) Inguinal Ring — Lateral to Inf. Epigastric */}
          <ellipse cx="272" cy="150" rx="22" ry="30" fill={isParch ? '#d6cbb8' : '#0f172a'} stroke={p.ligament.outline} strokeWidth="2.5" />
          <ellipse cx="272" cy="150" rx="14" ry="20" fill={isParch ? '#a89a82' : '#020617'} />

          {/* Superficial (External) Inguinal Ring — Medial */}
          <ellipse cx="100" cy="208" rx="19" ry="24" fill={isParch ? '#d6cbb8' : '#0f172a'} stroke={p.ligament.outline} strokeWidth="2.5" />
          <ellipse cx="100" cy="208" rx="11" ry="15" fill={isParch ? '#a89a82' : '#020617'} />

          {/* Spermatic Cord / Inguinal Canal Path (Artery, Pampiniform Vein, Ilioinguinal Nerve, Vas) */}
          <g filter="url(#anatShadowSoft)">
            <path d="M 272 150 Q 186 178 100 208" fill="none" stroke="url(#ligamentGrad)" strokeWidth="14" strokeLinecap="round" opacity="0.88" />
            <Vessel d="M 270 147 Q 185 175 98 205" w={2.6} kind="artery" p={p} />
            <Vessel d="M 272 152 Q 187 180 101 210" w={2.8} kind="vein" p={p} />
            <Nerve d="M 274 156 Q 189 184 103 214" w={2} p={p} />
          </g>

          {/* Inguinal Ligament (Poupart — Pearly White Aponeurosis) */}
          <g filter="url(#anatShadow)">
            <path d="M 26 226 Q 200 234 374 224 L 374 238 Q 200 248 26 239 Z" fill="url(#ligamentGrad)" stroke={p.ligament.outline} strokeWidth="1.6" />
          </g>

          {/* Clinical Callout Cards */}
          <rect x="230" y="54" width="144" height="38" rx="5" fill={s.cardBg} stroke={p.artery.base} strokeWidth="1.4" />
          <text x="302" y="70" fill={artTxt} fontSize="7.6" fontWeight="900" textAnchor="middle">INDIRECT HERNIA (Lateral)</text>
          <text x="302" y="83" fill={s.inkMuted} fontSize="6.6" textAnchor="middle">Via deep ring → scrotum</text>

          <rect x="22" y="54" width="144" height="38" rx="5" fill={s.cardBg} stroke="#b45309" strokeWidth="1.4" />
          <text x="94" y="70" fill={isParch ? '#92400e' : '#fcd34d'} fontSize="7.6" fontWeight="900" textAnchor="middle">DIRECT HERNIA (Medial)</text>
          <text x="94" y="83" fill={s.inkMuted} fontSize="6.6" textAnchor="middle">Through Hesselbach floor</text>

          <HaloText x={200} y={258} fill={s.ink} halo={s.halo} size={8.8} weight={900} anchor="middle">Inguinal Ligament (Poupart)</HaloText>
          <HaloText x={195} y={26} fill={artTxt} halo={s.halo} size={7.2} weight={900} anchor="middle">Inf. Epigastric A. ({p.arteryLabel}) & <tspan fill={veinTxt}>V. ({p.veinLabel})</tspan></HaloText>
          <HaloText x={272} y={192} fill={s.ink} halo={s.halo} size={7} weight={900} anchor="middle">DEEP RING</HaloText>
          <HaloText x={100} y={177} fill={s.ink} halo={s.halo} size={6.6} weight={900} anchor="middle">SUPERFICIAL</HaloText>
          <HaloText x={156} y={162} fill={isParch ? '#78350f' : '#fef3c7'} halo={s.halo} size={7.2} weight={900} anchor="middle">Hesselbach</HaloText>
          <HaloText x={156} y={172} fill={isParch ? '#92400e' : '#fde68a'} halo={s.halo} size={6.5} weight={700} anchor="middle">Triangle</HaloText>
          <HaloText x={188} y={200} fill={s.ink} halo={s.halo} size={6.8} weight={900} anchor="middle">Spermatic Cord</HaloText>
        </svg>
      );

    /* 10. CIRCLE OF WILLIS (CEREBRAL ARTERIAL RING) */
    case 'circle_of_willis':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Ventral Human Brain Base Silhouette (Sculpted beige-pink cerebral lobes, pons, cerebellum) */}
          <g opacity={isParch ? 0.72 : 0.34}>
            {/* Left & Right Frontal / Temporal / Occipital hemispheres */}
            <path d="M 198 18 C 122 14, 60 52, 54 114 C 46 164, 68 232, 134 256 C 166 268, 186 254, 198 238 C 210 254, 230 268, 266 256 C 332 232, 354 164, 346 114 C 340 52, 278 14, 202 18 Z" fill="url(#brainCortex)" stroke={p.brain.outline} strokeWidth="1.8" />
            {/* Gyri/Sulci delicate curved lines */}
            <path d="M 110 46 Q 130 68 104 88 M 82 96 Q 112 108 92 136 M 290 46 Q 270 68 296 88 M 318 96 Q 288 108 308 136 M 92 178 Q 124 196 106 226 M 308 178 Q 276 196 294 226" fill="none" stroke={p.brain.sulcus} strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
            {/* Cerebellar folia hint */}
            <ellipse cx="144" cy="224" rx="44" ry="26" fill={p.brain.sulcus} fillOpacity="0.35" stroke={p.brain.outline} strokeWidth="1" />
            <ellipse cx="256" cy="224" rx="44" ry="26" fill={p.brain.sulcus} fillOpacity="0.35" stroke={p.brain.outline} strokeWidth="1" />
            {/* Pons & Medulla */}
            <ellipse cx="200" cy="216" rx="34" ry="24" fill={p.brain.light} stroke={p.brain.outline} strokeWidth="1.2" />
            <path d="M 184 238 L 188 286 L 212 286 L 216 238 Z" fill={p.brain.light} stroke={p.brain.outline} strokeWidth="1.2" />
          </g>

          {/* Optic Chiasm & Nerves (Golden-yellow) */}
          <g opacity="0.88">
            <Nerve d="M 164 62 Q 198 86 236 62" w={5.5} p={p} />
            <Nerve d="M 176 92 Q 200 76 224 92" w={4.5} p={p} />
          </g>

          {/* Subtle Basal Cerebral Veins (Rosenthal) — Vein Color */}
          <g opacity="0.72">
            <Vessel d="M 134 128 C 118 158, 128 190, 162 206" w={2.8} kind="vein" p={p} />
            <Vessel d="M 266 128 C 282 158, 272 190, 238 206" w={2.8} kind="vein" p={p} />
            <Vessel d="M 122 100 Q 94 82 74 72" w={2} kind="vein" p={p} />
            <Vessel d="M 278 100 Q 306 82 326 72" w={2} kind="vein" p={p} />
          </g>

          {/* Complete Circle of Willis Arterial Polygon (Artery Color — BLUE default!) */}
          <g filter="url(#anatShadow)">
            {/* Vertebral Arteries & PICA */}
            <Vessel d="M 166 286 Q 186 266 200 248" w={6.5} kind="artery" p={p} />
            <Vessel d="M 234 286 Q 214 266 200 248" w={6.5} kind="artery" p={p} />
            <Vessel d="M 178 272 Q 152 268 136 254" w={2.2} kind="artery" p={p} />
            <Vessel d="M 222 272 Q 248 268 264 254" w={2.2} kind="artery" p={p} />

            {/* Basilar Artery + Pontine Perforators */}
            <Vessel d="M 200 248 L 200 186" w={8.5} kind="artery" p={p} />
            {[200, 212, 224, 236].map((py) => (
              <g key={py}>
                <Vessel d={`M 196 ${py} L 172 ${py + 2}`} w={1.5} kind="artery" p={p} />
                <Vessel d={`M 204 ${py} L 228 ${py + 2}`} w={1.5} kind="artery" p={p} />
              </g>
            ))}

            {/* Posterior Cerebral Arteries (PCA) */}
            <Vessel d="M 200 186 Q 180 180 164 174 Q 124 182 82 198" w={5.5} kind="artery" p={p} />
            <Vessel d="M 200 186 Q 220 180 236 174 Q 276 182 318 198" w={5.5} kind="artery" p={p} />

            {/* Posterior Communicating Arteries (PCom) */}
            <Vessel d="M 150 114 Q 156 146 164 174" w={3.6} kind="artery" p={p} />
            <Vessel d="M 250 114 Q 244 146 236 174" w={3.6} kind="artery" p={p} />

            {/* Middle Cerebral Arteries (MCA) + Cortical bifurcation */}
            <Vessel d="M 146 110 Q 98 110 42 108" w={7} kind="artery" p={p} />
            <Vessel d="M 74 109 Q 52 94 36 86" w={3} kind="artery" p={p} />
            <Vessel d="M 254 110 Q 302 110 358 108" w={7} kind="artery" p={p} />
            <Vessel d="M 326 109 Q 348 94 364 86" w={3} kind="artery" p={p} />

            {/* Anterior Cerebral Arteries (ACA A1 & A2) */}
            <Vessel d="M 150 108 Q 160 76 172 50 L 160 18" w={5.2} kind="artery" p={p} />
            <Vessel d="M 250 108 Q 240 76 228 50 L 240 18" w={5.2} kind="artery" p={p} />

            {/* Anterior Communicating Artery (ACom) */}
            <Vessel d="M 172 50 L 228 50" w={3.8} kind="artery" p={p} />

            {/* Cut Internal Carotid Arteries (ICA) */}
            <circle cx="150" cy="110" r="10.5" fill="url(#arterySphere)" stroke={p.artery.dark} strokeWidth="2" />
            <circle cx="150" cy="110" r="5" fill={p.artery.dark} />
            <circle cx="250" cy="110" r="10.5" fill="url(#arterySphere)" stroke={p.artery.dark} strokeWidth="2" />
            <circle cx="250" cy="110" r="5" fill={p.artery.dark} />
          </g>

          <HaloText x={200} y={39} fill={artTxt} halo={s.halo} size={7.8} weight={900} anchor="middle">ACom (Berry Aneurysm)</HaloText>
          <HaloText x={148} y={34} fill={artTxt} halo={s.halo} size={7.2} weight={800} anchor="end">ACA (Leg/Foot)</HaloText>
          <HaloText x={132} y={128} fill={artTxt} halo={s.halo} size={7.2} weight={900} anchor="end">L. ICA</HaloText>
          <HaloText x={268} y={128} fill={artTxt} halo={s.halo} size={7.2} weight={900}>R. ICA</HaloText>
          <HaloText x={38} y={126} fill={artTxt} halo={s.halo} size={7.2} weight={800}>MCA (Face/Arm)</HaloText>
          <HaloText x={144} y={154} fill={artTxt} halo={s.halo} size={6.8} weight={800} anchor="end">PCom (CN III)</HaloText>
          <HaloText x={312} y={214} fill={artTxt} halo={s.halo} size={7.2} weight={800} anchor="middle">PCA (Vision)</HaloText>
          <HaloText x={212} y={224} fill={artTxt} halo={s.halo} size={7.8} weight={900}>Basilar A.</HaloText>
          <HaloText x={200} y={293} fill={s.ink} halo={s.halo} size={7.2} weight={800} anchor="middle">Vertebral Arteries · <tspan fill={veinTxt}>Basal Veins ({p.veinLabel})</tspan></HaloText>
        </svg>
      );

    /* 11. CELIAC TRUNK & MESENTERIC VASCULATURE */
    case 'celiac_trunk':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Subtle Visceral Organ Silhouettes (Liver, Spleen, Kidneys) */}
          <g opacity={isParch ? 0.34 : 0.24}>
            {/* Liver upper left (anatomical right) */}
            <path d="M 18 22 C 66 14, 132 18, 146 42 C 122 68, 66 86, 22 76 Z" fill="url(#liverGrad)" />
            {/* Spleen upper right (anatomical left) */}
            <ellipse cx="334" cy="64" rx="28" ry="20" fill="#6b2d3c" transform="rotate(-18 334 64)" />
            {/* Kidneys flanking SMA */}
            <ellipse cx="116" cy="146" rx="18" ry="28" fill="#8f4b3e" />
            <ellipse cx="288" cy="146" rx="18" ry="28" fill="#8f4b3e" />
          </g>

          {/* Horizontal Embryologic Gut Bands */}
          <line x1="16" y1="108" x2="384" y2="108" stroke={s.divider} strokeDasharray="3,3" strokeWidth="1" opacity="0.6" />
          <line x1="16" y1="198" x2="384" y2="198" stroke={s.divider} strokeDasharray="3,3" strokeWidth="1" opacity="0.6" />

          {/* Parallel Inferior Vena Cava (Vein Color — right of aorta!) */}
          <g filter="url(#anatShadowSoft)" opacity="0.88">
            <Vessel d="M 164 14 L 164 268 L 132 292" w={19} kind="vein" p={p} />
            <Vessel d="M 164 148 L 122 148" w={6.5} kind="vein" p={p} />
            <Vessel d="M 164 152 L 280 148" w={6.5} kind="vein" p={p} />
          </g>

          {/* Abdominal Aorta & Common Iliac Bifurcation (Artery Color — BLUE default!) */}
          <g filter="url(#anatShadow)">
            <Vessel d="M 200 14 L 200 264 L 166 292" w={22} kind="artery" p={p} />
            <Vessel d="M 200 264 L 236 292" w={13} kind="artery" p={p} />
            {/* Renal Arteries */}
            <Vessel d="M 192 142 L 124 142" w={5.5} kind="artery" p={p} />
            <Vessel d="M 208 142 L 280 142" w={5.5} kind="artery" p={p} />

            {/* 1. Celiac Trunk (T12 — Foregut) */}
            <Vessel d="M 200 74 Q 190 52 180 34" w={4.2} kind="artery" p={p} />
            <Vessel d="M 200 74 L 142 60" w={5.8} kind="artery" p={p} />
            <Vessel d="M 142 60 L 100 38" w={4} kind="artery" p={p} />
            <Vessel d="M 142 60 L 118 96" w={3.6} kind="artery" p={p} />
            {/* Tortuous Splenic Artery */}
            <Vessel d="M 200 74 Q 218 54 236 72 T 272 68 T 308 64" w={5.6} kind="artery" p={p} />
            <circle cx="200" cy="74" r="7.5" fill="url(#arterySphere)" stroke={p.artery.dark} strokeWidth="1.5" />

            {/* 2. Superior Mesenteric Artery (L1 — Midgut) */}
            <Vessel d="M 200 140 C 216 172, 236 208, 250 242" w={6.2} kind="artery" p={p} />
            <Vessel d="M 218 174 L 288 166" w={3.8} kind="artery" p={p} />
            <Vessel d="M 232 206 L 306 206" w={3.4} kind="artery" p={p} />
            <circle cx="200" cy="140" r="7.5" fill="url(#arterySphere)" stroke={p.artery.dark} strokeWidth="1.5" />

            {/* 3. Inferior Mesenteric Artery (L3 — Hindgut) */}
            <Vessel d="M 200 225 L 140 264" w={5.2} kind="artery" p={p} />
            <Vessel d="M 164 248 L 114 232" w={3.4} kind="artery" p={p} />
            <circle cx="200" cy="225" r="6.5" fill="url(#arterySphere)" stroke={p.artery.dark} strokeWidth="1.5" />
          </g>

          {/* Gut Region & Branch Labels */}
          <HaloText x={22} y={56} fill={s.ink} halo={s.halo} size={7} weight={900}>FOREGUT</HaloText>
          <HaloText x={22} y={66} fill={s.inkMuted} halo={s.halo} size={6.2} weight={700}>T12 · Celiac</HaloText>
          <HaloText x={22} y={142} fill={s.ink} halo={s.halo} size={7} weight={900}>MIDGUT</HaloText>
          <HaloText x={22} y={152} fill={s.inkMuted} halo={s.halo} size={6.2} weight={700}>L1 · SMA</HaloText>
          <HaloText x={22} y={232} fill={s.ink} halo={s.halo} size={7} weight={900}>HINDGUT</HaloText>
          <HaloText x={22} y={242} fill={s.inkMuted} halo={s.halo} size={6.2} weight={700}>L3 · IMA</HaloText>

          <HaloText x={164} y={24} fill={veinTxt} halo={s.halo} size={6.8} weight={900} anchor="middle">IVC</HaloText>
          <HaloText x={218} y={24} fill={artTxt} halo={s.halo} size={7.2} weight={900}>Aorta</HaloText>
          <HaloText x={182} y={29} fill={artTxt} halo={s.halo} size={6.8} weight={800} anchor="end">Left Gastric</HaloText>
          <HaloText x={132} y={51} fill={artTxt} halo={s.halo} size={6.8} weight={800} anchor="end">Common Hepatic</HaloText>
          <HaloText x={100} y={32} fill={s.inkMuted} halo={s.halo} size={6} weight={700} anchor="middle">Proper Hepatic</HaloText>
          <HaloText x={112} y={104} fill={s.inkMuted} halo={s.halo} size={6} weight={700} anchor="end">Gastroduodenal</HaloText>
          <HaloText x={312} y={54} fill={artTxt} halo={s.halo} size={7} weight={800} anchor="middle">Splenic A. (Tortuous)</HaloText>

          <HaloText x={232} y={134} fill={artTxt} halo={s.halo} size={7.8} weight={900}>SMA (L1)</HaloText>
          <HaloText x={294} y={168} fill={s.ink} halo={s.halo} size={6.5} weight={700}>Middle Colic</HaloText>
          <HaloText x={310} y={209} fill={s.ink} halo={s.halo} size={6.5} weight={700}>Ileocolic / R. Colic</HaloText>

          <HaloText x={150} y={222} fill={artTxt} halo={s.halo} size={7.6} weight={900} anchor="end">IMA (L3)</HaloText>
          <HaloText x={108} y={235} fill={s.ink} halo={s.halo} size={6.4} weight={700} anchor="end">Left Colic</HaloText>
          <HaloText x={136} y={278} fill={s.ink} halo={s.halo} size={6.4} weight={700} anchor="middle">Superior Rectal</HaloText>
        </svg>
      );

    /* 12. CERVICAL TRIANGLES OF THE NECK */
    case 'cervical_triangles':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Anterior Midline Guide */}
          <line x1="80" y1="42" x2="80" y2="262" stroke={s.divider} strokeWidth="2" strokeDasharray="4,4" />

          {/* Deep Triangle Regions + Realistic Contents */}
          {/* Submandibular Gland */}
          <ellipse cx="192" cy="68" rx="22" ry="12" fill="url(#glandGrad)" stroke={p.gland.dark} strokeWidth="1.2" opacity="0.9" />
          {/* Digastric Muscle V-sling (brown striated) */}
          <path d="M 112 46 L 186 96 L 284 54" fill="none" stroke={p.muscle.base} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 112 46 L 186 96 L 284 54" fill="none" stroke={p.muscle.sheen} strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />

          {/* Thyroid Lobe & Strap Muscles in Muscular Triangle */}
          <ellipse cx="96" cy="212" rx="14" ry="22" fill="url(#glandGrad)" stroke={p.gland.dark} strokeWidth="1.1" opacity="0.88" />
          <path d="M 86 144 L 86 254" stroke={p.muscle.base} strokeWidth="7" opacity="0.65" />

          {/* Carotid Sheath Contents inside Carotid Triangle (CCA Artery, IJV Vein, Vagus CN X) */}
          <g filter="url(#anatShadowSoft)">
            <Vessel d="M 150 250 L 154 96" w={7.5} kind="artery" p={p} />
            <Vessel d="M 164 250 L 168 96" w={8.5} kind="vein" p={p} />
            <Nerve d="M 158 248 L 161 98" w={2.5} p={p} />
          </g>

          {/* Omohyoid Muscle crossing Posterior & Anterior Triangles */}
          <path d="M 122 142 L 198 188 L 328 242" fill="none" stroke={p.muscle.base} strokeWidth="5.5" strokeLinecap="round" />

          {/* Posterior Triangle Contents: CN XI & Brachial Plexus trunks + Subclavian A/V */}
          <g filter="url(#anatShadowSoft)">
            <Nerve d="M 278 128 Q 312 162 340 184" w={3.2} p={p} />
            <Nerve d="M 262 192 L 326 220" w={3} p={p} />
            <Nerve d="M 254 204 L 322 230" w={3} p={p} />
            <Vessel d="M 232 238 Q 278 242 324 252" w={5.5} kind="artery" p={p} />
            <Vessel d="M 232 248 Q 278 252 324 258" w={5.5} kind="vein" p={p} />
          </g>

          {/* Trapezius Muscle (Posterior border — Rich Brown Striated) */}
          <g filter="url(#anatShadow)">
            <path d="M 326 78 L 352 84 L 378 262 L 348 262 Z" fill="url(#muscleBellyV)" stroke={p.muscle.dark} strokeWidth="1.6" />
            <path d="M 326 78 L 352 84 L 378 262 L 348 262 Z" fill="url(#muscleStriationsSteep)" />
          </g>

          {/* Sternocleidomastoid Muscle (SCM — Bold Diagonal Striated Brown Muscle) */}
          <g filter="url(#anatShadow)">
            <path d="M 304 68 L 328 80 L 122 260 L 92 256 Z" fill="url(#muscleBellyV)" stroke={p.muscle.dark} strokeWidth="1.8" />
            <path d="M 304 68 L 328 80 L 122 260 L 92 256 Z" fill="url(#muscleStriationsNeg)" />
            {/* Sternal & clavicular tendinous heads */}
            <path d="M 92 256 L 122 260 L 130 242 L 106 238 Z" fill="url(#ligamentGrad)" opacity="0.72" />
          </g>

          {/* Mandible (Superior Ivory Bone Border) */}
          <g filter="url(#anatShadow)">
            <path d="M 74 34 L 278 34 L 318 70 L 308 82 L 272 49 L 74 49 Z" fill="url(#ivoryBoneH)" stroke={p.bone.outline} strokeWidth="1.8" />
          </g>

          {/* Clavicle (Inferior Ivory Bone Border) */}
          <g filter="url(#anatShadow)">
            <path d="M 76 254 C 150 248, 250 264, 368 252 L 368 268 C 250 278, 150 264, 76 268 Z" fill="url(#ivoryBoneH)" stroke={p.bone.outline} strokeWidth="1.8" />
          </g>

          <HaloText x={182} y={26} fill={boneTxt} halo={s.halo} size={8} weight={900} anchor="middle">Inferior Border of Mandible</HaloText>
          <HaloText x={220} y={285} fill={boneTxt} halo={s.halo} size={8.4} weight={900} anchor="middle">Clavicle</HaloText>
          <HaloText x={64} y={152} fill={s.inkMuted} halo={s.halo} size={7} weight={800} anchor="middle" transform="rotate(-90 64,152)">ANTERIOR MIDLINE</HaloText>
          <HaloText x={360} y={162} fill="#fff7ed" halo={p.muscle.dark} size={6.8} weight={800} anchor="middle" transform="rotate(80 360,162)">TRAPEZIUS</HaloText>
          <HaloText x={212} y={168} fill="#fff7ed" halo={p.muscle.dark} size={8.2} weight={900} anchor="middle" transform="rotate(-41 212,168)">STERNOCLEIDOMASTOID</HaloText>

          <HaloText x={192} y={66} fill={s.ink} halo={s.halo} size={6.6} weight={900} anchor="middle">Submandibular</HaloText>
          <HaloText x={154} y={136} fill={artTxt} halo={s.halo} size={6.8} weight={900} anchor="middle">Carotid Triangle</HaloText>
          <HaloText x={154} y={146} fill={s.ink} halo={s.halo} size={5.8} weight={700} anchor="middle">CCA · IJV · CN X</HaloText>
          <HaloText x={294} y={168} fill={nrvTxt} halo={s.halo} size={7} weight={900} anchor="middle">Posterior △</HaloText>
          <HaloText x={294} y={178} fill={s.ink} halo={s.halo} size={5.8} weight={700} anchor="middle">CN XI · Brachial Plexus</HaloText>
          <HaloText x={98} y={214} fill={s.ink} halo={s.halo} size={6} weight={800} anchor="middle">Thyroid</HaloText>
        </svg>
      );

    /* 13. COMPACT BONE HAVERSIAN SYSTEM (OSTEON) */
    case 'bone_haversian':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Adjacent partial osteons for realistic cortical bone matrix */}
          <g opacity="0.45">
            <circle cx="52" cy="70" r="62" fill="url(#osteonLamella)" stroke={p.bone.outline} strokeWidth="1.2" />
            <circle cx="52" cy="70" r="12" fill={p.bone.shadow} />
            <circle cx="352" cy="236" r="64" fill="url(#osteonLamella)" stroke={p.bone.outline} strokeWidth="1.2" />
            <circle cx="352" cy="236" r="12" fill={p.bone.shadow} />
          </g>

          {/* Primary Osteon Concentric Mineralized Ivory Lamellae */}
          <g filter="url(#anatShadow)">
            <circle cx="200" cy="148" r="118" fill="url(#osteonLamella)" stroke={p.bone.outline} strokeWidth="2.5" />
            <circle cx="200" cy="148" r="118" fill="url(#trabeculae)" />
            {[98, 78, 58, 40].map((r, i) => (
              <circle key={r} cx="200" cy="148" r={r} fill="none" stroke={p.bone.outline} strokeWidth={i % 2 === 0 ? 1.6 : 1.1} strokeOpacity="0.62" />
            ))}
          </g>

          {/* Volkmann's Transverse Perforating Canal */}
          <path d="M 200 148 L 328 192" stroke={p.bone.outline} strokeWidth="13" strokeLinecap="round" opacity="0.45" />
          <Vessel d="M 200 146 L 326 190" w={3} kind="artery" p={p} />
          <Vessel d="M 200 151 L 324 195" w={3} kind="vein" p={p} />

          {/* Central Haversian Canal (Lumen + VAN) */}
          <circle cx="200" cy="148" r="26" fill={isParch ? '#3f3222' : '#090d16'} stroke={p.bone.outline} strokeWidth="2.4" />
          <circle cx="191" cy="143" r="7.5" fill="url(#arterySphere)" stroke={p.artery.dark} strokeWidth="1.2" />
          <circle cx="209" cy="143" r="8.2" fill={p.vein.base} stroke={p.vein.dark} strokeWidth="1.2" />
          <circle cx="207" cy="140" r="2.2" fill={p.vein.specular} opacity="0.7" />
          <circle cx="200" cy="159" r="5.5" fill="url(#nerveNode)" stroke={p.nerve.dark} strokeWidth="1.1" />

          {/* Radiating Canaliculi & Stellate Osteocytes inside Lacunae */}
          {[
            [248, 148, 0], [152, 148, 0], [200, 100, 90], [200, 196, 90],
            [236, 112, -45], [164, 184, -45], [164, 112, 45], [236, 184, 45],
            [278, 130, -15], [122, 166, -15], [180, 72, 75], [222, 226, 75],
            [266, 92, -40], [134, 204, -40], [136, 92, 40],
          ].map(([cx, cy, rot], idx) => (
            <g key={idx}>
              <line x1={cx} y1={cy} x2={200 + (cx - 200) * 0.55} y2={148 + (cy - 148) * 0.55} stroke="#5c4a32" strokeWidth="0.7" strokeOpacity="0.6" />
              <line x1={cx} y1={cy} x2={200 + (cx - 200) * 1.18} y2={148 + (cy - 148) * 1.18} stroke="#5c4a32" strokeWidth="0.65" strokeOpacity="0.5" />
              <ellipse cx={cx} cy={cy} rx="6.2" ry="3.2" fill="#472f1c" stroke="#291a0e" strokeWidth="0.9" transform={`rotate(${rot} ${cx} ${cy})`} />
            </g>
          ))}

          <HaloText x={200} y={114} fill={boneTxt} halo={s.halo} size={7.6} weight={900} anchor="middle">Haversian Canal (A · V · N)</HaloText>
          <HaloText x={262} y={142} fill={boneTxt} halo={s.halo} size={7.2} weight={800}>Lacuna (Osteocyte)</HaloText>
          <HaloText x={294} y={118} fill={s.inkMuted} halo={s.halo} size={6.5} weight={700}>Canaliculi</HaloText>
          <HaloText x={324} y={208} fill={artTxt} halo={s.halo} size={6.8} weight={800} anchor="middle">Volkmann Canal</HaloText>
          <HaloText x={200} y={283} fill={boneTxt} halo={s.halo} size={7.6} weight={800} anchor="middle">Concentric Lamellae · Type I Collagen & Hydroxyapatite</HaloText>
        </svg>
      );

    /* 14. NEPHRON COUNTERCURRENT MULTIPLIER */
    case 'nephron_countercurrent':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />

          {/* Realistic Renal Osmolality Depth Gradient */}
          <rect x="7" y="7" width="386" height="93" fill={isParch ? '#e8ceb8' : '#2f2018'} />
          <rect x="7" y="100" width="386" height="90" fill={isParch ? '#d49d85' : '#3a1e1a'} />
          <rect x="7" y="190" width="386" height="103" fill={isParch ? '#a85f52' : '#2a1214'} />
          <line x1="8" y1="100" x2="392" y2="100" stroke={s.ink} strokeOpacity="0.25" strokeDasharray="4,3" />
          <line x1="8" y1="190" x2="392" y2="190" stroke={s.ink} strokeOpacity="0.25" strokeDasharray="4,3" />

          <HaloText x={16} y={26} fill={s.ink} halo={s.halo} size={7.2} weight={900}>CORTEX · 300 mOsm/kg (Isotonic)</HaloText>
          <HaloText x={16} y={114} fill={s.ink} halo={s.halo} size={7.2} weight={900}>OUTER MEDULLA · 600 mOsm/kg</HaloText>
          <HaloText x={16} y={204} fill={s.ink} halo={s.halo} size={7.2} weight={900}>INNER MEDULLA & PAPILLA · 1200 mOsm/kg</HaloText>

          {/* Vasa Recta Countercurrent Exchanger (Artery ↓ → Vein ↑) */}
          <g opacity="0.82">
            <Vessel d="M 80 56 C 102 68, 128 84, 130 112 L 130 250 Q 175 288 220 250" w={3} kind="artery" p={p} />
            <Vessel d="M 220 250 L 220 112 C 220 92, 240 84, 260 86" w={3.2} kind="vein" p={p} />
          </g>

          {/* Glomerulus & Afferent Arteriole */}
          <g filter="url(#anatShadowSoft)">
            <Vessel d="M 26 52 L 54 52" w={4.5} kind="artery" p={p} />
            <circle cx="64" cy="52" r="15" fill="url(#arterySphere)" stroke={p.artery.dark} strokeWidth="2" />
            <text x="64" y="55" fill="#ffffff" fontSize="6.5" fontWeight="900" textAnchor="middle">Glom</text>
          </g>

          {/* PCT, Loop of Henle, DCT & Collecting Duct */}
          <g filter="url(#anatShadowSoft)">
            <path d="M 79 52 Q 108 36 125 56 Q 140 76 145 100" fill="none" stroke="#78350f" strokeWidth="8.5" strokeLinecap="round" />
            <path d="M 79 52 Q 108 36 125 56 Q 140 76 145 100" fill="none" stroke="#d97706" strokeWidth="6" strokeLinecap="round" />

            <path d="M 145 100 L 145 258 Q 175 282 205 258" fill="none" stroke="#0c4a6e" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M 145 100 L 145 258 Q 175 282 205 258" fill="none" stroke="#0284c7" strokeWidth="4.2" strokeLinecap="round" />

            <path d="M 205 258 L 205 100" fill="none" stroke="#064e3b" strokeWidth="10" strokeLinecap="round" />
            <path d="M 205 258 L 205 100" fill="none" stroke="#10b981" strokeWidth="7.2" strokeLinecap="round" />

            <path d="M 205 100 Q 245 58 320 72" fill="none" stroke="#581c87" strokeWidth="8" strokeLinecap="round" />
            <path d="M 205 100 Q 245 58 320 72" fill="none" stroke="#9333ea" strokeWidth="5.4" strokeLinecap="round" />

            <path d="M 326 35 L 326 280" fill="none" stroke="#3f2e18" strokeWidth="12" strokeLinecap="round" />
            <path d="M 326 35 L 326 280" fill="none" stroke="#b48a55" strokeWidth="8.8" strokeLinecap="round" />
          </g>

          <HaloText x={112} y={40} fill={s.ink} halo={s.halo} size={6.8} weight={800}>PCT (65% Na/H₂O)</HaloText>
          <HaloText x={122} y={168} fill={s.ink} halo={s.halo} size={6.8} weight={900} anchor="end">← H₂O OUT</HaloText>
          <HaloText x={122} y={178} fill={s.inkMuted} halo={s.halo} size={5.8} weight={700} anchor="end">(AQP1)</HaloText>
          <HaloText x={175} y={266} fill={s.ink} halo={s.halo} size={7.2} weight={900} anchor="middle">1200 mOsm</HaloText>
          <HaloText x={226} y={158} fill={s.ink} halo={s.halo} size={6.8} weight={900}>Na⁺ K⁺ 2Cl⁻ →</HaloText>
          <HaloText x={226} y={168} fill={s.inkMuted} halo={s.halo} size={5.8} weight={700}>NKCC2 (No H₂O)</HaloText>
          <HaloText x={256} y={54} fill={s.ink} halo={s.halo} size={6.8} weight={800} anchor="middle">DCT (Thiazides)</HaloText>
          <HaloText x={338} y={88} fill={s.ink} halo={s.halo} size={6.8} weight={900}>COLLECTING</HaloText>
          <HaloText x={338} y={98} fill={s.inkMuted} halo={s.halo} size={5.8} weight={700}>ENaC (Aldo)</HaloText>
          <HaloText x={338} y={152} fill={s.ink} halo={s.halo} size={6.8} weight={900}>ADH / AQP2</HaloText>
          <HaloText x={338} y={162} fill={s.inkMuted} halo={s.halo} size={5.8} weight={700}>Concentrates</HaloText>
        </svg>
      );

    default:
      return null;
  }
};
