import React, {useEffect, useRef, useState} from 'react';
import {Heart} from 'lucide-react';

interface HeartLikeButtonProps {
  isLiked: boolean;
  likes: number;
  onToggle: () => void;
  compact?: boolean;
}

export const HeartLikeButton: React.FC<HeartLikeButtonProps> = ({
  isLiked,
  likes,
  onToggle,
  compact = false,
}) => {
  const [popKey, setPopKey] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleClick = () => {
    if (!isLiked) {
      setPopKey((prev) => prev + 1);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setPopKey(0);
      }, 480);
    } else {
      setPopKey(0);
    }
    onToggle();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isLiked}
      aria-label={isLiked ? 'إلغاء الإعجاب' : 'إعجاب'}
      className={`group/like relative flex items-center rounded-xl text-xs font-medium transition-colors duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] ${
        compact
          ? 'min-h-[40px] gap-1.5 px-2.5 py-1.5'
          : 'min-h-[44px] gap-2 px-3 py-2'
      } ${
        isLiked
          ? 'bg-[#A78BFA]/18 text-[#D4C2FC]'
          : 'text-[#C4B5FD]/80 hover:bg-[#A78BFA]/10 hover:text-white'
      }`}
    >
      <span className="relative flex items-center justify-center">
        {popKey > 0 && (
          <span
            key={`aura-${popKey}`}
            aria-hidden="true"
            className="animate-heart-aura pointer-events-none absolute inset-0 rounded-full border border-[#C4B5FD]/70 bg-[#A78BFA]/25"
          />
        )}
        <Heart
          key={`heart-${popKey}`}
          className={`${compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} transition-transform duration-150 ${
            popKey > 0 ? 'animate-heart-pop' : ''
          } ${
            isLiked
              ? 'fill-[#C4B5FD] text-[#C4B5FD] drop-shadow-[0_0_8px_rgba(167,139,250,0.6)]'
              : 'group-hover/like:scale-110'
          }`}
          strokeWidth={2}
        />
      </span>
      <span className="tabular-nums">{likes}</span>
    </button>
  );
};
