# Piano di test — Fase 8 (eseguire su staging prima del rilascio)

## 1. Autenticazione
- [ ] Registrazione → email di verifica → `/api/auth/callback` → sessione attiva
- [ ] Login errato → messaggio di errore, nessun leak di informazioni
- [ ] Reset password → email → `/it/auth/update-password` → nuova password funzionante
- [ ] Logout → sessione invalidata, `/it/account` rediretta a login
- [ ] Eliminazione account → riga `profiles` rimossa (cascade), entry in `admin_audit_log`
- [ ] Rate limiting: >5 subscribe/min → 429

## 2. Permessi e contenuti riservati (il test critico)
- [ ] Con anon key: `select * from reports where access_level<>'public'` → 0 righe (SQL Editor + `db/test-rls.sql`)
- [ ] URL diretto a report premium senza login → **404**, nessun contenuto nel body
- [ ] URL diretto a insight premium come registered → **404**
- [ ] `/api/attachments/<id>` di allegato premium come anon → 404; come premium → signed URL valido 1h
- [ ] `/api/export/indicators` come anon → 401; come registered → CSV solo righe accessibili
- [ ] `/it/admin/*` come anon → redirect a login; come registered → redirect a home
- [ ] Server action admin llamadas direttamente come non-admin → errore "Accesso negato"

## 3. Dati e migrazione
- [ ] Dopo seed: `reports` = 38 righe, `indicators` = 283, `sources` = 147, `report_blocks` > 0
- [ ] `/it/reports` mostra 38 report; `/it/reports/2026-11-30` renderizza tabella statistiche
- [ ] `/it/market-data` mostra grafico ECharts con i punti degli indicatori
- [ ] `/it/observatory` confronta serie selezionate
- [ ] `/it/fonti` mostra fonti raggruppate per categoria (11 categorie)

## 4. SEO e performance
- [ ] `curl -I` → security headers presenti (CSP, X-Frame-Options, nosniff)
- [ ] `/sitemap.xml` elenca solo contenuti pubblici; `/robots.txt` blocca /api, /admin, /account
- [ ] Ogni pagina ha canonical + hreflang it/en + JSON-LD
- [ ] Redirect legacy: `/reports/2026-11-30` → 301 → `/it/reports/2026-11-30`
- [ ] Lighthouse mobile ≥ 90 su home e report; responsive 360px/768px/1440px
- [ ] Nessuna chiamata a domini di tracciamento esterni (geojs, abacus) — verifica Network

## 5. Privacy
- [ ] Cookie banner appare al primo accesso; "Solo tecnici" non abilita analytics
- [ ] Consenso salvato in `consents` se loggato
- [ ] Newsletter: double opt-in, token valido una volta sola

## 6. Backup e ripristino
- [ ] Dump del DB di staging ejecutato e ripristinato su un DB scratch senza errori
- [ ] Procedura documentata in `docs/CUTOVER.md` §rollback
