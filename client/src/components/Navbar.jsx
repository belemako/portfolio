import { useEffect, useState } from 'react';
import { Download, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useTheme } from '../lib/hooks.js';
import { openPalette } from './CommandPalette.jsx';

const links = [
  { href: '#about', label: 'About' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#github', label: 'GitHub' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
];

export default function Navbar({ resumeUrl }) {
  const [dark, toggleTheme] = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
      const current = links.findLast(({ href }) => {
        const el = document.querySelector(href);
        return el && el.getBoundingClientRect().top < 140;
      });
      setActive(current?.href ?? '');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition ${
        scrolled
          ? 'border-b border-zinc-200/60 bg-white/75 shadow-sm shadow-zinc-900/5 backdrop-blur-lg dark:border-zinc-800/70 dark:bg-zinc-950/80 dark:shadow-none'
          : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="font-mono text-lg font-bold text-zinc-900 dark:text-white">
          belema<span className="text-indigo-500">.dev</span>
        </a>

        <div className="hidden items-center gap-1 md:flex">
          {links.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:text-indigo-500 ${
                active === href ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={openPalette}
            className="hidden items-center gap-2 rounded-lg border border-zinc-200 bg-white/70 px-2.5 py-1.5 text-xs text-zinc-500 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600 lg:flex dark:border-zinc-700 dark:bg-zinc-900/60 dark:shadow-none dark:hover:border-zinc-600 dark:hover:text-zinc-200"
            aria-label="Open command palette"
          >
            <Search size={14} /> Search
            <kbd className="rounded border border-zinc-200 px-1 font-mono text-[10px] dark:border-zinc-700">⌘K</kbd>
          </button>
          <button
            onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
            className="rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 hover:text-indigo-600 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            aria-label="Toggle theme"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {resumeUrl && (
            <a href={resumeUrl} download className="btn-primary hidden py-2 sm:inline-flex">
              <Download size={16} /> Resume
            </a>
          )}
          <button onClick={() => setOpen((o) => !o)} className="rounded-lg p-2 md:hidden" aria-label="Menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-b border-zinc-200 bg-white px-5 pb-4 md:hidden dark:border-zinc-800 dark:bg-zinc-950">
          {links.map(({ href, label }) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="block py-2.5 font-medium">
              {label}
            </a>
          ))}
          {resumeUrl && (
            <a href={resumeUrl} download className="btn-primary mt-2 w-full">
              <Download size={16} /> Download resume
            </a>
          )}
        </div>
      )}
    </header>
  );
}
