import { driverDetails } from '@/lib/drivers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const details = await driverDetails(new URL(request.url).searchParams.get('id'));
    return details
      ? Response.json(details, { headers: { 'Cache-Control': 'no-store' } })
      : Response.json({ error: 'Driver not found.' }, { status: 404 });
  } catch (error) {
    console.error('driver details', error);
    return Response.json({ error: 'Could not load the details.' }, { status: 500 });
  }
}
