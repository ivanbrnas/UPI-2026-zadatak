import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import taskRoutes from './routes/tasks.js';

// Gotova (buildana) verzija frontenda. Ako postoji, backend ju posluzuje na istoj adresi,
// pa aplikacija radi na jednoj adresi (npr. http://localhost:4000) i moze se instalirati.
const distDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/dist');

export function createApp() {
  const app = express();
  // Zapis zahtjeva u logs\server.log - da se vidi stize li zahtjev s mobitela/drugog racunala
  app.use((req, res, next) => {
    if (!req.path.startsWith('/assets/') && !req.path.startsWith('/ikone/')) {
      res.on('finish', () => console.log(
        `${new Date().toLocaleString('hr-HR')} ${req.ip} ${req.method} ${req.originalUrl} -> ${res.statusCode} ${res.get('Content-Type') || ''}`
      ));
    }
    next();
  });
  app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
  app.use(express.json());

  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/tasks', taskRoutes);

  // Sprint 2: /api/projects/:id/files, /api/projects/:id/messages, /api/notifications

  if (fs.existsSync(path.join(distDir, 'index.html'))) {
    app.use(express.static(distDir, {
      setHeaders: (res, file) => {
        // sw.js i index.html se ne smiju dugo pamtiti, inace nove verzije ne stizu
        if (/(sw\.js|index\.html|manifest\.webmanifest)$/.test(file)) res.setHeader('Cache-Control', 'no-cache');
      },
    }));
    // Sve ostale stranice (npr. /projekti/5) vracaju aplikaciju, a React odabere ekran
    app.use((req, res, next) => {
      if ((req.method !== 'GET' && req.method !== 'HEAD') || req.path.startsWith('/api')) return next();
      res.setHeader('Cache-Control', 'no-cache');
      res.type('html');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use((req, res) => res.status(404).json({ error: 'Ruta ne postoji.' }));

  // Centralna obrada gresaka (Express 5 sam prosljeduje greske iz async ruta)
  app.use((err, req, res, next) => {
    if (err.code === '22P02') return res.status(400).json({ error: 'Neispravan identifikator.' });
    console.error(err);
    res.status(500).json({ error: 'Greska na posluzitelju.' });
  });
  return app;
}
