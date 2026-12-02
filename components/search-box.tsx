import { MagnifyingGlass } from '@phosphor-icons/react/ssr';
import { ui } from '@/lib/ui';

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative max-w-sm flex-1">
      <MagnifyingGlass aria-hidden="true" size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
      <input type="search" aria-label={placeholder} placeholder={placeholder} className={`${ui.input} pl-10`} value={value} onChange={e => onChange(e.target.value)} />
    </div>
  );
}
