import React from 'react';
import {Bell, ShieldCheck} from 'lucide-react';
import {AppTab} from '../types/lunora';
import {InstagramDmIcon} from './InstagramDmIcon';

interface TopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenPrivacy: () => void;
  privacyActiveCount: number;
  onOpenWhispers: () => void;
  unreadWhispersCount: number;
  onOpenNotifications: () => void;
  unreadNotificationsCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onOpenPrivacy,
  privacyActiveCount,
  onOpenWhispers,
  unreadWhispersCount,
  onOpenNotifications,
  unreadNotificationsCount,
}) => {
  const navItems: {id: AppTab; label: string}[] = [
    {id: 'discover', label: 'استكشاف'},
    {id: 'films', label: 'أفلام'},
    {id: 'search', label: 'بحث'},
    {id: 'moodboards', label: 'لوحات الإلهام'},
    {id: 'profile', label: 'الملف الشخصي'},
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#D4C2FC]/10 bg-[#0B0714]/88 backdrop-blur-md">
      <div className="mx-auto flex h-11 max-w-6xl items-center justify-between gap-3 px-4 md:h-14 md:gap-8 md:px-6">
        <button
          type="button"
          onClick={() => onSelectTab('discover')}
          className="font-brand shrink-0 whitespace-nowrap text-lg font-bold tracking-[0.18em] text-white transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] md:text-xl"
        >
          LUNORA
        </button>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-6 md:flex"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] ${
                  isActive
                    ? 'text-white'
                    : 'text-[#C4B5FD]/70 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#C4B5FD] to-[#F5C2E7]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="الإشعارات"
            className="relative flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D4C2FC]/15 bg-[#1B1330]/90 px-2.5 py-1.5 text-xs font-medium text-[#E9E2FA] transition-colors duration-150 hover:border-[#C4B5FD]/35 hover:bg-[#241940] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] md:px-3"
          >
            <Bell className="h-4 w-4 text-[#C4B5FD]" strokeWidth={1.9} />
            <span className="hidden lg:inline">الإشعارات</span>
            {unreadNotificationsCount > 0 && (
              <span className="tabular-nums flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-1 text-[10px] font-bold text-[#110820]">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenWhispers}
            aria-label="الرسائل والهمسات"
            className="relative flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D4C2FC]/15 bg-[#1B1330]/90 px-2.5 py-1.5 text-xs font-medium text-[#E9E2FA] transition-colors duration-150 hover:border-[#C4B5FD]/35 hover:bg-[#241940] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] md:px-3"
          >
            <InstagramDmIcon className="h-4 w-4 text-[#F5C2E7]" />
            <span>همسات</span>
            {unreadWhispersCount > 0 && (
              <span className="tabular-nums flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-1 text-[10px] font-bold text-[#110820]">
                {unreadWhispersCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenPrivacy}
            aria-label="إعدادات الخصوصية"
            className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D4C2FC]/15 bg-[#1B1330]/80 px-2.5 py-1.5 text-xs font-medium text-[#E9E2FA] transition-all duration-150 hover:border-[#C4B5FD]/35 hover:bg-[#241940] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] md:px-3"
          >
            <ShieldCheck className="h-4 w-4 text-[#F5C2E7]" strokeWidth={1.8} />
            <span className="hidden sm:inline">الخصوصية</span>
            <span className="tabular-nums text-[11px] text-[#C4B5FD]/80">
              ({privacyActiveCount}/4)
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
