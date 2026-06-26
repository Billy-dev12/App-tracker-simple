import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { serveStatic } from '@hono/node-server/serve-static';
import dotenv from 'dotenv';
import progressRouter from './routes/progress.js';
import cvRouter from './routes/cv.js';

dotenv.config();

const app = new Hono();

// Middleware CORS
app.use('*', cors());

// Middleware Logger sederhana
app.use('*', async (c, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  console.log(`[${c.req.method}] ${c.req.url} - ${c.res.status} (${ms}ms)`);
});

// Route API
app.route('/api/progress', progressRouter);
app.route('/api/cv', cvRouter);

// Home API info
app.get('/api', (c) => {
  return c.json({
    name: "Billy Progress Tracker API",
    version: "1.0.0",
    endpoints: {
      progress: "/api/progress",
      cv: "/api/cv",
      export: "/api/cv/export",
      import: "/api/cv/import"
    }
  });
});

// Serve static files (untuk UI Alpine.js kedepannya)
app.use('/*', serveStatic({ root: './public' }));

const port = parseInt(process.env.PORT || '3000', 10);
console.log(`Server Hono berjalan di http://localhost:${port}`);

serve({
  fetch: app.fetch,
  port
});
