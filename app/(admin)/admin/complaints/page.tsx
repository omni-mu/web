import { PageHeader, Stat } from '@/components/page-header';
import { Pager } from '@/components/pager';
import { recentComplaints } from '@/lib/complaints';
import { ui } from '@/lib/ui';

export const dynamic = 'force-dynamic';

const PAGE = 20;
const when = (d: Date | null) =>
  d ? d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : '—';

export default async function ComplaintsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  let complaints;
  try {
    complaints = await recentComplaints();
  } catch {
    return (
      <>
        <PageHeader title="Complaints">The complaints could not be loaded. Try again in a minute.</PageHeader>
      </>
    );
  }
  const open = complaints.filter(c => c.open);
  const overdue = open.filter(c => c.overdue);
  const asked = Number((await searchParams).page);
  const pages = Math.max(1, Math.ceil(complaints.length / PAGE));
  const page = Number.isInteger(asked) && asked >= 1 ? Math.min(asked, pages) : 1;
  const rows = complaints.slice((page - 1) * PAGE, page * PAGE);

  return (
    <>
      <PageHeader
        title="Complaints"
      >
        Complaints that buyer apps send us about deliveries. Open one to read it, ask a question, offer a refund or mark it resolved.
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Open" value={String(open.length)} />
        <Stat label="Past the answer time" value={String(overdue.length)} tone={overdue.length ? 'warn' : undefined} />
        <Stat label="Resolved or closed" value={String(complaints.length - open.length)} />
      </div>

      <section className={`${ui.panel} p-0 sm:p-0`} aria-label="Complaints">
        {complaints.length === 0 ? (
          <p className="p-6 text-muted">No complaints yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="border-b border-line">
                <tr>
                  <th className={ui.th}>Received</th>
                  <th className={ui.th}>Buyer app</th>
                  <th className={ui.th}>Order</th>
                  <th className={ui.th}>Category</th>
                  <th className={ui.th}>Status</th>
                  <th className={ui.th}>Answer by</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((c, i) => (
                  <tr key={i} className={c.overdue ? 'bg-danger/5 text-danger' : undefined}>
                    <td className={ui.td}><a href={`/admin/complaints/${c.ref}`} className="font-medium text-brand hover:underline">{when(c.receivedAt)}</a></td>
                    <td className={`${ui.td} break-all`}>{c.buyer}</td>
                    <td className={`${ui.td} break-all`}>{c.orderId ?? '—'}</td>
                    <td className={ui.td}>{c.category || '—'}</td>
                    <td className={ui.td}>
                      <span className="rounded-full bg-canvas px-2.5 py-1 text-xs font-semibold text-ink">
                        {c.status}{c.level === 'GRIEVANCE' ? ' · grievance' : ''}
                      </span>
                    </td>
                    <td className={`${ui.td} whitespace-nowrap`}>
                      {c.open ? when(c.resolveBy) : '—'}
                      {c.overdue ? ' · overdue' : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="mt-4">
        <Pager page={page} pageSize={PAGE} total={complaints.length} hrefFor={n => `/admin/complaints?page=${n}`} />
      </div>
    </>
  );
}
