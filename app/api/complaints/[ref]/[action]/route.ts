import { UUID, desk } from '@/lib/complaints-api';

export const runtime = 'nodejs';

const ACTIONS = new Set(['request-info', 'propose', 'resolve']);

// The three things the desk can send to the buyer app. Only these are passed on.
export async function POST(request: Request, { params }: { params: Promise<{ ref: string; action: string }> }) {
  const { ref, action } = await params;
  if (!UUID.test(ref) || !ACTIONS.has(action)) {
    return Response.json({ error: 'Not found.' }, { status: 404 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return Response.json({ error: 'Bad request.' }, { status: 400 });

  const result = await desk(`/${ref}/${action}`, body);
  return Response.json(result.data, { status: result.status });
}
