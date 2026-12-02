import { COOKIE } from '@/lib/admin-session';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get('host')) {
    return Response.json({ error: 'Request refused.' }, { status: 403 });
  }
  return Response.json(
    { ok: true },
    { headers: { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`, 'Cache-Control': 'no-store' } },
  );
}
