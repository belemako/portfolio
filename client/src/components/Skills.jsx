import { BookOpen, Sparkles } from 'lucide-react';
import Section from './Section.jsx';

export default function Skills({ profile }) {
  const edu = profile.education[0];
  return (
    <Section id="skills" eyebrow="05. Skills & Education" title="What I work with">
      <div className="grid gap-5 md:grid-cols-2">
        {Object.entries(profile.skills).map(([group, items]) => (
          <div key={group} className="card reveal p-6">
            <h3 className="mb-4 font-semibold text-zinc-900 dark:text-white">{group}</h3>
            <div className="flex flex-wrap gap-2">
              {items.map((s) => (
                <span key={s} className="chip">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="card reveal mt-5 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-white">
            <BookOpen size={18} className="text-indigo-500" /> {edu.school}: Relevant coursework
          </h3>
          <span className="font-mono text-sm text-zinc-500">Expected {edu.graduation}</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {edu.coursework.map((c) => (
            <span key={c} className="chip">
              {c}
            </span>
          ))}
        </div>
        {edu.ongoing && (
          <p className="mt-4 flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
            <Sparkles size={15} /> Currently: {edu.ongoing}
          </p>
        )}
      </div>
    </Section>
  );
}
