import { cleanReference, markReceived } from '@/lib/settlements';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const reference = cleanReference(body?.reference);
  const bapId = typeof body?.bapId === 'string' ? body.bapId : '';
  if (!reference || !bapId) {
    return Response.json({ error: 'Enter the bank reference (UTR) of the transfer, up to 100 characters.' }, { status: 400 });
  }
  try {
    return Response.json(await markReceived(bapId, reference));
  } catch {
    return Response.json({ error: 'Could not save. Try again.' }, { status: 500 });
  }
}
