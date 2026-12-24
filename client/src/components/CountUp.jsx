import { useEffect, useState } from 'react';
import { useInView } from '../lib/hooks.js';

/** Animates the numeric part of strings like "99.27%", "5+", or "~30%" once visible. */
export default function CountUp({ value, duration = 1400 }) {
  const match = String(value).match(/^(\D*)([\d.]+)(.*)$/);
  const [ref, inView] = useInView({ threshold: 0.5 });
  const [n, setN] = useState(0);

  const target = match ? parseFloat(match[2]) : 0;
  const decimals = match?.[2].split('.')[1]?.length ?? 0;

  useEffect(() => {
    if (!inView || !match) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(target);
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setN(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, target, duration]);

  if (!match) return <span>{value}</span>;
  return (
    <span ref={ref} className="tabular-nums">
      {match[1]}
      {n.toFixed(decimals)}
      {match[3]}
    </span>
  );
}
