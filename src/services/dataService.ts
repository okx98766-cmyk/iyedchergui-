import {
  AppNotification,
  ChatThread,
  Comment,
  Creator,
  FollowRequestItem,
  FollowStatus,
  InstantPhotoPayload,
  MediaBucket,
  MediaUploadResult,
  Message,
  Moodboard,
  NotificationItem,
  Post,
  PostComment,
  PrivacySettings,
  RepostItem,
  SignedMediaUrlResult,
  Story,
  User,
  UserProfile,
  VoiceNotePayload,
  WhisperMessage,
  WhisperNote,
  WhisperThread,
} from '../types/lunora';
import {formatVoiceDuration, generateVoiceWaveform} from '../utils/voiceAudio';
import {
  SEED_ARCHIVED_STORIES,
  SEED_CLOSE_FRIENDS_CANDIDATES,
  SEED_CLOSE_FRIEND_IDS,
  SEED_CREATORS,
  SEED_FOLLOWERS,
  SEED_FOLLOW_REQUESTS,
  SEED_FOLLOW_STATUS,
  SEED_MOODBOARDS,
  SEED_NOTIFICATIONS,
  SEED_POSTS,
  SEED_PRIVACY,
  SEED_PRIVATE_MEDIA_ASSETS,
  SEED_REPOSTS,
  SEED_STORIES,
  SEED_USER,
  SEED_WHISPERS,
  SEED_WHISPER_NOTES,
  STORY_TTL_MS,
} from './mockSeed';

export type {
  ChatThread,
  Comment,
  Creator,
  MediaBucket,
  MediaUploadResult,
  Message,
  NotificationItem,
  Post,
  SignedMediaUrlResult,
  Story,
  User,
};

export {STORY_TTL_MS};

// Backend adapter configuration (safe mock fallback when keys are absent)
export const SUPABASE_URL: string =
  import.meta.env.VITE_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY: string =
  import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const USE_MOCK_DATA: boolean = !SUPABASE_URL || !SUPABASE_ANON_KEY;

const PRIVATE_BUCKETS = new Set<MediaBucket>([
  'chat-voice-notes',
  'chat-instant-photos',
]);

interface MockPrivateMediaRecord {
  bucket: MediaBucket;
  blob?: Blob;
  assetUrl?: string;
  mimeType: string;
  consumed?: boolean;
}

// In-memory mock store mirroring Supabase tables & private storage objects
const mockPrivateMediaStore = new Map<string, MockPrivateMediaRecord>();

Object.entries(SEED_PRIVATE_MEDIA_ASSETS).forEach(([storagePath, entry]) => {
  mockPrivateMediaStore.set(storagePath, {
    bucket: 'chat-instant-photos',
    assetUrl: entry.assetUrl,
    mimeType: entry.mimeType,
    consumed: false,
  });
});

let mockUserProfile: UserProfile = structuredClone(SEED_USER);
let mockPosts: Post[] = structuredClone(SEED_POSTS);
let mockStories: Story[] = structuredClone(SEED_STORIES);
let mockArchivedStories: Story[] = structuredClone(SEED_ARCHIVED_STORIES);
let mockThreads: WhisperThread[] = structuredClone(SEED_WHISPERS);
let mockFollowMap: Record<string, FollowStatus> = {...SEED_FOLLOW_STATUS};
let mockFollowRequests: FollowRequestItem[] = structuredClone(
  SEED_FOLLOW_REQUESTS
);
let mockFollowers: Creator[] = structuredClone(SEED_FOLLOWERS);
let mockNotifications: AppNotification[] = structuredClone(SEED_NOTIFICATIONS);

const getSupabaseHeaders = (contentType?: string): Record<string, string> => {
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  };
  if (contentType) {
    headers['Content-Type'] = contentType;
  }
  return headers;
};

const inferExtensionFromMime = (mimeType: string, bucket: MediaBucket): string => {
  if (mimeType.includes('mp4')) return 'mp4';
  if (mimeType.includes('ogg')) return 'ogg';
  if (mimeType.includes('wav')) return 'wav';
  if (mimeType.includes('png')) return 'png';
  if (mimeType.includes('webp')) return 'webp';
  if (mimeType.includes('jpeg') || mimeType.includes('jpg')) return 'jpg';
  if (bucket === 'chat-instant-photos' || bucket === 'post-media') {
    return 'jpg';
  }
  return 'webm';
};

