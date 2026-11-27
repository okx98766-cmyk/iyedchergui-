import {Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {BottomDock} from './components/BottomDock';
import {DiscoverView} from './components/DiscoverView';
import {TopBar} from './components/TopBar';

const FilmsView = lazy(() =>
  import('./components/FilmsView').then((m) => ({default: m.FilmsView}))
);
const SearchView = lazy(() =>
  import('./components/SearchView').then((m) => ({default: m.SearchView}))
);
const MoodboardsView = lazy(() =>
  import('./components/MoodboardsView').then((m) => ({
    default: m.MoodboardsView,
  }))
);
const ProfileView = lazy(() =>
  import('./components/ProfileView').then((m) => ({default: m.ProfileView}))
);
const WhispersDrawer = lazy(() =>
  import('./components/WhispersDrawer').then((m) => ({
    default: m.WhispersDrawer,
  }))
);
const StoryViewerModal = lazy(() =>
  import('./components/StoryViewerModal').then((m) => ({
    default: m.StoryViewerModal,
  }))
);
const CommentsDrawer = lazy(() =>
  import('./components/CommentsDrawer').then((m) => ({
    default: m.CommentsDrawer,
  }))
);
const RepostDrawer = lazy(() =>
  import('./components/RepostDrawer').then((m) => ({default: m.RepostDrawer}))
);
const SharePostDrawer = lazy(() =>
  import('./components/SharePostDrawer').then((m) => ({
    default: m.SharePostDrawer,
  }))
);
const MoodboardPrivacyDrawer = lazy(() =>
  import('./components/MoodboardPrivacyDrawer').then((m) => ({
    default: m.MoodboardPrivacyDrawer,
  }))
);
const CreatorProfileModal = lazy(() =>
  import('./components/CreatorProfileModal').then((m) => ({
    default: m.CreatorProfileModal,
  }))
);
const NotificationsDrawer = lazy(() =>
  import('./components/NotificationsDrawer').then((m) => ({
    default: m.NotificationsDrawer,
  }))
);
const CloseFriendsSheet = lazy(() =>
  import('./components/CloseFriendsSheet').then((m) => ({
    default: m.CloseFriendsSheet,
  }))
);
import {
  STORY_TTL_MS,
  getInitialAppData,
  postComment as postCommentService,
  respondToFollowRequest as respondToFollowRequestService,
  sendMessage as sendMessageService,
  toggleFollow as toggleFollowService,
} from './services/dataService';
import {
  AccountVisibility,
  AppNotification,
  AppTab,
  Category,
  ChatThemeId,
  ChatWallpaperId,
  Creator,
  DrawerMode,
  FollowRequestItem,
  FollowStatus,
  InstantPhotoPayload,
  Moodboard,
  PlacedSticker,
  PollData,
  Post,
  PrivacySettings,
  ProfileLink,
  RepostItem,
  SongTrack,
  StickerPreset,
  Story,
  UserProfile,
  VoiceNotePayload,
  WhisperMessage,
  WhisperNote,
  WhisperThread,
} from './types/lunora';

const DEFAULT_USER_PROFILE: UserProfile = {
  name: '',
  handle: '',
  avatar: '',
  bio: '',
  links: [],
  followers: 0,
  following: 0,
  likes: 0,
  isOnline: true,
  accountVisibility: 'public',
};

const DEFAULT_PRIVACY: PrivacySettings = {
  commentFiltering: true,
  closeCircleOnly: true,
  hideFromPublicSearch: false,
  disableExternalDownloads: true,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('discover');
  const [userProfile, setUserProfile] =
    useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [creatorsMap, setCreatorsMap] = useState<Record<string, Creator>>({});
  const [stories, setStories] = useState<Story[]>([]);
  const [archivedStories, setArchivedStories] = useState<Story[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [moodboards, setMoodboards] = useState<Moodboard[]>([]);
  const [reposts, setReposts] = useState<RepostItem[]>([]);
  const [privacy, setPrivacy] = useState<PrivacySettings>(DEFAULT_PRIVACY);
  const [followMap, setFollowMap] = useState<Record<string, FollowStatus>>({});
  const [followRequests, setFollowRequests] = useState<FollowRequestItem[]>([]);
  const [followersList, setFollowersList] = useState<Creator[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [closeFriendIds, setCloseFriendIds] = useState<string[]>([]);
  const [closeFriendsCandidates, setCloseFriendsCandidates] = useState<
    Creator[]
  >([]);
  const [isCloseFriendsOpen, setIsCloseFriendsOpen] = useState(false);
  const [activeCreatorProfile, setActiveCreatorProfile] =
    useState<Creator | null>(null);
  const [whispers, setWhispers] = useState<WhisperThread[]>([]);
  const [whisperNotes, setWhisperNotes] = useState<WhisperNote[]>([]);

  const [isWhispersOpen, setIsWhispersOpen] = useState(false);
  const [activeWhisperThreadId, setActiveWhisperThreadId] = useState<
    string | null
  >(null);
  const [typingThreadId, setTypingThreadId] = useState<string | null>(null);

  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [activeArchivedStoryId, setActiveArchivedStoryId] = useState<
    string | null
  >(null);
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [drawerTargetPostId, setDrawerTargetPostId] = useState<string | null>(
    null
  );
  const [createInitialKind, setCreateInitialKind] = useState<'post' | 'story'>(
    'post'
  );
  const [shareTargetPost, setShareTargetPost] = useState<Post | null>(null);
  const [commentsTargetPostId, setCommentsTargetPostId] = useState<
    string | null
  >(null);
  const [repostTargetPost, setRepostTargetPost] = useState<Post | null>(null);
  const [playingSongKey, setPlayingSongKey] = useState<string | null>(null);
  const [savePulseMap, setSavePulseMap] = useState<Record<string, number>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const whispersRef = useRef(whispers);
  useEffect(() => {
    whispersRef.current = whispers;
  }, [whispers]);

  const followMapRef = useRef(followMap);
  useEffect(() => {
    followMapRef.current = followMap;
  }, [followMap]);

  const storiesRef = useRef(stories);
  useEffect(() => {
    storiesRef.current = stories;
  }, [stories]);

  const archivedStoriesRef = useRef(archivedStories);
  useEffect(() => {
    archivedStoriesRef.current = archivedStories;
  }, [archivedStories]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const archiveExpiredStories = useCallback(() => {
    const now = Date.now();
    const current = storiesRef.current;
    const expired = current.filter(
      (s) => typeof s.createdAt === 'number' && now - s.createdAt >= STORY_TTL_MS
    );
    if (expired.length === 0) return;

    const expiredIds = new Set(expired.map((s) => s.id));
    setStories((prev) => prev.filter((s) => !expiredIds.has(s.id)));

    const ownExpired = expired.filter((s) => s.creator.id === 'c-layla');
    if (ownExpired.length > 0) {
      setArchivedStories((prev) => {
        const existingIds = new Set(prev.map((s) => s.id));
        const additions = ownExpired
          .filter((s) => !existingIds.has(s.id))
          .map((s) => ({
            ...s,
            timeAgo: 'منتهية (٢٤ س)',
            archivedAt: 'مؤرشفة تلقائياً',
          }));
        return additions.length > 0 ? [...additions, ...prev] : prev;
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    void getInitialAppData().then((data) => {
      if (!active) return;
      setUserProfile(data.userProfile);
      setCreatorsMap(data.creators);
      setStories(data.stories);
      setArchivedStories(data.archivedStories);
      setPosts(data.posts);
      setMoodboards(data.moodboards);
      setReposts(data.reposts);
      setPrivacy(data.privacy);
      setFollowMap(data.followMap);
      setFollowRequests(data.followRequests);
      setFollowersList(data.followers);
      setCloseFriendIds(data.closeFriendIds);
      setCloseFriendsCandidates(data.closeFriendsCandidates);
      setNotifications(data.notifications);
      setWhisperNotes(data.notes);
      setWhispers(data.threads);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    archiveExpiredStories();
    const timer = window.setInterval(archiveExpiredStories, 60_000);
    return () => window.clearInterval(timer);
  }, [archiveExpiredStories]);

  const savedPostIds = useMemo(() => {
    const ids = new Set<string>();
    moodboards.forEach((board) => {
      board.postIds.forEach((id) => ids.add(id));
    });
    return ids;
  }, [moodboards]);

  const repostedPostIds = useMemo(() => {
    const ids = new Set<string>();
    reposts.forEach((rp) => ids.add(rp.postId));
    return ids;
  }, [reposts]);

  const privacyActiveCount = useMemo(
    () => Object.values(privacy).filter(Boolean).length,
    [privacy]
  );

  const unreadWhispersCount = useMemo(
    () => whispers.reduce((sum, thread) => sum + thread.unreadCount, 0),
    [whispers]
  );

  const unreadNotificationsCount = useMemo(
    () =>
      notifications.filter((item) => !item.isRead).length +
      followRequests.length,
    [notifications, followRequests]
  );

  const followerIdsSet = useMemo(
    () => new Set(followersList.map((f) => f.id)),
    [followersList]
  );

  const handleTogglePlaySong = useCallback((songKey: string) => {
    setPlayingSongKey((prev) => (prev === songKey ? null : songKey));
  }, []);

  const handleOpenStory = useCallback((storyId: string) => {
    setStories((prev) =>
      prev.map((s) => (s.id === storyId ? {...s, viewed: true} : s))
    );
    setActiveArchivedStoryId(null);
    setActiveStoryId(storyId);
  }, []);

  const handleOpenArchivedStory = useCallback((storyId: string) => {
    setActiveStoryId(null);
    setActiveArchivedStoryId(storyId);
  }, []);

  const handleReshareArchivedStory = useCallback(
    (storyId: string) => {
      const target = archivedStoriesRef.current.find((s) => s.id === storyId);
      if (!target) return;
      const reshared: Story = {
        ...target,
        id: `s-reshare-${Date.now()}`,
        createdAt: Date.now(),
        timeAgo: 'الآن',
        viewed: false,
        archivedAt: undefined,
      };
      setStories((prev) => [reshared, ...prev]);
      setActiveArchivedStoryId(null);
      showToast('تمت إعادة نشر القصة لمدة ٢٤ ساعة');
    },
    [showToast]
  );

  const handleDeleteArchivedStory = useCallback(
    (storyId: string) => {
      setArchivedStories((prev) => prev.filter((s) => s.id !== storyId));
      setActiveArchivedStoryId((prev) => (prev === storyId ? null : prev));
      showToast('تم حذف القصة من الأرشيف');
    },
    [showToast]
  );

  const handleAddStorySticker = (storyId: string, preset: StickerPreset) => {
    const slots = [
      {x: 20, y: 26},
      {x: 80, y: 26},
      {x: 22, y: 70},
      {x: 78, y: 70},
    ];
    setStories((prev) =>
      prev.map((s) => {
        if (s.id !== storyId) return s;
        const current = s.stickers || [];
        const slot = slots[current.length % slots.length];
        const newSticker: PlacedSticker = {
          id: `st-view-${Date.now()}`,
          emoji: preset.emoji,
          label: preset.label,
          x: slot.x,
          y: slot.y,
        };
        return {...s, stickers: [...current.slice(-5), newSticker]};
      })
    );
  };

  const handleToggleLike = useCallback((postId: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const nextLiked = !post.isLiked;
        return {
          ...post,
          isLiked: nextLiked,
          likes: nextLiked ? post.likes + 1 : Math.max(0, post.likes - 1),
        };
      })
    );
  }, []);

  const applyPollVote = (poll: PollData, optionId: string): PollData => {
    const prevVotedId = poll.votedOptionId;
    if (prevVotedId === optionId) return poll;

    return {
      ...poll,
      votedOptionId: optionId,
      options: poll.options.map((opt) => {
        if (opt.id === optionId) {
          return {...opt, votes: opt.votes + 1};
        }
        if (prevVotedId && opt.id === prevVotedId) {
          return {...opt, votes: Math.max(0, opt.votes - 1)};
        }
        return opt;
      }),
    };
  };

  const handleVotePostPoll = useCallback(
    (postId: string, optionId: string) => {
      let firstVote = false;
      setPosts((prev) =>
        prev.map((post) => {
          if (post.id !== postId || !post.poll) return post;
          if (!post.poll.votedOptionId) firstVote = true;
          return {...post, poll: applyPollVote(post.poll, optionId)};
        })
      );
      if (firstVote) showToast('تم تسجيل تصويتكِ');
    },
    [showToast]
  );

  const handleVoteStoryPoll = (storyId: string, optionId: string) => {
    let firstVote = false;
    setStories((prev) =>
      prev.map((story) => {
        if (story.id !== storyId || !story.poll) return story;
        if (!story.poll.votedOptionId) firstVote = true;
        return {...story, poll: applyPollVote(story.poll, optionId)};
      })
    );
    if (firstVote) showToast('تم تسجيل تصويتكِ في القصة');
  };

  const handleAddComment = (
    postId: string,
    text: string,
    replyToCommentId?: string,
    voiceNote?: VoiceNotePayload
  ) => {
    const newCommentEntry = {
      id: `cm-${Date.now()}`,
      creatorName: userProfile.name,
      creatorAvatar: userProfile.avatar,
      text,
      timeAgo: 'الآن',
      likesCount: 0,
      isLiked: false,
      voiceNote,
    };

    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        if (!replyToCommentId) {
          return {
            ...post,
            comments: [...post.comments, newCommentEntry],
          };
        }
        return {
          ...post,
          comments: post.comments.map((comment) => {
            if (comment.id !== replyToCommentId) return comment;
            return {
              ...comment,
              replies: [...(comment.replies || []), newCommentEntry],
            };
          }),
        };
      })
    );
    void postCommentService(postId, text, replyToCommentId, voiceNote);
    showToast(
      voiceNote
        ? replyToCommentId
          ? 'تمت إضافة ردكِ الصوتي'
          : 'تمت إضافة تعليقكِ الصوتي'
        : replyToCommentId
          ? 'تمت إضافة ردكِ'
          : 'تمت إضافة تعليقكِ'
    );
  };

  const handleToggleCommentLike = useCallback(
    (postId: string, commentId: string) => {
      setPosts((prev) =>
        prev.map((post) => {
          if (post.id !== postId) return post;
          return {
            ...post,
            comments: post.comments.map((comment) => {
              if (comment.id === commentId) {
                const nextLiked = !comment.isLiked;
                return {
                  ...comment,
                  isLiked: nextLiked,
                  likesCount: nextLiked
                    ? comment.likesCount + 1
                    : Math.max(0, comment.likesCount - 1),
                };
              }
              if (comment.replies?.some((r) => r.id === commentId)) {
                return {
                  ...comment,
                  replies: comment.replies.map((reply) => {
                    if (reply.id !== commentId) return reply;
                    const nextLiked = !reply.isLiked;
                    return {
                      ...reply,
                      isLiked: nextLiked,
                      likesCount: nextLiked
                        ? reply.likesCount + 1
                        : Math.max(0, reply.likesCount - 1),
                    };
                  }),
                };
              }
              return comment;
            }),
          };
        })
      );
    },
    []
  );

  const handleAddStoryComment = useCallback(
    (storyId: string, text: string) => {
      setStories((prev) =>
        prev.map((story) => {
          if (story.id !== storyId) return story;
          const nextComment = {
            id: `scm-${Date.now()}`,
            creatorName: userProfile.name,
            creatorAvatar: userProfile.avatar,
            text,
            timeAgo: 'الآن',
            likesCount: 0,
            isLiked: false,
          };
          return {
            ...story,
            comments: [...(story.comments || []), nextComment],
          };
        })
      );
      showToast('تمت إضافة تعليقكِ على القصة');
    },
    [showToast]
  );

  const handleToggleStoryCommentLike = useCallback(
    (storyId: string, commentId: string) => {
      setStories((prev) =>
        prev.map((story) => {
          if (story.id !== storyId) return story;
          return {
            ...story,
            comments: (story.comments || []).map((comment) => {
              if (comment.id !== commentId) return comment;
              const nextLiked = !comment.isLiked;
              return {
                ...comment,
                isLiked: nextLiked,
                likesCount: nextLiked
                  ? comment.likesCount + 1
                  : Math.max(0, comment.likesCount - 1),
              };
            }),
          };
        })
      );
    },
    []
  );

  const handleToggleStoryAudience = useCallback(
    (storyId: string) => {
      let becameCloseFriends = false;
      setStories((prev) =>
        prev.map((story) => {
          if (story.id !== storyId) return story;
          becameCloseFriends = !story.isCloseCircle;
          return {
            ...story,
            isCloseCircle: becameCloseFriends,
            audience: becameCloseFriends ? 'close_friends' : 'followers',
          };
        })
      );
      showToast(
        becameCloseFriends
          ? 'تم تخصيص القصة للأصدقاء المفضلين'
          : 'أصبحت القصة متاحة لجميع المتابعين'
      );
    },
    [showToast]
  );

  const handleToggleCloseFriend = useCallback((creatorId: string) => {
    setCloseFriendIds((prev) =>
      prev.includes(creatorId)
        ? prev.filter((id) => id !== creatorId)
        : [...prev, creatorId]
    );
  }, []);

  const handleToggleCommentScope = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const nextScope = post.commentScope === 'all' ? 'circle' : 'all';
        showToast(
          nextScope === 'circle'
            ? 'التعليقات مقتصرة على الدائرة المقربة'
            : 'التعليقات متاحة للجميع'
        );
        return {...post, commentScope: nextScope};
      })
    );
  };

  const handleConfirmRepost = (postId: string, note: string) => {
    const alreadyReposted = reposts.some((r) => r.postId === postId);
    if (alreadyReposted) {
      setReposts((prev) =>
        prev.map((r) =>
          r.postId === postId ? {...r, note: note || undefined} : r
        )
      );
      showToast('تم تحديث ملاحظة إعادة النشر');
      return;
    }

    const newRepost: RepostItem = {
      id: `rp-${Date.now()}`,
      postId,
      note: note || undefined,
      repostedAt: 'الآن',
    };
    setReposts((prev) => [newRepost, ...prev]);
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? {...p, repostsCount: p.repostsCount + 1} : p
      )
    );
    showToast('تمت إعادة النشر في ملفكِ الشخصي');
  };

  const handleRemoveRepost = (postId: string) => {
    setReposts((prev) => prev.filter((r) => r.postId !== postId));
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {...p, repostsCount: Math.max(0, p.repostsCount - 1)}
          : p
      )
    );
    showToast('تمت إزالة إعادة النشر');
  };

  const handleOpenSaveDrawer = useCallback((postId: string) => {
    setDrawerTargetPostId(postId);
    setDrawerMode('save');
  }, []);

  const handleOpenCreate = useCallback((kind: 'post' | 'story' = 'post') => {
    setCreateInitialKind(kind);
    setDrawerTargetPostId(null);
    setDrawerMode('create');
  }, []);

  const handleToggleSaveToBoard = (boardId: string, postId: string) => {
    const targetBoard = moodboards.find((b) => b.id === boardId);
    const alreadyExists = targetBoard?.postIds.includes(postId) ?? false;

    setMoodboards((prev) =>
      prev.map((board) => {
        if (board.id !== boardId) return board;
        const exists = board.postIds.includes(postId);
        const nextIds = exists
          ? board.postIds.filter((id) => id !== postId)
          : [postId, ...board.postIds];
        showToast(
          exists
            ? `تمت الإزالة من «${board.title}»`
            : `تم الحفظ في «${board.title}»`
        );
        return {...board, postIds: nextIds};
      })
    );

    if (!alreadyExists) {
      setSavePulseMap((prev) => ({
        ...prev,
        [postId]: (prev[postId] || 0) + 1,
      }));
    }
  };

  const handleCreateBoardAndSave = (
    title: string,
    visibility: 'private' | 'shared',
    postId?: string
  ) => {
    const targetPost = posts.find((p) => p.id === postId);
    const newBoard: Moodboard = {
      id: `mb-${Date.now()}`,
      title,
      description:
        visibility === 'private'
          ? 'لوحة إلهام خاصة بكِ.'
          : 'لوحة مشتركة مع دائرتكِ المقربة.',
      visibility,
      postIds: postId ? [postId] : [],
      coverImage: targetPost?.image || moodboards[0]?.coverImage || '',
    };
    setMoodboards((prev) => [newBoard, ...prev]);
    if (postId) {
      setSavePulseMap((prev) => ({
        ...prev,
        [postId]: (prev[postId] || 0) + 1,
      }));
    }
    showToast(`تم إنشاء لوحة «${title}»`);
  };

  const handleToggleBoardVisibility = (boardId: string) => {
    setMoodboards((prev) =>
      prev.map((b) => {
        if (b.id !== boardId) return b;
        const nextVis = b.visibility === 'private' ? 'shared' : 'private';
        showToast(
          nextVis === 'private'
            ? `أصبحت «${b.title}» خاصة بكِ فقط`
            : `أصبحت «${b.title}» مشتركة مع الدائرة`
        );
        return {...b, visibility: nextVis};
      })
    );
  };

  const handleRemovePostFromBoard = (boardId: string, postId: string) => {
    setMoodboards((prev) =>
      prev.map((b) =>
        b.id === boardId
          ? {...b, postIds: b.postIds.filter((id) => id !== postId)}
          : b
      )
    );
    showToast('تمت إزالة العنصر من اللوحة');
  };

  const handleTogglePrivacySetting = (key: keyof PrivacySettings) => {
    setPrivacy((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handlePublishContent = (payload: {
    kind: 'post' | 'story';
    mediaType: 'photo' | 'video' | 'quote';
    caption: string;
    category: Category;
    image: string;
    isCloseCircleOnly: boolean;
    stickers?: PlacedSticker[];
    song?: SongTrack;
    poll?: PollData;
  }) => {
    const creator = {
      id: 'c-layla',
      name: userProfile.name,
      handle: userProfile.handle,
      avatar: userProfile.avatar,
      isOnline: userProfile.isOnline,
    };

    if (payload.kind === 'story') {
      const newStory: Story = {
        id: `s-${Date.now()}`,
        creator,
        image: payload.image,
        caption: payload.caption,
        timeAgo: 'الآن',
        createdAt: Date.now(),
        isCloseCircle: payload.isCloseCircleOnly,
        audience: payload.isCloseCircleOnly ? 'close_friends' : 'followers',
        viewed: false,
        stickers: payload.stickers,
        song: payload.song,
        poll: payload.poll,
        comments: [],
      };
      setStories((prev) => [newStory, ...prev]);
      setActiveTab('discover');
      setDrawerMode(null);
      showToast(
        payload.isCloseCircleOnly
          ? 'تم نشر قصتكِ للأصدقاء المفضلين'
          : 'تم نشر قصتكِ الجديدة'
      );
      return;
    }

    const newPost: Post = {
      id: `p-${Date.now()}`,
      creator,
      mediaType: payload.mediaType,
      image: payload.mediaType === 'quote' ? undefined : payload.image,
      quoteText: payload.mediaType === 'quote' ? payload.caption : undefined,
      quoteAuthor:
        payload.mediaType === 'quote' ? userProfile.name : undefined,
      caption:
        payload.mediaType === 'quote' ? 'مشاركة ملهمة من مفكرتي' : payload.caption,
      category: payload.category,
      timeAgo: 'الآن',
      likes: 1,
      isLiked: true,
      isCloseCircleOnly: payload.isCloseCircleOnly,
      durationLabel: payload.mediaType === 'video' ? '0:15' : undefined,
      stickers: payload.stickers,
      song: payload.song,
      comments: [],
      commentScope: payload.isCloseCircleOnly ? 'circle' : 'all',
      repostsCount: 0,
      poll: payload.poll,
    };

    setPosts((prev) => [newPost, ...prev]);
    setActiveTab('discover');
    setDrawerMode(null);
    showToast('تمت إضافة منشوركِ إلى الاستكشاف');
  };

  const markThreadOutgoingMessagesSeen = useCallback((threadId: string) => {
    setWhispers((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        const hasUnseenMine = t.messages.some(
          (m) => m.senderId === 'me' && !m.seen
        );
        if (!hasUnseenMine) return t;
        return {
          ...t,
          messages: t.messages.map((m) =>
            m.senderId === 'me' ? {...m, seen: true} : m
          ),
        };
      })
    );
  }, []);

  const handleSelectWhisperThread = useCallback(
    (threadId: string | null) => {
      setActiveWhisperThreadId(threadId);
      if (threadId) {
        setWhispers((prev) =>
          prev.map((t) => (t.id === threadId ? {...t, unreadCount: 0} : t))
        );
        window.setTimeout(() => {
          markThreadOutgoingMessagesSeen(threadId);
        }, 550);
      }
    },
    [markThreadOutgoingMessagesSeen]
  );

  const handleOpenWhispers = useCallback(() => {
    setActiveWhisperThreadId(null);
    setIsWhispersOpen(true);
  }, []);

  const handleOpenWhisperWithCreator = useCallback(
    (creator: Creator) => {
      if (creator.id === 'c-layla') {
        handleOpenWhispers();
        return;
      }
      const existing = whispersRef.current.find(
        (t) => t.creator.id === creator.id
      );
      if (existing) {
        handleSelectWhisperThread(existing.id);
        setIsWhispersOpen(true);
        return;
      }
      const newThread: WhisperThread = {
        id: `w-${creator.id}`,
        creator,
        isCloseCircle: true,
        unreadCount: 0,
        lastTimestamp: 'الآن',
        messages: [],
      };
      setWhispers((prev) => [newThread, ...prev]);
      setActiveWhisperThreadId(newThread.id);
      setIsWhispersOpen(true);
    },
    [handleOpenWhispers, handleSelectWhisperThread]
  );

  const triggerSimulatedReply = (threadId: string) => {
    const replies = [
      'أحسست بلطف كلماتكِ 💜 يسعدني جداً حديثكِ!',
      'فكرة رائعة ✨ نعتمدها قريباً إن شاء الله',
      'تماماً! ذوقكِ دائماً يلهمني 🌙',
    ];
    window.setTimeout(() => {
      markThreadOutgoingMessagesSeen(threadId);
      setTypingThreadId(threadId);
    }, 450);

    window.setTimeout(() => {
      const replyText = replies[Math.floor(Math.random() * replies.length)];
      setWhispers((prev) =>
        prev.map((t) => {
          if (t.id !== threadId) return t;
          return {
            ...t,
            lastTimestamp: 'الآن',
            messages: [
              ...t.messages.map((m) =>
                m.senderId === 'me' ? {...m, seen: true} : m
              ),
              {
                id: `m-reply-${Date.now()}`,
                senderId: t.creator.id,
                text: replyText,
                timestamp: 'الآن',
              },
            ],
          };
        })
      );
      setTypingThreadId((curr) => (curr === threadId ? null : curr));
    }, 1550);
  };

  const handleSendWhisperMessage = (
    threadId: string,
    text: string,
    isQuickWhisper?: boolean,
    replyTo?: WhisperMessage['replyTo'],
    instantPhoto?: InstantPhotoPayload,
    voiceNote?: VoiceNotePayload
  ) => {
    const nowLabel = 'الآن';
    const newMsgId = `m-${Date.now()}`;
    setWhispers((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadCount: 0,
              lastTimestamp: nowLabel,
              messages: [
                ...t.messages,
                {
                  id: newMsgId,
                  senderId: 'me',
                  text,
                  timestamp: nowLabel,
                  isQuickWhisper,
                  seen: false,
                  instantPhoto,
                  voiceNote,
                  replyTo,
                },
              ],
            }
          : t
      )
    );
    void sendMessageService({
      threadId,
      text,
      isQuickWhisper,
      replyTo,
      instantPhoto,
      voiceNote,
    });
    triggerSimulatedReply(threadId);
  };

  const handleViewInstantPhoto = (threadId: string, messageId: string) => {
    setWhispers((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          messages: t.messages.map((m) => {
            if (m.id !== messageId || !m.instantPhoto) return m;
            return {
              ...m,
              instantPhoto: {
                ...m.instantPhoto,
                viewsCount: Math.min(
                  m.instantPhoto.maxViews,
                  m.instantPhoto.viewsCount + 1
                ),
              },
            };
          }),
        };
      })
    );
  };

  const handleChangeThreadTheme = (threadId: string, themeId: ChatThemeId) => {
    setWhispers((prev) =>
      prev.map((t) => (t.id === threadId ? {...t, themeId} : t))
    );
    showToast('تم تحديث سمة المحادثة');
  };

  const handleChangeThreadWallpaper = (
    threadId: string,
    wallpaperId: ChatWallpaperId
  ) => {
    setWhispers((prev) =>
      prev.map((t) => (t.id === threadId ? {...t, wallpaperId} : t))
    );
    showToast('تم تغيير خلفية الدردشة');
  };

  const handleSaveThreadNicknames = (
    threadId: string,
    recipientNickname: string,
    myNickname: string
  ) => {
    setWhispers((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              recipientNickname: recipientNickname || undefined,
              myNickname: myNickname || undefined,
            }
          : t
      )
    );
    showToast(
      recipientNickname || myNickname
        ? 'تم حفظ الأسماء المستعارة'
        : 'تمت استعادة الأسماء الأصلية'
    );
  };

  const handleToggleMessageReaction = (
    threadId: string,
    messageId: string,
    emoji: string
  ) => {
    setWhispers((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          messages: t.messages.map((m) => {
            if (m.id !== messageId) return m;
            const current = m.reactions || [];
            const exists = current.includes(emoji);
            return {
              ...m,
              reactions: exists
                ? current.filter((e) => e !== emoji)
                : [...current, emoji],
            };
          }),
        };
      })
    );
  };

  const handleTogglePinThread = (threadId: string) => {
    setWhispers((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        const nextPinned = !t.isPinned;
        showToast(nextPinned ? 'تم تثبيت المحادثة' : 'تم إلغاء التثبيت');
        return {...t, isPinned: nextPinned};
      })
    );
  };

  const handleToggleUnreadThread = (threadId: string) => {
    setWhispers((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {...t, unreadCount: t.unreadCount > 0 ? 0 : 1};
      })
    );
  };

  const handleUpdateMyNote = (
    text: string,
    moodTag?: string,
    song?: SongTrack
  ) => {
    setWhisperNotes((prev) =>
      prev.map((note) =>
        note.isMine
          ? {
              ...note,
              text,
              moodTag,
              song,
              updatedAt: 'الآن',
            }
          : note
      )
    );
    showToast(text ? 'تم تحديث ملاحظتكِ للدائرة' : 'تم مسح ملاحظتكِ');
  };

  const handleReplyToNote = (note: WhisperNote, replyText: string) => {
    const existing = whispers.find((t) => t.creator.id === note.creator.id);
    const targetThreadId = existing ? existing.id : `w-${note.creator.id}`;
    const newMsg: WhisperMessage = {
      id: `m-note-${Date.now()}`,
      senderId: 'me',
      text: replyText,
      timestamp: 'الآن',
      replyTo: {
        id: note.id,
        senderName: note.creator.name,
        text: note.text,
        isNote: true,
      },
    };

    if (existing) {
      setWhispers((prev) =>
        prev.map((t) =>
          t.id === existing.id
            ? {
                ...t,
                unreadCount: 0,
                lastTimestamp: 'الآن',
                messages: [...t.messages, newMsg],
              }
            : t
        )
      );
    } else {
      const newThread: WhisperThread = {
        id: targetThreadId,
        creator: note.creator,
        isCloseCircle: true,
        unreadCount: 0,
        lastTimestamp: 'الآن',
        messages: [newMsg],
      };
      setWhispers((prev) => [newThread, ...prev]);
    }

    setActiveWhisperThreadId(targetThreadId);
    setIsWhispersOpen(true);
    triggerSimulatedReply(targetThreadId);
  };

  const handleSendStoryWhisper = (creator: Creator, text: string) => {
    if (creator.id === 'c-layla') return;
    const nowLabel = 'الآن';
    const msg = {
      id: `m-story-${Date.now()}`,
      senderId: 'me' as const,
      text: `رد على قصتكِ: ${text}`,
      timestamp: nowLabel,
      isQuickWhisper: true,
    };
    setWhispers((prev) => {
      const exists = prev.find((t) => t.creator.id === creator.id);
      if (exists) {
        return prev.map((t) =>
          t.id === exists.id
            ? {
                ...t,
                lastTimestamp: nowLabel,
                messages: [...t.messages, msg],
              }
            : t
        );
      }
      return [
        {
          id: `w-${creator.id}`,
          creator,
          isCloseCircle: true,
          unreadCount: 0,
          lastTimestamp: nowLabel,
          messages: [msg],
        },
        ...prev,
      ];
    });
  };

  const handleSelectTab = useCallback((tab: AppTab) => {
    setActiveTab(tab);
    if (tab !== 'moodboards') setSelectedBoardId(null);
  }, []);

  const handleOpenCreateStory = useCallback(
    () => handleOpenCreate('story'),
    [handleOpenCreate]
  );

  const handleOpenCreatePost = useCallback(
    () => handleOpenCreate('post'),
    [handleOpenCreate]
  );

  const handleOpenPrivacyDrawer = useCallback(
    () => setDrawerMode('privacy'),
    []
  );

  const handleOpenFilms = useCallback(() => setActiveTab('films'), []);

  const handleToggleFollow = useCallback(
    (creator: Creator) => {
      if (creator.id === 'c-layla') return;
      const current = followMapRef.current[creator.id] || 'none';
      const firstName = creator.name.split(' ')[0];

      void toggleFollowService(creator);

      if (current === 'following') {
        setFollowMap((prev) => ({...prev, [creator.id]: 'none'}));
        setUserProfile((prev) => ({
          ...prev,
          following: Math.max(0, prev.following - 1),
        }));
        showToast(`تم إلغاء متابعة ${firstName}`);
        return;
      }

      if (current === 'requested') {
        setFollowMap((prev) => ({...prev, [creator.id]: 'none'}));
        showToast(`تم إلغاء طلب المتابعة لـ ${firstName}`);
        return;
      }

      if (creator.isPrivate) {
        setFollowMap((prev) => ({...prev, [creator.id]: 'requested'}));
        showToast(`تم إرسال طلب متابعة إلى ${firstName}`);
        return;
      }

      setFollowMap((prev) => ({...prev, [creator.id]: 'following'}));
      setUserProfile((prev) => ({
        ...prev,
        following: prev.following + 1,
      }));
      showToast(`أصبحتِ تتابعين ${firstName}`);
    },
    [showToast]
  );

  const handleOpenCreatorProfile = useCallback((creator: Creator) => {
    if (creator.id === 'c-layla') {
      setActiveTab('profile');
      return;
    }
    setActiveCreatorProfile(creator);
  }, []);

  const handleChangeAccountVisibility = useCallback(
    (visibility: AccountVisibility) => {
      setUserProfile((prev) => {
        if (prev.accountVisibility === visibility) return prev;
        return {...prev, accountVisibility: visibility};
      });
      showToast(
        visibility === 'private'
          ? 'أصبح حسابكِ خاصاً — يتطلب موافقة للمتابعات الجديدة'
          : 'أصبح حسابكِ عاماً للمتابِعات'
      );
    },
    [showToast]
  );

  const handleApproveFollowRequest = useCallback(
    (requestId: string) => {
      const req = followRequests.find((r) => r.id === requestId);
      setFollowRequests((prev) => prev.filter((r) => r.id !== requestId));
      void respondToFollowRequestService(requestId, 'approve');
      if (!req) return;

      setFollowersList((prev) => {
        if (prev.some((f) => f.id === req.creator.id)) return prev;
        return [req.creator, ...prev];
      });
      setUserProfile((prev) => ({
        ...prev,
        followers: prev.followers + 1,
      }));
      setNotifications((prev) => [
        {
          id: `ntf-accepted-${Date.now()}`,
          category: 'follow',
          actor: req.creator,
          message: 'تم قبول طلب متابعتها وأصبحت من متابِعاتكِ',
          timeAgo: 'الآن',
          isRead: true,
        },
        ...prev,
      ]);
      showToast(`تم قبول طلب متابعة ${req.creator.name}`);
    },
    [followRequests, showToast]
  );

  const handleDeclineFollowRequest = useCallback(
    (requestId: string) => {
      setFollowRequests((prev) => prev.filter((r) => r.id !== requestId));
      void respondToFollowRequestService(requestId, 'decline');
      showToast('تمت إزالة طلب المتابعة');
    },
    [showToast]
  );

  const handleOpenNotifications = useCallback(
    () => setIsNotificationsOpen(true),
    []
  );

  const handleMarkAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({...n, isRead: true})));
    showToast('تم تحديد جميع الإشعارات كمقروءة');
  }, [showToast]);

  const handleSelectNotification = useCallback(
    (notification: AppNotification) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notification.id ? {...n, isRead: true} : n))
      );
      setIsNotificationsOpen(false);

      if (notification.category === 'whisper') {
        handleOpenWhisperWithCreator(notification.actor);
        return;
      }
      if (notification.category === 'comment_like' && notification.postId) {
        setCommentsTargetPostId(notification.postId);
        return;
      }
      if (
        (notification.category === 'like' ||
          notification.category === 'repost') &&
        notification.postId
      ) {
        handleOpenSaveDrawer(notification.postId);
        return;
      }
      if (notification.category === 'follow') {
        handleOpenCreatorProfile(notification.actor);
      }
    },
    [
      handleOpenCreatorProfile,
      handleOpenSaveDrawer,
      handleOpenWhisperWithCreator,
    ]
  );

  const handleUpdateBioAndLinks = useCallback(
    (bio: string, links: ProfileLink[]) => {
      setUserProfile((prev) => ({
        ...prev,
        bio,
        links,
      }));
      showToast('تم تحديث السيرة الذاتية والروابط');
    },
    [showToast]
  );

  const suggestedCreators = useMemo(
    () => Object.values(creatorsMap).filter((c) => c.id !== 'c-layla'),
    [creatorsMap]
  );

  const drawerTargetPost = useMemo(
    () => posts.find((p) => p.id === drawerTargetPostId) || null,
    [posts, drawerTargetPostId]
  );
  const commentsTargetPost = useMemo(
    () => posts.find((p) => p.id === commentsTargetPostId) || null,
    [posts, commentsTargetPostId]
  );
  const existingRepostForTarget = useMemo(
    () =>
      repostTargetPost
        ? reposts.find((r) => r.postId === repostTargetPost.id) || null
        : null,
    [repostTargetPost, reposts]
  );

  return (
    <div className="lunora-aura-bg min-h-screen text-[#F8F6FC]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenPrivacy={handleOpenPrivacyDrawer}
        privacyActiveCount={privacyActiveCount}
        onOpenWhispers={handleOpenWhispers}
        unreadWhispersCount={unreadWhispersCount}
        onOpenNotifications={handleOpenNotifications}
        unreadNotificationsCount={unreadNotificationsCount}
      />

      <main className="mx-auto w-full max-w-6xl pb-28 pt-4 md:px-6 md:pb-28 md:pt-6">
        {activeTab === 'discover' && (
          <DiscoverView
            currentUser={userProfile}
            stories={stories}
            posts={posts}
            savedPostIds={savedPostIds}
            repostedPostIds={repostedPostIds}
            savePulseMap={savePulseMap}
            playingSongKey={playingSongKey}
            followMap={followMap}
            onTogglePlaySong={handleTogglePlaySong}
            onAddStory={handleOpenCreateStory}
            onOpenStory={handleOpenStory}
            onToggleLike={handleToggleLike}
            onOpenComments={setCommentsTargetPostId}
            onOpenRepost={setRepostTargetPost}
            onOpenSaveDrawer={handleOpenSaveDrawer}
            onWhisperCreator={handleOpenWhisperWithCreator}
            onSharePost={setShareTargetPost}
            onVotePostPoll={handleVotePostPoll}
            onOpenFilms={handleOpenFilms}
            onToggleFollow={handleToggleFollow}
            onOpenCreatorProfile={handleOpenCreatorProfile}
          />
        )}

        <Suspense
          fallback={
            <div className="flex min-h-[45vh] items-center justify-center">
              <span className="h-7 w-7 animate-spin rounded-full border-2 border-[#C4B5FD]/30 border-t-[#F5C2E7]" />
            </div>
          }
        >
          {activeTab === 'films' && (
            <FilmsView
              posts={posts}
              savedPostIds={savedPostIds}
              repostedPostIds={repostedPostIds}
              savePulseMap={savePulseMap}
              playingSongKey={playingSongKey}
              followMap={followMap}
              onTogglePlaySong={handleTogglePlaySong}
              onToggleLike={handleToggleLike}
              onOpenComments={setCommentsTargetPostId}
              onOpenRepost={setRepostTargetPost}
              onOpenSaveDrawer={handleOpenSaveDrawer}
              onWhisperCreator={handleOpenWhisperWithCreator}
              onSharePost={setShareTargetPost}
              onCreateFilm={handleOpenCreatePost}
              onToggleFollow={handleToggleFollow}
              onOpenCreatorProfile={handleOpenCreatorProfile}
            />
          )}

          {activeTab === 'search' && (
            <SearchView
              posts={posts}
              creators={suggestedCreators}
              followMap={followMap}
              savedPostIds={savedPostIds}
              savePulseMap={savePulseMap}
              onToggleLike={handleToggleLike}
              onOpenSaveDrawer={handleOpenSaveDrawer}
              onToggleFollow={handleToggleFollow}
              onOpenCreatorProfile={handleOpenCreatorProfile}
            />
          )}

          {activeTab === 'moodboards' && (
            <MoodboardsView
              moodboards={moodboards}
              posts={posts}
              selectedBoardId={selectedBoardId}
              onSelectBoard={setSelectedBoardId}
              onToggleBoardVisibility={handleToggleBoardVisibility}
              onRemovePostFromBoard={handleRemovePostFromBoard}
              onCreateBoard={(title, vis) =>
                handleCreateBoardAndSave(title, vis)
              }
              onOpenPrivacy={handleOpenPrivacyDrawer}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              user={userProfile}
              posts={posts}
              moodboards={moodboards}
              reposts={reposts}
              archivedStories={archivedStories}
              privacy={privacy}
              followRequests={followRequests}
              unreadWhispersCount={unreadWhispersCount}
              unreadNotificationsCount={unreadNotificationsCount}
              onOpenPrivacy={handleOpenPrivacyDrawer}
              onOpenWhispers={handleOpenWhispers}
              onOpenNotifications={handleOpenNotifications}
              onUpdateBioAndLinks={handleUpdateBioAndLinks}
              onSelectMoodboard={(boardId) => {
                setSelectedBoardId(boardId);
                setActiveTab('moodboards');
              }}
              onOpenSaveDrawer={handleOpenSaveDrawer}
              onRemoveRepost={handleRemoveRepost}
              onOpenArchivedStory={handleOpenArchivedStory}
              onReshareArchivedStory={handleReshareArchivedStory}
              onDeleteArchivedStory={handleDeleteArchivedStory}
              onChangeAccountVisibility={handleChangeAccountVisibility}
              onApproveFollowRequest={handleApproveFollowRequest}
              onDeclineFollowRequest={handleDeclineFollowRequest}
            />
          )}
        </Suspense>
      </main>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-24"
        >
          <div className="glass-dock rounded-2xl border border-[#F5C2E7]/35 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
            {toastMessage}
          </div>
        </div>
      )}

      <BottomDock
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenCreate={handleOpenCreatePost}
      />

      <Suspense fallback={null}>
        {Boolean(activeStoryId || activeArchivedStoryId) && (
          <StoryViewerModal
            stories={activeArchivedStoryId ? archivedStories : stories}
            activeStoryId={activeArchivedStoryId || activeStoryId}
            playingSongKey={playingSongKey}
            followMap={followMap}
            isArchiveMode={Boolean(activeArchivedStoryId)}
            closeFriendsCount={closeFriendIds.length}
            onTogglePlaySong={handleTogglePlaySong}
            onClose={() => {
              setActiveStoryId(null);
              setActiveArchivedStoryId(null);
            }}
            onSelectStory={(id) =>
              activeArchivedStoryId
                ? setActiveArchivedStoryId(id)
                : handleOpenStory(id)
            }
            onSendStoryWhisper={handleSendStoryWhisper}
            onAddStorySticker={handleAddStorySticker}
            onVoteStoryPoll={handleVoteStoryPoll}
            onToggleFollow={handleToggleFollow}
            onOpenCreatorProfile={handleOpenCreatorProfile}
            onReshareArchivedStory={handleReshareArchivedStory}
            onToggleStoryAudience={handleToggleStoryAudience}
            onOpenCloseFriends={() => setIsCloseFriendsOpen(true)}
            onAddStoryComment={handleAddStoryComment}
            onToggleStoryCommentLike={handleToggleStoryCommentLike}
          />
        )}

        {Boolean(activeCreatorProfile) && (
          <CreatorProfileModal
            creator={activeCreatorProfile}
            posts={posts}
            followStatus={
              activeCreatorProfile
                ? followMap[activeCreatorProfile.id] || 'none'
                : 'none'
            }
            isFollower={
              activeCreatorProfile
                ? followerIdsSet.has(activeCreatorProfile.id)
                : false
            }
            onClose={() => setActiveCreatorProfile(null)}
            onToggleFollow={handleToggleFollow}
            onWhisperCreator={handleOpenWhisperWithCreator}
            onOpenSaveDrawer={handleOpenSaveDrawer}
          />
        )}

        {isNotificationsOpen && (
          <NotificationsDrawer
            isOpen={isNotificationsOpen}
            notifications={notifications}
            followRequests={followRequests}
            onClose={() => setIsNotificationsOpen(false)}
            onMarkAllRead={handleMarkAllNotificationsRead}
            onSelectNotification={handleSelectNotification}
            onApproveFollowRequest={handleApproveFollowRequest}
            onDeclineFollowRequest={handleDeclineFollowRequest}
            onOpenCreatorProfile={handleOpenCreatorProfile}
          />
        )}

        {isWhispersOpen && (
          <WhispersDrawer
            isOpen={isWhispersOpen}
            threads={whispers}
            notes={whisperNotes}
            activeThreadId={activeWhisperThreadId}
            typingThreadId={typingThreadId}
            onClose={() => setIsWhispersOpen(false)}
            onSelectThread={handleSelectWhisperThread}
            onSendMessage={handleSendWhisperMessage}
            onViewInstantPhoto={handleViewInstantPhoto}
            onChangeThreadTheme={handleChangeThreadTheme}
            onChangeThreadWallpaper={handleChangeThreadWallpaper}
            onSaveThreadNicknames={handleSaveThreadNicknames}
            onToggleMessageReaction={handleToggleMessageReaction}
            onTogglePinThread={handleTogglePinThread}
            onToggleUnreadThread={handleToggleUnreadThread}
            onUpdateMyNote={handleUpdateMyNote}
            onReplyToNote={handleReplyToNote}
          />
        )}

        {Boolean(commentsTargetPost) && (
          <CommentsDrawer
            post={commentsTargetPost}
            onClose={() => setCommentsTargetPostId(null)}
            onAddComment={handleAddComment}
            onToggleCommentScope={handleToggleCommentScope}
            onToggleCommentLike={handleToggleCommentLike}
          />
        )}

        {Boolean(repostTargetPost) && (
          <RepostDrawer
            key={repostTargetPost?.id || 'repost-closed'}
            post={repostTargetPost}
            existingRepost={existingRepostForTarget}
            onClose={() => setRepostTargetPost(null)}
            onConfirmRepost={handleConfirmRepost}
            onRemoveRepost={handleRemoveRepost}
          />
        )}

        {Boolean(shareTargetPost) && (
          <SharePostDrawer
            post={shareTargetPost}
            onClose={() => setShareTargetPost(null)}
            onShareViaWhisper={(sharedPost) => {
              handleOpenWhisperWithCreator(sharedPost.creator);
              showToast('يمكنكِ إرسال هذا الإلهام في الهمسات');
            }}
            onNotify={showToast}
          />
        )}

        {Boolean(drawerMode) && (
          <MoodboardPrivacyDrawer
            key={`${drawerMode}-${drawerTargetPostId}-${createInitialKind}`}
            mode={drawerMode}
            targetPost={drawerTargetPost}
            initialCreateKind={createInitialKind}
            moodboards={moodboards}
            privacy={privacy}
            accountVisibility={userProfile.accountVisibility}
            closeFriendsCount={closeFriendIds.length}
            onChangeAccountVisibility={handleChangeAccountVisibility}
            onOpenCloseFriends={() => setIsCloseFriendsOpen(true)}
            onClose={() => setDrawerMode(null)}
            onToggleSaveToBoard={handleToggleSaveToBoard}
            onCreateBoardAndSave={handleCreateBoardAndSave}
            onTogglePrivacySetting={handleTogglePrivacySetting}
            onPublishContent={handlePublishContent}
          />
        )}

        {isCloseFriendsOpen && (
          <CloseFriendsSheet
            isOpen={isCloseFriendsOpen}
            candidates={closeFriendsCandidates}
            closeFriendIds={closeFriendIds}
            onToggleCloseFriend={handleToggleCloseFriend}
            onClose={() => setIsCloseFriendsOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
}
