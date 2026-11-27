import React from 'react';
import {Bookmark, Compass, Film, Plus, Search, User} from 'lucide-react';
import {AppTab} from '../types/lunora';

interface BottomDockProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenCreate: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  activeTab,
  onSelectTab,
  onOpenCreate,
}) => {
  const tabClass = (tab: AppTab) =>
    `flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] ${
      activeTab === tab
        ? 'text-white'
        : 'text-[#C4B5FD]/60 hover:text-[#E9E2FA]'
    }`;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-2.5 z-40 flex justify-center px-3 md:bottom-5">
      <nav
        aria-label="شريط التنقل السفلي"
        className="glass-dock pointer-events-auto flex h-[56px] w-full max-w-[400px] items-center justify-between rounded-[26px] px-2 md:max-w-[460px] md:px-3"
      >
        <button
          type="button"
          onClick={() => onSelectTab('discover')}
          className={tabClass('discover')}
          aria-current={activeTab === 'discover' ? 'page' : undefined}
        >
          <Compass
            className={`h-5 w-5 transition-transform duration-150 ${
              activeTab === 'discover' ? 'scale-105 text-[#F5C2E7]' : ''
            }`}
            strokeWidth={activeTab === 'discover' ? 2.2 : 1.75}
          />
          <span className="whitespace-nowrap text-[10px] font-medium">
            استكشاف
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('films')}
          className={tabClass('films')}
          aria-current={activeTab === 'films' ? 'page' : undefined}
        >
          <Film
            className={`h-5 w-5 transition-transform duration-150 ${
              activeTab === 'films' ? 'scale-105 text-[#F5C2E7]' : ''
            }`}
            strokeWidth={activeTab === 'films' ? 2.2 : 1.75}
          />
          <span className="whitespace-nowrap text-[10px] font-medium">
            أفلام
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenCreate}
          aria-label="إضافة منشور أو قصة جديدة"
          className="relative -mt-3 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#A78BFA] via-[#C4B5FD] to-[#F5C2E7] text-[#110820] shadow-[0_0_24px_rgba(196,181,253,0.55)] transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Plus className="h-6 w-6" strokeWidth={2.5} />
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('search')}
          className={tabClass('search')}
          aria-current={activeTab === 'search' ? 'page' : undefined}
        >
          <Search
            className={`h-5 w-5 transition-transform duration-150 ${
              activeTab === 'search' ? 'scale-105 text-[#F5C2E7]' : ''
            }`}
            strokeWidth={activeTab === 'search' ? 2.2 : 1.75}
          />
          <span className="whitespace-nowrap text-[10px] font-medium">
            بحث
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('moodboards')}
          className={tabClass('moodboards')}
          aria-current={activeTab === 'moodboards' ? 'page' : undefined}
        >
          <Bookmark
            className={`h-5 w-5 transition-transform duration-150 ${
              activeTab === 'moodboards' ? 'scale-105 text-[#F5C2E7]' : ''
            }`}
            strokeWidth={activeTab === 'moodboards' ? 2.2 : 1.75}
          />
          <span className="whitespace-nowrap text-[10px] font-medium">
            لوحاتي
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className={tabClass('profile')}
          aria-current={activeTab === 'profile' ? 'page' : undefined}
        >
          <User
            className={`h-5 w-5 transition-transform duration-150 ${
              activeTab === 'profile' ? 'scale-105 text-[#F5C2E7]' : ''
            }`}
            strokeWidth={activeTab === 'profile' ? 2.2 : 1.75}
          />
          <span className="whitespace-nowrap text-[10px] font-medium">
            حسابي
          </span>
        </button>
      </nav>
    </div>
  );
};
