import { PageHeader, Stat } from '@/components/page-header';
import { recentComplaints } from '@/lib/complaints';
import { counts } from '@/lib/overview';
import { settlementOverview } from '@/lib/settlements';
import { ui } from '@/lib/ui';

export const dynamic = 'force-dynamic';

const money = (v: number) => v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default async function DashboardPage() {
  let data;
  try {
    const [c, complaints, settlements] = await Promise.all([counts(), recentComplaints(), settlementOverview()]);
    data = { c, urgent: complaints.filter(x => x.overdue).slice(0, 5), settlements };
  } catch {
    return <PageHeader title="Dashboard">The numbers could not be loaded. Try again in a minute.</PageHeader>;
  }
  const { c, urgent, settlements } = data;
  const owedToRiders = settlements.payouts.reduce((s, p) => s + p.amount, 0);
  const owedByBuyers = settlements.receivables.reduce((s, r) => s + r.amount, 0);
  const attention = c.drivers + c.overdue + c.riders;

  return (
    <>
      <PageHeader title="Dashboard">
        {attention === 0 ? 'Nothing needs you right now.' : 'What needs you today.'}
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Drivers not yet approved" value={String(c.drivers)} href="/admin/approve" />
        <Stat label="Open complaints" value={String(c.complaints)} note={c.overdue ? `${c.overdue} past the answer time` : undefined} tone={c.overdue ? 'warn' : undefined} href="/admin/complaints" />
        <Stat label="Owed to riders" value={`₹${money(owedToRiders)}`} note={`${c.riders} ${c.riders === 1 ? 'rider' : 'riders'}`} href="/admin/settlements" />
        <Stat label="Owed by buyer apps" value={`₹${money(owedByBuyers)}`} href="/admin/settlements" />
      </div>

      {urgent.length > 0 && (
        <section className={ui.panel} aria-labelledby="urgent">
          <h2 id="urgent" className="mb-3 text-lg font-semibold text-danger">Complaints past the answer time</h2>
          <ul className="divide-y divide-line">
            {urgent.map((u, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
                <span className="break-all">{u.buyer} · {u.category || 'complaint'}</span>
                <span className="text-muted">{u.status}</span>
              </li>
            ))}
          </ul>
          <a href="/admin/complaints" className={`${ui.buttonGhost} mt-4`}>See all complaints</a>
        </section>
      )}
    </>
  );
}
