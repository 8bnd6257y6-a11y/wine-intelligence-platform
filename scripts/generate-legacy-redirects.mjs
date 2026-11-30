#!/usr/bin/env node
/**
 * generate-legacy-redirects.mjs — Fase 8 (cutover)
 * Legge docs/LEGACY_REDIRECT_MAP.csv e genera pagine stub HTML da pubblicare
 * nel repo LEGACY (GitHub Pages) al posto dei contenuti: ogni pagina fa
 * meta-refresh + link canonical verso la nuova piattaforma.
 * (GitHub Pages non supporta redirect 301 server-side.)
 *
 * Uso:  node scripts/generate-legacy-redirects.mjs <SITE_URL> <outDir>
 * es:   node scripts/generate-legacy-redirects.mjs https://www.wineintelligence.example ./legacy-redirect-stubs
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const siteUrl = process.argv[2];
const outDir = process.argv[3] ?? './legacy-redirect-stubs';

if (!siteUrl) {
  console.error('Manca SITE_URL. Es: node scripts/generate-legacy-redirects.mjs https://www.wineintelligence.example ./out');
  process.exit(1);
}

const csv = await readFile(new URL('../docs/LEGACY_REDIRECT_MAP.csv', import.meta.url), 'utf8');
const rows = csv.trim().split('\n').slice(1);

await mkdir(outDir, { recursive: true });

for (const row of rows) {
  const [legacy, target] = row.split(',');
  const dest = target === 'home' ? `${siteUrl}/it` : `${siteUrl}${target}`;
  const slug = legacy.replace(/^reports\//, '').replace(/\.html$/, '');
  const file = path.join(outDir, legacy);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(
    file,
    `<!DOCTYPE html><html><head>
<meta charset="utf-8"><title>Contenuto trasferito</title>
<link rel="canonical" href="${dest}">
<meta http-equiv="refresh" content="0; url=${dest}">
<script>location.replace(${JSON.stringify(dest)});</script>
</head><body><p>Questo contenuto si è trasferito a <a href="${dest}">${dest}</a>.</p></body></html>\n`,
  );
  console.log(`${legacy} → ${dest} (${slug})`);
}
console.log('Stub generati in', outDir);
