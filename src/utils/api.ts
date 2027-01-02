function normalizeOriginUrl(raw: string): string {
  const cleaned = String(raw || '').trim().replace(/\/+$/, '');
  if (!cleaned) return '';
  if (/^https:\/\/[a-z0-9.-]+(:\d+)?(\/.*)?$/i.test(cleaned) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleaned)) {
    return cleaned;
  }
  return '';
}

function getViteApiBaseUrl(): string {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL) {
      return normalizeOriginUrl(String(import.meta.env.VITE_API_BASE_URL));
    }
  } catch {
    // ignore when import.meta.env is unavailable (e.g., Node tsx runtime)
  }
  return '';
}

function getViteBaseUrl(): string {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) {
      return String(import.meta.env.BASE_URL);
    }
  } catch {
    // ignore when import.meta.env is unavailable
  }
  if (typeof window !== 'undefined' && window.location?.pathname?.startsWith('/MedicStrong-2.0')) {
    return '/MedicStrong-2.0/';
  }
  return '/';
}

export const API_BASE_URL = getViteApiBaseUrl();

export function hasConfiguredRemoteBackend(): boolean {
  return Boolean(API_BASE_URL);
}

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
  const base = getViteBaseUrl().replace(/\/+$/, '');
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
