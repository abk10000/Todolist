import './globals.css';
import Link from 'next/link';

export const metadata = { title: 'VocalCoach Sales AI' };

const links = ['onboarding', 'mic-test', 'session', 'debrief', 'dashboard', 'drills', 'settings', 'support'];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <header className="border-b border-slate-800 p-4">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <Link href="/" className="font-semibold">VocalCoach Sales AI</Link>
            <nav className="flex gap-3 text-sm text-slate-300">
              {links.map((l) => <Link key={l} href={`/${l}`}>{l}</Link>)}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-6">{children}</main>
      </body>
    </html>
  );
}
