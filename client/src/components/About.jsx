import { GraduationCap, Languages, Target } from 'lucide-react';
import Section from './Section.jsx';
import CountUp from './CountUp.jsx';

export default function About({ profile }) {
  const edu = profile.education[0];
  const facts = [
    { icon: GraduationCap, label: 'Education', value: `${edu.school} · ${edu.degree}, ${edu.minor} minor · ${edu.graduation}` },
    { icon: Target, label: 'Looking for', value: profile.lookingFor },
    { icon: Languages, label: 'Languages', value: profile.skills['Spoken Languages']?.join(' · ') },
  ];

  return (
    <Section id="about" eyebrow="01. About" title="A little about me">
      <div className="grid gap-10 lg:grid-cols-5">
        <div className="reveal space-y-4 text-lg leading-relaxed text-zinc-600 lg:col-span-3 dark:text-zinc-400">
          {profile.bio.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="reveal space-y-3 lg:col-span-2">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="card flex gap-4 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                <Icon size={20} />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">{label}</p>
                <p className="mt-0.5 text-sm text-zinc-800 dark:text-zinc-200">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
        {profile.stats.map((s) => (
          <div key={s.label} className="card reveal p-5 text-center">
            <p className="gradient-text text-3xl font-extrabold">
              <CountUp value={s.value} />
            </p>
            <p className="mt-1 text-sm text-zinc-500">{s.label}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
