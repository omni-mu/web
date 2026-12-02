import { settlementCsv } from '@/lib/settlements';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const day = new Date().toISOString().slice(0, 10);
  return new Response(await settlementCsv(), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="settlements-${day}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
