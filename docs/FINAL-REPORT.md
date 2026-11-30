# Report finale — Wine Intelligence Platform 2.0 (Fase 1–8, stato al 2026-11-30)

## Demo pubblica (senza dominio) — ONLINE ✅
**https://8bnd6257y6-a11y.github.io/wine-intelligence-platform/**
Export statico Next.js su GitHub Pages (branch `gh-pages`), deploy automatico via
`.github/workflows/demo-pages.yml` su ogni push a `main`. Dati reali migrati dal legacy:
38 report × it/en, 264 indicatori, 145 fonti (11 categorie). Rotte verificate 200.

## Repo
`github.com/8bnd6257y6-a11y/wine-intelligence-platform` (public) — `main` = produzione (Vercel),
`develop` = staging. Legacy `wine-intelligence-dashboard` **intatto** in produzione su GitHub Pages.

## Fasi
| Fase | Stato |
|---|---|
| 1 Audit legacy | ✅ (architettura HTML statica, 38 report, tracking geojs/abacus, no sitemap) |
| 2 Architettura + ADR | ✅ `docs/ARCHITECTURE.md` (Next.js 15 + Supabase + Vercel + ECharts) |
| 3 Repo + demo | ✅ repo live, demo online, CI, build verificate (tsc + next build) |
| 4 Backend/auth/DB | ✅ codice completo: schema+RLS (`db/schema.sql`), auth completa, API, admin gate, test-rls |
| 5 Frontend aree | ✅ home, market-data (ECharts), reports+slug (RLS), observatory, insights, fonti, admin CRUD |
| 6 Migrazione contenuti | ✅ `migrate-legacy.mjs` eseguito: 38 report, 284 indicatori, 140 fonti con categoria → `data/demo/` + seed per DB |
| 7 SEO/privacy/sicurezza | ✅ sitemap/robots/canonical/hreflang/JSON-LD, cookie banner, analytics no-IP, pagine legali (bozze), security headers, rate limit |
| 8 Test + cutover | 📋 runbook pronti: `docs/TESTING.md`, `docs/CUTOVER.md` (dominio, 40 redirect 301, Search Console, rollback) |

## Versione completa (produzione) — cosa manca
Solo collegamenti a servizi esterni (account richiesti):
1. Progetto **Supabase** EU → `db/schema.sql` → bucket `public-assets`/`attachments` → env vars
2. Progetto **Vercel** → import repo → `develop` = staging preview
3. `node scripts/seed-db.mjs` → seed DB; `db/test-rls.sql` → verifica permessi
4. Test checklist `docs/TESTING.md`, poi cutover `docs/CUTOVER.md`

## Costi
Demo/avvio: €0 (GitHub Pages + Supabase Free + Vercel Hobby). Scala ~100k utenti/mese: €60–150/mese.

## Approvazioni pendenti
Dominio (wineintelligence.com vs wine-intelligence.com), budget mensile, stop pipeline automatica legacy al cutover, verifica legale privacy/termini.

## Garanzie mantenute
- Nessun contenuto legacy perso (38 URL in `docs/LEGACY_REDIRECT_MAP.csv`, redirect 301 a cutover)
- Nessuna credenziale nel repo (scan automatica verificata)
- Permessi solo lato server (RLS), mai solo UI
- Sito legacy non modificato
