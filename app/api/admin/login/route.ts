import { COOKIE, SESSION_HOURS, adminConfig, issueSession, same } from '@/lib/admin-session';

export const runtime = 'nodejs';

// Slows a guessing attempt down. Servers can be many, so this is a brake and not a lock.
const failures = new Map<string, { count: number; since: number }>();
const WINDOW_MS = 10 * 60_000;
const MAX_FAILURES = 8;

export async function POST(request: Request) {
  const config = adminConfig();
  if (!config) return Response.json({ error: 'Admin sign-in is not set up yet.' }, { status: 503 });

  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
    return Response.json({ error: 'Request refused.' }, { status: 403 });
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
  const past = failures.get(ip);
  if (past && now - past.since < WINDOW_MS && past.count >= MAX_FAILURES) {
    return Response.json({ error: 'Too many attempts. Wait a few minutes and try again.' }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const user = typeof body?.username === 'string' ? body.username : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const ok = same(user, config.user) && same(password, config.password);

  if (!ok) {
    const fresh = past && now - past.since < WINDOW_MS ? past : { count: 0, since: now };
    failures.set(ip, { count: fresh.count + 1, since: fresh.since });
    await new Promise(resolve => setTimeout(resolve, 700));
    return Response.json({ error: 'Wrong username or password.' }, { status: 401 });
  }

  failures.delete(ip);
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return Response.json(
    { ok: true },
    {
      headers: {
        'Set-Cookie': `${COOKIE}=${await issueSession(config)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}${secure}`,
        'Cache-Control': 'no-store',
      },
    },
  );
}
