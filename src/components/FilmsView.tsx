import React, {useMemo, useRef, useState} from 'react';
import {
  ChevronDown,
  ChevronUp,
  Film,
  Lock,
  MessageCircleHeart,
  MessageSquare,
  Pause,
  Play,
  Repeat2,
  Share2,
} from 'lucide-react';
import {Category, Creator, FollowStatus, Post} from '../types/lunora';
import {BookmarkSaveButton} from './BookmarkSaveButton';
import {FollowButton} from './FollowButton';
import {HeartLikeButton} from './HeartLikeButton';
import {OnlineStatusDot} from './OnlineStatusDot';
import {ResilientImage} from './ResilientImage';
import {SongPill} from './SongPill';
import {StickerOverlay} from './StickerOverlay';

interface FilmsViewProps {
  posts: Post[];
  savedPostIds: Set<string>;
  repostedPostIds: Set<string>;
  savePulseMap?: Record<string, number>;
  playingSongKey: string | null;
  followMap: Record<string, FollowStatus>;
  onTogglePlaySong: (songKey: string) => void;
  onToggleLike: (postId: string) => void;
  onOpenComments: (postId: string) => void;
  onOpenRepost: (post: Post) => void;
  onOpenSaveDrawer: (postId: string) => void;
  onWhisperCreator: (creator: Creator) => void;
  onSharePost: (post: Post) => void;
  onCreateFilm: () => void;
  onToggleFollow: (creator: Creator) => void;
  onOpenCreatorProfile: (creator: Creator) => void;
}

const FILM_FILTERS: ('الكل' | Category)[] = ['الكل', 'أزياء', 'ديكور', 'عناية'];

