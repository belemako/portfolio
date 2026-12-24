import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bot, Eye, Inbox, Loader2, LogOut, Mail, MailOpen, MessagesSquare, RefreshCw, Trash2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { useTheme } from '../lib/hooks.js';

const TOKEN_KEY = 'admin-token';

function Login({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { token } = await api('/admin/login', { method: 'POST', body: { password } });
      sessionStorage.setItem(TOKEN_KEY, token);
      onLogin(token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-5">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-8">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Admin dashboard</h1>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="input" autoFocus required />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button className="btn-primary w-full" disabled={loading}>
          {loading && <Loader2 size={16} className="animate-spin" />} Sign in
        </button>
        <Link to="/" className="block text-center text-sm text-zinc-500 hover:text-indigo-500">
          ← Back to site
        </Link>
      </form>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-2xl font-bold text-zinc-900 dark:text-white">{value}</p>
        <p className="text-sm text-zinc-500">{label}</p>
      </div>
    </div>
  );
}

function ViewsChart({ data }) {
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - (13 - i));
    const key = d.toISOString().slice(0, 10);
    return { day: key, count: data.find((r) => r.day === key)?.count ?? 0 };
  });
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <div className="card p-5">
      <p className="mb-4 font-semibold text-zinc-900 dark:text-white">Visitors, last 14 days</p>
      <div className="flex h-36 items-end gap-1.5">
        {days.map((d) => (
          <div key={d.day} className="group relative flex h-full flex-1 flex-col justify-end">
            <div className="rounded-t bg-indigo-500/80 transition group-hover:bg-indigo-400" style={{ height: `${(d.count / max) * 100}%`, minHeight: 2 }} />
            <span className="pointer-events-none absolute -top-6 left-1/2 hidden -translate-x-1/2 rounded bg-zinc-900 px-1.5 py-0.5 text-xs whitespace-nowrap text-white group-hover:block">
              {d.day.slice(5)}: {d.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const fmt = (s) => new Date(`${s.replace(' ', 'T')}Z`).toLocaleString();

function MessageItem({ msg, onToggleRead, onDelete }) {
  const [open, setOpen] = useState(false);
  return (
    <li className={`card p-5 ${msg.is_read ? 'opacity-70' : 'border-indigo-500/40'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-zinc-900 dark:text-white">
            {!msg.is_read && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-indigo-500" />}
            {msg.name}{' '}
            <a href={`mailto:${msg.email}`} className="text-sm font-normal text-indigo-500">
              {msg.email}
            </a>
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">
            {fmt(msg.created_at)} · via {msg.source === 'chat' ? 'AI chat' : 'contact form'} · {msg.email_sent ? 'email sent' : 'email not sent'}
          </p>
        </div>
        <div className="flex gap-1">
          <a href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject || 'Your message'}`)}`} className="rounded-lg p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800" title="Reply">
            <Mail size={16} />
          </a>
          <button onClick={() => onToggleRead(msg)} className="rounded-lg p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800" title={msg.is_read ? 'Mark unread' : 'Mark read'}>
            {msg.is_read ? <Inbox size={16} /> : <MailOpen size={16} />}
          </button>
          <button onClick={() => onDelete(msg)} className="rounded-lg p-2 text-red-500 hover:bg-red-500/10" title="Delete">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      {msg.subject && <p className="mt-3 text-sm font-medium">{msg.subject}</p>}
      <p className="mt-2 text-sm whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">{msg.message}</p>
      {msg.transcript?.length > 0 && (
        <div className="mt-3">
          <button onClick={() => setOpen((o) => !o)} className="text-xs font-medium text-indigo-500">
            {open ? 'Hide' : 'Show'} chat transcript ({msg.transcript.length})
          </button>
          {open && <Transcript messages={msg.transcript} />}
        </div>
      )}
    </li>
  );
}

function Transcript({ messages }) {
  return (
    <div className="mt-2 space-y-2 rounded-xl bg-zinc-100 p-3 text-sm dark:bg-zinc-800/60">
      {messages.map((m, i) => (
        <p key={i} className="whitespace-pre-wrap">
          <span className={`font-semibold ${m.role === 'user' ? 'text-indigo-500' : 'text-emerald-500'}`}>{m.role === 'user' ? 'Visitor' : 'AI'}: </span>
          {m.content.replace('[[CONTACT_FORM]]', '').trim()}
        </p>
      ))}
    </div>
  );
}

function Dashboard({ token, onLogout }) {
  const [tab, setTab] = useState('messages');
  const [data, setData] = useState({ stats: null, messages: [], chats: [] });
  const [loading, setLoading] = useState(true);
  const [openChat, setOpenChat] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [stats, messages, chats] = await Promise.all([
        api('/admin/stats', { token }),
        api('/admin/messages', { token }),
        api('/admin/chats', { token }),
      ]);
      setData({ stats, messages, chats });
    } catch (err) {
      if (err.status === 401) onLogout();
    } finally {
      setLoading(false);
    }
  }, [token, onLogout]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleRead = async (msg) => {
    await api(`/admin/messages/${msg.id}`, { method: 'PATCH', token, body: { is_read: !msg.is_read } });
    load();
  };
  const remove = async (msg) => {
    if (!confirm(`Delete message from ${msg.name}?`)) return;
    await api(`/admin/messages/${msg.id}`, { method: 'DELETE', token });
    load();
  };

  const { stats } = data;

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/" className="mb-1 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-indigo-500">
            <ArrowLeft size={14} /> Site
          </Link>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Dashboard</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="btn-ghost py-2" disabled={loading}>
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button onClick={onLogout} className="btn-ghost py-2">
            <LogOut size={15} /> Log out
          </button>
        </div>
      </div>

      {stats && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard icon={Inbox} label={`Messages (${stats.unread} unread)`} value={stats.messages} accent="bg-indigo-500/10 text-indigo-500" />
            <StatCard icon={MessagesSquare} label="Chat sessions" value={stats.chatSessions} accent="bg-violet-500/10 text-violet-500" />
            <StatCard icon={Bot} label="Questions asked" value={stats.chatQuestions} accent="bg-emerald-500/10 text-emerald-500" />
            <StatCard icon={Eye} label="Total visits" value={stats.views} accent="bg-amber-500/10 text-amber-500" />
          </div>
          <div className="mt-4">
            <ViewsChart data={stats.viewsByDay} />
          </div>
        </>
      )}

      <div className="mt-8 mb-4 flex gap-2">
        {[
          ['messages', `Messages (${data.messages.length})`],
          ['chats', `Chat logs (${data.chats.length})`],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === id ? 'bg-indigo-600 text-white' : 'bg-zinc-100 dark:bg-zinc-800'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'messages' &&
        (data.messages.length ? (
          <ul className="space-y-3">
            {data.messages.map((m) => (
              <MessageItem key={m.id} msg={m} onToggleRead={toggleRead} onDelete={remove} />
            ))}
          </ul>
        ) : (
          <p className="py-10 text-center text-zinc-500">No messages yet.</p>
        ))}

      {tab === 'chats' &&
        (data.chats.length ? (
          <ul className="space-y-3">
            {data.chats.map((c) => (
              <li key={c.session_id} className="card p-4">
                <button onClick={() => setOpenChat(openChat === c.session_id ? null : c.session_id)} className="flex w-full items-center justify-between text-left">
                  <span className="text-sm">
                    <span className="font-medium text-zinc-900 dark:text-white">{c.messages.find((m) => m.role === 'user')?.content.slice(0, 80)}</span>
                    <span className="block text-xs text-zinc-500">
                      {fmt(c.last_at)} · {c.count} messages
                    </span>
                  </span>
                </button>
                {openChat === c.session_id && <Transcript messages={c.messages} />}
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-10 text-center text-zinc-500">No chats yet.</p>
        ))}
    </div>
  );
}

export default function Admin() {
  useTheme();
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));
  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }, []);

  return token ? <Dashboard token={token} onLogout={logout} /> : <Login onLogin={setToken} />;
}