const inferBucketFromStoragePath = (storagePath: string): MediaBucket => {
  if (storagePath.includes('/ip-') || storagePath.endsWith('.jpg') || storagePath.endsWith('.png')) {
    return 'chat-instant-photos';
  }
  if (storagePath.startsWith('comments/')) {
    return 'comment-voice-notes';
  }
  return 'chat-voice-notes';
};

export interface InitialAppData {
  userProfile: UserProfile;
  creators: Record<string, Creator>;
  posts: Post[];
  stories: Story[];
  archivedStories: Story[];
  moodboards: Moodboard[];
  reposts: RepostItem[];
  privacy: PrivacySettings;
  followMap: Record<string, FollowStatus>;
  followRequests: FollowRequestItem[];
  followers: Creator[];
  closeFriendIds: string[];
  closeFriendsCandidates: Creator[];
  notifications: AppNotification[];
  notes: WhisperNote[];
  threads: WhisperThread[];
}

export async function getInitialAppData(): Promise<InitialAppData> {
  if (USE_MOCK_DATA) {
    return {
      userProfile: structuredClone(mockUserProfile),
      creators: structuredClone(SEED_CREATORS),
      posts: structuredClone(mockPosts),
      stories: structuredClone(mockStories),
      archivedStories: structuredClone(mockArchivedStories),
      moodboards: structuredClone(SEED_MOODBOARDS),
      reposts: structuredClone(SEED_REPOSTS),
      privacy: structuredClone(SEED_PRIVACY),
      followMap: {...mockFollowMap},
      followRequests: structuredClone(mockFollowRequests),
      followers: structuredClone(mockFollowers),
      closeFriendIds: [...SEED_CLOSE_FRIEND_IDS],
      closeFriendsCandidates: structuredClone(SEED_CLOSE_FRIENDS_CANDIDATES),
      notifications: structuredClone(mockNotifications),
      notes: structuredClone(SEED_WHISPER_NOTES),
      threads: structuredClone(mockThreads),
    };
  }

  const [posts, stories, threads, notifications] = await Promise.all([
    getPosts(),
    getStories(),
    getThreads(),
    getNotifications(),
  ]);

  return {
    userProfile: structuredClone(mockUserProfile),
    creators: structuredClone(SEED_CREATORS),
    posts,
    stories,
    archivedStories: structuredClone(mockArchivedStories),
    moodboards: structuredClone(SEED_MOODBOARDS),
    reposts: structuredClone(SEED_REPOSTS),
    privacy: structuredClone(SEED_PRIVACY),
    followMap: {...mockFollowMap},
    followRequests: structuredClone(mockFollowRequests),
    followers: structuredClone(mockFollowers),
    closeFriendIds: [...SEED_CLOSE_FRIEND_IDS],
    closeFriendsCandidates: structuredClone(SEED_CLOSE_FRIENDS_CANDIDATES),
    notifications,
    notes: structuredClone(SEED_WHISPER_NOTES),
    threads,
  };
}

export async function getCloseFriendsCandidates(): Promise<Creator[]> {
  return structuredClone(SEED_CLOSE_FRIENDS_CANDIDATES);
}

