import { useEffect, useRef, useState, type PointerEvent } from "react";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import type { FamilyMode } from "../types";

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

type FoodTemplate = {
  emoji: string;
  friendEmoji: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
};

const foodTemplates: FoodTemplate[] = [
  {
    emoji: "🍎",
    friendEmoji: "🐰",
    startX: 92,
    startY: 372,
    targetX: 128,
    targetY: 276
  },
  {
    emoji: "🍌",
    friendEmoji: "🐻",
    startX: 238,
    startY: 372,
    targetX: 312,
    targetY: 220
  },
  {
    emoji: "🍓",
    friendEmoji: "🐥",
    startX: 384,
    startY: 372,
    targetX: 496,
    targetY: 276
  },
  {
    emoji: "🥕",
    friendEmoji: "🐱",
    startX: 530,
    startY: 372,
    targetX: 680,
    targetY: 220
  }
];

export function FeedingGame({
  familyMode,
  onHome
}: {
  familyMode: FamilyMode;
  onHome: () => void;
}) {
  const pointerIdRef = useRef<number | null>(null);
  const dragIdRef = useRef<string | null>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const [pieces, setPieces] = useState(() => createFeedingRound(familyMode));
  const [served, setServed] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setPieces(createFeedingRound(familyMode));
    setDone(false);
  }, [familyMode]);

  useEffect(() => {
    if (!pieces.every((piece) => piece.matched)) {
      return;
    }

    setDone(true);
    setServed((count) => count + 1);
    const timer = window.setTimeout(() => {
      setPieces(createFeedingRound(familyMode));
      setDone(false);
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [familyMode, pieces]);

  const beginDrag = (event: PointerEvent<HTMLButtonElement>, piece: FoodPiece) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerIdRef.current = event.pointerId;
    dragIdRef.current = piece.id;
    offsetRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointerIdRef.current || pointerIdRef.current !== event.pointerId || !dragIdRef.current) {
      return;
    }

    const boardRect = event.currentTarget.getBoundingClientRect();
    const nextX = event.clientX - boardRect.left - offsetRef.current.x;
    const nextY = event.clientY - boardRect.top - offsetRef.current.y;

    setPieces((current) =>
      current.map((piece) =>
        piece.id === dragIdRef.current
          ? {
              ...piece,
              x: clamp(nextX, 12, boardRect.width - 96),
              y: clamp(nextY, 12, boardRect.height - 96)
            }
          : piece
      )
    );
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointerIdRef.current || pointerIdRef.current !== event.pointerId || !dragIdRef.current) {
      return;
    }

    const currentId = dragIdRef.current;
    setPieces((current) =>
      current.map((piece) => {
        if (piece.id !== currentId) {
          return piece;
        }

        const nearTarget =
          Math.abs(piece.x - piece.targetX) < 44 &&
          Math.abs(piece.y - piece.targetY) < 44;

        if (nearTarget) {
          return { ...piece, x: piece.targetX, y: piece.targetY, matched: true };
        }

        return piece;
      })
    );

    pointerIdRef.current = null;
    dragIdRef.current = null;
  };

  return (
    <section className="play-screen feeding-screen">
      <TopBar
        title="Dale de Comer"
        subtitle="Arrastra la comida hasta la boca para servir a todos"
        onHome={onHome}
      />

      <div className="game-layout">
        <div className="play-panel feeding-panel">
          <div
            className={`feeding-stage ${done ? "done" : ""}`}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <div className="feeding-tray" aria-hidden="true" />
            <div className="feeding-friends">
              {pieces.map((piece) => (
                <div
                  key={`friend-${piece.id}`}
                  className={`friend-card ${piece.matched ? "fed" : ""}`}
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
                onPointerDown={(event) => beginDrag(event, piece)}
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

function createFeedingRound(familyMode: FamilyMode) {
  const count = familyMode === "3-5" ? 3 : 4;
  return foodTemplates.slice(0, count).map((template, index) => ({
    id: `${template.emoji}-${Date.now()}-${index}`,
    emoji: template.emoji,
    friendEmoji: template.friendEmoji,
    x: template.startX,
    y: template.startY,
    targetX: template.targetX,
    targetY: template.targetY,
    matched: false
  }));
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
