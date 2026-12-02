// The complaints desk talks to the delivery server, which holds the signing keys and sends our answers to the buyer app.
const BASE = (process.env.LOGISTICS_API_URL ?? 'https://api.omnimu.in').replace(/\/+$/, '');

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const deskConfigured = () => (process.env.LOGISTICS_ADMIN_TOKEN ?? '').length >= 32;

export type DeskResult = { ok: boolean; status: number; data: any };

export async function desk(path: string, body?: unknown): Promise<DeskResult> {
  const token = process.env.LOGISTICS_ADMIN_TOKEN ?? '';
  if (token.length < 32) {
    return { ok: false, status: 503, data: { error: 'The complaints desk is not connected yet.' } };
  }
  try {
    const res = await fetch(`${BASE}/admin/complaints/api${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 502, data: { error: 'Could not reach the delivery server. Try again.' } };
  }
}
