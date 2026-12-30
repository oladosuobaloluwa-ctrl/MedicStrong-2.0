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

export const RealisticClinicalPlates: React.FC<PlateProps> = ({ type, p, surface }) => {
  const s = getSurfaceColors(surface);
  const isParch = surface === 'parchment';
  const artColor = p.artery.base;
  const veinColor = p.vein.base;
  const artTxt = isParch ? p.artery.textParchment : p.artery.textDark;
  const veinTxt = isParch ? p.vein.textParchment : p.vein.textDark;

  switch (type) {
    /* ECG on realistic clinical pink/red millimeter paper (or dark monitor) */
    case 'ecg':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <rect width="400" height="300" fill={isParch ? '#fff6f5' : '#090d16'} />
          <rect width="400" height="300" fill="url(#ecgMajorGrid)" />
          <line x1="15" y1="160" x2="385" y2="160" stroke={isParch ? '#94a3b8' : '#475569'} strokeWidth="1" strokeDasharray="4,3" />
          {/* Calibration pulse */}
          <path d="M 10 160 L 16 160 L 16 120 L 24 120 L 24 160" fill="none" stroke={isParch ? '#18181b' : '#38bdf8'} strokeWidth="2.2" />
          {/* Realistic ECG Waveform */}
          <path
            d="M 24 160 L 62 160 Q 81 124 100 160 L 140 160 L 150 180 L 170 44 L 185 212 L 195 160 L 238 160 Q 275 112 312 160 L 385 160"
            fill="none"
            stroke={isParch ? '#111827' : '#38bdf8'}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle P, Q, R, S, T callouts */}
          {[
            { x: 81, y: 112, t: 'P', bg: artColor },
            { x: 145, y: 196, t: 'Q', bg: veinColor },
            { x: 170, y: 34, t: 'R', bg: '#15803d' },
            { x: 190, y: 226, t: 'S', bg: veinColor },
            { x: 278, y: 102, t: 'T', bg: '#b45309' },
          ].map((b) => (
            <g key={b.t}>
              <rect x={b.x - 10} y={b.y - 10} width="20" height="17" rx="4" fill={b.bg} />
              <text x={b.x} y={b.y + 2.5} fill="#ffffff" fontSize="10" fontWeight="900" textAnchor="middle">{b.t}</text>
            </g>
          ))}
          {/* Interval Brackets */}
          <path d="M 62 246 L 146 246" stroke={artColor} strokeWidth="2" />
          <text x="104" y="259" fill={artTxt} fontSize="7" fontWeight="800" textAnchor="middle">PR 120–200 ms</text>
          <path d="M 148 246 L 196 246" stroke="#15803d" strokeWidth="2" />
          <text x="172" y="259" fill={isParch ? '#166534' : '#86efac'} fontSize="7" fontWeight="800" textAnchor="middle">QRS 80–120</text>
          <path d="M 198 246 L 312 246" stroke="#b45309" strokeWidth="2" />
          <text x="255" y="259" fill={isParch ? '#92400e' : '#fde68a'} fontSize="7" fontWeight="800" textAnchor="middle">QT 360–440 ms</text>
          <text x="382" y="22" fill={s.inkMuted} fontSize="6.8" fontWeight="700" textAnchor="end">25 mm/s · 10 mm/mV · Lead II</text>
        </svg>
      );

    /* Glycolysis */
    case 'glycolysis':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          <text x="200" y="20" fill={s.inkMuted} fontSize="7.2" fontWeight="800" textAnchor="middle" letterSpacing="0.06em">CYTOSOL · EMBDEN–MEYERHOF GLYCOLYTIC PATHWAY</text>
          <g filter="url(#anatShadowSoft)">
            <rect x="24" y="32" width="120" height="32" rx="6" fill={s.cardBg} stroke={artColor} strokeWidth="2" />
            <text x="84" y="52" fill={s.ink} fontSize="10" fontWeight="800" textAnchor="middle">Glucose (6C)</text>
            <line x1="84" y1="64" x2="84" y2="98" stroke={veinColor} strokeWidth="2.4" />
            <text x="154" y="84" fill={veinTxt} fontSize="8.2" fontWeight="800">① Hexokinase (−1 ATP)</text>

            <rect x="24" y="98" width="120" height="32" rx="6" fill={s.cardBg} stroke={s.cardBorder} strokeWidth="1.6" />
            <text x="84" y="118" fill={s.ink} fontSize="9.5" fontWeight="700" textAnchor="middle">Glucose-6-P</text>
            <line x1="84" y1="130" x2="84" y2="162" stroke={s.divider} strokeWidth="1.8" />

            <rect x="24" y="162" width="120" height="32" rx="6" fill={s.cardBg} stroke={s.cardBorder} strokeWidth="1.6" />
            <text x="84" y="182" fill={s.ink} fontSize="9.5" fontWeight="700" textAnchor="middle">Fructose-6-P</text>

            <line x1="144" y1="178" x2="210" y2="178" stroke={veinColor} strokeWidth="3" />
            <text x="177" y="164" fill={veinTxt} fontSize="7.6" fontWeight="900" textAnchor="middle">③ PFK-1</text>
            <text x="177" y="173" fill={s.inkMuted} fontSize="6.4" fontWeight="700" textAnchor="middle">Rate-Limiting</text>

            <rect x="210" y="162" width="142" height="32" rx="6" fill={isParch ? '#fee2e2' : '#3f121d'} stroke={veinColor} strokeWidth="2.2" />
            <text x="281" y="182" fill={veinTxt} fontSize="9.5" fontWeight="800" textAnchor="middle">Fructose-1,6-BP</text>

            <path d="M 281 194 L 281 226 L 200 226 L 200 248" fill="none" stroke="#15803d" strokeWidth="2.4" />
            <text x="292" y="220" fill={isParch ? '#166534' : '#86efac'} fontSize="7.6" fontWeight="800">⑩ Pyruvate Kinase</text>

            <rect x="128" y="248" width="144" height="32" rx="6" fill={isParch ? '#dcfce7' : '#064e3b'} stroke="#15803d" strokeWidth="2" />
            <text x="200" y="268" fill={isParch ? '#14532d' : '#a7f3d0'} fontSize="10" fontWeight="900" textAnchor="middle">2× Pyruvate (+2 ATP net)</text>
          </g>
        </svg>
      );

    /* Autonomic Receptors */
    case 'autonomic_receptors':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          {[
            { x: 16, title: 'Gq PROTEIN', sub: 'α1 · M1 · M3', enz: 'Phospholipase C', sig: '↑ IP₃ + DAG', eff1: '↑ Ca²⁺ Surge', eff2: 'Smooth Muscle Contraction', stroke: p.muscle.base, bg: isParch ? '#f5e6dc' : '#2d1610', fg: isParch ? '#5c2812' : '#fed7aa' },
            { x: 143, title: 'Gs PROTEIN', sub: 'β1 · β2 · D1 · H2', enz: 'Adenylyl Cyclase', sig: '↑ cAMP → PKA', eff1: '↑ HR & Inotropy', eff2: 'Bronchodilation (β2)', stroke: '#15803d', bg: isParch ? '#e2f4e9' : '#063326', fg: isParch ? '#14532d' : '#a7f3d0' },
            { x: 270, title: 'Gi PROTEIN', sub: 'α2 · M2 · D2', enz: 'Inhibits AC', sig: '↓ cAMP → ↓ PKA', eff1: '↓ Sympathetic Tone', eff2: 'Bradycardia (M2)', stroke: artColor, bg: isParch ? '#e1ecfa' : '#132240', fg: artTxt },
          ].map((c) => (
            <g key={c.title} filter="url(#anatShadowSoft)">
              <rect x={c.x} y="22" width="114" height="256" rx="8" fill={s.cardBg} stroke={c.stroke} strokeWidth="1.8" />
              <text x={c.x + 57} y="44" fill={c.fg} fontSize="11" fontWeight="900" textAnchor="middle">{c.title}</text>
              <text x={c.x + 57} y="59" fill={s.inkMuted} fontSize="8.5" fontWeight="700" textAnchor="middle">{c.sub}</text>
              <line x1={c.x + 57} y1="68" x2={c.x + 57} y2="94" stroke={c.stroke} strokeWidth="2.2" />
              <rect x={c.x + 9} y="94" width="96" height="30" rx="5" fill={c.stroke} />
              <text x={c.x + 57} y="113" fill="#ffffff" fontSize="8.5" fontWeight="800" textAnchor="middle">{c.enz}</text>
              <line x1={c.x + 57} y1="124" x2={c.x + 57} y2="148" stroke={c.stroke} strokeWidth="2.2" />
              <text x={c.x + 57} y="164" fill={c.fg} fontSize="9.2" fontWeight="900" textAnchor="middle">{c.sig}</text>
              <line x1={c.x + 57} y1="174" x2={c.x + 57} y2="198" stroke={c.stroke} strokeWidth="2.2" />
              <rect x={c.x + 9} y="198" width="96" height="44" rx="5" fill={c.bg} stroke={c.stroke} strokeWidth="1.2" />
              <text x={c.x + 57} y="216" fill={c.fg} fontSize="8.2" fontWeight="900" textAnchor="middle">{c.eff1}</text>
              <text x={c.x + 57} y="231" fill={s.inkMuted} fontSize="6.8" fontWeight="700" textAnchor="middle">{c.eff2}</text>
            </g>
          ))}
        </svg>
      );

    /* Spirometry */
    case 'spirometry':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          {[40, 120, 160, 210].map((y) => (
            <line key={y} x1="52" y1={y} x2="380" y2={y} stroke={s.gridMajor} strokeWidth="0.8" strokeDasharray="3,3" />
          ))}
          <line x1="52" y1="28" x2="52" y2="262" stroke={s.inkMuted} strokeWidth="2" />
          <line x1="52" y1="262" x2="380" y2="262" stroke={s.inkMuted} strokeWidth="2" />
          <text x="46" y="42" fill={s.inkMuted} fontSize="7.4" fontWeight="700" textAnchor="end">6000 mL</text>
          <text x="46" y="122" fill={s.inkMuted} fontSize="7.4" fontWeight="700" textAnchor="end">3500 mL</text>
          <text x="46" y="162" fill={s.inkMuted} fontSize="7.4" fontWeight="700" textAnchor="end">3000 mL</text>
          <text x="46" y="212" fill={s.inkMuted} fontSize="7.4" fontWeight="700" textAnchor="end">1200 mL</text>

          <rect x="54" y="212" width="326" height="48" fill={p.lung.base} fillOpacity="0.24" stroke={p.lung.outline} strokeWidth="1.2" strokeDasharray="3,3" />
          <text x="217" y="239" fill={isParch ? '#6e302a' : '#fecdd3'} fontSize="8.2" fontWeight="900" textAnchor="middle">RESIDUAL VOLUME (RV ≈ 1200 mL) · Not measured by spirometry</text>

          <path d="M 58 140 Q 78 120 98 140 T 138 140 T 178 140" fill="none" stroke={artColor} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 178 140 Q 210 34 242 140" fill="none" stroke="#15803d" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M 242 140 Q 262 210 282 140" fill="none" stroke="#b45309" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M 282 140 Q 302 120 322 140 T 362 140" fill="none" stroke={artColor} strokeWidth="3.2" strokeLinecap="round" />

          <text x="118" y="112" fill={artTxt} fontSize="8" fontWeight="900" textAnchor="middle">TV (500 mL)</text>
          <text x="210" y="56" fill={isParch ? '#166534' : '#86efac'} fontSize="8.2" fontWeight="900" textAnchor="middle">IRV (~3000 mL)</text>
          <text x="282" y="196" fill={isParch ? '#92400e' : '#fde68a'} fontSize="8" fontWeight="900" textAnchor="middle">ERV (~1100 mL)</text>
          <text x="210" y="280" fill={s.ink} fontSize="8.6" fontWeight="900" textAnchor="middle">Vital Capacity (VC = TV + IRV + ERV ≈ 4700 mL)</text>
        </svg>
      );

    /* Gluconeogenesis */
    case 'gluconeogenesis':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          <g filter="url(#anatShadowSoft)">
            <rect x="132" y="20" width="136" height="28" rx="6" fill={isParch ? '#dcfce7' : '#064e3b'} stroke="#15803d" strokeWidth="2" />
            <text x="200" y="38" fill={isParch ? '#14532d' : '#a7f3d0'} fontSize="9.8" fontWeight="900" textAnchor="middle">FREE GLUCOSE</text>
            <line x1="200" y1="84" x2="200" y2="50" stroke="#15803d" strokeWidth="2.6" />
            <text x="212" y="70" fill={isParch ? '#166534' : '#86efac'} fontSize="7.4" fontWeight="800">↑ 1. Glucose-6-Phosphatase (ER)</text>

            <rect x="132" y="84" width="136" height="26" rx="5" fill={s.cardBg} stroke={s.cardBorder} strokeWidth="1.6" />
            <text x="200" y="101" fill={s.ink} fontSize="9" fontWeight="700" textAnchor="middle">Glucose-6-Phosphate</text>
            <line x1="200" y1="150" x2="200" y2="112" stroke={veinColor} strokeWidth="3" />
            <text x="212" y="134" fill={veinTxt} fontSize="7.4" fontWeight="900">↑ 2. FBPase-1 (Rate-Limiting)</text>

            <rect x="130" y="150" width="140" height="26" rx="5" fill={s.cardBg} stroke={s.cardBorder} strokeWidth="1.6" />
            <text x="200" y="167" fill={s.ink} fontSize="9" fontWeight="700" textAnchor="middle">Fructose-1,6-BP</text>
            <line x1="200" y1="214" x2="200" y2="178" stroke={artColor} strokeWidth="2.6" />
            <text x="212" y="199" fill={artTxt} fontSize="7.4" fontWeight="800">↑ 3. PEPCK (requires GTP)</text>

            <rect x="132" y="214" width="136" height="26" rx="5" fill={s.cardBg} stroke={artColor} strokeWidth="1.6" />
            <text x="200" y="231" fill={s.ink} fontSize="9" fontWeight="700" textAnchor="middle">Oxaloacetate (OAA)</text>
            <line x1="200" y1="268" x2="200" y2="242" stroke="#b45309" strokeWidth="2.6" />
            <text x="212" y="258" fill={isParch ? '#92400e' : '#fde68a'} fontSize="7.4" fontWeight="800">↑ 4. Pyruvate Carboxylase (Biotin)</text>

            <rect x="132" y="268" width="136" height="24" rx="5" fill={isParch ? '#fef3c7' : '#451a03'} stroke="#b45309" strokeWidth="1.8" />
            <text x="200" y="284" fill={isParch ? '#78350f' : '#fde68a'} fontSize="9" fontWeight="900" textAnchor="middle">PYRUVATE (Mitochondria)</text>
          </g>
        </svg>
      );

    /* Acid-Base Davenport */
    case 'acid_base':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          <line x1="50" y1="260" x2="380" y2="260" stroke={s.inkMuted} strokeWidth="2" />
          <line x1="50" y1="260" x2="50" y2="22" stroke={s.inkMuted} strokeWidth="2" />
          <line x1="210" y1="28" x2="210" y2="260" stroke={s.divider} strokeDasharray="3,3" strokeWidth="1.4" />
          <line x1="50" y1="140" x2="380" y2="140" stroke={s.divider} strokeDasharray="3,3" strokeWidth="1.4" />

          {[
            { x: 66, y: 158, w: 128, h: 86, t: 'METABOLIC ACIDOSIS', l1: '↓ pH · ↓ HCO₃⁻', l2: 'Hyperventilation comp.', l3: "Winter's: 1.5×HCO₃ + 8", c: veinColor, bg: isParch ? '#fee2e2' : '#3b1019', fg: veinTxt },
            { x: 230, y: 42, w: 136, h: 82, t: 'METABOLIC ALKALOSIS', l1: '↑ pH · ↑ HCO₃⁻', l2: 'Vomiting / Loop diuretics', l3: 'Hypoventilation comp.', c: '#15803d', bg: isParch ? '#dcfce7' : '#063326', fg: isParch ? '#14532d' : '#a7f3d0' },
            { x: 66, y: 42, w: 128, h: 82, t: 'RESPIRATORY ACIDOSIS', l1: '↓ pH · ↑ PaCO₂', l2: 'COPD, Opioids, Sedation', l3: 'Renal HCO₃⁻ retention', c: '#b45309', bg: isParch ? '#fef3c7' : '#3a2208', fg: isParch ? '#78350f' : '#fde68a' },
            { x: 230, y: 158, w: 136, h: 86, t: 'RESPIRATORY ALKALOSIS', l1: '↑ pH · ↓ PaCO₂', l2: 'Anxiety, Altitude, PE', l3: 'Renal HCO₃⁻ excretion', c: artColor, bg: isParch ? '#dbeafe' : '#122242', fg: artTxt },
          ].map((q) => (
            <g key={q.t}>
              <rect x={q.x} y={q.y} width={q.w} height={q.h} rx="6" fill={q.bg} stroke={q.c} strokeWidth="1.6" />
              <text x={q.x + q.w / 2} y={q.y + 20} fill={q.fg} fontSize="8" fontWeight="900" textAnchor="middle">{q.t}</text>
              <text x={q.x + q.w / 2} y={q.y + 36} fill={s.ink} fontSize="7.4" fontWeight="800" textAnchor="middle">{q.l1}</text>
              <text x={q.x + q.w / 2} y={q.y + 52} fill={s.inkMuted} fontSize="6.8" textAnchor="middle">{q.l2}</text>
              <text x={q.x + q.w / 2} y={q.y + 66} fill={s.inkMuted} fontSize="6.6" fontWeight="700" textAnchor="middle">{q.l3}</text>
            </g>
          ))}

          <circle cx="210" cy="140" r="15" fill={isParch ? '#ecfdf5' : '#064e3b'} stroke="#15803d" strokeWidth="2.2" />
          <text x="210" y="138" fill={isParch ? '#065f46' : '#a7f3d0'} fontSize="6.5" fontWeight="900" textAnchor="middle">7.40</text>
          <text x="210" y="147" fill={isParch ? '#065f46' : '#a7f3d0'} fontSize="6" fontWeight="800" textAnchor="middle">24 mEq</text>

          <text x="215" y="282" fill={s.ink} fontSize="8.4" fontWeight="800" textAnchor="middle">Arterial pH (Acid ← 7.40 → Alkaline)</text>
          <text x="24" y="142" fill={s.ink} fontSize="8.4" fontWeight="800" textAnchor="middle" transform="rotate(-90 24,142)">Plasma [HCO₃⁻] (mEq/L)</text>
        </svg>
      );

    /* Malaria Life Cycle with realistic hepatic lobe & biconcave RBC */
    case 'malaria_lifecycle':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          <line x1="200" y1="16" x2="200" y2="284" stroke={s.divider} strokeDasharray="4,4" strokeWidth="1.5" />
          <text x="102" y="28" fill={isParch ? '#6b2d22' : '#fbbf24'} fontSize="8.4" fontWeight="900" textAnchor="middle">HUMAN HOST (Asexual)</text>
          <text x="298" y="28" fill={artTxt} fontSize="8.4" fontWeight="900" textAnchor="middle">ANOPHELES (Sporogony)</text>

          {/* Realistic Brown-Red Liver Lobe */}
          <g filter="url(#anatShadow)">
            <path d="M 26 54 C 66 36, 152 40, 174 64 C 156 96, 78 106, 26 94 Z" fill="url(#liverGrad)" stroke={p.liver.dark} strokeWidth="1.6" />
          </g>
          <text x="100" y="66" fill="#fff7ed" fontSize="8" fontWeight="900" textAnchor="middle">1. Hepatic Schizogony</text>
          <text x="100" y="78" fill="#fed7aa" fontSize="6.6" textAnchor="middle">Sporozoites → Hepatocytes</text>
          <text x="100" y="88" fill="#fde68a" fontSize="5.8" textAnchor="middle">vivax/ovale: Hypnozoites</text>

          {/* Realistic Biconcave Erythrocyte */}
          <g filter="url(#anatShadow)">
            <circle cx="102" cy="180" r="46" fill="#c94a55" stroke="#7f1d1d" strokeWidth="2.4" />
            <circle cx="102" cy="180" r="30" fill="#e67e87" opacity="0.55" />
          </g>
          <text x="102" y="148" fill="#fff1f2" fontSize="7.4" fontWeight="800" textAnchor="middle">Erythrocyte (RBC)</text>
          {/* Ring form trophozoite (Giemsa stain violet-blue) */}
          <circle cx="84" cy="176" r="10" fill="none" stroke="#4338ca" strokeWidth="2.5" />
          <circle cx="80" cy="168" r="2.8" fill="#881337" />
          <circle cx="88" cy="168" r="2.8" fill="#881337" />
          <text x="84" y="198" fill="#fff1f2" fontSize="6.4" fontWeight="800" textAnchor="middle">Ring Form</text>
          {/* Schizont with merozoites */}
          <circle cx="124" cy="180" r="14" fill="#6b1426" stroke="#fda4af" strokeWidth="1.4" />
          {[[119, 176], [128, 176], [123, 184], [118, 184], [129, 183]].map(([mx, my], i) => (
            <circle key={i} cx={mx} cy={my} r="2.2" fill="#fde047" />
          ))}
          <text x="124" y="205" fill="#fff1f2" fontSize="6.2" fontWeight="800" textAnchor="middle">Schizont</text>
          <text x="102" y="246" fill={isParch ? '#7f1d1d' : '#fca5a5'} fontSize="7.4" fontWeight="800" textAnchor="middle">Rupture → Tertian Fever Paroxysms</text>

          {/* Crescent Gametocyte */}
          <g filter="url(#anatShadowSoft)">
            <path d="M 244 134 C 248 96, 326 96, 336 134 C 314 118, 268 118, 244 134 Z" fill="#7e22ce" stroke="#4c1d95" strokeWidth="1.8" />
            <circle cx="290" cy="112" r="5" fill="#f0abfc" opacity="0.65" />
          </g>
          <text x="290" y="152" fill={isParch ? '#581c87' : '#e9d5ff'} fontSize="7.8" fontWeight="900" textAnchor="middle">Banana / Crescent Gametocyte</text>
          <text x="290" y="164" fill={s.inkMuted} fontSize="6.6" textAnchor="middle">(P. falciparum hallmark)</text>

          <rect x="220" y="198" width="160" height="58" rx="7" fill={s.cardBg} stroke={artColor} strokeWidth="1.6" />
          <text x="300" y="218" fill={artTxt} fontSize="8" fontWeight="900" textAnchor="middle">Mosquito Midgut & Salivary Gland</text>
          <text x="300" y="232" fill={s.ink} fontSize="6.8" textAnchor="middle">Ookinete → Oocyst → Sporozoites</text>
          <text x="300" y="245" fill={s.inkMuted} fontSize="6.5" textAnchor="middle">Injected during blood meal</text>
        </svg>
      );

    /* Antimicrobial Targets (Layered realistic bacillus wall) */
    case 'antimicrobial_targets':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          {/* Capsule, Peptidoglycan Wall, Plasma Membrane */}
          <g filter="url(#anatShadow)">
            <rect x="22" y="28" width="356" height="246" rx="46" fill={isParch ? '#cbe5dd' : '#042f2e'} stroke="#0f766e" strokeWidth="5" />
            <rect x="30" y="36" width="340" height="230" rx="40" fill={isParch ? '#eef7f4' : '#0a2224'} stroke="#d97706" strokeWidth="2.5" strokeDasharray="5,2" />
          </g>
          <text x="200" y="21" fill={isParch ? '#0f766e' : '#5eead4'} fontSize="8.4" fontWeight="900" textAnchor="middle">BACTERIAL CELL WALL & INTRACELLULAR TARGETS</text>

          {[
            { x: 46, y: 50, w: 146, h: 46, t: '1. CELL WALL SYNTHESIS', l1: 'Penicillins · Cephalosporins (PBP)', l2: 'Vancomycin (D-Ala-D-Ala)', c: '#0f766e', bg: isParch ? '#ccfbf1' : '#134e4a', fg: isParch ? '#115e59' : '#5eead4' },
            { x: 208, y: 50, w: 146, h: 46, t: 'CELL MEMBRANE', l1: 'Daptomycin · Polymyxins', l2: 'Depolarization / Lysis', c: '#b45309', bg: isParch ? '#fef3c7' : '#451a03', fg: isParch ? '#78350f' : '#fde68a' },
            { x: 46, y: 108, w: 146, h: 46, t: '2. 30S RIBOSOME ("AT 30")', l1: 'Aminoglycosides (Misread)', l2: 'Tetracyclines (Block tRNA)', c: artColor, bg: isParch ? '#dbeafe' : '#1e3a8a', fg: artTxt },
            { x: 208, y: 108, w: 146, h: 46, t: '3. 50S RIBOSOME ("CELL 50")', l1: 'Chloramphenicol · Macrolides', l2: 'Linezolid · Clindamycin', c: '#7e22ce', bg: isParch ? '#f3e8ff' : '#4c1d95', fg: isParch ? '#581c87' : '#e9d5ff' },
            { x: 46, y: 166, w: 146, h: 46, t: '4. DNA GYRASE (TOPO II)', l1: 'Fluoroquinolones (Cipro)', l2: 'Blocks DNA unwinding', c: veinColor, bg: isParch ? '#fee2e2' : '#7f1d1d', fg: veinTxt },
            { x: 208, y: 166, w: 146, h: 46, t: '5. FOLATE (TMP-SMX)', l1: 'Sulfas: DHPS inhibition', l2: 'Trimethoprim: DHFR block', c: p.muscle.base, bg: isParch ? '#f5e6dc' : '#431a0d', fg: isParch ? '#5c2812' : '#fed7aa' },
          ].map((b) => (
            <g key={b.t}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="6" fill={b.bg} stroke={b.c} strokeWidth="1.5" />
              <text x={b.x + b.w / 2} y={b.y + 16} fill={b.fg} fontSize="7.4" fontWeight="900" textAnchor="middle">{b.t}</text>
              <text x={b.x + b.w / 2} y={b.y + 29} fill={s.ink} fontSize="6.5" textAnchor="middle">{b.l1}</text>
              <text x={b.x + b.w / 2} y={b.y + 40} fill={s.inkMuted} fontSize="6.3" textAnchor="middle">{b.l2}</text>
            </g>
          ))}
          <rect x="78" y="222" width="244" height="32" rx="6" fill={s.cardBg} stroke="#c2410c" strokeWidth="1.5" />
          <text x="200" y="236" fill={isParch ? '#9a3412' : '#fdba74'} fontSize="7.6" fontWeight="900" textAnchor="middle">ANTIMALARIALS (Artemisinin & Chloroquine)</text>
          <text x="200" y="247" fill={s.inkMuted} fontSize="6.4" textAnchor="middle">Endoperoxide radicals (ACT) · Heme polymerase block</text>
        </svg>
      );

    /* Lipoproteins */
    case 'lipoproteins':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          {/* Vessel connecting arrows */}
          <path d="M 122 55 L 154 118 M 122 175 L 154 156 M 246 118 L 274 58 M 274 175 L 246 164" stroke={artColor} strokeWidth="2.4" />

          <rect x="16" y="30" width="106" height="54" rx="7" fill={isParch ? '#fef3c7' : '#3d2207'} stroke="#b45309" strokeWidth="1.6" />
          <text x="69" y="48" fill={isParch ? '#78350f' : '#fde68a'} fontSize="8" fontWeight="900" textAnchor="middle">Small Intestine</text>
          <text x="69" y="61" fill={s.ink} fontSize="6.6" textAnchor="middle">Dietary Fats → Chylomicron</text>
          <text x="69" y="72" fill={s.inkMuted} fontSize="6.2" textAnchor="middle">(Apo B-48)</text>

          <rect x="16" y="148" width="106" height="54" rx="7" fill="url(#liverGrad)" stroke={p.liver.dark} strokeWidth="1.6" />
          <text x="69" y="167" fill="#fff7ed" fontSize="8" fontWeight="900" textAnchor="middle">Liver (Hepatocyte)</text>
          <text x="69" y="180" fill="#fed7aa" fontSize="6.6" textAnchor="middle">Secretes VLDL (Apo B-100)</text>
          <text x="69" y="191" fill="#fde68a" fontSize="6.2" textAnchor="middle">LDL-R uptake</text>

          <rect x="154" y="78" width="92" height="140" rx="9" fill={s.cardBg} stroke={artColor} strokeWidth="1.8" />
          <text x="200" y="98" fill={artTxt} fontSize="8.2" fontWeight="900" textAnchor="middle">CAPILLARY BED</text>
          <circle cx="200" cy="132" r="18" fill="url(#arterySphere)" stroke={p.artery.dark} strokeWidth="1.6" />
          <text x="200" y="135" fill="#ffffff" fontSize="7.6" fontWeight="900" textAnchor="middle">LPL</text>
          <text x="200" y="166" fill={s.ink} fontSize="6.8" fontWeight="700" textAnchor="middle">Lipoprotein Lipase</text>
          <text x="200" y="178" fill={s.inkMuted} fontSize="6.2" textAnchor="middle">Apo C-II activated</text>
          <text x="200" y="199" fill={isParch ? '#5c2812' : '#fed7aa'} fontSize="6.5" fontWeight="800" textAnchor="middle">FFA → Muscle & Fat</text>

          <rect x="274" y="30" width="110" height="56" rx="7" fill={isParch ? '#fee2e2' : '#3b1019'} stroke={veinColor} strokeWidth="1.6" />
          <text x="329" y="48" fill={veinTxt} fontSize="8" fontWeight="900" textAnchor="middle">LDL ("Bad")</text>
          <text x="329" y="61" fill={s.ink} fontSize="6.6" textAnchor="middle">Delivers cholesterol</text>
          <text x="329" y="73" fill={s.inkMuted} fontSize="6.2" textAnchor="middle">Oxidized → Atheroma</text>

          <rect x="274" y="148" width="110" height="56" rx="7" fill={isParch ? '#dcfce7' : '#063b2b'} stroke="#15803d" strokeWidth="1.6" />
          <text x="329" y="167" fill={isParch ? '#14532d' : '#a7f3d0'} fontSize="8" fontWeight="900" textAnchor="middle">HDL ("Good")</text>
          <text x="329" y="180" fill={s.ink} fontSize="6.6" textAnchor="middle">Apo A-I & LCAT</text>
          <text x="329" y="192" fill={s.inkMuted} fontSize="6.2" textAnchor="middle">Reverse transport → Liver</text>

          <text x="200" y="260" fill={s.ink} fontSize="7.6" fontWeight="700" textAnchor="middle">Apo E mediates hepatic uptake of Chylomicron remnants, VLDL & IDL</text>
        </svg>
      );

    /* Action Potential */
    case 'action_potential':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          <line x1="52" y1="22" x2="52" y2="262" stroke={s.inkMuted} strokeWidth="2" />
          <line x1="52" y1="262" x2="380" y2="262" stroke={s.inkMuted} strokeWidth="2" />
          <text x="44" y="54" fill={s.inkMuted} fontSize="7.5" textAnchor="end">+30 mV</text>
          <text x="44" y="126" fill={s.inkMuted} fontSize="7.5" textAnchor="end">0 mV</text>
          <text x="44" y="172" fill="#b45309" fontSize="7.5" fontWeight="800" textAnchor="end">−55 mV</text>
          <text x="44" y="202" fill={artTxt} fontSize="7.5" fontWeight="800" textAnchor="end">−70 mV</text>
          <text x="44" y="242" fill="#7e22ce" fontSize="7.5" textAnchor="end">−90 mV</text>

          <line x1="52" y1="125" x2="380" y2="125" stroke={s.gridMajor} strokeDasharray="2,2" />
          <line x1="52" y1="170" x2="380" y2="170" stroke="#b45309" strokeDasharray="3,3" strokeWidth="1.4" />
          <text x="372" y="164" fill={isParch ? '#92400e' : '#fbbf24'} fontSize="7" fontWeight="800" textAnchor="end">Threshold (−55 mV)</text>
          <line x1="52" y1="200" x2="380" y2="200" stroke={artColor} strokeDasharray="3,3" strokeWidth="1.4" />
          <text x="372" y="194" fill={artTxt} fontSize="7" fontWeight="800" textAnchor="end">Resting Vm (−70 mV)</text>

          <path d="M 52 200 L 100 200 L 125 170 Q 155 40 180 50 Q 210 65 240 220 Q 265 242 292 200 L 372 200" fill="none" stroke={p.nerve.base} strokeWidth="4.2" strokeLinecap="round" />

          <rect x="108" y="68" width="88" height="30" rx="5" fill={s.cardBg} stroke={veinColor} strokeWidth="1.5" />
          <text x="152" y="81" fill={veinTxt} fontSize="7.3" fontWeight="900" textAnchor="middle">Depolarization</text>
          <text x="152" y="92" fill={s.inkMuted} fontSize="6.4" textAnchor="middle">↑ Na⁺ influx (Nav)</text>

          <rect x="218" y="68" width="88" height="30" rx="5" fill={s.cardBg} stroke={artColor} strokeWidth="1.5" />
          <text x="262" y="81" fill={artTxt} fontSize="7.3" fontWeight="900" textAnchor="middle">Repolarization</text>
          <text x="262" y="92" fill={s.inkMuted} fontSize="6.4" textAnchor="middle">↑ K⁺ efflux (Kv)</text>

          <rect x="234" y="244" width="118" height="24" rx="5" fill={s.cardBg} stroke="#7e22ce" strokeWidth="1.4" />
          <text x="293" y="259" fill={isParch ? '#581c87' : '#e9d5ff'} fontSize="7.2" fontWeight="800" textAnchor="middle">Hyperpolarization (→ EK)</text>
        </svg>
      );

    /* Virchow's Triad (with realistic central thrombosed vessel cross-section!) */
    case 'virchow_triad':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          <polygon points="200,52 76,226 324,226" fill={isParch ? '#efe3d1' : '#1e293b'} stroke={veinColor} strokeWidth="2.8" />

          {/* Realistic Central Thrombosed Vessel Cross-section */}
          <g filter="url(#anatShadow)">
            <circle cx="200" cy="166" r="34" fill={p.vein.base} stroke={p.vein.dark} strokeWidth="3.5" />
            <circle cx="200" cy="166" r="24" fill={isParch ? '#fee2e2' : '#450a0a'} />
            {/* Alternating pale fibrin/platelet & dark RBC Lines of Zahn */}
            <path d="M 180 176 C 186 156, 214 152, 222 174 C 212 190, 188 190, 180 176 Z" fill="#7f1d1d" />
            <path d="M 184 170 Q 200 162 218 170 M 186 177 Q 200 170 216 178" stroke="#fef3c7" strokeWidth="2" opacity="0.82" />
          </g>
          <text x="200" y="212" fill={s.ink} fontSize="7.4" fontWeight="900" textAnchor="middle">THROMBOSIS · Lines of Zahn</text>

          {/* 3 Vertices */}
          <g filter="url(#anatShadow)">
            <circle cx="200" cy="52" r="28" fill={veinColor} stroke={p.vein.dark} strokeWidth="2" />
            <text x="200" y="49" fill="#ffffff" fontSize="7.2" fontWeight="900" textAnchor="middle">ENDOTHELIAL</text>
            <text x="200" y="59" fill="#fee2e2" fontSize="7" fontWeight="900" textAnchor="middle">INJURY</text>

            <circle cx="76" cy="226" r="28" fill={artColor} stroke={p.artery.dark} strokeWidth="2" />
            <text x="76" y="223" fill="#ffffff" fontSize="7.2" fontWeight="900" textAnchor="middle">STASIS /</text>
            <text x="76" y="233" fill="#dbeafe" fontSize="6.8" fontWeight="900" textAnchor="middle">TURBULENCE</text>

            <circle cx="324" cy="226" r="28" fill="#b45309" stroke="#78350f" strokeWidth="2" />
            <text x="324" y="223" fill="#ffffff" fontSize="7.2" fontWeight="900" textAnchor="middle">HYPER-</text>
            <text x="324" y="233" fill="#fef3c7" fontSize="6.6" fontWeight="900" textAnchor="middle">COAGULABLE</text>
          </g>
          <text x="200" y="92" fill={s.inkMuted} fontSize="6.8" fontWeight="700" textAnchor="middle">Atheroma, HTN, Vasculitis (vWF)</text>
          <text x="76" y="268" fill={s.inkMuted} fontSize="6.8" fontWeight="700" textAnchor="middle">Bedrest, AFib, Aneurysm</text>
          <text x="324" y="268" fill={s.inkMuted} fontSize="6.8" fontWeight="700" textAnchor="middle">Factor V Leiden, OCP, Cancer</text>
        </svg>
      );

    /* Krebs Cycle */
    case 'krebs_cycle':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          {/* Organic Mitochondrion outer silhouette */}
          <ellipse cx="200" cy="156" rx="184" ry="126" fill={isParch ? '#eadbc4' : '#0f2027'} stroke={p.muscle.base} strokeWidth="2" opacity="0.55" />
          <text x="200" y="22" fill={isParch ? '#0f766e' : '#5eead4'} fontSize="7.6" fontWeight="900" textAnchor="middle" letterSpacing="0.05em">MITOCHONDRIAL MATRIX · CITRIC ACID (KREBS) CYCLE</text>

          <circle cx="200" cy="156" r="92" fill="none" stroke={s.divider} strokeWidth="3" strokeDasharray="5,4" />
          <path d="M 292 156 A 92 92 0 0 1 200 248" fill="none" stroke="#15803d" strokeWidth="3.5" />
          <path d="M 200 248 A 92 92 0 0 1 108 156" fill="none" stroke={artColor} strokeWidth="3.5" />
          <path d="M 108 156 A 92 92 0 0 1 200 64" fill="none" stroke="#b45309" strokeWidth="3.5" />
          <path d="M 200 64 A 92 92 0 0 1 292 156" fill="none" stroke={veinColor} strokeWidth="3.5" />

          <rect x="158" y="32" width="84" height="20" rx="5" fill={isParch ? '#dcfce7' : '#064e3b'} stroke="#15803d" strokeWidth="1.5" />
          <text x="200" y="45" fill={isParch ? '#14532d' : '#a7f3d0'} fontSize="7.6" fontWeight="900" textAnchor="middle">Acetyl-CoA (2C)</text>

          <circle cx="200" cy="156" r="42" fill={s.cardBg} stroke={artColor} strokeWidth="2" />
          <text x="200" y="142" fill={artTxt} fontSize="7.5" fontWeight="900" textAnchor="middle">NET YIELD</text>
          <text x="200" y="154" fill={s.ink} fontSize="7.2" fontWeight="700" textAnchor="middle">3 NADH + 1 FADH₂</text>
          <text x="200" y="165" fill={s.ink} fontSize="7.2" fontWeight="700" textAnchor="middle">+ 1 GTP + 2 CO₂</text>
          <text x="200" y="177" fill={isParch ? '#15803d' : '#34d399'} fontSize="7.6" fontWeight="900" textAnchor="middle">~10 ATP / Turn</text>

          {[
            { x: 244, y: 74, w: 72, t: 'Citrate (6C)', c: veinColor },
            { x: 282, y: 126, w: 76, t: 'Isocitrate (6C)', c: veinColor },
            { x: 248, y: 196, w: 94, t: 'α-Ketoglutarate (5C)', c: '#15803d' },
            { x: 154, y: 238, w: 92, t: 'Succinyl-CoA (4C)', c: '#15803d' },
            { x: 64, y: 214, w: 78, t: 'Succinate (4C)', c: artColor },
            { x: 40, y: 154, w: 76, t: 'Fumarate (4C)', c: artColor },
            { x: 64, y: 92, w: 72, t: 'L-Malate (4C)', c: '#b45309' },
            { x: 118, y: 56, w: 88, t: 'Oxaloacetate (4C)', c: '#b45309' },
          ].map((n) => (
            <g key={n.t}>
              <rect x={n.x} y={n.y} width={n.w} height="22" rx="4" fill={s.cardBg} stroke={n.c} strokeWidth="1.6" />
              <text x={n.x + n.w / 2} y={n.y + 14} fill={s.ink} fontSize="7.4" fontWeight="800" textAnchor="middle">{n.t}</text>
            </g>
          ))}
          <text x="295" y="229" fill={isParch ? '#166534' : '#34d399'} fontSize="6.4" fontWeight="900" textAnchor="middle">Rate-Limiting: IDH</text>
          <text x="200" y="271" fill={veinTxt} fontSize="6.2" fontWeight="800" textAnchor="middle">Arsenite inhibits α-KGDH · Fluoroacetate blocks Aconitase</text>
        </svg>
      );

    /* Electron Transport Chain */
    case 'electron_transport':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          <rect x="7" y="18" width="386" height="72" fill={isParch ? '#fde8e8' : '#3b1019'} opacity="0.55" />
          <text x="16" y="36" fill={veinTxt} fontSize="7.6" fontWeight="900">INTERMEMBRANE SPACE (High [H⁺] · pH ~6.8)</text>

          {/* Phospholipid Bilayer Band */}
          <rect x="7" y="90" width="386" height="74" fill={isParch ? '#e8d8bc' : '#1e293b'} stroke={p.bone.outline} strokeWidth="1.2" />
          {Array.from({ length: 28 }).map((_, i) => (
            <g key={i} opacity="0.55">
              <circle cx={15 + i * 13.8} cy="93" r="3" fill="#b45309" />
              <circle cx={15 + i * 13.8} cy="161" r="3" fill="#b45309" />
            </g>
          ))}
          <rect x="7" y="164" width="386" height="128" fill={isParch ? '#e4f0ec' : '#042f2e'} opacity="0.45" />
          <text x="16" y="280" fill={isParch ? '#0f766e' : '#5eead4'} fontSize="7.6" fontWeight="900">MITOCHONDRIAL MATRIX (NADH, FADH₂ · pH ~7.8)</text>

          {[
            { x: 42, y: 78, w: 46, h: 98, t: 'I', sub: 'NADH DH', hTxt: '↑ 4 H⁺', blk: 'Rotenone', c: artColor },
            { x: 108, y: 108, w: 40, h: 68, t: 'II', sub: 'Succ. DH', hTxt: '0 H⁺', blk: '', c: '#b45309' },
            { x: 198, y: 78, w: 46, h: 98, t: 'III', sub: 'Cyt bc₁', hTxt: '↑ 4 H⁺', blk: 'Antimycin', c: artColor },
            { x: 292, y: 78, w: 46, h: 98, t: 'IV', sub: 'Cyt Ox.', hTxt: '↑ 2 H⁺', blk: 'CN⁻ / CO', c: artColor },
          ].map((cx) => (
            <g key={cx.t} filter="url(#anatShadowSoft)">
              <rect x={cx.x} y={cx.y} width={cx.w} height={cx.h} rx="8" fill={cx.c} stroke="#1e293b" strokeWidth="1.5" />
              <text x={cx.x + cx.w / 2} y={cx.y + cx.h / 2 - 2} fill="#ffffff" fontSize="9.5" fontWeight="900" textAnchor="middle">{cx.t}</text>
              <text x={cx.x + cx.w / 2} y={cx.y + cx.h / 2 + 10} fill="#f1f5f9" fontSize="6" fontWeight="700" textAnchor="middle">{cx.sub}</text>
              <text x={cx.x + cx.w / 2} y={cx.y - 6} fill={veinTxt} fontSize="7.2" fontWeight="900" textAnchor="middle">{cx.hTxt}</text>
              {cx.blk && <text x={cx.x + cx.w / 2} y={194} fill={veinTxt} fontSize="6.4" fontWeight="800" textAnchor="middle">× {cx.blk}</text>}
            </g>
          ))}

          <circle cx="172" cy="126" r="13" fill="#15803d" stroke="#0f3f22" strokeWidth="1.5" />
          <text x="172" y="129" fill="#ffffff" fontSize="7" fontWeight="900" textAnchor="middle">CoQ</text>

          <circle cx="268" cy="80" r="12" fill={veinColor} stroke={p.vein.dark} strokeWidth="1.5" />
          <text x="268" y="83" fill="#ffffff" fontSize="6.6" fontWeight="900" textAnchor="middle">Cyt c</text>

          <path d="M 356 88 L 376 88 L 376 134 L 386 146 L 386 176 L 346 176 L 346 146 L 356 134 Z" fill="#15803d" stroke="#0f3f22" strokeWidth="1.6" />
          <text x="366" y="118" fill="#ffffff" fontSize="7.2" fontWeight="900" textAnchor="middle">F₀</text>
          <text x="366" y="164" fill="#ffffff" fontSize="7.2" fontWeight="900" textAnchor="middle">F₁ ATP</text>
          <text x="366" y="76" fill={isParch ? '#15803d' : '#34d399'} fontSize="7.4" fontWeight="900" textAnchor="middle">↓ H⁺</text>
          <text x="366" y="194" fill={veinTxt} fontSize="6" fontWeight="800" textAnchor="middle">× Oligomycin</text>
          <text x="366" y="209" fill={isParch ? '#15803d' : '#34d399'} fontSize="6.8" fontWeight="900" textAnchor="middle">ADP→ATP</text>
        </svg>
      );

    /* Urea Cycle */
    case 'urea_cycle':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          <rect x="12" y="16" width="178" height="268" rx="8" fill={isParch ? '#e1f2eb' : '#0f2922'} stroke="#15803d" strokeWidth="1.5" />
          <text x="101" y="33" fill={isParch ? '#14532d' : '#34d399'} fontSize="8" fontWeight="900" textAnchor="middle">MITOCHONDRIAL MATRIX</text>

          <rect x="210" y="16" width="178" height="268" rx="8" fill={isParch ? '#e6eaf8' : '#1e1b4b'} stroke={artColor} strokeWidth="1.5" />
          <text x="299" y="33" fill={artTxt} fontSize="8" fontWeight="900" textAnchor="middle">HEPATOCYTE CYTOSOL</text>

          <line x1="200" y1="22" x2="200" y2="278" stroke={s.divider} strokeWidth="3.5" strokeDasharray="7,5" />

          <rect x="24" y="54" width="154" height="36" rx="5" fill={s.cardBg} stroke="#15803d" strokeWidth="1.8" />
          <text x="101" y="68" fill={s.ink} fontSize="7.4" fontWeight="800" textAnchor="middle">CO₂ + NH₄⁺ + 2 ATP</text>
          <text x="101" y="81" fill={isParch ? '#166534' : '#fde047'} fontSize="6.8" fontWeight="900" textAnchor="middle">① CPS-I (Rate-Limiting · NAG)</text>

          <rect x="38" y="110" width="126" height="24" rx="4" fill={s.cardBg} stroke="#15803d" strokeWidth="1.4" />
          <text x="101" y="125" fill={s.ink} fontSize="7.4" fontWeight="800" textAnchor="middle">Carbamoyl Phosphate</text>

          <rect x="24" y="150" width="154" height="34" rx="5" fill={isParch ? '#fee2e2' : '#450a0a'} stroke={veinColor} strokeWidth="1.8" />
          <text x="101" y="165" fill={veinTxt} fontSize="7.2" fontWeight="900" textAnchor="middle">② Ornithine Transcarbamylase</text>
          <text x="101" y="177" fill={s.inkMuted} fontSize="6.2" fontWeight="700" textAnchor="middle">OTC Def. → ↑ Orotic Acid</text>

          <path d="M 162 206 L 238 206" stroke={artColor} strokeWidth="3" />
          <text x="200" y="198" fill={artTxt} fontSize="6.8" fontWeight="900" textAnchor="middle">Citrulline →</text>

          <rect x="230" y="64" width="140" height="34" rx="5" fill={s.cardBg} stroke={artColor} strokeWidth="1.5" />
          <text x="300" y="78" fill={s.ink} fontSize="7.3" fontWeight="800" textAnchor="middle">③ ASS + Aspartate (2nd N)</text>
          <text x="300" y="90" fill={s.inkMuted} fontSize="6.8" textAnchor="middle">Argininosuccinate</text>

          <rect x="230" y="124" width="140" height="34" rx="5" fill={s.cardBg} stroke={artColor} strokeWidth="1.5" />
          <text x="300" y="138" fill={s.ink} fontSize="7.3" fontWeight="800" textAnchor="middle">④ ASL → Fumarate</text>
          <text x="300" y="150" fill={s.inkMuted} fontSize="6.8" textAnchor="middle">Arginine Generated</text>

          <rect x="226" y="216" width="148" height="42" rx="6" fill="#15803d" stroke="#0f3f22" strokeWidth="2" />
          <text x="300" y="232" fill="#dcfce7" fontSize="7.8" fontWeight="900" textAnchor="middle">⑤ ARGINASE</text>
          <text x="300" y="247" fill="#ffffff" fontSize="8.6" fontWeight="900" textAnchor="middle">UREA → Kidney Excretion</text>
        </svg>
      );

    /* Wiggers Cardiac Cycle Diagram — Aortic pressure synced to active Artery color! */
    case 'wiggers_diagram':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full">
          <RealisticAnatomyDefs p={p} surface={surface} />
          <PlateFrame surface={surface} />
          {[80, 140, 220, 280].map((x) => (
            <line key={x} x1={x} y1="22" x2={x} y2="282" stroke={s.divider} strokeWidth="1" strokeDasharray="3,3" />
          ))}
          <text x="48" y="16" fill={s.inkMuted} fontSize="6.4" fontWeight="700" textAnchor="middle">Diastole</text>
          <text x="110" y="16" fill={veinTxt} fontSize="6.2" fontWeight="800" textAnchor="middle">Isovol. Contr.</text>
          <text x="180" y="16" fill={artTxt} fontSize="6.4" fontWeight="800" textAnchor="middle">Ejection</text>
          <text x="250" y="16" fill={isParch ? '#92400e' : '#fbbf24'} fontSize="6.2" fontWeight="800" textAnchor="middle">Isovol. Relax.</text>
          <text x="340" y="16" fill={isParch ? '#166534' : '#34d399'} fontSize="6.4" fontWeight="800" textAnchor="middle">Filling</text>

          {/* Aortic Pressure (Dynamic Artery Color!) */}
          <path d="M 20 90 L 140 90 Q 180 35 220 70 L 225 65 L 240 75 Q 320 85 388 90" fill="none" stroke={artColor} strokeWidth="2.8" />
          <text x="242" y="58" fill={artTxt} fontSize="6.8" fontWeight="800">Dicrotic Notch (Aortic Pressure · {p.arteryLabel})</text>
          {/* LV Pressure (Cardiac Muscle Brown) */}
          <path d="M 20 120 L 80 120 Q 100 115 140 45 Q 180 30 220 70 Q 250 120 280 120 L 388 120" fill="none" stroke={p.muscle.base} strokeWidth="3" />
          {/* LA / Venous Pressure (Dynamic Vein Color dashed) */}
          <path d="M 20 114 Q 50 108 80 114 Q 110 110 140 114 Q 180 108 220 114 Q 260 110 300 114" fill="none" stroke={veinColor} strokeWidth="1.6" strokeDasharray="3,2" />

          <text x="18" y="45" fill={isParch ? p.muscle.textParchment : p.muscle.textDark} fontSize="7.4" fontWeight="800">120 mmHg (LV)</text>
          <text x="18" y="86" fill={artTxt} fontSize="7.4" fontWeight="800">80 mmHg</text>

          <line x1="20" y1="168" x2="388" y2="168" stroke={s.gridMajor} />
          <text x="24" y="163" fill={isParch ? '#166534' : '#34d399'} fontSize="7.2" fontWeight="800">LV VOLUME (120 mL → 50 mL)</text>
          <path d="M 20 180 L 140 180 Q 180 214 220 218 L 280 218 Q 330 185 388 180" fill="none" stroke="#15803d" strokeWidth="2.6" />

          <line x1="20" y1="234" x2="388" y2="234" stroke={s.gridMajor} />
          <text x="24" y="230" fill={isParch ? '#92400e' : '#fbbf24'} fontSize="7" fontWeight="800">SURFACE ECG & HEART SOUNDS</text>
          <path d="M 30 250 Q 50 244 70 250 L 78 250 L 80 255 L 85 234 L 90 260 L 95 250 L 160 250 Q 185 241 210 250 L 388 250" fill="none" stroke={isParch ? '#111827' : '#fbbf24'} strokeWidth="2" />
          {[
            { x: 35, t: 'S4', c: '#b45309' },
            { x: 75, t: 'S1', c: '#15803d' },
            { x: 215, t: 'S2', c: veinColor },
            { x: 290, t: 'S3', c: artColor },
          ].map((snd) => (
            <g key={snd.t}>
              <rect x={snd.x} y="265" width="26" height="17" rx="4" fill={snd.c} />
              <text x={snd.x + 13} y="277" fill="#ffffff" fontSize="7.6" fontWeight="900" textAnchor="middle">{snd.t}</text>
            </g>
          ))}
        </svg>
      );

    default:
      return null;
  }
};
