# Ace Media: website concept

One-page bilingual (English / Arabic) sample site. Sample by Zimono, not the official Ace Media website.

- Run locally: `python3 -m http.server 8000`, then open http://localhost:8000
- Plain HTML, CSS and JS: no build step.
- Placeholders to replace: hero video, showreel, portfolio images, client logos, example numbers, package prices, social links.
- AI chat and voice call use the Gemini API. The key is a GitHub secret (GEMINI_API_KEY) injected at deploy time; it is not in this repo. Delete the key in Google AI Studio when the demo is over.
- Payment and contact form run in demo mode (nothing is sent or charged).

## Going live on ace-iq.com (later)
Do NOT add a CNAME file until launch day: once a custom domain is set, the github.io link redirects to it.
1. In the domain's DNS: A records for `@` → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153, and a CNAME for `www` → digitalagentk.github.io
2. Repo Settings → Pages → Custom domain: `ace-iq.com`, then tick "Enforce HTTPS".
3. Remove `<meta name="robots" content="noindex, nofollow">` and the "concept" footer note.
