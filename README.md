# prompt2invoice

AI invoicing for freelancers and small businesses: describe the work, get the invoice.

This repo is the **frontend** (Next.js 16, React 19, Tailwind). The API — accounts, database,
AI generation, Paddle billing — lives in its own repo:
[PromptToInvoice-Backend](https://github.com/MuhammadAhmad338/PromptToInvoice-Backend).

The browser only talks to this app. Every `/api/*` request is proxied to the API
(`rewrites` in `next.config.ts`), so the session cookie is first-party and plain HTML forms
(checkout, billing portal, team) work without CORS.

## Local setup

1. Start the API (see its README) on http://localhost:4000.
2. Then:

```bash
npm install
cp .env.example .env.local   # BACKEND_URL=http://localhost:4000
npm run dev                  # http://localhost:3000
```

## How it fits together

- `proxy.ts` sends signed-out visitors from `/dashboard`, `/create` and `/account` to `/login`,
  and signed-in visitors past `/login` and `/signup`. The API verifies the session on every call.
- `lib/store.ts` holds profiles and invoices from the API with optimistic updates.
- `lib/api.ts` lets Server Components call the API with the visitor's cookies.
- `lib/plans.ts` and `lib/invoice.ts` are mirrored in the API's `src/shared/`. When you change a
  plan's limits or an invoice field, change both.

## Deploy (Vercel)

Deploy the API first (its README covers Render), then:

1. <https://vercel.com> → **Add New → Project** → import this repo.
2. Add the environment variable `BACKEND_URL=https://<your-api>.onrender.com` (no trailing slash).
   The `/api/*` rewrite is built from it, so redeploy after changing it.
3. Deploy, then set the API's `FRONTEND_URL` to your Vercel domain.
4. In Google Cloud, add `https://<your-domain>` as an authorized JavaScript origin and
   `https://<your-domain>/api/auth/google/callback` as a redirect URI.

### Custom domain (prompt2invoice.com)

The site's public address lives in `lib/site.ts` (canonical URLs, social previews, `robots.txt`, sitemap).

1. Vercel → Project → **Settings → Domains** → add `prompt2invoice.com` and `www.prompt2invoice.com`
   (redirect `www` to the apex).
2. At your registrar, add the DNS records Vercel shows (usually an `A` record `@ → 76.76.21.21`
   and a `CNAME` record `www → cname.vercel-dns.com`).
3. Set the API's `FRONTEND_URL=https://prompt2invoice.com` and redeploy it.
4. In Google Cloud, add `https://prompt2invoice.com` as an authorized JavaScript origin and
   `https://prompt2invoice.com/api/auth/google/callback` as a redirect URI.
5. In Paddle, add `prompt2invoice.com` to your approved checkout domains.

## Blog

Articles live in `content/blog/<slug>.tsx`: each exports `meta` (title, description, date,
keywords, table of contents) and a default component with the article body, built from the
helpers in `components/blog/Prose.tsx`. To publish a new post, add the file and register it in
`lib/blog.ts`; the blog index, sitemap, RSS feed (`/blog/rss.xml`) and structured data update
automatically. Keep each `toc` entry identical to its `<H2>` heading text.
