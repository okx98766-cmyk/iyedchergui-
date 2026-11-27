import React, {useMemo, useState} from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Heart,
  MessageCircleHeart,
  Repeat2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  AppNotification,
  Creator,
  FollowRequestItem,
  NotificationCategory,
} from '../types/lunora';
import {InstagramDmIcon} from './InstagramDmIcon';
import {OnlineStatusDot} from './OnlineStatusDot';
import {ResilientImage} from './ResilientImage';

interface NotificationsDrawerProps {
  isOpen: boolean;
  notifications: AppNotification[];
  followRequests: FollowRequestItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onSelectNotification: (notification: AppNotification) => void;
  onApproveFollowRequest: (requestId: string) => void;
  onDeclineFollowRequest: (requestId: string) => void;
  onOpenCreatorProfile: (creator: Creator) => void;
}

type FilterTab = 'all' | 'likes' | 'follow' | 'whisper' | 'repost';

const FILTER_TABS: {id: FilterTab; label: string}[] = [
  {id: 'all', label: 'الكل'},
  {id: 'likes', label: 'إعجابات'},
  {id: 'follow', label: 'متابعات'},
  {id: 'whisper', label: 'همسات'},
  {id: 'repost', label: 'إعادة نشر'},
];

const renderCategoryBadge = (category: NotificationCategory) => {
  switch (category) {
    case 'comment_like':
      return (
        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#0B0714] bg-[#2D1A45] text-[#F5C2E7]">
          <MessageCircleHeart className="h-3 w-3" />
        </span>
      );
    case 'like':
      return (
        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#0B0714] bg-[#3B1739] text-[#F5C2E7]">
          <Heart className="h-3 w-3 fill-current" />
        </span>
      );
    case 'follow':
      return (
        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#0B0714] bg-[#231942] text-[#C4B5FD]">
          <UserPlus className="h-3 w-3" />
        </span>
      );
    case 'whisper':
      return (
        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#0B0714] bg-[#2B1B4C] text-[#F5C2E7]">
          <InstagramDmIcon className="h-3 w-3" />
        </span>
      );
    case 'repost':
      return (
        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#0B0714] bg-[#1F2442] text-[#A78BFA]">
          <Repeat2 className="h-3 w-3" />
        </span>
      );
  }
};

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  isOpen,
  notifications,
  followRequests,
  onClose,
  onMarkAllRead,
  onSelectNotification,
  onApproveFollowRequest,
  onDeclineFollowRequest,
  onOpenCreatorProfile,
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [showAllRequests, setShowAllRequests] = useState(false);

  const unreadAlertsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const totalPendingAndUnread = unreadAlertsCount + followRequests.length;

  const filteredNotifications = useMemo(() => {
    if (activeFilter === 'all') return notifications;
    if (activeFilter === 'likes') {
      return notifications.filter(
        (n) => n.category === 'like' || n.category === 'comment_like'
      );
    }
    return notifications.filter((n) => n.category === activeFilter);
  }, [notifications, activeFilter]);

  if (!isOpen) return null;

  const visibleRequests = showAllRequests
    ? followRequests
    : followRequests.slice(0, 2);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="الإشعارات وطلبات المتابعة"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-dock relative flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl md:max-w-lg md:rounded-3xl"
      >
        <div className="flex justify-center pt-3 md:hidden">
          <span className="h-1.5 w-10 rounded-full bg-[#D4C2FC]/30" />
        </div>

        <header className="flex items-center justify-between gap-2 border-b border-[#D4C2FC]/12 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#A78BFA]/25 to-[#F5C2E7]/20 text-[#C4B5FD]">
              <Bell className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-semibold text-white">
                  الإشعارات
                </h2>
                {totalPendingAndUnread > 0 && (
                  <span className="tabular-nums rounded-lg bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-2 py-0.5 text-[10px] font-bold text-[#110820]">
                    {totalPendingAndUnread} جديد
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#C4B5FD]/75">
                طلبات المتابعة والتفاعلات الأخيرة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {unreadAlertsCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="flex min-h-[38px] items-center gap-1 rounded-xl border border-[#D4C2FC]/18 bg-[#1A112D] px-2.5 text-[11px] font-medium text-[#E9E2FA] transition-colors hover:border-[#C4B5FD]/40 hover:text-white"
              >
                <CheckCheck className="h-3.5 w-3.5 text-[#F5C2E7]" />
                <span>قراءة الكل</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق الإشعارات"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#C4B5FD]/80 transition-colors hover:bg-white/5 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 md:px-5">
          {followRequests.length > 0 && (
            <section
              aria-label="طلبات المتابعة"
              className="rounded-2xl border border-[#F5C2E7]/30 bg-gradient-to-br from-[#23143D]/95 to-[#160E29]/95 p-3.5"
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#311C52] text-[#F5C2E7]">
                    <UserPlus className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="text-xs font-bold text-white">
                    طلبات المتابعة
                  </h3>
                  <span className="tabular-nums rounded-lg bg-[#F5C2E7]/20 px-2 py-0.5 text-[11px] font-bold text-[#F5C2E7]">
                    {followRequests.length}
                  </span>
                </div>

                {followRequests.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setShowAllRequests((prev) => !prev)}
                    className="flex min-h-[32px] items-center gap-1 rounded-xl px-2 text-[11px] font-medium text-[#C4B5FD] hover:bg-white/5 hover:text-white"
                  >
                    <span>
                      {showAllRequests
                        ? 'إظهار أقل'
                        : `عرض الكل (${followRequests.length})`}
                    </span>
                    {showAllRequests ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {visibleRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-[#D4C2FC]/12 bg-[#120A22]/85 px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCreatorProfile(req.creator);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-right"
                    >
                      <div className="relative shrink-0">
                        <ResilientImage
                          src={req.creator.avatar}
                          alt={req.creator.name}
                          className="h-10 w-10 rounded-full border border-[#D4C2FC]/25 object-cover"
                        />
                        {req.creator.isOnline && (
                          <OnlineStatusDot
                            size="sm"
                            className="absolute bottom-0 right-0"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-white">
                          {req.creator.name}
                        </p>
                        <p className="truncate text-[11px] text-[#C4B5FD]/75">
                          <span dir="ltr">{req.creator.handle}</span>
                          <span className="mx-1">·</span>
                          <span>{req.requestedAt}</span>
                        </p>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onApproveFollowRequest(req.id)}
                        className="flex min-h-[36px] items-center gap-1 rounded-xl bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-3 text-xs font-semibold text-[#110820] transition-transform active:scale-95"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
                        <span>قبول</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeclineFollowRequest(req.id)}
                        className="flex min-h-[36px] items-center gap-1 rounded-xl border border-[#D4C2FC]/20 bg-[#1B1330] px-2.5 text-xs font-medium text-[#E9E2FA] transition-colors hover:border-[#F5C2E7]/40 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>رفض</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div
            role="tablist"
            aria-label="تصنيف الإشعارات"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-xl border px-3 text-xs font-medium transition-colors ${
                    isActive
                      ? 'border-[#C4B5FD]/45 bg-gradient-to-tr from-[#A78BFA]/25 to-[#F5C2E7]/20 text-white'
                      : 'border-[#D4C2FC]/12 bg-[#160F26]/70 text-[#C4B5FD]/75 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {filteredNotifications.length === 0 ? (
            <div className="rounded-2xl border border-[#D4C2FC]/10 bg-[#160F26]/65 py-10 text-center">
              <p className="text-sm text-[#E9E2FA]">
                لا توجد إشعارات في هذا التصنيف حالياً.
              </p>
              <p className="mt-1 text-xs text-[#C4B5FD]/65">
                ستظهر هنا التفاعلات الجديدة على منشوراتكِ وتعليقاتكِ.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pb-2">
              {filteredNotifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNotification(item)}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-right transition-colors ${
                    item.isRead
                      ? 'border-[#D4C2FC]/10 bg-[#160F26]/70 hover:border-[#D4C2FC]/25'
                      : 'border-[#C4B5FD]/30 bg-[#1E1436]/90 hover:border-[#F5C2E7]/45'
                  }`}
                >
                  <div className="relative shrink-0">
                    <ResilientImage
                      src={item.actor.avatar}
                      alt={item.actor.name}
                      className="h-10 w-10 rounded-full border border-[#D4C2FC]/20 object-cover"
                    />
                    <span className="absolute -bottom-1 -left-1">
                      {renderCategoryBadge(item.category)}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-relaxed text-[#E9E2FA]">
                      <span className="font-semibold text-white">
                        {item.actor.name}
                      </span>{' '}
                      <span>{item.message}</span>
                    </p>

                    {item.previewText && (
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[#C4B5FD]/85">
                        {item.previewText}
                      </p>
                    )}

                    <div className="mt-1 flex items-center gap-2 text-[10px] text-[#C4B5FD]/65">
                      <span>{item.timeAgo}</span>
                      {!item.isRead && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#F5C2E7]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#F5C2E7]" />
                          <span>جديد</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {item.postThumbnail && (
                    <ResilientImage
                      src={item.postThumbnail}
                      alt=""
                      className="h-11 w-11 shrink-0 rounded-xl border border-[#D4C2FC]/15 object-cover"
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
