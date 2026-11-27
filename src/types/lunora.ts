export type Category = 'أزياء' | 'ديكور' | 'فن' | 'عناية' | 'اقتباسات';

export type AppTab = 'discover' | 'films' | 'search' | 'moodboards' | 'profile';

export type ProfileTab =
  | 'videos'
  | 'photos'
  | 'reposts'
  | 'moodboards'
  | 'archive';

export type DrawerMode = 'save' | 'privacy' | 'create' | null;

export type MediaBucket =
  | 'chat-voice-notes'
  | 'chat-instant-photos'
  | 'comment-voice-notes'
  | 'post-media'
  | 'avatars';

export interface MediaUploadResult {
  storagePath: string;
  bucket: MediaBucket;
  fileName: string;
  mimeType: string;
  size: number;
  publicUrl?: string;
}

export interface SignedMediaUrlResult {
  signedUrl: string;
  expiresAt: number;
  expiresInSeconds: number;
  isObjectUrl?: boolean;
}

export interface StickerPreset {
  id: string;
  emoji: string;
  label: string;
}

export interface PlacedSticker {
  id: string;
  emoji: string;
  label: string;
  x: number;
  y: number;
}

export interface SongTrack {
  id: string;
  title: string;
  artist: string;
  duration: string;
}

export interface VoiceNotePayload {
  id: string;
  durationSec: number;
  durationLabel: string;
  waveform: number[];
  storagePath?: string;
  bucket?: MediaBucket;
  mimeType?: string;
  audioUrl?: string;
}

export interface PostComment {
  id: string;
  creatorName: string;
  creatorAvatar: string;
  text: string;
  timeAgo: string;
  likesCount: number;
  isLiked?: boolean;
  replies?: PostComment[];
  voiceNote?: VoiceNotePayload;
}

export interface RepostItem {
  id: string;
  postId: string;
  note?: string;
  repostedAt: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface PollData {
  question: string;
  options: PollOption[];
  votedOptionId?: string;
}

export type FollowStatus = 'none' | 'following' | 'requested';

export type AccountVisibility = 'public' | 'private';

export interface Creator {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  isOnline?: boolean;
  isPrivate?: boolean;
  followersCount?: number;
  followingCount?: number;
  bio?: string;
}

export interface FollowRequestItem {
  id: string;
  creator: Creator;
  requestedAt: string;
}

export type NotificationCategory =
  | 'like'
  | 'comment_like'
  | 'follow'
  | 'whisper'
  | 'repost';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  actor: Creator;
  message: string;
  previewText?: string;
  timeAgo: string;
  isRead: boolean;
  postId?: string;
  postThumbnail?: string;
}

export type StoryAudience = 'followers' | 'close_friends';

export interface Story {
  id: string;
  creator: Creator;
  image: string;
  caption: string;
  timeAgo: string;
  isCloseCircle: boolean;
  audience?: StoryAudience;
  viewed: boolean;
  createdAt?: number;
  archivedAt?: string;
  stickers?: PlacedSticker[];
  song?: SongTrack;
  poll?: PollData;
  comments?: PostComment[];
}

export interface Post {
  id: string;
  creator: Creator;
  mediaType: 'photo' | 'video' | 'quote';
  image?: string;
  quoteText?: string;
  quoteAuthor?: string;
  caption: string;
  category: Category;
  timeAgo: string;
  likes: number;
  isLiked: boolean;
  isCloseCircleOnly?: boolean;
  durationLabel?: string;
  stickers?: PlacedSticker[];
  song?: SongTrack;
  comments: PostComment[];
  commentScope: 'all' | 'circle';
  repostsCount: number;
  poll?: PollData;
}

export interface Moodboard {
  id: string;
  title: string;
  description: string;
  visibility: 'private' | 'shared';
  postIds: string[];
  coverImage: string;
}

export interface PrivacySettings {
  commentFiltering: boolean;
  closeCircleOnly: boolean;
  hideFromPublicSearch: boolean;
  disableExternalDownloads: boolean;
}

export interface ProfileLink {
  id: string;
  label: string;
  url: string;
}

export interface UserProfile {
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  links: ProfileLink[];
  followers: number;
  following: number;
  likes: number;
  isOnline?: boolean;
  accountVisibility: AccountVisibility;
}

export interface WhisperNote {
  id: string;
  creator: Creator;
  text: string;
  moodTag?: string;
  song?: SongTrack;
  updatedAt: string;
  isMine?: boolean;
}

export type ChatThemeId =
  | 'night-violet'
  | 'soft-lavender'
  | 'rose-dusk'
  | 'midnight-berry';

export type ChatWallpaperId =
  | 'default'
  | 'nebula'
  | 'stars'
  | 'glass-mesh'
  | 'solid-dark';

export interface InstantPhotoPayload {
  id: string;
  storagePath: string;
  bucket?: MediaBucket;
  image?: string;
  caption?: string;
  viewMode: 'once' | 'replay';
  viewsCount: number;
  maxViews: number;
}

export interface WhisperMessage {
  id: string;
  senderId: 'me' | string;
  text: string;
  timestamp: string;
  isQuickWhisper?: boolean;
  seen?: boolean;
  reactions?: string[];
  instantPhoto?: InstantPhotoPayload;
  voiceNote?: VoiceNotePayload;
  replyTo?: {
    id: string;
    senderName: string;
    text: string;
    isNote?: boolean;
  };
}

export interface WhisperThread {
  id: string;
  creator: Creator;
  isCloseCircle: boolean;
  isPinned?: boolean;
  unreadCount: number;
  lastTimestamp: string;
  themeId?: ChatThemeId;
  wallpaperId?: ChatWallpaperId;
  recipientNickname?: string;
  myNickname?: string;
  messages: WhisperMessage[];
}

// Clean backend-friendly domain aliases
export type User = UserProfile;
export type Comment = PostComment;
export type ChatThread = WhisperThread;
export type Message = WhisperMessage;
export type NotificationItem = AppNotification;
