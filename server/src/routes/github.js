import { Router } from 'express';
import { config } from '../config.js';
import { getProfile, getProjects } from '../knowledge.js';

const router = Router();
const TTL_MS = 60 * 60 * 1000; // unauthenticated GitHub API allows 60 requests/hour
let cache = { at: 0, data: null };

export function resetGitHubCache() {
  cache = { at: 0, data: null };
}

async function gh(path) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'belema-portfolio',
      ...(config.githubToken ? { Authorization: `Bearer ${config.githubToken}` } : {}),
    },
  });
  if (!res.ok) throw new Error(`GitHub ${path} responded ${res.status}`);
  return res.json();
}

router.get('/', async (_req, res) => {
  if (cache.data && Date.now() - cache.at < TTL_MS) return res.json(cache.data);

  const username = new URL(getProfile().contact.github).pathname.split('/').filter(Boolean)[0];
  try {
    const [user, repos] = await Promise.all([gh(`/users/${username}`), gh(`/users/${username}/repos?sort=pushed&per_page=100`)]);
    const own = repos.filter((r) => !r.fork);
    const summaries = Object.fromEntries(
      getProjects()
        .filter((p) => p.links?.github)
        .map((p) => [p.links.github.toLowerCase().replace(/\/$/, ''), p.summary]),
    );

    const langCounts = {};
    for (const r of own) if (r.language) langCounts[r.language] = (langCounts[r.language] || 0) + 1;

    cache = {
      at: Date.now(),
      data: {
        username,
        profileUrl: user.html_url,
        publicRepos: user.public_repos,
        followers: user.followers,
        totalStars: own.reduce((sum, r) => sum + r.stargazers_count, 0),
        languages: Object.entries(langCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([name, count]) => ({ name, count })),
        recent: own.slice(0, 6).map((r) => ({
          name: r.name,
          description: r.description || summaries[r.html_url.toLowerCase()] || null,
          url: r.html_url,
          language: r.language,
          stars: r.stargazers_count,
          pushedAt: r.pushed_at,
        })),
      },
    };
    res.json(cache.data);
  } catch (err) {
    console.error('[github]', err.message);
    if (cache.data) return res.json(cache.data);
    res.status(502).json({ error: 'GitHub data is unavailable right now' });
  }
});

export default router;
