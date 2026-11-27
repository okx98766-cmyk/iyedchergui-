import React, {useState} from 'react';
import {Play, Repeat2, Trash2, X} from 'lucide-react';
import {Post, RepostItem} from '../types/lunora';
import {ResilientImage} from './ResilientImage';

interface RepostDrawerProps {
  post: Post | null;
  existingRepost: RepostItem | null;
  onClose: () => void;
  onConfirmRepost: (postId: string, note: string) => void;
  onRemoveRepost: (postId: string) => void;
}

export const RepostDrawer: React.FC<RepostDrawerProps> = ({
  post,
  existingRepost,
  onClose,
  onConfirmRepost,
  onRemoveRepost,
}) => {
  const [note, setNote] = useState(existingRepost?.note || '');

  if (!post) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmRepost(post.id, note.trim());
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إعادة نشر في ملفي"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-dock relative flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-3xl md:max-w-md md:rounded-3xl"
      >
        <div className="flex justify-center pt-3 md:hidden">
          <span className="h-1.5 w-10 rounded-full bg-[#D4C2FC]/30" />
        </div>

        <header className="flex items-center justify-between border-b border-[#D4C2FC]/12 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#A78BFA]/25 to-[#F5C2E7]/20 text-[#C4B5FD]">
              <Repeat2 className="h-4 w-4" strokeWidth={2} />
            </span>
            <h2 className="font-display text-base font-semibold text-white">
              {existingRepost ? 'تعديل إعادة النشر' : 'إعادة نشر في ملفكِ'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#C4B5FD]/80 hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
          <div className="flex items-center gap-3 rounded-2xl border border-[#D4C2FC]/12 bg-[#120B22]/85 p-3">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#1C1233]">
              <ResilientImage
                src={post.image}
                alt={post.caption}
                className="h-full w-full object-cover"
              />
              {post.mediaType === 'video' && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-[#F5C2E7]">
                  <Play className="h-4 w-4 fill-current" />
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="line-clamp-2 text-xs font-medium text-white">
                {post.caption}
              </p>
              <span className="mt-1 block text-[11px] text-[#C4B5FD]/75">
                بواسطة {post.creator.name} · {post.category}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="repost-note"
              className="text-xs font-medium text-[#C4B5FD]/85"
            >
              ملاحظة قصيرة اختيارية
            </label>
            <textarea
              id="repost-note"
              rows={2}
              maxLength={140}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="اكتبي تعليقاً لطيفاً يظهر مع إعادة النشر في ملفكِ..."
              className="w-full rounded-2xl border border-[#D4C2FC]/18 bg-[#120B22] p-3 text-sm text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2.5">
            {existingRepost && (
              <button
                type="button"
                onClick={() => {
                  onRemoveRepost(post.id);
                  onClose();
                }}
                className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border border-[#F5C2E7]/30 bg-[#2A1533] px-4 text-xs font-medium text-[#F5C2E7] hover:bg-[#381B43]"
              >
                <Trash2 className="h-4 w-4" />
                <span>إلغاء النشر</span>
              </button>
            )}

            <button
              type="submit"
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-tr from-[#A78BFA] via-[#C4B5FD] to-[#F5C2E7] text-sm font-semibold text-[#110820] shadow-[0_8px_24px_rgba(167,139,250,0.3)] transition-transform active:scale-[0.98]"
            >
              <Repeat2 className="h-4 w-4" />
              <span>
                {existingRepost ? 'تحديث الملاحظة' : 'إعادة نشر في ملفي'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
