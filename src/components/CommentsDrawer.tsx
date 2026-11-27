import React, {useEffect, useRef, useState} from 'react';
import {
  ChevronDown,
  ChevronUp,
  CornerDownLeft,
  Globe,
  Heart,
  Lock,
  MessageSquare,
  Mic,
  Send,
  X,
} from 'lucide-react';
import {useVoiceRecorder} from '../hooks/useVoiceRecorder';
import {uploadVoiceNote} from '../services/dataService';
import {Post, VoiceNotePayload} from '../types/lunora';
import {stopVoicePlayback} from '../utils/voiceAudio';
import {ResilientImage} from './ResilientImage';
import {VoiceNoteBubble} from './VoiceNoteBubble';
import {VoiceRecorderBar} from './VoiceRecorderBar';

interface CommentsDrawerProps {
  post: Post | null;
  onClose: () => void;
  onAddComment: (
    postId: string,
    text: string,
    replyToCommentId?: string,
    voiceNote?: VoiceNotePayload
  ) => void;
  onToggleCommentScope: (postId: string) => void;
  onToggleCommentLike: (postId: string, commentId: string) => void;
}

export const CommentsDrawer: React.FC<CommentsDrawerProps> = ({
  post,
  onClose,
  onAddComment,
  onToggleCommentScope,
  onToggleCommentLike,
}) => {
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<{
    id: string;
    creatorName: string;
  } | null>(null);
  const [expandedRepliesMap, setExpandedRepliesMap] = useState<
    Record<string, boolean>
  >({});
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    isRecording,
    elapsedSec,
    isUsingMockMic,
    startRecording,
    cancelRecording,
    finishRecording,
  } = useVoiceRecorder();

  useEffect(() => {
    if (!post) {
      cancelRecording();
      stopVoicePlayback();
    }
  }, [post, cancelRecording]);

  if (!post) return null;

  const handleCloseDrawer = () => {
    cancelRecording();
    stopVoicePlayback();
    onClose();
  };

  const isCircleOnly = post.commentScope === 'circle';
  const totalCommentsCount = post.comments.reduce(
    (sum, c) => sum + 1 + (c.replies?.length || 0),
    0
  );

  const handleStartReply = (commentId: string, creatorName: string) => {
    setReplyingTo({id: commentId, creatorName});
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  const toggleExpandReplies = (commentId: string) => {
    setExpandedRepliesMap((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const targetParentId = replyingTo?.id;
    onAddComment(post.id, commentText.trim(), targetParentId);
    if (targetParentId) {
      setExpandedRepliesMap((prev) => ({...prev, [targetParentId]: true}));
    }
    setCommentText('');
    setReplyingTo(null);
  };

  const handleSendVoiceComment = async () => {
    const recorded = await finishRecording();
    const voiceNote = await uploadVoiceNote(
      recorded.audioBlob,
      recorded.durationSec,
      {scope: 'comment', postId: post.id},
      recorded.mimeType
    );
    const targetParentId = replyingTo?.id;
    onAddComment(post.id, '', targetParentId, voiceNote);
    if (targetParentId) {
      setExpandedRepliesMap((prev) => ({...prev, [targetParentId]: true}));
    }
    setReplyingTo(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="التعليقات"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm md:items-center md:p-4"
      onClick={handleCloseDrawer}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-dock relative flex max-h-[84vh] w-full flex-col overflow-hidden rounded-t-3xl md:max-w-lg md:rounded-3xl"
      >
        <div className="flex justify-center pt-3 md:hidden">
          <span className="h-1.5 w-10 rounded-full bg-[#D4C2FC]/30" />
        </div>

        <header className="flex items-center justify-between border-b border-[#D4C2FC]/12 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#A78BFA]/25 to-[#F5C2E7]/20 text-[#C4B5FD]">
              <MessageSquare className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                التعليقات
              </h2>
              <p className="tabular-nums text-[11px] text-[#C4B5FD]/75">
                {totalCommentsCount} تعليقات وردود
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="إغلاق التعليقات"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#C4B5FD]/80 transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="border-b border-[#D4C2FC]/10 bg-[#140C24]/75 px-5 py-2.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[#C4B5FD]/85">
              خصوصية التعليقات على هذا المنشور
            </span>
            <button
              type="button"
              onClick={() => onToggleCommentScope(post.id)}
              className={`flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                isCircleOnly
                  ? 'border-[#F5C2E7]/40 bg-[#2B1840] text-[#F5C2E7]'
                  : 'border-[#C4B5FD]/25 bg-[#1D1336] text-[#E9E2FA]'
              }`}
            >
              {isCircleOnly ? (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>الدائرة المقربة فقط</span>
                </>
              ) : (
                <>
                  <Globe className="h-3.5 w-3.5 text-[#C4B5FD]" />
                  <span>السماح للجميع</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {post.comments.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-[#E9E2FA]">
                لا توجد تعليقات بعد.
              </p>
              <p className="mt-1 text-xs text-[#C4B5FD]/65">
                كوني أول من يترك تعليقاً لطيفاً!
              </p>
            </div>
          ) : (
            post.comments.map((comment) => {
              const replies = comment.replies || [];
              const hasReplies = replies.length > 0;
              const isExpanded = Boolean(expandedRepliesMap[comment.id]);

              return (
                <div
                  key={comment.id}
                  className="rounded-2xl border border-[#D4C2FC]/10 bg-[#160F26]/75 p-3.5"
                >
                  <div className="flex items-start gap-3">
                    <ResilientImage
                      src={comment.creatorAvatar}
                      alt={comment.creatorName}
                      className="h-9 w-9 shrink-0 rounded-full border border-[#D4C2FC]/20 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-white">
                          {comment.creatorName}
                        </span>
                        <span className="shrink-0 text-[10px] text-[#C4B5FD]/60">
                          {comment.timeAgo}
                        </span>
                      </div>
                      {comment.text && (
                        <p className="mt-1 text-xs leading-relaxed text-[#E9E2FA]/95">
                          {comment.text}
                        </p>
                      )}
                      {comment.voiceNote && (
                        <div className="mt-1.5">
                          <VoiceNoteBubble
                            voiceNote={comment.voiceNote}
                            variant="comment"
                          />
                        </div>
                      )}

                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleStartReply(comment.id, comment.creatorName)
                          }
                          className="inline-flex min-h-[28px] items-center gap-1 rounded-lg px-1.5 text-[11px] font-medium text-[#C4B5FD]/85 transition-colors hover:bg-white/5 hover:text-white"
                        >
                          <CornerDownLeft className="h-3 w-3 text-[#F5C2E7]" />
                          <span>رد</span>
                        </button>

                        {hasReplies && (
                          <button
                            type="button"
                            onClick={() => toggleExpandReplies(comment.id)}
                            className="inline-flex min-h-[28px] items-center gap-1 rounded-lg px-1.5 text-[11px] font-medium text-[#F5C2E7]/90 transition-colors hover:bg-white/5"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="h-3 w-3" />
                                <span>إخفاء الردود</span>
                              </>
                            ) : (
                              <>
                                <ChevronDown className="h-3 w-3" />
                                <span>عرض الردود ({replies.length})</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleCommentLike(post.id, comment.id)}
                      aria-pressed={Boolean(comment.isLiked)}
                      aria-label={`الإعجاب بتعليق ${comment.creatorName}`}
                      className={`flex min-h-[38px] min-w-[40px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1 transition-transform active:scale-90 ${
                        comment.isLiked
                          ? 'bg-[#2A173B]/90 text-[#F5C2E7]'
                          : 'text-[#C4B5FD]/65 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          comment.isLiked ? 'fill-[#F5C2E7] text-[#F5C2E7]' : ''
                        }`}
                      />
                      <span className="tabular-nums text-[10px] font-medium">
                        {comment.likesCount}
                      </span>
                    </button>
                  </div>

                  {hasReplies && isExpanded && (
                    <div className="mt-3 space-y-2 border-s border-[#D4C2FC]/20 ms-4 ps-3">
                      {replies.map((reply) => (
                        <div
                          key={reply.id}
                          className="flex items-start gap-2.5 rounded-xl border border-[#D4C2FC]/8 bg-[#120B21]/80 p-2.5"
                        >
                          <ResilientImage
                            src={reply.creatorAvatar}
                            alt={reply.creatorName}
                            className="h-7 w-7 shrink-0 rounded-full border border-[#D4C2FC]/20 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-[11px] font-semibold text-white">
                                {reply.creatorName}
                              </span>
                              <span className="shrink-0 text-[10px] text-[#C4B5FD]/55">
                                {reply.timeAgo}
                              </span>
                            </div>
                            {reply.text && (
                              <p className="mt-0.5 text-[11px] leading-relaxed text-[#E9E2FA]/90">
                                {reply.text}
                              </p>
                            )}
                            {reply.voiceNote && (
                              <div className="mt-1.5">
                                <VoiceNoteBubble
                                  voiceNote={reply.voiceNote}
                                  variant="comment"
                                />
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onToggleCommentLike(post.id, reply.id)
                            }
                            aria-pressed={Boolean(reply.isLiked)}
                            aria-label={`الإعجاب برد ${reply.creatorName}`}
                            className={`flex min-h-[34px] min-w-[36px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-0.5 transition-transform active:scale-90 ${
                              reply.isLiked
                                ? 'bg-[#2A173B]/90 text-[#F5C2E7]'
                                : 'text-[#C4B5FD]/65 hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            <Heart
                              className={`h-3 w-3 ${
                                reply.isLiked
                                  ? 'fill-[#F5C2E7] text-[#F5C2E7]'
                                  : ''
                              }`}
                            />
                            <span className="tabular-nums text-[10px] font-medium">
                              {reply.likesCount}
                            </span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-[#D4C2FC]/12 bg-[#120B22]/90">
          {replyingTo && (
            <div className="flex items-center justify-between border-b border-[#D4C2FC]/10 bg-[#1B1230] px-4 py-2 text-xs">
              <span className="flex items-center gap-1.5 text-[#E9E2FA]">
                <CornerDownLeft className="h-3.5 w-3.5 text-[#F5C2E7]" />
                <span>
                  رد على{' '}
                  <strong className="font-semibold text-[#F5C2E7]">
                    @{replyingTo.creatorName}
                  </strong>
                </span>
              </span>
              <button
                type="button"
                onClick={() => setReplyingTo(null)}
                aria-label="إلغاء الرد"
                className="flex h-6 w-6 items-center justify-center rounded-full text-[#C4B5FD]/75 hover:bg-white/5 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 p-3.5 pb-5"
          >
            {isRecording ? (
              <VoiceRecorderBar
                elapsedSec={elapsedSec}
                isUsingMockMic={isUsingMockMic}
                onCancel={cancelRecording}
                onSend={handleSendVoiceComment}
              />
            ) : (
              <>
                <input
                  ref={inputRef}
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={
                    replyingTo
                      ? `اكتبي رداً على ${replyingTo.creatorName}...`
                      : isCircleOnly
                        ? 'أضيفي تعليقاً (مرئي للدائرة المقربة)...'
                        : 'اكتبي تعليقاً لطيفاً...'
                  }
                  aria-label="إضافة تعليق"
                  className="h-11 min-w-0 flex-1 rounded-2xl border border-[#D4C2FC]/18 bg-[#18102C] px-4 text-sm text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD]/55 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    void startRecording();
                  }}
                  aria-label="تسجيل تعليق صوتي"
                  title="تعليق صوتي"
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl border border-[#D4C2FC]/18 bg-[#18102C] text-[#F5C2E7] transition-colors hover:border-[#F5C2E7]/45 hover:bg-[#23163E] active:scale-95"
                >
                  <Mic className="h-5 w-5" />
                </button>
                <button
                  type="submit"
                  aria-label="نشر التعليق"
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#A78BFA] via-[#C4B5FD] to-[#F5C2E7] text-[#110820] shadow-[0_0_16px_rgba(196,181,253,0.3)] transition-transform active:scale-95"
                >
                  <Send className="h-4 w-4" />
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
