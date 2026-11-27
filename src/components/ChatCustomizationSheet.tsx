import React, {useState} from 'react';
import {Check, Image as ImageIcon, Palette, Sparkles, UserPen, X} from 'lucide-react';
import {CHAT_THEMES, CHAT_WALLPAPERS} from '../data/presets';
import {ChatThemeId, ChatWallpaperId, WhisperThread} from '../types/lunora';

interface ChatCustomizationSheetProps {
  thread: WhisperThread;
  onClose: () => void;
  onChangeTheme: (threadId: string, themeId: ChatThemeId) => void;
  onChangeWallpaper: (threadId: string, wallpaperId: ChatWallpaperId) => void;
  onSaveNicknames: (
    threadId: string,
    recipientNickname: string,
    myNickname: string
  ) => void;
}

export const ChatCustomizationSheet: React.FC<ChatCustomizationSheetProps> = ({
  thread,
  onClose,
  onChangeTheme,
  onChangeWallpaper,
  onSaveNicknames,
}) => {
  const [recipientNick, setRecipientNick] = useState(
    thread.recipientNickname || ''
  );
  const [myNick, setMyNick] = useState(thread.myNickname || '');

  const currentTheme = thread.themeId || 'night-violet';
  const currentWallpaper = thread.wallpaperId || 'default';

  const handleNickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveNicknames(thread.id, recipientNick.trim(), myNick.trim());
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="تخصيص المحادثة"
      className="absolute inset-0 z-30 flex items-end justify-center bg-black/65 p-3 backdrop-blur-sm md:items-center md:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-dock flex max-h-[82vh] w-full flex-col overflow-hidden rounded-3xl border border-[#D4C2FC]/25"
      >
        <div className="flex items-center justify-between border-b border-[#D4C2FC]/12 px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#F5C2E7]" />
            <h3 className="font-display text-sm font-semibold text-white">
              تخصيص المحادثة
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق التخصيص"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#C4B5FD]/80 hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E9E2FA]">
              <Palette className="h-4 w-4 text-[#F5C2E7]" />
              <span>سمة الرسائل</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {CHAT_THEMES.map((theme) => {
                const active = currentTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChangeTheme(thread.id, theme.id)}
                    className={`flex min-h-[52px] items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-right transition-colors ${
                      active
                        ? 'border-[#F5C2E7]/55 bg-[#271845]'
                        : 'border-[#D4C2FC]/14 bg-[#160F26]/75 hover:border-[#C4B5FD]/35'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`h-6 w-6 shrink-0 rounded-full bg-gradient-to-tr ${theme.swatchClass} shadow`}
                      />
                      <span className="truncate text-xs font-medium text-white">
                        {theme.name}
                      </span>
                    </div>
                    {active && (
                      <Check className="h-4 w-4 shrink-0 text-[#F5C2E7]" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="flex flex-col gap-2.5 border-t border-[#D4C2FC]/10 pt-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E9E2FA]">
              <ImageIcon className="h-4 w-4 text-[#C4B5FD]" />
              <span>خلفية الدردشة</span>
            </div>

            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
              {CHAT_WALLPAPERS.map((wp) => {
                const active = currentWallpaper === wp.id;
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => onChangeWallpaper(thread.id, wp.id)}
                    className={`flex w-24 shrink-0 flex-col items-center gap-1.5 rounded-2xl border p-2 transition-colors ${
                      active
                        ? 'border-[#F5C2E7]/60 bg-[#271845]'
                        : 'border-[#D4C2FC]/14 bg-[#160F26]/70 hover:border-[#C4B5FD]/35'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-12 w-full rounded-xl border border-white/15 ${wp.previewClass}`}
                    />
                    <span className="w-full truncate text-center text-[11px] font-medium text-white">
                      {wp.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <form
            onSubmit={handleNickSubmit}
            className="flex flex-col gap-3 border-t border-[#D4C2FC]/10 pt-4"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E9E2FA]">
              <UserPen className="h-4 w-4 text-[#F5C2E7]" />
              <span>الأسماء المستعارة في هذه الدردشة</span>
            </div>

            <div className="flex flex-col gap-2">
              <label className="flex flex-col gap-1 text-[11px] text-[#C4B5FD]/80">
                <span>
                  الاسم المستعار لـ {thread.creator.name.split(' ')[0]}
                </span>
                <input
                  type="text"
                  maxLength={32}
                  value={recipientNick}
                  onChange={(e) => setRecipientNick(e.target.value)}
                  placeholder={thread.creator.name}
                  className="h-10 rounded-xl border border-[#D4C2FC]/18 bg-[#120B22] px-3 text-xs text-white placeholder:text-[#C4B5FD]/40 focus:border-[#C4B5FD] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1 text-[11px] text-[#C4B5FD]/80">
                <span>اسمكِ المستعار هنا</span>
                <input
                  type="text"
                  maxLength={32}
                  value={myNick}
                  onChange={(e) => setMyNick(e.target.value)}
                  placeholder="أنتِ (ليلى)"
                  className="h-10 rounded-xl border border-[#D4C2FC]/18 bg-[#120B22] px-3 text-xs text-white placeholder:text-[#C4B5FD]/40 focus:border-[#C4B5FD] focus:outline-none"
                />
              </label>
            </div>

            <div className="flex items-center gap-2 pt-1">
              {(thread.recipientNickname || thread.myNickname) && (
                <button
                  type="button"
                  onClick={() => {
                    onSaveNicknames(thread.id, '', '');
                    onClose();
                  }}
                  className="min-h-[42px] rounded-2xl border border-[#D4C2FC]/18 bg-[#18102B] px-3.5 text-xs font-medium text-[#F5C2E7]"
                >
                  استعادة الأسماء
                </button>
              )}

              <button
                type="submit"
                className="min-h-[42px] flex-1 rounded-2xl bg-gradient-to-tr from-[#A78BFA] via-[#C4B5FD] to-[#F5C2E7] text-xs font-semibold text-[#110820]"
              >
                حفظ الأسماء المستعارة
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
