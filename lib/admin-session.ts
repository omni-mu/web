// The admin login. One username and password from the environment; a signed cookie keeps the browser signed in.
export const COOKIE = 'omni_admin';
export const SESSION_HOURS = 8;
export const MIN_PASSWORD = 8;

export function adminConfig(): { user: string; password: string } | null {
  const user = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASSWORD;
  return user && password && password.length >= MIN_PASSWORD ? { user, password } : null;
}

const encoder = new TextEncoder();

async function hmac(key: string, message: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', encoder.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, encoder.encode(message)));
  return Array.from(sig, b => b.toString(16).padStart(2, '0')).join('');
}

// Compares without stopping at the first difference.
export function same(a: string, b: string): boolean {
  const x = encoder.encode(a);
  const y = encoder.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

// Changing the password also signs everyone out, because the password is part of the key.
export async function issueSession(config: { user: string; password: string }): Promise<string> {
  const expires = Date.now() + SESSION_HOURS * 3_600_000;
  return `${expires}.${await hmac(config.password, `${config.user}|${expires}`)}`;
}

export async function validSession(value: string | undefined, config: { user: string; password: string }): Promise<boolean> {
  if (!value) return false;
  const [expires, signature] = value.split('.');
  if (!expires || !signature || !/^\d+$/.test(expires) || Number(expires) < Date.now()) return false;
  return same(signature, await hmac(config.password, `${config.user}|${expires}`));
}

// Only our own admin pages are valid places to go after signing in.
export function safeNext(next: string | null | undefined): string {
  return next && /^\/admin(\/[\w-]*)*$/.test(next) && !next.startsWith('/admin/login') ? next : '/admin';
}
