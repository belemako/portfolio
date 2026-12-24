import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../db.js';
import { getProfile, getProjects } from '../knowledge.js';
import { aiEnabled } from '../services/ai.js';
import { emailEnabled } from '../services/mailer.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ ok: true, ai: aiEnabled ? 'llm' : 'offline', email: emailEnabled });
});

router.get('/profile', (_req, res) => res.json(getProfile()));
router.get('/projects', (_req, res) => res.json(getProjects()));

const viewLimiter = rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: true, legacyHeaders: false });
const viewSchema = z.object({
  path: z.string().max(200).default('/'),
  referrer: z.string().max(500).optional().default(''),
});

router.post('/analytics/view', viewLimiter, (req, res) => {
  const parsed = viewSchema.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload' });
  db.prepare('INSERT INTO page_views (path, referrer) VALUES (?, ?)').run(parsed.data.path, parsed.data.referrer);
  res.status(204).end();
});

export default router;
