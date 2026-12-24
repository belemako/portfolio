import nodemailer from 'nodemailer';
import { config } from '../config.js';

const { mail } = config;
export const emailEnabled = Boolean(mail.host && mail.notifyEmail);

const transporter = emailEnabled
  ? nodemailer.createTransport({
      host: mail.host,
      port: mail.port,
      secure: mail.port === 465,
      auth: mail.user ? { user: mail.user, pass: mail.pass } : undefined,
    })
  : null;

const escapeHtml = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const nl2br = (s) => escapeHtml(s).replace(/\n/g, '<br>');

function renderTranscript(transcript) {
  if (!transcript?.length) return { text: '', html: '' };
  const text = transcript.map((m) => `${m.role === 'user' ? 'Visitor' : 'AI'}: ${m.content}`).join('\n\n');
  const html = transcript
    .map(
      (m) =>
        `<p style="margin:6px 0"><strong>${m.role === 'user' ? 'Visitor' : 'AI'}:</strong> ${nl2br(m.content)}</p>`,
    )
    .join('');
  return {
    text: `\n\n--- Chat transcript ---\n${text}`,
    html: `<h3 style="margin-top:24px">Chat transcript</h3><div style="background:#f4f4f5;padding:12px;border-radius:8px">${html}</div>`,
  };
}

/** Emails the site owner about a new message and optionally confirms receipt to the visitor. */
export async function sendContactEmails(msg) {
  if (!transporter) {
    console.log('[mailer] SMTP not configured, skipping email. Message:', {
      from: `${msg.name} <${msg.email}>`,
      subject: msg.subject,
    });
    return false;
  }

  const transcript = renderTranscript(msg.transcript);
  const subject = msg.subject || (msg.source === 'chat' ? 'Contact request via AI chat' : 'New message');

  await transporter.sendMail({
    from: `"Portfolio" <${mail.from}>`,
    to: mail.notifyEmail,
    replyTo: `"${msg.name}" <${msg.email}>`,
    subject: `[Portfolio] ${subject} from ${msg.name}`,
    text: `${msg.name} <${msg.email}> wants to get in touch (via ${msg.source}).\n\n${msg.message}${transcript.text}`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:600px">
      <h2 style="margin:0 0 8px">Someone wants to talk to you 👋</h2>
      <p><strong>${escapeHtml(msg.name)}</strong> &lt;<a href="mailto:${escapeHtml(msg.email)}">${escapeHtml(msg.email)}</a>&gt; via ${msg.source === 'chat' ? 'the AI chat' : 'the contact form'}</p>
      ${msg.subject ? `<p><strong>Subject:</strong> ${escapeHtml(msg.subject)}</p>` : ''}
      <div style="border-left:3px solid #6366f1;padding:8px 12px;margin:16px 0">${nl2br(msg.message)}</div>
      ${transcript.html}
      <p style="color:#71717a;font-size:12px;margin-top:24px">Hit reply to respond directly.</p>
    </div>`,
  });

  if (mail.autoReply) {
    await transporter
      .sendMail({
        from: `"Belema Debela" <${mail.from}>`,
        to: msg.email,
        subject: 'Thanks for reaching out!',
        text: `Hi ${msg.name},\n\nThanks for your message! I've received it and will get back to you soon.\n\nBest,\nBelema`,
      })
      .catch((err) => console.error('[mailer] auto-reply failed:', err.message));
  }

  return true;
}
