import type { Request, Response } from 'express';
import { runSocraticProfessor, getAiBackendStatus } from '../src/server/socraticEngine.ts';

function applyCors(req: Request, res: Response): boolean {
  const origin = String(req.headers.origin || '');
  if (
    origin &&
    (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) ||
      /^https:\/\/[a-z0-9.-]+\.(github\.io|vercel\.app|onrender\.com|run\.app)$/i.test(origin))
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

export default async function handler(req: Request, res: Response) {
  if (applyCors(req, res)) return;
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, ...getAiBackendStatus() });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST /api/socratic.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const result = await runSocraticProfessor({
      message: body.message,
      contextTopic: body.contextTopic,
      mode: body.mode,
      department: body.department,
      history: body.history
    });
    return res.status(200).json(result);
  } catch (err: any) {
    const status = Number(err?.status || err?.statusCode || 500);
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      error: String(err?.message || 'AI Professor backend error'),
      status
    });
  }
}
