import { ArrowLeft } from '@phosphor-icons/react/ssr';
import { notFound } from 'next/navigation';
import { ComplaintActions } from '@/components/complaint-actions';
import { PageHeader } from '@/components/page-header';
import { UUID, deskConfigured, desk } from '@/lib/complaints-api';
import { ui } from '@/lib/ui';

export const dynamic = 'force-dynamic';

const when = (t?: string | null) => (t ? new Date(t).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : '—');
const text = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : JSON.stringify(v));
const words = (v: unknown) => text(v).toLowerCase().replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());
const money = (v: unknown) => (typeof v === 'number' ? `₹${v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—');

export default async function ComplaintPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  if (!UUID.test(ref)) notFound();

  const back = (
    <a href="/admin/complaints" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
      <ArrowLeft size={16} aria-hidden="true" />
      All complaints
    </a>
  );

  if (!deskConfigured()) {
    return (
      <>
        {back}
        <PageHeader title="Complaint">
          The complaints desk is not connected yet. Set <code>LOGISTICS_ADMIN_TOKEN</code> in the web project&apos;s environment, then redeploy.
        </PageHeader>
      </>
    );
  }

  const result = await desk(`/${ref}`);
  if (result.status === 404) notFound();
  if (!result.ok) {
    return (
      <>
        {back}
        <PageHeader title="Complaint">{text(result.data?.error) || 'Could not load this complaint. Try again in a minute.'}</PageHeader>
      </>
    );
  }

  const { complaint, delivery } = result.data as { complaint: any; delivery: any };
  const open = complaint.status !== 'RESOLVED' && complaint.status !== 'CLOSED';
  const said = complaint.description ?? complaint.descriptor ?? {};
  const actions: any[] = complaint.actions ?? [];

  const facts: [string, string][] = [
    ['Order', text(delivery.orderId)],
    ['Delivery state', text(delivery.state)],
    ['Delivery fee', money(delivery.fee)],
    ['Most that can be refunded', money(delivery.total)],
    ['Ordered', when(delivery.createdAt)],
    ['Picked up', when(delivery.pickedUpAt)],
    ['Delivered', when(delivery.deliveredAt)],
    ['Rider', delivery.rider ? [delivery.rider.name, delivery.rider.phone].filter(Boolean).join(' · ') : '—'],
  ];

  return (
    <>
      {back}
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{words(complaint.category) || 'Delivery'} complaint</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${open ? 'bg-accent/30 text-brand-dark' : 'bg-brand/10 text-brand-dark'}`}>{words(complaint.status)}</span>
          {complaint.sub_category ? <span>{words(complaint.sub_category)}</span> : null}
          <span className="break-all">Reference {text(complaint.id)}</span>
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-6">
          <section className={ui.panel} aria-labelledby="said">
            <h2 id="said" className="mb-2 text-lg font-semibold">What they said</h2>
            <p className="font-medium">{text(said.short_desc) || text(said.code) || '—'}</p>
            {said.long_desc && <p className="mt-2 whitespace-pre-wrap text-muted">{text(said.long_desc)}</p>}
          </section>

          <section className={ui.panel} aria-labelledby="delivery">
            <h2 id="delivery" className="mb-3 text-lg font-semibold">The delivery</h2>
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{k}</dt>
                  <dd className="mt-0.5 break-words text-sm">{v || '—'}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={ui.panel} aria-labelledby="history">
            <h2 id="history" className="mb-3 text-lg font-semibold">History</h2>
            {actions.length === 0 ? (
              <p className="text-muted">Nothing yet.</p>
            ) : (
              <ol className="space-y-3">
                {actions.map((a, i) => (
                  <li key={i} className="border-l-2 border-line pl-4">
                    <p className="text-sm font-semibold">{text(a.descriptor?.code) || 'Update'} <span className="font-normal text-muted">· {text(a.action_by)}</span></p>
                    {a.descriptor?.short_desc && <p className="whitespace-pre-wrap text-sm">{text(a.descriptor.short_desc)}</p>}
                    <p className="text-xs text-muted">{when(a.updated_at)}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          {open ? (
            <ComplaintActions reference={ref} maxRefund={typeof delivery.total === 'number' ? delivery.total : 0} />
          ) : (
            <p className={`${ui.panel} text-muted`}>This complaint is {text(complaint.status).toLowerCase()}. Nothing more can be sent.</p>
          )}
        </aside>
      </div>
    </>
  );
}
