import React, {useState} from 'react';
import {
  BarChart3,
  Check,
  EyeOff,
  Filter,
  Globe,
  Image as ImageIcon,
  Lock,
  Music,
  Plus,
  ShieldCheck,
  SmilePlus,
  Star,
  Users,
  Video,
  X,
} from 'lucide-react';
import {ASSETS, SONG_TRACKS, STICKER_PRESETS} from '../data/presets';
import {
  AccountVisibility,
  Category,
  DrawerMode,
  Moodboard,
  PlacedSticker,
  PollData,
  Post,
  PrivacySettings,
  SongTrack,
  StickerPreset,
} from '../types/lunora';
import {ResilientImage} from './ResilientImage';
import {StickerOverlay} from './StickerOverlay';

interface MoodboardPrivacyDrawerProps {
  mode: DrawerMode;
  targetPost: Post | null;
  initialCreateKind?: 'post' | 'story';
  moodboards: Moodboard[];
  privacy: PrivacySettings;
  accountVisibility: AccountVisibility;
  closeFriendsCount: number;
  onChangeAccountVisibility: (visibility: AccountVisibility) => void;
  onOpenCloseFriends: () => void;
  onClose: () => void;
  onToggleSaveToBoard: (boardId: string, postId: string) => void;
  onCreateBoardAndSave: (
    title: string,
    visibility: 'private' | 'shared',
    postId?: string
  ) => void;
  onTogglePrivacySetting: (key: keyof PrivacySettings) => void;
  onPublishContent: (payload: {
    kind: 'post' | 'story';
    mediaType: 'photo' | 'video' | 'quote';
    caption: string;
    category: Category;
    image: string;
    isCloseCircleOnly: boolean;
    stickers?: PlacedSticker[];
    song?: SongTrack;
    poll?: PollData;
  }) => void;
}

const STUDIO_PRESETS = [
  {label: 'حرير اللافندر', src: ASSETS.fashionSilk},
  {label: 'ركن القمر', src: ASSETS.decorVanity},
  {label: 'طقوس العناية', src: ASSETS.skincareRitual},
  {label: 'فنجان وفن', src: ASSETS.artTea},
  {label: 'لوحة مسائية', src: ASSETS.artMoonlight},
  {label: 'إطلالة الغسق', src: ASSETS.fashionAbaya},
];

const CATEGORIES: Category[] = ['أزياء', 'ديكور', 'فن', 'عناية', 'اقتباسات'];

