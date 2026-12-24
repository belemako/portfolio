import { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { api } from '../lib/api.js';

const empty = { name: '', email: '', subject: '', message: '', website: '' };

export default function ContactForm({ source = 'form', transcript, compact = false, defaultMessage = '' }) {
  const [form, setForm] = useState({ ...empty, message: defaultMessage });
  const [status, setStatus] = useState({ state: 'idle' });

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setStatus({ state: 'sending' });
    try {
      await api('/contact', { method: 'POST', body: { ...form, source, transcript } });
      setStatus({ state: 'sent' });
      setForm(empty);
    } catch (err) {
      setStatus({ state: 'error', message: err.message, field: err.field });
    }
  }

  if (status.state === 'sent') {
    return (
      <div className={`flex flex-col items-center text-center ${compact ? 'py-3' : 'card py-12'}`}>
        <CheckCircle2 className="text-emerald-500" size={compact ? 28 : 40} />
        <p className="mt-3 font-semibold text-zinc-900 dark:text-white">Message sent!</p>
        <p className="mt-1 text-sm text-zinc-500">Belema has been notified and will get back to you soon.</p>
        {!compact && (
          <button onClick={() => setStatus({ state: 'idle' })} className="mt-4 text-sm font-medium text-indigo-500">
            Send another
          </button>
        )}
      </div>
    );
  }

  const fieldClass = (name) => `input ${status.field === name ? 'border-red-500 focus:border-red-500' : ''}`;

  return (
    <form onSubmit={submit} className={compact ? 'space-y-2' : 'card space-y-4 p-6'}>
      <div className={compact ? 'space-y-2' : 'grid gap-4 sm:grid-cols-2'}>
        <input name="name" value={form.name} onChange={update} placeholder="Your name" required maxLength={100} className={fieldClass('name')} />
        <input name="email" type="email" value={form.email} onChange={update} placeholder="you@company.com" required maxLength={200} className={fieldClass('email')} />
      </div>
      {!compact && (
        <input name="subject" value={form.subject} onChange={update} placeholder="Subject (optional)" maxLength={150} className={fieldClass('subject')} />
      )}
      <textarea
        name="message"
        value={form.message}
        onChange={update}
        placeholder={compact ? 'What would you like to talk about?' : "Tell me about the opportunity, project, or question you have…"}
        required
        minLength={10}
        maxLength={5000}
        rows={compact ? 3 : 6}
        className={`${fieldClass('message')} resize-none`}
      />
      <input
        name="website"
        value={form.website}
        onChange={update}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      {status.state === 'error' && <p className="text-sm text-red-500">{status.message}</p>}
      <button type="submit" disabled={status.state === 'sending'} className={`btn-primary ${compact ? 'w-full py-2' : 'w-full sm:w-auto'}`}>
        {status.state === 'sending' ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        {status.state === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
