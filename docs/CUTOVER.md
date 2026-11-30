# Runbook di cutover — Fase 8 (dominio proprio + redirect dal legacy)

⚠️ Eseguire SOLO dopo che tutti i test di `docs/TESTING.md` sono verdi su staging
e con approvazione explícita. Il sito legacy resta online fino all'ultimo passo.

## 1. Dominio
- [ ] Ac purchase del dominio (wineintelligence.com o variante scelta) — TLS automatico su Vercel
- [ ] Vercel → Project → Domains → aggiungi dominio + `www` → verifica DNS (A/AAAA o CNAME a Vercel)
- [ ] `NEXT_PUBLIC_SITE_URL=https://<dominio>` in env di produzione; rebuild

## 2. Redirect 301 degli URL legacy (40 URL in `docs/LEGACY_REDIRECT_MAP.csv`)
- **Stessa origine** (nuovo dominio): `redirects()` in `next.config.mjs` li copre già — verificare con `curl -I`.
- **Origine vecchia** (github.io): GitHub Pages non supporta 301 server-side →
  1. `node scripts/generate-legacy-redirects.mjs https://<dominio> ./legacy-stubs`
  2. sovrascrivi il contenuto del repo legacy con gli stub (branch `main` del repo vecchio,
     **solo dopo** che il nuovo sito è live e indicizzato) — meta refresh + canonical
  3. in alternativa, se il dominio viejo resta puntato a GitHub Pages: `CNAME` rimosso e pagina indice con redirect

## 3. Search Console e analytics
- [ ] Google Search Console: nuova proprietà sul dominio, invio sitemap.xml, richiesta "cambio di indirizzo" dal viejo URL
- [ ] Analytics: nuova proprietà sul dominio; verifica eventi in `analytics_events`
- [ ] Monitorare errori 404 nei primi 7 giorni (Search Console → Pagine)

## 4. Spegnimento legacy (ultimo passo, con approvazione)
- [ ] Verificare che il traffico sul viejo dominio sia ~0 (analytics)
- [ ] Archiviare il repo legacy (o tenerlo come backup read-only)
- [ ] La pipeline automatica (AutoClaw) deve essere fermata/riretta PRIMA di toccare il repo viejo

## 5. Rollback
- [ ] In caso di problemi: rimuovere il dominio da Vercel, ripristinare DNS al viejo github.io,
       il sito legacy torna online (è ancora intatto). Il DB Supabase resta la copia di sicurezza dei contenuti.
- [ ] Backup: dump `pg_dump` del DB prima del cutover, conservato 30 giorni
