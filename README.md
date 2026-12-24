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

The front end goes on **GitHub Pages** (`https://belemako.github.io/portfolio/`) and the API on **Google Cloud Run**.

### 1. Back end → Cloud Run

One-time setup (needs a Google account with billing linked; usage stays inside the free tier):

```bash
brew install --cask google-cloud-sdk
gcloud auth login
gcloud projects create belema-portfolio-<random-suffix>      # or pick an existing project
gcloud config set project belema-portfolio-<random-suffix>
# Link billing: console.cloud.google.com → Billing → link this project
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
```

Deploy (run from the repo root; re-run this after any server change):

```bash
gcloud run deploy portfolio-api --source . --region us-east1 \
  --allow-unauthenticated --max-instances 1 --memory 512Mi \
  --set-env-vars "CORS_ORIGIN=https://belemako.github.io,OPENAI_BASE_URL=https://api.groq.com/openai/v1,OPENAI_MODEL=openai/gpt-oss-120b,SMTP_HOST=smtp.gmail.com,SMTP_PORT=465,NOTIFY_EMAIL=you@example.com"
```

Then add the secrets in the Cloud Console (Cloud Run → `portfolio-api` → **Edit & deploy new revision** → **Variables & secrets**): `OPENAI_API_KEY`, `SMTP_USER`, `SMTP_PASS`, `ADMIN_PASSWORD`, `SESSION_SECRET`. Never commit them.

The command prints a URL like `https://portfolio-api-xxxxx.us-east1.run.app`; check `<URL>/api/health`.

> Cloud Run's filesystem is temporary: SQLite data (messages, chat logs, views) resets when the instance restarts. Email notifications are the durable record of contact requests. `--max-instances 1` keeps all traffic on one database and caps cost. Set a budget alert under Billing → Budgets & alerts.

### 2. Front end → GitHub Pages

1. Repo **Settings → Pages → Source: GitHub Actions**.
2. Repo **Settings → Secrets and variables → Actions → Variables → New variable**: `VITE_API_URL` = the Cloud Run URL (no trailing slash).
3. Push to `main` (or run the workflow manually under **Actions**). `.github/workflows/deploy-pages.yml` builds `client/` with the right base path and publishes it.

The admin dashboard lives at `https://belemako.github.io/portfolio/admin`.

### Single-server alternative

One Node service can also serve both the API and the built front end: `npm install && npm run build`, then `npm start`.
