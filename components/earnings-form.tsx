'use client';

import { FormEvent, useState } from 'react';
import { SkippedEntry, todayInIndia } from '@/lib/earnings-input';
import { postJson } from '@/lib/post-json';
import { ui } from '@/lib/ui';
import { AlertIcon, CheckIcon } from './icons';

type Status = 'idle' | 'loading' | 'success' | 'error';
type Published = { date: string; saved: number; skipped: SkippedEntry[] };

const icon = 'mt-0.5 size-4 shrink-0 fill-none stroke-current stroke-2';

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });

export function EarningsForm() {
  const [date, setDate] = useState(todayInIndia);
  const [entries, setEntries] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [published, setPublished] = useState<Published | null>(null);

  const isLoading = status === 'loading';
  const hasError = status === 'error';

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus('loading');

    const result = await postJson<Published>('/api/earnings', { date, entries });

    if (result.ok) {
      setStatus('success');
      setPublished(result.data);
      setEntries('');
    } else {
      setStatus('error');
      setError(result.error);
    }
  }

  function markEdited() {
    if (!isLoading) setStatus('idle');
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="earnings-date" className={ui.label}>Day</label>
        <input
          id="earnings-date"
          type="date"
          required
          max={todayInIndia()}
          className={`${ui.input} sm:w-56`}
          value={date}
          onChange={event => {
            setDate(event.target.value);
            markEdited();
          }}
        />
      </div>

      <div>
        <label htmlFor="earnings-entries" className={ui.label}>Earnings, one driver per line</label>
        <textarea
          id="earnings-entries"
          required
          rows={9}
          spellCheck={false}
          autoCapitalize="none"
          aria-invalid={hasError}
          aria-describedby="feedback"
          placeholder={'driver@example.com, 1250\nanother@example.com, 980.50'}
          className={ui.textarea}
          value={entries}
          onChange={event => {
            setEntries(event.target.value);
            markEdited();
          }}
        />
      </div>

      <button type="submit" disabled={isLoading} className={`${ui.button} h-11`}>
        {isLoading ? 'Publishing…' : 'Publish leaderboard'}
      </button>

      <div id="feedback" role="status" aria-live="polite" className="min-h-6">
        {status === 'success' && published && (
          <>
            <p className={ui.ok}>
              <CheckIcon className={icon} />
              <span>
                <strong>{published.saved}</strong> {published.saved === 1 ? 'driver' : 'drivers'} saved for{' '}
                <strong>{formatDate(published.date)}</strong>. The leaderboard is updated.
              </span>
            </p>
            {published.skipped.length > 0 && <SkippedList skipped={published.skipped} />}
          </>
        )}
        {hasError && (
          <p className={ui.error} key={error}>
            <AlertIcon className={icon} />
            <span>{error}</span>
          </p>
        )}
      </div>
    </form>
  );
}

function SkippedList({ skipped }: { skipped: SkippedEntry[] }) {
  return (
    <div className="mt-4 border-t border-line pt-4">
      <h2 className="mb-2 text-sm font-semibold text-muted">Skipped ({skipped.length})</h2>
      <ul className="divide-y divide-line">
        {skipped.map(({ label, reason }) => (
          <li key={`${label}-${reason}`} className="flex flex-col justify-between gap-1 py-2 text-sm sm:flex-row sm:gap-4">
            <span className="min-w-0 truncate">{label}</span>
            <span className="text-muted sm:text-right">{reason}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
