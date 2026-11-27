import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  CheckCheck,
  Eye,
  EyeOff,
  Lock,
  MailOpen,
  Mic,
  Palette,
  Pin,
  Reply,
  Search,
  Send,
  Smile,
  SmilePlus,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CHAT_THEMES,
  CHAT_WALLPAPERS,
  SNAPSHOT_PRESETS,
} from '../data/presets';
import {useVoiceRecorder} from '../hooks/useVoiceRecorder';
import {
  consumeInstantPhoto,
  getSignedMediaUrl,
  uploadInstantPhoto,
  uploadVoiceNote,
} from '../services/dataService';
import {
  ChatThemeId,
  ChatWallpaperId,
  InstantPhotoPayload,
  SongTrack,
  VoiceNotePayload,
  WhisperMessage,
  WhisperNote,
  WhisperThread,
} from '../types/lunora';
import {stopVoicePlayback} from '../utils/voiceAudio';
import {ChatCustomizationSheet} from './ChatCustomizationSheet';
import {InstagramDmIcon} from './InstagramDmIcon';
import {OnlineStatusDot} from './OnlineStatusDot';
import {ResilientImage} from './ResilientImage';
import {VoiceNoteBubble} from './VoiceNoteBubble';
import {VoiceRecorderBar} from './VoiceRecorderBar';
import {WhisperNotesBar} from './WhisperNotesBar';

interface WhispersDrawerProps {
  isOpen: boolean;
  threads: WhisperThread[];
  notes: WhisperNote[];
  activeThreadId: string | null;
  typingThreadId: string | null;
  onClose: () => void;
  onSelectThread: (threadId: string | null) => void;
  onSendMessage: (
    threadId: string,
    text: string,
    isQuickWhisper?: boolean,
    replyTo?: WhisperMessage['replyTo'],
    instantPhoto?: InstantPhotoPayload,
    voiceNote?: VoiceNotePayload
  ) => void;
  onViewInstantPhoto: (threadId: string, messageId: string) => void;
  onChangeThreadTheme: (threadId: string, themeId: ChatThemeId) => void;
  onChangeThreadWallpaper: (
    threadId: string,
    wallpaperId: ChatWallpaperId
  ) => void;
  onSaveThreadNicknames: (
    threadId: string,
    recipientNickname: string,
    myNickname: string
  ) => void;
  onToggleMessageReaction: (
    threadId: string,
    messageId: string,
    emoji: string
  ) => void;
  onTogglePinThread: (threadId: string) => void;
  onToggleUnreadThread: (threadId: string) => void;
  onUpdateMyNote: (text: string, moodTag?: string, song?: SongTrack) => void;
  onReplyToNote: (note: WhisperNote, replyText: string) => void;
}

type ThreadFilter = 'all' | 'unread' | 'circle';

const QUICK_WHISPERS = [
  'همسة لطيفة ✨',
  'أحببت ذوقكِ',
  'إلهام رائع 🌙',
  'شكراً لكِ 💜',
];

const REACTION_OPTIONS = ['💜', '✨', '🌙', '🤍', '🥰'];
const CHAT_STICKERS = ['✨', '💜', '🌙', '🪻', '🦋', '🤍', '🕯️', '🩰'];

