import { createElement, useCallback, useRef, useState, type ReactNode } from "react";
import { useAudio } from "../audio/useAudio";
import { Confetti } from "./Confetti";
import { EmojiRain } from "./EmojiRain";
import { Sparkle } from "./Sparkle";

type ActiveEffect = {
  key: number;
  node: ReactNode;
};

export type CelebrationAPI = {
  sparkleAt: (x: number, y: number) => void;
  celebrate: () => void;
  megaCelebrate: () => void;
  overlay: ReactNode;
};

export function useCelebration(): CelebrationAPI {
  const nextKeyRef = useRef(0);
  const audio = useAudio();
  const [effects, setEffects] = useState<ActiveEffect[]>([]);

  const addEffect = useCallback((node: ReactNode, durationMs: number) => {
    const key = nextKeyRef.current;
    nextKeyRef.current += 1;
    setEffects((current) => [...current, { key, node }]);
    window.setTimeout(() => {
      setEffects((current) => current.filter((effect) => effect.key !== key));
    }, durationMs);
  }, []);

  const sparkleAt = useCallback(
    (x: number, y: number) => {
      audio.play("pop");
      addEffect(createElement(Sparkle, { x, y }), 400);
    },
    [audio, addEffect]
  );

  const celebrate = useCallback(() => {
    audio.play("fanfare");
    addEffect(createElement(Confetti), 1500);
  }, [audio, addEffect]);

  const megaCelebrateAction = useCallback(() => {
    audio.play("megaCelebrate");
    addEffect(createElement(EmojiRain), 2000);
  }, [audio, addEffect]);

  const overlay = effects.length > 0
    ? createElement("div", { key: "celebration-overlay" },
        effects.map((effect) =>
          createElement("div", { key: effect.key }, effect.node)
        )
      )
    : null;

  return { sparkleAt, celebrate, megaCelebrate: megaCelebrateAction, overlay };
}
