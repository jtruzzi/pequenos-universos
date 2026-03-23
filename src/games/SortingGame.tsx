import { useEffect, useRef, useState, type PointerEvent } from "react";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import type { FamilyMode } from "../types";

type PieceKind = "circle" | "square" | "triangle" | "star";

type Piece = {
  id: string;
  kind: PieceKind;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  matched: boolean;
};

const shapeOrder: PieceKind[] = ["circle", "square", "triangle", "star"];

export function SortingGame({
  familyMode,
  onHome
}: {
  familyMode: FamilyMode;
  onHome: () => void;
}) {
  const pointerIdRef = useRef<number | null>(null);
  const dragIdRef = useRef<string | null>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const [pieces, setPieces] = useState(() => createRound(familyMode));
  const [rounds, setRounds] = useState(0);
  const [feedback, setFeedback] = useState<"win" | null>(null);

  useEffect(() => {
    setPieces(createRound(familyMode));
    setFeedback(null);
  }, [familyMode]);

  useEffect(() => {
    if (!pieces.every((piece) => piece.matched)) {
      return;
    }

    setRounds((count) => count + 1);
    setFeedback("win");
    const timer = window.setTimeout(() => {
      setPieces(createRound(familyMode));
      setFeedback(null);
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [familyMode, pieces]);

  const beginDrag = (event: PointerEvent<HTMLButtonElement>, piece: Piece) => {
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
              x: clamp(nextX, 12, boardRect.width - 108),
              y: clamp(nextY, 12, boardRect.height - 108)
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
          Math.abs(piece.x - piece.homeX) < 40 &&
          Math.abs(piece.y - piece.homeY) < 40;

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
    <section className="play-screen sorting-screen">
      <TopBar
        title="Casitas de Formas"
        subtitle="Lleva cada forma a su casita del mismo dibujo"
        onHome={onHome}
      />

      <div className="game-layout">
        <div className="play-panel sort-panel">
          <div
            className={`sort-stage ${feedback === "win" ? "win" : ""}`}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            {pieces.map((piece) => (
              <div
                key={`home-${piece.id}`}
                className={`sort-home ${piece.kind} ${piece.matched ? "matched" : ""}`}
                style={{ left: piece.homeX, top: piece.homeY }}
              >
                {renderShape(piece.kind)}
              </div>
            ))}

            {pieces.map((piece) => (
              <button
                key={piece.id}
                className={`sort-piece ${piece.kind} ${piece.matched ? "matched" : ""}`}
                style={{ left: piece.x, top: piece.y }}
                onPointerDown={(event) => beginDrag(event, piece)}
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

function createRound(familyMode: FamilyMode) {
  const count = familyMode === "3-5" ? 3 : 4;
  const kinds = shapeOrder.slice(0, count);
  const pieceStartX = count === 3 ? 135 : 80;

  return kinds.map((kind, index) => ({
    id: `${kind}-${Date.now()}-${index}`,
    kind,
    x: pieceStartX + index * 135,
    y: 300 + (index % 2) * 12,
    homeX: 120 + index * 170,
    homeY: 110 + (index % 2) * 90,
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
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