export async function getPosts(): Promise<Post[]> {
  if (USE_MOCK_DATA) {
    return structuredClone(mockPosts);
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/posts?select=*`, {
    headers: getSupabaseHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load posts');
  return (await res.json()) as Post[];
}

export async function getStories(): Promise<Story[]> {
  if (USE_MOCK_DATA) {
    return structuredClone(mockStories);
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/stories?select=*`, {
    headers: getSupabaseHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load stories');
  return (await res.json()) as Story[];
}

export async function getThreads(): Promise<ChatThread[]> {
  if (USE_MOCK_DATA) {
    return structuredClone(mockThreads);
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/chat_threads?select=*`, {
    headers: getSupabaseHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load chat threads');
  return (await res.json()) as ChatThread[];
}

export async function getNotifications(): Promise<NotificationItem[]> {
  if (USE_MOCK_DATA) {
    return structuredClone(mockNotifications);
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/notifications?select=*`, {
    headers: getSupabaseHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load notifications');
  return (await res.json()) as NotificationItem[];
}

export async function getComments(postId: string): Promise<Comment[]> {
  if (USE_MOCK_DATA) {
    const found = mockPosts.find((p) => p.id === postId);
    return structuredClone(found?.comments || []);
  }
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/comments?post_id=eq.${encodeURIComponent(postId)}&select=*`,
    {headers: getSupabaseHeaders()}
  );
  if (!res.ok) throw new Error('Failed to load comments');
  return (await res.json()) as Comment[];
}

/**
 * Converts a Blob or File into an uploadable File and uploads it to the target bucket.
 * Private buckets store `storagePath` only without exposing permanent public URLs.
 */
export async function uploadMedia(
  fileOrBlob: File | Blob,
  bucket: MediaBucket,
  options?: {
    threadId?: string;
    postId?: string;
    fileId?: string;
    mimeType?: string;
  }
): Promise<MediaUploadResult> {
  const mimeType =
    options?.mimeType ||
    fileOrBlob.type ||
    (bucket === 'chat-instant-photos' || bucket === 'post-media'
      ? 'image/jpeg'
      : 'audio/webm');

  const ext = inferExtensionFromMime(mimeType, bucket);
  const fileId =
    options?.fileId ||
    `f-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const fileName =
    fileOrBlob instanceof File && fileOrBlob.name
      ? fileOrBlob.name
      : `${fileId}.${ext}`;

  const uploadableFile =
    fileOrBlob instanceof File
      ? fileOrBlob
      : new File([fileOrBlob], fileName, {type: mimeType});

  const storagePath = options?.threadId
    ? `threads/${options.threadId}/${fileId}.${ext}`
    : options?.postId
      ? `comments/${options.postId}/${fileId}.${ext}`
      : `${bucket}/${fileId}.${ext}`;

  const isPrivate = PRIVATE_BUCKETS.has(bucket);

  if (USE_MOCK_DATA) {
    mockPrivateMediaStore.set(storagePath, {
      bucket,
      blob: uploadableFile,
      mimeType,
      consumed: false,
    });

    return {
      storagePath,
      bucket,
      fileName: uploadableFile.name,
      mimeType,
      size: uploadableFile.size,
      publicUrl: isPrivate ? undefined : URL.createObjectURL(uploadableFile),
    };
  }

  const uploadRes = await fetch(
    `${SUPABASE_URL}/storage/v1/object/${bucket}/${storagePath}`,
    {
      method: 'POST',
      headers: getSupabaseHeaders(mimeType),
      body: uploadableFile,
    }
  );
  if (!uploadRes.ok) {
    throw new Error(`Upload failed for ${storagePath}`);
  }

  return {
    storagePath,
    bucket,
    fileName: uploadableFile.name,
    mimeType,
    size: uploadableFile.size,
    publicUrl: isPrivate
      ? undefined
      : `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${storagePath}`,
  };
}

export async function uploadVoiceNote(
  audioBlob: Blob | null,
  durationSec: number,
  context:
    | {scope: 'thread'; threadId: string}
    | {scope: 'comment'; postId: string},
  mimeType = 'audio/webm'
): Promise<VoiceNotePayload> {
  const id = `vn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const bucket: MediaBucket =
    context.scope === 'thread' ? 'chat-voice-notes' : 'comment-voice-notes';
  const ext = inferExtensionFromMime(mimeType, bucket);

  if (audioBlob && audioBlob.size > 0) {
    const uploaded = await uploadMedia(audioBlob, bucket, {
      threadId: context.scope === 'thread' ? context.threadId : undefined,
      postId: context.scope === 'comment' ? context.postId : undefined,
      fileId: id,
      mimeType,
    });

    return {
      id,
      durationSec,
      durationLabel: formatVoiceDuration(durationSec),
      waveform: generateVoiceWaveform(id, 20),
      storagePath: uploaded.storagePath,
      bucket,
      mimeType: uploaded.mimeType,
      audioUrl: context.scope === 'thread' ? undefined : uploaded.publicUrl,
    };
  }

  // Fallback registration when browser microphone is mocked/unavailable
  const storagePath =
    context.scope === 'thread'
      ? `threads/${context.threadId}/${id}.${ext}`
      : `comments/${context.postId}/${id}.${ext}`;

  if (USE_MOCK_DATA) {
    mockPrivateMediaStore.set(storagePath, {
      bucket,
      mimeType,
      consumed: false,
    });
  }

  return {
    id,
    durationSec,
    durationLabel: formatVoiceDuration(durationSec),
    waveform: generateVoiceWaveform(id, 20),
    storagePath,
    bucket,
    mimeType,
  };
}

export async function uploadInstantPhoto(
  threadId: string,
  fileOrAssetUrl: File | Blob | string,
  options: {caption?: string; viewMode: 'once' | 'replay'}
): Promise<InstantPhotoPayload> {
  const id = `ip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const maxViews = options.viewMode === 'once' ? 1 : 2;

  if (typeof fileOrAssetUrl !== 'string') {
    const uploaded = await uploadMedia(
      fileOrAssetUrl,
      'chat-instant-photos',
      {threadId, fileId: id}
    );
    return {
      id,
      storagePath: uploaded.storagePath,
      bucket: 'chat-instant-photos',
      caption: options.caption,
      viewMode: options.viewMode,
      viewsCount: 0,
      maxViews,
    };
  }

  const storagePath = `threads/${threadId}/${id}.jpg`;
  if (USE_MOCK_DATA) {
    mockPrivateMediaStore.set(storagePath, {
      bucket: 'chat-instant-photos',
      assetUrl: fileOrAssetUrl,
      mimeType: 'image/jpeg',
      consumed: false,
    });
  }

  return {
    id,
    storagePath,
    bucket: 'chat-instant-photos',
    caption: options.caption,
    viewMode: options.viewMode,
    viewsCount: 0,
    maxViews,
  };
}

/**
 * Resolves a short-lived signed URL for private chat voice notes and instant photos.
 * Never exposes permanent public URLs for private storage paths.
 */
export async function getSignedMediaUrl(
  storagePath: string,
  expiresInSeconds = 120
): Promise<SignedMediaUrlResult | null> {
  if (!storagePath) return null;
  const expiresAt = Date.now() + expiresInSeconds * 1000;

  if (USE_MOCK_DATA) {
    const record = mockPrivateMediaStore.get(storagePath);
    if (!record || record.consumed) {
      return null;
    }
    if (record.blob) {
      return {
        signedUrl: URL.createObjectURL(record.blob),
        expiresAt,
        expiresInSeconds,
        isObjectUrl: true,
      };
    }
    if (record.assetUrl) {
      return {
        signedUrl: record.assetUrl,
        expiresAt,
        expiresInSeconds,
        isObjectUrl: false,
      };
    }
    return null;
  }

  const bucket =
    mockPrivateMediaStore.get(storagePath)?.bucket ||
    inferBucketFromStoragePath(storagePath);

  const res = await fetch(
    `${SUPABASE_URL}/storage/v1/object/sign/${bucket}/${storagePath}`,
    {
      method: 'POST',
      headers: getSupabaseHeaders('application/json'),
      body: JSON.stringify({expiresIn: expiresInSeconds}),
    }
  );
  if (!res.ok) return null;

  const data = (await res.json()) as {signedURL?: string};
  if (!data.signedURL) return null;

  const signedUrl = data.signedURL.startsWith('http')
    ? data.signedURL
    : `${SUPABASE_URL}/storage/v1${data.signedURL}`;

  return {
    signedUrl,
    expiresAt,
    expiresInSeconds,
    isObjectUrl: false,
  };
}

/**
 * Marks an instant photo as viewed/consumed and purges private storage access
 * once maximum allowed views are reached.
 */
export async function consumeInstantPhoto(
  messageId: string,
  storagePath: string
): Promise<{
  consumed: boolean;
  viewsCount: number;
  maxViews: number;
  purged: boolean;
}> {
  if (USE_MOCK_DATA) {
    let viewsCount = 1;
    let maxViews = 1;

    mockThreads = mockThreads.map((thread) => ({
      ...thread,
      messages: thread.messages.map((msg) => {
        if (msg.id !== messageId || !msg.instantPhoto) return msg;
        const nextViews = Math.min(
          msg.instantPhoto.maxViews,
          msg.instantPhoto.viewsCount + 1
        );
        viewsCount = nextViews;
        maxViews = msg.instantPhoto.maxViews;
        return {
          ...msg,
          instantPhoto: {
            ...msg.instantPhoto,
            viewsCount: nextViews,
          },
        };
      }),
    }));

    const exhausted = viewsCount >= maxViews;
    if (exhausted && storagePath) {
      const record = mockPrivateMediaStore.get(storagePath);
      if (record) {
        mockPrivateMediaStore.set(storagePath, {
          ...record,
          blob: undefined,
          assetUrl: undefined,
          consumed: true,
        });
      }
    }

    return {
      consumed: true,
      viewsCount,
      maxViews,
      purged: exhausted,
    };
  }

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/rpc/consume_instant_photo`,
    {
      method: 'POST',
      headers: getSupabaseHeaders('application/json'),
      body: JSON.stringify({
        p_message_id: messageId,
        p_storage_path: storagePath,
      }),
    }
  );
  if (!res.ok) {
    throw new Error('Failed to consume instant photo');
  }
  return (await res.json()) as {
    consumed: boolean;
    viewsCount: number;
    maxViews: number;
    purged: boolean;
  };
}

export async function sendMessage(params: {
  threadId: string;
  text: string;
  isQuickWhisper?: boolean;
  replyTo?: WhisperMessage['replyTo'];
  instantPhoto?: InstantPhotoPayload;
  voiceNote?: VoiceNotePayload;
}): Promise<Message> {
  const newMessage: Message = {
    id: `m-${Date.now()}`,
    senderId: 'me',
    text: params.text,
    timestamp: 'الآن',
    isQuickWhisper: params.isQuickWhisper,
    seen: false,
    instantPhoto: params.instantPhoto,
    voiceNote: params.voiceNote,
    replyTo: params.replyTo,
  };

  if (USE_MOCK_DATA) {
    mockThreads = mockThreads.map((thread) =>
      thread.id === params.threadId
        ? {
            ...thread,
            unreadCount: 0,
            lastTimestamp: 'الآن',
            messages: [...thread.messages, newMessage],
          }
        : thread
    );
    return structuredClone(newMessage);
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/messages`, {
    method: 'POST',
    headers: {
      ...getSupabaseHeaders('application/json'),
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      thread_id: params.threadId,
      ...newMessage,
    }),
  });
  if (!res.ok) throw new Error('Failed to send message');
  const [inserted] = (await res.json()) as Message[];
  return inserted || newMessage;
}

export async function postComment(
  postId: string,
  text: string,
  replyToCommentId?: string,
  voiceNote?: VoiceNotePayload
): Promise<Comment> {
  const newComment: PostComment = {
    id: `cm-${Date.now()}`,
    creatorName: mockUserProfile.name,
    creatorAvatar: mockUserProfile.avatar,
    text,
    timeAgo: 'الآن',
    likesCount: 0,
    isLiked: false,
    voiceNote,
  };

  if (USE_MOCK_DATA) {
    mockPosts = mockPosts.map((post) => {
      if (post.id !== postId) return post;
      if (!replyToCommentId) {
        return {...post, comments: [...post.comments, newComment]};
      }
      return {
        ...post,
        comments: post.comments.map((comment) =>
          comment.id === replyToCommentId
            ? {...comment, replies: [...(comment.replies || []), newComment]}
            : comment
        ),
      };
    });
    return structuredClone(newComment);
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/comments`, {
    method: 'POST',
    headers: {
      ...getSupabaseHeaders('application/json'),
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      post_id: postId,
      reply_to_comment_id: replyToCommentId || null,
      ...newComment,
    }),
  });
  if (!res.ok) throw new Error('Failed to post comment');
  const [inserted] = (await res.json()) as Comment[];
  return inserted || newComment;
}

export async function toggleFollow(creator: Creator): Promise<FollowStatus> {
  const current = mockFollowMap[creator.id] || 'none';
  let nextStatus: FollowStatus = 'none';
  if (current === 'none') {
    nextStatus = creator.isPrivate ? 'requested' : 'following';
  }

  if (USE_MOCK_DATA) {
    mockFollowMap = {...mockFollowMap, [creator.id]: nextStatus};
    return nextStatus;
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/toggle_follow`, {
    method: 'POST',
    headers: getSupabaseHeaders('application/json'),
    body: JSON.stringify({p_target_creator_id: creator.id}),
  });
  if (!res.ok) throw new Error('Failed to toggle follow');
  const data = (await res.json()) as {status: FollowStatus};
  return data.status;
}

export async function respondToFollowRequest(
  requestId: string,
  action: 'approve' | 'decline'
): Promise<{approved: boolean; creator?: Creator}> {
  if (USE_MOCK_DATA) {
    const req = mockFollowRequests.find((r) => r.id === requestId);
    mockFollowRequests = mockFollowRequests.filter((r) => r.id !== requestId);
    if (action === 'approve' && req) {
      if (!mockFollowers.some((f) => f.id === req.creator.id)) {
        mockFollowers = [req.creator, ...mockFollowers];
      }
      return {approved: true, creator: structuredClone(req.creator)};
    }
    return {approved: false};
  }

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/rpc/respond_follow_request`,
    {
      method: 'POST',
      headers: getSupabaseHeaders('application/json'),
      body: JSON.stringify({p_request_id: requestId, p_action: action}),
    }
  );
  if (!res.ok) throw new Error('Failed to respond to follow request');
  return (await res.json()) as {approved: boolean; creator?: Creator};
}
