import React, {useState} from 'react';
import {
  ArrowRight,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import {Moodboard, Post} from '../types/lunora';
import {ResilientImage} from './ResilientImage';

interface MoodboardsViewProps {
  moodboards: Moodboard[];
  posts: Post[];
  selectedBoardId: string | null;
  onSelectBoard: (boardId: string | null) => void;
  onToggleBoardVisibility: (boardId: string) => void;
  onRemovePostFromBoard: (boardId: string, postId: string) => void;
  onCreateBoard: (title: string, visibility: 'private' | 'shared') => void;
  onOpenPrivacy: () => void;
}

export const MoodboardsView: React.FC<MoodboardsViewProps> = ({
  moodboards,
  posts,
  selectedBoardId,
  onSelectBoard,
  onToggleBoardVisibility,
  onRemovePostFromBoard,
  onCreateBoard,
  onOpenPrivacy,
}) => {
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newVisibility, setNewVisibility] = useState<'private' | 'shared'>(
    'private'
  );

  const activeBoard = moodboards.find((b) => b.id === selectedBoardId) || null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreateBoard(newTitle.trim(), newVisibility);
    setNewTitle('');
    setNewVisibility('private');
    setShowNewForm(false);
  };

  if (activeBoard) {
    const boardPosts = posts.filter((p) => activeBoard.postIds.includes(p.id));
    return (
      <div className="flex flex-col gap-5 px-4 md:px-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectBoard(null)}
            className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#D4C2FC]/15 bg-[#160F26]/80 px-3.5 py-2 text-xs font-medium text-[#E9E2FA] hover:border-[#C4B5FD]/35 hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
            <span>جميع اللوحات</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleBoardVisibility(activeBoard.id)}
            className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#D4C2FC]/20 bg-[#1B1330]/85 px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#F5C2E7]/45"
          >
            {activeBoard.visibility === 'private' ? (
              <>
                <Lock className="h-4 w-4 text-[#F5C2E7]" />
                <span>خاصة بكِ فقط · تحويل لمشتركة</span>
              </>
            ) : (
              <>
                <Users className="h-4 w-4 text-[#C4B5FD]" />
                <span>مشتركة مع الدائرة · تحويل لخاصة</span>
              </>
            )}
          </button>
        </div>

        <div className="glass-panel rounded-3xl p-5">
          <h1 className="font-display text-xl font-bold text-white">
            {activeBoard.title}
          </h1>
          <p className="mt-1 text-sm text-[#C4B5FD]/85">
            {activeBoard.description}
          </p>
          <p className="tabular-nums mt-2 text-xs text-[#F5C2E7]/85">
            {boardPosts.length} عناصر محفوظة
          </p>
        </div>

        {boardPosts.length === 0 ? (
          <div className="glass-panel rounded-3xl p-8 text-center">
            <p className="text-sm text-[#E9E2FA]">
              هذه اللوحة فارغة حالياً. احفظي منشورات من صفحة الاستكشاف أو البحث.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-4">
            {boardPosts.map((post) => (
              <div
                key={post.id}
                className="glass-panel group relative flex flex-col overflow-hidden rounded-2xl"
              >
                {post.mediaType === 'quote' ? (
                  <div className="flex aspect-[3/4] flex-col justify-center bg-gradient-to-br from-[#271845] to-[#1A102E] p-4 text-center">
                    <p className="font-display text-sm leading-relaxed text-white">
                      «{post.quoteText}»
                    </p>
                  </div>
                ) : (
                  <div className="aspect-[3/4] overflow-hidden bg-[#130C24]">
                    <ResilientImage
                      src={post.image}
                      alt={post.caption}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 p-2.5">
                  <span className="truncate text-xs text-[#E9E2FA]">
                    {post.creator.name}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onRemovePostFromBoard(activeBoard.id, post.id)
                    }
                    aria-label="إزالة من اللوحة"
                    className="flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-xl text-[#C4B5FD]/70 hover:bg-white/5 hover:text-[#F5C2E7]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 px-4 md:px-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-lg font-semibold text-white md:text-xl">
            لوحات الإلهام والخصوصية
          </h1>
          <p className="text-xs text-[#C4B5FD]/75">
            نظّمي إلهامكِ في لوحات خاصة بكِ أو مشتركة مع دائرتكِ المقربة
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#D4C2FC]/15 bg-[#160F26]/80 px-3.5 py-2 text-xs font-medium text-[#E9E2FA] hover:border-[#C4B5FD]/35 hover:text-white"
          >
            <ShieldCheck className="h-4 w-4 text-[#F5C2E7]" />
            <span>خيارات الخصوصية</span>
          </button>

          <button
            type="button"
            onClick={() => setShowNewForm((prev) => !prev)}
            className="flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-4 py-2 text-xs font-semibold text-[#110820] transition-transform active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>لوحة جديدة</span>
          </button>
        </div>
      </div>

      {showNewForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="glass-panel flex flex-col gap-3 rounded-3xl p-4 md:p-5"
        >
          <div className="flex flex-col gap-2 md:flex-row md:items-center">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="اسم اللوحة (مثلاً: تصاميم رمضان الهادئة)"
              className="h-11 flex-1 rounded-2xl border border-[#D4C2FC]/20 bg-[#120B22] px-4 text-sm text-white placeholder:text-[#C4B5FD]/50 focus:border-[#C4B5FD] focus:outline-none"
              required
            />
            <div className="flex items-center gap-1.5 rounded-2xl border border-[#D4C2FC]/15 bg-[#120B22] p-1">
              <button
                type="button"
                onClick={() => setNewVisibility('private')}
                className={`min-h-[38px] rounded-xl px-3 text-xs font-medium transition-colors ${
                  newVisibility === 'private'
                    ? 'bg-[#2B1D4A] text-white'
                    : 'text-[#C4B5FD]/70'
                }`}
              >
                خاصة
              </button>
              <button
                type="button"
                onClick={() => setNewVisibility('shared')}
                className={`min-h-[38px] rounded-xl px-3 text-xs font-medium transition-colors ${
                  newVisibility === 'shared'
                    ? 'bg-[#2B1D4A] text-white'
                    : 'text-[#C4B5FD]/70'
                }`}
              >
                مشتركة مع الدائرة
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="min-h-[40px] rounded-xl px-4 text-xs text-[#C4B5FD]/80 hover:text-white"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-xl bg-[#C4B5FD] px-5 text-xs font-semibold text-[#110820] hover:bg-white"
            >
              إنشاء اللوحة
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {moodboards.map((board) => (
          <article
            key={board.id}
            className="glass-panel flex flex-col overflow-hidden rounded-3xl transition-colors hover:border-[#C4B5FD]/35"
          >
            <button
              type="button"
              onClick={() => onSelectBoard(board.id)}
              className="relative aspect-[4/3] w-full overflow-hidden bg-[#130C24] text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
            >
              <ResilientImage
                src={board.coverImage}
                alt={board.title}
                className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-white">
                  {board.title}
                </h2>
                <span className="tabular-nums text-xs text-white/85">
                  {board.postIds.length} عناصر
                </span>
              </div>
            </button>

            <div className="flex flex-1 flex-col justify-between gap-3 p-4">
              <p className="text-xs leading-relaxed text-[#C4B5FD]/85">
                {board.description}
              </p>

              <div className="flex items-center justify-between border-t border-[#D4C2FC]/10 pt-3">
                <button
                  type="button"
                  onClick={() => onToggleBoardVisibility(board.id)}
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-[#F5C2E7] hover:bg-white/5"
                >
                  {board.visibility === 'private' ? (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span>لوحة خاصة</span>
                    </>
                  ) : (
                    <>
                      <Users className="h-3.5 w-3.5 text-[#C4B5FD]" />
                      <span className="text-[#C4B5FD]">مشتركة مع الدائرة</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onSelectBoard(board.id)}
                  className="min-h-[40px] rounded-xl px-3 text-xs font-medium text-white hover:bg-white/5"
                >
                  عرض اللوحة
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
