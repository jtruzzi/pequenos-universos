import { useEffect, useState } from "react";
import { useAudio } from "../audio/useAudio";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import { useCelebration } from "../effects/useCelebration";
import { useSnapDrag } from "../hooks/useSnapDrag";
import type { FamilyMode, SnapPiece } from "../types";

type PieceKind = "circle" | "square" | "triangle" | "star" | "hexagon" | "heart";

type Piece = {
  id: string;
  kind: PieceKind;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  matched: boolean;
};

const shapeOrder: PieceKind[] = ["circle", "square", "triangle", "star", "hexagon", "heart"];

export function SortingGame({
  familyMode,
  onHome
}: {
  familyMode: FamilyMode;
  onHome: () => void;
}) {
  const [pieces, setPieces] = useState<Piece[]>(() => createRound(familyMode));
  const [rounds, setRounds] = useState(0);
  const [feedback, setFeedback] = useState<"win" | null>(null);

  const audio = useAudio();
  const celebration = useCelebration();

  const { activeDragId, glowingTargetIds, handlers } = useSnapDrag({
    pieces: pieces as SnapPiece[],
    setPieces: setPieces as any,
    onSnap: () => audio.play("chime")
  });

  useEffect(() => {
    audio.playMusic("cheerful");
  }, []);

  useEffect(() => {
    setPieces(createRound(familyMode));
    setFeedback(null);
  }, [familyMode]);

  useEffect(() => {
    if (!pieces.every((piece) => piece.matched)) {
      return;
    }

    const nextRound = rounds + 1;
    setRounds(nextRound);
    setFeedback("win");

    if (nextRound % 5 === 0) {
      celebration.megaCelebrate();
    } else {
      celebration.celebrate();
    }

    const timer = window.setTimeout(() => {
      setPieces(createRound(familyMode));
      setFeedback(null);
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [familyMode, pieces]);

  return (
    <section className="play-screen sorting-screen">
      <TopBar
        title="Casitas de Formas"
        subtitle="Lleva cada forma a su casita del mismo dibujo"
        onHome={onHome}
        muted={audio.muted}
        onToggleMute={audio.toggleMute}
      />

      <div className="game-layout">
        <div className="play-panel sort-panel">
          <div
            className={`sort-stage ${feedback === "win" ? "win" : ""}`}
            onPointerMove={handlers.onPointerMove}
            onPointerUp={handlers.onPointerUp}
            onPointerCancel={handlers.onPointerCancel}
          >
            {celebration.overlay}

            {pieces.map((piece) => (
              <div
                key={`home-${piece.id}`}
                className={`sort-home ${piece.kind} ${piece.matched ? "matched" : ""} ${glowingTargetIds.has(piece.id) ? "proximity" : ""}`}
                style={{ left: piece.targetX, top: piece.targetY }}
              >
                {renderShape(piece.kind)}
              </div>
            ))}

            {pieces.map((piece) => (
              <button
                key={piece.id}
                className={`sort-piece ${piece.kind} ${piece.matched ? "matched" : ""} ${activeDragId === piece.id ? "dragging" : ""}`}
                style={{ left: piece.x, top: piece.y }}
                onPointerDown={(e) => {
                  audio.play("whoosh");
                  handlers.onPointerDown(e as any, piece as SnapPiece);
                }}
                disabled={piece.matched}
              >
                {renderShape(piece.kind)}
              </button>
            ))}

            {feedback === "win" ? <div className="round-chip">Todo en su lugar</div> : null}
          </div>
        </div>

        <aside className="side-panel">
          <StatCard label="Piezas" value={`${pieces.length}`} icon="🧩" />
          <StatCard label="Rondas" value={`${rounds}`} icon="🏠" />
          <div className="tip-card">
            <strong>Qué practica</strong>
            <p>Precisión, arrastre controlado y reconocimiento visual de figuras.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function createRound(familyMode: FamilyMode): Piece[] {
  const count = familyMode === "3-5" ? 3 : 5;
  const shuffled = [...shapeOrder].sort(() => Math.random() - 0.5);
  const kinds = shuffled.slice(0, count);

  const stageWidth = 700;
  const spacing = stageWidth / (count + 1);

  return kinds.map((kind, index) => ({
    id: `${kind}-${Date.now()}-${index}`,
    kind,
    x: spacing * (index + 1) - 46 + (Math.random() - 0.5) * 30,
    y: 280 + (Math.random() - 0.5) * 40,
    targetX: spacing * (index + 1) - 46,
    targetY: 100 + (index % 2) * 60,
    matched: false
  }));
}

function renderShape(kind: PieceKind) {
  switch (kind) {
    case "circle":
      return <span>●</span>;
    case "square":
      return <span>■</span>;
    case "triangle":
      return <span>▲</span>;
    case "star":
      return <span>★</span>;
    case "hexagon":
      return <span>⬡</span>;
    case "heart":
      return <span>♥</span>;
  }
}
