import './admin.css';
import { DM_Sans } from 'next/font/google';
import { AdminShell } from '@/components/admin-shell';

const dmSans = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '700'], display: 'swap' });

export const metadata = {
  title: 'Omni Admin',
  description: 'Approve drivers, publish earnings, answer complaints and settle deliveries.',
  icons: { icon: '/logo.svg' },
  robots: { index: false, follow: false },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#1c683c' };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={dmSans.className}>
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
