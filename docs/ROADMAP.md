# Roadmap — Wine Intelligence Platform 2.0

## Fase 1 — Audit ✅ (completata)
Analisi completa del legacy: stack HTML statico, 38 report, archivio indicatori (~254 righe),
145 fonti, tracking terze parti (geojs/abacus), nessun sitemap/robots/canonical.

## Fase 2 — Architettura ✅ (questo documento + ADR)
Stack: Next.js 15 + Supabase + Vercel + ECharts. Schema DB + RLS in `db/schema.sql`.

## Fase 3 — Repo + staging ✅ (repo live, build verificata) / ⏳ runbook da eseguire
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

## Fase 5 — Frontend aree funzionali ⏳
- [ ] Home con KPI, ultimi report, grafici ECharts, newsletter CTA
- [ ] `/market-data` da `indicators` (filtri, confronti temporali, export per tier)
- [ ] `/reports` + `/reports/[slug]` da DB con RLS
- [ ] `/observatory` (confronti), `/insights`, `/fonti`
- [ ] Admin: gestione utenti/report/indicatori/fonti/ads/audit

## Fase 6 — Migrazione contenuti ⏳
- [ ] `npm run migrate:legacy` → seed DB (report `verified=false`, 38 slug, ~254 indicatori, 145 fonti)
- [ ] Asset su Storage (`public-assets`)
- [ ] Verifica 1:1 dei contenuti migrati vs legacy

## Fase 7 — SEO, analytics, privacy, sicurezza ⏳
- [ ] sitemap.xml dinamico, robots.txt, canonical, JSON-LD, hreflang it/en
- [ ] Rimozione tracking legacy (geojs/abacus) — già assenti nello scaffold
- [ ] Analytics privacy-friendly + cookie banner + consensi
- [ ] Security headers (già in next.config), rate limiting, backup/restore documentati

## Fase 8 — Test, doc, rilascio ⏳
- [ ] Test: auth, permessi, URL diretti riservati, responsive, perf, SEO, backup
- [ ] Cutover dominio + redirect legacy + Search Console
- [ ] Spegnimento Pages legacy (dopo approvazione)

## Predisposizione freemium (dopo Fase 8, senza urgency)
- Collegare Stripe/Paddle a `profiles.role='premium'`; `access_level='premium'` su
  report/attachments/indicatori; paywall server-side via RLS (già predisposto).
