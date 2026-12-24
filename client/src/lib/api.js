// Empty in local dev (Vite proxies /api); set to the Cloud Run URL for the GitHub Pages build.
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

/** Resolves site-relative asset paths like "/profile.png" against the deploy base path. */
export const asset = (path) => (path?.startsWith('/') ? `${import.meta.env.BASE_URL}${path.slice(1)}` : path);

export async function api(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${API_BASE}/api${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.field = data.field;
    throw err;
  }
  return data;
}

export async function streamChat({ sessionId, messages, onToken, signal }) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, messages }),
    signal,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'The assistant is unavailable right now.');
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onToken(decoder.decode(value, { stream: true }));
  }
}

export const openChat = (question) => window.dispatchEvent(new CustomEvent('open-chat', { detail: { question } }));
