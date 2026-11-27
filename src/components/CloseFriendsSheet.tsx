import React, {useMemo, useState} from 'react';
import {Check, Plus, Search, Star, X} from 'lucide-react';
import {Creator} from '../types/lunora';
import {OnlineStatusDot} from './OnlineStatusDot';
import {ResilientImage} from './ResilientImage';

interface CloseFriendsSheetProps {
  isOpen: boolean;
  candidates: Creator[];
  closeFriendIds: string[];
  onToggleCloseFriend: (creatorId: string) => void;
  onClose: () => void;
}

export const CloseFriendsSheet: React.FC<CloseFriendsSheetProps> = ({
  isOpen,
  candidates,
  closeFriendIds,
  onToggleCloseFriend,
  onClose,
}) => {
  const [query, setQuery] = useState('');

  const closeFriendSet = useMemo(
    () => new Set(closeFriendIds),
    [closeFriendIds]
  );

  const filteredCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q)
    );
  }, [candidates, query]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إدارة قائمة الأصدقاء المفضلون"
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 backdrop-blur-sm md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-dock flex max-h-[82vh] w-full flex-col overflow-hidden rounded-t-3xl md:max-w-md md:rounded-3xl"
      >
        <div className="flex justify-center pt-3 md:hidden">
          <span className="h-1.5 w-10 rounded-full bg-[#D4C2FC]/30" />
        </div>

        <header className="flex items-center justify-between border-b border-[#D4C2FC]/12 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300">
              <Star className="h-4 w-4 fill-current" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-semibold text-white">
                  الأصدقاء المفضلون
                </h2>
                <span className="tabular-nums rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  {closeFriendIds.length}
                </span>
              </div>
              <p className="text-[11px] text-[#C4B5FD]/75">
                لا يُرسل إشعار عند الإضافة أو الإزالة من القائمة
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق قائمة الأصدقاء المفضلون"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#C4B5FD]/80 transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="border-b border-[#D4C2FC]/10 px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4B5FD]/55" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحثي عن صديقة بالاسم أو المعرّف..."
              aria-label="بحث في الأصدقاء"
              className="h-10 w-full rounded-xl border border-[#D4C2FC]/18 bg-[#120B22] pl-3 pr-9 text-xs text-white placeholder:text-[#C4B5FD]/45 focus:border-emerald-400/50 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto px-5 py-3.5">
          {filteredCandidates.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#C4B5FD]/70">
              لا توجد نتائج مطابقة لبحثكِ.
            </p>
          ) : (
            filteredCandidates.map((friend) => {
              const isSelected = closeFriendSet.has(friend.id);
              return (
                <button
                  key={friend.id}
                  type="button"
                  onClick={() => onToggleCloseFriend(friend.id)}
                  aria-pressed={isSelected}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-right transition-colors ${
                    isSelected
                      ? 'border-emerald-400/35 bg-[#152328]/70'
                      : 'border-[#D4C2FC]/12 bg-[#160F26]/75 hover:border-[#C4B5FD]/30'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative shrink-0">
                      <ResilientImage
                        src={friend.avatar}
                        alt={friend.name}
                        className="h-10 w-10 rounded-full border border-[#D4C2FC]/20 object-cover"
                      />
                      {friend.isOnline && (
                        <OnlineStatusDot
                          size="sm"
                          className="absolute bottom-0 right-0"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {friend.name}
                      </p>
                      <p
                        className="truncate text-[11px] text-[#C4B5FD]/70"
                        dir="ltr"
                      >
                        {friend.handle}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl px-3 text-[11px] font-semibold transition-colors ${
                      isSelected
                        ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/40'
                        : 'bg-[#23173D] text-[#E9E2FA] border border-[#D4C2FC]/18'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                        <span>في القائمة</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>إضافة</span>
                      </>
                    )}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <footer className="border-t border-[#D4C2FC]/12 bg-[#120B22]/90 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] w-full rounded-2xl bg-gradient-to-tr from-[#34D399] via-[#A78BFA] to-[#F5C2E7] text-xs font-bold text-[#0E081B] transition-transform active:scale-[0.98]"
          >
            تم ({closeFriendIds.length} في الأصدقاء المفضلون)
          </button>
        </footer>
      </div>
    </div>
  );
};
