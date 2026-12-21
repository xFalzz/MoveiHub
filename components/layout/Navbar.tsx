'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  ChevronDown,
  Compass,
  Film,
  Globe,
  Menu,
  Play,
  Search,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import { SUPPORTED_REGIONS } from '@/lib/i18n/dictionaries';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { useWatchlist } from '@/features/watchlist/WatchlistContext';
import { CommandSearch } from '@/components/layout/CommandSearch';

export function Navbar() {
  const pathname = usePathname();
  const { locale, region, dict, setLocale, setRegion } = usePreferences();
  const { items: watchlistItems } = useWatchlist();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLocaleMenuOpen, setIsLocaleMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsLocaleMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsLocaleMenuOpen(false);
  }, [pathname]);

  const primaryLinks = [
    { href: '/movies', match: '/movies', label: dict.nav.movies, icon: Film },
    { href: '/tv-shows', match: '/tv-shows', label: dict.nav.tv, icon: Tv },
    { href: '/discover', match: '/discover', label: dict.nav.discover, icon: Compass },
    { href: '/collections', match: '/collections', label: dict.nav.collections, icon: Film },
    { href: '/watch', match: '/watch', label: dict.nav.watch, icon: Play },
    { href: '/ai', match: '/ai', label: dict.nav.ai, icon: Sparkles },
  ];

  const isActive = (match: string) =>
    match === '/' ? pathname === '/' : pathname.startsWith(match);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#E5A93C] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#09090B]"
      >
        Skip to main content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          isScrolled || pathname !== '/'
            ? 'border-b border-white/[0.1] bg-[#070709]/95 backdrop-blur-xl shadow-lg shadow-black/40'
            : 'bg-gradient-to-b from-[#070709]/92 via-[#070709]/55 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Signature Brand Wordmark */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
            aria-label="MoveiHub Home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E5A93C] text-[#09090B] transition-transform duration-200 group-hover:scale-105">
              <span className="font-serif text-xl font-bold leading-none">M</span>
            </span>
            <span className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-[#F5F2EB] leading-none">
                Movei<span className="font-serif italic font-normal text-[#E5A93C]">Hub</span>
              </span>
              <span className="mt-0.5 hidden font-mono text-[9px] uppercase tracking-[0.22em] text-[#A6A29A] sm:block">
                Cinema Index
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex">
            {primaryLinks.map((link) => {
              const active = isActive(link.match);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'text-[#F5F2EB]'
                      : 'text-[#A6A29A] hover:bg-white/[0.04] hover:text-[#F5F2EB]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-[#E5A93C]"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Utility Controls */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Command Search Trigger */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Open global search"
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm text-[#A6A29A] transition-colors hover:border-[#E5A93C]/40 hover:text-[#F5F2EB]"
            >
              <Search className="h-4 w-4 shrink-0 text-[#E5A93C]" aria-hidden="true" />
              <span className="hidden 2xl:inline">Search catalog...</span>
              <kbd className="hidden shrink-0 whitespace-nowrap rounded border border-white/15 bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-[#A6A29A] sm:inline">
                Ctrl K
              </kbd>
            </button>

            {/* Watchlist Shortcut */}
            <Link
              href="/watchlist"
              aria-label={`Watchlist (${watchlistItems.length} saved)`}
              className={`relative inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors ${
                isActive('/watchlist')
                  ? 'bg-[#E5A93C] text-[#09090B]'
                  : 'border border-white/10 bg-white/[0.04] text-[#F5F2EB] hover:border-white/20'
              }`}
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">{dict.nav.watchlist}</span>
              {watchlistItems.length > 0 && (
                <span
                  className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                    isActive('/watchlist')
                      ? 'bg-[#09090B]/20 text-[#09090B]'
                      : 'bg-[#E5A93C] text-[#09090B]'
                  }`}
                >
                  {watchlistItems.length}
                </span>
              )}
            </Link>

            {/* Region & Language Switcher */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setIsLocaleMenuOpen((prev) => !prev)}
                aria-expanded={isLocaleMenuOpen}
                aria-label="Change language and streaming region"
                className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 font-mono text-xs font-medium text-[#F5F2EB] transition-colors hover:border-white/20"
              >
                <Globe className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
                <span>{locale.toUpperCase()}</span>
                <span className="text-[#726F69]">/</span>
                <span>{region}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#A6A29A]" aria-hidden="true" />
              </button>

              <AnimatePresence>
                {isLocaleMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-64 rounded-xl bg-[#181820] p-3 hairline-strong shadow-2xl"
                  >
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A6A29A]">
                      Interface Language
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['en', 'id'] as const).map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => setLocale(lang)}
                          className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                            locale === lang
                              ? 'bg-[#E5A93C] text-[#09090B]'
                              : 'bg-white/5 text-[#A6A29A] hover:bg-white/10 hover:text-[#F5F2EB]'
                          }`}
                        >
                          {lang === 'en' ? 'English' : 'Bahasa ID'}
                        </button>
                      ))}
                    </div>

                    <p className="mb-2 mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A6A29A]">
                      Streaming Region
                    </p>
                    <div className="grid grid-cols-2 gap-1">
                      {SUPPORTED_REGIONS.map((item) => (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => {
                            setRegion(item.code);
                            setIsLocaleMenuOpen(false);
                          }}
                          className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                            region === item.code
                              ? 'bg-[#E5A93C]/20 font-semibold text-[#E5A93C]'
                              : 'text-[#A6A29A] hover:bg-white/5 hover:text-[#F5F2EB]'
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          <span className="font-mono text-[10px] opacity-80">{item.code}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#F5F2EB] lg:hidden"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-b border-white/10 bg-[#0B0B0F] lg:hidden"
            >
              <nav aria-label="Mobile navigation" className="space-y-1 px-4 py-4">
                {primaryLinks.map((link) => {
                  const Icon = link.icon;
                  const active = isActive(link.match);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`flex min-h-12 items-center gap-3 rounded-xl px-4 text-base font-medium transition-colors ${
                        active
                          ? 'bg-[#E5A93C] text-[#09090B]'
                          : 'text-[#F5F2EB] hover:bg-white/5'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}

                <div className="mt-4 border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-1.5">
                      {(['en', 'id'] as const).map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => setLocale(lang)}
                          className={`min-h-11 rounded-lg px-3 text-xs font-semibold ${
                            locale === lang
                              ? 'bg-[#E5A93C] text-[#09090B]'
                              : 'bg-white/5 text-[#A6A29A]'
                          }`}
                        >
                          {lang.toUpperCase()}
                        </button>
                      ))}
                    </div>
                    <label className="flex items-center gap-2 text-xs text-[#A6A29A]">
                      <span>Region</span>
                      <select
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        className="h-11 rounded-lg border border-white/15 bg-[#181820] px-2.5 py-0 text-xs leading-none text-[#F5F2EB]"
                      >
                        {SUPPORTED_REGIONS.map((item) => (
                          <option key={item.code} value={item.code}>
                            {item.label} ({item.code})
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <CommandSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
