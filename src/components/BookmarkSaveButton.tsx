import React, {useEffect, useRef, useState} from 'react';
import {Bookmark} from 'lucide-react';

interface BookmarkSaveButtonProps {
  isSaved: boolean;
  savePulseSeq?: number;
  onClick: () => void;
  compact?: boolean;
}

export const BookmarkSaveButton: React.FC<BookmarkSaveButtonProps> = ({
  isSaved,
  savePulseSeq = 0,
  onClick,
  compact = false,
}) => {
  const [animSeq, setAnimSeq] = useState(0);
  const prevSavedRef = useRef(isSaved);
  const prevPulseRef = useRef(savePulseSeq);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const justBecameSaved = !prevSavedRef.current && isSaved;
    const pulseIncreased = savePulseSeq > prevPulseRef.current;

    prevSavedRef.current = isSaved;
    prevPulseRef.current = savePulseSeq;

    if (justBecameSaved || pulseIncreased) {
      setAnimSeq((seq) => seq + 1);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setAnimSeq(0);
      }, 950);
    }
  }, [isSaved, savePulseSeq]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (compact) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={isSaved ? 'محفوظ في لوحة الإلهام' : 'حفظ في لوحة الإلهام'}
        className={`relative flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl transition-colors duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] ${
          animSeq > 0 ? 'animate-save-wiggle' : ''
        } ${
          isSaved
            ? 'text-[#C4B5FD]'
            : 'text-[#C4B5FD]/75 hover:text-white'
        }`}
      >
        {animSeq > 0 && (
          <span
            key={`ring-${animSeq}`}
            aria-hidden="true"
            className="animate-save-ring pointer-events-none absolute inset-1 rounded-xl border border-[#C4B5FD]/70 bg-[#A78BFA]/20"
          />
        )}
        <Bookmark
          className={`h-4 w-4 ${isSaved ? 'fill-current drop-shadow-[0_0_8px_rgba(196,181,253,0.55)]' : ''}`}
          strokeWidth={1.9}
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isSaved ? 'محفوظ في لوحة' : 'حفظ في لوحة'}
      className={`relative flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] ${
        animSeq > 0 ? 'animate-save-wiggle' : ''
      } ${
        isSaved
          ? 'border border-[#C4B5FD]/40 bg-[#A78BFA]/20 text-white shadow-[0_0_16px_rgba(167,139,250,0.22)]'
          : 'border border-[#D4C2FC]/15 bg-[#1B1330]/75 text-[#E9E2FA] hover:border-[#C4B5FD]/35 hover:bg-[#241940]'
      }`}
    >
      {animSeq > 0 && (
        <span
          key={`ring-${animSeq}`}
          aria-hidden="true"
          className="animate-save-ring pointer-events-none absolute inset-0 rounded-xl border border-[#F5C2E7]/75 bg-[#A78BFA]/20"
        />
      )}
      <Bookmark
        className={`h-4 w-4 ${
          isSaved
            ? 'fill-[#C4B5FD] text-[#C4B5FD] drop-shadow-[0_0_6px_rgba(196,181,253,0.6)]'
            : ''
        }`}
        strokeWidth={1.9}
      />
      <span className="whitespace-nowrap">
        {isSaved ? 'محفوظة' : 'حفظ'}
      </span>
    </button>
  );
};
