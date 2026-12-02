'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CaretRight, Check, CheckCircle, UserCheck, WarningCircle, X } from '@phosphor-icons/react/ssr';
import { postJson } from '@/lib/post-json';
import { ui } from '@/lib/ui';
import type { PendingDriver } from '@/lib/drivers';
import { ApproveForm } from './approve-form';
import { DriverDetailsPanel } from './driver-details';
import { SearchBox } from './search-box';

type Tab = 'ready' | 'incomplete' | 'recent';

const ago = (iso: string) => {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  const f = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  if (mins < 60) return f.format(-Math.max(mins, 0), 'minute');
  if (mins < 60 * 48) return f.format(-Math.round(mins / 60), 'hour');
  return f.format(-Math.round(mins / 1440), 'day');
};

const initials = (d: PendingDriver) => (d.name || d.email || '?').split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(s => s[0]?.toUpperCase()).join('');

function Chip({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${ok ? 'bg-brand/10 text-brand-dark' : 'bg-danger/10 text-danger'}`}>
      {ok ? <Check size={13} weight="bold" aria-hidden="true" /> : <X size={13} weight="bold" aria-hidden="true" />}
      {label}
      <span className="sr-only">{ok ? 'provided' : 'missing'}</span>
    </span>
  );
}

export function ApproveBoard({ review, recent }: { review: PendingDriver[]; recent: PendingDriver[] }) {
  const router = useRouter();
  const ready = review.filter(d => d.ready);
  const incomplete = review.filter(d => !d.ready);
  const [tab, setTab] = useState<Tab>(ready.length ? 'ready' : incomplete.length ? 'incomplete' : 'recent');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const list = tab === 'ready' ? ready : tab === 'incomplete' ? incomplete : recent;
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? list.filter(d => `${d.name} ${d.email} ${d.phone} ${d.plate}`.toLowerCase().includes(q)) : list;
  }, [list, query]);

  // A second click within a few seconds confirms, so one slip never makes a driver live.
  function arm(key: string) {
    setConfirm(key);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setConfirm(null), 4000);
  }

  async function approve(ids: string[], label: string) {
    setBusy(true);
    setMessage(null);
    const result = await postJson<{ approved: number }>('/api/approve/drivers', { ids });
    setBusy(false);
    setConfirm(null);
    if (result.ok) {
      setSelected(new Set());
      setMessage({ ok: true, text: `${label} approved and can now go online.` });
      router.refresh();
    } else {
      setMessage({ ok: false, text: result.error });
    }
  }

  const toggle = (id: string) =>
    setSelected(s => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const allShownSelected = shown.length > 0 && shown.every(d => selected.has(d.id));

  const tabs: { id: Tab; label: string; n: number }[] = [
    { id: 'ready', label: 'Ready to review', n: ready.length },
    { id: 'incomplete', label: 'Still signing up', n: incomplete.length },
    { id: 'recent', label: 'Recently approved', n: recent.length },
  ];

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Drivers" className="flex gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-1">
        {tabs.map(t => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => { setTab(t.id); setSelected(new Set()); setConfirm(null); }}
            className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === t.id ? 'bg-brand text-white' : 'text-muted hover:bg-canvas'}`}
          >
            {t.label}
            <span className={`rounded-full px-2 text-xs ${tab === t.id ? 'bg-white/20' : 'bg-canvas'}`}>{t.n}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBox value={query} onChange={setQuery} placeholder="Search name, email, phone or plate" />
        {tab === 'ready' && shown.length > 0 && (
          <>
            <label className="flex items-center gap-2 text-sm text-muted">
              <input type="checkbox" className="size-4 accent-brand" checked={allShownSelected}
                onChange={() => setSelected(allShownSelected ? new Set() : new Set(shown.map(d => d.id)))} />
              Select all
            </label>
            {selected.size > 0 && (
              <button
                type="button"
                disabled={busy}
                className={`${ui.button} ${confirm === 'bulk' ? 'bg-accent text-brand-dark hover:bg-accent' : ''}`}
                onClick={() => (confirm === 'bulk' ? approve([...selected], `${selected.size} drivers`) : arm('bulk'))}
              >
                <UserCheck size={18} aria-hidden="true" />
                {confirm === 'bulk' ? `Confirm: approve ${selected.size}` : `Approve ${selected.size} selected`}
              </button>
            )}
          </>
        )}
      </div>

      <div role="status" aria-live="polite" className="min-h-5">
        {message && (
          <p className={message.ok ? ui.ok : ui.error}>
            {message.ok ? <CheckCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> : <WarningCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />}
            <span>{message.text}</span>
          </p>
        )}
      </div>

      {shown.length === 0 ? (
        <p className={`${ui.panel} text-muted`}>
          {query ? 'No drivers match that search.' : tab === 'ready' ? 'No one is waiting for approval.' : tab === 'incomplete' ? 'Nobody is part-way through sign-up.' : 'No approvals yet.'}
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {shown.map(d => (
            <li key={d.id} className="px-4 py-4 sm:px-5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              {tab === 'ready' && (
                <input type="checkbox" aria-label={`Select ${d.name || d.email}`} className="size-4 accent-brand" checked={selected.has(d.id)} onChange={() => toggle(d.id)} />
              )}
              <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-brand/10 text-sm font-bold text-brand-dark">{initials(d)}</span>
              <div className="min-w-0 flex-1 basis-56">
                <p className="truncate font-semibold">{d.name || <span className="text-muted">Name not entered yet</span>}</p>
                <p className="truncate text-sm text-muted">{d.email}{d.phone ? ` · ${d.phone}` : ''}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Chip ok={d.license} label="Licence" />
                  <Chip ok={d.plate !== ''} label={d.plate ? `${d.vehicle || 'Vehicle'} ${d.plate}` : 'Vehicle'} />
                  <Chip ok={d.bank} label="Bank" />
                  {d.score !== null && <span className="rounded-full bg-canvas px-2 py-0.5 text-xs font-medium text-muted">AI check {Math.round(d.score)}%</span>}
                </div>
                <button
                  type="button"
                  aria-expanded={open === d.id}
                  aria-controls={`details-${d.id}`}
                  onClick={() => setOpen(open === d.id ? null : d.id)}
                  className="mt-2 inline-flex items-center gap-1 rounded-md text-sm font-medium text-brand hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <CaretRight size={16} aria-hidden="true" className={`transition ${open === d.id ? 'rotate-90' : ''}`} />
                  {open === d.id ? 'Hide details' : 'Licence, bank and documents'}
                </button>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted">{tab === 'recent' ? `Approved ${ago(d.approvedAt ?? d.since)}` : `Joined ${ago(d.since)}`}</span>
                {tab !== 'recent' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => (confirm === d.id ? approve([d.id], d.name || d.email) : arm(d.id))}
                    className={`${ui.button} ${confirm === d.id ? 'bg-accent text-brand-dark hover:bg-accent' : d.ready ? '' : 'bg-muted hover:bg-ink'}`}
                  >
                    {confirm === d.id ? <Check size={18} aria-hidden="true" /> : <UserCheck size={18} aria-hidden="true" />}
                    {confirm === d.id ? 'Confirm' : d.ready ? 'Approve' : 'Approve anyway'}
                  </button>
                )}
              </div>
              </div>
              {open === d.id && (
                <div id={`details-${d.id}`} className="mt-4 rounded-xl bg-canvas/60 p-4 sm:p-5">
                  <DriverDetailsPanel id={d.id} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <details className={`${ui.panel} group`}>
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
          <CaretRight size={18} aria-hidden="true" className="transition group-open:rotate-90" />
          Approve by email instead
        </summary>
        <div className="mt-4 max-w-xl">
          <ApproveForm onApproved={() => router.refresh()} />
        </div>
      </details>
    </div>
  );
}
