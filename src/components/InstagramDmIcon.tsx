import React from 'react';

interface InstagramDmIconProps {
  className?: string;
}

export const InstagramDmIcon: React.FC<InstagramDmIconProps> = ({
  className = 'h-4 w-4',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.9}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M12 2.75C6.89 2.75 2.75 6.62 2.75 11.4c0 2.68 1.3 5.08 3.35 6.67.2.16.31.4.29.65l-.17 2.26c-.04.5.45.87.91.68l2.53-1.06c.2-.08.42-.1.63-.05.55.12 1.13.18 1.71.18 5.11 0 9.25-3.87 9.25-8.65S17.11 2.75 12 2.75Z" />
    <path d="m7.75 13.15 2.65-2.8 2.25 1.9 3.6-2.85-2.65 2.8-2.25-1.9-3.6 2.85Z" />
  </svg>
);
