import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import inspiraRoutes from './server/routes/inspiraRoutes';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);

  // Security headers compatible with AI Studio iframe preview
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // 12 MB JSON limit to accommodate base64-encoded user photos (up to 8 MB binary)
  app.use(express.json({ limit: '12mb' }));

  // Mount INSPIRA AI backend endpoints
  app.use('/api/inspira', inspiraRoutes);

  // Explicit 404 JSON for unknown /api routes
  app.use('/api', (_req, res) => {
    res.status(404).json({
      errorCode: 'NOT_FOUND',
      message: 'Endpoint API tidak ditemukan.',
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`INSPIRA AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start INSPIRA AI server:', err);
  process.exit(1);
});
