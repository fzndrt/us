import { runScreener, sanitizeSymbols } from '../lib/screenerEngine.js';

interface VercelLikeRequest {
  method?: string;
  query: Record<string, string | string[] | undefined>;
}

interface VercelLikeResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const symbols = sanitizeSymbols(req.query.symbols);
    const bypassCache = req.query.refresh === '1' || req.query.refresh === 'true';

    const data = await runScreener(symbols, { bypassCache });
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
    return res.status(200).json(data);
  } catch (err) {
    console.error('Screener API error:', err);
    return res.status(500).json({ error: 'Failed to load live market data' });
  }
}
