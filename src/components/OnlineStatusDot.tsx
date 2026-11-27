import React from 'react';

interface OnlineStatusDotProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const OnlineStatusDot: React.FC<OnlineStatusDotProps> = ({
  size = 'sm',
  className = '',
}) => {
  const sizeClasses =
    size === 'lg'
      ? 'h-4 w-4 border-2'
      : size === 'md'
        ? 'h-3.5 w-3.5 border-2'
        : 'h-3 w-3 border-2';

  return (
    <span
      role="status"
      aria-label="متواجدة الآن"
      title="متواجدة الآن"
      className={`pointer-events-none relative inline-flex rounded-full border-[#0B0714] bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)] ${sizeClasses} ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 animate-ping rounded-full bg-emerald-400/65"
      />
    </span>
  );
};