export const FilmsView: React.FC<FilmsViewProps> = ({
  posts,
  savedPostIds,
  repostedPostIds,
  savePulseMap,
  playingSongKey,
  followMap,
  onTogglePlaySong,
  onToggleLike,
  onOpenComments,
  onOpenRepost,
  onOpenSaveDrawer,
  onWhisperCreator,
  onSharePost,
  onCreateFilm,
  onToggleFollow,
  onOpenCreatorProfile,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'الكل' | Category>(
    'الكل'
  );
  const [pausedIds, setPausedIds] = useState<Record<string, boolean>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const videoPosts = useMemo(() => {
    const videos = posts.filter((p) => p.mediaType === 'video');
    if (selectedCategory === 'الكل') return videos;
    return videos.filter((p) => p.category === selectedCategory);
  }, [posts, selectedCategory]);

  const handleTogglePause = (postId: string) => {
    setPausedIds((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const scrollToFilm = (index: number) => {
    const container = scrollerRef.current;
    if (!container) return;
    const clamped = Math.max(0, Math.min(videoPosts.length - 1, index));
    const child = container.children[clamped] as HTMLElement | undefined;
    if (child) {
      child.scrollIntoView({behavior: 'smooth', block: 'start'});
      setActiveIndex(clamped);
    }
  };

  const handleScroll = () => {
    const container = scrollerRef.current;
    if (!container || container.clientHeight === 0) return;
    const idx = Math.round(container.scrollTop / container.clientHeight);
    if (idx !== activeIndex && idx >= 0 && idx < videoPosts.length) {
      setActiveIndex(idx);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-3 md:px-0">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-[#A78BFA]/25 to-[#F5C2E7]/25 text-[#F5C2E7]">
            <Film className="h-4 w-4" />
          </span>
          <div>
            <h1 className="font-display text-base font-semibold text-white md:text-lg">
              أفلام لونورا
            </h1>
            <p className="text-[11px] text-[#C4B5FD]/75">
              اسحبي عمودياً لاكتشاف المقاطع القصيرة
            </p>
          </div>
        </div>

        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-2xl border border-[#D4C2FC]/12 bg-[#160F26]/80 p-1">
          {FILM_FILTERS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setActiveIndex(0);
                }}
                className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-xl px-2.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-gradient-to-tr from-[#A78BFA]/25 to-[#F5C2E7]/20 text-white'
                    : 'text-[#C4B5FD]/70 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {videoPosts.length === 0 ? (
        <div className="glass-panel flex flex-col items-center gap-3 rounded-3xl p-10 text-center">
          <p className="text-sm text-[#E9E2FA]">
            لا توجد مقاطع قصيرة في هذا التصنيف حالياً.
          </p>
          <button
            type="button"
            onClick={onCreateFilm}
            className="min-h-[44px] rounded-2xl bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-5 text-xs font-semibold text-[#110820]"
          >
            أضيفي أول فيلم قصير
          </button>
        </div>
      ) : (
        <div className="relative mx-auto w-full max-w-[430px]">
          <div
            ref={scrollerRef}
            onScroll={handleScroll}
            className="no-scrollbar h-[calc(100dvh-200px)] min-h-[500px] max-h-[720px] snap-y snap-mandatory overflow-y-auto rounded-3xl border border-[#D4C2FC]/18 bg-[#120B22] shadow-[0_24px_60px_rgba(4,2,12,0.85)]"
          >
            {videoPosts.map((post, idx) => {
              const isPaused = Boolean(pausedIds[post.id]);
              const isSaved = savedPostIds.has(post.id);
              const isReposted = repostedPostIds.has(post.id);
              const isSongPlaying = playingSongKey === `post-${post.id}`;

              return (
                <section
                  key={post.id}
                  aria-label={`فيديو ${post.creator.name}`}
                  className="relative flex h-full w-full shrink-0 snap-start snap-always flex-col justify-between overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => handleTogglePause(post.id)}
                    aria-label={isPaused ? 'تشغيل الفيديو' : 'إيقاف الفيديو'}
                    className="absolute inset-0 z-0 block h-full w-full text-right focus-visible:outline-none"
                  >
                    <ResilientImage
                      src={post.image}
                      alt={post.caption}
                      className={`h-full w-full object-cover transition-transform duration-700 ease-out ${
                        !isPaused && activeIndex === idx
                          ? 'scale-[1.03]'
                          : 'scale-100'
                      }`}
                    />
                  </button>

                  <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-black/60 via-transparent to-black/90" />

                  {isPaused && (
                    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white">
                        <Play className="h-7 w-7 fill-current text-[#F5C2E7]" />
                      </span>
                    </div>
                  )}

                  <div className="relative z-20 flex items-center justify-between p-4">
                    <div className="flex items-center gap-2 text-xs text-white/90">
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/60 px-2.5 py-1">
                        {isPaused ? (
                          <Pause className="h-3 w-3 text-[#C4B5FD]" />
                        ) : (
                          <Play className="h-3 w-3 fill-current text-[#F5C2E7]" />
                        )}
                        <span className="tabular-nums">
                          {post.durationLabel || '0:18'}
                        </span>
                      </span>

                      {post.isCloseCircleOnly && (
                        <span className="inline-flex items-center gap-1 rounded-xl border border-[#F5C2E7]/30 bg-black/60 px-2.5 py-1 text-[11px] text-[#F5C2E7]">
                          <Lock className="h-3 w-3" />
                          الدائرة المقربة
                        </span>
                      )}
                    </div>

                    <span className="tabular-nums rounded-xl bg-black/60 px-2.5 py-1 text-[11px] text-white/80">
                      {idx + 1} / {videoPosts.length}
                    </span>
                  </div>

                  <div className="relative z-20 flex items-end justify-between gap-3 p-4 pb-5">
                    <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenCreatorProfile(post.creator)}
                          className="flex min-w-0 items-center gap-2 text-right focus-visible:outline-none"
                        >
                          <div className="relative shrink-0">
                            <ResilientImage
                              src={post.creator.avatar}
                              alt={post.creator.name}
                              className="h-10 w-10 rounded-full border border-white/30 object-cover"
                            />
                            {post.creator.isOnline && (
                              <OnlineStatusDot className="absolute -bottom-0.5 -right-0.5" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="flex items-center gap-1 truncate text-sm font-semibold text-white drop-shadow">
                              <span className="truncate">{post.creator.name}</span>
                              {post.creator.isPrivate && (
                                <Lock className="h-3 w-3 shrink-0 text-[#F5C2E7]" />
                              )}
                            </p>
                            <div className="flex items-center gap-1.5 text-[11px] text-white/75">
                              <span>{post.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{post.timeAgo}</span>
                            </div>
                          </div>
                        </button>

                        {post.creator.id !== 'c-layla' && (
                          <FollowButton
                            status={followMap[post.creator.id] || 'none'}
                            creatorName={post.creator.name}
                            onToggle={() => onToggleFollow(post.creator)}
                            variant="overlay"
                          />
                        )}

                        <button
                          type="button"
                          onClick={() => onWhisperCreator(post.creator)}
                          aria-label={`إرسال همسة إلى ${post.creator.name}`}
                          className="flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-white/20 bg-black/60 px-2.5 text-[11px] font-medium text-[#F5C2E7] transition-colors hover:bg-black/80"
                        >
                          <MessageCircleHeart className="h-3.5 w-3.5" />
                          <span>همسة</span>
                        </button>
                      </div>

                      <p className="line-clamp-3 text-sm leading-relaxed text-white/95 drop-shadow">
                        {post.caption}
                      </p>

                      {post.song && (
                        <div className="flex items-start">
                          <SongPill
                            song={post.song}
                            isPlaying={isSongPlaying}
                            onTogglePlay={() =>
                              onTogglePlaySong(`post-${post.id}`)
                            }
                            variant="story"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-col items-center gap-2 rounded-2xl border border-white/15 bg-black/60 p-1.5">
                      <HeartLikeButton
                        isLiked={post.isLiked}
                        likes={post.likes}
                        onToggle={() => onToggleLike(post.id)}
                      />

                      <button
                        type="button"
                        onClick={() => onOpenComments(post.id)}
                        aria-label={`التعليقات (${post.comments.length})`}
                        className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1 text-white/90 transition-colors hover:bg-white/10"
                      >
                        <MessageSquare className="h-4 w-4" strokeWidth={1.9} />
                        <span className="tabular-nums text-[10px] font-medium">
                          {post.comments.length}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenRepost(post)}
                        aria-pressed={isReposted}
                        aria-label="إعادة نشر"
                        className={`flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1 transition-colors ${
                          isReposted
                            ? 'bg-[#A78BFA]/25 text-[#F5C2E7]'
                            : 'text-white/90 hover:bg-white/10'
                        }`}
                      >
                        <Repeat2 className="h-4 w-4" strokeWidth={1.9} />
                        <span className="tabular-nums text-[10px] font-medium">
                          {post.repostsCount}
                        </span>
                      </button>

                      <BookmarkSaveButton
                        isSaved={isSaved}
                        savePulseSeq={savePulseMap?.[post.id]}
                        onClick={() => onOpenSaveDrawer(post.id)}
                      />

                      <button
                        type="button"
                        onClick={() => onSharePost(post)}
                        aria-label="مشاركة الفيديو"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-white/85 transition-colors hover:bg-white/10"
                      >
                        <Share2 className="h-4 w-4" strokeWidth={1.9} />
                      </button>
                    </div>
                  </div>

                  <StickerOverlay stickers={post.stickers} />
                </section>
              );
            })}
          </div>

          {videoPosts.length > 1 && (
            <div className="hidden flex-col gap-2 md:absolute md:-left-14 md:top-1/2 md:flex md:-translate-y-1/2">
              <button
                type="button"
                onClick={() => scrollToFilm(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="المقطع السابق"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D4C2FC]/20 bg-[#1B1230]/85 text-white transition-opacity disabled:opacity-35 hover:border-[#F5C2E7]/45"
              >
                <ChevronUp className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToFilm(activeIndex + 1)}
                disabled={activeIndex >= videoPosts.length - 1}
                aria-label="المقطع التالي"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D4C2FC]/20 bg-[#1B1230]/85 text-white transition-opacity disabled:opacity-35 hover:border-[#F5C2E7]/45"
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
