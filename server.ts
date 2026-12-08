import express, { Request, Response } from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  handleExplain,
  handlePronunciationFeedback,
  handleThcsAssist,
  handleTranslate,
  handleTts,
  handleVerifyKey,
} from './api/_lib/geminiHandlers';
import { handleVisits } from './api/_lib/visitsHandler';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '10mb' }));

// Shared API routes (mirrored 1:1 with Vercel Serverless Functions under /api/*)
app.all('/api/visits', (req: Request, res: Response) => handleVisits(req, res));
app.all('/api/gemini/verify-key', (req: Request, res: Response) => handleVerifyKey(req, res));
app.all('/api/gemini/translate', (req: Request, res: Response) => handleTranslate(req, res));
app.all('/api/gemini/explain', (req: Request, res: Response) => handleExplain(req, res));
app.all('/api/gemini/tts', (req: Request, res: Response) => handleTts(req, res));
app.all('/api/gemini/pronunciation-feedback', (req: Request, res: Response) =>
  handlePronunciationFeedback(req, res)
);
app.all('/api/gemini/thcs-assist', (req: Request, res: Response) => handleThcsAssist(req, res));

// Setup Vite middleware in dev or static files in production
async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        hmr: disableHmr ? false : undefined,
        watch: disableHmr ? null : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`MATH LEXICON AI server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
