import type { Approval } from './approve-form';

export function RecentApprovals({ approvals }: { approvals: Approval[] }) {
  if (approvals.length === 0) return null;

  return (
    <div className="mt-4 border-t border-line pt-4">
      <h2 className="mb-2 text-sm font-semibold text-muted">Approved this session</h2>
      <ul className="divide-y divide-line">
        {approvals.map(({ email, approvedAt }) => (
          <li key={`${email}-${approvedAt}`} className="flex justify-between gap-4 py-2 text-sm">
            <span className="min-w-0 truncate">{email}</span>
            <time className="shrink-0 tabular-nums text-muted">{approvedAt}</time>
          </li>
        ))}
      </ul>
    </div>
  );
}
