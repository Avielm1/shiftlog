'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Clock, History, LayoutDashboard } from 'lucide-react';

interface BottomNavProps {
  isManager?: boolean;
}

export function BottomNav({ isManager }: BottomNavProps) {
  const pathname = usePathname();

  const items = [
    { href: '/app', icon: Home, label: 'Home' },
    { href: '/app/shift', icon: Clock, label: 'Shift' },
    { href: '/app/history', icon: History, label: 'History' },
    ...(isManager ? [{ href: '/app/manager', icon: LayoutDashboard, label: 'Manager' }] : []),
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#1a1a1a] border-t border-white/5 px-2 py-2 z-40 md:hidden safe-area-bottom">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {items.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition ${
                active ? 'text-pink-500' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-pink-500' : ''}`} />
              <span className={`text-[10px] font-medium ${active ? 'text-pink-500' : ''}`}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
