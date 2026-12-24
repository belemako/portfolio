import { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, Loader2, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { streamChat } from '../lib/api.js';
import RichText from './RichText.jsx';
import ContactForm from './ContactForm.jsx';

const CONTACT_TOKEN = '[[CONTACT_FORM]]';
const STORAGE_KEY = 'chat-history';

const greeting = {
  intro: true,
  role: 'assistant',
  content: "Hi! 👋 I'm Belema's AI assistant. Ask me anything about his experience, projects, or skills, or tell me if you'd like to get in touch.",
};

const suggestions = [
  "What's Belema's ML research about?",
  'What did he build at WeGo Ride?',
  'What are his strongest skills?',
  "I'd like to get in touch with him",
];

function getSessionId() {
  let id = sessionStorage.getItem('chat-session');
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem('chat-session', id);
  }
  return id;
}

/** Strips the contact token (and any partially-streamed prefix of it) from display text. */
function parseReply(raw) {
  const showForm = raw.includes(CONTACT_TOKEN);
  const text = raw.replace(CONTACT_TOKEN, '').replace(/\[\[[A-Z_]*\]?$/, '').trim();
  return { text, showForm };
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || [greeting];
    } catch {
      return [greeting];
    }
  });
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const send = useCallback(
    async (text) => {
      const content = text.trim();
      if (!content || busy) return;
      setError('');
      setInput('');
      const history = [...messages, { role: 'user', content }];
      setMessages([...history, { role: 'assistant', content: '' }]);
      setBusy(true);

      const controller = new AbortController();
      abortRef.current = controller;
      try {
        await streamChat({
          sessionId: getSessionId(),
          messages: history.filter((m) => !m.intro && m.content).map(({ role, content }) => ({ role, content })),
          signal: controller.signal,
          onToken: (token) =>
            setMessages((prev) => {
              const next = [...prev];
              next[next.length - 1] = { role: 'assistant', content: next.at(-1).content + token };
              return next;
            }),
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
          setMessages(history);
        }
      } finally {
        setBusy(false);
      }
    },
    [messages, busy],
  );

  useEffect(() => {
    const onOpen = (e) => {
      setOpen(true);
      if (e.detail?.question) send(e.detail.question);
    };
    window.addEventListener('open-chat', onOpen);
    return () => window.removeEventListener('open-chat', onOpen);
  }, [send]);

  const reset = () => {
    abortRef.current?.abort();
    setMessages([greeting]);
    setError('');
    sessionStorage.removeItem('chat-session');
  };

  const transcript = messages
    .filter((m) => !m.intro && m.content)
    .map((m) => ({ role: m.role, content: parseReply(m.content).text }))
    .slice(-20);

  const onlyGreeting = messages.length === 1;

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`fixed right-5 bottom-5 z-50 flex h-14 items-center gap-2 rounded-full bg-indigo-600 px-5 text-white shadow-xl shadow-indigo-600/30 transition hover:scale-105 hover:bg-indigo-500 ${
          open ? 'max-sm:hidden' : ''
        }`}
        aria-label={open ? 'Close chat' : 'Open chat'}
      >
        {open ? <X size={22} /> : <Sparkles size={20} />}
        {!open && <span className="hidden text-sm font-semibold sm:inline">Ask about me</span>}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white sm:inset-auto sm:right-5 sm:bottom-24 sm:h-[min(640px,calc(100vh-8rem))] sm:w-[400px] sm:rounded-2xl sm:border sm:border-zinc-200 sm:shadow-2xl dark:bg-zinc-900 sm:dark:border-zinc-800">
          <div className="flex items-center gap-3 border-b border-zinc-200 bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-white dark:border-zinc-800">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
              <Bot size={20} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold">Belema's AI Assistant</p>
              <p className="text-xs text-white/75">Usually answers instantly</p>
            </div>
            <button onClick={reset} className="rounded-lg p-1.5 hover:bg-white/15" aria-label="Restart chat" title="Restart chat">
              <RotateCcw size={16} />
            </button>
            <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-white/15" aria-label="Close chat">
              <X size={18} />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.map((m, i) => {
              const isLast = i === messages.length - 1;
              if (m.role === 'user') {
                return (
                  <div key={i} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-indigo-600 px-3.5 py-2 text-sm text-white">{m.content}</div>
                  </div>
                );
              }
              const { text, showForm } = parseReply(m.content);
              return (
                <div key={i} className="flex gap-2">
                  <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-500">
                    <Bot size={15} />
                  </div>
                  <div className="max-w-[85%] space-y-3">
                    <div className="rounded-2xl rounded-tl-sm bg-zinc-100 px-3.5 py-2.5 text-sm leading-relaxed text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                      {text ? (
                        <RichText text={text} />
                      ) : (
                        <span className="flex gap-1 py-1">
                          {[0, 150, 300].map((d) => (
                            <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400" style={{ animationDelay: `${d}ms` }} />
                          ))}
                        </span>
                      )}
                    </div>
                    {showForm && !(busy && isLast) && (
                      <div className="rounded-2xl border border-zinc-200 p-3 dark:border-zinc-700">
                        <p className="mb-2 text-xs font-semibold text-zinc-500">Send Belema a message</p>
                        <ContactForm source="chat" transcript={transcript} compact />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {onlyGreeting && (
              <div className="flex flex-wrap gap-2 pl-9">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-full border border-indigo-500/30 px-3 py-1.5 text-left text-xs text-indigo-600 hover:bg-indigo-500/10 dark:text-indigo-400"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {error && <p className="text-center text-xs text-red-500">{error}</p>}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-zinc-200 p-3 dark:border-zinc-800"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Belema…"
              maxLength={2000}
              className="input flex-1 rounded-full"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50"
              aria-label="Send"
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
