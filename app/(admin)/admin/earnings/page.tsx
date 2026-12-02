import { EarningsForm } from '@/components/earnings-form';
import { PageHeader } from '@/components/page-header';
import { ui } from '@/lib/ui';

export default function EarningsPage() {
  return (
    <>
      <PageHeader title="Daily earnings">
        Pick the day and paste one driver per line as email, amount. The leaderboard shows the day you updated most
        recently, and submitting a day again replaces its amounts.
      </PageHeader>
      <section className={`${ui.panel} max-w-2xl`} aria-label="Publish earnings">
        <EarningsForm />
      </section>
    </>
  );
}
