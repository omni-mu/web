'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, PaperPlaneTilt, Warning, WarningCircle } from '@phosphor-icons/react/ssr';
import { postJson } from '@/lib/post-json';
import { ui } from '@/lib/ui';

type Kind = 'request-info' | 'propose' | 'resolve';

// Everything here is sent to the other company, so each button needs a second click to go.
export function ComplaintActions({ reference, maxRefund }: { reference: string; maxRefund: number }) {
  const router = useRouter();
  const [question, setQuestion] = useState('');
  const [refund, setRefund] = useState(false);
  const [amount, setAmount] = useState('');
  const [refundNote, setRefundNote] = useState('');
  const [noAction, setNoAction] = useState(false);
  const [noActionNote, setNoActionNote] = useState('');
  const [note, setNote] = useState('');
  const [armed, setArmed] = useState<Kind | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const body = (kind: Kind) =>
    kind === 'request-info'
      ? { question }
      : kind === 'resolve'
        ? { note }
        : {
            options: [
              refund && { code: 'REFUND', refundAmount: Number(amount), note: refundNote },
              noAction && { code: 'NO_ACTION', note: noActionNote },
            ].filter(Boolean),
          };

  const ready: Record<Kind, boolean> = {
    'request-info': question.trim() !== '',
    propose: (refund || noAction) && (!refund || (Number(amount) > 0 && Number(amount) <= maxRefund && refundNote.trim() !== '')) && (!noAction || noActionNote.trim() !== ''),
    resolve: note.trim() !== '',
  };

  async function go(kind: Kind) {
    if (armed !== kind) {
      setArmed(kind);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setArmed(null), 5000);
      return;
    }
    setBusy(true);
    setMessage(null);
    const result = await postJson(`/api/complaints/${reference}/${kind}`, body(kind));
    setBusy(false);
    setArmed(null);
    if (result.ok) {
      setMessage({ ok: true, text: 'Sent to the buyer app.' });
      setQuestion(''); setNote(''); setAmount(''); setRefundNote(''); setNoActionNote(''); setRefund(false); setNoAction(false);
      router.refresh();
    } else {
      setMessage({ ok: false, text: result.error });
    }
  }

  const send = (kind: Kind, label: string) => (
    <button
      type="button"
      disabled={busy || !ready[kind]}
      onClick={() => go(kind)}
      className={`${ui.button} disabled:opacity-45 ${armed === kind ? 'bg-accent text-brand-dark hover:bg-accent' : ''}`}
    >
      <PaperPlaneTilt size={18} aria-hidden="true" />
      {armed === kind ? 'Confirm: this cannot be taken back' : label}
    </button>
  );

  const block = 'space-y-3 px-5 py-5 sm:px-6';
  const heading = 'text-base font-semibold';

  return (
    <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
      <p className="flex items-start gap-2 bg-accent/15 px-5 py-3 text-sm text-brand-dark sm:px-6">
        <Warning size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
        Everything here is sent to the buyer app that raised the complaint, and cannot be taken back.
      </p>

      <section className={block} aria-labelledby="ask">
        <h2 id="ask" className={heading}>Ask for information</h2>
        <textarea aria-label="Question" rows={3} className={ui.textarea} placeholder="What do you need to know?" value={question} onChange={e => setQuestion(e.target.value)} />
        {send('request-info', 'Send question')}
      </section>

      <section className={block} aria-labelledby="offer">
        <h2 id="offer" className={heading}>Offer a resolution</h2>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="size-4 accent-brand" checked={refund} onChange={e => setRefund(e.target.checked)} />
            Refund
          </label>
          {refund && (
            <div className="grid gap-2 sm:grid-cols-[10rem_1fr]">
              <input inputMode="decimal" aria-label="Refund amount in rupees" placeholder={`₹ up to ${maxRefund}`} className={ui.input} value={amount} onChange={e => setAmount(e.target.value)} />
              <input aria-label="Why this refund" placeholder="What you are refunding and why" className={ui.input} value={refundNote} onChange={e => setRefundNote(e.target.value)} />
            </div>
          )}
        </div>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="size-4 accent-brand" checked={noAction} onChange={e => setNoAction(e.target.checked)} />
            No action
          </label>
          {noAction && <input aria-label="Why no action is due" placeholder="Why no action is due" className={ui.input} value={noActionNote} onChange={e => setNoActionNote(e.target.value)} />}
        </div>
        <p className="text-sm text-muted">A refund offered here is a promise. It is not paid automatically.</p>
        {send('propose', 'Send offer')}
      </section>

      <section className={block} aria-labelledby="done">
        <h2 id="done" className={heading}>Mark resolved</h2>
        <textarea aria-label="How it was resolved" rows={2} className={ui.textarea} placeholder="How was it resolved?" value={note} onChange={e => setNote(e.target.value)} />
        {send('resolve', 'Mark resolved')}
      </section>

      <div role="status" aria-live="polite" className={message ? 'px-5 py-4 sm:px-6' : 'hidden'}>
        {message && (
          <p className={message.ok ? ui.ok : ui.error}>
            {message.ok ? <CheckCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> : <WarningCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />}
            <span>{message.text}</span>
          </p>
        )}
      </div>
    </div>
  );
}
