'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, Compass, Home, Play } from 'lucide-react';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useWatchlist } from '@/features/watchlist/WatchlistContext';
import { useMoveiBot } from '@/features/ai-agents/MoveiBotContext';
import { ConciergeMark } from '@/components/brand/MoveiHubLogo';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { dict } = usePreferences();
  const { items } = useWatchlist();
  const { openBot } = useMoveiBot();

  // Keep Admin Studio uncluttered
  if (pathname.startsWith('/admin')) return null;

  const isActive = (match: string) =>
    match === '/' ? pathname === '/' : pathname.startsWith(match);

  const navItems = [
    { href: '/', match: '/', label: dict.nav.home, icon: Home },
    { href: '/watch', match: '/watch', label: dict.nav.watch, icon: Play },
    { href: '/discover', match: '/discover', label: dict.nav.discover, icon: Compass },
    { href: '/watchlist', match: '/watchlist', label: dict.nav.watchlist, icon: Bookmark },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-[60] border-t border-white/[0.1] bg-[#070709]/95 backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-1 pt-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.match);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-[10px] font-medium transition-colors ${
                active ? 'text-[#E5A93C]' : 'text-[#A6A29A] active:text-[#F5F2EB]'
              }`}
            >
              <span className="relative">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {item.href === '/watchlist' && items.length > 0 && (
                  <span className="absolute -right-2 -top-1 inline-flex min-w-4 items-center justify-center rounded-full bg-[#E5A93C] px-1 font-mono text-[9px] font-bold tabular-nums text-[#09090B]">
                    {items.length > 9 ? '9+' : items.length}
                  </span>
                )}
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => openBot()}
          aria-label="Open MoveiBot Cinema Concierge"
          className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-[10px] font-semibold transition-colors ${
            pathname === '/ai' ? 'text-[#E5A93C]' : 'text-[#F5F2EB] active:text-[#E5A93C]'
          }`}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E5A93C] text-[#09090B]">
            <ConciergeMark className="h-3.5 w-3.5" />
          </span>
          <span className="truncate">{dict.nav.ai}</span>
        </button>
      </div>
    </nav>
  );
}
