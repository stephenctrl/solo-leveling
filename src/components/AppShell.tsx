import {
  Activity,
  Award,
  ClipboardCheck,
  Moon,
  Settings,
  Sparkles,
  Sun,
  Swords,
  X,
} from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import type { NavTab, RankTier, SystemToast } from '../types/game';

interface AppShellProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  streakDays: number;
  streakBroken: boolean;
  playerRank: RankTier;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  toasts: SystemToast[];
  onDismissToast: (id: string) => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Activity }[] = [
  { id: 'status', label: 'Status', icon: Activity },
  { id: 'quests', label: 'Quests', icon: ClipboardCheck },
  { id: 'dungeon', label: 'Dungeon', icon: Swords },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'ranks', label: 'Ranks', icon: Award },
];

export function AppShell({
  activeTab,
  onTabChange,
  streakDays,
  streakBroken,
  playerRank,
  theme,
  onToggleTheme,
  onOpenSettings,
  toasts,
  onDismissToast,
  children,
}: AppShellProps) {
  const [headerHidden, setHeaderHidden] = useState(false);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const delta = currentY - lastScrollY.current;

        if (currentY <= 48) {
          setHeaderHidden(false);
        } else if (delta > 6 && currentY > 64) {
          setHeaderHidden(true);
        } else if (delta < -6) {
          setHeaderHidden(false);
        }

        lastScrollY.current = currentY;
        ticking.current = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setHeaderHidden(false);
  }, [activeTab]);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Auto-collapsing Top Bar */}
      <header
        className={`fixed top-0 left-0 right-0 z-30 h-14 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant transform transition-transform duration-200 ease-out will-change-transform ${
          headerHidden ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Wordmark */}
          <button
            type="button"
            onClick={() => onTabChange('status')}
            className="font-headline text-[15px] font-semibold tracking-wider text-light-primary dark:text-dark-primary uppercase whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-system-cyan rounded-sm"
          >
            SL System
          </button>

          {/* Zone 2: Desktop Primary Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6 h-full"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`h-full px-1 inline-flex items-center gap-2 font-label text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-system-cyan ${
                    isActive
                      ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                      : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <item.icon className="w-4 h-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Rank telemetry + Settings + Theme toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-2 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap mr-1">
              <span
                className={
                  streakBroken
                    ? 'text-light-error dark:text-dark-error'
                    : undefined
                }
              >
                {streakBroken ? 'Penalty active' : `${streakDays}D streak`}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-light-primary dark:text-dark-primary font-medium">
                {playerRank}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Open settings"
              className="w-10 h-10 inline-flex items-center justify-center rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:border-light-primary dark:hover:border-dark-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-system-cyan"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 inline-flex items-center justify-center rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:border-light-primary dark:hover:border-dark-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-system-cyan"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-24 lg:pb-12">
        {children}
      </main>

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-80 z-50 flex flex-col gap-2 pointer-events-none"
        >
          {toasts.map((toast) => {
            const borderCls =
              toast.tone === 'success'
                ? 'border-success text-success'
                : toast.tone === 'gold'
                  ? 'border-light-tertiary dark:border-dark-tertiary text-light-tertiary dark:text-dark-tertiary'
                  : toast.tone === 'error'
                    ? 'border-light-error dark:border-dark-error text-light-error dark:text-dark-error'
                    : 'border-system-cyan text-light-primary dark:text-dark-primary';
            return (
              <div
                key={toast.id}
                className={`pointer-events-auto px-3 py-2.5 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border shadow-lg flex items-center justify-between gap-2 ${borderCls}`}
              >
                <span className="font-mono text-xs text-light-on-surface dark:text-dark-on-surface">
                  {toast.message}
                </span>
                <button
                  type="button"
                  onClick={() => onDismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="p-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Mobile Bottom System Dock */}
      <nav
        aria-label="Mobile Primary Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-5"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 border-t-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-system-cyan ${
                isActive
                  ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary'
              }`}
            >
              <item.icon className="w-5 h-5" aria-hidden="true" />
              <span className="font-label text-[11px] uppercase leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
