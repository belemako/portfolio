import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Hero from '../components/Hero.jsx';
import About from '../components/About.jsx';
import Experience from '../components/Experience.jsx';
import Projects from '../components/Projects.jsx';
import GitHubActivity from '../components/GitHubActivity.jsx';
import Skills from '../components/Skills.jsx';
import Contact from '../components/Contact.jsx';
import Footer from '../components/Footer.jsx';
import ChatWidget from '../components/ChatWidget.jsx';
import CommandPalette from '../components/CommandPalette.jsx';
import { ScrollProgress, Toaster } from '../components/ScrollExtras.jsx';
import { api, asset } from '../lib/api.js';
import { usePortfolioData, useReveal } from '../lib/hooks.js';

function useCardSpotlight() {
  useEffect(() => {
    const onMove = (e) => {
      const card = e.target.closest?.('.card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };
    addEventListener('pointermove', onMove, { passive: true });
    return () => removeEventListener('pointermove', onMove);
  }, []);
}

export default function Home() {
  const { profile, projects, error } = usePortfolioData();
  useReveal([profile]);
  useCardSpotlight();

  useEffect(() => {
    if (sessionStorage.getItem('viewed')) return;
    sessionStorage.setItem('viewed', '1');
    api('/analytics/view', { method: 'POST', body: { path: location.pathname, referrer: document.referrer } }).catch(() => {});
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 p-6 text-center">
        <p className="text-lg font-semibold">Couldn't load the portfolio.</p>
        <p className="text-sm text-zinc-500">Make sure the API server is running ({error.message}).</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  return (
    <>
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/3 -left-40 h-[28rem] w-[28rem] rounded-full bg-indigo-300/20 blur-3xl dark:bg-indigo-600/10" />
        <div className="absolute -right-40 bottom-0 h-[32rem] w-[32rem] rounded-full bg-emerald-200/25 blur-3xl dark:bg-emerald-500/5" />
      </div>
      <ScrollProgress />
      <Toaster />
      <Navbar resumeUrl={asset(profile.resumeUrl)} />
      <main>
        <Hero profile={profile} />
        <About profile={profile} />
        <Experience experience={profile.experience} />
        <Projects projects={projects} />
        <GitHubActivity />
        <Skills profile={profile} />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} />
      <ChatWidget />
      <CommandPalette profile={profile} projects={projects} />
    </>
  );
}
