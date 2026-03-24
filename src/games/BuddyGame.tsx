import { useEffect, useRef, useState } from "react";
import { useAudio } from "../audio/useAudio";
import { TopBar } from "../components/TopBar";
import { useCelebration } from "../effects/useCelebration";
import { useSnapDrag } from "../hooks/useSnapDrag";
import type { FamilyMode, SnapPiece } from "../types";

type BuddyPart = SnapPiece & {
  kind: string;
  emoji: string;
};

type BuddyRound = {
  color: string;
  pieces: BuddyPart[];
};

type AccessorySet = {
  hat: string;
  glasses: string;
  mouth: string;
  bowtie: string;
  shoes: string;
};

const accessorySets: AccessorySet[] = [
  { hat: "🎩", glasses: "🕶️", mouth: "👄", bowtie: "🎀", shoes: "👟" },
  { hat: "👑", glasses: "🤿", mouth: "👅", bowtie: "🧣", shoes: "🩰" },
  { hat: "🎓", glasses: "👓", mouth: "💋", bowtie: "🎗️", shoes: "🥾" },
  { hat: "⛑️", glasses: "🥽", mouth: "😛", bowtie: "🏅", shoes: "👢" },
  { hat: "🪖", glasses: "😎", mouth: "🤪", bowtie: "💎", shoes: "⛸️" }
];

const faceColors = ["#FFD93D", "#FF9EC0", "#A0E7FF", "#B8F5B0", "#E0B0FF", "#FFB385"];

// Slot positions relative to a face centered at (350, 210) in the stage
const slotPositions: Record<string, { targetX: number; targetY: number }> = {
  hat:     { targetX: 310, targetY: 50 },
  glasses: { targetX: 310, targetY: 175 },
  mouth:   { targetX: 310, targetY: 265 },
  bowtie:  { targetX: 310, targetY: 340 },
  shoes:   { targetX: 310, targetY: 420 }
};

const trayX = [80, 190, 300, 410, 520];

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

  const [round, setRound] = useState<BuddyRound>(() => createBuddyRound(familyMode));
  const [, setBuddies] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    audio.playMusic("whimsical");
  }, []);

  useEffect(() => {
    setRound(createBuddyRound(familyMode));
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
    snapRadius: 50,
    glowRadius: 70,
    onSnap: () => audio.play("chime")
  });

  useEffect(() => {
    if (round.pieces.length === 0 || !round.pieces.every((p) => p.matched)) {
      return;
    }

    setDone(true);
    setBuddies((c) => c + 1);
    roundCountRef.current += 1;

    if (roundCountRef.current % 5 === 0) {
      celebration.megaCelebrate();
    } else {
      celebration.celebrate();
    }

    const timer = window.setTimeout(() => {
      setRound(createBuddyRound(familyMode));
      setDone(false);
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [familyMode, round.pieces]);

  return (
    <section className="play-screen buddy-screen">
      <TopBar
        title="Arma tu Amiguito"
        subtitle="Arrastra cada accesorio a su lugar"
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
            {/* Simple drawn face — a big colored circle with dot eyes and a smile */}
            <div
              className="buddy-face"
              style={{ background: round.color }}
            >
              <div className="buddy-eyes">
                <span className="buddy-eye" />
                <span className="buddy-eye" />
              </div>
              <div className="buddy-smile" />
            </div>

            {/* Accessory target slots */}
            {round.pieces.map((piece) => (
              <div
                key={`slot-${piece.id}`}
                className={`buddy-slot ${piece.matched ? "matched" : ""} ${snapDrag.glowingTargetIds.has(piece.id) ? "proximity" : ""}`}
                style={{ left: piece.targetX, top: piece.targetY }}
              />
            ))}

            {/* Draggable accessory pieces */}
            {round.pieces.map((piece) => (
              <button
                key={piece.id}
                className={`buddy-part ${piece.matched ? "matched" : ""}`}
                style={{ left: piece.x, top: piece.y }}
                onPointerDown={(e) => {
                  if (!piece.matched) audio.play("whoosh");
                  snapDrag.handlers.onPointerDown(e, piece);
                }}
                disabled={piece.matched}
              >
                {piece.emoji}
              </button>
            ))}

            {done ? <div className="round-chip">Amiguito listo</div> : null}
            {celebration.overlay}
          </div>
        </div>
      </div>
    </section>
  );
}

function createBuddyRound(familyMode: FamilyMode): BuddyRound {
  const set = accessorySets[Math.floor(Math.random() * accessorySets.length)];
  const color = faceColors[Math.floor(Math.random() * faceColors.length)];
  const count = familyMode === "3-5" ? 3 : 5;

  const allParts: { kind: string; emoji: string }[] = [
    { kind: "hat", emoji: set.hat },
    { kind: "glasses", emoji: set.glasses },
    { kind: "mouth", emoji: set.mouth },
    { kind: "bowtie", emoji: set.bowtie },
    { kind: "shoes", emoji: set.shoes }
  ];

  const selected = allParts.slice(0, count);

  const pieces: BuddyPart[] = selected.map((part, index) => {
    const slot = slotPositions[part.kind];
    return {
      id: `${part.kind}-${Date.now()}-${index}`,
      kind: part.kind,
      emoji: part.emoji,
      x: trayX[index],
      y: 500,
      targetX: slot.targetX,
      targetY: slot.targetY,
      matched: false
    };
  });

  return { color, pieces };
}
