import crypto from 'node:crypto';
import {
  DEFAULT_ALERT_THRESHOLDS,
  runCronScan,
  sanitizeSymbols,
} from '../lib/screenerEngine.ts';

interface VercelLikeRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  query: Record<string, string | string[] | undefined>;
}

interface VercelLikeResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

function timingSafeMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function isAuthorizedCronRequest(req: VercelLikeRequest): boolean {
  const expectedSecret = process.env.CRON_SECRET?.trim();
  if (!expectedSecret) return true;

  const authHeader = req.headers.authorization;
  const authStr = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (authStr && authStr.startsWith('Bearer ')) {
    const token = authStr.slice(7).trim();
    if (timingSafeMatch(token, expectedSecret)) return true;
  }

  const querySecret = req.query.secret;
  const secretStr = Array.isArray(querySecret) ? querySecret[0] : querySecret;
  if (secretStr && timingSafeMatch(secretStr.trim(), expectedSecret)) {
    return true;
  }

  return false;
}

function parseBoundedNumber(
  raw: string | string[] | undefined,
  fallback: number,
  min: number,
  max: number
): number {
  const str = Array.isArray(raw) ? raw[0] : raw;
  if (!str) return fallback;
  const n = Number(str);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method && req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isAuthorizedCronRequest(req)) {
    return res.status(401).json({ error: 'Unauthorized cron request' });
  }

  try {
    const customSymbols = req.query.symbols ? sanitizeSymbols(req.query.symbols) : undefined;
    const notify = req.query.notify !== '0' && req.query.notify !== 'false';
    const forceTest = req.query.forceTest === '1' || req.query.forceTest === 'true';

    const thresholds = {
      rsiOversold: parseBoundedNumber(
        req.query.rsiOversold,
        DEFAULT_ALERT_THRESHOLDS.rsiOversold,
        15,
        55
      ),
      dailyMovePct: parseBoundedNumber(
        req.query.dailyMovePct,
        DEFAULT_ALERT_THRESHOLDS.dailyMovePct,
        1,
        25
      ),
      volumeSpike: parseBoundedNumber(
        req.query.volumeSpike,
        DEFAULT_ALERT_THRESHOLDS.volumeSpike,
        1.1,
        10
      ),
    };

    const result = await runCronScan({
      symbols: customSymbols,
      thresholds,
      notify,
      forceTest,
    });

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(result);
  } catch (err) {
    console.error('Cron API error:', err);
    return res.status(500).json({ error: 'Cron scan failed' });
  }
}
