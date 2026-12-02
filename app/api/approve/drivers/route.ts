import { approveByIds } from '@/lib/drivers';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  try {
    const result = await approveByIds(body?.ids);
    return 'error' in result ? Response.json(result, { status: 400 }) : Response.json(result);
  } catch {
    return Response.json({ error: 'Could not save. Try again.' }, { status: 500 });
  }
}
