# Ace Media website

Bilingual (English / Arabic) website for Ace Media, with an AI chat assistant, an AI voice assistant and a leads dashboard for the team.

Hosted on **Cloudflare Pages**: the website, the API (Pages Functions) and the database (D1) all run on Cloudflare.

| Part | Where |
| --- | --- |
| Website (plain HTML, CSS, JS, no build step) | `public/` |
| Team dashboard (leads inbox) | `public/admin/` → `https://<domain>/admin/` |
| API: chat, voice relay, leads, dashboard | `functions/api/` |
| Database schema | `migrations/` |
| Cloudflare settings | `wrangler.toml` |
| Automatic deploys on every push to `main` | `.github/workflows/deploy.yml` |

## What the site does

- **Contact form**, **package requests** (Starter / Growth / Premium), **AI chat leads** and **AI voice-call leads** are all saved to the database and appear in the dashboard.
- **Package requests replace online payment for now.** No money is taken on the site. The team confirms the scope and sends the price and payment details. A payment gateway (Whish, ZainCash, Areeba, FIB and so on) can be added once Ace Media has a merchant account.
- **AI chat and voice** go through the site's own server (`/api/chat` and `/api/voice`). The Gemini API key is a Cloudflare secret and never reaches the browser. The assistant's instructions are on the server, so visitors cannot change them.
- **Dashboard** at `/admin/`: one team password; a list of all leads with New / Contacted / Won / Lost status, search, a source filter, internal notes, one-tap call / WhatsApp / email, delete, and CSV export (opens in Excel or Google Sheets).
- **Protection**: per-visitor rate limits on chat, voice calls, forms and login; a hidden bot-trap field on forms; requests from other websites are refused; security headers (CSP and others) in `public/_headers`; the dashboard and API are kept out of search engines.

## Setting up Cloudflare (once)

You need a Cloudflare account (the free plan is enough) and Node.js 20 or newer.

```bash
npm install
npx wrangler login

# 1. Database: copy the database_id it prints into wrangler.toml
npx wrangler d1 create ace-media
npx wrangler d1 migrations apply ace-media --remote

# 2. Pages project
npx wrangler pages project create ace-media --production-branch main

# 3. Secrets (each command asks for the value)
npx wrangler pages secret put GEMINI_API_KEY --project-name ace-media
npx wrangler pages secret put ADMIN_PASSWORD --project-name ace-media   # the team's dashboard password: long and unique
npx wrangler pages secret put SESSION_SECRET --project-name ace-media   # 64 random characters: openssl rand -hex 32

# 4. First deploy
npm run deploy
```

Then, for automatic deploys from GitHub, add two repository secrets (Settings → Secrets and variables → Actions):

- `CLOUDFLARE_API_TOKEN`: create it in Cloudflare → My Profile → API Tokens with the permissions **Cloudflare Pages: Edit** and **D1: Edit**.
- `CLOUDFLARE_ACCOUNT_ID`: shown on the Cloudflare dashboard home page.

Every push to `main` then applies any new database migrations and deploys.

**Gemini key**: in Google AI Studio / Google Cloud, give the key a budget alert and a usage quota. The key is only used from the server, so you can also restrict it to the Generative Language API.

## Custom domain

Cloudflare → Workers & Pages → ace-media → Custom domains → add `ace-iq.com` (and `www.ace-iq.com`). If the domain's DNS is on Cloudflare it is set up automatically; otherwise Cloudflare shows the CNAME record to add at the registrar. HTTPS is automatic.

The old GitHub Pages copy (digitalagentk.github.io/ace-media-sample) no longer updates. Turn it off in the repository's Settings → Pages.

## Content still needed from Ace Media

These slots are ready and clearly marked in the code:

- Hero background video: `public/index.html`, the `hero-video` block (the comment shows the `<video>` tag to use).
- Showreel: `public/index.html`, the `reel` block (a `<video>` or a YouTube / Vimeo embed; both are allowed by the security headers).
- Portfolio images and titles: `WORK` in `public/app.js`.
- Client logos: `renderLogos()` in `public/app.js`.
- Real figures for the Results section: the `data-to` numbers in `public/index.html`; then remove the "Example figure" badges and note.
- Package contents and prices: `PACKAGES` in `public/app.js` (set `price`, for example `"$500"`, to show a price; left empty it shows "Price on request").
- Social share image (`og:image`): use a full URL on the final domain, for example `https://ace-iq.com/assets/ace-logo.png`.

Put image and video files in `public/assets/`.

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars     # then fill in the values
npm run db:migrate:local
npm run dev                         # http://localhost:8788 (dashboard: /admin/)
```

## Privacy

Leads hold personal data (names, phone numbers, emails). Only people with the dashboard password can see them. Delete leads the team no longer needs from the dashboard. If Ace Media wants a privacy notice on the site, add it under the contact form.
