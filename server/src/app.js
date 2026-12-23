import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { maskPii } from './pii.js';
import { analyseRequest, compareClientReply, suggestOptionalIdeas } from './gemini.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const analyseSchema = z.object({
  text: z.string().trim().min(20, 'Please enter at least 20 characters.').max(20000, 'Maximum length is 20,000 characters.'),
  projectType: z.enum(['auto', 'web-app', 'brand-design', 'video-editing', 'creator-sponsorship']).optional().default('auto')
});

const replySchema = z.object({
  currentAnalysis: z.object({}).passthrough(),
  replyText: z.string().trim().min(2, 'Please enter the client reply.').max(10000)
});

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  // Basic security headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean((process.env.GEMINI_API_KEY || '').trim());
    res.json({
      ok: true,
      mode: hasKey ? 'ai' : 'quick-check',
      model: hasKey ? (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite') : 'offline-quick-check',
      timestamp: new Date().toISOString()
    });
  });

  app.post('/api/preview-mask', (req, res) => {
    const text = String(req.body?.text || '');
    const { masked, map } = maskPii(text);
    res.json({ masked, maskedCount: map.size });
  });

  app.post('/api/analyse', async (req, res) => {
    const parsed = analyseSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid request' });
    }
    const result = await analyseRequest(parsed.data.text, parsed.data.projectType);
    return res.json(result);
  });

  app.post('/api/compare-reply', async (req, res) => {
    const parsed = replySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid reply' });
    }
    const result = await compareClientReply(parsed.data.currentAnalysis, parsed.data.replyText);
    return res.json(result);
  });

  app.post('/api/suggest', async (req, res) => {
    const currentAnalysis = req.body?.currentAnalysis || {};
    const result = await suggestOptionalIdeas(currentAnalysis);
    return res.json(result);
  });

  // Serve built client in production if present
  const distDir = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}
