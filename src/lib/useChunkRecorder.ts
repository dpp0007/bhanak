import { useCallback, useEffect, useRef, useState } from "react";

const PART_MS = 5000;

// Saaras REST accepts WebM and MP4, so no WAV conversion is necessary.
const MIME_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];

/**
 * Records the microphone as 5-second parts. Each part comes from a new
 * MediaRecorder, so each part is a complete audio file with its own header.
 * Audio stays in memory only.
 */
export function useChunkRecorder(onPart: (part: Blob, index: number) => void) {
  const [listening, setListening] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const startingRef = useRef(false);

  const stop = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    setListening(false);
  }, []);

  const start = useCallback(async () => {
    if (stopRef.current || startingRef.current) return;
    startingRef.current = true;
    try {
      // These filters remove the sound of a phone speaker, so turn them off.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false },
      });
      const mimeType = MIME_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
      let index = 0;
      let active = true;
      let recorder: MediaRecorder;
      let timer: ReturnType<typeof setTimeout>;

      const recordPart = () => {
        recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
        const chunks: Blob[] = [];
        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.onstop = () => {
          const part = new Blob(chunks, { type: recorder.mimeType });
          if (part.size > 0) onPart(part, index++);
          if (active) recordPart();
          else stream.getTracks().forEach((t) => t.stop());
        };
        recorder.start();
        timer = setTimeout(() => recorder.stop(), PART_MS);
      };

      recordPart();
      stopRef.current = () => {
        active = false;
        clearTimeout(timer);
        if (recorder.state !== "inactive") recorder.stop();
      };
      setListening(true);
    } finally {
      startingRef.current = false;
    }
  }, [onPart]);

  useEffect(() => stop, [stop]);

  return { listening, start, stop };
}
