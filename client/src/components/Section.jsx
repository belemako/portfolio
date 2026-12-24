export default function Section({ id, eyebrow, title, children, className = '' }) {
  return (
    <section id={id} className={`mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 ${className}`}>
      <div className="reveal mb-10">
        <p className="mb-2 font-mono text-sm text-indigo-500">{eyebrow}</p>
        <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-white">{title}</h2>
      </div>
      {children}
    </section>
  );
}
