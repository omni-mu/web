import type { ReactNode } from 'react';

export function PageHeader({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {children && <p className="mt-1.5 max-w-2xl text-pretty text-muted">{children}</p>}
      </div>
      {actions}
    </header>
  );
}

export function Stat({ label, value, note, href, tone }: { label: string; value: string; note?: string; href?: string; tone?: 'warn' }) {
  const body = (
    <>
      <span className="text-sm font-medium text-muted">{label}</span>
      <strong className={`mt-1 block text-3xl font-bold tracking-tight tabular-nums ${tone === 'warn' ? 'text-danger' : ''}`}>{value}</strong>
      {note && <span className="mt-1 block text-sm text-muted">{note}</span>}
    </>
  );
  const cls = 'block rounded-2xl border border-line bg-white p-5';
  return href ? (
    <a href={href} className={`${cls} transition hover:border-brand focus-visible:outline-2 focus-visible:outline-brand`}>{body}</a>
  ) : (
    <div className={cls}>{body}</div>
  );
}
