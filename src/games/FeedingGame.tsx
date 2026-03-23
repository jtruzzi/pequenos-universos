import { useEffect, useState } from "react";
import { useAudio } from "../audio/useAudio";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import { useCelebration } from "../effects/useCelebration";
import { useSnapDrag } from "../hooks/useSnapDrag";
import type { FamilyMode, SnapPiece } from "../types";

type FoodPiece = {
  id: string;
  emoji: string;
  friendEmoji: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  matched: boolean;
};

const foodPairs = [
  { emoji: "🍎", friendEmoji: "🐰" },
  { emoji: "🍌", friendEmoji: "🐻" },
  { emoji: "🍓", friendEmoji: "🐥" },
  { emoji: "🥕", friendEmoji: "🐱" },
  { emoji: "🍇", friendEmoji: "🐶" },
  { emoji: "🧀", friendEmoji: "🐭" },
  { emoji: "🍯", friendEmoji: "🐝" },
  { emoji: "🐟", friendEmoji: "🐧" }
];

export function FeedingGame({
  familyMode,
  onHome
}: {
  familyMode: FamilyMode;
  onHome: () => void;
}) {
  const [pieces, setPieces] = useState<FoodPiece[]>(() => createFeedingRound(familyMode));
  const [served, setServed] = useState(0);
  const [done, setDone] = useState(false);

  const audio = useAudio();
  const celebration = useCelebration();

  const { glowingTargetIds, handlers } = useSnapDrag({
    pieces: pieces as unknown as SnapPiece[],
    setPieces: setPieces as any,
    onSnap: () => audio.play("chime")
  });

  useEffect(() => {
    audio.playMusic("cozy");
  }, []);

  useEffect(() => {
    setPieces(createFeedingRound(familyMode));
    setDone(false);
  }, [familyMode]);

  useEffect(() => {
    if (!pieces.every((piece) => piece.matched)) {
      return;
    }

    const nextServed = served + 1;
    setDone(true);
    setServed(nextServed);

    if (nextServed % 5 === 0) {
      celebration.megaCelebrate();
    } else {
      celebration.celebrate();
    }

    const timer = window.setTimeout(() => {
      setPieces(createFeedingRound(familyMode));
      setDone(false);
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [familyMode, pieces]);

  return (
    <section className="play-screen feeding-screen">
      <TopBar
        title="Dale de Comer"
        subtitle="Arrastra la comida hasta la boca para servir a todos"
        onHome={onHome}
        muted={audio.muted}
        onToggleMute={audio.toggleMute}
      />

      <div className="game-layout">
        <div className="play-panel feeding-panel">
          <div
            className={`feeding-stage ${done ? "done" : ""}`}
            onPointerMove={handlers.onPointerMove}
            onPointerUp={handlers.onPointerUp}
            onPointerCancel={handlers.onPointerCancel}
          >
            {celebration.overlay}

            <div className="feeding-tray" aria-hidden="true" />
            <div className="feeding-friends">
              {pieces.map((piece) => (
                <div
                  key={`friend-${piece.id}`}
                  className={`friend-card ${piece.matched ? "fed" : ""} ${glowingTargetIds.has(piece.id) ? "proximity" : ""}`}
                  style={{ left: piece.targetX - 38, top: piece.targetY - 82 }}
                >
                  <span className="friend-request">{piece.emoji}</span>
                  <span className="friend-face">{piece.matched ? "😊" : piece.friendEmoji}</span>
                  <span className="friend-mouth">{piece.matched ? "✔" : "🍽️"}</span>
                </div>
              ))}
            </div>

            {pieces.map((piece) => (
              <button
                key={piece.id}
                className={`food-piece ${piece.matched ? "matched" : ""}`}
                style={{ left: piece.x, top: piece.y }}
                onPointerDown={(e) => {
                  audio.play("whoosh");
                  handlers.onPointerDown(e as any, piece as unknown as SnapPiece);
                }}
                disabled={piece.matched}
              >
                {piece.emoji}
              </button>
            ))}

            {done ? <div className="round-chip">Todos comieron</div> : null}
          </div>
        </div>

        <aside className="side-panel">
          <StatCard label="Comidas" value={`${pieces.length}`} icon="🍽️" />
          <StatCard label="Rondas servidas" value={`${served}`} icon="😋" />
          <div className="tip-card">
            <strong>Qué practica</strong>
            <p>Precisión de arrastre, llegar a objetivo y control fino con piezas medianas.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function createFeedingRound(familyMode: FamilyMode): FoodPiece[] {
  const count = familyMode === "3-5" ? 3 : 4;
  const shuffled = [...foodPairs].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, count);
  const spacing = 600 / (count + 1);

  return selected.map((pair, index) => ({
    id: `${pair.emoji}-${Date.now()}-${index}`,
    emoji: pair.emoji,
    friendEmoji: pair.friendEmoji,
    x: 60 + spacing * (index + 1) - 40,
    y: 372,
    targetX: 60 + spacing * (index + 1) - 40,
    targetY: 240,
    matched: false
  }));
}
