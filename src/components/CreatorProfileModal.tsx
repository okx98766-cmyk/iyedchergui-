import React, {useMemo} from 'react';
import {Globe, Lock, Play, X} from 'lucide-react';
import {Creator, FollowStatus, Post} from '../types/lunora';
import {FollowButton} from './FollowButton';
import {InstagramDmIcon} from './InstagramDmIcon';
import {OnlineStatusDot} from './OnlineStatusDot';
import {ResilientImage} from './ResilientImage';

interface CreatorProfileModalProps {
  creator: Creator | null;
  posts: Post[];
  followStatus: FollowStatus;
  isFollower?: boolean;
  onClose: () => void;
  onToggleFollow: (creator: Creator) => void;
  onWhisperCreator: (creator: Creator) => void;
  onOpenSaveDrawer: (postId: string) => void;
}

export const CreatorProfileModal: React.FC<CreatorProfileModalProps> = ({
  creator,
  posts,
  followStatus,
  isFollower = false,
  onClose,
  onToggleFollow,
  onWhisperCreator,
  onOpenSaveDrawer,
}) => {
  const creatorPosts = useMemo(() => {
    if (!creator) return [];
    return posts.filter((p) => p.creator.id === creator.id);
  }, [creator, posts]);

  if (!creator) return null;

  const isLocked = Boolean(creator.isPrivate) && followStatus !== 'following';
  const baseFollowers = creator.followersCount ?? 850;
  const displayFollowers =
    followStatus === 'following' ? baseFollowers + 1 : baseFollowers;

  const visiblePosts = isLocked
    ? creatorPosts.filter((p) => !p.isCloseCircleOnly)
    : creatorPosts;
  const hiddenCount = creatorPosts.length - visiblePosts.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`ملف ${creator.name}`}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-dock flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl md:max-w-lg md:rounded-3xl"
      >
        <div className="flex justify-center pt-3 md:hidden">
          <span className="h-1.5 w-10 rounded-full bg-[#D4C2FC]/30" />
        </div>

        <header className="flex items-center justify-between border-b border-[#D4C2FC]/12 px-5 py-3">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-sm font-semibold text-white">
              ملف المبدعة
            </h2>
            <span
              className={`inline-flex items-center gap-1 rounded-xl border px-2 py-0.5 text-[10px] font-medium ${
                creator.isPrivate
                  ? 'border-[#F5C2E7]/30 bg-[#281840] text-[#F5C2E7]'
                  : 'border-[#D4C2FC]/20 bg-[#1B1330] text-[#C4B5FD]'
              }`}
            >
              {creator.isPrivate ? (
                <>
                  <Lock className="h-2.5 w-2.5" />
                  <span>حساب خاص</span>
                </>
              ) : (
                <>
                  <Globe className="h-2.5 w-2.5" />
                  <span>حساب عام</span>
                </>
              )}
            </span>
            {isFollower && (
              <span className="inline-flex items-center rounded-xl border border-[#C4B5FD]/25 bg-[#22163C] px-2 py-0.5 text-[10px] font-medium text-[#E9E2FA]">
                تتابعكِ
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الملف الشخصي"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#C4B5FD]/80 hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="relative rounded-full bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] p-[2px]">
              <ResilientImage
                src={creator.avatar}
                alt={creator.name}
                className="h-20 w-20 rounded-full border-2 border-[#0D0819] object-cover"
              />
              {creator.isOnline && (
                <OnlineStatusDot
                  size="md"
                  className="absolute bottom-0.5 right-0.5 border-[#0D0819]"
                />
              )}
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-white">
                {creator.name}
              </h3>
              <p className="text-xs text-[#C4B5FD]/75" dir="ltr">
                {creator.handle}
              </p>
            </div>

            {creator.bio && (
              <p className="max-w-sm text-xs leading-relaxed text-[#E9E2FA]/90">
                {creator.bio}
              </p>
            )}

            <div className="flex items-center justify-center gap-6 py-1 text-sm">
              <div className="flex items-baseline gap-1">
                <span className="tabular-nums font-bold text-white">
                  {displayFollowers.toLocaleString('ar-EG')}
                </span>
                <span className="text-[11px] text-[#C4B5FD]/75">متابِعة</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="tabular-nums font-bold text-white">
                  {(creator.followingCount ?? 180).toLocaleString('ar-EG')}
                </span>
                <span className="text-[11px] text-[#C4B5FD]/75">تتابع</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="tabular-nums font-bold text-white">
                  {creatorPosts.length.toLocaleString('ar-EG')}
                </span>
                <span className="text-[11px] text-[#C4B5FD]/75">منشور</span>
              </div>
            </div>

            <div className="flex w-full max-w-xs items-center gap-2 pt-1">
              <FollowButton
                status={followStatus}
                creatorName={creator.name}
                onToggle={() => onToggleFollow(creator)}
                size="md"
                className="flex-1"
              />
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onWhisperCreator(creator);
                }}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-2xl border border-[#D4C2FC]/20 bg-[#1B1330] px-4 text-xs font-medium text-[#E9E2FA] transition-colors hover:border-[#C4B5FD]/45 hover:text-white"
              >
                <InstagramDmIcon className="h-4 w-4 text-[#F5C2E7]" />
                <span>همسة</span>
              </button>
            </div>
          </div>

          <div className="mt-5 border-t border-[#D4C2FC]/12 pt-4">
            {isLocked && (
              <div className="mb-4 flex items-start gap-3 rounded-2xl border border-[#F5C2E7]/25 bg-[#1B1230]/85 p-3.5 text-right">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2A1944] text-[#F5C2E7]">
                  <Lock className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white">
                    هذا الحساب خاص
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#C4B5FD]/80">
                    {followStatus === 'requested'
                      ? 'طلب متابعتكِ قيد الانتظار. ستظهر منشورات الدائرة المقربة فور قبول الطلب.'
                      : 'يتطلب متابعة بموافقة لعرض المنشورات الخاصة والدائرة المقربة.'}
                    {hiddenCount > 0 && (
                      <span className="block pt-0.5 text-[#F5C2E7]/90">
                        ({hiddenCount} عناصر خاصة مخفية حالياً)
                      </span>
                    )}
                  </p>
                </div>
              </div>
            )}

            {visiblePosts.length === 0 ? (
              <div className="rounded-2xl border border-[#D4C2FC]/12 bg-[#160F26]/70 p-6 text-center text-xs text-[#C4B5FD]/75">
                لا توجد منشورات عامة معروضة حالياً.
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {visiblePosts.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSaveDrawer(post.id);
                    }}
                    className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-[#D4C2FC]/12 bg-[#130C24] text-right"
                  >
                    {post.mediaType === 'quote' ? (
                      <div className="flex h-full flex-col justify-between bg-gradient-to-br from-[#271845] to-[#1A1030] p-2.5">
                        <span className="text-[10px] text-[#F5C2E7]">
                          {post.category}
                        </span>
                        <p className="line-clamp-4 text-[11px] leading-snug text-white">
                          «{post.quoteText}»
                        </p>
                      </div>
                    ) : (
                      <>
                        <ResilientImage
                          src={post.image}
                          alt={post.caption}
                          className="h-full w-full object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                        {post.mediaType === 'video' && (
                          <span className="absolute left-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-[#F5C2E7]">
                            <Play className="h-3 w-3 fill-current" />
                          </span>
                        )}
                      </>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
