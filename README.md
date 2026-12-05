# PromptToInvoice

AI invoicing for freelancers and small businesses: describe the work, get the invoice.

| Part | Where | Stack |
| --- | --- | --- |
| Frontend | `/` (this folder) | Next.js 16, React 19, Tailwind |
| API | `backend/` | Express 5, Prisma 7, PostgreSQL |

The browser only talks to Next.js. Next.js proxies every `/api/*` request to the Express API
(`rewrites` in `next.config.ts`), so the session cookie is first-party and plain HTML forms
(checkout, billing portal, team) work without CORS.

## Local setup

Requirements: Node 20+ and PostgreSQL.

```bash
# 1. Frontend
npm install
cp .env.example .env.local

# 2. API
cd backend
npm install                 # also generates the Prisma client
cp .env.example .env        # then fill in DATABASE_URL, JWT_SECRET, an AI key and Stripe keys
createdb promptoinvoice     # or point DATABASE_URL at any Postgres database
npm run db:migrate          # creates the tables
```

Run both, in two terminals:

```bash
cd backend && npm run dev   # API on http://localhost:4000
npm run dev                 # app on http://localhost:3000
```

The API imports `lib/plans.ts` and `lib/invoice.ts` from the frontend so plan limits and the
invoice schema have one definition. Install dependencies in both folders.

## Auth

- Email + password (bcrypt), or Google sign-in.
- Sessions are a signed JWT in an httpOnly `pti_session` cookie (30 days).
- `proxy.ts` sends signed-out visitors away from `/dashboard`, `/create` and `/account`;
  the API checks the session on every request.

**Google sign-in:** create an OAuth client (type "Web application") at
<https://console.cloud.google.com/apis/credentials>, add
`http://localhost:3000/api/auth/google/callback` as an authorized redirect URI, and set
`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` in `backend/.env`.

## Data

Prisma schema: `backend/prisma/schema.prisma` — users, business profiles, invoices, monthly AI
usage, Stripe subscriptions and team seats. After changing it, run `npm run db:migrate` in `backend/`.

Profiles and invoices saved in the browser by earlier versions are imported into the account
automatically the first time the user signs in.

## Stripe

Subscriptions are mirrored into the `Subscription` table at checkout and kept in sync by the webhook:

```bash
stripe listen --forward-to localhost:4000/api/webhooks/stripe
```

Put the printed `whsec_...` secret in `STRIPE_WEBHOOK_SECRET` in `backend/.env`.

## AI

`POST /api/generate` uses the OpenAI-compatible provider in `AIML_*` (e.g. Google Gemini) when
`AIML_API_KEY` is set, otherwise Anthropic (`ANTHROPIC_API_KEY`).
