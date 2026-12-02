import { pool } from './db';

export type PendingDriver = {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicle: string;
  plate: string;
  license: boolean;
  bank: boolean;
  score: number | null;
  since: string;
  ready: boolean;
  approvedAt?: string;
};

// A profile is ready to review once the driver has filled in their name, licence, vehicle and bank details.
const driverSelect = `
  SELECT dp.id::text AS id, dp.full_name AS name, coalesce(u.email, '') AS email, coalesce(u.phone, '') AS phone,
    coalesce(dp.vehicle_type, '') AS vehicle, coalesce(dp.vehicle_plate_number, '') AS plate,
    dp.license_number IS NOT NULL AND dp.license_number <> '' AS license,
    dp.bank_account_number IS NOT NULL AND dp.bank_account_number <> '' AS bank,
    dp.ai_verification_score::float8 AS score, dp.created_at, dp.updated_at
  FROM driver_profiles dp JOIN users u ON u.id = dp.user_id`;

type Row = { id: string; name: string; email: string; phone: string; vehicle: string; plate: string; license: boolean; bank: boolean; score: number | null; created_at: Date; updated_at: Date };

const toDriver = (r: Row): PendingDriver => ({
  id: r.id,
  name: r.name === 'Pending' ? '' : r.name,
  email: r.email,
  phone: r.phone,
  vehicle: r.vehicle,
  plate: r.plate,
  license: r.license,
  bank: r.bank,
  score: r.score,
  since: new Date(r.created_at).toISOString(),
  ready: r.name !== 'Pending' && r.license && r.bank && r.plate !== '',
  approvedAt: new Date(r.updated_at).toISOString(),
});

export async function driversToReview(): Promise<PendingDriver[]> {
  const { rows } = await pool.query<Row>(`${driverSelect} WHERE dp.is_verified = false ORDER BY dp.created_at DESC LIMIT 500`);
  return rows.map(toDriver);
}

export async function recentlyApproved(): Promise<PendingDriver[]> {
  const { rows } = await pool.query<Row>(`${driverSelect} WHERE dp.is_verified = true ORDER BY dp.updated_at DESC LIMIT 15`);
  return rows.map(toDriver);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function approveByIds(ids: unknown): Promise<{ approved: number } | { error: string }> {
  const list = Array.isArray(ids) ? ids.filter((i): i is string => typeof i === 'string' && UUID.test(i)) : [];
  if (list.length === 0 || list.length > 100) return { error: 'Choose between 1 and 100 drivers.' };
  const { rowCount } = await pool.query(
    'UPDATE driver_profiles SET is_verified = true, updated_at = now() WHERE id = ANY($1::uuid[]) AND is_verified = false',
    [list],
  );
  return { approved: rowCount ?? 0 };
}

export type SheetRow = { id: string; name: string; email: string; amount: number | null };

// Every approved driver, with what is already saved for the day.
export async function earningsSheet(date: string): Promise<SheetRow[]> {
  const { rows } = await pool.query(
    `SELECT dp.id::text AS id, dp.full_name AS name, lower(coalesce(u.email, '')) AS email, e.amount::float8 AS amount
     FROM driver_profiles dp JOIN users u ON u.id = dp.user_id
     LEFT JOIN driver_daily_earnings e ON e.driver_id = dp.id AND e.earning_date = $1::date
     WHERE dp.is_verified = true AND u.email IS NOT NULL
     ORDER BY lower(dp.full_name), u.email`,
    [date],
  );
  return rows;
}

export type DriverDetails = {
  license: string;
  vehicle: string;
  plate: string;
  holder: string;
  account: string;
  ifsc: string;
  referral: string;
  joined: string;
  updated: string;
  documents: { type: string; number: string; status: string; verified: boolean; reason: string; url: string }[];
};

// Only the last four digits of a bank account are returned.
const lastFour = (account: string) => (account.length <= 4 ? account : '•'.repeat(account.length - 4) + account.slice(-4));

// Everything a driver entered, for the admin to check before approving.
export async function driverDetails(id: unknown): Promise<DriverDetails | null> {
  if (typeof id !== 'string' || !UUID.test(id)) return null;
  const { rows } = await pool.query(
    `SELECT coalesce(license_number, '') AS license, coalesce(vehicle_type, '') AS vehicle, coalesce(vehicle_plate_number, '') AS plate,
       coalesce(bank_account_holder_name, '') AS holder, coalesce(bank_account_number, '') AS account, coalesce(bank_ifsc, '') AS ifsc,
       coalesce(referral_code, '') AS referral, created_at, updated_at
     FROM driver_profiles WHERE id = $1::uuid`,
    [id],
  );
  if (rows.length === 0) return null;
  const docs = await pool.query(
    `SELECT document_type, document_number, coalesce(ai_extraction_status, '') AS status, coalesce(is_verified, false) AS verified,
       coalesce(rejection_reason, '') AS reason, front_image_url AS url
     FROM documents WHERE driver_id = $1::uuid ORDER BY created_at`,
    [id],
  );
  const r = rows[0];
  return {
    license: r.license,
    vehicle: r.vehicle,
    plate: r.plate,
    holder: r.holder,
    account: lastFour(r.account),
    ifsc: r.ifsc,
    referral: r.referral,
    joined: new Date(r.created_at).toISOString(),
    updated: new Date(r.updated_at).toISOString(),
    documents: docs.rows.map(d => ({
      type: d.document_type,
      number: d.document_number === 'N/A' ? '' : d.document_number,
      status: d.status,
      verified: d.verified,
      reason: d.reason,
      // Only web links are passed on, so a stored value can never become a script link.
      url: /^https?:\/\//i.test(d.url) ? d.url : '',
    })),
  };
}
