import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { attachOptionalUser } from './auth.js';
import { createDatabase, seedDatabase } from './db.js';
import { createAuthRouter } from './routes/auth.js';
import { createCatalogRouter } from './routes/catalog.js';
import { createUserFeaturesRouter } from './routes/userFeatures.js';
import { createAdminRouter } from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp({ dbPath } = {}) {
  const resolvedDbPath = dbPath || path.resolve(__dirname, '../data/weavora_heritage.sqlite');
  const db = createDatabase(resolvedDbPath);
  seedDatabase(db);

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  app.use(attachOptionalUser(db));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'weavora-heritage-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', createAuthRouter(db));
  app.use('/api/catalog', createCatalogRouter(db));
  app.use('/api', createUserFeaturesRouter(db));
  app.use('/api/admin', createAdminRouter(db));

  // Serve built React client in production if present
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use((err, _req, res, _next) => {
    console.error('[weavora-api]', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return { app, db };
}