export const WhispersDrawer: React.FC<WhispersDrawerProps> = ({
  isOpen,
  threads,
  notes,
  activeThreadId,
  typingThreadId,
  onClose,
  onSelectThread,
  onSendMessage,
  onViewInstantPhoto,
  onChangeThreadTheme,
  onChangeThreadWallpaper,
  onSaveThreadNicknames,
  onToggleMessageReaction,
  onTogglePinThread,
  onToggleUnreadThread,
  onUpdateMyNote,
  onReplyToNote,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [threadFilter, setThreadFilter] = useState<ThreadFilter>('all');
  const [draftText, setDraftText] = useState('');
  const [replyingTo, setReplyingTo] = useState<
    WhisperMessage['replyTo'] | null
  >(null);
  const [reactionPickerMsgId, setReactionPickerMsgId] = useState<string | null>(
    null
  );
  const [showEmojiStickers, setShowEmojiStickers] = useState(false);
  const [showCustomization, setShowCustomization] = useState(false);

  const [isSendingSnapshot, setIsSendingSnapshot] = useState(false);
  const [snapshotPreset, setSnapshotPreset] = useState(SNAPSHOT_PRESETS[0].src);
  const [snapshotCaption, setSnapshotCaption] = useState('');
  const [snapshotMode, setSnapshotMode] = useState<'once' | 'replay'>('once');

  const [viewingSnapshot, setViewingSnapshot] = useState<{
    threadId: string;
    messageId: string;
    photo: InstantPhotoPayload;
    senderDisplayName: string;
  } | null>(null);
  const [transientSnapshotUrl, setTransientSnapshotUrl] = useState<
    string | null
  >(null);
  const [isLoadingSnapshotUrl, setIsLoadingSnapshotUrl] = useState(false);

  const [swipedThreadId, setSwipedThreadId] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const transientUrlRef = useRef<string | null>(null);
  const snapshotReqSeqRef = useRef(0);

  const {
    isRecording,
    elapsedSec,
    isUsingMockMic,
    startRecording,
    cancelRecording,
    finishRecording,
  } = useVoiceRecorder();

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) || null,
    [threads, activeThreadId]
  );

  const activeTheme = useMemo(
    () =>
      CHAT_THEMES.find((t) => t.id === (activeThread?.themeId || 'night-violet')) ||
      CHAT_THEMES[0],
    [activeThread?.themeId]
  );

  const activeWallpaper = useMemo(
    () =>
      CHAT_WALLPAPERS.find(
        (w) => w.id === (activeThread?.wallpaperId || 'default')
      ) || CHAT_WALLPAPERS[0],
    [activeThread?.wallpaperId]
  );

  const activeDisplayName =
    activeThread?.recipientNickname || activeThread?.creator.name || '';
  const activeMyDisplayName = activeThread?.myNickname || 'أنتِ';

  const lastSentMessageId = useMemo(() => {
    if (!activeThread) return null;
    for (let i = activeThread.messages.length - 1; i >= 0; i -= 1) {
      if (activeThread.messages[i].senderId === 'me') {
        return activeThread.messages[i].id;
      }
    }
    return null;
  }, [activeThread]);

  const sortedAndFilteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = threads.filter((thread) => {
      if (threadFilter === 'unread' && thread.unreadCount === 0) return false;
      if (threadFilter === 'circle' && !thread.isCloseCircle) return false;
      if (!q) return true;
      const lastMsg = thread.messages[thread.messages.length - 1]?.text || '';
      const displayName = thread.recipientNickname || thread.creator.name;
      return (
        displayName.toLowerCase().includes(q) ||
        thread.creator.name.toLowerCase().includes(q) ||
        thread.creator.handle.toLowerCase().includes(q) ||
        lastMsg.toLowerCase().includes(q)
      );
    });

    return [...list].sort(
      (a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned))
    );
  }, [threads, searchQuery, threadFilter]);

  const totalUnread = useMemo(
    () => threads.reduce((acc, t) => acc + t.unreadCount, 0),
    [threads]
  );

  const isPartnerTyping = Boolean(
    activeThread && typingThreadId === activeThread.id
  );

  useEffect(() => {
    if (isOpen && activeThread) {
      messagesEndRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [
    isOpen,
    activeThread?.id,
    activeThread?.messages.length,
    isPartnerTyping,
  ]);

  const clearTransientSnapshotUrl = useCallback(() => {
    snapshotReqSeqRef.current += 1;
    if (
      transientUrlRef.current &&
      transientUrlRef.current.startsWith('blob:')
    ) {
      try {
        URL.revokeObjectURL(transientUrlRef.current);
      } catch {
        // ignore revoke error
      }
    }
    transientUrlRef.current = null;
    setTransientSnapshotUrl(null);
    setIsLoadingSnapshotUrl(false);
  }, []);

  const closeSnapshotViewer = useCallback(() => {
    clearTransientSnapshotUrl();
    setViewingSnapshot(null);
  }, [clearTransientSnapshotUrl]);

  useEffect(() => {
    setReplyingTo(null);
    setReactionPickerMsgId(null);
    setShowEmojiStickers(false);
    setShowCustomization(false);
    setIsSendingSnapshot(false);
    closeSnapshotViewer();
    cancelRecording();
  }, [activeThreadId, cancelRecording, closeSnapshotViewer]);

  useEffect(() => {
    if (!isOpen) {
      closeSnapshotViewer();
      cancelRecording();
      stopVoicePlayback();
    }
  }, [isOpen, cancelRecording, closeSnapshotViewer]);

  useEffect(() => {
    return () => {
      clearTransientSnapshotUrl();
    };
  }, [clearTransientSnapshotUrl]);

  if (!isOpen) return null;

  const handleCloseDrawer = () => {
    closeSnapshotViewer();
    cancelRecording();
    stopVoicePlayback();
    onClose();
  };

  const handleBackToThreads = () => {
    closeSnapshotViewer();
    cancelRecording();
    stopVoicePlayback();
    onSelectThread(null);
  };

  const handleSendVoiceNote = async () => {
    if (!activeThread) return;
    const recorded = await finishRecording();
    const voiceNote = await uploadVoiceNote(
      recorded.audioBlob,
      recorded.durationSec,
      {scope: 'thread', threadId: activeThread.id},
      recorded.mimeType
    );
    onSendMessage(
      activeThread.id,
      'رسالة صوتية',
      false,
      replyingTo || undefined,
      undefined,
      voiceNote
    );
    setReplyingTo(null);
    setShowEmojiStickers(false);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draftText.trim()) return;
    onSendMessage(
      activeThread.id,
      draftText.trim(),
      false,
      replyingTo || undefined
    );
    setDraftText('');
    setReplyingTo(null);
    setShowEmojiStickers(false);
  };

  const handleQuickWhisper = (text: string) => {
    if (!activeThread) return;
    onSendMessage(activeThread.id, text, true, replyingTo || undefined);
    setReplyingTo(null);
  };

  const handleSendSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread) return;
    const instantPhoto = await uploadInstantPhoto(
      activeThread.id,
      snapshotPreset,
      {
        caption: snapshotCaption.trim() || undefined,
        viewMode: snapshotMode,
      }
    );
    onSendMessage(
      activeThread.id,
      snapshotCaption.trim() || 'صورة فورية ✨',
      false,
      replyingTo || undefined,
      instantPhoto
    );
    setSnapshotCaption('');
    setIsSendingSnapshot(false);
    setReplyingTo(null);
  };

  const handleOpenInstantPhoto = async (
    threadId: string,
    msg: WhisperMessage,
    senderName: string
  ) => {
    if (!msg.instantPhoto) return;
    if (msg.instantPhoto.viewsCount >= msg.instantPhoto.maxViews) return;

    clearTransientSnapshotUrl();
    const requestSeq = snapshotReqSeqRef.current;

    setViewingSnapshot({
      threadId,
      messageId: msg.id,
      photo: msg.instantPhoto,
      senderDisplayName: senderName,
    });
    setIsLoadingSnapshotUrl(true);

    const signed = await getSignedMediaUrl(msg.instantPhoto.storagePath, 120);
    if (snapshotReqSeqRef.current !== requestSeq) {
      if (signed?.isObjectUrl && signed.signedUrl.startsWith('blob:')) {
        URL.revokeObjectURL(signed.signedUrl);
      }
      return;
    }

    const resolvedUrl = signed?.signedUrl || msg.instantPhoto.image || null;
    if (signed?.isObjectUrl && resolvedUrl) {
      transientUrlRef.current = resolvedUrl;
    }
    setTransientSnapshotUrl(resolvedUrl);
    setIsLoadingSnapshotUrl(false);

    await consumeInstantPhoto(msg.id, msg.instantPhoto.storagePath);
    onViewInstantPhoto(threadId, msg.id);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (threadId: string, e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) > 40) {
      setSwipedThreadId((prev) => (prev === threadId ? null : threadId));
    }
    touchStartX.current = null;
  };

  const filterOptions: {id: ThreadFilter; label: string}[] = [
    {id: 'all', label: 'الكل'},
    {id: 'unread', label: 'غير مقروءة'},
    {id: 'circle', label: 'الدائرة المقربة'},
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="المحادثات والهمسات الخاصة"
      className="lunora-aura-bg fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden"
    >
      <div className="relative mx-auto flex h-full w-full max-w-2xl flex-col overflow-hidden md:border-x md:border-[#D4C2FC]/14 md:bg-[#0D0819]/88">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-[radial-gradient(ellipse_85%_85%_at_50%_-20%,rgba(196,181,253,0.22),transparent)]"
        />

        {!activeThread ? (
          <>
            <header className="relative z-10 flex items-center justify-between border-b border-[#D4C2FC]/12 px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  aria-label="العودة للتطبيق"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#E9E2FA] transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
                >
                  <ArrowRight className="h-5 w-5" />
                </button>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#A78BFA]/25 to-[#F5C2E7]/25 text-[#F5C2E7]">
                  <InstagramDmIcon className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-base font-semibold text-white">
                    الهمسات والملاحظات
                  </h2>
                  <p className="text-[11px] text-[#C4B5FD]/75">
                    {totalUnread > 0
                      ? `${totalUnread} رسائل غير مقروءة`
                      : 'مساحة محادثات هادئة ومشفّرة'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseDrawer}
                aria-label="إغلاق الهمسات"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#C4B5FD]/80 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <WhisperNotesBar
              notes={notes}
              onUpdateMyNote={onUpdateMyNote}
              onReplyToNote={onReplyToNote}
            />

            <div className="relative z-10 flex flex-col gap-2.5 px-5 pb-2 pt-3">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#C4B5FD]/65" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحثي في المحادثات..."
                  aria-label="البحث في الهمسات"
                  className="h-10 w-full rounded-2xl border border-[#D4C2FC]/15 bg-[#120B22]/85 pl-4 pr-10 text-sm text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD]/45 focus:outline-none"
                />
              </div>

              <div
                role="tablist"
                aria-label="تصفية المحادثات"
                className="flex items-center gap-1 rounded-2xl border border-[#D4C2FC]/12 bg-[#120B22]/70 p-1"
              >
                {filterOptions.map((opt) => {
                  const active = threadFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setThreadFilter(opt.id)}
                      className={`min-h-[34px] flex-1 whitespace-nowrap rounded-xl px-2.5 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-gradient-to-tr from-[#A78BFA]/25 to-[#F5C2E7]/20 text-white'
                          : 'text-[#C4B5FD]/70 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative z-10 flex-1 overflow-y-auto px-3 pb-[max(20px,env(safe-area-inset-bottom))] pt-1">
              {sortedAndFilteredThreads.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm text-[#E9E2FA]">
                    لا توجد همسات مطابقة لبحثكِ.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {sortedAndFilteredThreads.map((thread) => {
                    const lastMsg =
                      thread.messages[thread.messages.length - 1];
                    const isUnread = thread.unreadCount > 0;
                    const isSwiped = swipedThreadId === thread.id;
                    const threadDisplayName =
                      thread.recipientNickname || thread.creator.name;
                    const senderPrefix = thread.myNickname || 'أنتِ';

                    return (
                      <div
                        key={thread.id}
                        onTouchStart={handleTouchStart}
                        onTouchEnd={(e) => handleTouchEnd(thread.id, e)}
                        className={`group relative flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 transition-all duration-150 ${
                          isUnread
                            ? 'border-[#C4B5FD]/25 bg-[#21153B]/80 hover:bg-[#281A46]'
                            : 'border-transparent bg-[#150E26]/45 hover:border-[#D4C2FC]/12 hover:bg-[#1B1230]/75'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSwipedThreadId(null);
                            onSelectThread(thread.id);
                          }}
                          className="flex min-h-[56px] min-w-0 flex-1 items-center gap-3 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
                        >
                          <div className="relative shrink-0">
                            <ResilientImage
                              src={thread.creator.avatar}
                              alt={threadDisplayName}
                              className="h-12 w-12 rounded-full border border-[#D4C2FC]/25 object-cover"
                            />
                            {thread.isCloseCircle && (
                              <span
                                title="الدائرة المقربة"
                                className="absolute -bottom-0.5 -left-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#130D22] bg-[#2D1A47] text-[#F5C2E7]"
                              >
                                <Lock className="h-2.5 w-2.5" strokeWidth={2.5} />
                              </span>
                            )}
                            {thread.creator.isOnline && (
                              <OnlineStatusDot
                                size="md"
                                className="absolute -bottom-0.5 -right-0.5 border-[#130D22]"
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span className="truncate text-sm font-semibold text-white">
                                  {threadDisplayName}
                                </span>
                                {thread.isPinned && (
                                  <Pin className="h-3 w-3 shrink-0 text-[#F5C2E7]" />
                                )}
                              </div>

                              <span
                                className={`shrink-0 text-[11px] ${
                                  isUnread
                                    ? 'font-medium text-[#F5C2E7]'
                                    : 'text-[#C4B5FD]/65'
                                }`}
                              >
                                {thread.lastTimestamp}
                              </span>
                            </div>

                            <div className="mt-1 flex items-center justify-between gap-2">
                              <p
                                className={`truncate text-xs ${
                                  isUnread
                                    ? 'font-medium text-[#F8F6FC]'
                                    : 'text-[#C4B5FD]/75'
                                }`}
                              >
                                {typingThreadId === thread.id ? (
                                  <span className="text-[#F5C2E7]">
                                    تكتب الآن...
                                  </span>
                                ) : lastMsg ? (
                                  lastMsg.voiceNote ? (
                                    <span className="inline-flex items-center gap-1 text-[#F5C2E7]/90">
                                      {lastMsg.senderId === 'me' &&
                                        (lastMsg.seen ? (
                                          <CheckCheck className="h-3.5 w-3.5 shrink-0 text-[#F5C2E7]" />
                                        ) : (
                                          <Check className="h-3.5 w-3.5 shrink-0 text-[#C4B5FD]/70" />
                                        ))}
                                      <Mic className="h-3.5 w-3.5 shrink-0" />
                                      <span>
                                        {lastMsg.senderId === 'me'
                                          ? `${senderPrefix}: رسالة صوتية (${lastMsg.voiceNote.durationLabel})`
                                          : `رسالة صوتية (${lastMsg.voiceNote.durationLabel})`}
                                      </span>
                                    </span>
                                  ) : lastMsg.instantPhoto ? (
                                    <span className="inline-flex items-center gap-1 text-[#F5C2E7]/90">
                                      <Camera className="h-3.5 w-3.5 shrink-0" />
                                      <span>
                                        {lastMsg.senderId === 'me'
                                          ? `${senderPrefix}: صورة فورية`
                                          : 'صورة فورية'}
                                      </span>
                                    </span>
                                  ) : lastMsg.senderId === 'me' ? (
                                    <span className="inline-flex items-center gap-1">
                                      {lastMsg.seen ? (
                                        <CheckCheck className="h-3.5 w-3.5 shrink-0 text-[#F5C2E7]" />
                                      ) : (
                                        <Check className="h-3.5 w-3.5 shrink-0 text-[#C4B5FD]/70" />
                                      )}
                                      <span className="truncate">
                                        {senderPrefix}: {lastMsg.text}
                                      </span>
                                    </span>
                                  ) : (
                                    lastMsg.text
                                  )
                                ) : (
                                  'ابدئي همسة خاصة...'
                                )}
                              </p>

                              {isUnread && (
                                <span className="tabular-nums flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-1.5 text-[11px] font-bold text-[#110820] shadow-[0_0_12px_rgba(245,194,231,0.45)]">
                                  {thread.unreadCount}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>

                        <div
                          className={`flex shrink-0 items-center gap-1 transition-opacity ${
                            isSwiped
                              ? 'opacity-100'
                              : 'opacity-80 md:opacity-0 md:group-hover:opacity-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTogglePinThread(thread.id);
                            }}
                            aria-label={
                              thread.isPinned
                                ? 'إلغاء تثبيت المحادثة'
                                : 'تثبيت المحادثة'
                            }
                            title={thread.isPinned ? 'إلغاء التثبيت' : 'تثبيت'}
                            className={`flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl transition-colors ${
                              thread.isPinned
                                ? 'bg-[#F5C2E7]/20 text-[#F5C2E7]'
                                : 'text-[#C4B5FD]/70 hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleUnreadThread(thread.id);
                            }}
                            aria-label={
                              isUnread ? 'تحديد كمقروءة' : 'تحديد كغير مقروءة'
                            }
                            title={
                              isUnread ? 'تحديد كمقروءة' : 'تحديد كغير مقروءة'
                            }
                            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#C4B5FD]/70 transition-colors hover:bg-white/5 hover:text-white"
                          >
                            {isUnread ? (
                              <CheckCheck className="h-3.5 w-3.5 text-[#C4B5FD]" />
                            ) : (
                              <MailOpen className="h-3.5 w-3.5" />
                            )}
                          </button>

                          {isSwiped && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSendMessage(thread.id, 'همسة سريعة ✨', true);
                                setSwipedThreadId(null);
                              }}
                              aria-label="إرسال همسة سريعة"
                              title="همسة سريعة"
                              className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl bg-gradient-to-tr from-[#A78BFA]/30 to-[#F5C2E7]/30 text-[#F5C2E7]"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <header className="relative z-10 flex items-center justify-between gap-2 border-b border-[#D4C2FC]/12 px-3 pb-3 pt-[max(12px,env(safe-area-inset-top))]">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleBackToThreads}
                  aria-label="العودة لقائمة الهمسات"
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-[#E9E2FA] transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
                >
                  <ArrowRight className="h-5 w-5" />
                </button>

                <div className="relative shrink-0">
                  <ResilientImage
                    src={activeThread.creator.avatar}
                    alt={activeDisplayName}
                    className="h-10 w-10 rounded-full border border-[#D4C2FC]/25 object-cover"
                  />
                  {activeThread.creator.isOnline && (
                    <OnlineStatusDot className="absolute -bottom-0.5 -right-0.5 border-[#130D22]" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="truncate text-sm font-semibold text-white">
                      {activeDisplayName}
                    </h2>
                    {activeThread.recipientNickname && (
                      <span className="hidden truncate text-[10px] text-[#C4B5FD]/60 sm:inline">
                        ({activeThread.creator.name.split(' ')[0]})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#C4B5FD]/75">
                    {isPartnerTyping ? (
                      <span className={`font-medium ${activeTheme.accentTextClass}`}>
                        تكتب الآن...
                      </span>
                    ) : (
                      <>
                        {activeThread.creator.isOnline && (
                          <>
                            <span className="text-emerald-300">
                              متواجدة الآن
                            </span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        {activeThread.isCloseCircle ? (
                          <span className="inline-flex items-center gap-1 text-[#F5C2E7]/90">
                            <Lock className="h-3 w-3" />
                            الدائرة المقربة
                          </span>
                        ) : (
                          <span>همسة خاصة</span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setShowCustomization(true)}
                  aria-label="تخصيص السمة والخلفية والأسماء"
                  title="تخصيص الدردشة"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#F5C2E7] transition-colors hover:bg-white/10"
                >
                  <Palette className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onTogglePinThread(activeThread.id)}
                  aria-label={
                    activeThread.isPinned
                      ? 'إلغاء تثبيت المحادثة'
                      : 'تثبيت المحادثة'
                  }
                  className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full transition-colors ${
                    activeThread.isPinned
                      ? 'bg-[#F5C2E7]/15 text-[#F5C2E7]'
                      : 'text-[#C4B5FD]/75 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Pin className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  aria-label="إغلاق الهمسات"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#C4B5FD]/80 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </header>

            <div
              className={`relative z-10 flex-1 space-y-3.5 overflow-y-auto px-4 py-4 transition-colors duration-300 ${activeWallpaper.containerClass}`}
              onClick={() => setReactionPickerMsgId(null)}
            >
              {activeThread.messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                  <p className="text-sm font-medium text-white">
                    ابدئي همسة هادئة مع {activeDisplayName.split(' ')[0]}
                  </p>
                  <p className="text-xs text-[#C4B5FD]/70">
                    رسائلكِ هنا خاصة ومحمية ضمن إعدادات خصوصيتكِ.
                  </p>
                </div>
              ) : (
                activeThread.messages.map((msg) => {
                  const isMine = msg.senderId === 'me';
                  const showPicker = reactionPickerMsgId === msg.id;
                  const photo = msg.instantPhoto;
                  const canViewPhoto =
                    photo && photo.viewsCount < photo.maxViews;

                  return (
                    <div
                      key={msg.id}
                      className={`group flex flex-col ${
                        isMine ? 'items-start' : 'items-end'
                      }`}
                    >
                      <div
                        className={`flex max-w-[88%] items-end gap-1.5 ${
                          isMine ? 'flex-row' : 'flex-row-reverse'
                        }`}
                      >
                        <div className="relative">
                          {photo ? (
                            <button
                              type="button"
                              disabled={!canViewPhoto}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenInstantPhoto(
                                  activeThread.id,
                                  msg,
                                  isMine
                                    ? activeMyDisplayName
                                    : activeDisplayName
                                );
                              }}
                              className={`flex min-h-[54px] min-w-[205px] items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-right transition-all ${
                                canViewPhoto
                                  ? isMine
                                    ? `${activeTheme.sentBubbleClass} text-white hover:brightness-110`
                                    : 'border-[#F5C2E7]/40 bg-[#24163F]/90 text-white shadow-[0_6px_22px_rgba(167,139,250,0.2)] hover:border-[#F5C2E7]/70'
                                  : 'cursor-default border-[#D4C2FC]/12 bg-[#160F26]/75 text-[#C4B5FD]/60'
                              }`}
                            >
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                  canViewPhoto
                                    ? 'bg-gradient-to-tr from-[#A78BFA]/35 to-[#F5C2E7]/35 text-[#F5C2E7]'
                                    : 'bg-white/5 text-[#C4B5FD]/50'
                                }`}
                              >
                                {canViewPhoto ? (
                                  <Camera className="h-4 w-4" />
                                ) : (
                                  <EyeOff className="h-4 w-4" />
                                )}
                              </span>

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold">
                                  {canViewPhoto
                                    ? 'صورة فورية · قابلة للعرض'
                                    : 'تمت المشاهدة'}
                                </p>
                                <p className="mt-0.5 truncate text-[11px] opacity-80">
                                  {canViewPhoto
                                    ? photo.viewMode === 'once'
                                      ? 'عرض مرة واحدة · اضغطي للفتح'
                                      : `متبقي ${photo.maxViews - photo.viewsCount} عرض`
                                    : 'انتهت صلاحية عرض الصورة'}
                                </p>
                              </div>
                            </button>
                          ) : (
                            <div
                              className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                                isMine
                                  ? `rounded-tr-sm border text-white ${activeTheme.sentBubbleClass}`
                                  : 'rounded-tl-sm border border-[#D4C2FC]/16 bg-[#1C1333]/94 text-[#F4EEFF]'
                              }`}
                            >
                              {msg.replyTo && (
                                <div className="mb-2 rounded-xl border border-white/12 bg-black/25 px-2.5 py-1.5 text-xs">
                                  <p
                                    className={`font-semibold ${activeTheme.accentTextClass}`}
                                  >
                                    {msg.replyTo.isNote
                                      ? `رد على ملاحظة ${msg.replyTo.senderName.split(' ')[0]}`
                                      : `رد على ${msg.replyTo.senderName.split(' ')[0]}`}
                                  </p>
                                  <p className="mt-0.5 line-clamp-1 text-white/80">
                                    {msg.replyTo.text}
                                  </p>
                                </div>
                              )}

                              {msg.voiceNote ? (
                                <VoiceNoteBubble
                                  voiceNote={msg.voiceNote}
                                  variant={isMine ? 'chat-mine' : 'chat-other'}
                                />
                              ) : (
                                <p>{msg.text}</p>
                              )}
                            </div>
                          )}

                          {msg.reactions && msg.reactions.length > 0 && (
                            <div
                              className={`mt-1 flex flex-wrap gap-1 ${
                                isMine ? 'justify-start' : 'justify-end'
                              }`}
                            >
                              {msg.reactions.map((emoji) => (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onToggleMessageReaction(
                                      activeThread.id,
                                      msg.id,
                                      emoji
                                    );
                                  }}
                                  aria-label={`تفاعل ${emoji}`}
                                  className="flex h-6 items-center justify-center rounded-full border border-[#D4C2FC]/25 bg-[#241740]/95 px-2 text-xs shadow-sm transition-transform active:scale-90"
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          )}

                          {showPicker && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className={`glass-dock absolute -top-11 z-20 flex items-center gap-1 rounded-2xl border border-[#D4C2FC]/25 px-2 py-1 shadow-xl ${
                                isMine ? 'right-0' : 'left-0'
                              }`}
                            >
                              {REACTION_OPTIONS.map((emoji) => {
                                const active =
                                  msg.reactions?.includes(emoji) ?? false;
                                return (
                                  <button
                                    key={emoji}
                                    type="button"
                                    onClick={() => {
                                      onToggleMessageReaction(
                                        activeThread.id,
                                        msg.id,
                                        emoji
                                      );
                                      setReactionPickerMsgId(null);
                                    }}
                                    className={`flex h-8 w-8 items-center justify-center rounded-xl text-base transition-transform hover:scale-110 ${
                                      active ? 'bg-[#A78BFA]/30' : ''
                                    }`}
                                  >
                                    {emoji}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-0.5 opacity-80 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setReactionPickerMsgId((prev) =>
                                prev === msg.id ? null : msg.id
                              );
                            }}
                            aria-label="تفاعل مع الرسالة"
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[#C4B5FD]/75 hover:bg-white/10 hover:text-white"
                          >
                            <Smile className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setReplyingTo({
                                id: msg.id,
                                senderName: isMine
                                  ? activeMyDisplayName
                                  : activeDisplayName,
                                text: msg.voiceNote
                                  ? `رسالة صوتية (${msg.voiceNote.durationLabel})`
                                  : msg.instantPhoto
                                    ? 'صورة فورية'
                                    : msg.text,
                              });
                            }}
                            aria-label="الرد على الرسالة"
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[#C4B5FD]/75 hover:bg-white/10 hover:text-white"
                          >
                            <Reply className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-1 flex items-center gap-1.5 px-1 text-[10px]">
                        <span className="tabular-nums text-[#C4B5FD]/55">
                          {msg.timestamp}
                        </span>
                        {isMine && (
                          <span
                            aria-label={
                              msg.seen ? 'تمت المشاهدة' : 'تم الإرسال'
                            }
                            className={`inline-flex items-center gap-1 ${
                              msg.seen
                                ? activeTheme.accentTextClass
                                : 'text-[#C4B5FD]/55'
                            }`}
                          >
                            {msg.seen ? (
                              <CheckCheck
                                className="h-3.5 w-3.5"
                                strokeWidth={2.2}
                              />
                            ) : (
                              <Check
                                className="h-3.5 w-3.5"
                                strokeWidth={2.2}
                              />
                            )}
                            {msg.id === lastSentMessageId && (
                              <span>
                                {msg.seen ? 'تمت المشاهدة' : 'تم الإرسال'}
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {isPartnerTyping && (
                <div className="flex flex-col items-end">
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-[#D4C2FC]/16 bg-[#1C1333]/94 px-4 py-3">
                    <span className="animate-typing-dot-1 h-2 w-2 rounded-full bg-[#C4B5FD]" />
                    <span className="animate-typing-dot-2 h-2 w-2 rounded-full bg-[#D4C2FC]" />
                    <span className="animate-typing-dot-3 h-2 w-2 rounded-full bg-[#F5C2E7]" />
                    <span className="sr-only">تكتب الآن</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="relative z-10 border-t border-[#D4C2FC]/12 bg-[#120B22]/94 p-3 pb-[max(14px,env(safe-area-inset-bottom))]">
              {replyingTo && (
                <div className="mb-2.5 flex items-center justify-between gap-2 rounded-2xl border border-[#D4C2FC]/18 bg-[#1E1436]/90 px-3 py-2">
                  <div className="min-w-0">
                    <p
                      className={`text-[11px] font-semibold ${activeTheme.accentTextClass}`}
                    >
                      الرد على {replyingTo.senderName.split(' ')[0]}
                    </p>
                    <p className="truncate text-xs text-[#E9E2FA]/85">
                      {replyingTo.text}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyingTo(null)}
                    aria-label="إلغاء الرد"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#C4B5FD]/75 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {showEmojiStickers && (
                <div className="no-scrollbar mb-2.5 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#D4C2FC]/15 bg-[#19102E] p-2">
                  {CHAT_STICKERS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setDraftText((prev) => `${prev}${emoji}`)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg transition-transform hover:scale-110 hover:bg-white/5 active:scale-95"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}

              <div
                aria-label="همسات سريعة"
                className="no-scrollbar mb-2.5 flex items-center gap-1.5 overflow-x-auto"
              >
                {QUICK_WHISPERS.map((whisper) => (
                  <button
                    key={whisper}
                    type="button"
                    onClick={() => handleQuickWhisper(whisper)}
                    className="min-h-[34px] shrink-0 whitespace-nowrap rounded-xl border border-[#D4C2FC]/15 bg-[#1D1336]/85 px-3 py-1 text-xs text-[#E9E2FA] transition-colors hover:border-[#F5C2E7]/45 hover:bg-[#2A1C4B] active:scale-95"
                  >
                    {whisper}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSend} className="flex items-center gap-1.5">
                {isRecording ? (
                  <VoiceRecorderBar
                    elapsedSec={elapsedSec}
                    isUsingMockMic={isUsingMockMic}
                    onCancel={cancelRecording}
                    onSend={handleSendVoiceNote}
                  />
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsSendingSnapshot(true)}
                      aria-label="إرسال صورة فورية"
                      title="صورة فورية"
                      className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl border border-[#D4C2FC]/18 bg-[#18102C] text-[#F5C2E7] transition-colors hover:border-[#F5C2E7]/45 hover:bg-[#23163E]"
                    >
                      <Camera className="h-5 w-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowEmojiStickers((prev) => !prev)}
                      aria-label="إضافة ملصقات ورموز"
                      aria-pressed={showEmojiStickers}
                      className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl border transition-colors ${
                        showEmojiStickers
                          ? 'border-[#F5C2E7]/45 bg-[#2A1B47] text-[#F5C2E7]'
                          : 'border-[#D4C2FC]/18 bg-[#18102C] text-[#C4B5FD] hover:text-white'
                      }`}
                    >
                      <SmilePlus className="h-5 w-5" />
                    </button>

                    <input
                      type="text"
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      placeholder={`اكتبي همسة لـ ${activeDisplayName.split(' ')[0]}...`}
                      aria-label="نص الرسالة"
                      className="h-11 min-w-0 flex-1 rounded-2xl border border-[#D4C2FC]/18 bg-[#18102C] px-3.5 text-sm text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD]/55 focus:outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setShowEmojiStickers(false);
                        void startRecording();
                      }}
                      aria-label="تسجيل رسالة صوتية"
                      title="رسالة صوتية"
                      className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl border border-[#D4C2FC]/18 bg-[#18102C] text-[#F5C2E7] transition-colors hover:border-[#F5C2E7]/45 hover:bg-[#23163E] active:scale-95"
                    >
                      <Mic className="h-5 w-5" />
                    </button>

                    <button
                      type="submit"
                      aria-label="إرسال الهمسة"
                      className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr ${activeTheme.swatchClass} text-white shadow-[0_0_16px_rgba(196,181,253,0.35)] transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white`}
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </>
                )}
              </form>
            </div>

            {showCustomization && (
              <ChatCustomizationSheet
                thread={activeThread}
                onClose={() => setShowCustomization(false)}
                onChangeTheme={onChangeThreadTheme}
                onChangeWallpaper={onChangeThreadWallpaper}
                onSaveNicknames={onSaveThreadNicknames}
              />
            )}

            {isSendingSnapshot && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="إرسال صورة فورية"
                className="absolute inset-0 z-30 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm md:items-center md:p-5"
                onClick={() => setIsSendingSnapshot(false)}
              >
                <form
                  onClick={(e) => e.stopPropagation()}
                  onSubmit={handleSendSnapshot}
                  className="glass-dock flex w-full flex-col gap-3.5 rounded-3xl border border-[#D4C2FC]/25 p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Camera className="h-4 w-4 text-[#F5C2E7]" />
                      <h3 className="font-display text-sm font-semibold text-white">
                        إرسال صورة فورية
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsSendingSnapshot(false)}
                      aria-label="إغلاق"
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#C4B5FD]/80 hover:bg-white/5 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="relative h-44 w-full overflow-hidden rounded-2xl border border-[#D4C2FC]/18 bg-[#120B22]">
                    <ResilientImage
                      src={snapshotPreset}
                      alt="معاينة الصورة الفورية"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-xl bg-black/60 px-2.5 py-1 text-[11px] font-medium text-[#F5C2E7] backdrop-blur-md">
                      <Eye className="h-3.5 w-3.5" />
                      {snapshotMode === 'once'
                        ? 'عرض مرة واحدة'
                        : 'السماح بالإعادة'}
                    </span>
                  </div>

                  <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                    {SNAPSHOT_PRESETS.map((item) => {
                      const active = snapshotPreset === item.src;
                      return (
                        <button
                          key={item.src}
                          type="button"
                          onClick={() => setSnapshotPreset(item.src)}
                          className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition-transform ${
                            active
                              ? 'scale-105 border-[#F5C2E7]'
                              : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <ResilientImage
                            src={item.src}
                            alt={item.label}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#D4C2FC]/12 bg-[#120B22] p-1">
                    <button
                      type="button"
                      onClick={() => setSnapshotMode('once')}
                      className={`min-h-[40px] rounded-xl text-xs font-medium transition-colors ${
                        snapshotMode === 'once'
                          ? 'bg-[#2B1D4A] text-[#F5C2E7]'
                          : 'text-[#C4B5FD]/70'
                      }`}
                    >
                      عرض مرة واحدة
                    </button>
                    <button
                      type="button"
                      onClick={() => setSnapshotMode('replay')}
                      className={`min-h-[40px] rounded-xl text-xs font-medium transition-colors ${
                        snapshotMode === 'replay'
                          ? 'bg-[#2B1D4A] text-[#F5C2E7]'
                          : 'text-[#C4B5FD]/70'
                      }`}
                    >
                      السماح بالإعادة
                    </button>
                  </div>

                  <input
                    type="text"
                    value={snapshotCaption}
                    onChange={(e) => setSnapshotCaption(e.target.value)}
                    placeholder="أضيفي تعليقاً قصيراً على الصورة (اختياري)..."
                    className="h-11 rounded-2xl border border-[#D4C2FC]/18 bg-[#120B22] px-3.5 text-xs text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD] focus:outline-none"
                  />

                  <button
                    type="submit"
                    className="min-h-[44px] w-full rounded-2xl bg-gradient-to-tr from-[#A78BFA] via-[#C4B5FD] to-[#F5C2E7] text-xs font-semibold text-[#110820]"
                  >
                    إرسال الصورة الفورية
                  </button>
                </form>
              </div>
            )}

            {viewingSnapshot && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="عرض الصورة الفورية"
                className="absolute inset-0 z-40 flex flex-col justify-between bg-[#080410]/96 p-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-[max(16px,env(safe-area-inset-top))]"
                onClick={closeSnapshotViewer}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#241740] text-[#F5C2E7]">
                      <Eye className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white">
                        لقطة من {viewingSnapshot.senderDisplayName}
                      </p>
                      <p className="text-[11px] text-[#F5C2E7]/85">
                        {viewingSnapshot.photo.viewMode === 'once'
                          ? 'تختفي بعد الإغلاق · رابط مؤقت'
                          : 'إعادة متاحة مرة أخرى · رابط مؤقت'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={closeSnapshotViewer}
                    aria-label="إغلاق الصورة الفورية"
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="relative my-4 flex flex-1 items-center justify-center overflow-hidden rounded-3xl border border-[#D4C2FC]/20 bg-[#120B22]"
                >
                  {isLoadingSnapshotUrl ? (
                    <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#C4B5FD]/30 border-t-[#F5C2E7]" />
                  ) : transientSnapshotUrl ? (
                    <ResilientImage
                      src={transientSnapshotUrl}
                      alt={viewingSnapshot.photo.caption || 'صورة فورية'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <p className="px-6 text-center text-xs text-[#C4B5FD]/80">
                      انتهت صلاحية عرض هذه الصورة الفورية.
                    </p>
                  )}
                  {viewingSnapshot.photo.caption && transientSnapshotUrl && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 text-center">
                      <p className="text-sm font-medium text-white">
                        {viewingSnapshot.photo.caption}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={closeSnapshotViewer}
                  className="min-h-[44px] w-full rounded-2xl border border-white/20 bg-white/10 text-xs font-medium text-white hover:bg-white/15"
                >
                  إغلاق اللقطة
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
