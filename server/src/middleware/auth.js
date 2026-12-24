import crypto from 'node:crypto';
import { config } from '../config.js';

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

const sign = (data) => crypto.createHmac('sha256', config.admin.secret).update(data).digest('base64url');
const sha = (s) => crypto.createHash('sha256').update(s).digest();

export function checkPassword(candidate) {
  if (!config.admin.password || typeof candidate !== 'string') return false;
  return crypto.timingSafeEqual(sha(candidate), sha(config.admin.password));
}

export function issueToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function verifyToken(token) {
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return false;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now();
  } catch {
    return false;
  }
}

export function requireAdmin(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token || !verifyToken(token)) return res.status(401).json({ error: 'Unauthorized' });
  next();
}
