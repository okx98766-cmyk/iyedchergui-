import {getSignedMediaUrl} from '../services/dataService';
import {VoiceNotePayload} from '../types/lunora';

export interface VoicePlaybackState {
  playingId: string | null;
  progress: number; // 0..1
}

type Listener = (state: VoicePlaybackState) => void;

let currentState: VoicePlaybackState = {playingId: null, progress: 0};
let activeAudio: HTMLAudioElement | null = null;
let activeTimer: number | null = null;
let activeTransientObjectUrl: string | null = null;
let playbackSeq = 0;
const listeners = new Set<Listener>();

const emit = (next: VoicePlaybackState) => {
  currentState = next;
  listeners.forEach((fn) => fn(currentState));
};

export const formatVoiceDuration = (totalSeconds: number): string => {
  const safe = Math.max(1, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? `0${secs}` : secs}`;
};

export const generateVoiceWaveform = (seed = 'lunora', count = 20): number[] => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const bars: number[] = [];
  for (let i = 0; i < count; i += 1) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const normalized = 0.28 + (hash % 72) / 100;
    bars.push(Number(normalized.toFixed(2)));
  }
  return bars;
};

export const getVoicePlaybackState = (): VoicePlaybackState => currentState;

export const subscribeVoicePlayback = (listener: Listener): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const stopVoicePlayback = () => {
  playbackSeq += 1;
  if (activeTimer !== null) {
    window.clearInterval(activeTimer);
    activeTimer = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = '';
    } catch {
      // ignore cleanup error
    }
    activeAudio = null;
  }
  if (activeTransientObjectUrl) {
    try {
      URL.revokeObjectURL(activeTransientObjectUrl);
    } catch {
      // ignore revoke error
    }
    activeTransientObjectUrl = null;
  }
  if (currentState.playingId !== null || currentState.progress !== 0) {
    emit({playingId: null, progress: 0});
  }
};

const startMockPlayback = (voiceNote: VoiceNotePayload) => {
  const durationMs = Math.max(1000, voiceNote.durationSec * 1000);
  const startedAt = Date.now();
  emit({playingId: voiceNote.id, progress: 0.04});

  activeTimer = window.setInterval(() => {
    const elapsed = Date.now() - startedAt;
    const ratio = Math.min(1, elapsed / durationMs);
    if (ratio >= 1) {
      stopVoicePlayback();
    } else {
      emit({playingId: voiceNote.id, progress: ratio});
    }
  }, 140);
};

export const toggleVoicePlayback = async (voiceNote: VoiceNotePayload) => {
  if (currentState.playingId === voiceNote.id) {
    stopVoicePlayback();
    return;
  }

  stopVoicePlayback();
  const requestToken = playbackSeq;

  let playableUrl = voiceNote.audioUrl;
  let isTransientObjectUrl = false;

  if (!playableUrl && voiceNote.storagePath) {
    const signed = await getSignedMediaUrl(voiceNote.storagePath, 120);
    if (requestToken !== playbackSeq) {
      if (signed?.isObjectUrl && signed.signedUrl.startsWith('blob:')) {
        URL.revokeObjectURL(signed.signedUrl);
      }
      return;
    }
    if (signed?.signedUrl) {
      playableUrl = signed.signedUrl;
      isTransientObjectUrl = Boolean(signed.isObjectUrl);
    }
  }

  if (requestToken !== playbackSeq) return;

  if (playableUrl) {
    try {
      const audio = new Audio(playableUrl);
      activeAudio = audio;
      if (isTransientObjectUrl && playableUrl.startsWith('blob:')) {
        activeTransientObjectUrl = playableUrl;
      }
      emit({playingId: voiceNote.id, progress: 0.02});

      audio.onended = () => {
        if (activeAudio === audio) {
          stopVoicePlayback();
        }
      };

      audio.onerror = () => {
        if (activeAudio === audio) {
          activeAudio = null;
          startMockPlayback(voiceNote);
        }
      };

      activeTimer = window.setInterval(() => {
        if (!activeAudio) return;
        const total =
          Number.isFinite(activeAudio.duration) && activeAudio.duration > 0
            ? activeAudio.duration
            : Math.max(1, voiceNote.durationSec);
        const ratio = Math.min(1, activeAudio.currentTime / total);
        emit({playingId: voiceNote.id, progress: ratio});
      }, 120);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (activeAudio === audio) {
            if (activeTimer !== null) {
              window.clearInterval(activeTimer);
              activeTimer = null;
            }
            activeAudio = null;
            startMockPlayback(voiceNote);
          }
        });
      }
      return;
    } catch {
      // Fall back to timed visual playback
    }
  }

  startMockPlayback(voiceNote);
};
