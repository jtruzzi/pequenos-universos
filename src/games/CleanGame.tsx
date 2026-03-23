import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useAudio } from "../audio/useAudio";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import { useCelebration } from "../effects/useCelebration";
import type { FamilyMode } from "../types";

type CleanPatch = {
  id: number;
  x: number;
  y: number;
  size: number;
  level: number;
};

type CleanRound = {
  friend: string;
  accent: string;
  patches: CleanPatch[];
};

const cleanFriends = [
  { friend: "🦁", accent: "✨" },
  { friend: "🦄", accent: "🌈" },
  { friend: "🐸", accent: "💧" },
  { friend: "🐻", accent: "⭐" },
  { friend: "🐼", accent: "🌟" },
  { friend: "🦊", accent: "💫" },
  { friend: "🐨", accent: "🍃" },
  { friend: "🦋", accent: "🌸" },
  { friend: "🐙", accent: "💧" },
  { friend: "🐧", accent: "❄️" }
];

const patchPositions = [
  { x: 210, y: 120, size: 96 },
  { x: 340, y: 114, size: 104 },
  { x: 470, y: 146, size: 94 },
  { x: 250, y: 238, size: 110 },
  { x: 404, y: 224, size: 116 },
  { x: 546, y: 252, size: 102 },
  { x: 318, y: 334, size: 98 },
  { x: 478, y: 344, size: 92 }
];

export function CleanGame({
  familyMode,
  onHome
}: {
  familyMode: FamilyMode;
  onHome: () => void;
}) {
  const pointerIdRef = useRef<number | null>(null);
  const roundCountRef = useRef(0);
  const audio = useAudio();
  const celebration = useCelebration();
  const [round, setRound] = useState(() => createCleanRound(familyMode));
  const [revealed, setRevealed] = useState(0);
  const [done, setDone] = useState(false);
  const [sponge, setSponge] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false
  });

  useEffect(() => {
    audio.playMusic("playful");
  }, []);

  useEffect(() => {
    setRound(createCleanRound(familyMode));
    setDone(false);
    setSponge({ x: 0, y: 0, visible: false });
  }, [familyMode]);

  useEffect(() => {
    if (!round.patches.every((patch) => patch.level <= 0)) {
      return;
    }

    setDone(true);
    setRevealed((current) => current + 1);
    roundCountRef.current += 1;

    if (roundCountRef.current % 5 === 0) {
      celebration.megaCelebrate();
    } else {
      celebration.celebrate();
    }

    const timer = window.setTimeout(() => {
      setRound(createCleanRound(familyMode, round.friend));
      setDone(false);
      setSponge({ x: 0, y: 0, visible: false });
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [familyMode, round]);

  const scrubAt = (event: PointerEvent<HTMLDivElement>) => {
    const boardRect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - boardRect.left;
    const y = event.clientY - boardRect.top;

    setSponge({ x, y, visible: true });

    let justCleaned = false;
    setRound((current) => {
      const updatedPatches = current.patches.map((patch) => {
        const centerX = patch.x + patch.size / 2;
        const centerY = patch.y + patch.size / 2;
        const distance = Math.hypot(x - centerX, y - centerY);

        if (distance > patch.size * 0.72) {
          return patch;
        }

        const newLevel = Math.max(0, patch.level - 28);

        if (newLevel === 0 && patch.level > 0) {
          justCleaned = true;
        }

        return {
          ...patch,
          level: newLevel
        };
      });

      return { ...current, patches: updatedPatches };
    });

    if (justCleaned) {
      audio.play("chime");
    }
  };

  const beginScrub = (event: PointerEvent<HTMLDivElement>) => {
    pointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    scrubAt(event);
  };

  const moveScrub = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== event.pointerId) {
      return;
    }

    scrubAt(event);
  };

  const endScrub = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== event.pointerId) {
      return;
    }

    pointerIdRef.current = null;
    setSponge((current) => ({ ...current, visible: false }));
  };

  const patchesLeft = round.patches.filter((patch) => patch.level > 0).length;

  return (
    <section className="play-screen clean-screen">
      <TopBar
        title="Limpia y Descubre"
        subtitle="Pasa el dedo por las manchas para dejar al amiguito brillando"
        onHome={onHome}
        muted={audio.muted}
        onToggleMute={audio.toggleMute}
      />

      <div className="game-layout">
        <div className="play-panel clean-panel">
          <div
            className={`clean-stage ${done ? "done" : ""}`}
            onPointerDown={beginScrub}
            onPointerMove={moveScrub}
            onPointerUp={endScrub}
            onPointerCancel={endScrub}
          >
            <div className="clean-bubbles" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>

            <div className="clean-friend">
              <span>{round.friend}</span>
              <small>{round.accent}</small>
            </div>

            {round.patches.map((patch) => (
              <div
                key={patch.id}
                className={`dirt-patch ${patch.level <= 0 ? "cleaned" : ""}`}
                style={{
                  left: patch.x,
                  top: patch.y,
                  width: patch.size,
                  height: patch.size,
                  opacity: patch.level / 100
                }}
              />
            ))}

            {sponge.visible ? (
              <div className="sponge-pointer" style={{ left: sponge.x, top: sponge.y }}>
                🧽
              </div>
            ) : null}

            {done ? <div className="round-chip">Quedo brillante</div> : null}
            {celebration.overlay}
          </div>
        </div>

        <aside className="side-panel">
          <StatCard label="Manchas" value={`${patchesLeft}`} icon="🫧" />
          <StatCard label="Amiguitos limpios" value={`${revealed}`} icon="✨" />
          <div className="tip-card">
            <strong>Qué practica</strong>
            <p>Movimiento continuo, control del dedo y una meta visual muy fácil de entender.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function createCleanRound(familyMode: FamilyMode, previousFriend?: string): CleanRound {
  const pool = cleanFriends.filter((item) => item.friend !== previousFriend);
  const base = pool[Math.floor(Math.random() * pool.length)] ?? cleanFriends[0];
  const count = familyMode === "3-5" ? 6 : 8;

  return {
    friend: base.friend,
    accent: base.accent,
    patches: patchPositions.slice(0, count).map((patch, index) => ({
      id: index,
      x: patch.x + Math.round((Math.random() - 0.5) * 60),
      y: patch.y + Math.round((Math.random() - 0.5) * 60),
      size: patch.size,
      level: 100
    }))
  };
}
