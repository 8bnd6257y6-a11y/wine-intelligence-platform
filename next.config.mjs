import { readFileSync } from 'node:fs';

// DEMO_EXPORT=1 → build statica (output: 'export') per la versione demo su GitHub Pages,
// con dati baked-in da data/demo/*.json e senza API dinamiche.
// GitHub Pages serve il progetto sotto /<repo>/: serve basePath/assetPrefix.
const DEMO = process.env.DEMO_EXPORT === '1';
const DEMO_BASE = '/wine-intelligence-platform';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(DEMO
    ? {
        output: 'export',
        basePath: DEMO_BASE,
        assetPrefix: `${DEMO_BASE}/`,
        images: { unoptimized: true },
      }
    : {}),
  // iniettato nel client bundle: usado dai fetch/location raw
  env: { NEXT_PUBLIC_BASE_PATH: DEMO ? DEMO_BASE : '' },
  // Le immagini legacy restano sul dominio viejo fino al cutover; poi migrano su Supabase Storage.
  images: {
    unoptimized: DEMO,
    remotePatterns: [
      { protocol: 'https', hostname: '8bnd6257y6-a11y.github.io' },
      { protocol: 'https', hostname: '**.supabase.co' },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.supabase.co",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://*.supabase.co https://8bnd6257y6-a11y.github.io",
              "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://fonts.googleapis.com",
              "frame-ancestors 'none'",
              'upgrade-insecure-requests',
            ].join('; '),
          },
        ],
      },
    ];
  },
  // Normalizzazione URL interne: /reports/2026-11-30(.html) -> /it/reports/2026-11-30
  // (non applies in modalità demo statica: i redirect 301 arrivano con il deploy Vercel)
  async redirects() {
    if (DEMO) return [];
    const mapPath = new URL('./docs/LEGACY_REDIRECT_MAP.csv', import.meta.url);
    const rows = readFileSync(mapPath, 'utf8').trim().split('\n').slice(1);
    return rows.map((row) => {
      const [legacy, target] = row.split(',');
      const slug = legacy.replace(/^reports\//, '').replace(/\.html$/, '');
      return {
        source: `/${legacy.replace(/\.html$/, '')}`,
        destination: target === 'home' ? '/it' : `/it/reports/${slug}`,
        permanent: true,
      };
    });
  },
};

export default nextConfig;
