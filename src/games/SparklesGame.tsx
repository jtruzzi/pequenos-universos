import { useEffect, useState, type CSSProperties } from "react";
import type { Bubble, ConfettiBurst, FamilyMode } from "../types";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";

export function SparklesGame({
  familyMode,
  sparkles,
  onHome,
  onCelebrate
}: {
  familyMode: FamilyMode;
  sparkles: number;
  onHome: () => void;
  onCelebrate: () => void;
}) {
  const target = familyMode === "3-5" ? 12 : 20;
  const [bursts, setBursts] = useState<Bubble[]>([]);
  const [confettiBursts, setConfettiBursts] = useState<ConfettiBurst[]>([]);
  const [localScore, setLocalScore] = useState(0);
  const [livesLeft, setLivesLeft] = useState(3);
  const [isMissing, setIsMissing] = useState(false);
  const [roundLost, setRoundLost] = useState(false);

  useEffect(() => {
    setLocalScore(0);
    setLivesLeft(3);
    setRoundLost(false);
  }, [familyMode]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBursts((current) => {
        const nextBubble: Bubble = {
          id: Date.now() + Math.random(),
          x: 8 + Math.random() * 84,
          y: 18 + Math.random() * 62,
          size: 84 + Math.random() * 70,
          hue: Math.round(Math.random() * 360)
        };
        return [...current.slice(-9), nextBubble];
      });
    }, 900);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (localScore >= target) {
      onCelebrate();
      setLocalScore(0);
      setLivesLeft(3);
    }
  }, [localScore, onCelebrate, target]);

  useEffect(() => {
    if (!isMissing) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsMissing(false);
    }, 420);

    return () => window.clearTimeout(timer);
  }, [isMissing]);

  const popBubble = (bubble: Bubble) => {
    setBursts((current) => current.filter((entry) => entry.id !== bubble.id));
    setConfettiBursts((current) => [
      ...current,
      { id: Date.now() + Math.random(), x: bubble.x, y: bubble.y, hue: bubble.hue }
    ]);
    setLocalScore((count) => count + 1);
  };

  const resetRound = () => {
    setLocalScore(0);
    setLivesLeft(3);
    setRoundLost(false);
    setBursts([]);
    setConfettiBursts([]);
  };

  const handleMiss = () => {
    if (roundLost) {
      return;
    }

    setIsMissing(true);
    setLivesLeft((current) => {
      const next = current - 1;
      if (next <= 0) {
        setRoundLost(true);
      }
      return Math.max(next, 0);
    });
  };

  useEffect(() => {
    if (confettiBursts.length === 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setConfettiBursts((current) => current.slice(1));
    }, 650);

    return () => window.clearTimeout(timer);
  }, [confettiBursts]);

  return (
    <section className="play-screen sparkles-screen">
      <TopBar
        title="Lluvia de Chispas"
        subtitle="Toca burbujas grandes para llenar el cielo"
        onHome={onHome}
      />

      <div className="game-layout">
        <div className="play-panel large-panel">
          <div
            className={`bubble-stage ${isMissing ? "miss" : ""} ${roundLost ? "lost" : ""}`}
            onClick={() => {
              handleMiss();
            }}
          >
            {bursts.map((bubble) => (
              <button
                key={bubble.id}
                className="bubble"
                style={
                  {
                    left: `calc(${bubble.x}% - ${bubble.size / 2}px)`,
                    top: `calc(${bubble.y}% - ${bubble.size / 2}px)`,
                    width: `${bubble.size}px`,
                    height: `${bubble.size}px`,
                    "--bubble-hue": `${bubble.hue}`
                  } as CSSProperties
                }
                onClick={(event) => {
                  event.stopPropagation();
                  popBubble(bubble);
                }}
                aria-label="Explotar burbuja"
                disabled={roundLost}
              >
                <span>{bubble.hue % 2 === 0 ? "✨" : "⭐"}</span>
              </button>
            ))}

            {confettiBursts.map((burst) => (
              <div
                key={burst.id}
                className="confetti-burst"
                style={
                  {
                    left: `${burst.x}%`,
                    top: `${burst.y}%`,
                    "--burst-hue": `${burst.hue}`
                  } as CSSProperties
                }
                aria-hidden="true"
              >
                {Array.from({ length: 12 }).map((_, index) => (
                  <span
                    key={index}
                    className="confetti-piece"
                    style={
                      {
                        "--piece-rotate": `${index * 30}deg`,
                        "--piece-delay": `${index * 18}ms`
                      } as CSSProperties
                    }
                  />
                ))}
                <span className="bubble-pop-ring" />
              </div>
            ))}

            {isMissing ? <div className="miss-flash" aria-hidden="true" /> : null}

            {roundLost ? (
              <div className="loss-banner">
                <strong>Uy</strong>
                <p>Se fueron las 3 vidas. Tocá para empezar otra vez.</p>
                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    resetRound();
                  }}
                >
                  Otra vez
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <aside className="side-panel">
          <StatCard label="Vuelta actual" value={`${localScore}/${target}`} icon="🎯" />
          <StatCard label="Vidas" value={"❤️".repeat(livesLeft) || "0"} icon="🫀" />
          <StatCard label="Fiestas completas" value={`${sparkles}`} icon="🎉" />
          <div className="tip-card">
            <strong>Idea de producto</strong>
            <p>
              Este rincón puede crecer a pintura con dedos, globos sorpresa o juegos de causa y
              efecto.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
