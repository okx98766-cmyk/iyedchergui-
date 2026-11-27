import React, {useState} from 'react';
import {
  Lock,
  MessageCircleHeart,
  MessageSquare,
  Pause,
  Play,
  Repeat2,
  Share2,
} from 'lucide-react';
import {Creator, FollowStatus, Post} from '../types/lunora';
import {BookmarkSaveButton} from './BookmarkSaveButton';
import {FollowButton} from './FollowButton';
import {HeartLikeButton} from './HeartLikeButton';
import {InteractivePoll} from './InteractivePoll';
import {OnlineStatusDot} from './OnlineStatusDot';
import {ResilientImage} from './ResilientImage';
import {SongPill} from './SongPill';
import {StickerOverlay} from './StickerOverlay';

interface FeedCardProps {
  post: Post;
  isSaved: boolean;
  isReposted: boolean;
  savePulseSeq?: number;
  isSongPlaying: boolean;
  followStatus?: FollowStatus;
  onTogglePlaySong: (songKey: string) => void;
  onToggleLike: (postId: string) => void;
  onOpenComments: (postId: string) => void;
  onOpenRepost: (post: Post) => void;
  onOpenSaveDrawer: (postId: string) => void;
  onWhisperCreator: (creator: Creator) => void;
  onSharePost: (post: Post) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  onToggleFollow?: (creator: Creator) => void;
  onOpenCreatorProfile?: (creator: Creator) => void;
}

