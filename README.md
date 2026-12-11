# Ace Media website

Bilingual (English / Arabic) website for Ace Media, with an AI chat assistant, an AI voice assistant and a leads dashboard for the team.

Hosted on **Cloudflare Workers**: one Worker serves the website and the API, with a D1 database for leads.

- Live: https://ace-media.ace-connect.workers.dev (dashboard: `/admin/`)
- Planned address: a subdomain of the Ace Connect hub (ace-connect.com)

| Part | Where |
| --- | --- |
| Website (plain HTML, CSS, JS) | `public/`, bundled into the Worker by `scripts/build-static.mjs` |
| Team dashboard (leads inbox) | `public/admin/` → `/admin/` |
| API: chat, voice relay, leads, dashboard | `functions/api/`, routed by `src/worker.js` |
| Database schema | `migrations/` |
| Cloudflare settings | `wrangler.toml` |
| Automatic deploys on every push | `.github/workflows/deploy.yml` (needs the `CLOUDFLARE_API_TOKEN` repository secret) |

## What the site does

- **Contact form**, **package requests** (Starter / Growth / Premium), **AI chat leads** and **AI voice-call leads** are all saved to the database and appear in the dashboard.
- **Package requests replace online payment for now.** No money is taken on the site. The team confirms the scope and sends the price and payment details. A payment gateway (Whish, ZainCash, Areeba, FIB and so on) can be added once Ace Media has a merchant account.
- **AI chat and voice** go through the site's own server (`/api/chat` and `/api/voice`). The Gemini API key is a Cloudflare secret and never reaches the browser. The assistant's instructions are on the server, so visitors cannot change them.
- **Dashboard** at `/admin/`: one team password; a list of all leads with New / Contacted / Won / Lost status, search, a source filter, internal notes, one-tap call / WhatsApp / email, delete, and CSV export (opens in Excel or Google Sheets).
- **Protection**: per-visitor rate limits on chat, voice calls, forms and login; a hidden bot-trap field on forms; requests from other websites are refused; security headers (CSP and others) in `public/_headers`; the dashboard and API are kept out of search engines.

## Cloudflare setup (done)

The Worker `ace-media`, the D1 database `ace-media` and the secrets `ADMIN_PASSWORD` and `SESSION_SECRET` already exist on the Cloudflare account.

Still to add: the **Gemini key**, so that the AI chat and voice call work. Until it is added, the chat answers with scripted replies and the voice call says the assistant is busy. Add it in Cloudflare → Workers & Pages → ace-media → Settings → Variables and Secrets, as a secret named `GEMINI_API_KEY`. Or add it as a GitHub repository secret with the same name; the next deploy copies it over.

Deploy by hand with `npm run deploy`, after `npx wrangler login`.

**Custom domain**: once ace-connect.com is on Cloudflare, add the subdomain under the Worker's Settings → Domains & Routes.

## Content still needed from Ace Media

These slots are ready and clearly marked in the code:

- Hero background video: `public/index.html`, the `hero-video` block (the comment shows the `<video>` tag to use).
- Showreel: `public/index.html`, the `reel` block (a `<video>` or a YouTube / Vimeo embed; both are allowed by the security headers).
- Portfolio images and titles: `WORK` in `public/app.js`.
- Client logos: `renderLogos()` in `public/app.js`.
- Real figures for the Results section: the `data-to` numbers in `public/index.html`; then remove the "Example figure" badges and note.
- Package contents and prices: `PACKAGES` in `public/app.js` (set `price`, for example `"$500"`, to show a price; left empty it shows "Price on request").
- Social share image (`og:image`): use a full URL on the final domain, for example `https://ace-iq.com/assets/ace-logo.png`.

Put images in `public/assets/`. Videos are too large to bundle into the Worker: host them on YouTube or Vimeo, or in Cloudflare R2.

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars     # then fill in the values
npm run db:migrate:local
npm run dev                         # http://localhost:8788 (dashboard: /admin/)
```

## Privacy

Leads hold personal data (names, phone numbers, emails). Only people with the dashboard password can see them. Delete leads the team no longer needs from the dashboard. If Ace Media wants a privacy notice on the site, add it under the contact form.
