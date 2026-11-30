# Roadmap — Wine Intelligence Platform 2.0

## Fase 1 — Audit ✅ (completata)
Analisi completa del legacy: stack HTML statico, 38 report, archivio indicatori (~254 righe),
145 fonti, tracking terze parti (geojs/abacus), nessun sitemap/robots/canonical.

## Fase 2 — Architettura ✅ (questo documento + ADR)
Stack: Next.js 15 + Supabase + Vercel + ECharts. Schema DB + RLS in `db/schema.sql`.

## Fase 3 — Repo + demo pubblica ✅ / ⏳ staging completo da eseguire
- **DEMO PUBBLICA (senza dominio)**: https://8bnd6257y6-a11y.github.io/wine-intelligence-platform/ — export statico su GitHub Pages (branch `gh-pages`, workflow `.github/workflows/demo-pages.yml` su push a `main`), dati migrati baked-in: 38 report × it/en, 264 indicatori, 145 fonti. Verificata: tutte le rotte 200, contenuti presenti.
- [x] Repository privato `8bnd6257y6-a11y/wine-intelligence-platform` (main + develop, sync `be5474c9`)
- [x] Scaffold Next.js (pagine A–E, auth, admin gate, i18n, middleware) — **typecheck + `next build` verdi** (Node 22, next 15.5.29, react 19.3.1)
- [x] Schema SQL + RLS + ruoli + `db/test-rls.sql`
- [x] Mappa redirect 40 URL legacy + `migrate-legacy.mjs` **eseguito e verificato**: 38 report, 283 indicatori, 147 fonti in `scripts/out/`
- [x] CI GitHub Actions (`.github/workflows/ci.yml`: typecheck + build su PR)
- [ ] Eseguire `docs/STAGING.md` (servono progetto Supabase + progetto Vercel dell'account)
- [ ] Collegare Vercel al repo: `develop` → preview staging, `main` → production (dominio in Fase 8)

## Fase 4 — Backend, DB e autenticazione 🛠 (codice pronto, da collegare a Supabase reale)
- [x] Auth completa nel codice: registrazione + verifica email (`/api/auth/callback`), reset/update password, logout, eliminazione account GDPR (`/api/account/delete` con audit log)
- [x] Route handler: `/api/auth/*`, `/api/account/delete`, `/api/newsletter/subscribe|confirm` (double opt-in + rate limit 5/min/IP), `/api/health`
- [x] Admin client service-role (`lib/supabase/admin.ts`, solo server) + `lib/roles.ts` per check lato server
- [x] Schema + RLS (`db/schema.sql`) + test (`db/test-rls.sql`)
- [ ] Progetto Supabase reale + `schema.sql` + bucket storage (runbook STAGING.md)
- [ ] Esecuzione test RLS su staging (anon vs registered vs premium vs admin)

## Fase 5 — Frontend aree funzionali ✅ (codice completo, build verde)
- [x] Home con ultimi report da DB, AdSlot, newsletter form
- [x] `/market-data` da `indicators` con grafico ECharts + filtri per indicatore/Paese
- [x] `/reports` (ricerca) + `/reports/[slug]` da DB con RLS (404 se tier insufficiente), blocchi, JSON-LD, AdSlot
- [x] `/observatory` confronto fino a 4 indicatori per Paese (client, dati già filtrati server-side)
- [x] `/fonti` da tabella `sources` per categoria
- [x] Admin: dashboard + users (cambio ruolo) + reports (stato) + ads (attiva/disattiva) — server action con check admin + audit log

## Fase 6 — Migrazione contenuti ⏳
- [ ] `npm run migrate:legacy` → seed DB (report `verified=false`, 38 slug, ~254 indicatori, 145 fonti)
- [ ] Asset su Storage (`public-assets`)
- [ ] Verifica 1:1 dei contenuti migrati vs legacy

## Fase 7 — SEO, analytics, privacy, sicurezza ✅ (codice) / ⏳ verifica su staging
- [x] sitemap.xml dinamico (solo contenuti pubblici), robots.txt (blocca /api, /admin, /account), canonical + hreflang it/en, JSON-LD Organization/Article
- [x] Tracking legacy (geojs/abacus) assente nello scaffold
- [x] Analytics privacy-friendly (`/api/analytics`: no IP, country aggregato, rate limit) + cookie banner + tabella `consents`
- [x] Security headers in next.config (CSP, frame-ancestors, nosniff, Permissions-Policy) + rate limiting su newsletter
- [x] Pagine legali: privacy, cookie, termini (bozze da verifica legale)
- [ ] Verifica end-to-end su staging (STAGING.md)

## Fase 8 — Test, doc, rilascio ⏳
- [ ] Test: auth, permessi, URL diretti riservati, responsive, perf, SEO, backup
- [ ] Cutover dominio + redirect legacy + Search Console
- [ ] Spegnimento Pages legacy (dopo approvazione)

## Predisposizione freemium (dopo Fase 8, senza urgency)
- Collegare Stripe/Paddle a `profiles.role='premium'`; `access_level='premium'` su
  report/attachments/indicatori; paywall server-side via RLS (già predisposto).
