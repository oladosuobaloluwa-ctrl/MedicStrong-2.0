import type { Request, Response } from 'express';
import { getAiBackendStatus } from '../src/server/socraticEngine.ts';

export default function handler(req: Request, res: Response) {
  const origin = String(req.headers.origin || '');
  if (
    origin &&
    (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) ||
      /^https:\/\/[a-z0-9.-]+\.(github\.io|vercel\.app|onrender\.com|run\.app)$/i.test(origin))
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res.status(200).json({
    ok: true,
    ...getAiBackendStatus()
  });
}