export const MoodboardPrivacyDrawer: React.FC<MoodboardPrivacyDrawerProps> = ({
  mode,
  targetPost,
  initialCreateKind = 'post',
  moodboards,
  privacy,
  accountVisibility,
  closeFriendsCount,
  onChangeAccountVisibility,
  onOpenCloseFriends,
  onClose,
  onToggleSaveToBoard,
  onCreateBoardAndSave,
  onTogglePrivacySetting,
  onPublishContent,
}) => {
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardVis, setNewBoardVis] = useState<'private' | 'shared'>(
    'private'
  );
  const [justSavedBoardId, setJustSavedBoardId] = useState<string | null>(null);

  const [createKind, setCreateKind] = useState<'post' | 'story'>(
    initialCreateKind
  );
  const [mediaType, setMediaType] = useState<'photo' | 'video' | 'quote'>(
    'photo'
  );
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<Category>('أزياء');
  const [selectedPreset, setSelectedPreset] = useState(STUDIO_PRESETS[0].src);
  const [closeCircleOnly, setCloseCircleOnly] = useState(true);
  const [placedStickers, setPlacedStickers] = useState<PlacedSticker[]>([]);
  const [selectedSong, setSelectedSong] = useState<SongTrack | null>(
    SONG_TRACKS[0]
  );
  const [includePoll, setIncludePoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);

  const STICKER_COORDS = [
    {x: 18, y: 22},
    {x: 82, y: 22},
    {x: 20, y: 76},
    {x: 80, y: 76},
    {x: 50, y: 25},
    {x: 50, y: 74},
  ];

  const handleAddSticker = (preset: StickerPreset) => {
    const slot = STICKER_COORDS[placedStickers.length % STICKER_COORDS.length];
    const next: PlacedSticker = {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      emoji: preset.emoji,
      label: preset.label,
      x: slot.x,
      y: slot.y,
    };
    setPlacedStickers((prev) => [...prev.slice(-5), next]);
  };

  if (!mode) return null;

  const privacyItems: {
    key: keyof PrivacySettings;
    title: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'commentFiltering',
      title: 'تصفية التعليقات التلقائية',
      description: 'حجب التعليقات المزعجة والكلمات غير اللائقة تلقائياً قبل ظهورها.',
      icon: <Filter className="h-4 w-4 text-[#F5C2E7]" />,
    },
    {
      key: 'closeCircleOnly',
      title: 'رؤية الدائرة المقربة فقط',
      description: 'قصر القصص ولوحات الإلهام الحساسة على صديقاتكِ الموثوقات.',
      icon: <Lock className="h-4 w-4 text-[#C4B5FD]" />,
    },
    {
      key: 'hideFromPublicSearch',
      title: 'إخفاء الحساب من البحث العام',
      description: 'منع ظهور ملفكِ الشخصي في نتائج الاستكشاف العامة.',
      icon: <EyeOff className="h-4 w-4 text-[#C4B5FD]" />,
    },
    {
      key: 'disableExternalDownloads',
      title: 'منع الحفظ والتحميل الخارجي',
      description: 'تعطيل خيار تنزيل الصور ومقاطع الفيديو خارج التطبيق.',
      icon: <ShieldCheck className="h-4 w-4 text-[#F5C2E7]" />,
    },
  ];

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) return;
    const effectiveMediaType = createKind === 'story' ? 'photo' : mediaType;

    let builtPoll: PollData | undefined;
    if (includePoll) {
      const trimmedQuestion = pollQuestion.trim();
      const validOptions = pollOptions
        .map((opt) => opt.trim())
        .filter(Boolean);
      if (!trimmedQuestion || validOptions.length < 2) {
        return;
      }
      builtPoll = {
        question: trimmedQuestion,
        options: validOptions.map((text, idx) => ({
          id: `opt-${Date.now()}-${idx}`,
          text,
          votes: 0,
        })),
      };
    }

    onPublishContent({
      kind: createKind,
      mediaType: effectiveMediaType,
      caption: caption.trim(),
      category,
      image: selectedPreset,
      isCloseCircleOnly: closeCircleOnly,
      stickers: effectiveMediaType === 'quote' ? undefined : placedStickers,
      song: selectedSong || undefined,
      poll: builtPoll,
    });
    setCaption('');
    setPlacedStickers([]);
    setIncludePoll(false);
    setPollQuestion('');
    setPollOptions(['', '']);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-sm md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-dock flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl md:max-w-lg md:rounded-3xl"
      >
        <div className="flex justify-center pt-3 md:hidden">
          <span className="h-1.5 w-10 rounded-full bg-[#D4C2FC]/30" />
        </div>

        <div className="flex items-center justify-between border-b border-[#D4C2FC]/12 px-5 py-3.5">
          <h2 className="font-display text-base font-semibold text-white">
            {mode === 'save' && 'حفظ في لوحة الإلهام'}
            {mode === 'privacy' && 'مركز الخصوصية والأمان'}
            {mode === 'create' &&
              (createKind === 'story'
                ? 'إضافة قصة جديدة'
                : 'مشاركة إلهام جديد')}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#C4B5FD]/80 hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {mode === 'save' && targetPost && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 rounded-2xl border border-[#D4C2FC]/12 bg-[#120B22]/80 p-3">
                {targetPost.image ? (
                  <ResilientImage
                    src={targetPost.image}
                    alt={targetPost.caption}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#271845] text-xs text-[#F5C2E7]">
                    اقتباس
                  </div>
                )}
                <div className="min-w-0">
                  <p className="line-clamp-2 text-xs font-medium text-white">
                    {targetPost.caption || targetPost.quoteText}
                  </p>
                  <span className="text-[11px] text-[#C4B5FD]/75">
                    {targetPost.creator.name} · {targetPost.category}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-xs font-medium text-[#C4B5FD]/80">
                  اختاري اللوحة المناسبة
                </p>
                {moodboards.map((board) => {
                  const isSavedHere = board.postIds.includes(targetPost.id);
                  const isAnimating = justSavedBoardId === board.id;
                  return (
                    <button
                      key={board.id}
                      type="button"
                      onClick={() => {
                        if (!isSavedHere) {
                          setJustSavedBoardId(board.id);
                          window.setTimeout(() => {
                            setJustSavedBoardId((prev) =>
                              prev === board.id ? null : prev
                            );
                          }, 600);
                        }
                        onToggleSaveToBoard(board.id, targetPost.id);
                      }}
                      className={`flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-right transition-colors ${
                        isAnimating ? 'animate-save-wiggle' : ''
                      } ${
                        isSavedHere
                          ? 'border-[#C4B5FD]/45 bg-[#261945]/90 shadow-[0_0_16px_rgba(167,139,250,0.18)]'
                          : 'border-[#D4C2FC]/12 bg-[#160F26]/70 hover:border-[#C4B5FD]/25'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <ResilientImage
                          src={board.coverImage}
                          alt={board.title}
                          className="h-10 w-10 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            {board.title}
                          </p>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#C4B5FD]/75">
                            {board.visibility === 'private' ? (
                              <>
                                <Lock className="h-3 w-3 text-[#F5C2E7]" />
                                <span>خاصة</span>
                              </>
                            ) : (
                              <>
                                <Users className="h-3 w-3" />
                                <span>مشتركة مع الدائرة</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {board.postIds.length} عناصر
                            </span>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isSavedHere
                            ? 'border-[#F5C2E7] bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] text-[#110820]'
                            : 'border-[#D4C2FC]/30 text-transparent'
                        }`}
                      >
                        {isAnimating && (
                          <span
                            aria-hidden="true"
                            className="animate-save-ring pointer-events-none absolute inset-0 rounded-full border border-[#F5C2E7]"
                          />
                        )}
                        <Check className="h-4 w-4" strokeWidth={2.5} />
                      </span>
                    </button>
                  );
                })}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newBoardName.trim()) return;
                  onCreateBoardAndSave(
                    newBoardName.trim(),
                    newBoardVis,
                    targetPost.id
                  );
                  setNewBoardName('');
                }}
                className="flex flex-col gap-2.5 border-t border-[#D4C2FC]/12 pt-4"
              >
                <p className="text-xs font-medium text-[#C4B5FD]/80">
                  أو أنشئي لوحة جديدة
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newBoardName}
                    onChange={(e) => setNewBoardName(e.target.value)}
                    placeholder="اسم اللوحة الجديدة..."
                    className="h-11 flex-1 rounded-2xl border border-[#D4C2FC]/18 bg-[#120B22] px-3.5 text-sm text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setNewBoardVis((v) =>
                        v === 'private' ? 'shared' : 'private'
                      )
                    }
                    className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl border border-[#D4C2FC]/18 bg-[#1B1330] px-3 text-xs text-[#F5C2E7]"
                  >
                    {newBoardVis === 'private' ? (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        <span>خاصة</span>
                      </>
                    ) : (
                      <>
                        <Users className="h-3.5 w-3.5 text-[#C4B5FD]" />
                        <span className="text-[#C4B5FD]">مشتركة</span>
                      </>
                    )}
                  </button>
                  <button
                    type="submit"
                    aria-label="إنشاء وحفظ"
                    className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] text-[#110820]"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              </form>
            </div>
          )}

          {mode === 'privacy' && (
            <div className="flex flex-col gap-3">
              <p className="text-xs leading-relaxed text-[#C4B5FD]/80">
                تحكّمي في نوع حسابكِ ومن يرى قصصكِ ولوحاتكِ وفعّلي الحماية التلقائية للتعليقات.
              </p>

              <div className="flex flex-col gap-2.5 rounded-2xl border border-[#D4C2FC]/18 bg-[#18102C]/90 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">
                    نوع الحساب
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      accountVisibility === 'private'
                        ? 'text-[#F5C2E7]'
                        : 'text-[#C4B5FD]'
                    }`}
                  >
                    {accountVisibility === 'private' ? (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        <span>حساب خاص</span>
                      </>
                    ) : (
                      <>
                        <Globe className="h-3.5 w-3.5" />
                        <span>حساب عام</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#D4C2FC]/12 bg-[#110A1F] p-1">
                  <button
                    type="button"
                    onClick={() => onChangeAccountVisibility('public')}
                    aria-pressed={accountVisibility === 'public'}
                    className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-medium transition-colors ${
                      accountVisibility === 'public'
                        ? 'bg-gradient-to-tr from-[#A78BFA]/30 to-[#F5C2E7]/25 text-white'
                        : 'text-[#C4B5FD]/70 hover:text-white'
                    }`}
                  >
                    <Globe className="h-3.5 w-3.5" />
                    <span>حساب عام</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onChangeAccountVisibility('private')}
                    aria-pressed={accountVisibility === 'private'}
                    className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-medium transition-colors ${
                      accountVisibility === 'private'
                        ? 'bg-gradient-to-tr from-[#A78BFA]/30 to-[#F5C2E7]/25 text-[#F5C2E7]'
                        : 'text-[#C4B5FD]/70 hover:text-white'
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>حساب خاص</span>
                  </button>
                </div>

                <p className="text-[11px] leading-relaxed text-[#C4B5FD]/75">
                  {accountVisibility === 'private'
                    ? 'تتطلب المتابعات الجديدة موافقتكِ، ويظهر زر «مطلوب» بدلاً من المتابعة الفورية وتُحفظ دوائركِ بعيداً عن الزوار.'
                    : 'يمكن للجميع متابعة حسابكِ مباشرة ورؤية منشوراتكِ العامة.'}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/25 bg-[#132026]/80 p-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                    <Star className="h-4 w-4 fill-current" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-white">
                      الأصدقاء المفضلون للقصص
                    </p>
                    <p className="tabular-nums text-[11px] text-emerald-300/85">
                      {closeFriendsCount} صديقة في القائمة الحالية
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenCloseFriends}
                  className="min-h-[38px] shrink-0 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
                >
                  إدارة القائمة
                </button>
              </div>

              {privacyItems.map((item) => {
                const enabled = privacy[item.key];
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-[#D4C2FC]/12 bg-[#160F26]/75 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#241940]">
                        {item.icon}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#C4B5FD]/75">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={item.title}
                      onClick={() => onTogglePrivacySetting(item.key)}
                      className={`relative flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] ${
                        enabled
                          ? 'bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7]'
                          : 'bg-[#2C204A]'
                      }`}
                    >
                      <span
                        className={`h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                          enabled ? '-translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}

              <div className="mt-2 rounded-2xl border border-[#D4C2FC]/12 bg-[#160F26]/65 p-3.5 text-xs text-[#E9E2FA]/85">
                إعدادات الخصوصية تُطبّق فوراً على قصصكِ ومنشوراتكِ ولوحات الإلهام الخاصة بكِ.
              </div>
            </div>
          )}

          {mode === 'create' && (
            <form onSubmit={handlePublish} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#D4C2FC]/12 bg-[#120B22] p-1">
                <button
                  type="button"
                  onClick={() => setCreateKind('post')}
                  className={`min-h-[42px] rounded-xl text-xs font-medium transition-colors ${
                    createKind === 'post'
                      ? 'bg-[#2B1D4A] text-white'
                      : 'text-[#C4B5FD]/70'
                  }`}
                >
                  منشور جديد
                </button>
                <button
                  type="button"
                  onClick={() => setCreateKind('story')}
                  className={`min-h-[42px] rounded-xl text-xs font-medium transition-colors ${
                    createKind === 'story'
                      ? 'bg-[#2B1D4A] text-white'
                      : 'text-[#C4B5FD]/70'
                  }`}
                >
                  قصة / هالة (٢٤ ساعة)
                </button>
              </div>

              {createKind === 'post' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMediaType('photo')}
                    className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border text-xs font-medium ${
                      mediaType === 'photo'
                        ? 'border-[#C4B5FD]/45 bg-[#261945] text-white'
                        : 'border-[#D4C2FC]/12 text-[#C4B5FD]/75'
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>صورة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaType('video')}
                    className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border text-xs font-medium ${
                      mediaType === 'video'
                        ? 'border-[#C4B5FD]/45 bg-[#261945] text-white'
                        : 'border-[#D4C2FC]/12 text-[#C4B5FD]/75'
                    }`}
                  >
                    <Video className="h-3.5 w-3.5" />
                    <span>فيديو قصير</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMediaType('quote');
                      setCategory('اقتباسات');
                    }}
                    className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border text-xs font-medium ${
                      mediaType === 'quote'
                        ? 'border-[#C4B5FD]/45 bg-[#261945] text-white'
                        : 'border-[#D4C2FC]/12 text-[#C4B5FD]/75'
                    }`}
                  >
                    <span>اقتباس</span>
                  </button>
                </div>
              )}

              {(createKind === 'story' || mediaType !== 'quote') && (
                <>
                  <div className="relative h-44 w-full overflow-hidden rounded-2xl border border-[#D4C2FC]/18 bg-[#120B22]">
                    <ResilientImage
                      src={selectedPreset}
                      alt="معاينة التصميم"
                      className="h-full w-full object-cover"
                    />
                    <StickerOverlay
                      stickers={placedStickers}
                      onRemoveSticker={(id) =>
                        setPlacedStickers((prev) =>
                          prev.filter((s) => s.id !== id)
                        )
                      }
                    />
                    {placedStickers.length > 0 && (
                      <span className="pointer-events-none absolute bottom-2 right-2.5 rounded-xl bg-black/55 px-2.5 py-1 text-[10px] text-white/85 backdrop-blur-sm">
                        اضغطي على الملصق لإزالته
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-[#C4B5FD]/85">
                      اختاري مشهداً بصرياً
                    </span>
                    <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
                      {STUDIO_PRESETS.map((preset) => {
                        const active = selectedPreset === preset.src;
                        return (
                          <button
                            key={preset.src}
                            type="button"
                            onClick={() => setSelectedPreset(preset.src)}
                            className={`relative h-16 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                              active
                                ? 'scale-[1.03] border-[#F5C2E7]'
                                : 'border-transparent opacity-70 hover:opacity-100'
                            }`}
                          >
                            <ResilientImage
                              src={preset.src}
                              alt={preset.label}
                              className="h-full w-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-[#C4B5FD]/85">
                      <SmilePlus className="h-3.5 w-3.5 text-[#F5C2E7]" />
                      <span>إضافة ملصقات جمالية</span>
                    </span>
                    <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
                      {STICKER_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleAddSticker(preset)}
                          title={preset.label}
                          aria-label={`إضافة ملصق ${preset.label}`}
                          className="flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-xl border border-[#D4C2FC]/15 bg-[#160F26]/80 text-lg transition-transform hover:scale-105 hover:border-[#C4B5FD]/40 active:scale-95"
                        >
                          {preset.emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="flex flex-col gap-2">
                <span className="flex items-center gap-1.5 text-xs font-medium text-[#C4B5FD]/85">
                  <Music className="h-3.5 w-3.5 text-[#C4B5FD]" />
                  <span>إرفاق نغمة / أغنية</span>
                </span>
                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setSelectedSong(null)}
                    className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-xl border px-3 text-xs font-medium transition-colors ${
                      selectedSong === null
                        ? 'border-[#F5C2E7]/45 bg-[#2B1D4A] text-white'
                        : 'border-[#D4C2FC]/12 text-[#C4B5FD]/75'
                    }`}
                  >
                    بدون أغنية
                  </button>
                  {SONG_TRACKS.map((track) => {
                    const active = selectedSong?.id === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => setSelectedSong(track)}
                        className={`flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs transition-colors ${
                          active
                            ? 'border-[#C4B5FD]/50 bg-[#261945] text-white'
                            : 'border-[#D4C2FC]/12 bg-[#160F26]/70 text-[#C4B5FD]/80'
                        }`}
                      >
                        <Music className="h-3 w-3 text-[#F5C2E7]" />
                        <span>{track.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="lunora-caption"
                  className="text-xs font-medium text-[#C4B5FD]/85"
                >
                  {mediaType === 'quote' && createKind === 'post'
                    ? 'نص الاقتباس'
                    : 'الوصف'}
                </label>
                <textarea
                  id="lunora-caption"
                  rows={3}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder={
                    createKind === 'story'
                      ? 'شاركي لحظة هادئة مع دائرتكِ...'
                      : 'أضيفي وصفاً لطيفاً لإلهامكِ...'
                  }
                  className="w-full rounded-2xl border border-[#D4C2FC]/18 bg-[#120B22] p-3.5 text-sm text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD] focus:outline-none"
                  required
                />
              </div>

              {createKind === 'post' && (
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`min-h-[38px] rounded-xl border px-3 text-xs font-medium transition-colors ${
                        category === cat
                          ? 'border-[#F5C2E7]/45 bg-[#2B1D4A] text-white'
                          : 'border-[#D4C2FC]/12 text-[#C4B5FD]/75'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-2.5 rounded-2xl border border-[#D4C2FC]/15 bg-[#160F26]/75 p-3.5">
                <button
                  type="button"
                  onClick={() => setIncludePoll((prev) => !prev)}
                  className="flex min-h-[40px] w-full items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-2 font-medium text-white">
                    <BarChart3 className="h-4 w-4 text-[#F5C2E7]" />
                    <span>إضافة استطلاع رأي تفاعلي</span>
                  </span>
                  <span
                    className={`font-medium ${
                      includePoll ? 'text-[#F5C2E7]' : 'text-[#C4B5FD]/65'
                    }`}
                  >
                    {includePoll ? 'مفعّل' : 'إضافة'}
                  </span>
                </button>

                {includePoll && (
                  <div className="flex flex-col gap-2.5 border-t border-[#D4C2FC]/12 pt-3">
                    <input
                      type="text"
                      value={pollQuestion}
                      onChange={(e) => setPollQuestion(e.target.value)}
                      placeholder="سؤال الاستطلاع (مثلاً: أي فستان تفضلين؟)"
                      required={includePoll}
                      className="h-11 w-full rounded-xl border border-[#D4C2FC]/18 bg-[#120B22] px-3 text-xs text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD] focus:outline-none"
                    />

                    <div className="flex flex-col gap-2">
                      {pollOptions.map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const next = [...pollOptions];
                              next[idx] = e.target.value;
                              setPollOptions(next);
                            }}
                            placeholder={`الخيار ${idx + 1}`}
                            required={includePoll && idx < 2}
                            className="h-10 flex-1 rounded-xl border border-[#D4C2FC]/15 bg-[#120B22] px-3 text-xs text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD] focus:outline-none"
                          />
                          {pollOptions.length > 2 && (
                            <button
                              type="button"
                              onClick={() =>
                                setPollOptions((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              aria-label="حذف الخيار"
                              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#D4C2FC]/12 text-[#C4B5FD]/70 hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {pollOptions.length < 4 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPollOptions((prev) => [...prev, ''])
                        }
                        className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#D4C2FC]/25 text-xs font-medium text-[#C4B5FD] hover:border-[#F5C2E7]/45 hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>إضافة خيار جديد</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {createKind === 'story' ? (
                <div className="flex flex-col gap-2.5 rounded-2xl border border-[#D4C2FC]/15 bg-[#160F26]/80 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">
                      جمهور القصة
                    </span>
                    <button
                      type="button"
                      onClick={onOpenCloseFriends}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 text-[11px] font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
                    >
                      <Star className="h-3 w-3 fill-current" />
                      <span>إدارة القائمة ({closeFriendsCount})</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#D4C2FC]/12 bg-[#110A1F] p-1">
                    <button
                      type="button"
                      onClick={() => setCloseCircleOnly(false)}
                      aria-pressed={!closeCircleOnly}
                      className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors ${
                        !closeCircleOnly
                          ? 'bg-gradient-to-tr from-[#A78BFA]/30 to-[#F5C2E7]/25 text-white'
                          : 'text-[#C4B5FD]/75 hover:text-white'
                      }`}
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>الجميع / المتابعون</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCloseCircleOnly(true)}
                      aria-pressed={closeCircleOnly}
                      className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors ${
                        closeCircleOnly
                          ? 'border border-emerald-400/35 bg-emerald-500/20 text-emerald-200'
                          : 'text-[#C4B5FD]/75 hover:text-white'
                      }`}
                    >
                      <Star className="h-3.5 w-3.5 fill-current text-emerald-300" />
                      <span>الأصدقاء المفضلون</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setCloseCircleOnly((prev) => !prev)}
                  className="flex min-h-[48px] items-center justify-between rounded-2xl border border-[#D4C2FC]/15 bg-[#160F26]/75 px-4 py-2.5 text-xs"
                >
                  <span className="flex items-center gap-2 text-white">
                    <Lock className="h-4 w-4 text-[#F5C2E7]" />
                    <span>نشر للدائرة المقربة فقط</span>
                  </span>
                  <span
                    className={`font-medium ${
                      closeCircleOnly ? 'text-[#F5C2E7]' : 'text-[#C4B5FD]/65'
                    }`}
                  >
                    {closeCircleOnly ? 'مفعّل' : 'عام للمتابِعات'}
                  </span>
                </button>
              )}

              <button
                type="submit"
                className="min-h-[48px] w-full rounded-2xl bg-gradient-to-tr from-[#A78BFA] via-[#C4B5FD] to-[#F5C2E7] text-sm font-semibold text-[#110820] shadow-[0_8px_24px_rgba(167,139,250,0.35)] transition-transform active:scale-[0.98]"
              >
                {createKind === 'story' ? 'نشر القصة الآن' : 'نشر في الاستكشاف'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
