import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cronHandler from './api/cron.ts';
import healthHandler from './api/health.ts';
import screenerHandler from './api/screener.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Mount the exact same handlers used by Vercel /api/* serverless functions
  app.get('/api/health', (req, res) => {
    healthHandler(req, res);
  });

  app.get('/api/screener', async (req, res) => {
    await screenerHandler(
      {
        method: req.method,
        query: req.query as Record<string, string | string[] | undefined>,
      },
      res
    );
  });

  app.all('/api/cron', async (req, res) => {
    await cronHandler(
      {
        method: req.method,
        headers: req.headers,
        query: req.query as Record<string, string | string[] | undefined>,
      },
      res
    );
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian US Stock Screener running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
