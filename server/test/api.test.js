import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { resetGitHubCache } from '../src/routes/github.js';

const app = createApp();

async function adminToken() {
  const res = await request(app).post('/api/admin/login').send({ password: 'test-password' });
  return res.body.token;
}

describe('public API', () => {
  it('serves profile and projects', async () => {
    const profile = await request(app).get('/api/profile').expect(200);
    expect(profile.body.name).toBe('Belema J. Debela');
    const projects = await request(app).get('/api/projects').expect(200);
    expect(projects.body.length).toBeGreaterThan(0);
  });

  it('records page views', async () => {
    await request(app).post('/api/analytics/view').send({ path: '/' }).expect(204);
  });
});

describe('chat', () => {
  it('streams an offline reply about projects', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ sessionId: 'session-1234', messages: [{ role: 'user', content: 'What projects has he built?' }] })
      .expect(200);
    expect(res.text).toContain('EssayRev');
  });

  it.each(["I'd like to hire him", "I'd like to get in touch with him", "I'd like to hire her", 'Can I talk to Belema?'])(
    'offers the contact form for "%s"',
    async (content) => {
      const res = await request(app)
        .post('/api/chat')
        .send({ sessionId: 'session-1234', messages: [{ role: 'user', content }] })
        .expect(200);
      expect(res.text).toContain('[[CONTACT_FORM]]');
    },
  );

  it('rejects invalid payloads', async () => {
    await request(app).post('/api/chat').send({ messages: [] }).expect(400);
  });
});

describe('contact', () => {
  it('validates input', async () => {
    const res = await request(app).post('/api/contact').send({ name: 'A', email: 'nope', message: 'short' }).expect(400);
    expect(res.body.field).toBe('email');
  });

  it('silently accepts honeypot submissions without storing them', async () => {
    await request(app)
      .post('/api/contact')
      .send({ name: 'Bot', email: 'bot@x.com', message: 'spam spam spam', website: 'http://spam' })
      .expect(201);
    const token = await adminToken();
    const msgs = await request(app).get('/api/admin/messages').set('Authorization', `Bearer ${token}`);
    expect(msgs.body.find((m) => m.name === 'Bot')).toBeUndefined();
  });

  it('stores a message that admins can read, mark, and delete', async () => {
    const created = await request(app)
      .post('/api/contact')
      .send({ name: 'Ada', email: 'ada@example.com', message: 'Hi Belema, let us chat about an internship!' })
      .expect(201);

    const token = await adminToken();
    const auth = { Authorization: `Bearer ${token}` };
    const list = await request(app).get('/api/admin/messages').set(auth).expect(200);
    expect(list.body[0]).toMatchObject({ name: 'Ada', is_read: false });

    await request(app).patch(`/api/admin/messages/${created.body.id}`).set(auth).send({ is_read: true }).expect(200);
    const stats = await request(app).get('/api/admin/stats').set(auth).expect(200);
    expect(stats.body.unread).toBe(0);

    await request(app).delete(`/api/admin/messages/${created.body.id}`).set(auth).expect(204);
  });
});

describe('github', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    resetGitHubCache();
  });

  const json = (body) => ({ ok: true, json: async () => body });

  it('summarizes public repos and caches the result', async () => {
    const fetchMock = vi.fn(async (url) =>
      url.endsWith('/users/belemako')
        ? json({ html_url: 'https://github.com/belemako', public_repos: 3, followers: 7 })
        : json([
            { name: 'Mokiva-AI', fork: false, language: 'Python', stargazers_count: 2, html_url: 'u1', pushed_at: '2026-12-01T00:00:00Z' },
            { name: 'forked', fork: true, language: 'Go', stargazers_count: 50, html_url: 'u2', pushed_at: '2026-11-01T00:00:00Z' },
            { name: 'EssayRev', fork: false, language: 'JavaScript', stargazers_count: 1, html_url: 'u3', pushed_at: '2026-10-01T00:00:00Z' },
          ]),
    );
    vi.stubGlobal('fetch', fetchMock);

    const res = await request(app).get('/api/github').expect(200);
    expect(res.body).toMatchObject({ publicRepos: 3, followers: 7, totalStars: 3 });
    expect(res.body.recent.map((r) => r.name)).toEqual(['Mokiva-AI', 'EssayRev']);

    await request(app).get('/api/github').expect(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('returns 502 when GitHub is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 403 })));
    await request(app).get('/api/github').expect(502);
  });
});

describe('admin auth', () => {
  it('rejects wrong passwords and missing tokens', async () => {
    await request(app).post('/api/admin/login').send({ password: 'wrong' }).expect(401);
    await request(app).get('/api/admin/messages').expect(401);
    await request(app).get('/api/admin/messages').set('Authorization', 'Bearer forged.token').expect(401);
  });
});
