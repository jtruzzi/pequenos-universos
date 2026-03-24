import { createContext, useCallback, useEffect, useRef, type ReactNode } from "react";
import { usePersistentState } from "../hooks/usePersistentState";
import type { MusicMood, SoundName } from "../types";
import { startMood, stopAll } from "./music";
import * as synth from "./synth";

export type AudioContextValue = {
  play: (sound: SoundName) => void;
  playMusic: (mood: MusicMood) => void;
  stopMusic: () => void;
  muted: boolean;
  toggleMute: () => void;
};

export const AudioCtx = createContext<AudioContextValue | null>(null);

const soundMap: Record<SoundName, (ctx: AudioContext) => void> = {
  pop: synth.pop,
  chime: synth.chime,
  whoosh: synth.whoosh,
  buzz: synth.buzz,
  fanfare: synth.fanfare,
  megaCelebrate: synth.megaCelebrate
};

export function AudioProvider({ children }: { children: ReactNode }) {
  const ctxRef = useRef<AudioContext | null>(null);
  const [muted, setMuted] = usePersistentState("pequenos-universos-muted", false);

  const ensureContext = useCallback(() => {
    try {
      if (!ctxRef.current || ctxRef.current.state === "closed") {
        ctxRef.current = new AudioContext();
      }
      if (ctxRef.current.state === "suspended") {
        ctxRef.current.resume();
      }
    } catch {
      return null;
    }
    return ctxRef.current;
  }, []);

  // Pause music when tab is hidden, resume when visible
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && ctxRef.current) {
        stopAll(ctxRef.current);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const play = useCallback(
    (sound: SoundName) => {
      if (muted) return;
      const ctx = ensureContext();
      if (ctx) soundMap[sound](ctx);
    },
    [muted, ensureContext]
  );

  const playMusic = useCallback(
    (mood: MusicMood) => {
      if (muted) return;
      const ctx = ensureContext();
      if (ctx) startMood(ctx, mood);
    },
    [muted, ensureContext]
  );

  const stopMusic = useCallback(() => {
    if (ctxRef.current) {
      stopAll(ctxRef.current);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((current) => {
      const next = !current;
      if (next && ctxRef.current) {
        stopAll(ctxRef.current);
      }
      return next;
    });
  }, [setMuted]);

  return (
    <AudioCtx.Provider value={{ play, playMusic, stopMusic, muted, toggleMute }}>
      {children}
    </AudioCtx.Provider>
  );
}
