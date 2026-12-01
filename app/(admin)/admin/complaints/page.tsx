import { recentComplaints } from '@/lib/complaints';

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
      <main>
        <section className="card wide" aria-labelledby="title">
          <h1 id="title">Delivery complaints</h1>
          <p className="lede">The complaints could not be loaded. Try again in a minute.</p>
        </section>
      </main>
    );
  }
  const open = complaints.filter(c => c.open);
  const overdue = open.filter(c => c.overdue);

  return (
    <>
      <main>
        <section className="card table" aria-labelledby="title">
          <header className="brand">
            <img src="/logo.svg" alt="Omni Captain" width={48} height={48} />
            <span>Captain Admin</span>
          </header>

          <h1 id="title">Delivery complaints</h1>
          <p className="lede">
            {open.length === 0
              ? 'No open complaints.'
              : `${open.length} open${overdue.length ? `, ${overdue.length} past the time the buyer app expects an answer` : ''}.`}{' '}
            To answer one, open the <a href={DESK}>complaints desk</a>.
          </p>

          {complaints.length > 0 && (
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>Received</th>
                    <th>Buyer app</th>
                    <th>Order</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Answer by</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((c, i) => (
                    <tr key={i} className={c.overdue ? 'late' : undefined}>
                      <td>{when(c.receivedAt)}</td>
                      <td>{c.buyer}</td>
                      <td>{c.orderId ?? '—'}</td>
                      <td>{c.category || '—'}</td>
                      <td>
                        {c.status}
                        {c.level === 'GRIEVANCE' ? ' (grievance)' : ''}
                      </td>
                      <td>
                        {c.open ? when(c.resolveBy) : '—'}
                        {c.overdue ? ' — overdue' : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <footer className="band">
        <span>Omni</span>
        <b>Captain</b>
      </footer>
    </>
  );
}
