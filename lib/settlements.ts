import { pool } from './db';

const platformFee = () => {
  const value = Number(process.env.LOGISTICS_PLATFORM_FEE_PERCENT ?? 0);
  return Number.isFinite(value) && value >= 0 && value <= 100 ? value : 0;
};

// Writes a line for every finished delivery that does not have one yet. The amounts are fixed here,
// so they stay as they were even if the fee share changes later.
export async function recordFinished() {
  await pool.query(
    `INSERT INTO logistics_settlements (order_id, bap_id, driver_id, outcome, billable, platform_fee, rider_amount, completed_at, payout_due)
     SELECT o.id, o.bap_id, o.driver_id,
       CASE o.state WHEN 'Order-delivered' THEN 'delivered' WHEN 'RTO-Delivered' THEN 'returned' ELSE 'cancelled' END,
       a.amount, f.fee, a.amount - f.fee, c.at, ((c.at AT TIME ZONE 'Asia/Kolkata')::date + 1)
     FROM logistics_orders o
     CROSS JOIN LATERAL (SELECT COALESCE(o.returned_at, o.delivered_at, o.updated_at) AS at) c
     CROSS JOIN LATERAL (SELECT (CASE WHEN o.state = 'Cancelled' THEN COALESCE(o.cancel_charge, 0) ELSE o.fee END + o.return_charge) AS amount) a
     CROSS JOIN LATERAL (SELECT CASE WHEN o.driver_id IS NULL THEN a.amount ELSE round(a.amount * $1::numeric / 100, 2) END AS fee) f
     WHERE o.state IN ('Order-delivered', 'RTO-Delivered', 'Cancelled') AND a.amount > 0
     ON CONFLICT (order_id) DO NOTHING`,
    [platformFee()],
  );
}

export type Payout = {
  driverId: string;
  name: string;
  phone: string;
  holder: string;
  account: string;
  ifsc: string;
  orders: number;
  amount: number;
  oldest: string;
};
export type Receivable = { bapId: string; orders: number; amount: number; oldest: string };
export type Day = { date: string; orders: number; billable: number; platform: number; riders: number; unpaid: number; notReceived: number };

// Only the last four digits of an account number are shown on screen.
const mask = (account: string) => (account.length <= 4 ? account : '•'.repeat(account.length - 4) + account.slice(-4));

export async function settlementOverview() {
  await recordFinished();
  const [payouts, receivables, days] = await Promise.all([
    pool.query(
      `SELECT d.id::text AS id, coalesce(d.full_name, '') AS name, coalesce(u.phone, '') AS phone, coalesce(d.bank_account_holder_name, '') AS holder,
         coalesce(d.bank_account_number, '') AS account, coalesce(d.bank_ifsc, '') AS ifsc,
         count(*)::int AS orders, sum(x.rider_amount)::float8 AS amount, min(x.payout_due)::text AS oldest
       FROM logistics_settlements x
       JOIN driver_profiles d ON d.id = x.driver_id JOIN users u ON u.id = d.user_id
       WHERE x.payout_status = 'pending' AND x.payout_due <= (now() AT TIME ZONE 'Asia/Kolkata')::date AND x.rider_amount > 0
       GROUP BY d.id, d.full_name, u.phone, d.bank_account_holder_name, d.bank_account_number, d.bank_ifsc
       ORDER BY min(x.payout_due), d.full_name`,
    ),
    pool.query(
      `SELECT bap_id, count(*)::int AS orders, sum(billable)::float8 AS amount, min((completed_at AT TIME ZONE 'Asia/Kolkata')::date)::text AS oldest
       FROM logistics_settlements WHERE receivable_status = 'expected' GROUP BY bap_id ORDER BY min(completed_at)`,
    ),
    pool.query(
      `SELECT (completed_at AT TIME ZONE 'Asia/Kolkata')::date::text AS date, count(*)::int AS orders, sum(billable)::float8 AS billable,
         sum(platform_fee)::float8 AS platform, sum(rider_amount)::float8 AS riders,
         coalesce(sum(rider_amount) FILTER (WHERE payout_status = 'pending'), 0)::float8 AS unpaid,
         coalesce(sum(billable) FILTER (WHERE receivable_status = 'expected'), 0)::float8 AS not_received
       FROM logistics_settlements
       WHERE completed_at >= now() - interval '30 days'
       GROUP BY 1 ORDER BY 1 DESC`,
    ),
  ]);
  return {
    feePercent: platformFee(),
    payouts: payouts.rows.map<Payout>(r => ({
      driverId: r.id, name: r.name, phone: r.phone, holder: r.holder, account: mask(r.account), ifsc: r.ifsc,
      orders: r.orders, amount: r.amount, oldest: r.oldest,
    })),
    receivables: receivables.rows.map<Receivable>(r => ({ bapId: r.bap_id, orders: r.orders, amount: r.amount, oldest: r.oldest })),
    days: days.rows.map<Day>(r => ({
      date: r.date, orders: r.orders, billable: r.billable, platform: r.platform, riders: r.riders, unpaid: r.unpaid, notReceived: r.not_received,
    })),
  };
}

