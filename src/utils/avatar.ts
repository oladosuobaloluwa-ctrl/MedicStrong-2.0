const PALETTE_PAIRS = [
  { bg: '#1D4ED8', fg: '#FFFFFF' }, // Royal Blue
  { bg: '#0F172A', fg: '#F8FAFC' }, // Deep Navy
  { bg: '#2563EB', fg: '#FFFFFF' }, // Clinical Cobalt
  { bg: '#1E3A8A', fg: '#EFF6FF' }, // Midnight Blue
  { bg: '#334155', fg: '#F8FAFC' }, // Slate Ink
  { bg: '#0284C7', fg: '#FFFFFF' }, // Cerulean Crest
];

export function getInitials(name?: string): string {
  const clean = (name || 'Medical Scholar').trim();
  if (!clean) return 'MS';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function createInitialsAvatarUri(name?: string): string {
  const clean = (name || 'Medical Scholar').trim();
  const initials = getInitials(clean);
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  const palette = PALETTE_PAIRS[hash % PALETTE_PAIRS.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="${palette.bg}"/><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" fill="${palette.fg}" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="44" font-weight="700" letter-spacing="1">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_AVATAR_PRESETS: Array<{ url: string; label: string }> = [
  { url: createInitialsAvatarUri('Dr. Amara Okafor'), label: 'Royal Crest' },
  { url: createInitialsAvatarUri('Clinical Scholar'), label: 'Navy Crest' },
  { url: createInitialsAvatarUri('Anatomy Fellow'), label: 'Cobalt Crest' },
  { url: createInitialsAvatarUri('Ward Resident'), label: 'Midnight Crest' },
  { url: createInitialsAvatarUri('Preclinical Pro'), label: 'Slate Crest' },
  { url: createInitialsAvatarUri('Lab Researcher'), label: 'Cerulean Crest' },
];

export function resolveSafeAvatar(avatar?: string | null, name?: string): string {
  if (
    !avatar ||
    avatar.includes('images.unsplash.com') ||
    avatar.includes('picsum.photos') ||
    avatar.includes('dicebear.com')
  ) {
    return createInitialsAvatarUri(name);
  }
  return avatar;
}
