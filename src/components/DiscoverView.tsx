import React, {useMemo, useState} from 'react';
import {Film} from 'lucide-react';
import {Creator, FollowStatus, Post, Story, UserProfile} from '../types/lunora';
import {FeedCard} from './FeedCard';
import {StoriesBar} from './StoriesBar';

interface DiscoverViewProps {
  currentUser: UserProfile;
  stories: Story[];
  posts: Post[];
  savedPostIds: Set<string>;
  repostedPostIds: Set<string>;
  savePulseMap?: Record<string, number>;
  playingSongKey: string | null;
  followMap: Record<string, FollowStatus>;
  onTogglePlaySong: (songKey: string) => void;
  onAddStory: () => void;
  onOpenStory: (storyId: string) => void;
  onToggleLike: (postId: string) => void;
  onOpenComments: (postId: string) => void;
  onOpenRepost: (post: Post) => void;
  onOpenSaveDrawer: (postId: string) => void;
  onWhisperCreator: (creator: Creator) => void;
  onSharePost: (post: Post) => void;
  onVotePostPoll: (postId: string, optionId: string) => void;
  onOpenFilms: () => void;
  onToggleFollow: (creator: Creator) => void;
  onOpenCreatorProfile: (creator: Creator) => void;
}

type FeedScope = 'all' | 'circle' | 'videos';

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  currentUser,
  stories,
  posts,
  savedPostIds,
  repostedPostIds,
  savePulseMap,
  playingSongKey,
  followMap,
  onTogglePlaySong,
  onAddStory,
  onOpenStory,
  onToggleLike,
  onOpenComments,
  onOpenRepost,
  onOpenSaveDrawer,
  onWhisperCreator,
  onSharePost,
  onVotePostPoll,
  onOpenFilms,
  onToggleFollow,
  onOpenCreatorProfile,
}) => {
  const [scope, setScope] = useState<FeedScope>('all');

  const filteredPosts = useMemo(() => {
    if (scope === 'circle') {
      return posts.filter((p) => p.isCloseCircleOnly);
    }
    if (scope === 'videos') {
      return posts.filter((p) => p.mediaType === 'video');
    }
    return posts;
  }, [posts, scope]);

  const filterButtons: {id: FeedScope; label: string}[] = [
    {id: 'all', label: 'الكل'},
    {id: 'circle', label: 'الدائرة المقربة'},
    {id: 'videos', label: 'فيديوهات قصيرة'},
  ];

  return (
    <div className="flex flex-col gap-5">
      <StoriesBar
        currentUser={currentUser}
        stories={stories}
        onAddStory={onAddStory}
        onOpenStory={onOpenStory}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-0">
        <div>
          <h1 className="font-display text-lg font-semibold text-white md:text-xl">
            استكشاف الإلهام
          </h1>
          <p className="text-xs text-[#C4B5FD]/75">
            مساحة بصرية هادئة منتقاة لذوقكِ وخصوصيتكِ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenFilms}
            className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl border border-[#F5C2E7]/25 bg-[#23163E]/85 px-3 py-1.5 text-xs font-medium text-[#F5C2E7] transition-colors hover:border-[#F5C2E7]/50 hover:text-white"
          >
            <Film className="h-3.5 w-3.5" />
            <span>شاشة الأفلام</span>
          </button>

          <div
            role="tablist"
            aria-label="تصفية المحتوى"
            className="flex items-center gap-1 rounded-2xl border border-[#D4C2FC]/12 bg-[#160F26]/80 p-1"
          >
            {filterButtons.map((btn) => {
              const active = scope === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setScope(btn.id)}
                  className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] ${
                    active
                      ? 'bg-gradient-to-tr from-[#A78BFA]/25 to-[#F5C2E7]/20 text-white shadow-sm'
                      : 'text-[#C4B5FD]/70 hover:text-white'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="glass-panel mx-4 rounded-3xl p-8 text-center md:mx-0">
          <p className="text-sm text-[#E9E2FA]">
            لا توجد منشورات في هذا التصنيف حالياً.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 px-4 md:grid-cols-2 md:px-0 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <FeedCard
              key={post.id}
              post={post}
              isSaved={savedPostIds.has(post.id)}
              isReposted={repostedPostIds.has(post.id)}
              savePulseSeq={savePulseMap?.[post.id]}
              isSongPlaying={playingSongKey === `post-${post.id}`}
              followStatus={followMap[post.creator.id] || 'none'}
              onTogglePlaySong={onTogglePlaySong}
              onToggleLike={onToggleLike}
              onOpenComments={onOpenComments}
              onOpenRepost={onOpenRepost}
              onOpenSaveDrawer={onOpenSaveDrawer}
              onWhisperCreator={onWhisperCreator}
              onSharePost={onSharePost}
              onVotePoll={onVotePostPoll}
              onToggleFollow={onToggleFollow}
              onOpenCreatorProfile={onOpenCreatorProfile}
            />
          ))}
        </div>
      )}
    </div>
  );
};
