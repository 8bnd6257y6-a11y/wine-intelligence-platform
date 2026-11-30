# Architettura — Wine Intelligence Platform 2.0

Documento di progetto (Fase 2). Riferimenti: audit in `docs/AUDIT` del lavoro di Fase 1
(riassunto sotto) e `db/schema.sql` per il modello dati.

## 1. Contesto e obiettivi

Evolvere il sito statico `8bnd6257y6-a11y/wine-intelligence-dashboard` (GitHub Pages, HTML puro,
38 report `reports/YYYY-MM-DD.html`, archivio indicatori in tabella HTML, 145 fonti) in una
piattaforma con backend, database, autenticazione, aree riservate e predisposizione freemium,
senza perdere contenuti, URL e indicizzazione.

## 2. Decisioni architetturali (ADR)

### ADR-001 — Stack: Next.js 15 (App Router) + Supabase + Vercel
- **Scelta**: Next.js 15 + Supabase (PostgreSQL/Auth/Storage/RLS) + Vercel + ECharts.
- **Alternative scartate**: Astro + Cloudflare Pages (costo 0 ma auth/SSR meno maturi);
  statico + JSON in repo (no auth lato server, no DB — incompatibile con freemium);
  restare su GitHub Pages (no logica server, no protezione contenuti, limite 100 GB/mese).
- **Motivazione**: SSR/SSG per SEO internazionale, App Router con segmenti `[locale]` per it/en,
  RLS nativa per i livelli di accesso verificati lato server, free tier adequate per staging e
  avvio (Vercel Hobby $0, Supabase Free: 500 MB DB / 50k MAU / 1 GB storage).
- **Costi attesi**: €0–10/mese in avvio; €60–150/mese a ~100k utenti/mese (Vercel Pro $20,
  Supabase Pro $25, analytics $9–69, email $0–20, dominio ~$12/anno).

### ADR-002 — Repository e ambienti
- Nuovo repository GitHub privato `wine-intelligence-platform` (stesso account del legacy).
- Branch: `main` = produzione (deploy Vercel production), `develop` = staging (preview Vercel),
  feature branch + PR per le modifiche. Il repo legacy resta intatto e in produzione fino al cutover.
- CI: GitHub Actions su PR (`lint`, `typecheck`, `build`).

### ADR-003 — Autenticazione e autorización
- Supabase Auth (email + password, verifica email, reset password). Sessione via cookie,
  refresh nel `middleware.ts`.
- Ruoli in `profiles.role`: `visitor | registered | premium | admin`.
- **Controllo accessi lato server**: RLS con `has_role()` / `can_access()` (vedi `db/schema.sql`).
  Le pagine admin sono protette sia da gate UI (middleware + layout) sia da policy RLS:
  una query diretta su report/allegati riservati senza il ruolo restituisce zero righe.
- Nessuna credenziale nel codice: solo `NEXT_PUBLIC_*` lato client; `SERVICE_ROLE_KEY` solo server.

### ADR-004 — Internazionalizzazione
- Segmento `[locale]` (`it` default, `en`), middleware che reindirizza `/` → `/it`.
- Contenuti bilingui nei campi `_en` del DB; `hreflang` e sitemap per lingua in Fase 7.

### ADR-005 — Migrazione dati legacy
- `scripts/migrate-legacy.mjs` parsa `index.html` e `reports/*.html` del repo legacy
  (via raw.githubusercontent.com) e produce JSON di seed: `reports` (slug YYYY-MM-DD,
  `verified=false` perché auto-generati), `indicators` (~254 righe), `sources` (da fonti.html).
- Gli asset (cover, loghi) vengono copiati su Supabase Storage (bucket `public-assets`).
- I contenuti entrano nel DB con `status='draft'` o `published` + `access_level='public'`
  (stesso livello del legacy: tutto pubblico).

