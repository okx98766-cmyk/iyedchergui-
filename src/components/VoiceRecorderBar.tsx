import React from 'react';
import {Send, Trash2} from 'lucide-react';
import {formatVoiceDuration} from '../utils/voiceAudio';

interface VoiceRecorderBarProps {
  elapsedSec: number;
  isUsingMockMic?: boolean;
  onCancel: () => void;
  onSend: () => void;
}

export const VoiceRecorderBar: React.FC<VoiceRecorderBarProps> = ({
  elapsedSec,
  isUsingMockMic = false,
  onCancel,
  onSend,
}) => {
  const formattedTime =
    elapsedSec === 0 ? '0:00' : formatVoiceDuration(elapsedSec);

  return (
    <div className="flex flex-1 items-center justify-between gap-2 rounded-2xl border border-[#F5C2E7]/40 bg-[#1F1438] px-3 py-1.5">
      <button
        type="button"
        onClick={onCancel}
        aria-label="إلغاء التسجيل الصوتي"
        className="flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-[#D4C2FC]/18 bg-[#140C24] px-2.5 text-xs font-medium text-[#C4B5FD] transition-colors hover:text-white"
      >
        <Trash2 className="h-3.5 w-3.5 text-rose-300" />
        <span>إلغاء</span>
      </button>

      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-rose-400"
        />
        <span className="tabular-nums text-xs font-bold text-white">
          {formattedTime}
        </span>
        <span className="truncate text-[11px] text-[#C4B5FD]/85">
          {isUsingMockMic ? 'تسجيل صوتي...' : 'جارٍ التسجيل...'}
        </span>
      </div>

      <button
        type="button"
        onClick={onSend}
        aria-label="إرسال التسجيل الصوتي"
        className="flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] px-3 text-xs font-semibold text-[#110820] transition-transform active:scale-95"
      >
        <Send className="h-3.5 w-3.5" />
        <span>إرسال</span>
      </button>
    </div>
  );
};
