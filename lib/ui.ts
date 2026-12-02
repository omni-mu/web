// Tailwind class sets the admin pages share, so a button or table looks the same everywhere.
export const ui = {
  button:
    'inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover active:scale-95 disabled:cursor-progress disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dark',
  buttonGhost:
    'inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-semibold text-ink transition hover:bg-canvas active:scale-95',
  input:
    'h-11 w-full rounded-xl border border-line bg-white px-3.5 text-base outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-4 focus:ring-accent/50 aria-[invalid=true]:border-danger',
  textarea:
    'w-full rounded-xl border border-line bg-white px-3.5 py-3 text-[15px] leading-relaxed outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-4 focus:ring-accent/50 aria-[invalid=true]:border-danger',
  label: 'mb-1.5 block text-sm font-medium text-muted',
  panel: 'rounded-2xl border border-line bg-white p-5 sm:p-6',
  th: 'whitespace-nowrap px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted',
  td: 'px-3 py-3 align-top text-sm',
  error: 'flex items-start gap-2 text-sm text-danger',
  ok: 'flex items-start gap-2 text-sm text-brand-dark',
};
