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

type JigsawImage = { src: string; ratio: number };

const IMAGES: JigsawImage[] = [
  { src: "/jigsaw-princess.png", ratio: 1536 / 1024 },
  { src: "/jigsaw-unicorns.png", ratio: 1536 / 1024 },
  { src: "/jigsaw-frozen.png", ratio: 1536 / 1024 },
  { src: "/jigsaw-kpop.png", ratio: 1536 / 1024 },
  { src: "/jigsaw-1.png", ratio: 1024 / 1536 },
  { src: "/jigsaw-2.png", ratio: 1024 / 1536 }
];

function randomImage(previous?: string): JigsawImage {
  const pool = IMAGES.filter((img) => img.src !== previous);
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

  const totalPieces = cols * rows;
  const leftMargin = offsetX;
  const rightMargin = stageW - offsetX - boardW;

  // Stack pieces in columns on left and right sides
  // Split pieces roughly half-and-half between sides
  const leftCount = Math.ceil(totalPieces / 2);
  const rightCount = totalPieces - leftCount;

  // Calculate how many fit per column on each side
  const leftColsAvail = Math.max(1, Math.floor(leftMargin / (pieceW + 4)));
  const rightColsAvail = Math.max(1, Math.floor(rightMargin / (pieceW + 4)));
  const leftRowsPerCol = Math.ceil(leftCount / leftColsAvail);
  const rightRowsPerCol = Math.ceil(rightCount / rightColsAvail);

  let pieceIndex = 0;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const targetX = offsetX + col * pieceW;
      const targetY = offsetY + row * pieceH;

      let x: number;
      let y: number;

      if (pieceIndex < leftCount) {
        // Place on left side in a neat grid
        const li = pieceIndex;
        const lCol = li % leftColsAvail;
        const lRow = Math.floor(li / leftColsAvail);
        const ySpacing = Math.min(pieceH + 4, (stageH - 8) / leftRowsPerCol);
        x = 4 + lCol * (pieceW + 4);
        y = 4 + lRow * ySpacing;
      } else {
        // Place on right side in a neat grid
        const ri = pieceIndex - leftCount;
        const rCol = ri % rightColsAvail;
        const rRow = Math.floor(ri / rightColsAvail);
        const ySpacing = Math.min(pieceH + 4, (stageH - 8) / rightRowsPerCol);
        x = offsetX + boardW + 4 + rCol * (pieceW + 4);
        y = 4 + rRow * ySpacing;
      }

      x = Math.max(4, Math.min(x, stageW - pieceW - 4));
      y = Math.max(4, Math.min(y, stageH - pieceH - 4));

      pieces.push({ id: row * cols + col, col, row, x, y, targetX, targetY, matched: false });
      pieceIndex++;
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

  const [image, setImage] = useState(() => randomImage());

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

  // Board must leave room on sides for pieces
  const isLandscape = image.ratio < 1;
  const maxBoardW = stageSize.w * (isLandscape ? 0.55 : 0.48);
  const maxBoardH = stageSize.h * 0.92;
  // Pick the smaller constraint
  const boardW = Math.min(maxBoardW, maxBoardH / image.ratio);
  const boardH = boardW * image.ratio;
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
      setImage((prev) => randomImage(prev.src));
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
    const snapDist = Math.max(pieceW, pieceH) * 0.6;

    setPieces((current) => {
      const dragged = current.find((p) => p.id === currentId);
      if (!dragged || dragged.matched) return current;

      // Check if close to its own target
      const nearOwn =
        Math.abs(dragged.x - dragged.targetX) < snapDist &&
        Math.abs(dragged.y - dragged.targetY) < snapDist;

      if (nearOwn) {
        audio.play("chime");
        return current.map((p) =>
          p.id === currentId ? { ...p, x: p.targetX, y: p.targetY, matched: true } : p
        );
      }

      return current;
    });

    pointerIdRef.current = null;
    dragIdRef.current = null;
  };

  return (
    <section className="play-screen jigsaw-screen">
      <TopBar
        title="Rompecabezas"
        subtitle="Arrastrá cada pieza a su lugar"
        onHome={onHome}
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
                backgroundImage: `url(${image.src})`,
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
                  backgroundImage: `url(${image.src})`,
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
