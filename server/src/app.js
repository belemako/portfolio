import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import publicRoutes from './routes/public.js';
import contactRoutes from './routes/contact.js';
import chatRoutes from './routes/chat.js';
import adminRoutes from './routes/admin.js';
import githubRoutes from './routes/github.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(
    helmet({
      contentSecurityPolicy: config.isProd ? undefined : false,
      crossOriginResourcePolicy: { policy: config.corsOrigins.length ? 'cross-origin' : 'same-origin' },
    }),
  );
  app.use(cors(config.corsOrigins.length ? { origin: config.corsOrigins } : undefined));
  app.use(express.json({ limit: '100kb' }));

  app.use('/api', publicRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/github', githubRoutes);
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

  const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url));
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (_req, res) => res.sendFile(`${clientDist}/index.html`));
  }

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.expose ? err.message : 'Something went wrong' });
  });

  return app;
}
