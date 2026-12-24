import 'dotenv/config';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const env = process.env;

export const config = {
  port: Number(env.PORT) || 3001,
  isProd: env.NODE_ENV === 'production',
  dbPath: env.DB_PATH || fileURLToPath(new URL('../data/portfolio.db', import.meta.url)),
  // Comma-separated list of front-end origins allowed to call the API, e.g. https://belemako.github.io
  corsOrigins: (env.CORS_ORIGIN || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  githubToken: env.GITHUB_TOKEN || '',

  ai: {
    apiKey: env.OPENAI_API_KEY || '',
    model: env.OPENAI_MODEL || 'gpt-4o-mini',
    baseURL: env.OPENAI_BASE_URL || undefined,
  },
  

  mail: {
    host: env.SMTP_HOST || '',
    port: Number(env.SMTP_PORT) || 465,
    user: env.SMTP_USER || '',
    pass: env.SMTP_PASS || '',
    from: env.MAIL_FROM || env.SMTP_USER || '',
    notifyEmail: env.NOTIFY_EMAIL || '',
    autoReply: env.SEND_AUTO_REPLY !== 'false',
  },

  admin: {
    password: env.ADMIN_PASSWORD || '',
    secret: env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  },
};
