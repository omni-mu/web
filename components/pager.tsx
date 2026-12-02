import { CaretLeft, CaretRight } from '@phosphor-icons/react/ssr';

type Props = {
  page: number;
  pageSize: number;
  total: number;
  /** Client lists change page in place. */
  onPage?: (page: number) => void;
  /** Server lists link to the page instead. */
  hrefFor?: (page: number) => string;
};

// 1 … 4 5 6 … 20: the first, the last and the neighbours of the current page.
function windowed(page: number, pages: number): (number | '…')[] {
  const keep = new Set([1, pages, page - 1, page, page + 1].filter(n => n >= 1 && n <= pages));
  const out: (number | '…')[] = [];
  [...keep].sort((a, b) => a - b).forEach((n, i, all) => {
    // A gap of one page shows that page; a longer gap shows an ellipsis.
    if (i > 0 && n - all[i - 1] === 2) out.push(n - 1);
    else if (i > 0 && n - all[i - 1] > 2) out.push('…');
    out.push(n);
  });
  return out;
}

const base = 'inline-flex h-9 min-w-9 items-center justify-center rounded-full px-2 text-sm font-medium transition';

export function Pager({ page, pageSize, total, onPage, hrefFor }: Props) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return total > 0 ? <p className="text-sm text-muted">{total} {total === 1 ? 'result' : 'results'}</p> : null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const control = (n: number, content: React.ReactNode, label: string, disabled: boolean, current = false) => {
    const cls = `${base} ${current ? 'bg-brand text-white' : disabled ? 'cursor-not-allowed text-muted/40' : 'text-ink hover:bg-canvas'}`;
    if (disabled || current) {
      return <span key={label} className={cls} aria-current={current ? 'page' : undefined} aria-disabled={disabled || undefined} aria-label={label}>{content}</span>;
    }
    return hrefFor ? (
      <a key={label} href={hrefFor(n)} className={cls} aria-label={label}>{content}</a>
    ) : (
      <button key={label} type="button" onClick={() => onPage?.(n)} className={cls} aria-label={label}>{content}</button>
    );
  };

  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted">Showing {from}–{to} of {total}</p>
      <div className="flex items-center gap-1">
        {control(page - 1, <CaretLeft size={16} aria-hidden="true" />, 'Previous page', page === 1)}
        {windowed(page, pages).map((n, i) =>
          n === '…' ? <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-muted">…</span> : control(n, n, `Page ${n}`, false, n === page),
        )}
        {control(page + 1, <CaretRight size={16} aria-hidden="true" />, 'Next page', page === pages)}
      </div>
    </nav>
  );
}
