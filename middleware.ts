import { type NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { defaultLocale, isLocale, locales } from '@/lib/i18n';

/**
 * Middleware globale:
 * 1. routing per lingua: / -> /it, /reports/... -> /it/reports/...
 * 2. refresh sessione Supabase + gate UI su /admin e /account
 *    (il controllo autorizzativo definitivo resta in RLS sul database).
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const pathLocale = locales.find(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
  );

  if (!pathLocale) {
    const locale = isLocale(pathname.split('/')[1]) ? pathname.split('/')[1] : defaultLocale;
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
    return NextResponse.redirect(url);
  }

  return updateSession(request);
}

export const config = {
  // esclude API, asset, robots.txt, sitemap.xml: solo le pagine HTML prendono il prefisso di lingua
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|assets|robots.txt|sitemap.xml).*)'],
};
