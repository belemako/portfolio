import { useEffect, useState } from 'react';
import { ArrowUpRight, BookMarked, Clock, Star, Users } from 'lucide-react';
import Section from './Section.jsx';
import CountUp from './CountUp.jsx';
import { GitHubIcon } from './icons.jsx';
import { api } from '../lib/api.js';
import { useReveal } from '../lib/hooks.js';
import { timeAgo } from '../lib/ui.js';

const langColors = {
  Python: '#3572A5',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  'Jupyter Notebook': '#DA5B0B',
  HTML: '#e34c26',
  CSS: '#563d7c',
  'C++': '#f34b7d',
  C: '#555555',
  Java: '#b07219',
  MATLAB: '#e16737',
  Processing: '#0096D8',
  'C#': '#178600',
  Handlebars: '#f7931e',
};
const colorFor = (lang) => langColors[lang] ?? '#8b5cf6';

export default function GitHubActivity() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api('/github').then(setData).catch(() => setFailed(true));
  }, []);
  useReveal([data]);

  if (failed) return null;

  const totalLangs = data?.languages.reduce((s, l) => s + l.count, 0) || 1;

  return (
    <Section id="github" eyebrow="04. Open source" title="Live on GitHub">
      {!data ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card h-36 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="reveal grid gap-4 sm:grid-cols-3">
            {[
              { icon: BookMarked, label: 'Public repositories', value: data.publicRepos },
              data.totalStars > 0
                ? { icon: Star, label: 'Stars earned', value: data.totalStars }
                : data.recent[0] && {
                    icon: Clock,
                    label: `since last push · ${data.recent[0].name}`,
                    value: timeAgo(data.recent[0].pushedAt).replace(' ago', ''),
                    plain: true,
                  },
              { icon: Users, label: 'Followers', value: data.followers },
            ]
              .filter(Boolean)
              .map(({ icon: Icon, label, value, plain }) => (
              <div key={label} className="card flex items-center gap-4 p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <Icon size={20} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-zinc-900 dark:text-white">
                    {plain ? value : <CountUp value={String(value)} duration={1000} />}
                  </p>
                  <p className="text-sm text-zinc-500">{label}</p>
                </div>
              </div>
            ))}
          </div>

          {data.languages.length > 0 && (
            <div className="card reveal mt-4 p-5">
              <p className="mb-3 text-sm font-semibold text-zinc-900 dark:text-white">Languages across my repos</p>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                {data.languages.map((l) => (
                  <div key={l.name} style={{ width: `${(l.count / totalLangs) * 100}%`, background: colorFor(l.name) }} title={l.name} />
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
                {data.languages.map((l) => (
                  <span key={l.name} className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: colorFor(l.name) }} />
                    {l.name} <span className="text-zinc-400">{Math.round((l.count / totalLangs) * 100)}%</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.recent.map((repo) => (
              <a key={repo.name} href={repo.url} target="_blank" rel="noreferrer" className="card reveal group flex flex-col p-5 transition hover:-translate-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="flex items-center gap-2 font-semibold text-zinc-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    <GitHubIcon className="h-4 w-4 shrink-0" />
                    <span className="break-all">{repo.name}</span>
                  </p>
                  <ArrowUpRight size={16} className="shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-500" />
                </div>
                <p className="mt-2 line-clamp-2 flex-1 text-sm text-zinc-600 dark:text-zinc-400">{repo.description || 'No description yet.'}</p>
                <div className="mt-4 flex items-center gap-4 text-xs text-zinc-500">
                  {repo.language && (
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: colorFor(repo.language) }} />
                      {repo.language}
                    </span>
                  )}
                  {repo.stars > 0 && (
                    <span className="flex items-center gap-1">
                      <Star size={12} /> {repo.stars}
                    </span>
                  )}
                  <span className="ml-auto flex items-center gap-1">
                    <Clock size={12} /> {timeAgo(repo.pushedAt)}
                  </span>
                </div>
              </a>
            ))}
          </div>

          <div className="reveal mt-6 text-center">
            <a href={data.profileUrl} target="_blank" rel="noreferrer" className="btn-ghost">
              <GitHubIcon className="h-4 w-4" /> See everything on GitHub
            </a>
          </div>
        </>
      )}
    </Section>
  );
}
