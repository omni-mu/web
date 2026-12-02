'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode, type SVGProps } from 'react';
import { postJson } from '@/lib/post-json';

type Counts = { drivers: number; complaints: number; overdue: number; riders: number };

const Svg = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" {...props} />
);

const NAV: { group: string; items: { href: string; label: string; icon: ReactNode; badge?: keyof Counts }[] }[] = [
  {
    group: 'Overview',
    items: [{ href: '/admin', label: 'Dashboard', icon: <Svg><path d="M4 13h6V4H4zM14 20h6v-9h-6zM14 4v4h6V4zM4 20h6v-3H4z" /></Svg> }],
  },
  {
    group: 'Drivers',
    items: [
      { href: '/admin/approve', label: 'Approve drivers', badge: 'drivers', icon: <Svg><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.8-3.6 3.5-5.5 7-5.5s6.2 1.9 7 5.5" /></Svg> },
      { href: '/admin/earnings', label: 'Daily earnings', icon: <Svg><path d="M5 19V9M12 19V5M19 19v-7" /></Svg> },
    ],
  },
  {
    group: 'Deliveries',
    items: [
      { href: '/admin/complaints', label: 'Complaints', badge: 'complaints', icon: <Svg><path d="M5 5h14v10H10l-4 4v-4H5z" /></Svg> },
      { href: '/admin/settlements', label: 'Settlements', badge: 'riders', icon: <Svg><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></Svg> },
    ],
  },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [counts, setCounts] = useState<Counts | null>(null);
  const signedOutPage = pathname === '/admin/login';

  useEffect(() => {
    if (signedOutPage) return;
    let live = true;
    fetch('/api/overview', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => live && data && setCounts(data))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [pathname, signedOutPage]);

  if (signedOutPage) return <div className="grid min-h-dvh place-items-center p-4">{children}</div>;

  async function signOut() {
    await postJson('/api/admin/logout', {});
    window.location.assign('/admin/login');
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[256px_1fr]">
      <aside className="bg-brand-dark text-white/75 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <div className="flex items-center justify-between gap-3 px-4 pt-3 lg:px-5 lg:pt-6">
          <Link href="/admin" className="flex items-center gap-2.5 text-white" aria-label="Omni Admin home">
            <img src="/logo.svg" alt="" width={34} height={34} className="rounded-lg" />
            <span className="text-lg font-semibold tracking-tight">Omni <b className="font-bold text-accent">Admin</b></span>
          </Link>
          <button type="button" onClick={signOut} className="text-sm font-medium hover:text-white lg:hidden">Sign out</button>
        </div>

        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 py-3 lg:flex-1 lg:flex-col lg:gap-6 lg:overflow-visible lg:px-3 lg:py-6">
          {NAV.map(({ group, items }) => (
            <div key={group} className="flex gap-1 lg:flex-col">
              <p className="hidden px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-white/40 lg:block">{group}</p>
              {items.map(({ href, label, icon, badge }) => {
                const active = href === '/admin' ? pathname === '/admin' : pathname === href;
                const n = badge && counts ? counts[badge] : 0;
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-[15px] font-medium transition hover:bg-white/10 hover:text-white ${active ? 'bg-white/12 text-white' : ''}`}
                  >
                    {icon}
                    <span className="flex-1">{label}</span>
                    {n > 0 && (
                      <em aria-label={`${n} waiting`} className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold not-italic text-brand-dark">{n}</em>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <button
          type="button"
          onClick={signOut}
          className="mx-3 mb-4 hidden items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-medium transition hover:bg-white/10 hover:text-white lg:flex"
        >
          <Svg><path d="M10 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4M15 8l4 4-4 4M19 12H9" /></Svg>
          Sign out
        </button>
      </aside>

      <main className="min-w-0 px-4 py-6 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
