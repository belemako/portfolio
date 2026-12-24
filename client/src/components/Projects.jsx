import { useMemo, useState } from 'react';
import { ChevronDown, ExternalLink, MessageCircle, Search, Star } from 'lucide-react';
import Section from './Section.jsx';
import { GitHubIcon } from './icons.jsx';
import { openChat } from '../lib/api.js';
import { useReveal } from '../lib/hooks.js';

const categories = [
  { id: 'all', label: 'All' },
  { id: 'ml', label: 'Machine Learning' },
  { id: 'web', label: 'Full-Stack' },
  { id: 'data', label: 'Data' },
];

function ProjectCard({ project }) {
  const [expanded, setExpanded] = useState(false);
  const { github, demo } = project.links ?? {};

  return (
    <article
      id={`project-${project.id}`}
      className="card reveal group flex scroll-mt-28 flex-col p-6 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 dark:hover:border-indigo-500/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-zinc-500">{project.date}</p>
          <h3 className="mt-1 text-lg font-semibold text-zinc-900 group-hover:text-indigo-500 dark:text-white">
            {project.title}
          </h3>
        </div>
        <div className="flex items-center gap-2 text-zinc-500">
          {project.featured && <Star size={16} className="fill-amber-400 text-amber-400" aria-label="Featured" />}
          {github && (
            <a href={github} target="_blank" rel="noreferrer" className="hover:text-indigo-500" aria-label="Source code">
              <GitHubIcon className="h-5 w-5" />
            </a>
          )}
          {demo && (
            <a href={demo} target="_blank" rel="noreferrer" className="hover:text-indigo-500" aria-label="Live demo">
              <ExternalLink size={18} />
            </a>
          )}
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{project.summary}</p>

      {expanded && (
        <ul className="mt-4 space-y-1.5">
          {project.highlights.map((h) => (
            <li key={h} className="flex gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <span className="text-indigo-500">▹</span>
              {h}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.tags.map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 pt-5 text-sm">
        <button onClick={() => setExpanded((e) => !e)} className="inline-flex items-center gap-1 font-medium text-zinc-500 hover:text-indigo-500">
          {expanded ? 'Less' : 'Details'}
          <ChevronDown size={16} className={`transition ${expanded ? 'rotate-180' : ''}`} />
        </button>
        <button
          onClick={() => openChat(`Tell me more about the ${project.title} project.`)}
          className="inline-flex items-center gap-1.5 font-medium text-indigo-500 hover:text-indigo-400"
        >
          <MessageCircle size={15} /> Ask AI
        </button>
      </div>
    </article>
  );
}

export default function Projects({ projects }) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects
      .filter((p) => category === 'all' || p.category === category)
      .filter((p) => !q || [p.title, p.summary, ...p.tags].join(' ').toLowerCase().includes(q))
      .sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [projects, category, query]);

  useReveal([filtered]);

  return (
    <Section id="projects" eyebrow="03. Projects" title="Things I've built">
      <div className="reveal mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                category === c.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'border border-zinc-200 bg-white text-zinc-600 shadow-sm hover:border-indigo-300 hover:text-indigo-600 dark:border-transparent dark:bg-zinc-800 dark:text-zinc-300 dark:shadow-none dark:hover:bg-zinc-700 dark:hover:text-zinc-100'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <label className="relative sm:w-64">
          <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tech or project…" className="input pl-9" />
        </label>
      </div>

      {filtered.length ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <p className="py-12 text-center text-zinc-500">No projects match that search.</p>
      )}
    </Section>
  );
}
