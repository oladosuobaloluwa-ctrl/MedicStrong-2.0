export type QuestionFormat = 'objectives' | 'viva' | 'theory';
export type QuestionToughness = 'moderate' | 'hard' | 'expert';

export const FORMAT_META: Record<
  QuestionFormat,
  {
    id: QuestionFormat;
    label: string;
    shortLabel: string;
    description: string;
    badgeColor: string;
  }
> = {
  objectives: {
    id: 'objectives',
    label: 'Objectives (SBA / MCQ)',
    shortLabel: 'Objectives',
    description: 'Single Best Answer clinical vignettes & rapid multiple-choice questions.',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800'
  },
  viva: {
    id: 'viva',
    label: 'Viva Voce (Oral & Spotter)',
    shortLabel: 'Viva Voce',
    description: 'External examiner oral defense, cadaveric spotters & follow-up probes.',
    badgeColor: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
  },
  theory: {
    id: 'theory',
    label: 'Theory (Structured Essay)',
    shortLabel: 'Theory',
    description: 'Long & short-note MBBS written essays with departmental marking schemes.',
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
  }
};

export const TOUGHNESS_META: Record<
  QuestionToughness,
  {
    id: QuestionToughness;
    label: string;
    shortLabel: string;
    subtitle: string;
  }
> = {
  moderate: {
    id: 'moderate',
    label: 'Foundation (Core MBBS)',
    shortLabel: 'Foundation',
    subtitle: 'High-yield core facts, landmarks, normal values & pathways'
  },
  hard: {
    id: 'hard',
    label: 'Standard (2nd/3rd MBBS)',
    shortLabel: 'Standard',
    subtitle: 'Clinical vignettes, applied relations & exam-board synthesis'
  },
  expert: {
    id: 'expert',
    label: 'Distinction (Honours / Viva)',
    shortLabel: 'Distinction',
    subtitle: 'Examiner traps, surgical hazards & multi-system differentials'
  }
};

// XP awarded per correctly answered / completed question depends on Question Type & Toughness
export const QUESTION_XP_MATRIX: Record<QuestionFormat, Record<QuestionToughness, number>> = {
  objectives: {
    moderate: 10,
    hard: 15,
    expert: 22
  },
  viva: {
    moderate: 18,
    hard: 26,
    expert: 36
  },
  theory: {
    moderate: 28,
    hard: 40,
    expert: 55
  }
};

export function getQuestionXpReward(
  format: QuestionFormat = 'objectives',
  toughness: QuestionToughness = 'hard'
): number {
  const f = QUESTION_XP_MATRIX[format] || QUESTION_XP_MATRIX.objectives;
  return f[toughness] ?? f.hard;
}

export function evaluateTextResponseMatch(
  userText: string,
  acceptedKeywords: string[] = [],
  format: QuestionFormat = 'viva'
): {
  passed: boolean;
  matchedCount: number;
  requiredCount: number;
  coverageRatio: number;
  xpMultiplier: number;
} {
  const clean = (userText || '').trim().toLowerCase();
  if (!clean) {
    return {
      passed: false,
      matchedCount: 0,
      requiredCount: Math.max(1, Math.min(3, acceptedKeywords.length)),
      coverageRatio: 0,
      xpMultiplier: 0
    };
  }

  const normalizedKeywords = acceptedKeywords
    .map(k => k.trim().toLowerCase())
    .filter(k => k.length >= 2);

  if (normalizedKeywords.length === 0) {
    const minLen = format === 'theory' ? 30 : 12;
    const ok = clean.length >= minLen;
    return {
      passed: ok,
      matchedCount: ok ? 1 : 0,
      requiredCount: 1,
      coverageRatio: ok ? 1 : 0,
      xpMultiplier: ok ? 1 : 0
    };
  }

  let matchedCount = 0;
  for (const kw of normalizedKeywords) {
    if (clean.includes(kw)) {
      matchedCount++;
    } else {
      // Check multi-word partial stem tokens (for terms like "lateral pectoral nerve")
      const tokens = kw.split(/[\s,/()-]+/).filter(t => t.length >= 4);
      if (tokens.length >= 2 && tokens.filter(t => clean.includes(t)).length >= Math.ceil(tokens.length * 0.6)) {
        matchedCount++;
      }
    }
  }

  const requiredCount =
    format === 'theory'
      ? Math.max(2, Math.min(3, Math.ceil(normalizedKeywords.length * 0.35)))
      : Math.max(1, Math.min(2, Math.ceil(normalizedKeywords.length * 0.35)));

  const coverageRatio = Math.min(1, matchedCount / Math.max(1, normalizedKeywords.length));

  if (matchedCount >= requiredCount) {
    return {
      passed: true,
      matchedCount,
      requiredCount,
      coverageRatio,
      xpMultiplier: 1
    };
  }

  // Thoughtful partial attempt in Theory/Viva (at least 1 keyword or substantial explanation)
  if ((format === 'theory' && clean.length >= 45 && matchedCount >= 1) || (format === 'viva' && matchedCount >= 1 && clean.length >= 20)) {
    return {
      passed: true,
      matchedCount,
      requiredCount,
      coverageRatio,
      xpMultiplier: 0.6
    };
  }

  return {
    passed: false,
    matchedCount,
    requiredCount,
    coverageRatio,
    xpMultiplier: 0
  };
}
