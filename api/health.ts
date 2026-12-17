import { getLastCronSnapshot } from '../lib/screenerEngine.ts';

interface VercelLikeRequest {
  method?: string;
}

interface VercelLikeResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

export default function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const lastCron = getLastCronSnapshot();
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    lastCronAt: lastCron?.checkedAt ?? null,
    lastAlertCount: lastCron?.alertCount ?? null,
  });
}
