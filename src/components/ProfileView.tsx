import React, {useMemo, useState} from 'react';
import {
  Archive,
  Bell,
  Check,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Link2,
  Lock,
  Music,
  Pencil,
  Play,
  Plus,
  Repeat2,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  AccountVisibility,
  FollowRequestItem,
  Moodboard,
  Post,
  PrivacySettings,
  ProfileLink,
  ProfileTab,
  RepostItem,
  Story,
  UserProfile,
} from '../types/lunora';
import {InstagramDmIcon} from './InstagramDmIcon';
import {OnlineStatusDot} from './OnlineStatusDot';
import {ResilientImage} from './ResilientImage';

const MAX_BIO_LENGTH = 160;
const MAX_PROFILE_LINKS = 4;

const normalizeSafeUrl = (raw: string): string | null => {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return null;
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (!parsed.hostname.includes('.')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
};

interface ProfileViewProps {
  user: UserProfile;
  posts: Post[];
  moodboards: Moodboard[];
  reposts: RepostItem[];
  archivedStories: Story[];
  privacy: PrivacySettings;
  followRequests: FollowRequestItem[];
  unreadWhispersCount: number;
  unreadNotificationsCount: number;
  onOpenPrivacy: () => void;
  onOpenWhispers: () => void;
  onOpenNotifications: () => void;
  onUpdateBioAndLinks: (bio: string, links: ProfileLink[]) => void;
  onSelectMoodboard: (moodboardId: string) => void;
  onOpenSaveDrawer: (postId: string) => void;
  onRemoveRepost: (postId: string) => void;
  onChangeAccountVisibility: (visibility: AccountVisibility) => void;
  onApproveFollowRequest: (requestId: string) => void;
  onDeclineFollowRequest: (requestId: string) => void;
  onOpenArchivedStory: (storyId: string) => void;
  onReshareArchivedStory: (storyId: string) => void;
  onDeleteArchivedStory: (storyId: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  posts,
  moodboards,
  reposts,
  archivedStories,
  privacy,
  followRequests,
  unreadWhispersCount,
  unreadNotificationsCount,
  onOpenPrivacy,
  onOpenWhispers,
  onOpenNotifications,
  onUpdateBioAndLinks,
  onSelectMoodboard,
  onOpenSaveDrawer,
  onRemoveRepost,
  onChangeAccountVisibility,
  onApproveFollowRequest,
  onDeclineFollowRequest,
  onOpenArchivedStory,
  onReshareArchivedStory,
  onDeleteArchivedStory,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('photos');
  const [isVisitorPreview, setIsVisitorPreview] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState(user.bio);
  const [linksDraft, setLinksDraft] = useState<ProfileLink[]>(user.links);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);

  const openBioEditor = () => {
    setBioDraft(user.bio);
    setLinksDraft(user.links);
    setNewLinkLabel('');
    setNewLinkUrl('');
    setLinkError(null);
    setIsEditingBio(true);
  };

  const handleAddDraftLink = () => {
    const label = newLinkLabel.trim();
    const safeUrl = normalizeSafeUrl(newLinkUrl);
    if (!label) {
      setLinkError('يرجى كتابة عنوان مختصر للرابط.');
      return;
    }
    if (!safeUrl) {
      setLinkError('يرجى إدخال رابط صحيح يبدأ بـ https://');
      return;
    }
    if (linksDraft.length >= MAX_PROFILE_LINKS) {
      setLinkError(`الحد الأقصى هو ${MAX_PROFILE_LINKS} روابط.`);
      return;
    }
    setLinksDraft((prev) => [
      ...prev,
      {id: `lnk-${Date.now()}`, label, url: safeUrl},
    ]);
    setNewLinkLabel('');
    setNewLinkUrl('');
    setLinkError(null);
  };

  const handleUpdateDraftLink = (
    linkId: string,
    field: 'label' | 'url',
    value: string
  ) => {
    setLinkError(null);
    setLinksDraft((prev) =>
      prev.map((l) => (l.id === linkId ? {...l, [field]: value} : l))
    );
  };

  const handleRemoveDraftLink = (linkId: string) => {
    setLinkError(null);
    setLinksDraft((prev) => prev.filter((l) => l.id !== linkId));
  };

  const handleSaveBioAndLinks = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedLinks: ProfileLink[] = [];
    for (const item of linksDraft) {
      const label = item.label.trim();
      const safeUrl = normalizeSafeUrl(item.url);
      if (!label || !safeUrl) {
        setLinkError('تأكدي من صحة جميع الروابط وعناوينها قبل الحفظ.');
        return;
      }
      cleanedLinks.push({...item, label, url: safeUrl});
    }

    if (newLinkLabel.trim() || newLinkUrl.trim()) {
      const label = newLinkLabel.trim();
      const safeUrl = normalizeSafeUrl(newLinkUrl);
      if (!label || !safeUrl) {
        setLinkError('أكملي بيانات الرابط الجديد بشكل صحيح أو امسحيه.');
        return;
      }
      if (cleanedLinks.length < MAX_PROFILE_LINKS) {
        cleanedLinks.push({id: `lnk-${Date.now()}`, label, url: safeUrl});
      }
    }

    onUpdateBioAndLinks(bioDraft.trim().slice(0, MAX_BIO_LENGTH), cleanedLinks);
    setNewLinkLabel('');
    setNewLinkUrl('');
    setLinkError(null);
    setIsEditingBio(false);
  };

  const isPrivateAccount = user.accountVisibility === 'private';
  const restrictPrivateContent = isPrivateAccount && isVisitorPreview;

  const userVideos = useMemo(
    () =>
      posts.filter(
        (p) =>
          p.mediaType === 'video' &&
          (!restrictPrivateContent || !p.isCloseCircleOnly)
      ),
    [posts, restrictPrivateContent]
  );

  const userPhotos = useMemo(
    () =>
      posts.filter(
        (p) =>
          p.mediaType === 'photo' &&
          (!restrictPrivateContent || !p.isCloseCircleOnly)
      ),
    [posts, restrictPrivateContent]
  );

  const visibleMoodboards = useMemo(
    () =>
      restrictPrivateContent
        ? moodboards.filter((b) => b.visibility === 'shared')
        : moodboards,
    [moodboards, restrictPrivateContent]
  );

  const repostEntries = useMemo(() => {
    return reposts
      .map((rp) => ({
        repost: rp,
        post: posts.find((p) => p.id === rp.postId),
      }))
      .filter((entry): entry is {repost: RepostItem; post: Post} =>
        Boolean(entry.post)
      )
      .filter((entry) => !restrictPrivateContent || !entry.post.isCloseCircleOnly);
  }, [reposts, posts, restrictPrivateContent]);

  const tabs: {id: ProfileTab; label: string; count: number}[] = [
    {id: 'videos', label: 'فيديوهات', count: userVideos.length},
    {id: 'photos', label: 'صور', count: userPhotos.length},
    {id: 'reposts', label: 'إعادة النشر', count: repostEntries.length},
    {id: 'moodboards', label: 'لوحاتي', count: visibleMoodboards.length},
    {id: 'archive', label: 'الأرشيف', count: archivedStories.length},
  ];

  return (
    <div className="flex flex-col gap-6 px-4 md:px-0">
      <section className="glass-panel relative overflow-hidden rounded-3xl p-5 md:p-7">
        <div className="flex flex-col items-center gap-4 text-center md:flex-row md:items-start md:text-right">
          <div className="relative shrink-0 rounded-full bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] p-[2.5px] shadow-[0_0_26px_rgba(196,181,253,0.28)]">
            <ResilientImage
              src={user.avatar}
              alt={user.name}
              className="h-24 w-24 rounded-full border-2 border-[#0B0714] object-cover"
            />
            {user.isOnline && (
              <OnlineStatusDot
                size="lg"
                className="absolute bottom-1 right-1"
              />
            )}
          </div>

          <div className="flex flex-1 flex-col gap-2.5">
            <div className="flex flex-col items-center justify-between gap-3 md:flex-row">
              <div>
                <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                  <h1 className="font-display text-xl font-bold text-white">
                    {user.name}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-0.5 text-[11px] font-medium ${
                      isPrivateAccount
                        ? 'border-[#F5C2E7]/35 bg-[#2A1844] text-[#F5C2E7]'
                        : 'border-[#D4C2FC]/20 bg-[#1B1330] text-[#C4B5FD]'
                    }`}
                  >
                    {isPrivateAccount ? (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>حساب خاص</span>
                      </>
                    ) : (
                      <>
                        <Globe className="h-3 w-3" />
                        <span>حساب عام</span>
                      </>
                    )}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#C4B5FD]/80" dir="ltr">
                  {user.handle}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onOpenNotifications}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#D4C2FC]/20 bg-[#1B1330]/85 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-[#C4B5FD]/45 hover:bg-[#241940] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
                >
                  <Bell className="h-4 w-4 text-[#C4B5FD]" />
                  <span>الإشعارات</span>
                  {unreadNotificationsCount > 0 && (
                    <span className="tabular-nums flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-1.5 text-[11px] font-bold text-[#110820]">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenWhispers}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#D4C2FC]/20 bg-[#1B1330]/85 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-[#C4B5FD]/45 hover:bg-[#241940] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
                >
                  <InstagramDmIcon className="h-4 w-4 text-[#F5C2E7]" />
                  <span>همسات</span>
                  {unreadWhispersCount > 0 && (
                    <span className="tabular-nums flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-1.5 text-[11px] font-bold text-[#110820]">
                      {unreadWhispersCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#D4C2FC]/20 bg-[#1B1330]/85 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-[#F5C2E7]/45 hover:bg-[#241940] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
                >
                  <ShieldCheck className="h-4 w-4 text-[#F5C2E7]" />
                  <span>الخصوصية</span>
                </button>
              </div>
            </div>

            {!isEditingBio ? (
              <div className="flex flex-col items-center gap-2.5 md:items-start">
                <div className="flex max-w-xl flex-col items-center gap-2 md:flex-row md:items-start md:gap-3">
                  <p className="text-sm leading-relaxed text-[#E9E2FA]/90">
                    {user.bio || 'أضيفي نبذة قصيرة تعبّر عن ذوقكِ ومساحتكِ.'}
                  </p>
                  {!isVisitorPreview && (
                    <button
                      type="button"
                      onClick={openBioEditor}
                      aria-label="تعديل السيرة الذاتية والروابط"
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl border border-[#D4C2FC]/20 bg-[#1B1330]/80 px-2.5 py-1 text-[11px] font-medium text-[#C4B5FD] transition-colors hover:border-[#C4B5FD]/45 hover:text-white"
                    >
                      <Pencil className="h-3 w-3 text-[#F5C2E7]" />
                      <span>تعديل السيرة والروابط</span>
                    </button>
                  )}
                </div>

                {user.links.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                    {user.links.map((link) => {
                      const safeHref = normalizeSafeUrl(link.url);
                      if (!safeHref) return null;
                      return (
                        <a
                          key={link.id}
                          href={safeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#D4C2FC]/22 bg-[#1A1230]/85 px-3 py-1 text-xs font-medium text-[#E9E2FA] transition-colors hover:border-[#F5C2E7]/45 hover:bg-[#241842] hover:text-white"
                        >
                          <Link2 className="h-3.5 w-3.5 text-[#F5C2E7]" />
                          <span className="max-w-[180px] truncate">
                            {link.label}
                          </span>
                          <ExternalLink className="h-3 w-3 text-[#C4B5FD]/75" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <form
                onSubmit={handleSaveBioAndLinks}
                className="mt-1 flex w-full flex-col gap-3 rounded-2xl border border-[#C4B5FD]/25 bg-[#130C24]/95 p-3.5 text-right md:p-4"
              >
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="profile-bio-input"
                      className="text-xs font-semibold text-white"
                    >
                      السيرة الذاتية
                    </label>
                    <span
                      className={`tabular-nums text-[11px] ${
                        bioDraft.length >= MAX_BIO_LENGTH
                          ? 'text-[#F5C2E7]'
                          : 'text-[#C4B5FD]/75'
                      }`}
                    >
                      {bioDraft.length} / {MAX_BIO_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id="profile-bio-input"
                    rows={2}
                    maxLength={MAX_BIO_LENGTH}
                    value={bioDraft}
                    onChange={(e) => setBioDraft(e.target.value)}
                    placeholder="اكتبي نبذة عنكِ وعن إلهامكِ..."
                    className="w-full resize-none rounded-xl border border-[#D4C2FC]/20 bg-[#1B1330] px-3 py-2 text-xs leading-relaxed text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD]/55 focus:outline-none"
                  />
                </div>

                <div className="space-y-2 border-t border-[#D4C2FC]/12 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">
                      الروابط في البايو
                    </span>
                    <span className="tabular-nums text-[11px] text-[#C4B5FD]/70">
                      {linksDraft.length} / {MAX_PROFILE_LINKS}
                    </span>
                  </div>

                  {linksDraft.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-1.5 rounded-xl border border-[#D4C2FC]/12 bg-[#1A122E] p-2 sm:flex-row sm:items-center"
                    >
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) =>
                          handleUpdateDraftLink(item.id, 'label', e.target.value)
                        }
                        placeholder="عنوان الرابط"
                        aria-label="عنوان الرابط"
                        className="h-9 flex-1 rounded-lg border border-[#D4C2FC]/15 bg-[#120B22] px-2.5 text-xs text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD]/50 focus:outline-none"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={item.url}
                        onChange={(e) =>
                          handleUpdateDraftLink(item.id, 'url', e.target.value)
                        }
                        placeholder="https://..."
                        aria-label="عنوان URL للرابط"
                        className="h-9 flex-1 rounded-lg border border-[#D4C2FC]/15 bg-[#120B22] px-2.5 text-xs text-[#E9E2FA] placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD]/50 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveDraftLink(item.id)}
                        aria-label={`حذف رابط ${item.label}`}
                        className="flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center self-end rounded-lg text-[#C4B5FD]/75 hover:bg-white/5 hover:text-[#F5C2E7] sm:self-auto"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}

                  {linksDraft.length < MAX_PROFILE_LINKS && (
                    <div className="flex flex-col gap-1.5 rounded-xl border border-dashed border-[#D4C2FC]/20 bg-[#160F26]/70 p-2 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={newLinkLabel}
                        onChange={(e) => {
                          setLinkError(null);
                          setNewLinkLabel(e.target.value);
                        }}
                        placeholder="عنوان رابط جديد (مثلاً: مدونتي)"
                        aria-label="عنوان رابط جديد"
                        className="h-9 flex-1 rounded-lg border border-[#D4C2FC]/15 bg-[#120B22] px-2.5 text-xs text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD]/50 focus:outline-none"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={newLinkUrl}
                        onChange={(e) => {
                          setLinkError(null);
                          setNewLinkUrl(e.target.value);
                        }}
                        placeholder="https://example.com"
                        aria-label="رابط URL جديد"
                        className="h-9 flex-1 rounded-lg border border-[#D4C2FC]/15 bg-[#120B22] px-2.5 text-xs text-[#E9E2FA] placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD]/50 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddDraftLink}
                        className="flex min-h-[36px] shrink-0 items-center justify-center gap-1 rounded-lg border border-[#C4B5FD]/30 bg-[#251942] px-3 text-xs font-medium text-[#E9E2FA] hover:bg-[#312156] hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#F5C2E7]" />
                        <span>إضافة</span>
                      </button>
                    </div>
                  )}

                  {linkError && (
                    <p className="text-[11px] font-medium text-[#F5C2E7]">
                      {linkError}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditingBio(false)}
                    className="min-h-[38px] rounded-xl border border-[#D4C2FC]/20 bg-[#1B1330] px-3.5 text-xs font-medium text-[#C4B5FD] hover:text-white"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="min-h-[38px] rounded-xl bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-4 text-xs font-semibold text-[#110820] transition-transform active:scale-95"
                  >
                    حفظ التعديلات
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-1 text-sm md:justify-start">
              <div className="flex items-baseline gap-1.5">
                <span className="tabular-nums font-bold text-white">
                  {user.followers.toLocaleString('ar-EG')}
                </span>
                <span className="text-xs text-[#C4B5FD]/75">متابِعة</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="tabular-nums font-bold text-white">
                  {user.following.toLocaleString('ar-EG')}
                </span>
                <span className="text-xs text-[#C4B5FD]/75">تتابعين</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="tabular-nums font-bold text-white">
                  {user.likes.toLocaleString('ar-EG')}
                </span>
                <span className="text-xs text-[#C4B5FD]/75">إعجاب</span>
              </div>
            </div>

            <div className="mt-1 flex flex-col gap-2.5 border-t border-[#D4C2FC]/12 pt-3 md:flex-row md:items-center md:justify-between">
              <div
                role="group"
                aria-label="تبديل نوع الحساب"
                className="inline-flex self-center rounded-2xl border border-[#D4C2FC]/15 bg-[#120B22]/85 p-1 md:self-auto"
              >
                <button
                  type="button"
                  onClick={() => {
                    onChangeAccountVisibility('public');
                    setIsVisitorPreview(false);
                  }}
                  aria-pressed={!isPrivateAccount}
                  className={`flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-medium transition-colors ${
                    !isPrivateAccount
                      ? 'bg-gradient-to-tr from-[#A78BFA]/30 to-[#F5C2E7]/25 text-white'
                      : 'text-[#C4B5FD]/75 hover:text-white'
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>حساب عام</span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeAccountVisibility('private')}
                  aria-pressed={isPrivateAccount}
                  className={`flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-medium transition-colors ${
                    isPrivateAccount
                      ? 'bg-gradient-to-tr from-[#A78BFA]/30 to-[#F5C2E7]/25 text-[#F5C2E7]'
                      : 'text-[#C4B5FD]/75 hover:text-white'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>حساب خاص</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#F5C2E7]/85 md:justify-end">
                {isPrivateAccount && (
                  <button
                    type="button"
                    onClick={() => setIsVisitorPreview((prev) => !prev)}
                    aria-pressed={isVisitorPreview}
                    className={`flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors ${
                      isVisitorPreview
                        ? 'border-[#F5C2E7]/50 bg-[#2B1945] text-[#F5C2E7]'
                        : 'border-[#D4C2FC]/18 bg-[#160F26]/75 text-[#E9E2FA] hover:border-[#C4B5FD]/40'
                    }`}
                  >
                    {isVisitorPreview ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>إغلاق معاينة الزائر</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        <span>معاينة كزائر</span>
                      </>
                    )}
                  </button>
                )}
                <span>
                  {privacy.closeCircleOnly
                    ? 'رؤية الدائرة المقربة مفعّلة'
                    : 'الحساب مرئي للمتابِعات'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {isPrivateAccount && (
        <section
          aria-label="حالة الخصوصية وطلبات المتابعة"
          className="flex flex-col gap-3"
        >
          <div className="flex items-start gap-3 rounded-2xl border border-[#F5C2E7]/25 bg-[#1B1230]/85 px-4 py-3.5 text-xs">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#2A1944] text-[#F5C2E7]">
              <Lock className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-white">
                {isVisitorPreview
                  ? 'معاينة الزائر (حساب خاص)'
                  : 'الحساب الخاص مفعّل'}
              </p>
              <p className="mt-0.5 leading-relaxed text-[#C4B5FD]/80">
                {isVisitorPreview
                  ? 'تم إخفاء العناصر المخصصة للدائرة المقربة واللوحات الخاصة كما يراها غير المتابِعات.'
                  : 'تتطلب المتابعات الجديدة موافقتكِ، وتُخفى منشورات الدائرة المقربة واللوحات الخاصة عن غير المتابِعات.'}
              </p>
            </div>
          </div>

          {!isVisitorPreview && followRequests.length > 0 && (
            <div className="glass-panel flex flex-col gap-2.5 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-semibold text-white">
                  <UserPlus className="h-4 w-4 text-[#F5C2E7]" />
                  <span>طلبات المتابعة المعلقة</span>
                </span>
                <span className="tabular-nums text-[11px] font-medium text-[#F5C2E7]">
                  {followRequests.length} طلبات
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {followRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#D4C2FC]/12 bg-[#140D24]/85 px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ResilientImage
                        src={req.creator.avatar}
                        alt={req.creator.name}
                        className="h-10 w-10 shrink-0 rounded-full border border-[#D4C2FC]/20 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-white">
                          {req.creator.name}
                        </p>
                        <p className="truncate text-[11px] text-[#C4B5FD]/75">
                          {req.requestedAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onApproveFollowRequest(req.id)}
                        className="flex min-h-[38px] items-center gap-1 rounded-xl bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-3 text-xs font-semibold text-[#110820] transition-transform active:scale-95"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                        <span>قبول</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeclineFollowRequest(req.id)}
                        aria-label={`رفض طلب ${req.creator.name}`}
                        className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#D4C2FC]/18 bg-[#1B1330] text-[#C4B5FD]/80 transition-colors hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <div
        role="tablist"
        aria-label="أقسام الملف الشخصي"
        className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-2xl border border-[#D4C2FC]/12 bg-[#160F26]/80 p-1.5 md:grid md:grid-cols-5"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[44px] shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] md:px-1.5 md:text-sm ${
                isActive
                  ? 'bg-gradient-to-tr from-[#A78BFA]/25 to-[#F5C2E7]/20 text-white'
                  : 'text-[#C4B5FD]/70 hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              <span className="tabular-nums text-[10px] opacity-75 sm:text-[11px]">
                ({tab.count})
              </span>
            </button>
          );
        })}
      </div>

      {activeTab === 'videos' && (
        <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
          {userVideos.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => onOpenSaveDrawer(post.id)}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#D4C2FC]/12 bg-[#160F26] text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
            >
              <ResilientImage
                src={post.image}
                alt={post.caption}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <span className="absolute left-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-[#F5C2E7]">
                <Play className="h-3.5 w-3.5 fill-current" />
              </span>
              {post.isCloseCircleOnly && (
                <span
                  title="محتوى الدائرة المقربة"
                  className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-[#F5C2E7]"
                >
                  <Lock className="h-3.5 w-3.5" />
                </span>
              )}
              <div className="absolute inset-x-3 bottom-3">
                <p className="line-clamp-2 text-xs font-medium text-white">
                  {post.caption}
                </p>
                {post.durationLabel && (
                  <span className="tabular-nums text-[11px] text-white/75">
                    {post.durationLabel}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {activeTab === 'photos' && (
        <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
          {userPhotos.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => onOpenSaveDrawer(post.id)}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#D4C2FC]/12 bg-[#160F26] text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
            >
              <ResilientImage
                src={post.image}
                alt={post.caption}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              {post.isCloseCircleOnly && (
                <span
                  title="محتوى الدائرة المقربة"
                  className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-[#F5C2E7]"
                >
                  <Lock className="h-3.5 w-3.5" />
                </span>
              )}
              <div className="absolute inset-x-3 bottom-3">
                <p className="line-clamp-2 text-xs font-medium text-white">
                  {post.caption}
                </p>
                <span className="text-[11px] text-[#C4B5FD]/85">
                  {post.category}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {activeTab === 'reposts' && (
        <>
          {repostEntries.length === 0 ? (
            <div className="glass-panel rounded-3xl p-8 text-center">
              <p className="text-sm text-[#E9E2FA]">
                لم تقومي بإعادة نشر أي صورة أو فيديو بعد.
              </p>
              <p className="mt-1 text-xs text-[#C4B5FD]/70">
                اضغطي على أيقونة إعادة النشر في تغذية الاستكشاف لإضافتها هنا مع ملاحظتكِ.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {repostEntries.map(({repost, post}) => (
                <article
                  key={repost.id}
                  className="glass-panel flex flex-col overflow-hidden rounded-3xl"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[#D4C2FC]/10 px-4 py-3 text-xs text-[#C4B5FD]/85">
                    <span className="inline-flex items-center gap-1.5 text-[#D4C2FC]">
                      <Repeat2 className="h-3.5 w-3.5 text-[#F5C2E7]" />
                      <span>أعدتِ نشره</span>
                      <span aria-hidden="true">·</span>
                      <span>{repost.repostedAt}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => onRemoveRepost(post.id)}
                      aria-label="إزالة إعادة النشر"
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#C4B5FD]/70 hover:bg-white/5 hover:text-[#F5C2E7]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {repost.note && (
                    <p className="bg-[#18102B]/70 px-4 py-2.5 text-xs leading-relaxed text-white">
                      «{repost.note}»
                    </p>
                  )}

                  <div className="relative aspect-[4/3] overflow-hidden bg-[#130C24]">
                    <ResilientImage
                      src={post.image}
                      alt={post.caption}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    {post.mediaType === 'video' && (
                      <span className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-[#F5C2E7]">
                        <Play className="h-3.5 w-3.5 fill-current" />
                      </span>
                    )}
                    <div className="absolute inset-x-3.5 bottom-3">
                      <p className="line-clamp-2 text-xs font-medium text-white">
                        {post.caption}
                      </p>
                      <span className="mt-0.5 block text-[11px] text-[#C4B5FD]/85">
                        الأصل من {post.creator.name} · {post.category}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'moodboards' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleMoodboards.map((board) => (
            <button
              key={board.id}
              type="button"
              onClick={() => onSelectMoodboard(board.id)}
              className="glass-panel group flex flex-col overflow-hidden rounded-3xl text-right transition-colors hover:border-[#C4B5FD]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#130C24]">
                <ResilientImage
                  src={board.coverImage}
                  alt={board.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              </div>
              <div className="flex flex-col gap-1.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-white">
                    {board.title}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs text-[#F5C2E7]">
                    {board.visibility === 'private' ? (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        <span>خاصة</span>
                      </>
                    ) : (
                      <>
                        <Users className="h-3.5 w-3.5" />
                        <span>مشتركة</span>
                      </>
                    )}
                  </span>
                </div>
                <p className="line-clamp-2 text-xs text-[#C4B5FD]/80">
                  {board.description}
                </p>
                <span className="tabular-nums pt-1 text-[11px] text-[#E9E2FA]/70">
                  {board.postIds.length} عناصر محفوظة
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
      {activeTab === 'archive' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-2xl border border-[#D4C2FC]/15 bg-[#160F26]/85 px-4 py-3.5 text-xs">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#251842] text-[#C4B5FD]">
              <Archive className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-white">
                الأرشيف التلقائي للقصص
              </p>
              <p className="mt-0.5 leading-relaxed text-[#C4B5FD]/80">
                تُؤرشف قصصكِ تلقائياً هنا فور انتهاء مدتها (٢٤ ساعة) وتبقى خاصة بكِ وحدكِ لتعودي إليها في أي وقت.
              </p>
            </div>
          </div>

          {restrictPrivateContent ? (
            <div className="glass-panel flex flex-col items-center gap-2 rounded-3xl p-8 text-center">
              <Lock className="h-6 w-6 text-[#F5C2E7]" />
              <p className="text-sm font-medium text-white">
                أرشيف القصص خاص بصاحبة الحساب
              </p>
              <p className="text-xs text-[#C4B5FD]/75">
                لا يمكن للزوار استعراض القصص المؤرشفة.
              </p>
            </div>
          ) : archivedStories.length === 0 ? (
            <div className="glass-panel rounded-3xl p-8 text-center">
              <p className="text-sm text-[#E9E2FA]">
                لا توجد قصص مؤرشفة حتى الآن.
              </p>
              <p className="mt-1 text-xs text-[#C4B5FD]/70">
                أي قصة تنشرينها ستُحفظ هنا تلقائياً بعد مرور ٢٤ ساعة.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
              {archivedStories.map((story) => (
                <article
                  key={story.id}
                  className="glass-panel group relative flex flex-col overflow-hidden rounded-2xl border border-[#D4C2FC]/15"
                >
                  <button
                    type="button"
                    onClick={() => onOpenArchivedStory(story.id)}
                    className="relative aspect-[3/4] w-full overflow-hidden bg-[#130C24] text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
                  >
                    <ResilientImage
                      src={story.image}
                      alt={story.caption}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35" />

                    <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-xl bg-black/65 px-2 py-1 text-[10px] font-medium text-[#E9E2FA]">
                        <Clock className="h-3 w-3 text-[#C4B5FD]" />
                        <span>{story.archivedAt || story.timeAgo}</span>
                      </span>

                      {story.isCloseCircle && (
                        <span
                          title="قصة الدائرة المقربة"
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-[#F5C2E7]"
                        >
                          <Lock className="h-3 w-3" />
                        </span>
                      )}
                    </div>

                    <div className="absolute inset-x-3 bottom-3 flex flex-col gap-1">
                      {story.song && (
                        <span className="inline-flex w-fit max-w-full items-center gap-1 text-[10px] text-[#F5C2E7]/90">
                          <Music className="h-2.5 w-2.5 shrink-0" />
                          <span className="truncate">{story.song.title}</span>
                        </span>
                      )}
                      <p className="line-clamp-2 text-xs font-medium text-white">
                        {story.caption}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center justify-between gap-1 border-t border-[#D4C2FC]/10 bg-[#150E26]/90 px-2.5 py-2">
                    <button
                      type="button"
                      onClick={() => onReshareArchivedStory(story.id)}
                      className="flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-xl bg-[#241840] px-2 text-[11px] font-medium text-[#E9E2FA] transition-colors hover:bg-[#312156] hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3 text-[#F5C2E7]" />
                      <span>إعادة نشر</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteArchivedStory(story.id)}
                      aria-label="حذف القصة من الأرشيف"
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#C4B5FD]/70 transition-colors hover:bg-white/5 hover:text-[#F5C2E7]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
