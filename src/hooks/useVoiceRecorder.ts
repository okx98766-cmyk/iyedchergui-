import {useCallback, useEffect, useRef, useState} from 'react';
import {stopVoicePlayback} from '../utils/voiceAudio';

export interface RecordedVoiceData {
  durationSec: number;
  audioBlob: Blob | null;
  mimeType: string;
}

export function useVoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isUsingMockMic, setIsUsingMockMic] = useState(false);

  const recordingActiveRef = useRef(false);
  const elapsedRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const cleanupResources = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore stop error
      }
    }
    recorderRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore track stop error
        }
      });
      streamRef.current = null;
    }
    chunksRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      recordingActiveRef.current = false;
      cleanupResources();
    };
  }, [cleanupResources]);

  const startRecording = useCallback(async () => {
    if (recordingActiveRef.current) return;
    stopVoicePlayback();
    cleanupResources();

    recordingActiveRef.current = true;
    elapsedRef.current = 0;
    setElapsedSec(0);
    setIsUsingMockMic(false);
    setIsRecording(true);

    timerRef.current = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSec(elapsedRef.current);
    }, 1000);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setIsUsingMockMic(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio: true});
      if (!recordingActiveRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      const preferredMime = MediaRecorder.isTypeSupported?.('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported?.('audio/mp4')
          ? 'audio/mp4'
          : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, {mimeType: preferredMime})
        : new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };
      recorderRef.current = recorder;
      recorder.start();
    } catch {
      if (recordingActiveRef.current) {
        setIsUsingMockMic(true);
      }
    }
  }, [cleanupResources]);

  const cancelRecording = useCallback(() => {
    recordingActiveRef.current = false;
    cleanupResources();
    setIsRecording(false);
    setElapsedSec(0);
    setIsUsingMockMic(false);
  }, [cleanupResources]);

  const finishRecording = useCallback(async (): Promise<RecordedVoiceData> => {
    const finalSeconds = Math.max(1, elapsedRef.current);
    recordingActiveRef.current = false;

    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    let audioBlob: Blob | null = null;
    let mimeType = 'audio/webm';
    const recorder = recorderRef.current;

    if (recorder && recorder.state !== 'inactive') {
      mimeType = recorder.mimeType || 'audio/webm';
      audioBlob = await new Promise<Blob | null>((resolve) => {
        let settled = false;
        const safetyTimer = window.setTimeout(() => {
          if (!settled) {
            settled = true;
            resolve(null);
          }
        }, 450);

        recorder.onstop = () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(safetyTimer);
          if (chunksRef.current.length > 0) {
            try {
              const blob = new Blob(chunksRef.current, {type: mimeType});
              resolve(blob);
              return;
            } catch {
              resolve(null);
              return;
            }
          }
          resolve(null);
        };

        try {
          recorder.stop();
        } catch {
          if (!settled) {
            settled = true;
            window.clearTimeout(safetyTimer);
            resolve(null);
          }
        }
      });
    }

    cleanupResources();
    setIsRecording(false);
    setElapsedSec(0);
    setIsUsingMockMic(false);

    return {
      durationSec: finalSeconds,
      audioBlob,
      mimeType,
    };
  }, [cleanupResources]);

  return {
    isRecording,
    elapsedSec,
    isUsingMockMic,
    startRecording,
    cancelRecording,
    finishRecording,
  };
}
