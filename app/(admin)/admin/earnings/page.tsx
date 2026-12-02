import { EarningsBoard } from '@/components/earnings-board';
import { PageHeader } from '@/components/page-header';
import { earningsSheet } from '@/lib/drivers';
import { todayInIndia, validateEarningsDate } from '@/lib/earnings-input';

export const dynamic = 'force-dynamic';

export default async function EarningsPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const today = todayInIndia();
  const asked = (await searchParams).date;
  const date = asked && validateEarningsDate(asked) === null ? asked : today;

  let drivers;
  try {
    drivers = await earningsSheet(date);
  } catch {
    return <PageHeader title="Daily earnings">The drivers could not be loaded. Try again in a minute.</PageHeader>;
  }

  return (
    <>
      <PageHeader title="Daily earnings">
        Enter what each approved driver earned on a day. Amounts already saved are filled in, and saving a day again replaces them.
        The leaderboard shows the day you updated most recently.
      </PageHeader>
      <EarningsBoard key={date} date={date} today={today} drivers={drivers} />
    </>
  );
}
