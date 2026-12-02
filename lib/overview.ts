import { pool } from './db';
import { recentComplaints } from './complaints';
import { settlementOverview } from './settlements';

export type Counts = { drivers: number; complaints: number; overdue: number; riders: number };

// The numbers the sidebar badges and the overview page both show.
export async function counts(): Promise<Counts> {
  const [{ rows }, complaints, settlements] = await Promise.all([
    pool.query(`SELECT count(*)::int AS n FROM driver_profiles WHERE is_verified = false`),
    recentComplaints(),
    settlementOverview(),
  ]);
  const open = complaints.filter(c => c.open);
  return { drivers: rows[0].n, complaints: open.length, overdue: open.filter(c => c.overdue).length, riders: settlements.payouts.length };
}