export const FeedCard: React.FC<FeedCardProps> = React.memo(({
  post,
  isSaved,
  isReposted,
  savePulseSeq,
  isSongPlaying,
  followStatus = 'none',
  onTogglePlaySong,
  onToggleLike,
  onOpenComments,
  onOpenRepost,
  onOpenSaveDrawer,
  onWhisperCreator,
  onSharePost,
  onVotePoll,
  onToggleFollow,
  onOpenCreatorProfile,
}) => {
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const canRepost = post.mediaType === 'photo' || post.mediaType === 'video';
  const isOwnPost = post.creator.id === 'c-layla';

  return (
    <article className="glass-panel feed-card-optimize flex flex-col overflow-hidden rounded-3xl transition-colors duration-150 hover:border-[#D4C2FC]/25">
      <div className="flex items-center justify-between gap-2 px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenCreatorProfile?.(post.creator)}
            aria-label={`عرض ملف ${post.creator.name}`}
            className="relative shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
          >
            <ResilientImage
              src={post.creator.avatar}
              alt={post.creator.name}
              className="h-10 w-10 rounded-full border border-[#D4C2FC]/20 object-cover transition-opacity hover:opacity-90"
            />
            {post.creator.isOnline && (
              <OnlineStatusDot className="absolute -bottom-0.5 -right-0.5" />
            )}
          </button>
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onOpenCreatorProfile?.(post.creator)}
              className="flex max-w-full items-center gap-1 text-right hover:underline focus-visible:outline-none"
            >
              <h3 className="truncate text-sm font-semibold text-white">
                {post.creator.name}
              </h3>
              {post.creator.isPrivate && (
                <Lock
                  aria-label="حساب خاص"
                  className="h-3 w-3 shrink-0 text-[#F5C2E7]/85"
                />
              )}
            </button>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#C4B5FD]/75">
              <span>{post.category}</span>
              <span aria-hidden="true">·</span>
              <span>{post.timeAgo}</span>
              {post.isCloseCircleOnly && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#F5C2E7]">
                    <Lock className="h-3 w-3" />
                    الدائرة المقربة
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {!isOwnPost && onToggleFollow && (
            <FollowButton
              status={followStatus}
              creatorName={post.creator.name}
              onToggle={() => onToggleFollow(post.creator)}
            />
          )}

          <button
            type="button"
            onClick={() => onWhisperCreator(post.creator)}
            aria-label={`إرسال همسة إلى ${post.creator.name}`}
            title="إرسال همسة"
            className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#C4B5FD]/80 transition-colors hover:bg-white/5 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
          >
            <MessageCircleHeart className="h-4 w-4" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={() => onSharePost(post)}
            aria-label="مشاركة المنشور"
            title="مشاركة"
            className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#C4B5FD]/80 transition-colors hover:bg-white/5 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
          >
            <Share2 className="h-4 w-4" strokeWidth={1.9} />
          </button>
        </div>
      </div>

      {post.mediaType === 'quote' ? (
        <div className="mx-4 rounded-2xl border border-[#D4C2FC]/15 bg-gradient-to-br from-[#23163F] via-[#19102E] to-[#2B1739] px-6 py-9 text-center">
          <p className="font-display text-lg leading-loose font-medium text-white md:text-xl">
            «{post.quoteText}»
          </p>
          {post.quoteAuthor && (
            <p className="mt-4 text-xs text-[#F5C2E7]/85">
              — {post.quoteAuthor}
            </p>
          )}
        </div>
      ) : (
        <div className="relative mx-3 overflow-hidden rounded-2xl bg-[#130C24]">
          <ResilientImage
            src={post.image}
            alt={post.caption}
            className={`aspect-[3/4] w-full object-cover transition-transform duration-500 ${
              isPlayingPreview ? 'scale-[1.04]' : 'scale-100'
            }`}
          />
          <StickerOverlay stickers={post.stickers} />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent" />

          {post.mediaType === 'video' && (
            <div className="absolute inset-x-3 bottom-3 z-20 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsPlayingPreview((prev) => !prev)}
                aria-label={
                  isPlayingPreview ? 'إيقاف معاينة الفيديو' : 'تشغيل معاينة الفيديو'
                }
                className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-white/20 bg-black/65 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
              >
                {isPlayingPreview ? (
                  <>
                    <Pause className="h-4 w-4 text-[#F5C2E7]" />
                    <span>قيد العرض</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current text-[#F5C2E7]" />
                    <span>فيديو قصير</span>
                  </>
                )}
              </button>

              {post.durationLabel && (
                <span className="tabular-nums text-xs font-medium text-white/90">
                  {post.durationLabel}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="flex flex-col gap-2.5">
          {post.song && (
            <div className="flex items-start">
              <SongPill
                song={post.song}
                isPlaying={isSongPlaying}
                onTogglePlay={() => onTogglePlaySong(`post-${post.id}`)}
              />
            </div>
          )}

          <p className="text-sm leading-relaxed text-[#E9E2FA]/95">
            {post.caption}
          </p>

          {post.poll && (
            <InteractivePoll
              poll={post.poll}
              onVote={(optionId) => onVotePoll(post.id, optionId)}
            />
          )}
        </div>

        <div className="flex items-center justify-between gap-1.5 border-t border-[#D4C2FC]/10 pt-3">
          <div className="flex items-center gap-0.5">
            <HeartLikeButton
              isLiked={post.isLiked}
              likes={post.likes}
              onToggle={() => onToggleLike(post.id)}
            />

            <button
              type="button"
              onClick={() => onOpenComments(post.id)}
              aria-label={`التعليقات (${post.comments.length})`}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#C4B5FD]/85 transition-colors duration-150 hover:bg-white/5 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
            >
              <MessageSquare className="h-4 w-4" strokeWidth={1.9} />
              <span className="tabular-nums">{post.comments.length}</span>
            </button>

            {canRepost && (
              <button
                type="button"
                onClick={() => onOpenRepost(post)}
                aria-pressed={isReposted}
                aria-label={isReposted ? 'تمت إعادة النشر' : 'إعادة نشر'}
                className={`flex min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] ${
                  isReposted
                    ? 'bg-[#A78BFA]/18 text-[#D4C2FC]'
                    : 'text-[#C4B5FD]/85 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Repeat2 className="h-4 w-4" strokeWidth={1.9} />
                <span className="tabular-nums">{post.repostsCount}</span>
              </button>
            )}
          </div>

          <BookmarkSaveButton
            isSaved={isSaved}
            savePulseSeq={savePulseSeq}
            onClick={() => onOpenSaveDrawer(post.id)}
          />
        </div>
      </div>
    </article>
  );
});
