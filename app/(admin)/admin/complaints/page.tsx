import { ArrowSquareOut } from '@phosphor-icons/react/ssr';
import { PageHeader, Stat } from '@/components/page-header';
import { recentComplaints } from '@/lib/complaints';
import { ui } from '@/lib/ui';

export const dynamic = 'force-dynamic';

const DESK = 'https://api.omnimu.in/admin/complaints/';
const when = (d: Date | null) =>
  d ? d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : '—';

export default async function ComplaintsPage() {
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

  return (
    <>
      <PageHeader
        title="Complaints"
        actions={<a href={DESK} className={ui.buttonGhost}>Open complaints desk<ArrowSquareOut size={16} aria-hidden="true" /></a>}
      >
        Complaints that buyer apps send us about deliveries. To answer one, use the complaints desk.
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
                {complaints.map((c, i) => (
                  <tr key={i} className={c.overdue ? 'bg-danger/5 text-danger' : undefined}>
                    <td className={ui.td}>{when(c.receivedAt)}</td>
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
    </>
  );
}
