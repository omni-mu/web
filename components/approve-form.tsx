'use client';

import { FormEvent, useRef, useState } from 'react';
import { postJson } from '@/lib/post-json';
import { ui } from '@/lib/ui';
import { CheckCircle, WarningCircle } from '@phosphor-icons/react/ssr';

export type Approval = { email: string; approvedAt: string };

type Status = 'idle' | 'loading' | 'success' | 'error';

const formatTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function ApproveForm({ onApproved }: { onApproved: (approval: Approval) => void }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const isLoading = status === 'loading';
  const hasError = status === 'error';

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus('loading');
    const result = await postJson<{ email: string }>('/api/approve', { email });
    if (result.ok) {
      setStatus('success');
      setMessage(result.data.email);
      setEmail('');
      onApproved({ email: result.data.email, approvedAt: formatTime() });
    } else {
      setStatus('error');
      setMessage(result.error);
    }
    inputRef.current?.focus();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label htmlFor="driver-email" className={ui.label}>Driver email</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="driver-email"
          ref={inputRef}
          type="email"
          inputMode="email"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          required
          aria-invalid={hasError}
          aria-describedby="feedback"
          placeholder="driver@example.com"
          className={ui.input}
          value={email}
          onChange={event => {
            setEmail(event.target.value);
            if (!isLoading) setStatus('idle');
          }}
        />
        <button type="submit" disabled={isLoading} className={`${ui.button} h-11 shrink-0`}>{isLoading ? 'Approving…' : 'Approve'}</button>
      </div>
      <div id="feedback" role="status" aria-live="polite" className="min-h-6">
        {status === 'success' && (
          <p className={ui.ok}>
            <CheckCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span><strong>{message}</strong> is verified and can go online.</span>
          </p>
        )}
        {hasError && (
          <p className={ui.error}>
            <WarningCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{message}</span>
          </p>
        )}
      </div>
    </form>
  );
}
