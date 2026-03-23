import { useEffect, useRef, useState } from "react";
import { useAudio } from "../audio/useAudio";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import { randomPack } from "../data/memoryPacks";
import { useCelebration } from "../effects/useCelebration";
import type { FamilyMode, MemoryTile } from "../types";

export function MemoryGame({
  familyMode,
  wins,
  onHome,
  onWin
}: {
  familyMode: FamilyMode;
  wins: number;
  onHome: () => void;
  onWin: () => void;
}) {
  const pairCount = familyMode === "3-5" ? 8 : 10;
  const [tiles, setTiles] = useState<MemoryTile[]>(() => makeBoard(pairCount));
  const [selected, setSelected] = useState<number[]>([]);
  const [turns, setTurns] = useState(0);
  const [roundWon, setRoundWon] = useState(false);
  const roundCountRef = useRef(0);

  const audio = useAudio();
  const celebration = useCelebration();

  useEffect(() => {
    audio.playMusic("calm");
  }, []);

  useEffect(() => {
    setTiles(makeBoard(pairCount));
    setSelected([]);
    setTurns(0);
    setRoundWon(false);
  }, [pairCount]);

  useEffect(() => {
    if (selected.length !== 2) {
      return;
    }

    const [firstId, secondId] = selected;
    const first = tiles.find((tile) => tile.id === firstId);
    const second = tiles.find((tile) => tile.id === secondId);

    if (!first || !second) {
      return;
    }

    if (first.symbol === second.symbol) {
      audio.play("chime");
      const timer = window.setTimeout(() => {
        setTiles((current) =>
          current.map((tile) =>
            tile.id === firstId || tile.id === secondId ? { ...tile, matched: true } : tile
          )
        );
        setSelected([]);
      }, 280);

      return () => window.clearTimeout(timer);
    }

    audio.play("buzz");
    const timer = window.setTimeout(() => {
      setTiles((current) =>
        current.map((tile) =>
          tile.id === firstId || tile.id === secondId ? { ...tile, flipped: false } : tile
        )
      );
      setSelected([]);
    }, 760);

    return () => window.clearTimeout(timer);
  }, [selected, tiles]);

  useEffect(() => {
    if (!roundWon && tiles.length > 0 && tiles.every((tile) => tile.matched)) {
      setRoundWon(true);
      onWin();
    }
  }, [onWin, roundWon, tiles]);

  useEffect(() => {
    if (!roundWon) {
      return;
    }

    roundCountRef.current += 1;
    if (roundCountRef.current % 5 === 0) {
      celebration.megaCelebrate();
    } else {
      celebration.celebrate();
    }

    const timer = window.setTimeout(() => {
      setTiles(makeBoard(pairCount));
      setSelected([]);
      setTurns(0);
      setRoundWon(false);
    }, 1400);

    return () => window.clearTimeout(timer);
  }, [pairCount, roundWon]);

  return (
    <section className="play-screen memory-screen">
      <TopBar
        title="Parejas del Bosque"
        subtitle="Un montón de cartas, iconos gigantes y ronda nueva al terminar"
        onHome={onHome}
        muted={audio.muted}
        onToggleMute={audio.toggleMute}
      />

      <div className="game-layout">
        <div className="play-panel">
          {celebration.overlay}
          <div className={`memory-grid memory-grid-${pairCount} ${roundWon ? "round-won" : ""}`}>
            {tiles.map((tile) => (
              <button
                key={tile.id}
                className={`memory-tile ${tile.flipped || tile.matched ? "open" : ""}`}
                onClick={() => {
                  if (tile.flipped || tile.matched || selected.length === 2) {
                    return;
                  }

                  audio.play("pop");
                  setTiles((current) =>
                    current.map((entry) =>
                      entry.id === tile.id ? { ...entry, flipped: true } : entry
                    )
                  );
                  setSelected((current) => [...current, tile.id]);
                  setTurns((count) => count + 1);
                }}
                aria-label="Dar vuelta carta"
              >
                <div className="memory-inner">
                  <div className="memory-front">🍭</div>
                  <div className="memory-back">{tile.symbol}</div>
                </div>
              </button>
            ))}
          </div>

          {roundWon ? (
            <div className="win-banner">
              <strong>Bravo</strong>
              <p>Mezclando cartas nuevas...</p>
            </div>
          ) : null}
        </div>

        <aside className="side-panel">
          <StatCard label="Cartas" value={`${pairCount * 2}`} icon="🃏" />
          <StatCard label="Rondas ganadas" value={`${wins}`} icon="🏆" />
          <StatCard label="Toques" value={`${turns}`} icon="👆" />
        </aside>
      </div>
    </section>
  );
}

function makeBoard(pairCount: number) {
  const chosen = randomPack().symbols.slice(0, pairCount);
  return [...chosen, ...chosen]
    .map((symbol, index) => ({
      id: index + Math.random(),
      symbol,
      flipped: false,
      matched: false
    }))
    .sort(() => Math.random() - 0.5);
}
