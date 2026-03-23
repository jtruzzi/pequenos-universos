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
    snapRadius: 50,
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
                  style={{ left: piece.targetX - 9, top: piece.targetY - 40 }}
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

  // Use percentage-based spacing so it adapts to any stage width.
  // Friends sit in the top half (~y 160), food in the bottom half (~y 400).
  const positions = count === 3
    ? [0.2, 0.5, 0.8]
    : [0.15, 0.38, 0.62, 0.85];

  return selected.map((pair, index) => ({
    id: `${pair.emoji}-${Date.now()}-${index}`,
    emoji: pair.emoji,
    friendEmoji: pair.friendEmoji,
    // Pixel coords anchored to a 700px virtual width for generous spacing
    // on any stage size. The -42 centers the 84px food piece on each position.
    x: Math.round(positions[index] * 700) - 42,
    y: 400,
    targetX: Math.round(positions[index] * 700) - 42,
    targetY: 160,
    matched: false
  }));
}
