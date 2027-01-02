function getViteBaseUrl(): string {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) {
      return String(import.meta.env.BASE_URL);
    }
  } catch {
    // ignore when import.meta.env is unavailable
  }
  return '/';
}

export function apiUrl(path: string): string {
  return path.startsWith('/') ? path : `/${path}`;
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
