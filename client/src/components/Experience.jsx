import { Briefcase, FlaskConical, Users } from 'lucide-react';
import Section from './Section.jsx';

const typeIcon = { research: FlaskConical, work: Briefcase, leadership: Users };

export default function Experience({ experience }) {
  return (
    <Section id="experience" eyebrow="02. Experience" title="Where I've worked">
      <ol className="relative space-y-8 border-l border-zinc-200 pl-8 dark:border-zinc-800">
        {experience.map((job) => {
          const Icon = typeIcon[job.type] ?? Briefcase;
          return (
            <li key={`${job.role}-${job.start}`} className="reveal relative">
              <span className="absolute top-5 -left-[49px] flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-indigo-500 dark:border-zinc-700 dark:bg-zinc-900">
                <Icon size={15} />
              </span>
              <div className="card p-6 transition hover:border-indigo-500/40">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">{job.role}</h3>
                  <span className="font-mono text-sm text-zinc-500">
                    {job.start} – {job.end}
                  </span>
                </div>
                {(job.organization || job.location) && (
                  <p className="mt-1 text-sm font-medium text-indigo-500">
                    {[job.organization, job.location].filter(Boolean).join(' · ')}
                  </p>
                )}
                <ul className="mt-4 space-y-2">
                  {job.highlights.map((h) => (
                    <li key={h} className="flex gap-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
