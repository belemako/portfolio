import { ArrowRight, Mail, Sparkles } from 'lucide-react';
import { asset, openChat } from '../lib/api.js';
import { useTypewriter } from '../lib/hooks.js';
import { GitHubIcon, LinkedInIcon } from './icons.jsx';

export default function Hero({ profile }) {
  const role = useTypewriter(profile.roles);
  const { contact } = profile;

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-indigo-400/25 blur-3xl dark:bg-indigo-500/20" />
        <div className="absolute top-40 right-0 h-72 w-72 rounded-full bg-emerald-300/25 blur-3xl dark:bg-emerald-400/10" />
        <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-violet-300/20 blur-3xl dark:bg-violet-500/10" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8881_1px,transparent_1px),linear-gradient(to_bottom,#8881_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      </div>

      <div className="mx-auto flex min-h-[92vh] max-w-6xl flex-col-reverse items-center justify-center gap-10 px-5 pt-24 pb-16 sm:px-8 lg:flex-row lg:justify-between">
        <div className="flex-1">
        <p className="reveal mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Open to internships &amp; research
        </p>

        <h1 className="reveal text-5xl font-extrabold tracking-tight text-zinc-900 sm:text-7xl dark:text-white">
          Hi, I'm <span className="gradient-text">{profile.firstName}</span>.
        </h1>
        <p className="reveal mt-4 h-9 font-mono text-xl text-indigo-700/80 sm:text-2xl dark:text-zinc-400">
          {role}
          <span className="caret text-indigo-500">▍</span>
        </p>
        <p className="reveal mt-6 max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">{profile.headline}</p>

        <div className="reveal mt-10 flex flex-wrap gap-3">
          <button onClick={() => openChat()} className="btn-primary">
            <Sparkles size={16} /> Ask my AI assistant
          </button>
          <a href="#projects" className="btn-ghost">
            View projects <ArrowRight size={16} />
          </a>
        </div>

        <div className="reveal mt-10 flex items-center gap-5 text-zinc-500">
          <a href={contact.github} target="_blank" rel="noreferrer" className="hover:text-indigo-500" aria-label="GitHub">
            <GitHubIcon className="h-6 w-6" />
          </a>
          <a href={contact.linkedin} target="_blank" rel="noreferrer" className="hover:text-indigo-500" aria-label="LinkedIn">
            <LinkedInIcon className="h-6 w-6" />
          </a>
          <a href={`mailto:${contact.email}`} className="hover:text-indigo-500" aria-label="Email">
            <Mail className="h-6 w-6" />
          </a>
        </div>
        </div>

        {profile.photo && (
          <div className="reveal relative shrink-0">
            <div className="float relative">
              <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-indigo-500 via-violet-500 to-emerald-400 opacity-30 blur-2xl dark:opacity-40" />
              <div className="spin-slow absolute -inset-1.5 rounded-full bg-[conic-gradient(from_0deg,#6366f1,#8b5cf6,#34d399,#6366f1)] opacity-80" />
              <div className="relative h-56 w-56 overflow-hidden rounded-full border-4 border-paper bg-gradient-to-br from-indigo-200 via-violet-200 to-emerald-100 shadow-2xl sm:h-72 sm:w-72 lg:h-96 lg:w-96 dark:border-zinc-950 dark:from-indigo-500/30 dark:via-violet-500/20 dark:to-emerald-400/30">
                <img src={asset(profile.photo)} alt={`${profile.name}, ${profile.pronouns}`} className="h-full w-full object-cover" />
              </div>
              <div className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-zinc-800 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
                <span>🎓</span> CS @ NYU · {profile.pronouns}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
