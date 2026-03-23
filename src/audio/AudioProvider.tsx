import { createContext, useCallback, useRef, type ReactNode } from "react";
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
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const play = useCallback(
    (sound: SoundName) => {
      if (muted) return;
      const ctx = ensureContext();
      soundMap[sound](ctx);
    },
    [muted, ensureContext]
  );

  const playMusic = useCallback(
    (mood: MusicMood) => {
      if (muted) return;
      const ctx = ensureContext();
      startMood(ctx, mood);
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
