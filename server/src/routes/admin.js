import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { db } from '../db.js';
import { config } from '../config.js';
import { checkPassword, issueToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again later.' },
});

router.post('/login', loginLimiter, (req, res) => {
  if (!config.admin.password) return res.status(503).json({ error: 'Admin is disabled: set ADMIN_PASSWORD on the server.' });
  if (!checkPassword(req.body?.password)) return res.status(401).json({ error: 'Incorrect password' });
  res.json({ token: issueToken() });
});

router.use(requireAdmin);

router.get('/stats', (_req, res) => {
  const one = (sql) => db.prepare(sql).get().n;
  res.json({
    messages: one('SELECT COUNT(*) AS n FROM messages'),
    unread: one('SELECT COUNT(*) AS n FROM messages WHERE is_read = 0'),
    chatSessions: one('SELECT COUNT(DISTINCT session_id) AS n FROM chat_logs'),
    chatQuestions: one("SELECT COUNT(*) AS n FROM chat_logs WHERE role = 'user'"),
    views: one('SELECT COUNT(*) AS n FROM page_views'),
    viewsByDay: db
      .prepare(
        `SELECT date(created_at) AS day, COUNT(*) AS count FROM page_views
         WHERE created_at >= datetime('now', '-13 days')
         GROUP BY day ORDER BY day`,
      )
      .all(),
  });
});

router.get('/messages', (_req, res) => {
  const rows = db.prepare('SELECT * FROM messages ORDER BY id DESC LIMIT 200').all();
  res.json(
    rows.map((r) => ({
      ...r,
      is_read: Boolean(r.is_read),
      email_sent: Boolean(r.email_sent),
      transcript: r.transcript ? JSON.parse(r.transcript) : null,
    })),
  );
});

router.patch('/messages/:id', (req, res) => {
  const { changes } = db
    .prepare('UPDATE messages SET is_read = ? WHERE id = ?')
    .run(req.body?.is_read ? 1 : 0, Number(req.params.id));
  if (!changes) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

router.delete('/messages/:id', (req, res) => {
  const { changes } = db.prepare('DELETE FROM messages WHERE id = ?').run(Number(req.params.id));
  if (!changes) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
});

router.get('/chats', (_req, res) => {
  const sessions = db
    .prepare(
      `SELECT session_id, MIN(created_at) AS started_at, MAX(created_at) AS last_at, COUNT(*) AS count
       FROM chat_logs GROUP BY session_id ORDER BY last_at DESC LIMIT 50`,
    )
    .all();
  const msgs = db.prepare('SELECT role, content, created_at FROM chat_logs WHERE session_id = ? ORDER BY id');
  res.json(sessions.map((s) => ({ ...s, messages: msgs.all(s.session_id) })));
});

export default router;
