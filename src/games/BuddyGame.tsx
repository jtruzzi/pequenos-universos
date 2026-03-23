import { useEffect, useRef, useState, type PointerEvent } from "react";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import type { FamilyMode } from "../types";

type BuddyPart = {
  id: string;
  kind: string;
  emoji: string;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  matched: boolean;
};

type BuddyTemplate = {
  kind: string;
  emoji: string;
  homeX: number;
  homeY: number;
  startX: number;
  startY: number;
};

const partTemplates: BuddyTemplate[] = [
  {
    kind: "eyes",
    emoji: "👀",
    homeX: 248,
    homeY: 212,
    startX: 92,
    startY: 352
  },
  {
    kind: "nose",
    emoji: "👃",
    homeX: 378,
    homeY: 212,
    startX: 222,
    startY: 352
  },
  {
    kind: "bow",
    emoji: "🎀",
    homeX: 312,
    homeY: 308,
    startX: 352,
    startY: 352
  },
  {
    kind: "sparkle",
    emoji: "✨",
    homeX: 314,
    homeY: 108,
    startX: 482,
    startY: 352
  }
];

export function BuddyGame({
  familyMode,
  onHome
}: {
  familyMode: FamilyMode;
  onHome: () => void;
}) {
  const pointerIdRef = useRef<number | null>(null);
  const dragIdRef = useRef<string | null>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const [pieces, setPieces] = useState(() => createBuddyRound(familyMode));
  const [buddies, setBuddies] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setPieces(createBuddyRound(familyMode));
    setDone(false);
  }, [familyMode]);

  useEffect(() => {
    if (!pieces.every((piece) => piece.matched)) {
      return;
    }

    setDone(true);
    setBuddies((count) => count + 1);
    const timer = window.setTimeout(() => {
      setPieces(createBuddyRound(familyMode));
      setDone(false);
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [familyMode, pieces]);

  const beginDrag = (event: PointerEvent<HTMLButtonElement>, piece: BuddyPart) => {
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
              x: clamp(nextX, 12, boardRect.width - 92),
              y: clamp(nextY, 12, boardRect.height - 92)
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

        const nearHome =
          Math.abs(piece.x - piece.homeX) < 36 &&
          Math.abs(piece.y - piece.homeY) < 36;

        if (nearHome) {
          return { ...piece, x: piece.homeX, y: piece.homeY, matched: true };
        }

        return piece;
      })
    );

    pointerIdRef.current = null;
    dragIdRef.current = null;
  };

  return (
    <section className="play-screen buddy-screen">
      <TopBar
        title="Arma tu Amiguito"
        subtitle="Arrastra ojos y accesorios a su lugar para completar la carita"
        onHome={onHome}
      />

      <div className="game-layout">
        <div className="play-panel buddy-panel">
          <div
            className={`buddy-stage ${done ? "done" : ""}`}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <div className="buddy-tray" aria-hidden="true" />
            <div className="buddy-body">🙂</div>

            {pieces.map((piece) => (
              <div
                key={`slot-${piece.id}`}
                className={`buddy-slot ${piece.kind} ${piece.matched ? "matched" : ""}`}
                style={{ left: piece.homeX, top: piece.homeY }}
              />
            ))}

            {pieces.map((piece) => (
              <button
                key={piece.id}
                className={`buddy-part ${piece.matched ? "matched" : ""}`}
                style={{ left: piece.x, top: piece.y }}
                onPointerDown={(event) => beginDrag(event, piece)}
                disabled={piece.matched}
              >
                {piece.emoji}
              </button>
            ))}

            {done ? <div className="round-chip">Amiguito listo</div> : null}
          </div>
        </div>

        <aside className="side-panel">
          <StatCard label="Piezas" value={`${pieces.length}`} icon="✨" />
          <StatCard label="Caritas armadas" value={`${buddies}`} icon="👾" />
          <div className="tip-card">
            <strong>Qué practica</strong>
            <p>Arrastre fino y ubicación espacial en una figura grande y amigable.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function createBuddyRound(familyMode: FamilyMode) {
  const count = familyMode === "3-5" ? 3 : 4;
  return partTemplates.slice(0, count).map((template, index) => ({
    id: `${template.kind}-${Date.now()}-${index}`,
    kind: template.kind,
    emoji: template.emoji,
    x: template.startX,
    y: template.startY,
    homeX: template.homeX,
    homeY: template.homeY,
    matched: false
  }));
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
