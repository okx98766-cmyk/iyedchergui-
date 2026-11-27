import React, {useEffect, useState} from 'react';
import {Mic, Pause, Play} from 'lucide-react';
import {VoiceNotePayload} from '../types/lunora';
import {
  formatVoiceDuration,
  getVoicePlaybackState,
  subscribeVoicePlayback,
  toggleVoicePlayback,
} from '../utils/voiceAudio';

interface VoiceNoteBubbleProps {
  voiceNote: VoiceNotePayload;
  variant?: 'chat-mine' | 'chat-other' | 'comment';
}

export const VoiceNoteBubble: React.FC<VoiceNoteBubbleProps> = ({
  voiceNote,
  variant = 'comment',
}) => {
  const [playback, setPlayback] = useState(getVoicePlaybackState);

  useEffect(() => {
    return subscribeVoicePlayback(setPlayback);
  }, []);

  const isPlaying = playback.playingId === voiceNote.id;
  const progress = isPlaying ? playback.progress : 0;
  const activeBars = Math.round(progress * voiceNote.waveform.length);

  const displayTime =
    isPlaying && progress > 0
      ? formatVoiceDuration(
          Math.max(1, Math.round(voiceNote.durationSec * (1 - progress)))
        )
      : voiceNote.durationLabel;

  const containerStyle =
    variant === 'chat-mine'
      ? 'border-white/20 bg-black/20 text-white'
      : variant === 'chat-other'
        ? 'border-[#D4C2FC]/18 bg-[#18102D]/90 text-[#F4EEFF]'
        : 'border-[#D4C2FC]/18 bg-[#1E1436]/85 text-[#F4EEFF]';

  return (
    <div
      className={`flex min-w-[196px] max-w-[260px] items-center gap-2.5 rounded-2xl border px-2.5 py-2 ${containerStyle}`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          toggleVoicePlayback(voiceNote);
        }}
        aria-label={
          isPlaying ? 'إيقاف الرسالة الصوتية' : 'تشغيل الرسالة الصوتية'
        }
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform active:scale-90 ${
          isPlaying
            ? 'bg-[#F5C2E7] text-[#110820]'
            : 'bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] text-[#110820]'
        }`}
      >
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Play className="h-3.5 w-3.5 fill-current" />
        )}
      </button>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div
          className="flex h-6 items-center gap-[2.5px]"
          aria-hidden="true"
        >
          {voiceNote.waveform.map((heightRatio, idx) => {
            const isFilled = isPlaying && idx < activeBars;
            return (
              <span
                key={idx}
                style={{height: `${Math.round(heightRatio * 20) + 4}px`}}
                className={`w-[2.5px] flex-1 rounded-full transition-colors duration-100 ${
                  isFilled
                    ? 'bg-[#F5C2E7]'
                    : variant === 'chat-mine'
                      ? 'bg-white/40'
                      : 'bg-[#C4B5FD]/35'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[10px] opacity-85">
          <span className="inline-flex items-center gap-1">
            <Mic className="h-2.5 w-2.5 text-[#F5C2E7]" />
            <span>بصمة صوتية</span>
          </span>
          <span className="tabular-nums font-medium">{displayTime}</span>
        </div>
      </div>
    </div>
  );
};
