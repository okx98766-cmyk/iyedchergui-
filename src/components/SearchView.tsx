import React, {useMemo, useState} from 'react';
import {Lock, Play, Search, X} from 'lucide-react';
import {Category, Creator, FollowStatus, Post} from '../types/lunora';
import {BookmarkSaveButton} from './BookmarkSaveButton';
import {FollowButton} from './FollowButton';
import {HeartLikeButton} from './HeartLikeButton';
import {OnlineStatusDot} from './OnlineStatusDot';
import {ResilientImage} from './ResilientImage';

interface SearchViewProps {
  posts: Post[];
  creators: Creator[];
  followMap: Record<string, FollowStatus>;
  savedPostIds: Set<string>;
  savePulseMap?: Record<string, number>;
  onToggleLike: (postId: string) => void;
  onOpenSaveDrawer: (postId: string) => void;
  onToggleFollow: (creator: Creator) => void;
  onOpenCreatorProfile: (creator: Creator) => void;
}

const CATEGORIES: ('الكل' | Category)[] = [
  'الكل',
  'أزياء',
  'ديكور',
  'فن',
  'عناية',
  'اقتباسات',
];

export const SearchView: React.FC<SearchViewProps> = ({
  posts,
  creators,
  followMap,
  savedPostIds,
  savePulseMap,
  onToggleLike,
  onOpenSaveDrawer,
  onToggleFollow,
  onOpenCreatorProfile,
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'الكل' | Category>(
    'الكل'
  );

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCat =
        selectedCategory === 'الكل' || post.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        post.caption.toLowerCase().includes(q) ||
        post.creator.name.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        (post.quoteText && post.quoteText.toLowerCase().includes(q))
      );
    });
  }, [posts, query, selectedCategory]);

  const trendingPosts = useMemo(() => {
    return [...filteredPosts].sort((a, b) => b.likes - a.likes);
  }, [filteredPosts]);

  return (
    <div className="flex flex-col gap-5 px-4 md:px-0">
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-lg font-semibold text-white md:text-xl">
          اكتشفي حسب المزاج والفئة
        </h1>

        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute right-4 h-4 w-4 text-[#C4B5FD]/70"
            strokeWidth={2}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحثي عن أزياء، ديكور هادئ، أو اسم مبدعة..."
            aria-label="بحث فوري"
            className="h-12 w-full rounded-2xl border border-[#D4C2FC]/15 bg-[#160F26]/95 pl-12 pr-11 text-sm text-white placeholder:text-[#C4B5FD]/50 transition-colors focus:border-[#C4B5FD]/50 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="مسح البحث"
              className="absolute left-1.5 flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#C4B5FD]/75 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="تصنيفات البحث السريعة"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1"
        >
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-2xl border px-4 py-2 text-xs font-medium transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] ${
                  isActive
                    ? 'border-[#F5C2E7]/45 bg-gradient-to-tr from-[#A78BFA]/30 to-[#F5C2E7]/25 text-white shadow-[0_0_16px_rgba(196,181,253,0.2)]'
                    : 'border-[#D4C2FC]/12 bg-[#160F26]/70 text-[#C4B5FD]/80 hover:border-[#C4B5FD]/30 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <section aria-label="مبدعات مقترحات" className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-white">
            مبدعات مقترحات
          </h2>
          <span className="text-[11px] text-[#C4B5FD]/75">
            حسابات عامة وخاصة
          </span>
        </div>

        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {creators.map((creator) => {
            const status = followMap[creator.id] || 'none';
            const followers =
              (creator.followersCount ?? 850) +
              (status === 'following' ? 1 : 0);

            return (
              <div
                key={creator.id}
                className="glass-panel flex w-[168px] shrink-0 flex-col items-center gap-2.5 rounded-2xl p-3.5 text-center"
              >
                <button
                  type="button"
                  onClick={() => onOpenCreatorProfile(creator)}
                  className="flex flex-col items-center gap-1.5 focus-visible:outline-none"
                >
                  <div className="relative">
                    <ResilientImage
                      src={creator.avatar}
                      alt={creator.name}
                      className="h-14 w-14 rounded-full border border-[#D4C2FC]/25 object-cover"
                    />
                    {creator.isOnline && (
                      <OnlineStatusDot
                        size="md"
                        className="absolute -bottom-0.5 -right-0.5"
                      />
                    )}
                  </div>
                  <p className="flex max-w-[140px] items-center gap-1 truncate text-xs font-semibold text-white">
                    <span className="truncate">{creator.name}</span>
                    {creator.isPrivate && (
                      <Lock
                        aria-label="حساب خاص"
                        className="h-3 w-3 shrink-0 text-[#F5C2E7]"
                      />
                    )}
                  </p>
                  <span className="tabular-nums text-[11px] text-[#C4B5FD]/75">
                    {followers.toLocaleString('ar-EG')} متابِعة
                  </span>
                </button>

                <FollowButton
                  status={status}
                  creatorName={creator.name}
                  onToggle={() => onToggleFollow(creator)}
                  className="w-full"
                />
              </div>
            );
          })}
        </div>
      </section>

      <section aria-label="الأكثر رواجاً">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-white">
            الأكثر رواجاً اليوم
          </h2>
          <span className="tabular-nums text-xs text-[#C4B5FD]/75">
            {trendingPosts.length} نتيجة
          </span>
        </div>

        {trendingPosts.length === 0 ? (
          <div className="glass-panel flex flex-col items-center gap-3 rounded-3xl p-8 text-center">
            <p className="text-sm text-[#E9E2FA]">
              لم نعثر على نتائج مطابقة لـ «{query}».
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('الكل');
              }}
              className="min-h-[44px] rounded-2xl border border-[#C4B5FD]/25 bg-[#241940] px-4 py-2 text-xs font-medium text-white hover:bg-[#2F2152]"
            >
              إعادة ضبط البحث
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-4">
            {trendingPosts.map((post) => {
              const isSaved = savedPostIds.has(post.id);
              return (
                <article
                  key={post.id}
                  className="glass-panel feed-card-optimize group relative flex flex-col overflow-hidden rounded-2xl transition-colors hover:border-[#D4C2FC]/30"
                >
                  {post.mediaType === 'quote' ? (
                    <div className="flex aspect-[3/4] flex-col justify-between bg-gradient-to-br from-[#271845] via-[#1B1032] to-[#30193F] p-4">
                      <span className="text-[11px] text-[#F5C2E7]/85">
                        {post.category}
                      </span>
                      <p className="font-display line-clamp-5 text-sm leading-relaxed text-white">
                        «{post.quoteText}»
                      </p>
                      <span className="text-[11px] text-[#C4B5FD]/75">
                        {post.creator.name}
                      </span>
                    </div>
                  ) : (
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#130C24]">
                      <ResilientImage
                        src={post.image}
                        alt={post.caption}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                      {post.mediaType === 'video' && (
                        <span
                          aria-label="فيديو قصير"
                          className="absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-[#F5C2E7]"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                        </span>
                      )}

                      <div className="absolute inset-x-2.5 bottom-2.5 flex flex-col gap-1">
                        <p className="line-clamp-2 text-xs leading-snug font-medium text-white">
                          {post.caption}
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#E9E2FA]/80">
                          <span className="truncate">{post.creator.name}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.category}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-[#D4C2FC]/10 px-2 py-1.5">
                    <HeartLikeButton
                      isLiked={post.isLiked}
                      likes={post.likes}
                      onToggle={() => onToggleLike(post.id)}
                      compact
                    />

                    <BookmarkSaveButton
                      isSaved={isSaved}
                      savePulseSeq={savePulseMap?.[post.id]}
                      onClick={() => onOpenSaveDrawer(post.id)}
                      compact
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
