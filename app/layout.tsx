import './globals.css';
import Link from 'next/link';
import { ReactNode } from 'react';

export const metadata = {
  title: 'Yoga CRM',
  description: 'CRM for yoga & stretching studio'
};

const navItems = [
  { href: '/', label: 'Leads' },
  { href: '/calendar', label: 'Calendar' },
  { href: '/clients', label: 'Clients' },
  { href: '/payments', label: 'Payments' },
  { href: '/analytics', label: 'Analytics' },
  { href: '/settings', label: 'Settings' },
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex">
          <aside className="w-60 bg-white border-r p-4 space-y-4">
            <div className="font-bold text-lg">Studio CRM</div>
            <nav className="space-y-1">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className="nav-link">
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
          <main className="flex-1 p-6 space-y-4">{children}</main>
        </div>
      </body>
    </html>
  );
}
