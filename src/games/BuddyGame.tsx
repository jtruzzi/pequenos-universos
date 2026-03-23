import { useEffect, useRef, useState } from "react";
import { useAudio } from "../audio/useAudio";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import { useCelebration } from "../effects/useCelebration";
import { useSnapDrag } from "../hooks/useSnapDrag";
import type { FamilyMode, SnapPiece } from "../types";

type BuddyPart = SnapPiece & {
  kind: string;
  emoji: string;
};

type BuddyRound = {
  face: string;
  pieces: BuddyPart[];
};

type CharacterBase = {
  face: string;
  parts: { kind: string; emoji: string }[];
};

const characterBases: CharacterBase[] = [
  {
    face: "🙂",
    parts: [
      { kind: "left-eye", emoji: "👁️" },
      { kind: "right-eye", emoji: "👁️" },
      { kind: "mouth", emoji: "👄" },
      { kind: "accessory", emoji: "🎀" },
      { kind: "crown", emoji: "✨" }
    ]
  },
  {
    face: "🐱",
    parts: [
      { kind: "left-eye", emoji: "👁️" },
      { kind: "right-eye", emoji: "👁️" },
      { kind: "mouth", emoji: "👅" },
      { kind: "accessory", emoji: "🎀" },
      { kind: "crown", emoji: "🐟" }
    ]
  },
  {
    face: "🐻",
    parts: [
      { kind: "left-eye", emoji: "👁️" },
      { kind: "right-eye", emoji: "👁️" },
      { kind: "mouth", emoji: "🍯" },
      { kind: "accessory", emoji: "🧣" },
      { kind: "crown", emoji: "⭐" }
    ]
  },
  {
    face: "👽",
    parts: [
      { kind: "left-eye", emoji: "👁️" },
      { kind: "right-eye", emoji: "👁️" },
      { kind: "mouth", emoji: "👄" },
      { kind: "accessory", emoji: "🎩" },
      { kind: "crown", emoji: "🛸" }
    ]
  }
];

const slotPositions: Record<string, { targetX: number; targetY: number }> = {
  "left-eye": { targetX: 290, targetY: 170 },
  "right-eye": { targetX: 410, targetY: 170 },
  "mouth": { targetX: 350, targetY: 230 },
  "accessory": { targetX: 350, targetY: 290 },
  "crown": { targetX: 350, targetY: 100 }
};

const trayStartPositions: { x: number; y: number }[] = [
  { x: 80, y: 380 },
  { x: 222, y: 380 },
  { x: 350, y: 380 },
  { x: 478, y: 380 },
  { x: 620, y: 380 }
];

export function BuddyGame({
  familyMode,
  onHome
}: {
  familyMode: FamilyMode;
  onHome: () => void;
}) {
  const audio = useAudio();
  const celebration = useCelebration();
  const roundCountRef = useRef(0);
  const previousBaseRef = useRef<string | undefined>(undefined);

  const [round, setRound] = useState<BuddyRound>(() => {
    const result = createBuddyRound(familyMode, undefined);
    previousBaseRef.current = result.face;
    return result;
  });
  const [buddies, setBuddies] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    audio.playMusic("whimsical");
  }, []);

  useEffect(() => {
    const result = createBuddyRound(familyMode, previousBaseRef.current);
    previousBaseRef.current = result.face;
    setRound(result);
    setDone(false);
  }, [familyMode]);

  const setPieces = (updater: (current: SnapPiece[]) => SnapPiece[]) => {
    setRound((current) => ({
      ...current,
      pieces: updater(current.pieces) as BuddyPart[]
    }));
  };

  const snapDrag = useSnapDrag({
    pieces: round.pieces,
    setPieces,
    onSnap: () => {
      audio.play("chime");
    }
  });

  useEffect(() => {
    if (round.pieces.length === 0 || !round.pieces.every((piece) => piece.matched)) {
      return;
    }

    setDone(true);
    setBuddies((count) => count + 1);
    roundCountRef.current += 1;

    if (roundCountRef.current % 5 === 0) {
      celebration.megaCelebrate();
    } else {
      celebration.celebrate();
    }

    const timer = window.setTimeout(() => {
      const result = createBuddyRound(familyMode, previousBaseRef.current);
      previousBaseRef.current = result.face;
      setRound(result);
      setDone(false);
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [familyMode, round.pieces]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>, piece: BuddyPart) => {
    if (!piece.matched) {
      audio.play("whoosh");
    }
    snapDrag.handlers.onPointerDown(e, piece);
  };

  return (
    <section className="play-screen buddy-screen">
      <TopBar
        title="Arma tu Amiguito"
        subtitle="Arrastra ojos y accesorios a su lugar para completar la carita"
        onHome={onHome}
        muted={audio.muted}
        onToggleMute={audio.toggleMute}
      />

      <div className="game-layout">
        <div className="play-panel buddy-panel">
          <div
            className={`buddy-stage ${done ? "done" : ""}`}
            onPointerMove={snapDrag.handlers.onPointerMove}
            onPointerUp={snapDrag.handlers.onPointerUp}
            onPointerCancel={snapDrag.handlers.onPointerCancel}
          >
            <div className="buddy-tray" aria-hidden="true" />
            <div className="buddy-body">{round.face}</div>

            {round.pieces.map((piece) => (
              <div
                key={`slot-${piece.id}`}
                className={`buddy-slot ${piece.kind} ${piece.matched ? "matched" : ""} ${snapDrag.glowingTargetIds.has(piece.id) ? "glow" : ""}`}
                style={{ left: piece.targetX, top: piece.targetY }}
              />
            ))}

            {round.pieces.map((piece) => (
              <button
                key={piece.id}
                className={`buddy-part ${piece.matched ? "matched" : ""} ${snapDrag.activeDragId === piece.id ? "dragging" : ""}`}
                style={{ left: piece.x, top: piece.y }}
                onPointerDown={(e) => handlePointerDown(e, piece)}
                disabled={piece.matched}
              >
                {piece.emoji}
              </button>
            ))}

            {done ? <div className="round-chip">Amiguito listo</div> : null}
            {celebration.overlay}
          </div>
        </div>

        <aside className="side-panel">
          <StatCard label="Piezas" value={`${round.pieces.length}`} icon="✨" />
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

function createBuddyRound(familyMode: FamilyMode, previousFace?: string): BuddyRound {
  const pool = characterBases.filter((base) => base.face !== previousFace);
  const base = pool[Math.floor(Math.random() * pool.length)] ?? characterBases[0];
  const count = familyMode === "3-5" ? 4 : 5;

  const pieces: BuddyPart[] = base.parts.slice(0, count).map((part, index) => {
    const slot = slotPositions[part.kind];
    const tray = trayStartPositions[index] ?? trayStartPositions[0];
    return {
      id: `${part.kind}-${Date.now()}-${index}`,
      kind: part.kind,
      emoji: part.emoji,
      x: tray.x,
      y: tray.y,
      targetX: slot.targetX,
      targetY: slot.targetY,
      matched: false
    };
  });

  return { face: base.face, pieces };
}
