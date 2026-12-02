'use client';

import { FormEvent, useState } from 'react';
import { postJson } from '@/lib/post-json';
import { ui } from '@/lib/ui';
import { WarningCircle } from '@phosphor-icons/react/ssr';

export function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const result = await postJson('/api/admin/login', { username, password });
    if (result.ok) {
      const next = new URLSearchParams(window.location.search).get('next');
      // A full page load, so the new cookie is sent with the very next request.
      window.location.assign(next && /^\/admin(\/[\w-]*)*$/.test(next) && !next.startsWith('/admin/login') ? next : '/admin');
      return;
    }
    setError(result.error);
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className={ui.label} htmlFor="username">Username</label>
        <input id="username" className={ui.input} autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus required
          aria-invalid={Boolean(error)} value={username} onChange={event => setUsername(event.target.value)} />
      </div>
      <div>
        <label className={ui.label} htmlFor="password">Password</label>
        <input id="password" type="password" className={ui.input} autoComplete="current-password" required aria-invalid={Boolean(error)}
          aria-describedby="login-error" value={password} onChange={event => setPassword(event.target.value)} />
      </div>
      <button type="submit" className={`${ui.button} h-11 w-full`} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      <div id="login-error" role="status" aria-live="polite" className="min-h-5">
        {error && (
          <p className={ui.error}>
            <WarningCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>
    </form>
  );
}
