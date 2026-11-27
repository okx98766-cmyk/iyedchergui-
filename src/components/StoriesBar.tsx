import React from 'react';
import {Plus, Star} from 'lucide-react';
import {Story, UserProfile} from '../types/lunora';
import {OnlineStatusDot} from './OnlineStatusDot';
import {ResilientImage} from './ResilientImage';

interface StoriesBarProps {
  currentUser: UserProfile;
  stories: Story[];
  onAddStory: () => void;
  onOpenStory: (storyId: string) => void;
}

export const StoriesBar: React.FC<StoriesBarProps> = ({
  currentUser,
  stories,
  onAddStory,
  onOpenStory,
}) => {
  return (
    <section aria-label="القصص والهالات" className="w-full">
      <div className="no-scrollbar flex items-start gap-3.5 overflow-x-auto px-4 pb-2 pt-1 md:px-0">
        <button
          type="button"
          onClick={onAddStory}
          className="group flex min-w-[74px] shrink-0 flex-col items-center gap-2 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
        >
          <div className="relative flex h-[68px] w-[68px] items-center justify-center rounded-full border border-dashed border-[#C4B5FD]/45 bg-[#1B1330]/70 p-1 transition-transform duration-150 group-hover:scale-[1.03] group-active:scale-95">
            <ResilientImage
              src={currentUser.avatar}
              alt={currentUser.name}
              className="h-full w-full rounded-full object-cover opacity-80"
            />
            <span className="absolute -bottom-0.5 -left-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#0B0714] bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] text-[#110820] shadow-md">
              <Plus className="h-3.5 w-3.5" strokeWidth={2.8} />
            </span>
          </div>
          <span className="max-w-[76px] truncate text-xs font-medium text-[#E9E2FA]">
            أضيفي قصة
          </span>
        </button>

        {stories.map((story) => {
          const ringStyle = story.viewed
            ? story.isCloseCircle
              ? 'bg-emerald-500/45'
              : 'bg-[#362958]'
            : story.isCloseCircle
              ? 'bg-gradient-to-tr from-emerald-400 via-[#34D399] to-[#A78BFA]'
              : 'bg-gradient-to-tr from-[#7C3AED] via-[#C4B5FD] to-[#F5C2E7]';

          return (
            <button
              key={story.id}
              type="button"
              onClick={() => onOpenStory(story.id)}
              className="group flex min-w-[74px] shrink-0 flex-col items-center gap-1.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
            >
              <div
                className={`relative h-[68px] w-[68px] rounded-full p-[2.5px] transition-transform duration-150 group-hover:scale-[1.04] group-active:scale-95 ${ringStyle}`}
              >
                <div className="h-full w-full rounded-full bg-[#0B0714] p-[2px]">
                  <ResilientImage
                    src={story.creator.avatar}
                    alt={story.creator.name}
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
                {story.isCloseCircle && (
                  <span
                    title="الأصدقاء المفضلون"
                    className="absolute -bottom-0.5 -left-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0B0714] bg-emerald-500 text-[#0B0714]"
                  >
                    <Star className="h-2.5 w-2.5 fill-current" />
                  </span>
                )}
                {story.creator.isOnline && (
                  <OnlineStatusDot className="absolute -bottom-0.5 -right-0.5" />
                )}
              </div>

              <div className="flex flex-col items-center">
                <span className="max-w-[76px] truncate text-xs font-medium text-white">
                  {story.creator.name.split(' ')[0]}
                </span>
                {story.isCloseCircle && (
                  <span className="text-[10px] leading-tight text-emerald-300/90">
                    أصدقاء مفضلون
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
