# Runbook — Ambiente di staging (Fase 3)

Obiettivo: staging funzionante su `develop` → preview Vercel + progetto Supabase di dev,
senza toccare la produzione (il sito legacy resta live su GitHub Pages).

## 1. Supabase (database + auth + storage)

1. Crea un progetto su https://supabase.com (organizzazione personale, regione EU — es. Frankfurt).
2. SQL Editor → incolla ed esegui `db/schema.sql` (tabelle, enum, funzioni, trigger, RLS).
3. Authentication → Providers → Email: abilita, configura "Confirm email" ON.
4. Authentication → URL Configuration: Site URL = `http://localhost:3000` (dev) e aggiungi
   `https://<preview>.vercel.app` dopo il deploy; Redirect URLs: aggiungi `/api/auth/callback`.
5. Storage → crea bucket `public-assets` (public) e `attachments` (private).
6. Settings → API: copia `Project URL`, `anon key`, `service_role key` → `.env.local`
   (mai nel repo; vedi `.env.example`).
7. (Opzionale) Database → Backups: abilita PITR quando passi a Pro.

## 2. Vercel (hosting + staging)

1. `vercel login` / dashboard → **Add New Project** → Import GitHub repository
   `wine-intelligence-platform`.
2. Environment Variables (Project Settings): incolla le stesse voci di `.env.local`
   (scope: Production, Preview, Development).
3. Build settings: Framework = Next.js, Root Directory = `/` (default), Build command `next build`.
4. Branch `develop` → ogni push genera una **preview deployment** (staging).
   `main` → production (da collegare al dominio solo in Fase 8, dopo i test).
5. Aggiungi dominio di staging (es. `staging.wineintelligence.example`) nelle Project Domains.

## 3. GitHub

- Repo privato `wine-intelligence-platform` creato in Fase 3; `main` protetto (require PR)
  quando possibile dalle impostazioni.
- Secrets per Actions (Settings → Secrets): `SUPABASE_PROJECT_REF`, `SUPABASE_DB_PASSWORD`
  (per migrazioni), `VERCEL_TOKEN` (opzionale, per deploy da CI).
- Il repo legacy resta invariato: la pipeline automatica continua a pubblicare lì.

## 4. Verifica staging (checklist)

- [ ] `npm run build` passa in locale e su Vercel preview.
- [ ] `db/schema.sql` eseguito senza errori; `select public.has_role('admin')` da SQL Editor.
- [ ] Login/registrazione funzionano (email di verifica arriva).
- [ ] RLS: con anon key, `select * from reports where access_level='premium'` → 0 righe.
- [ ] Redirect legacy: `/reports/2026-11-30` → 301 → `/it/reports/2026-11-30`.
- [ ] Security headers presenti (curl -I).
- [ ] Nessuna chiamata a geojs/abacus (verifica Network tab).

## 5. Cutover (solo in Fase 8, con approvazione)

1. Dominio production su Vercel + DNS (A/AAAA/CNAME) con HTTPS.
2. Nel repo legacy, sostituire le pagine con stub di redirect 301-equivalenti generati
   da `scripts/generate-legacy-redirects.mjs` (GitHub Pages non fa 301 server-side:
   si usa meta refresh + `rel=canonical` sul nuovo dominio; il 301 vero arriva quando
   il DNS del dominio nuovo è attivo e next.config.mjs serve i redirect same-origin).
3. Google Search Console: cambio indirizzo + sitemap nuova.
