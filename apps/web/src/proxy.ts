import { NextRequest, NextResponse } from 'next/server';

import { LOGIN_ROUTE, REGISTER_ROUTE } from '@/lib/routes';

// ============================================ CONSTANTS ============================================

/** Dev cookie name, and the `__Host-` name used in production. */
const SESSION_COOKIES: readonly string[] = ['session', '__Host-session', '__Host-session-dev'];

/** Pages for logged-out users only. */
const PUBLIC_PAGES: readonly string[] = [LOGIN_ROUTE, REGISTER_ROUTE];

// ============================================ PROXY ============================================

/**
 * Redirects before rendering, based only on whether a session cookie EXISTS.
 * It can't tell a valid session from an expired one: the API decides that,
 * and `RequireAuth` handles a cookie the API rejects.
 */
export const proxy = (request: NextRequest): NextResponse => {
  const { pathname, search } = request.nextUrl;

  const hasSession: boolean = SESSION_COOKIES.some((name: string) => request.cookies.has(name));
  const isPublicPage: boolean = PUBLIC_PAGES.some(
    (page: string): boolean => pathname === page || pathname.startsWith(`${page}/`),
  );

  if (hasSession || isPublicPage) return NextResponse.next();

  const loginUrl: URL = new URL(LOGIN_ROUTE, request.url);
  loginUrl.searchParams.set('next', `${pathname}${search}`);

  return NextResponse.redirect(loginUrl);
};

export const config = {
  // Everything except the API proxy, Next.js assets and files (anything with an extension)
  matcher: ['/((?!api/|_next/static|_next/image|.*\\.[^/]+$).*)'],
};
