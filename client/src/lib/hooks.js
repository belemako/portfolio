import { useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import { isDark, toggleTheme } from './ui.js';

export function usePortfolioData() {
  const [state, setState] = useState({ profile: null, projects: [], error: null });
  useEffect(() => {
    Promise.all([api('/profile'), api('/projects')])
      .then(([profile, projects]) => setState({ profile, projects, error: null }))
      .catch((error) => setState((s) => ({ ...s, error })));
  }, []);
  return state;
}

export function useTheme() {
  const [dark, setDark] = useState(isDark);
  useEffect(() => {
    const sync = () => setDark(isDark());
    window.addEventListener('themechange', sync);
    return () => window.removeEventListener('themechange', sync);
  }, []);
  return [dark, toggleTheme];
}

/** Returns a ref and whether the element has scrolled into view (fires once). */
export function useInView(options = { threshold: 0.3 }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(ref.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [ref, inView];
}

/** Adds the `visible` class to `.reveal` elements as they scroll into view. */
export function useReveal(deps = []) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal:not(.visible)');
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.1 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export function useTypewriter(words, { typeMs = 70, deleteMs = 40, pauseMs = 1600 } = {}) {
  const [s, setS] = useState({ i: 0, text: '', deleting: false });
  useEffect(() => {
    if (!words?.length) return;
    const full = words[s.i % words.length];
    let delay = s.deleting ? deleteMs : typeMs;
    let next;
    if (!s.deleting && s.text === full) {
      delay = pauseMs;
      next = { ...s, deleting: true };
    } else if (s.deleting && s.text === '') {
      next = { i: s.i + 1, text: '', deleting: false };
    } else {
      next = { ...s, text: s.deleting ? s.text.slice(0, -1) : full.slice(0, s.text.length + 1) };
    }
    const id = setTimeout(() => setS(next), delay);
    return () => clearTimeout(id);
  }, [s, words, typeMs, deleteMs, pauseMs]);
  return s.text;
}
