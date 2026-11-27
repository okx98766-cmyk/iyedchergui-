import React from 'react';
import {Music, Pause, Play} from 'lucide-react';
import {SongTrack} from '../types/lunora';

interface SongPillProps {
  song: SongTrack;
  isPlaying: boolean;
  onTogglePlay: () => void;
  variant?: 'card' | 'story';
}

export const SongPill: React.FC<SongPillProps> = ({
  song,
  isPlaying,
  onTogglePlay,
  variant = 'card',
}) => {
  const isStory = variant === 'story';

  return (
    <button
      type="button"
      onClick={onTogglePlay}
      aria-pressed={isPlaying}
      aria-label={`${isPlaying ? 'إيقاف' : 'تشغيل'} أغنية ${song.title} لـ ${song.artist}`}
      className={`group flex min-h-[38px] max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-right backdrop-blur-md transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] ${
        isStory
          ? 'border-white/25 bg-black/50 text-white hover:border-[#F5C2E7]/50'
          : isPlaying
            ? 'border-[#C4B5FD]/45 bg-[#261844]/90 text-white shadow-[0_0_16px_rgba(167,139,250,0.22)]'
            : 'border-[#D4C2FC]/18 bg-[#150E26]/80 text-[#E9E2FA] hover:border-[#C4B5FD]/35 hover:bg-[#1E1436]'
      }`}
    >
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ${
          isPlaying
            ? 'bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] text-[#110820]'
            : 'bg-white/10 text-[#C4B5FD]'
        }`}
      >
        {isPlaying ? (
          <Pause className="h-3 w-3 fill-current" />
        ) : (
          <Play className="h-3 w-3 fill-current" />
        )}
      </span>

      <div className="flex min-w-0 items-center gap-1.5 text-xs">
        <Music className="h-3.5 w-3.5 shrink-0 text-[#F5C2E7]" />
        <span className="truncate font-medium text-white">{song.title}</span>
        <span aria-hidden="true" className="text-[#C4B5FD]/60">
          ·
        </span>
        <span className="truncate text-[#C4B5FD]/80">{song.artist}</span>
      </div>

      <span
        aria-hidden="true"
        className="mr-1 flex h-3.5 shrink-0 items-end gap-[2px]"
      >
        <span
          className={`w-[2.5px] rounded-full bg-[#F5C2E7] ${
            isPlaying ? 'h-3.5 animate-wave-1' : 'h-1.5 opacity-45'
          }`}
        />
        <span
          className={`w-[2.5px] rounded-full bg-[#C4B5FD] ${
            isPlaying ? 'h-3.5 animate-wave-2' : 'h-2.5 opacity-45'
          }`}
        />
        <span
          className={`w-[2.5px] rounded-full bg-[#F5C2E7] ${
            isPlaying ? 'h-3.5 animate-wave-3' : 'h-2 opacity-45'
          }`}
        />
      </span>
    </button>
  );
};
