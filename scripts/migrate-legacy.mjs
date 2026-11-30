#!/usr/bin/env node
/**
 * migrate-legacy.mjs — Fase 6
 * Scarica index.html, fonti.html e reports/*.html dal repo legacy e produce
 * i file JSON di seed per il database (scripts/out/):
 *   - reports.json      (38 report, slug YYYY-MM-DD, verified=false)
 *   - indicators.jsonl  (~254 righe archivio indicatori)
 *   - sources.json      (fonti da fonti.html)
 *
 * Uso:  node scripts/migrate-legacy.mjs
 * Output: scripts/out/*.json — da importare via Supabase (tabella per tabella)
 *         o con uno script di seed che usa SUPABASE_SERVICE_ROLE_KEY.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const LEGACY_RAW =
  'https://raw.githubusercontent.com/8bnd6257y6-a11y/wine-intelligence-dashboard/main';

const OUT = new URL('./out/', import.meta.url).pathname;

const REPORT_SLUGS = [
  '2026-09-09','2026-09-10','2026-09-11','2026-09-12','2026-09-13','2026-09-14',
  '2026-09-15','2026-09-16','2026-09-18','2026-09-19','2026-09-21','2026-09-22',
  '2026-09-23','2026-09-27','2026-09-28','2026-10-01','2026-10-07','2026-10-08',
  '2026-10-17','2026-10-18','2026-10-21','2026-10-23','2026-10-24','2026-10-27',
  '2026-10-30','2026-10-31','2026-11-01','2026-11-08','2026-11-09','2026-11-12',
  '2026-11-16','2026-11-18','2026-11-20','2026-11-22','2026-11-24','2026-11-26',
  '2026-11-29','2026-11-30',
];

const strip = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
   .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ');

function parseStatsTable(html) {
  // righe: <tr><td>Indicatore</td><td>[<strong>]Valore[</strong>]</td><td>variazione</td><td><a ...>fonte</a></td></tr>
  // (il tag <strong> sul valore è opzionale: varia tra index.html e report)
  const rows = [];
  const re = /<tr><td>([^<]*)<\/td><td>(?:<strong>)?([^<]*?)(?:<\/strong>)?<\/td><td>([^<]*)<\/td><td>([\s\S]*?)<\/td><\/tr>/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const sourceHtml = m[4];
    const link = /href="([^"]+)"[^>]*>([^<]+)/.exec(sourceHtml);
    rows.push({
      label: decode(strip(m[1])),
      value: decode(strip(m[2])),
      variation: decode(strip(m[3])),
      source_url: link?.[1] ?? null,
      source_label: link ? decode(strip(link[2])) : decode(strip(sourceHtml)),
    });
  }
  return rows;
}

function parseIndicatorArchive(html) {
  // righe archivio: <tr><td>30 novembre 2026</td><td>label</td><td><strong>-14</strong></td><td>%</td><td>slug</td></tr>
  const rows = [];
  const re = /<tr><td>(\d{1,2} [a-z]+ \d{4})<\/td><td>([^<]*)<\/td><td><strong>([^<]*)<\/strong><\/td><td>([^<]*)<\/td><td>([\s\S]*?)<\/td><\/tr>/g;
  let m;
  const months = { gennaio:1, febbraio:2, marzo:3, aprile:4, maggio:5, giugno:6, luglio:7, agosto:8, settembre:9, ottobre:10, novembre:11, dicembre:12 };
  while ((m = re.exec(html)) !== null) {
    const [, d, label, value, unit, sourceHtml] = m;
    const dm = /(\d{1,2}) ([a-z]+) (\d{4})/.exec(d);
    const date = dm ? `${dm[3]}-${String(months[dm[2]]).padStart(2, '0')}-${dm[1].padStart(2, '0')}` : null;
    const link = /href="([^"]+)"[^>]*>([^<]+)/.exec(sourceHtml);
    rows.push({
      date,
      indicator_key: decode(strip(label)).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''),
      label: decode(strip(label)),
      value: isNaN(Number(value.replace(',', '.'))) ? null : Number(value.replace(',', '.')),
      unit: decode(strip(unit)),
      source_url: link?.[1] ?? null,
      source_slug: link ? decode(strip(link[2])).toLowerCase().replace(/\.[a-z]+$/, '').replace(/[^a-z0-9]+/g, '_') : decode(strip(sourceHtml)),
      verified: false,
    });
  }
  return rows;
}

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${url} → ${res.status}`);
  return res.text();
}

async function main() {
  await mkdir(OUT, { recursive: true });

  console.log('Scarico index.html legacy...');
  const index = await get(`${LEGACY_RAW}/index.html`);

  const indicators = parseIndicatorArchive(index);
  await writeFile(path.join(OUT, 'indicators.jsonl'), indicators.map((r) => JSON.stringify(r)).join('\n'));
  console.log(`indicators.jsonl: ${indicators.length} righe`);

  console.log('Scarico fonti.html legacy...');
  const fonti = await get(`${LEGACY_RAW}/fonti.html`);
  // fonti.html è divisa in sezioni <h3 class="cathead" id="ECO">…</h3><div class="fgrid">…
  const parts = fonti.split(/<h3 class="cathead" id="([A-Z]+)">/);
  const sources = [];
  const seen = new Set();
  for (let i = 1; i < parts.length; i += 2) {
    const category = parts[i];
    const segment = parts[i + 1];
    for (const m of segment.matchAll(/<a href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      const slug = new URL(m[1]).hostname.replace(/^www\./, '').replace(/[^a-z0-9]+/g, '_');
      if (seen.has(slug)) continue;
      seen.add(slug);
      sources.push({ url: m[1], name: decode(strip(m[2])), category, slug });
    }
  }
  await writeFile(path.join(OUT, 'sources.json'), JSON.stringify(sources, null, 2));
  console.log(`sources.json: ${sources.length} fonti (con categoria)`);

  const reports = [];
  for (const slug of REPORT_SLUGS) {
    const html = await get(`${LEGACY_RAW}/reports/${slug}.html`);
    const title = /<h1>([^<]+)<\/h1>/.exec(html)?.[1] ?? `Report del ${slug}`;
    const stats = parseStatsTable(html);
    reports.push({
      slug,
      title: decode(strip(title)),
      date: slug,
      status: 'published',
      access_level: 'public',
      verified: false,
      // il contenuto strutturato va in report_blocks (kind='stats')
      blocks: stats.length ? [{ kind: 'stats', position: 0, content: { rows: stats } }] : [],
    });
    console.log(`report ${slug}: ${stats.length} righe statistiche`);
  }
  await writeFile(path.join(OUT, 'reports.json'), JSON.stringify(reports, null, 2));
  console.log(`reports.json: ${reports.length} report`);
  console.log('Fatto. Output in scripts/out/ — importare nel DB di staging (Fase 6).');
}

main().catch((e) => { console.error(e); process.exit(1); });
