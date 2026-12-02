import { cleanReference, markRiderPaid } from '@/lib/settlements';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const reference = cleanReference(body?.reference);
  const driverId = typeof body?.driverId === 'string' ? body.driverId : '';
  if (!reference || !driverId) {
    return Response.json({ error: 'Enter the bank reference (UTR) of the transfer, up to 100 characters.' }, { status: 400 });
  }
  try {
    return Response.json(await markRiderPaid(driverId, reference));
  } catch {
    return Response.json({ error: 'Could not save. Try again.' }, { status: 500 });
  }
}
