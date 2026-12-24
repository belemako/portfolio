import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../db.js';
import { sendContactEmails } from '../services/mailer.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages. Please try again in a few minutes.' },
});

const singleLine = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => s.replace(/[\r\n]+/g, ' '));

const schema = z.object({
  name: singleLine(100).pipe(z.string().min(1, 'Please enter your name')),
  email: z.string().trim().email('Please enter a valid email').max(200),
  subject: singleLine(150).optional().default(''),
  message: z.string().trim().min(10, 'Message should be at least 10 characters').max(5000),
  source: z.enum(['form', 'chat']).default('form'),
  transcript: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(4000) }))
    .max(40)
    .optional(),
});

router.post('/', limiter, async (req, res) => {
  // Honeypot field: hidden from humans, so only bots fill it in.
  if (req.body?.website) return res.status(201).json({ ok: true });

  const parsed = schema.safeParse(req.body ?? {});
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return res.status(400).json({ error: issue.message, field: issue.path[0] });
  }

  const msg = parsed.data;
  const { lastInsertRowid: id } = db
    .prepare(
      `INSERT INTO messages (name, email, subject, message, source, transcript)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(msg.name, msg.email, msg.subject, msg.message, msg.source, msg.transcript ? JSON.stringify(msg.transcript) : null);

  let emailSent = false;
  try {
    emailSent = await sendContactEmails(msg);
    if (emailSent) db.prepare('UPDATE messages SET email_sent = 1 WHERE id = ?').run(id);
  } catch (err) {
    console.error('[contact] email failed:', err.message);
  }

  res.status(201).json({ ok: true, id: Number(id), emailSent });
});

export default router;