### ADR-006 — Preservazione URL e SEO
- 40 URL legacy mappati in `docs/LEGACY_REDIRECT_MAP.csv` (38 report + index + fonti).
- Doppio meccanismo di redirect 301:
  1. stessa origine (dominio nuovo): `redirects()` in `next.config.mjs`;
  2. origine vecchia (github.io) al cutover: il repo legacy viene sostituito da pagine-stub
     con redirect gener Cas dal CSV (`scripts/generate-legacy-redirects.mjs`), perché
     GitHub Pages non supporta 301 server-side.
- Fase 7: sitemap.xml dinamico, robots.txt, canonical, JSON-LD, meta/OG per pagina.

### ADR-007 — Monetizzazione (predisposizione, niente pagamenti ora)
- Tabella `ad_slots` (posizione, sponsor, active flag, date) servita alle pagine pubbliche;
  l'admin attiva/disattiva senza deploy. Nessuna rete pubblicitaria esterna in questa fase.
- Tier `premium` già nel ruolo utente e in `access_level`: in futuro basta collegare
  Stripe/Paddle e cambiare `role` — nessuna modifica strutturale.

### ADR-008 — Privacy e analytics
- Rimosse le chiamate legacy a `get.geojs.io` (IP geolocation) e `abacus.jasoncameron.dev`.
- Analytics privacy-friendly (Umami self-hosted o Plausible): nessun IP, solo eventi aggregati
  in `analytics_events` via service role. Cookie banner + consensi in tabella `consents`;
  newsletter separata dalla registrazione (`newsletter_subscribers` + double opt-in).
- Security headers in `next.config.mjs` (CSP, frame-ancestors, nosniff, Permissions-Policy).

## 3. Struttura del repository

```
app/[locale]/            pagine: home, market-data, reports(+[slug]), observatory, insights, fonti, auth/login, admin
app/api/                 route handlers (auth callback, newsletter confirm, admin actions, export)
components/              design system (token legacy: --wine #6E1F2B, --sand #FAF5F0, Fraunces/Inter)
lib/supabase/            client.ts (browser), server.ts (RSC/handlers), middleware.ts (session)
lib/i18n.ts              locales it/en
middleware.ts            locale routing + session refresh + gate UI admin/account
db/schema.sql            schema + RLS + trigger profilo
docs/                    ARCHITECTURE.md, STAGING.md, ROADMAP.md, LEGACY_REDIRECT_MAP.csv
scripts/                 migrate-legacy.mjs, generate-legacy-redirects.mjs
```

## 4. Flussi principali

- **Lettura pubblica**: browser → Next SSR → Supabase (anon key + RLS) → HTML. Pagine
  `published` + `access_level='public'` visibili a tutti.
- **Lettura riservata**: login → cookie sessione → middleware refresh → query con
  `auth.uid()` → RLS `can_access(level)` filtra le righe.
- **Admin**: `/it/admin/*` gate UI + ogni mutation via Route Handler con check `has_role('admin')`
  + insert in `admin_audit_log`.
- **Pubblicazione report**: admin (o pipeline automatica futura) → insert `reports` +
  `report_blocks` + `indicators` → `status='published'`.
- **Dati di mercato**: `indicators` è la sorgente unica per `/market-data` e `/observatory`
  (grafici ECharts lato client).

## 5. Sicurezza

- RLS su tutte le tabelle; service role solo server; rate limiting su login/reset
  (Supabase lo provides nativamente; route handler admin con limite aggiuntivo in Fase 7).
- CSP in next.config; HTTPS automatico Vercel; secret in env vars (mai in git).
- Backup: Supabase point-in-time recovery (Pro) / dump giornaliero via pg_dump su storage
  (documentato in STAGING.md).

## 6. Rischi aperti

- La pipeline automatica legacy (AutoClaw) pusha ancora su `main` del repo vecchio: al cutover
  va fermata o riretta; fino ad allora i due siti coesistono.
- Contenuti legacy auto-generati: migrati con `verified=false` e disclaimer mantenuto.
- Dominio: da acquistare (wineintelligence.com o variante) — vedi decisioni in sospeso.
