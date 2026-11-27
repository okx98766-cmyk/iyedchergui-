import React, {useState} from 'react';
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Heart,
  Lock,
  MessageCircle,
  RotateCcw,
  Send,
  SmilePlus,
  Star,
  Users,
  X,
} from 'lucide-react';
import {STICKER_PRESETS} from '../data/presets';
import {Creator, FollowStatus, StickerPreset, Story} from '../types/lunora';
import {FollowButton} from './FollowButton';
import {InteractivePoll} from './InteractivePoll';
import {OnlineStatusDot} from './OnlineStatusDot';
import {ResilientImage} from './ResilientImage';
import {SongPill} from './SongPill';
import {StickerOverlay} from './StickerOverlay';

interface StoryViewerModalProps {
  stories: Story[];
  activeStoryId: string | null;
  playingSongKey: string | null;
  followMap?: Record<string, FollowStatus>;
  isArchiveMode?: boolean;
  closeFriendsCount?: number;
  onTogglePlaySong: (songKey: string) => void;
  onClose: () => void;
  onSelectStory: (id: string) => void;
  onSendStoryWhisper?: (creator: Creator, text: string) => void;
  onAddStorySticker?: (storyId: string, sticker: StickerPreset) => void;
  onVoteStoryPoll?: (storyId: string, optionId: string) => void;
  onToggleFollow?: (creator: Creator) => void;
  onOpenCreatorProfile?: (creator: Creator) => void;
  onReshareArchivedStory?: (storyId: string) => void;
  onToggleStoryAudience?: (storyId: string) => void;
  onOpenCloseFriends?: () => void;
  onAddStoryComment?: (storyId: string, text: string) => void;
  onToggleStoryCommentLike?: (storyId: string, commentId: string) => void;
}

