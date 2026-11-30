#!/usr/bin/env node
/**
 * seed-db.mjs — Fase 6
 * Carica su Supabase i JSON prodotti da migrate-legacy.mjs (scripts/out/):
 *   sources.json, reports.json, indicators.jsonl
 * Usa la SERVICE ROLE KEY (bypassa RLS): esegui solo contro lo STAGING.
 *
 * Uso:
 *   SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=... \
 *     node scripts/seed-db.mjs
 */
import { readFile } from 'node:fs/promises';

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Mancano SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const OUT = new URL('./out/', import.meta.url).pathname;

async function upsert(table, rows, onConflict) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?on_conflict=${onConflict}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(rows),
  });
  if (!res.ok) throw new Error(`${table}: ${res.status} ${await res.text()}`);
  console.log(`${table}: ${rows.length} righe caricate`);
}

async function main() {
  const sources = JSON.parse(await readFile(`${OUT}/sources.json`, 'utf8'));
  await upsert('sources', sources, 'slug');

  const reports = JSON.parse(await readFile(`${OUT}/reports.json`, 'utf8'));
  await upsert('reports', reports.map(({ blocks, ...r }) => r), 'slug');

  // blocchi strutturati (kind='stats') collegati al report
  const { data: reportIds } = await (
    await fetch(`${SUPABASE_URL}/rest/v1/reports?select=id,slug`, {
      headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` },
    })
  ).json();
  const bySlug = Object.fromEntries(reportIds.map((r) => [r.slug, r.id]));
  for (const r of reports) {
    if (!r.blocks?.length || !bySlug[r.slug]) continue;
    await fetch(`${SUPABASE_URL}/rest/v1/report_blocks?report_id=eq.${bySlug[r.slug]}`, {
      method: 'DELETE',
      headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` },
    });
    await upsert(
      'report_blocks',
      r.blocks.map((b, i) => ({ report_id: bySlug[r.slug], kind: b.kind, position: b.position ?? i, content: b.content, access_level: 'public' })),
      'report_id,kind,position',
    );
  }
  console.log('report_blocks caricati');

  const indicators = (await readFile(`${OUT}/indicators.jsonl`, 'utf8'))
    .trim().split('\n').map((l) => JSON.parse(l));
  // collega source_id se lo slug esiste
  const slugToId = Object.fromEntries(
    (await (await fetch(`${SUPABASE_URL}/rest/v1/sources?select=id,slug`, {
      headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` },
    })).json()).map((s) => [s.slug, s.id]),
  );
  for (const ind of indicators) ind.source_id = slugToId[ind.source_slug] ?? null;
  // chunk per non superare i limiti REST
  for (let i = 0; i < indicators.length; i += 200) {
    await upsert('indicators', indicators.slice(i, i + 200), 'indicator_key,date');
  }

  console.log('Seed completato (staging).');
}

main().catch((e) => { console.error(e); process.exit(1); });