// Records a bank transfer to one rider, covering every finished day up to today.
export async function markRiderPaid(driverId: string, reference: string) {
  const { rows } = await pool.query(
    `WITH paid AS (
       UPDATE logistics_settlements SET payout_status = 'paid', payout_ref = $2, paid_at = now()
       WHERE driver_id::text = $1 AND payout_status = 'pending' AND rider_amount > 0
         AND payout_due <= (now() AT TIME ZONE 'Asia/Kolkata')::date
       RETURNING rider_amount)
     SELECT count(*)::int AS orders, coalesce(sum(rider_amount), 0)::float8 AS amount FROM paid`,
    [driverId, reference],
  );
  return rows[0] as { orders: number; amount: number };
}

// Records a payment from a buyer app, covering its orders finished up to today.
export async function markReceived(bapId: string, reference: string) {
  const { rows } = await pool.query(
    `WITH got AS (
       UPDATE logistics_settlements SET receivable_status = 'received', received_ref = $2, received_at = now()
       WHERE bap_id = $1 AND receivable_status = 'expected'
       RETURNING billable)
     SELECT count(*)::int AS orders, coalesce(sum(billable), 0)::float8 AS amount FROM got`,
    [bapId, reference],
  );
  return rows[0] as { orders: number; amount: number };
}

// Stops a spreadsheet from running a value that came from outside as a formula.
const safeCell = (v: string) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);
const quote = (v: string) => `"${safeCell(v).replaceAll('"', '""')}"`;

export async function settlementCsv(): Promise<string> {
  await recordFinished();
  const { rows } = await pool.query({
    text: `SELECT (x.completed_at AT TIME ZONE 'Asia/Kolkata')::text, x.bap_id, o.order_id, x.outcome, x.billable::text, x.platform_fee::text, x.rider_amount::text,
       coalesce(d.full_name, ''), x.payout_due::text, x.payout_status, coalesce(x.payout_ref, ''), x.receivable_status, coalesce(x.received_ref, '')
     FROM logistics_settlements x JOIN logistics_orders o ON o.id = x.order_id LEFT JOIN driver_profiles d ON d.id = x.driver_id
     WHERE x.completed_at >= now() - interval '90 days' ORDER BY x.completed_at`,
    rowMode: 'array',
  });
  const header = ['completed_at_ist', 'buyer_app', 'order_id', 'outcome', 'billable_inr', 'platform_fee_inr', 'rider_inr', 'rider', 'payout_due', 'payout_status', 'payout_ref', 'received_status', 'received_ref'];
  return [header.map(quote).join(','), ...rows.map(r => r.map((v: unknown) => quote(String(v ?? ''))).join(','))].join('\r\n') + '\r\n';
}

export function cleanReference(value: unknown): string | null {
  const reference = typeof value === 'string' ? value.trim() : '';
  return reference.length > 0 && reference.length <= 100 ? reference : null;
}
