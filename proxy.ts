import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, adminConfig, validSession } from '@/lib/admin-session';

// Everything that reads or changes driver and delivery data sits behind the admin sign-in.
// With no password configured it stays shut.
export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/approve/:path*', '/api/earnings/:path*', '/api/settlements/:path*', '/api/complaints/:path*', '/api/overview'],
};

export async function proxy(request: NextRequest) {
  const admin = adminConfig();
  if (!admin) {
    return NextResponse.json({ error: 'Admin access is not configured.' }, { status: 503 });
  }

  const { pathname } = request.nextUrl;
  const signedIn = await validSession(request.cookies.get(COOKIE)?.value, admin);
  const isPage = pathname.startsWith('/admin');

  if (pathname === '/admin/login') {
    return signedIn ? NextResponse.redirect(new URL('/admin', request.url)) : NextResponse.next();
  }

  if (!signedIn) {
    if (!isPage) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
    const login = new URL('/admin/login', request.url);
    login.searchParams.set('next', pathname);
    return NextResponse.redirect(login);
  }

  // The cookie is sent by the browser by itself, so changes must come from our own pages.
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const origin = request.headers.get('origin');
    const host = request.headers.get('host');
    if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
      return NextResponse.json({ error: 'Request refused.' }, { status: 403 });
    }
  }

  const response = NextResponse.next();
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
