# Wine Intelligence Platform 2.0

Evoluzione di [wine-intelligence-dashboard](https://8bnd6257y6-a11y.github.io/wine-intelligence-dashboard/)
(GitHub Pages statico) in una piattaforma professionale di Wine Market Intelligence:
Next.js 15 (App Router) + Supabase (PostgreSQL + Auth + Storage + RLS) + Vercel, grafici Apache ECharts.

## Stato

Fase 2/3 completata (architettura + scaffold + staging) e **Fase 4 codificata** (auth completa, API, RLS, admin gate, newsletter double opt-in, SEO dinamico). Vedi `docs/ARCHITECTURE.md`, `docs/STAGING.md`, `docs/ROADMAP.md`.
Il sito legacy resta in produzione, intatto, su GitHub Pages.

Per creare il repository privato e pushare: `./SETUP-REPO.sh` (richiede `gh auth login`).

## Setup locale

```bash
cp .env.example .env.local   # compilare con i valori Supabase
npm install
npm run dev
```

## Struttura

```
app/[locale]/        pagine (it/en): home, market-data, reports, observatory, insights, fonti, auth, admin
components/          design system (token dal sito legacy)
lib/supabase/        client browser / server / middleware
db/schema.sql        schema PostgreSQL + RLS + ruoli
docs/                ARCHITECTURE.md, STAGING.md, ROADMAP.md, LEGACY_REDIRECT_MAP.csv
scripts/             migrate-legacy.mjs (contenuti legacy → DB), generate-legacy-redirects.mjs
```

## Regole

- Nessuna credenziale nel codice: solo variabili d'ambiente (vedi `.env.example`).
- I contenuti riservati sono protetti da RLS lato server, non solo nascosti nell'UI.
- Gli URL legacy (`reports/YYYY-MM-DD.html`) vanno preservati con redirect 301 (vedi `docs/LEGACY_REDIRECT_MAP.csv`).
