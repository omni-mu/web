import { NextResponse, type NextRequest } from 'next/server';

// Everything that reads or changes driver data sits behind one login. With no password configured it stays shut.
export const config = {
  matcher: ['/admin/:path*', '/api/approve/:path*', '/api/earnings/:path*'],
};

const MIN_PASSWORD = 12;

async function digest(value: string) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}

// Compares hashes without stopping at the first difference.
async function matches(given: string, expected: string) {
  const [a, b] = await Promise.all([digest(given), digest(expected)]);
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0;
}

function credentials(header: string | null): string | null {
  if (!header?.startsWith('Basic ')) return null;
  try {
    return atob(header.slice(6));
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const user = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASSWORD;
  if (!user || !password || password.length < MIN_PASSWORD) {
    return NextResponse.json({ error: 'Admin access is not configured.' }, { status: 503 });
  }

  const given = credentials(request.headers.get('authorization'));
  if (given === null || !(await matches(given, `${user}:${password}`))) {
    return new NextResponse('Sign in to continue.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Omni admin", charset="UTF-8"', 'Cache-Control': 'no-store' },
    });
  }

  // The browser resends the login by itself, so changes must come from our own pages.
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const origin = request.headers.get('origin');
    const host = request.headers.get('host');
    if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
      return NextResponse.json({ error: 'Request refused.' }, { status: 403 });
    }
  }

  return NextResponse.next();
}
