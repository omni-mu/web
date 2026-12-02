'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { postJson } from '@/lib/post-json';
import { ui } from '@/lib/ui';

type Props = { url: string; target: Record<string, string>; label: string; amount: string };

// Pay or receive: the bank reference is typed in the row, and the line leaves the list once it is saved.
export function SettlementAction({ url, target, label, amount }: Props) {
  const router = useRouter();
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const result = await postJson(url, { ...target, reference });
    setBusy(false);
    if (result.ok) router.refresh();
    else setError(result.error);
  }

  return (
    <form onSubmit={save} className="flex min-w-60 flex-wrap items-center gap-2">
      <input
        aria-label={`Bank reference for ₹${amount}`}
        placeholder="Bank reference (UTR)"
        maxLength={100}
        required
        className={`${ui.input} h-9 min-w-36 flex-1 rounded-full text-sm`}
        value={reference}
        onChange={event => setReference(event.target.value)}
      />
      <button type="submit" disabled={busy} className={`${ui.button} h-9 px-4`}>{busy ? 'Saving…' : label}</button>
      {error && <span role="alert" className="basis-full text-sm text-danger">{error}</span>}
    </form>
  );
}
