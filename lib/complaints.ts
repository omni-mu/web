import { pool } from './db';

export type Complaint = {
  ref: string;
  buyer: string;
  orderId: string | null;
  category: string;
  status: string;
  level: string;
  receivedAt: Date;
  resolveBy: Date | null;
  overdue: boolean;
  open: boolean;
};

const DURATION = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/;

// The buyer app says how soon it expects an answer, as a duration such as PT2H or P1D.
export function dueAt(received: Date, expected: unknown): Date | null {
  const value = (expected as { duration?: unknown } | null)?.duration;
  const parts = typeof value === 'string' ? DURATION.exec(value) : null;
  if (!parts) return null;
  const [days, hours, minutes] = [1, 2, 3].map(i => Number(parts[i] ?? 0));
  return new Date(received.getTime() + ((days * 24 + hours) * 60 + minutes) * 60_000);
}

export async function recentComplaints(): Promise<Complaint[]> {
  const { rows } = await pool.query(
    `SELECT i.ref::text AS ref, i.bap_id, o.order_id, i.category, i.status, i.level, i.created_at, i.document
     FROM igm_issues i LEFT JOIN logistics_orders o ON o.id = i.order_id
     ORDER BY (i.status IN ('CLOSED', 'RESOLVED')), i.created_at DESC
     LIMIT 100`,
  );
  const now = Date.now();
  return rows.map(r => {
    const receivedAt = new Date(r.created_at);
    const open = r.status !== 'CLOSED' && r.status !== 'RESOLVED';
    const resolveBy = dueAt(receivedAt, r.document?.expected_resolution_time);
    return {
      ref: r.ref,
      buyer: r.bap_id,
      orderId: r.order_id,
      category: r.category,
      status: r.status,
      level: r.level,
      receivedAt,
      resolveBy,
      overdue: open && resolveBy !== null && resolveBy.getTime() < now,
      open,
    };
  });
}
