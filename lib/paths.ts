/**
 * basePath per link raw e fetch (in demo = /wine-intelligence-platform, in prod = '').
 * next/link e router.push lo applicano da soli; qui serve per <a href> e fetch manuali.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export function p(path: string): string {
  return `${BASE_PATH}${path}`;
}
