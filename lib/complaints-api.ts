import { pool } from './db';

// The complaints desk asks the delivery server through the shared database: it writes the request,
// queues a job, and waits for the server to write the answer back. No key or address is needed.
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type DeskResult = { ok: boolean; status: number; data: any };

const WAIT_MS = 15_000;

export async function desk(path: string, body?: unknown): Promise<DeskResult> {
  const [, ref, action = 'show'] = path.split('/');
  if (!UUID.test(ref ?? '')) return { ok: false, status: 404, data: { error: 'Not found.' } };

  const client = await pool.connect();
  let id: string;
  try {
    await client.query('BEGIN');
    const inserted = await client.query(
      `INSERT INTO desk_requests (ref, action, body) VALUES ($1, $2, $3::jsonb) RETURNING id::text`,
      [ref, action, JSON.stringify(body ?? {})],
    );
    id = inserted.rows[0].id;
    await client.query(`INSERT INTO jobs (kind, payload, max_attempts) VALUES ('logistics_desk', $1::jsonb, 3)`, [JSON.stringify({ id })]);
    await client.query('COMMIT');
  } catch {
    await client.query('ROLLBACK').catch(() => {});
    return { ok: false, status: 500, data: { error: 'Could not reach the complaints desk. Try again.' } };
  } finally {
    client.release();
  }

  for (const end = Date.now() + WAIT_MS; Date.now() < end; await new Promise(r => setTimeout(r, 300))) {
    const { rows } = await pool.query(`SELECT status, http_status, result FROM desk_requests WHERE id = $1`, [id]);
    const row = rows[0];
    if (row?.status === 'done') {
      return { ok: row.http_status < 300, status: row.http_status, data: row.result ?? {} };
    }
  }
  return { ok: false, status: 504, data: { error: 'The delivery server did not answer in time. Try again in a minute.' } };
}
