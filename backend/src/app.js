import express from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middlewares/error.middleware.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api', routes, notFound);

// The single-service build serves React here. Docker Compose uses Nginx instead.
const dist = resolve(import.meta.dirname, '../../frontend/dist');
const index = join(dist, 'index.html');
if (existsSync(index)) {
  app.use(express.static(dist));
  app.get('/{*path}', (req, res, next) => {
    if (!req.accepts('html') || req.path.startsWith('/assets/')) return next();
    res.sendFile(index);
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;
