import React from 'react';
import { resolvePublicUrl } from '../../utils/api.ts';

export type DiagramColorMode = 'custom' | 'standard';
export type DiagramSurface = 'parchment' | 'dark';

export interface AnatomyPalette {
  mode: DiagramColorMode;
  arteryLabel: string;
  veinLabel: string;
  artery: {
    base: string;
    light: string;
    dark: string;
    specular: string;
    softFill: string;
    textParchment: string;
    textDark: string;
  };
  vein: {
    base: string;
    light: string;
    dark: string;
    specular: string;
    softFill: string;
    textParchment: string;
    textDark: string;
  };
  muscle: {
    base: string;
    light: string;
    dark: string;
    sheen: string;
    fiberLight: string;
    fiberDark: string;
    textParchment: string;
    textDark: string;
  };
  cardiac: {
    base: string;
    light: string;
    dark: string;
    sheen: string;
  };
  nerve: {
    base: string;
    light: string;
    dark: string;
    specular: string;
    textParchment: string;
    textDark: string;
  };
  bone: {
    base: string;
    light: string;
    shadow: string;
    outline: string;
    textParchment: string;
    textDark: string;
  };
  cartilage: {
    base: string;
    light: string;
    shadow: string;
    outline: string;
  };
  ligament: {
    base: string;
    light: string;
    shadow: string;
    outline: string;
  };
  lymph: {
    base: string;
    light: string;
    dark: string;
    specular: string;
  };
  lung: {
    base: string;
    light: string;
    shadow: string;
    outline: string;
    fissure: string;
  };
  liver: {
    base: string;
    light: string;
    dark: string;
  };
  brain: {
    base: string;
    light: string;
    sulcus: string;
    outline: string;
  };
  gland: {
    base: string;
    light: string;
    dark: string;
  };
  fat: {
    base: string;
    light: string;
    dark: string;
  };
}

const BLUE_VESSEL = {
  base: '#1d4ed8',
  light: '#3b82f6',
  dark: '#172554',
  specular: '#dbeafe',
  softFill: 'rgba(29, 78, 216, 0.22)',
  textParchment: '#1e3a8a',
  textDark: '#93c5fd',
};

const RED_VESSEL = {
  base: '#b91c1c',
  light: '#dc2626',
  dark: '#5c0f0f',
  specular: '#fee2e2',
  softFill: 'rgba(185, 28, 28, 0.22)',
  textParchment: '#7f1d1d',
  textDark: '#fca5a5',
};

export function getAnatomyPalette(mode: DiagramColorMode): AnatomyPalette {
  const isCustom = mode === 'custom';
  return {
    mode,
    arteryLabel: isCustom ? 'Blue' : 'Red',
    veinLabel: isCustom ? 'Red' : 'Blue',
    artery: isCustom ? BLUE_VESSEL : RED_VESSEL,
    vein: isCustom ? RED_VESSEL : BLUE_VESSEL,
    muscle: {
      base: '#7a3b20',
      light: '#a45634',
      dark: '#471e0d',
      sheen: '#cfa085',
      fiberLight: '#b96b47',
      fiberDark: '#3d1709',
      textParchment: '#5c2812',
      textDark: '#e2b091',
    },
    cardiac: {
      base: '#6f2e1e',
      light: '#9c4b35',
      dark: '#3d150c',
      sheen: '#c9826c',
    },
    nerve: {
      base: '#ca8a04',
      light: '#facc15',
      dark: '#713f12',
      specular: '#fef9c3',
      textParchment: '#713f12',
      textDark: '#fde047',
    },
    bone: {
      base: '#e8dcc3',
      light: '#faf5e8',
      shadow: '#b8a27a',
      outline: '#7d6844',
      textParchment: '#4a3d27',
      textDark: '#f3ebd8',
    },
    cartilage: {
      base: '#d8e3e8',
      light: '#f4f8fa',
      shadow: '#94aab5',
      outline: '#5f7682',
    },
    ligament: {
      base: '#eee9df',
      light: '#ffffff',
      shadow: '#bfb6a6',
      outline: '#857b6c',
    },
    lymph: {
      base: '#15803d',
      light: '#22c55e',
      dark: '#0f3f22',
      specular: '#bbf7d0',
    },
    lung: {
      base: '#d47f75',
      light: '#ebb3ab',
      shadow: '#9c4e46',
      outline: '#6e302a',
      fissure: '#57221d',
    },
    liver: {
      base: '#6b2d22',
      light: '#8f4335',
      dark: '#421710',
    },
    brain: {
      base: '#dfc2ad',
      light: '#f3e1d3',
      sulcus: '#a67f66',
      outline: '#73533f',
    },
    gland: {
      base: '#c97e73',
      light: '#e6b1a8',
      dark: '#87453c',
    },
    fat: {
      base: '#e0b341',
      light: '#f7dc88',
      dark: '#9e7518',
    },
  };
}