const QUICK_REPLIES = ['أجواء هادئة ✨', 'أحببت التفاصيل', 'ذوق راقٍ'];

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  stories,
  activeStoryId,
  playingSongKey,
  followMap,
  isArchiveMode = false,
  closeFriendsCount = 0,
  onTogglePlaySong,
  onClose,
  onSelectStory,
  onSendStoryWhisper,
  onAddStorySticker,
  onVoteStoryPoll,
  onToggleFollow,
  onOpenCreatorProfile,
  onReshareArchivedStory,
  onToggleStoryAudience,
  onOpenCloseFriends,
  onAddStoryComment,
  onToggleStoryCommentLike,
}) => {
  const [replyText, setReplyText] = useState('');
  const [storyCommentText, setStoryCommentText] = useState('');
  const [sentNotice, setSentNotice] = useState<string | null>(null);
  const [showStickerBar, setShowStickerBar] = useState(false);
  const [showCommentsSheet, setShowCommentsSheet] = useState(false);

  if (!activeStoryId) return null;

  const currentIndex = stories.findIndex((s) => s.id === activeStoryId);
  const story = stories[currentIndex];
  if (!story) return null;

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < stories.length - 1;
  const storyComments = story.comments || [];
  const isOwnStory = story.creator.id === 'c-layla';

  const goPrev = () => {
    if (hasPrev) {
      setSentNotice(null);
      setShowStickerBar(false);
      setShowCommentsSheet(false);
      onSelectStory(stories[currentIndex - 1].id);
    }
  };

  const goNext = () => {
    if (hasNext) {
      setSentNotice(null);
      setShowStickerBar(false);
      setShowCommentsSheet(false);
      onSelectStory(stories[currentIndex + 1].id);
    } else {
      onClose();
    }
  };

  const handleSendReply = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;
    setReplyText('');
    onSendStoryWhisper?.(story.creator, trimmed);
    setSentNotice(`تم إرسال ردكِ إلى همسات ${story.creator.name.split(' ')[0]}`);
    window.setTimeout(() => setSentNotice(null), 2600);
  };

  const handleSubmitStoryComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = storyCommentText.trim();
    if (!trimmed) return;
    onAddStoryComment?.(story.id, trimmed);
    setStoryCommentText('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`قصة ${story.creator.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-0 backdrop-blur-md md:p-6"
    >
      <div className="relative flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-[#120B22] md:h-[86vh] md:max-h-[780px] md:rounded-3xl md:border md:border-[#D4C2FC]/20">
        <div className="absolute inset-0">
          <ResilientImage
            src={story.image}
            alt={story.caption}
            className="h-full w-full object-cover"
          />
          <StickerOverlay stickers={story.stickers} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/85" />
        </div>

        <div className="relative z-20 flex flex-col gap-3 p-4">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {stories.map((item, idx) => (
              <div
                key={item.id}
                className="h-1 flex-1 overflow-hidden rounded-full bg-white/25"
              >
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    idx < currentIndex
                      ? 'w-full bg-white'
                      : idx === currentIndex
                        ? item.isCloseCircle
                          ? 'w-full bg-gradient-to-l from-emerald-300 to-[#A78BFA]'
                          : 'w-full bg-gradient-to-l from-[#F5C2E7] to-[#C4B5FD]'
                        : 'w-0'
                  }`}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                if (onOpenCreatorProfile) {
                  onClose();
                  onOpenCreatorProfile(story.creator);
                }
              }}
              className="flex min-w-0 items-center gap-2.5 text-right focus-visible:outline-none"
            >
              <div className="relative shrink-0">
                <ResilientImage
                  src={story.creator.avatar}
                  alt={story.creator.name}
                  className="h-10 w-10 rounded-full border border-white/30 object-cover"
                />
                {story.creator.isOnline && (
                  <OnlineStatusDot className="absolute -bottom-0.5 -right-0.5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="flex items-center gap-1 truncate text-sm font-semibold text-white">
                  <span className="truncate">{story.creator.name}</span>
                  {story.creator.isPrivate && (
                    <Lock className="h-3 w-3 shrink-0 text-[#F5C2E7]" />
                  )}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-white/75">
                  <span>{story.archivedAt || story.timeAgo}</span>
                  {isArchiveMode && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#C4B5FD]">
                        <Archive className="h-3 w-3" />
                        في الأرشيف
                      </span>
                    </>
                  )}
                  {story.isCloseCircle && (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                      <Star className="h-2.5 w-2.5 fill-current" />
                      <span>الأصدقاء المفضلون</span>
                    </span>
                  )}
                </div>
              </div>
            </button>

            <div className="flex shrink-0 items-center gap-1.5">
              {!isArchiveMode && story.creator.id !== 'c-layla' && onToggleFollow && (
                <FollowButton
                  status={followMap?.[story.creator.id] || 'none'}
                  creatorName={story.creator.name}
                  onToggle={() => onToggleFollow(story.creator)}
                  variant="overlay"
                />
              )}

              {!isArchiveMode && (
                <button
                  type="button"
                  onClick={() => {
                    setShowCommentsSheet(false);
                    setShowStickerBar((prev) => !prev);
                  }}
                  aria-label="إضافة ملصق على القصة"
                  aria-pressed={showStickerBar}
                  className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full backdrop-blur-md transition-colors ${
                    showStickerBar
                      ? 'bg-[#C4B5FD] text-[#110820]'
                      : 'bg-black/40 text-white hover:bg-black/60'
                  }`}
                >
                  <SmilePlus className="h-5 w-5" />
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق القصة"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {story.song && (
              <SongPill
                song={story.song}
                isPlaying={playingSongKey === `story-${story.id}`}
                onTogglePlay={() => onTogglePlaySong(`story-${story.id}`)}
                variant="story"
              />
            )}

            {!isArchiveMode && isOwnStory && onToggleStoryAudience && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleStoryAudience(story.id)}
                  className={`inline-flex min-h-[32px] items-center gap-1 rounded-xl border px-2.5 text-[11px] font-medium backdrop-blur-md transition-colors ${
                    story.isCloseCircle
                      ? 'border-emerald-400/45 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/25 bg-black/45 text-white/90'
                  }`}
                >
                  {story.isCloseCircle ? (
                    <>
                      <Star className="h-3 w-3 fill-current" />
                      <span>الأصدقاء المفضلون</span>
                    </>
                  ) : (
                    <>
                      <Users className="h-3 w-3" />
                      <span>الجميع / المتابعون</span>
                    </>
                  )}
                </button>

                {onOpenCloseFriends && (
                  <button
                    type="button"
                    onClick={onOpenCloseFriends}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-xl border border-white/20 bg-black/45 px-2.5 text-[11px] font-medium text-[#E9E2FA] backdrop-blur-md hover:border-emerald-400/45"
                  >
                    <span>القائمة ({closeFriendsCount})</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="relative z-20 flex flex-1 items-center justify-between px-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={!hasPrev}
            aria-label="القصة السابقة"
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-black/30 text-white transition-opacity hover:bg-black/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] ${
              hasPrev ? 'opacity-90' : 'pointer-events-none opacity-0'
            }`}
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label={hasNext ? 'القصة التالية' : 'إنهاء العرض'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-black/30 text-white opacity-90 transition-opacity hover:bg-black/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>

        <div className="relative z-20 flex flex-col gap-3 p-4 pb-6">
          <p className="text-sm leading-relaxed text-white/95 drop-shadow">
            {story.caption}
          </p>

          {story.poll && (
            <InteractivePoll
              variant="story"
              poll={story.poll}
              onVote={(optionId) => onVoteStoryPoll?.(story.id, optionId)}
            />
          )}

          {showStickerBar && (
            <div className="glass-panel rounded-2xl p-2.5">
              <p className="mb-2 px-1 text-[11px] font-medium text-[#C4B5FD]">
                اضغطي على ملصق لإضافته على القصة
              </p>
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                {STICKER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onAddStorySticker?.(story.id, preset);
                      setSentNotice(`تمت إضافة ملصق ${preset.label}`);
                      window.setTimeout(() => setSentNotice(null), 1800);
                    }}
                    title={preset.label}
                    aria-label={`إضافة ملصق ${preset.label}`}
                    className="flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-black/45 text-xl transition-transform hover:scale-105 active:scale-95"
                  >
                    {preset.emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          {sentNotice && (
            <div
              role="status"
              className="rounded-xl border border-[#F5C2E7]/30 bg-[#1F1336]/90 px-3 py-2 text-center text-xs font-medium text-[#F5C2E7]"
            >
              {sentNotice}
            </div>
          )}

          {isArchiveMode ? (
            <div className="flex items-center gap-2">
              {onReshareArchivedStory && (
                <button
                  type="button"
                  onClick={() => {
                    onReshareArchivedStory(story.id);
                    onClose();
                  }}
                  className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-4 text-xs font-semibold text-[#110820] transition-transform active:scale-95"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>إعادة نشر في القصص (٢٤ ساعة)</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="flex min-h-[44px] items-center justify-center rounded-2xl border border-white/20 bg-black/55 px-4 text-xs font-medium text-white hover:bg-black/75"
              >
                إغلاق
              </button>
            </div>
          ) : (
            <>
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
                {QUICK_REPLIES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSendReply(preset)}
                    className="min-h-[38px] shrink-0 whitespace-nowrap rounded-xl border border-white/20 bg-black/45 px-3 py-1.5 text-xs text-white/90 backdrop-blur-md transition-colors hover:border-[#F5C2E7]/50 hover:bg-[#24163F]/80"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowStickerBar(false);
                    setShowCommentsSheet(true);
                  }}
                  aria-label="تعليقات القصة"
                  className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl border border-white/20 bg-black/50 px-3 text-xs font-medium text-white backdrop-blur-md transition-colors hover:border-[#C4B5FD]/55 hover:bg-[#24163F]/85"
                >
                  <MessageCircle className="h-4 w-4 text-[#F5C2E7]" />
                  <span className="tabular-nums">{storyComments.length}</span>
                </button>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendReply(replyText);
                  }}
                  className="flex flex-1 items-center gap-2"
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="اكتبي رداً لطيفاً خاصاً..."
                    className="h-11 min-w-0 flex-1 rounded-2xl border border-white/20 bg-black/45 px-3.5 text-sm text-white placeholder:text-white/55 backdrop-blur-md focus:border-[#C4B5FD] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="إرسال الرد"
                    className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] text-[#110820] transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>

        {showCommentsSheet && !isArchiveMode && (
          <div
            onClick={() => setShowCommentsSheet(false)}
            className="absolute inset-0 z-30 flex items-end bg-black/55"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[70%] w-full flex-col overflow-hidden rounded-t-3xl border-t border-[#D4C2FC]/25 bg-[#130B24]/98"
            >
              <div className="flex justify-center pt-2.5">
                <span className="h-1 w-9 rounded-full bg-[#D4C2FC]/30" />
              </div>

              <header className="flex items-center justify-between border-b border-[#D4C2FC]/12 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-[#F5C2E7]" />
                  <h3 className="text-xs font-bold text-white">
                    تعليقات القصة
                  </h3>
                  <span className="tabular-nums text-[11px] text-[#C4B5FD]/80">
                    ({storyComments.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCommentsSheet(false)}
                  aria-label="إغلاق تعليقات القصة"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#C4B5FD]/80 hover:bg-white/5 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </header>

              <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
                {storyComments.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#C4B5FD]/75">
                    لا توجد تعليقات على هذه القصة بعد — كوني أول من يعلّق!
                  </p>
                ) : (
                  storyComments.map((comment) => (
                    <div
                      key={comment.id}
                      className="flex items-start gap-2.5 rounded-2xl border border-[#D4C2FC]/12 bg-[#1A1130]/90 p-2.5"
                    >
                      <ResilientImage
                        src={comment.creatorAvatar}
                        alt={comment.creatorName}
                        className="h-8 w-8 shrink-0 rounded-full border border-[#D4C2FC]/20 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[11px] font-semibold text-white">
                            {comment.creatorName}
                          </span>
                          <span className="shrink-0 text-[10px] text-[#C4B5FD]/60">
                            {comment.timeAgo}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#E9E2FA]">
                          {comment.text}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleStoryCommentLike?.(story.id, comment.id)
                        }
                        aria-pressed={Boolean(comment.isLiked)}
                        aria-label={`الإعجاب بتعليق ${comment.creatorName}`}
                        className={`flex min-h-[34px] min-w-[36px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-0.5 ${
                          comment.isLiked
                            ? 'bg-[#2A173B] text-[#F5C2E7]'
                            : 'text-[#C4B5FD]/70 hover:text-white'
                        }`}
                      >
                        <Heart
                          className={`h-3 w-3 ${
                            comment.isLiked
                              ? 'fill-[#F5C2E7] text-[#F5C2E7]'
                              : ''
                          }`}
                        />
                        <span className="tabular-nums text-[10px]">
                          {comment.likesCount}
                        </span>
                      </button>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleSubmitStoryComment}
                className="flex items-center gap-2 border-t border-[#D4C2FC]/12 bg-[#110920] p-3 pb-4"
              >
                <input
                  type="text"
                  value={storyCommentText}
                  onChange={(e) => setStoryCommentText(e.target.value)}
                  placeholder="أضيفي تعليقاً على القصة..."
                  aria-label="تعليق على القصة"
                  className="h-10 flex-1 rounded-xl border border-[#D4C2FC]/20 bg-[#1B1230] px-3 text-xs text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="نشر التعليق على القصة"
                  className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] text-[#110820] active:scale-95"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
