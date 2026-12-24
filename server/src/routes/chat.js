import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../db.js';
import { streamReply } from '../services/ai.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 60_000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "You're sending messages quickly. Please wait a moment." },
});

const schema = z.object({
  sessionId: z.string().min(8).max(64),
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(40)
    .refine((m) => m.at(-1)?.role === 'user', 'Last message must be from the user'),
});

const logStmt = db.prepare('INSERT INTO chat_logs (session_id, role, content) VALUES (?, ?, ?)');

router.post('/', limiter, async (req, res) => {
  const parsed = schema.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

  const { sessionId, messages } = parsed.data;
  const history = messages.slice(-12);

  let closed = false;
  res.on('close', () => (closed = true));

  res.set({
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-cache',
    'X-Accel-Buffering': 'no',
  });

  let reply = '';
  try {
    for await (const token of streamReply(history)) {
      if (closed) break;
      reply += token;
      res.write(token);
    }
  } catch (err) {
    console.error('[chat] AI error:', err.message);
    if (!reply) {
      reply = "Sorry, I'm having trouble answering right now. Please try again, or use the contact form to reach Belema directly.";
      res.write(reply);
    }
  }
  res.end();

  logStmt.run(sessionId, 'user', history.at(-1).content);
  if (reply) logStmt.run(sessionId, 'assistant', reply);
});

export default router;