export interface IllustratedPlateInfo {
  src: string;
  title: string;
  caption: string;
  vesselKey: DiagramColorMode;
}

export const ILLUSTRATED_ATLAS_PLATES: Record<string, IllustratedPlateInfo> = {
  heart: {
    src: resolvePublicUrl('/atlas/heart_coronary.jpg'),
    title: 'Painted Anterior Cardiac Plate',
    caption: 'Netter-style watercolor dissection showing striated brown-red cardiac myocardium, epicardial adipose sulci, great vessels, and coronary vasculature.',
    vesselKey: 'standard',
  },
  brachial_plexus: {
    src: resolvePublicUrl('/atlas/brachial_plexus.jpg'),
    title: 'Painted Axilla & Brachial Plexus Plate',
    caption: 'Anterior dissection with warm ivory clavicle & ribs, striated brown scalene/pectoral muscles, golden-yellow C5–T1 nerves, blue artery, and red vein.',
    vesselKey: 'custom',
  },
  femoral_triangle: {
    src: resolvePublicUrl('/atlas/femoral_triangle.jpg'),
    title: 'Painted Femoral Triangle Plate',
    caption: 'Proximal thigh dissection with pearly inguinal ligament, brown striated sartorius & adductor longus, yellow femoral nerve, blue artery, red vein, and green lymph nodes.',
    vesselKey: 'custom',
  },
  lungs: {
    src: resolvePublicUrl('/atlas/lungs_thorax.jpg'),
    title: 'Painted Thoracic & Pulmonary Plate',
    caption: 'Spongy coral-pink lung lobes with bronchial cutaway, hyaline cartilage trachea, blue pulmonary arteries, red pulmonary veins, and striated brown diaphragm.',
    vesselKey: 'custom',
  },
  circle_of_willis: {
    src: resolvePublicUrl('/atlas/circle_of_willis.jpg'),
    title: 'Painted Circle of Willis Plate',
    caption: 'Ventral human brain dissection showing sculpted cerebral gyri, yellow optic chiasm, complete royal-blue arterial polygon, and crimson red basal veins.',
    vesselKey: 'custom',
  },
};

export interface SurfaceColors {
  bgStart: string;
  bgEnd: string;
  cardBg: string;
  cardBorder: string;
  ink: string;
  inkMuted: string;
  halo: string;
  gridMajor: string;
  gridMinor: string;
  divider: string;
}

export function getSurfaceColors(surface: DiagramSurface): SurfaceColors {
  if (surface === 'parchment') {
    return {
      bgStart: '#f8f3e8',
      bgEnd: '#eae0cc',
      cardBg: 'rgba(255, 252, 245, 0.86)',
      cardBorder: '#cbbda2',
      ink: '#241d15',
      inkMuted: '#5b4e3e',
      halo: 'rgba(248, 243, 232, 0.92)',
      gridMajor: '#d9ccb2',
      gridMinor: '#e8dec9',
      divider: '#b8a686',
    };
  }
  return {
    bgStart: '#121926',
    bgEnd: '#090d16',
    cardBg: 'rgba(15, 23, 42, 0.85)',
    cardBorder: '#334155',
    ink: '#f1f5f9',
    inkMuted: '#94a3b8',
    halo: 'rgba(9, 13, 22, 0.92)',
    gridMajor: '#334155',
    gridMinor: '#1e293b',
    divider: '#475569',
  };
}

interface DefsProps {
  p: AnatomyPalette;
  surface: DiagramSurface;
}

