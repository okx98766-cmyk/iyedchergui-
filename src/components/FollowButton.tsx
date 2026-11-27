import React from 'react';
import {Clock, UserCheck, UserPlus} from 'lucide-react';
import {FollowStatus} from '../types/lunora';

interface FollowButtonProps {
  status: FollowStatus;
  creatorName?: string;
  onToggle: () => void;
  size?: 'sm' | 'md';
  variant?: 'default' | 'overlay';
  className?: string;
}

export const FollowButton: React.FC<FollowButtonProps> = ({
  status,
  creatorName,
  onToggle,
  size = 'sm',
  variant = 'default',
  className = '',
}) => {
  const label =
    status === 'following'
      ? 'متابَع'
      : status === 'requested'
        ? 'مطلوب'
        : 'متابعة';

  const ariaLabel = creatorName
    ? status === 'following'
      ? `إلغاء متابعة ${creatorName}`
      : status === 'requested'
        ? `إلغاء طلب متابعة ${creatorName}`
        : `متابعة ${creatorName}`
    : label;

  const sizeClass =
    size === 'md'
      ? 'min-h-[44px] px-4 py-2 text-xs gap-1.5 rounded-2xl'
      : 'min-h-[36px] px-3 py-1.5 text-[11px] gap-1 rounded-xl';

  const toneClass =
    status === 'following'
      ? variant === 'overlay'
        ? 'border-white/25 bg-black/55 text-[#E9E2FA] hover:bg-black/75'
        : 'border-[#D4C2FC]/22 bg-[#1D1336]/90 text-[#E9E2FA] hover:border-[#C4B5FD]/40 hover:bg-[#271B45]'
      : status === 'requested'
        ? variant === 'overlay'
          ? 'border-[#F5C2E7]/45 bg-[#2A1942]/85 text-[#F5C2E7] hover:bg-[#362154]'
          : 'border-[#F5C2E7]/35 bg-[#281840]/90 text-[#F5C2E7] hover:border-[#F5C2E7]/55'
        : variant === 'overlay'
          ? 'border-[#F5C2E7]/55 bg-gradient-to-tr from-[#A78BFA]/85 to-[#F5C2E7]/85 font-semibold text-[#110820] hover:brightness-105'
          : 'border-[#F5C2E7]/45 bg-gradient-to-tr from-[#A78BFA]/25 to-[#F5C2E7]/20 font-semibold text-white hover:border-[#F5C2E7]/70 hover:from-[#A78BFA]/35 hover:to-[#F5C2E7]/30';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-label={ariaLabel}
      aria-pressed={status !== 'none'}
      className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap border font-medium transition-colors duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] ${sizeClass} ${toneClass} ${className}`}
    >
      {status === 'following' ? (
        <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#C4B5FD]" />
      ) : status === 'requested' ? (
        <Clock className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <UserPlus className="h-3.5 w-3.5 shrink-0" />
      )}
      <span>{label}</span>
    </button>
  );
};
