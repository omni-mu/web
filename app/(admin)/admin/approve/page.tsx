import { ApproveBoard } from '@/components/approve-board';
import { PageHeader } from '@/components/page-header';
import { driversToReview, recentlyApproved } from '@/lib/drivers';

export const dynamic = 'force-dynamic';

export default async function ApprovePage() {
  let data;
  try {
    const [review, recent] = await Promise.all([driversToReview(), recentlyApproved()]);
    data = { review, recent };
  } catch {
    return <PageHeader title="Approve drivers">The drivers could not be loaded. Try again in a minute.</PageHeader>;
  }
  const ready = data.review.filter(d => d.ready).length;

  return (
    <>
      <PageHeader title="Approve drivers">
        {ready === 0
          ? 'No one is waiting for approval right now.'
          : `${ready} ${ready === 1 ? 'driver has' : 'drivers have'} finished sign-up. Check their documents, then approve; they can go online straight away.`}
      </PageHeader>
      <ApproveBoard review={data.review} recent={data.recent} />
    </>
  );
}