export const RealisticAnatomyDefs: React.FC<DefsProps> = ({ p, surface }) => {
  const s = getSurfaceColors(surface);
  const isParch = surface === 'parchment';
  return (
    <defs>
      {/* Canvas Plate Backdrop */}
      <radialGradient id="anatCanvasBg" cx="50%" cy="46%" r="68%">
        <stop offset="0%" stopColor={s.bgStart} />
        <stop offset="100%" stopColor={s.bgEnd} />
      </radialGradient>

      {/* Soft Realistic Drop Shadows */}
      <filter id="anatShadow" x="-12%" y="-12%" width="128%" height="128%">
        <feDropShadow dx="1.5" dy="3" stdDeviation="3" floodColor={isParch ? '#3b2c1a' : '#000000'} floodOpacity={isParch ? 0.24 : 0.55} />
      </filter>
      <filter id="anatShadowSoft" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0.8" dy="1.6" stdDeviation="1.6" floodColor={isParch ? '#3b2c1a' : '#000000'} floodOpacity={isParch ? 0.18 : 0.45} />
      </filter>

      {/* 3D Cylindrical Artery Gradients */}
      <linearGradient id="arteryCylV" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={p.artery.dark} />
        <stop offset="28%" stopColor={p.artery.light} />
        <stop offset="44%" stopColor={p.artery.specular} />
        <stop offset="62%" stopColor={p.artery.base} />
        <stop offset="100%" stopColor={p.artery.dark} />
      </linearGradient>
      <linearGradient id="arteryCylH" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={p.artery.dark} />
        <stop offset="30%" stopColor={p.artery.light} />
        <stop offset="45%" stopColor={p.artery.specular} />
        <stop offset="68%" stopColor={p.artery.base} />
        <stop offset="100%" stopColor={p.artery.dark} />
      </linearGradient>
      <radialGradient id="arterySphere" cx="35%" cy="32%" r="65%">
        <stop offset="0%" stopColor={p.artery.specular} />
        <stop offset="35%" stopColor={p.artery.light} />
        <stop offset="72%" stopColor={p.artery.base} />
        <stop offset="100%" stopColor={p.artery.dark} />
      </radialGradient>

      {/* 3D Cylindrical Vein Gradients */}
      <linearGradient id="veinCylV" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={p.vein.dark} />
        <stop offset="28%" stopColor={p.vein.light} />
        <stop offset="45%" stopColor={p.vein.specular} />
        <stop offset="65%" stopColor={p.vein.base} />
        <stop offset="100%" stopColor={p.vein.dark} />
      </linearGradient>
      <linearGradient id="veinCylH" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={p.vein.dark} />
        <stop offset="30%" stopColor={p.vein.light} />
        <stop offset="45%" stopColor={p.vein.specular} />
        <stop offset="68%" stopColor={p.vein.base} />
        <stop offset="100%" stopColor={p.vein.dark} />
      </linearGradient>
      <radialGradient id="veinCavern" cx="45%" cy="40%" r="62%">
        <stop offset="0%" stopColor={p.vein.light} stopOpacity="0.58" />
        <stop offset="75%" stopColor={p.vein.base} stopOpacity="0.46" />
        <stop offset="100%" stopColor={p.vein.dark} stopOpacity="0.65" />
      </radialGradient>

      {/* Rich Striated Brown Muscle Gradients & Fiber Patterns */}
      <linearGradient id="muscleBellyH" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={p.muscle.dark} />
        <stop offset="28%" stopColor={p.muscle.light} />
        <stop offset="48%" stopColor={p.muscle.sheen} />
        <stop offset="70%" stopColor={p.muscle.base} />
        <stop offset="100%" stopColor={p.muscle.dark} />
      </linearGradient>
      <linearGradient id="muscleBellyV" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={p.muscle.dark} />
        <stop offset="30%" stopColor={p.muscle.light} />
        <stop offset="48%" stopColor={p.muscle.sheen} />
        <stop offset="72%" stopColor={p.muscle.base} />
        <stop offset="100%" stopColor={p.muscle.dark} />
      </linearGradient>
      <linearGradient id="cardiacLV" x1="15%" y1="10%" x2="85%" y2="90%">
        <stop offset="0%" stopColor={p.cardiac.sheen} />
        <stop offset="26%" stopColor={p.cardiac.light} />
        <stop offset="68%" stopColor={p.cardiac.base} />
        <stop offset="100%" stopColor={p.cardiac.dark} />
      </linearGradient>
      <linearGradient id="cardiacRV" x1="10%" y1="15%" x2="90%" y2="85%">
        <stop offset="0%" stopColor={p.cardiac.light} />
        <stop offset="55%" stopColor={p.cardiac.base} />
        <stop offset="100%" stopColor={p.cardiac.dark} />
      </linearGradient>

      {/* Striated Muscle Fiber Overlay Patterns */}
      <pattern id="muscleStriations" width="12" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
        <line x1="0" y1="1.5" x2="12" y2="1.5" stroke={p.muscle.fiberDark} strokeWidth="0.9" strokeOpacity="0.45" />
        <line x1="0" y1="3.8" x2="12" y2="3.8" stroke={p.muscle.fiberLight} strokeWidth="0.7" strokeOpacity="0.38" />
      </pattern>
      <pattern id="muscleStriationsSteep" width="10" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(62)">
        <line x1="0" y1="1.2" x2="10" y2="1.2" stroke={p.muscle.fiberDark} strokeWidth="0.9" strokeOpacity="0.45" />
        <line x1="0" y1="3.4" x2="10" y2="3.4" stroke={p.muscle.fiberLight} strokeWidth="0.65" strokeOpacity="0.38" />
      </pattern>
      <pattern id="muscleStriationsNeg" width="10" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-58)">
        <line x1="0" y1="1.2" x2="10" y2="1.2" stroke={p.muscle.fiberDark} strokeWidth="0.9" strokeOpacity="0.45" />
        <line x1="0" y1="3.4" x2="10" y2="3.4" stroke={p.muscle.fiberLight} strokeWidth="0.65" strokeOpacity="0.38" />
      </pattern>
      <pattern id="muscleStriationsHoriz" width="12" height="4.5" patternUnits="userSpaceOnUse">
        <line x1="0" y1="1.2" x2="12" y2="1.2" stroke={p.muscle.fiberDark} strokeWidth="0.8" strokeOpacity="0.38" />
        <line x1="0" y1="3.0" x2="12" y2="3.0" stroke={p.muscle.fiberLight} strokeWidth="0.6" strokeOpacity="0.34" />
      </pattern>

      {/* Warm Ivory Bone & Hyaline Cartilage Gradients */}
      <linearGradient id="ivoryBoneH" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={p.bone.shadow} />
        <stop offset="28%" stopColor={p.bone.light} />
        <stop offset="60%" stopColor={p.bone.base} />
        <stop offset="100%" stopColor={p.bone.shadow} />
      </linearGradient>
      <linearGradient id="ivoryBoneV" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={p.bone.shadow} />
        <stop offset="32%" stopColor={p.bone.light} />
        <stop offset="68%" stopColor={p.bone.base} />
        <stop offset="100%" stopColor={p.bone.shadow} />
      </linearGradient>
      <radialGradient id="osteonLamella" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={p.bone.shadow} />
        <stop offset="35%" stopColor={p.bone.base} />
        <stop offset="72%" stopColor={p.bone.light} />
        <stop offset="100%" stopColor={p.bone.shadow} />
      </radialGradient>
      <linearGradient id="cartilageGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={p.cartilage.shadow} />
        <stop offset="35%" stopColor={p.cartilage.light} />
        <stop offset="70%" stopColor={p.cartilage.base} />
        <stop offset="100%" stopColor={p.cartilage.shadow} />
      </linearGradient>
      <linearGradient id="ligamentGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={p.ligament.shadow} />
        <stop offset="36%" stopColor={p.ligament.light} />
        <stop offset="70%" stopColor={p.ligament.base} />
        <stop offset="100%" stopColor={p.ligament.shadow} />
      </linearGradient>

      {/* Golden-Yellow Nerve Gradient */}
      <linearGradient id="nerveGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={p.nerve.dark} />
        <stop offset="32%" stopColor={p.nerve.specular} />
        <stop offset="60%" stopColor={p.nerve.light} />
        <stop offset="100%" stopColor={p.nerve.dark} />
      </linearGradient>
      <radialGradient id="nerveNode" cx="35%" cy="32%" r="65%">
        <stop offset="0%" stopColor={p.nerve.specular} />
        <stop offset="45%" stopColor={p.nerve.light} />
        <stop offset="100%" stopColor={p.nerve.dark} />
      </radialGradient>

      {/* Emerald Lymph Node */}
      <radialGradient id="lymphNode" cx="35%" cy="32%" r="68%">
        <stop offset="0%" stopColor={p.lymph.specular} />
        <stop offset="40%" stopColor={p.lymph.light} />
        <stop offset="78%" stopColor={p.lymph.base} />
        <stop offset="100%" stopColor={p.lymph.dark} />
      </radialGradient>

      {/* Organ Parenchyma Gradients & Textures */}
      <radialGradient id="lungParenchymaL" cx="38%" cy="36%" r="68%">
        <stop offset="0%" stopColor={p.lung.light} />
        <stop offset="58%" stopColor={p.lung.base} />
        <stop offset="100%" stopColor={p.lung.shadow} />
      </radialGradient>
      <radialGradient id="lungParenchymaR" cx="62%" cy="36%" r="68%">
        <stop offset="0%" stopColor={p.lung.light} />
        <stop offset="58%" stopColor={p.lung.base} />
        <stop offset="100%" stopColor={p.lung.shadow} />
      </radialGradient>
      <pattern id="lungLobules" width="14" height="14" patternUnits="userSpaceOnUse">
        <path d="M 1 6 L 5 2 L 11 3 L 13 9 L 8 13 L 2 11 Z" fill="none" stroke={p.lung.outline} strokeWidth="0.55" strokeOpacity="0.28" />
        <circle cx="6.5" cy="6.5" r="1.2" fill={p.lung.light} fillOpacity="0.22" />
      </pattern>
      <radialGradient id="brainCortex" cx="48%" cy="44%" r="58%">
        <stop offset="0%" stopColor={p.brain.light} />
        <stop offset="68%" stopColor={p.brain.base} />
        <stop offset="100%" stopColor={p.brain.sulcus} />
      </radialGradient>
      <radialGradient id="glandGrad" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stopColor={p.gland.light} />
        <stop offset="58%" stopColor={p.gland.base} />
        <stop offset="100%" stopColor={p.gland.dark} />
      </radialGradient>
      <linearGradient id="liverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={p.liver.light} />
        <stop offset="55%" stopColor={p.liver.base} />
        <stop offset="100%" stopColor={p.liver.dark} />
      </linearGradient>
      <linearGradient id="renalTissueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={isParch ? '#e8cbb8' : '#3a241c'} />
        <stop offset="40%" stopColor={isParch ? '#d9b096' : '#2f1c16'} />
        <stop offset="43%" stopColor={isParch ? '#c28371' : '#3b1e1c'} />
        <stop offset="100%" stopColor={isParch ? '#8c4b3f' : '#261212'} />
      </linearGradient>

      {/* Clinical ECG Millimeter Graph Paper */}
      <pattern id="ecgMinorGrid" width="8" height="8" patternUnits="userSpaceOnUse">
        <path d="M 8 0 L 0 0 0 8" fill="none" stroke={isParch ? '#f5c2c2' : '#1e293b'} strokeWidth="0.55" />
      </pattern>
      <pattern id="ecgMajorGrid" width="40" height="40" patternUnits="userSpaceOnUse">
        <rect width="40" height="40" fill="url(#ecgMinorGrid)" />
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke={isParch ? '#e58a8a' : '#334155'} strokeWidth="1" />
      </pattern>

      {/* Subtle Bone Trabeculae Pattern */}
      <pattern id="trabeculae" width="12" height="12" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.1" fill={p.bone.shadow} fillOpacity="0.24" />
        <circle cx="9" cy="8" r="1.4" fill={p.bone.shadow} fillOpacity="0.2" />
        <path d="M 0 10 Q 6 6 12 10" fill="none" stroke={p.bone.outline} strokeWidth="0.4" strokeOpacity="0.18" />
      </pattern>
    </defs>
  );
};
