'use client';

import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowCounterClockwise, CaretLeft, CaretRight, CheckCircle, ClipboardText, FloppyDisk, WarningCircle } from '@phosphor-icons/react/ssr';
import { parseEarningsLines } from '@/lib/earnings-input';
import { postJson } from '@/lib/post-json';
import { ui } from '@/lib/ui';
import type { SheetRow } from '@/lib/drivers';
import { Pager } from './pager';
import { SearchBox } from './search-box';

type Filter = 'all' | 'changed' | 'empty';

const PAGE = 25;
const AMOUNT = /^\d+(\.\d{1,2})?$/;
const fmt = (n: number | null) => (n === null ? '' : String(n));
const money = (n: number) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const shift = (date: string, days: number) => new Date(new Date(`${date}T00:00:00Z`).getTime() + days * 86_400_000).toISOString().slice(0, 10);
const nice = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function EarningsBoard({ date, today, drivers }: { date: string; today: string; drivers: SheetRow[] }) {
  const router = useRouter();
  const [saved, setSaved] = useState<Record<string, string>>(() => Object.fromEntries(drivers.map(d => [d.id, fmt(d.amount)])));
  const [values, setValues] = useState<Record<string, string>>(saved);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [paste, setPaste] = useState('');
  const [pasteNote, setPasteNote] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});

  const clean = (v: string) => v.replace(/[₹,\s]/g, '');
  const invalid = (id: string) => clean(values[id] ?? '') !== '' && !AMOUNT.test(clean(values[id] ?? ''));
  const changed = (id: string) => clean(values[id] ?? '') !== clean(saved[id] ?? '');

  const dirtyIds = drivers.filter(d => changed(d.id) && clean(values[d.id] ?? '') !== '').map(d => d.id);
  const badIds = drivers.filter(d => invalid(d.id)).map(d => d.id);
  const dirty = drivers.some(d => changed(d.id));
  const total = drivers.reduce((s, d) => s + (AMOUNT.test(clean(values[d.id] ?? '')) ? Number(clean(values[d.id])) : 0), 0);
  const filled = drivers.filter(d => AMOUNT.test(clean(values[d.id] ?? ''))).length;

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drivers.filter(d => {
      if (q && !`${d.name} ${d.email}`.toLowerCase().includes(q)) return false;
      if (filter === 'changed') return changed(d.id);
      if (filter === 'empty') return clean(values[d.id] ?? '') === '';
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drivers, query, filter, values, saved]);

  const rows = shown.slice((page - 1) * PAGE, page * PAGE);
  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE));
  if (page > pageCount) setPage(pageCount);

  const go = (to: string) => router.push(`/admin/earnings?date=${to}`);

  async function save() {
    setBusy(true);
    setMessage(null);
    const lines = dirtyIds.map(id => `${drivers.find(d => d.id === id)!.email}, ${clean(values[id])}`).join('\n');
    const result = await postJson<{ saved: number; skipped: { label: string; reason: string }[] }>('/api/earnings', { date, entries: lines });
    setBusy(false);
    if (result.ok) {
      setSaved(values);
      setMessage({
        ok: true,
        text: `Saved ${result.data.saved} ${result.data.saved === 1 ? 'driver' : 'drivers'} for ${nice(date)}. The leaderboard shows the day you updated most recently.${result.data.skipped.length ? ` Skipped: ${result.data.skipped.map(s => `${s.label} (${s.reason})`).join('; ')}` : ''}`,
      });
      router.refresh();
    } else {
      setMessage({ ok: false, text: result.error });
    }
  }

  function fromPaste() {
    const { entries, rejected } = parseEarningsLines(paste);
    const byEmail = new Map(drivers.map(d => [d.email, d.id]));
    const next = { ...values };
    const notes = rejected.map(r => `${r.label}: ${r.reason}`);
    let used = 0;
    for (const e of entries) {
      const id = byEmail.get(e.email);
      if (id) { next[id] = String(e.amount); used++; } else notes.push(`${e.email}: not an approved driver`);
    }
    setValues(next);
    setPasteNote([`${used} ${used === 1 ? 'row' : 'rows'} filled in. Check them below, then save.`, ...notes]);
    if (used) setPaste('');
  }

  function focusNext(id: string) {
    const i = shown.findIndex(d => d.id === id);
    const next = shown[i + 1];
    if (!next) return;
    if (i + 1 >= page * PAGE) {
      // Past the last row of the page: move on to the next page and start at its first row.
      setPage(page + 1);
      setTimeout(() => inputs.current[next.id]?.focus(), 50);
    } else {
      inputs.current[next.id]?.focus();
    }
  }

  return (
    <div className="space-y-4 pb-24">
      <section className={`${ui.panel} flex flex-wrap items-end gap-4`} aria-label="Choose the day">
        <div>
          <label htmlFor="day" className={ui.label}>Day</label>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Previous day" disabled={dirty} onClick={() => go(shift(date, -1))} className={`${ui.buttonGhost} w-10 px-0`}><CaretLeft size={20} aria-hidden="true" /></button>
            <input id="day" type="date" max={today} value={date} disabled={dirty} className={`${ui.input} w-44`}
              onChange={e => e.target.value && e.target.value <= today && go(e.target.value)} />
            <button type="button" aria-label="Next day" disabled={dirty || date >= today} onClick={() => go(shift(date, 1))} className={`${ui.buttonGhost} w-10 px-0`}><CaretRight size={20} aria-hidden="true" /></button>
          </div>
        </div>
        <p className="pb-2 text-sm text-muted">
          {dirty ? 'Save or discard your changes before switching day.' : `${nice(date)} · ${filled} of ${drivers.length} drivers have an amount`}
        </p>
      </section>

      <details className={`${ui.panel} group`}>
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
          <CaretRight size={18} aria-hidden="true" className="transition group-open:rotate-90" />
          <ClipboardText size={18} aria-hidden="true" />
          Paste from a spreadsheet
        </summary>
        <div className="mt-4 space-y-3">
          <label htmlFor="paste" className={ui.label}>One driver per line: email, amount</label>
          <textarea id="paste" rows={5} spellCheck={false} className={ui.textarea} value={paste} onChange={e => setPaste(e.target.value)}
            placeholder={'driver@example.com, 1250\nanother@example.com, 980.50'} />
          <button type="button" className={ui.buttonGhost} disabled={!paste.trim()} onClick={fromPaste}>Fill the table</button>
          {pasteNote.length > 0 && (
            <ul className="space-y-1 text-sm text-muted" aria-live="polite">{pasteNote.map((n, i) => <li key={i}>{n}</li>)}</ul>
          )}
        </div>
      </details>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBox value={query} onChange={q => { setQuery(q); setPage(1); }} placeholder="Search name or email" />
        <div role="group" aria-label="Show" className="flex gap-1 rounded-full border border-line bg-white p-1">
          {([['all', 'All'], ['changed', 'Changed'], ['empty', 'No amount']] as [Filter, string][]).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => { setFilter(id); setPage(1); }}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${filter === id ? 'bg-brand text-white' : 'text-muted hover:bg-canvas'}`}>{label}</button>
          ))}
        </div>
      </div>

      {drivers.length === 0 ? (
        <p className={`${ui.panel} text-muted`}>No approved drivers yet. Approve a driver first.</p>
      ) : shown.length === 0 ? (
        <p className={`${ui.panel} text-muted`}>No drivers match.</p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {rows.map(d => (
            <li key={d.id} className={`flex items-center gap-4 px-4 py-3 sm:px-5 ${changed(d.id) ? 'bg-accent/10' : ''}`}>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{d.name}</p>
                <p className="truncate text-sm text-muted">{d.email}</p>
              </div>
              <label className="sr-only" htmlFor={`a-${d.id}`}>Amount for {d.name}</label>
              <div className="relative w-36 shrink-0">
                <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">₹</span>
                <input
                  id={`a-${d.id}`}
                  ref={el => { inputs.current[d.id] = el; }}
                  inputMode="decimal"
                  placeholder="0"
                  autoComplete="off"
                  aria-invalid={invalid(d.id)}
                  className={`${ui.input} pl-8 text-right tabular-nums`}
                  value={values[d.id] ?? ''}
                  onChange={e => setValues(v => ({ ...v, [d.id]: e.target.value }))}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); focusNext(d.id); } }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <Pager page={page} pageSize={PAGE} total={shown.length} onPage={setPage} />

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 sm:px-4">
          <p className="text-sm text-muted">Total <strong className="ml-1 text-base tabular-nums text-ink">₹{money(total)}</strong></p>
          <div role="status" aria-live="polite" className="min-w-0 flex-1 text-sm">
            {message ? (
              <span className={`flex items-start gap-1.5 ${message.ok ? 'text-brand-dark' : 'text-danger'}`}>
                {message.ok ? <CheckCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> : <WarningCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />}
                {message.text}
              </span>
            )
              : badIds.length ? <span className="text-danger">{badIds.length} {badIds.length === 1 ? 'amount is' : 'amounts are'} not a number like 1250 or 1250.50.</span>
              : dirty ? <span className="text-muted">{dirtyIds.length} to save</span> : null}
          </div>
          {dirty && <button type="button" className={ui.buttonGhost} disabled={busy} onClick={() => { setValues(saved); setMessage(null); }}><ArrowCounterClockwise size={16} aria-hidden="true" />Discard</button>}
          <button type="button" className={`${ui.button} h-11`} disabled={busy || dirtyIds.length === 0 || badIds.length > 0} onClick={save}>
            <FloppyDisk size={18} aria-hidden="true" />
            {busy ? 'Saving…' : `Save ${dirtyIds.length || ''} ${dirtyIds.length === 1 ? 'amount' : 'amounts'}`.replace('  ', ' ')}
          </button>
        </div>
      </div>
    </div>
  );
}
