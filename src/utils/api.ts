import { ALL_LAB_STRUCTURES } from '../data/anatomyLabCatalog.ts';
import { INITIAL_SUBJECTS, INITIAL_FLASHCARDS } from '../server/data.ts';

export const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalized}` : normalized;
}

export function resolvePublicUrl(assetPath: string): string {
  if (!assetPath) return assetPath;
  if (
    assetPath.startsWith('http://') ||
    assetPath.startsWith('https://') ||
    assetPath.startsWith('data:') ||
    assetPath.startsWith('blob:')
  ) {
    return assetPath;
  }
  const base = String(import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const clean = assetPath.replace(/^\/+/, '');
  if (base && clean.startsWith(`${base.replace(/^\/+/, '')}/`)) {
    return `/${clean}`;
  }
  return base ? `${base}/${clean}` : `/${clean}`;
}

export function isStaticOnlyHost(): boolean {
  if (typeof window === 'undefined') return false;
  return !API_BASE_URL && window.location.hostname.endsWith('.github.io');
}

export function generateOfflineMedicalReply(params: {
  message: string;
  contextTopic?: string;
  mode?: string;
  department?: string;
}): string {
  const q = `${params.message} ${params.contextTopic || ''}`.toLowerCase();
  const tokens = q
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length >= 3 && !['the', 'and', 'for', 'with', 'that', 'this', 'from', 'step', 'what', 'which', 'how'].includes(t));

  const scoreText = (haystack: string) => {
    const lower = haystack.toLowerCase();
    return tokens.reduce((acc, tok) => (lower.includes(tok) ? acc + 1 : acc), 0);
  };

  const bestStruct = ALL_LAB_STRUCTURES
    .map(s => ({
      s,
      score: scoreText(
        `${s.name} ${s.definition} ${s.location} ${s.clinicalAnatomy} ${s.clinicalCorrelations} ${s.nerveSupply} ${s.bloodSupply}`
      )
    }))
    .sort((a, b) => b.score - a.score)[0];

  const allTopics = INITIAL_SUBJECTS.flatMap(sub =>
    sub.topics.map(t => ({ subjectName: sub.name, topic: t }))
  );

  const bestTopic = allTopics
    .map(item => ({
      ...item,
      score: scoreText(
        `${item.topic.title} ${item.topic.summary} ${(item.topic.keyConcepts || []).map(k => `${k.title} ${k.content}`).join(' ')} ${(item.topic.clinicalCorrelations || []).join(' ')}`
      )
    }))
    .sort((a, b) => b.score - a.score)[0];

  const bestCard = INITIAL_FLASHCARDS
    .map(c => ({
      c,
      score: scoreText(`${c.topicTitle} ${c.front} ${c.back}`)
    }))
    .sort((a, b) => b.score - a.score)[0];

  const lines: string[] = [
    '> **GitHub Pages Static Mode**: Live Gemini AI requires a Node backend (`server.ts` on Render or AI Studio with `GEMINI_API_KEY`). Because GitHub Pages hosts static files only, here is your matching **MedicStrong Curriculum Reference** so you can keep studying:'
  ];

  if (bestStruct && bestStruct.score > 0) {
    const s = bestStruct.s;
    lines.push(
      `### ${s.name} (${s.system.toUpperCase()})`,
      `- **Location & Relations**: ${s.location} Relations: ${s.relations}`,
      s.origin ? `- **Origin**: ${s.origin}` : '',
      s.insertion ? `- **Insertion**: ${s.insertion}` : '',
      `- **Function**: ${s.functionText}`,
      `- **Neurovascular Supply**: ${s.nerveSupply} | ${s.bloodSupply}`,
      `- **Clinical Pearl**: ${s.clinicalCorrelations}`
    );
    if (s.vivaPrompts[0]) {
      lines.push(
        `- **Self-Check Viva**: *${s.vivaPrompts[0].question}*`,
        `  - **Answer**: ${s.vivaPrompts[0].modelAnswer}`
      );
    }
  } else if (bestTopic && bestTopic.score > 0) {
    const t = bestTopic.topic;
    lines.push(
      `### ${t.title} (${bestTopic.subjectName})`,
      t.summary,
      t.keyConcepts && t.keyConcepts[0]
        ? `- **${t.keyConcepts[0].title}**: ${t.keyConcepts[0].content}`
        : '',
      t.clinicalCorrelations && t.clinicalCorrelations[0]
        ? `- **Clinical Correlation**: ${t.clinicalCorrelations[0]}`
        : '',
      t.mnemonics && t.mnemonics.length > 0
        ? `- **High-Yield Mnemonic**: ${t.mnemonics[0].code} — ${t.mnemonics[0].expansion}`
        : ''
    );
  } else if (bestCard && bestCard.score > 0) {
    lines.push(
      `### ${bestCard.c.topicTitle}`,
      `- **Question**: ${bestCard.c.front}`,
      `- **Answer**: ${bestCard.c.back}`
    );
  } else {
    lines.push(
      '### How to enable full Gemini AI on your live site',
      '1. Deploy this repository on **Render** (free Web Service with `GEMINI_API_KEY`), **or** use your **AI Studio** link directly.',
      '2. Alternatively, explore the **Syllabus**, **3D Atlas**, **Flashcards**, and **MBBS Past Exams** tabs—all core study content and 3D models work completely offline on GitHub Pages.'
    );
  }

  return lines.filter(Boolean).join('\n\n');
}
