# Belema Debela: Portfolio

Full-stack personal portfolio with an AI assistant that answers questions about me and emails me when a visitor wants to get in touch.

**Stack:** React + Vite + Tailwind (client) · Node.js + Express + SQLite (server) · OpenAI-compatible LLM · Nodemailer

## Features

- **AI chat assistant**: streams answers grounded in `server/data/*.json`. When a visitor wants to talk to me, it shows an inline contact form. Works offline with a keyword responder if no API key is set.
- **Email notifications**: every contact form or chat submission emails me (with the chat transcript) and sends the visitor a confirmation.
- **Admin dashboard** at `/admin`: read, mark, and delete messages, browse chat logs, and see visitor analytics.
- Project filtering, search, and "Ask AI about this project" buttons; dark/light theme; resume download.
- Spam protection (honeypot field and rate limits), input validation with Zod, and Helmet security headers.

## Run locally

```bash
npm install
cp server/.env.example server/.env   # then fill in values
npm run dev                          # client on :5173, API on :3001
npm test                             # API tests
```

## Editing content

Everything on the site and everything the chatbot knows comes from two files. Edit them and refresh:

- `server/data/profile.json`: bio, experience, skills, education, contact info
- `server/data/projects.json`: projects (`category` is `ml`, `web`, or `data`; add `links.github` / `links.demo`)

## Configuration (`server/.env`)

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_BASE_URL` | LLM for the chat. Any OpenAI-compatible API works (OpenAI, Groq, OpenRouter…) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Outgoing mail. For Gmail use `smtp.gmail.com`, port `465`, and an [App Password](https://myaccount.google.com/apppasswords) |
| `NOTIFY_EMAIL` | Inbox that receives contact notifications |
| `ADMIN_PASSWORD`, `SESSION_SECRET` | Admin dashboard login |

## Deploy

One Node service serves both the API and the built frontend:

```bash
npm install && npm run build   # build command
npm start                      # start command
```

On hosts like Render or Railway, set the env vars above and attach a persistent disk for `server/data/portfolio.db` (or set `DB_PATH` to a path on the disk) so messages survive redeploys.
