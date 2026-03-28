import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import Link from 'next/link';
import { ClipboardList, LayoutDashboard } from 'lucide-react';
import { BottomNav } from '@/components/BottomNav';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session.userId) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <header className="bg-[#1a1a1a] border-b border-white/5 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <Link href="/app" className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-pink-500" />
          <span className="font-bold text-lg">ShiftLog</span>
        </Link>
        <div className="flex items-center gap-3">
          {session.role === 'manager' && (
            <Link href="/app/manager" className="hidden md:flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 transition bg-purple-500/10 px-3 py-1.5 rounded-lg border border-purple-500/20">
              <LayoutDashboard className="w-3.5 h-3.5" />
              Manager
            </Link>
          )}
          <span className="text-sm text-gray-400">{session.name}</span>
          <form action="/api/auth/logout" method="POST">
            <button type="submit" className="text-xs text-gray-600 hover:text-white transition">
              Logout
            </button>
          </form>
        </div>
      </header>
      <main className="pb-20 md:pb-0">{children}</main>
      <BottomNav isManager={session.role === 'manager'} />
    </div>
  );
}
