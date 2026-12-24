import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, CornerDownLeft, Download, FileCode2, Hash, Moon, Search, Sparkles } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from './icons.jsx';
import { asset, openChat } from '../lib/api.js';
import { copyText, scrollToId, toggleTheme } from '../lib/ui.js';

const sections = [
  ['top', 'Home'],
  ['about', 'About'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['github', 'Live on GitHub'],
  ['skills', 'Skills & Education'],
  ['contact', 'Contact'],
];

export const openPalette = () => window.dispatchEvent(new Event('open-palette'));

function focusProject(id) {
  const el = document.getElementById(`project-${id}`);
  if (!el) return scrollToId('projects');
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.classList.remove('flash');
  void el.offsetWidth;
  el.classList.add('flash');
}

export default function CommandPalette({ profile, projects }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);
    addEventListener('keydown', onKey);
    addEventListener('open-palette', onOpen);
    return () => {
      removeEventListener('keydown', onKey);
      removeEventListener('open-palette', onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const items = useMemo(() => {
    const all = [
      ...sections.map(([id, label]) => ({ group: 'Navigate', label, icon: Hash, run: () => scrollToId(id) })),
      ...projects.map((p) => ({
        group: 'Projects',
        label: p.title,
        hint: p.tags.slice(0, 3).join(' · '),
        keywords: p.tags.join(' '),
        icon: FileCode2,
        run: () => focusProject(p.id),
      })),
      { group: 'Actions', label: 'Toggle dark / light mode', icon: Moon, run: () => toggleTheme() },
      { group: 'Actions', label: 'Download resume', icon: Download, run: () => window.open(asset(profile.resumeUrl), '_blank') },
      { group: 'Actions', label: 'Copy email address', hint: profile.contact.email, icon: Copy, run: () => copyText(profile.contact.email, 'Email copied') },
      { group: 'Actions', label: 'Open GitHub', icon: GitHubIcon, run: () => window.open(profile.contact.github, '_blank') },
      { group: 'Actions', label: 'Open LinkedIn', icon: LinkedInIcon, run: () => window.open(profile.contact.linkedin, '_blank') },
    ];
    const q = query.trim().toLowerCase();
    const filtered = q ? all.filter((i) => `${i.label} ${i.hint ?? ''} ${i.keywords ?? ''}`.toLowerCase().includes(q)) : all;
    const ask = {
      group: 'Ask AI',
      label: q ? `Ask the AI: "${query.trim()}"` : 'Chat with my AI assistant',
      icon: Sparkles,
      run: () => openChat(q ? query.trim() : undefined),
    };
    return q ? [...filtered, ask] : [ask, ...filtered];
  }, [query, projects, profile]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (item) => {
    setOpen(false);
    setTimeout(item.run, 50);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (a + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (a - 1 + items.length) % items.length);
    } else if (e.key === 'Enter' && items[active]) {
      e.preventDefault();
      run(items[active]);
    }
  };

  if (!open) return null;

  let lastGroup = null;
  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-zinc-900/40 p-4 pt-[12vh] backdrop-blur-sm" onMouseDown={() => setOpen(false)}>
      <div
        className="pop w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Command palette"
      >
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 dark:border-zinc-800">
          <Search size={18} className="text-zinc-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search sections, projects, actions, or ask the AI…"
            className="h-14 flex-1 bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white"
          />
          <kbd className="rounded-md border border-zinc-200 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:border-zinc-700">ESC</kbd>
        </div>
        <ul ref={listRef} className="max-h-[50vh] overflow-y-auto p-2">
          {items.map((item, i) => {
            const header = item.group !== lastGroup;
            lastGroup = item.group;
            const Icon = item.icon;
            return (
              <li key={`${item.group}-${item.label}`}>
                {header && <p className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">{item.group}</p>}
                <button
                  data-index={i}
                  onMouseMove={() => setActive(i)}
                  onClick={() => run(item)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                    i === active ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" size={16} />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.hint && <span className="hidden truncate text-xs text-zinc-400 sm:block">{item.hint}</span>}
                  {i === active && <CornerDownLeft size={14} className="shrink-0 opacity-60" />}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-4 border-t border-zinc-200 px-4 py-2 text-[11px] text-zinc-400 dark:border-zinc-800">
          <span>↑↓ navigate</span>
          <span>↵ select</span>
          <span className="ml-auto">⌘K / Ctrl K to toggle</span>
        </div>
      </div>
    </div>
  );
}
