import { useCallback, useEffect, useRef } from "react";
import type { LanguageCode } from "@/lib/languages";

/**
 * Plays the warning. Phones allow sound only after a tap, so call unlock()
 * from the Start button. The alert can then speak at any later time.
 */
export function useWarningVoice() {
  const contextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const loadedRef = useRef(new Map<LanguageCode, Promise<AudioBuffer>>());
  const requestRef = useRef(0);

  const load = useCallback((language: LanguageCode) => {
    let audio = loadedRef.current.get(language);
    if (!audio) {
      audio = fetch(`/api/speak?language=${language}`).then(async (res) => {
        if (!res.ok) throw new Error(`speak ${res.status}`);
        return contextRef.current!.decodeAudioData(await res.arrayBuffer());
      });
      // Try again next time if this one failed.
      audio.catch(() => loadedRef.current.delete(language));
      loadedRef.current.set(language, audio);
    }
    return audio;
  }, []);

  /** Also fetches the warning early, so that the alert speaks without delay. */
  const unlock = useCallback(
    (language: LanguageCode) => {
      contextRef.current ??= new AudioContext();
      void contextRef.current.resume();
      void load(language).catch(() => {});
    },
    [load],
  );

  const silence = useCallback(() => {
    requestRef.current += 1;
    sourceRef.current?.stop();
    sourceRef.current = null;
  }, []);

  /** Resolves with the length of the warning in milliseconds. */
  const speak = useCallback(
    async (language: LanguageCode) => {
      const context = contextRef.current;
      if (!context) return 0;
      silence();
      const request = requestRef.current;
      const buffer = await load(language);
      // The user closed the alert while the audio was loading.
      if (request !== requestRef.current) return 0;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.start();
      sourceRef.current = source;
      return buffer.duration * 1000;
    },
    [load, silence],
  );

  useEffect(() => silence, [silence]);

  return { unlock, speak, silence };
}
