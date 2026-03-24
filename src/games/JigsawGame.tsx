import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useAudio } from "../audio/useAudio";
import { TopBar } from "../components/TopBar";
import { useCelebration } from "../effects/useCelebration";
import type { FamilyMode } from "../types";

type JigsawPiece = {
  id: number;
  col: number;
  row: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  matched: boolean;
};

const IMAGES = ["/jigsaw-princess.png", "/jigsaw-unicorns.png"];
const IMAGE_RATIO = 1536 / 1024; // h/w = 1.5

function randomImage(previous?: string): string {
  const pool = IMAGES.filter((src) => src !== previous);
  return pool[Math.floor(Math.random() * pool.length)] ?? IMAGES[0];
}

function createPuzzle(
  cols: number,
  rows: number,
  boardW: number,
  boardH: number,
  offsetX: number,
  offsetY: number,
  stageW: number,
  stageH: number
): JigsawPiece[] {
  const pieceW = boardW / cols;
  const pieceH = boardH / rows;
  const pieces: JigsawPiece[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const targetX = offsetX + col * pieceW;
      const targetY = offsetY + row * pieceH;

      // Scatter pieces around the stage, avoiding the board area
      let x: number;
      let y: number;
      const side = Math.random();
      if (side < 0.5) {
        // Left side
        x = Math.random() * (offsetX - pieceW - 10);
        y = Math.random() * (stageH - pieceH);
      } else {
        // Right side
        x = offsetX + boardW + 10 + Math.random() * (stageW - offsetX - boardW - pieceW - 10);
        y = Math.random() * (stageH - pieceH);
      }
      x = Math.max(4, Math.min(x, stageW - pieceW - 4));
      y = Math.max(4, Math.min(y, stageH - pieceH - 4));

      pieces.push({ id: row * cols + col, col, row, x, y, targetX, targetY, matched: false });
    }
  }

  return pieces.sort(() => Math.random() - 0.5);
}

export function JigsawGame({
  familyMode,
  onHome
}: {
  familyMode: FamilyMode;
  onHome: () => void;
}) {
  const audio = useAudio();
  const celebration = useCelebration();
  const roundCountRef = useRef(0);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const cols = familyMode === "3-5" ? 3 : 4;
  const rows = familyMode === "3-5" ? 4 : 6;

  const [imageSrc, setImageSrc] = useState(() => randomImage());

  // Stage dimensions — we'll measure from DOM
  const [stageSize, setStageSize] = useState({ w: 800, h: 500 });

  useEffect(() => {
    const measure = () => {
      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        setStageSize({ w: rect.width, h: rect.height });
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Board fills height, centered horizontally
  const boardH = stageSize.h * 0.92;
  const boardW = boardH / IMAGE_RATIO;
  const offsetX = (stageSize.w - boardW) / 2;
  const offsetY = (stageSize.h - boardH) / 2;
  const pieceW = boardW / cols;
  const pieceH = boardH / rows;

  const [pieces, setPieces] = useState<JigsawPiece[]>([]);
  const [done, setDone] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const pointerIdRef = useRef<number | null>(null);
  const dragIdRef = useRef<number | null>(null);
  const offsetRefDrag = useRef({ x: 0, y: 0 });

  useEffect(() => {
    audio.playMusic("calm");
  }, []);

  // Initialize pieces once we have stage measurements
  useEffect(() => {
    if (stageSize.w < 100) return;
    setPieces(createPuzzle(cols, rows, boardW, boardH, offsetX, offsetY, stageSize.w, stageSize.h));
    setDone(false);
    setInitialized(true);
  }, [familyMode, cols, rows, stageSize.w, stageSize.h, boardW, boardH, offsetX, offsetY]);

  useEffect(() => {
    if (!initialized || pieces.length === 0 || !pieces.every((p) => p.matched)) return;

    setDone(true);
    roundCountRef.current += 1;
    if (roundCountRef.current % 3 === 0) {
      celebration.megaCelebrate();
    } else {
      celebration.celebrate();
    }

    const timer = window.setTimeout(() => {
      setImageSrc((prev) => randomImage(prev));
      setPieces(createPuzzle(cols, rows, boardW, boardH, offsetX, offsetY, stageSize.w, stageSize.h));
      setDone(false);
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [pieces, initialized]);

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>, piece: JigsawPiece) => {
    if (piece.matched) return;
    audio.play("whoosh");
    const rect = e.currentTarget.getBoundingClientRect();
    pointerIdRef.current = e.pointerId;
    dragIdRef.current = piece.id;
    offsetRefDrag.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    e.preventDefault();

    setPieces((current) => {
      const dragged = current.find((p) => p.id === piece.id);
      if (!dragged) return current;
      return [...current.filter((p) => p.id !== piece.id), dragged];
    });
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId || dragIdRef.current === null) return;
    const stageRect = e.currentTarget.getBoundingClientRect();
    const nextX = e.clientX - stageRect.left - offsetRefDrag.current.x;
    const nextY = e.clientY - stageRect.top - offsetRefDrag.current.y;
    const currentId = dragIdRef.current;

    setPieces((current) =>
      current.map((p) =>
        p.id === currentId ? { ...p, x: nextX, y: nextY } : p
      )
    );
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId || dragIdRef.current === null) return;
    const currentId = dragIdRef.current;
    const snapDist = Math.max(pieceW, pieceH) * 0.35;

    setPieces((current) =>
      current.map((p) => {
        if (p.id !== currentId) return p;
        const near =
          Math.abs(p.x - p.targetX) < snapDist &&
          Math.abs(p.y - p.targetY) < snapDist;
        if (near) {
          audio.play("chime");
          return { ...p, x: p.targetX, y: p.targetY, matched: true };
        }
        return p;
      })
    );

    pointerIdRef.current = null;
    dragIdRef.current = null;
  };

  return (
    <section className="play-screen jigsaw-screen">
      <TopBar
        title="Rompecabezas"
        subtitle="Arrastrá cada pieza a su lugar"
        onHome={onHome}
        muted={audio.muted}
        onToggleMute={audio.toggleMute}
      />

      <div className="game-layout">
        <div className="play-panel jigsaw-panel">
          <div
            ref={stageRef}
            className={`jigsaw-stage ${done ? "done" : ""}`}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {/* Ghost image showing where pieces go */}
            <div
              className="jigsaw-ghost"
              style={{
                left: offsetX,
                top: offsetY,
                width: boardW,
                height: boardH,
                backgroundImage: `url(${imageSrc})`,
                backgroundSize: `${boardW}px ${boardH}px`
              }}
            />

            {/* Draggable pieces */}
            {pieces.map((piece) => (
              <button
                key={piece.id}
                className={`jigsaw-piece ${piece.matched ? "matched" : ""}`}
                style={{
                  left: piece.x,
                  top: piece.y,
                  width: pieceW,
                  height: pieceH,
                  "--bg-x": `-${piece.col * pieceW}px`,
                  "--bg-y": `-${piece.row * pieceH}px`,
                  "--bg-w": `${boardW}px`,
                  "--bg-h": `${boardH}px`,
                  backgroundImage: `url(${imageSrc})`,
                  backgroundPosition: `var(--bg-x) var(--bg-y)`,
                  backgroundSize: `var(--bg-w) var(--bg-h)`
                } as CSSProperties}
                onPointerDown={(e) => handlePointerDown(e, piece)}
                disabled={piece.matched}
              />
            ))}

            {done ? <div className="round-chip">Rompecabezas completo</div> : null}
            {celebration.overlay}
          </div>
        </div>
      </div>
    </section>
  );
}
