import { DownloadSimple } from '@phosphor-icons/react/ssr';
import { PageHeader, Stat } from '@/components/page-header';
import { SettlementAction } from '@/components/settlement-action';
import { settlementOverview } from '@/lib/settlements';
import { ui } from '@/lib/ui';

export const dynamic = 'force-dynamic';

const money = (v: number) => v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const n = 'text-right tabular-nums';

export default async function SettlementsPage() {
  let overview;
  try {
    overview = await settlementOverview();
  } catch {
    return <PageHeader title="Settlements">The settlements could not be loaded. Try again in a minute.</PageHeader>;
  }
  const { payouts, receivables, days, feePercent } = overview;
  const total = days.reduce(
    (t, d) => ({ orders: t.orders + d.orders, billable: t.billable + d.billable, platform: t.platform + d.platform, riders: t.riders + d.riders, unpaid: t.unpaid + d.unpaid, notReceived: t.notReceived + d.notReceived }),
    { orders: 0, billable: 0, platform: 0, riders: 0, unpaid: 0, notReceived: 0 },
  );
  const owedToRiders = payouts.reduce((s, p) => s + p.amount, 0);
  const owedByBuyers = receivables.reduce((s, r) => s + r.amount, 0);

  return (
    <>
      <PageHeader
        title="Settlements"
        actions={<a href="/api/settlements/csv" className={ui.buttonGhost}><DownloadSimple size={16} aria-hidden="true" />Download CSV</a>}
      >
        Money for finished deliveries. This page records payments you made or received; it does not move money. Omni keeps {feePercent}% of each fee and the rider gets the rest, paid the next day.
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Owed to riders now" value={`₹${money(owedToRiders)}`} note={`${payouts.length} ${payouts.length === 1 ? 'rider' : 'riders'}`} />
        <Stat label="Owed by buyer apps" value={`₹${money(owedByBuyers)}`} note={`${receivables.length} ${receivables.length === 1 ? 'app' : 'apps'}`} />
        <Stat label="Billed, last 30 days" value={`₹${money(total.billable)}`} note={`${total.orders} deliveries`} />
      </div>

      <div className="space-y-6">
        <section className={`${ui.panel} p-0 sm:p-0`} aria-labelledby="riders">
          <h2 id="riders" className="border-b border-line px-5 py-4 text-lg font-semibold">Riders to pay</h2>
          {payouts.length === 0 ? (
            <p className="px-5 py-5 text-muted">Nobody is owed anything right now.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead className="border-b border-line">
                  <tr>
                    <th className={ui.th}>Rider</th><th className={ui.th}>Bank account</th>
                    <th className={`${ui.th} text-right`}>Orders</th><th className={`${ui.th} text-right`}>Amount ₹</th>
                    <th className={ui.th}>Owed since</th><th className={ui.th}>Paid by transfer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {payouts.map(p => (
                    <tr key={p.driverId}>
                      <td className={ui.td}>{p.name}{p.phone && <span className="block text-muted">{p.phone}</span>}</td>
                      <td className={ui.td}>{p.holder || '—'}<span className="block text-muted">{p.account ? `${p.account} · ${p.ifsc}` : 'No account saved'}</span></td>
                      <td className={`${ui.td} ${n}`}>{p.orders}</td>
                      <td className={`${ui.td} ${n} font-semibold`}>{money(p.amount)}</td>
                      <td className={`${ui.td} whitespace-nowrap`}>{p.oldest}</td>
                      <td className={ui.td}><SettlementAction url="/api/settlements/pay" target={{ driverId: p.driverId }} label="Mark paid" amount={money(p.amount)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={`${ui.panel} p-0 sm:p-0`} aria-labelledby="buyers">
          <h2 id="buyers" className="border-b border-line px-5 py-4 text-lg font-semibold">Buyer apps that owe us</h2>
          {receivables.length === 0 ? (
            <p className="px-5 py-5 text-muted">Nothing outstanding.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead className="border-b border-line">
                  <tr>
                    <th className={ui.th}>Buyer app</th><th className={`${ui.th} text-right`}>Orders</th>
                    <th className={`${ui.th} text-right`}>Amount ₹</th><th className={ui.th}>Oldest</th><th className={ui.th}>Payment received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {receivables.map(r => (
                    <tr key={r.bapId}>
                      <td className={`${ui.td} break-all`}>{r.bapId}</td>
                      <td className={`${ui.td} ${n}`}>{r.orders}</td>
                      <td className={`${ui.td} ${n} font-semibold`}>{money(r.amount)}</td>
                      <td className={`${ui.td} whitespace-nowrap`}>{r.oldest}</td>
                      <td className={ui.td}><SettlementAction url="/api/settlements/receive" target={{ bapId: r.bapId }} label="Mark received" amount={money(r.amount)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={`${ui.panel} p-0 sm:p-0`} aria-labelledby="days">
          <h2 id="days" className="border-b border-line px-5 py-4 text-lg font-semibold">Last 30 days</h2>
          {days.length === 0 ? (
            <p className="px-5 py-5 text-muted">No finished deliveries yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead className="border-b border-line">
                  <tr>
                    <th className={ui.th}>Day</th>
                    {['Orders', 'Billed ₹', 'Omni ₹', 'Riders ₹', 'Riders unpaid ₹', 'Not received ₹'].map(h => <th key={h} className={`${ui.th} text-right`}>{h}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {days.map(d => (
                    <tr key={d.date}>
                      <td className={ui.td}>{d.date}</td><td className={`${ui.td} ${n}`}>{d.orders}</td><td className={`${ui.td} ${n}`}>{money(d.billable)}</td>
                      <td className={`${ui.td} ${n}`}>{money(d.platform)}</td><td className={`${ui.td} ${n}`}>{money(d.riders)}</td>
                      <td className={`${ui.td} ${n}`}>{money(d.unpaid)}</td><td className={`${ui.td} ${n}`}>{money(d.notReceived)}</td>
                    </tr>
                  ))}
                  <tr className="bg-canvas/60 font-bold">
                    <td className={ui.td}>Total</td><td className={`${ui.td} ${n}`}>{total.orders}</td><td className={`${ui.td} ${n}`}>{money(total.billable)}</td>
                    <td className={`${ui.td} ${n}`}>{money(total.platform)}</td><td className={`${ui.td} ${n}`}>{money(total.riders)}</td>
                    <td className={`${ui.td} ${n}`}>{money(total.unpaid)}</td><td className={`${ui.td} ${n}`}>{money(total.notReceived)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
