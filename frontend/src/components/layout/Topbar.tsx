import React, { useState, useRef, useEffect } from 'react';
import { Bell, Globe, Menu, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { DEMO_NOTIFICATIONS } from '../../data/mockInspections';
import { cn } from '../../lib/utils';

interface TopbarProps {
  title: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenMobileNav: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  title,
  searchQuery,
  onSearchChange,
  onOpenMobileNav,
}) => {
  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(
    DEMO_NOTIFICATIONS.filter((n) => n.unread).length
  );
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 h-[72px] w-full bg-surface/95 backdrop-blur-sm border-b border-line px-5 lg:px-8 flex items-center justify-between gap-4">
      {/* Left: Mobile trigger + Page title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-[10px] text-ink-secondary hover:bg-canvas hover:text-ink"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="font-display text-[20px] xl:text-[22px] font-bold text-ink tracking-tight truncate">
            {title}
          </h1>
          <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill bg-brand-light text-brand border border-brand-muted/60 text-[11.5px] font-medium whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-brand" />
            Demo Data
          </span>
        </div>
      </div>

      {/* Right: Search + Language + Notifications + Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Global search */}
        <div className="hidden md:flex items-center relative w-[240px] xl:w-[320px]">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label="Search inspections"
            className="w-full h-10 pl-10 pr-3.5 rounded-[12px] bg-canvas border border-line text-[13.5px] text-ink placeholder:text-ink-muted focus:bg-surface focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
          />
        </div>

        {/* Language Switcher EN / HI */}
        <div
          className="inline-flex items-center h-10 px-1 rounded-[12px] bg-canvas border border-line"
          role="group"
          aria-label="Select language"
        >
          <Globe className="w-3.5 h-3.5 text-ink-secondary ml-2 mr-1 hidden sm:block" />
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={cn(
              'px-2.5 h-8 rounded-[9px] text-[12.5px] font-semibold transition-colors',
              language === 'en'
                ? 'bg-surface text-brand shadow-sm border border-line/60'
                : 'text-ink-secondary hover:text-ink'
            )}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLanguage('hi')}
            className={cn(
              'px-2.5 h-8 rounded-[9px] text-[12.5px] font-semibold transition-colors',
              language === 'hi'
                ? 'bg-surface text-brand shadow-sm border border-line/60'
                : 'text-ink-secondary hover:text-ink'
            )}
          >
            हिं
          </button>
        </div>

        {/* Notification bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              if (!notifOpen) setUnreadCount(0);
            }}
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-[12px] bg-canvas border border-line flex items-center justify-center text-ink-secondary hover:text-ink hover:border-neutral-300 transition-colors"
          >
            <Bell className="w-[18px] h-[18px]" strokeWidth={1.9} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-brand ring-2 ring-canvas" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-[320px] rounded-[16px] bg-surface border border-line shadow-elevated overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-line-subtle flex items-center justify-between">
                <span className="text-[13.5px] font-semibold text-ink">Notifications</span>
                <span className="text-[11px] font-medium text-brand bg-brand-light px-2 py-0.5 rounded-pill">
                  Demo
                </span>
              </div>
              <div className="divide-y divide-line-subtle">
                {DEMO_NOTIFICATIONS.map((item) => (
                  <div key={item.id} className="px-4 py-3 hover:bg-canvas/70 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13px] font-semibold text-ink">{item.title}</p>
                      <span className="text-[11px] text-ink-muted whitespace-nowrap">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-ink-secondary mt-0.5 leading-snug">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User profile */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-line">
          <div className="w-9 h-9 rounded-full bg-brand text-white font-display font-semibold text-[13px] flex items-center justify-center shrink-0 shadow-brand-sm">
            {user?.initials || 'RS'}
          </div>
          <div className="hidden sm:flex flex-col leading-tight min-w-0">
            <span className="text-[13.5px] font-semibold text-ink truncate max-w-[130px]">
              {user?.name || 'Rohan Sharma'}
            </span>
            <span className="text-[11.5px] text-ink-secondary truncate max-w-[130px]">
              {user?.role || 'Field Inspector'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
