import { useEffect, useState } from "react";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import type { FamilyMode } from "../types";

type FeedbackState = "hit" | "miss" | "win" | null;

export function MusicGame({
  familyMode,
  bestCombo,
  onHome,
  onCombo
}: {
  familyMode: FamilyMode;
  bestCombo: number;
  onHome: () => void;
  onCombo: (nextCombo: number) => void;
}) {
  const goal = familyMode === "3-5" ? 6 : 10;
  const [isBeatActive, setIsBeatActive] = useState(false);
  const [successes, setSuccesses] = useState(0);
  const [roundsFinished, setRoundsFinished] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [roundDone, setRoundDone] = useState(false);

  useEffect(() => {
    setSuccesses(0);
    setFeedback(null);
    setRoundDone(false);
  }, [familyMode]);

  useEffect(() => {
    if (roundDone) {
      return;
    }

    const cycleMs = familyMode === "3-5" ? 1700 : 1250;
    const activeMs = familyMode === "3-5" ? 720 : 560;
    let cancelled = false;
    let cycleTimer = 0;
    let offTimer = 0;

    const scheduleBeat = (delay: number) => {
      cycleTimer = window.setTimeout(() => {
        if (cancelled) {
          return;
        }

        setIsBeatActive(true);
        offTimer = window.setTimeout(() => {
          if (cancelled) {
            return;
          }

          setIsBeatActive(false);
          scheduleBeat(cycleMs);
        }, activeMs);
      }, delay);
    };

    scheduleBeat(500);

    return () => {
      cancelled = true;
      window.clearTimeout(cycleTimer);
      window.clearTimeout(offTimer);
    };
  }, [familyMode, roundDone]);

  useEffect(() => {
    if (!feedback || feedback === "win") {
      return;
    }

    const timer = window.setTimeout(() => {
      setFeedback(null);
    }, 420);

    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    if (!roundDone) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSuccesses(0);
      setFeedback(null);
      setRoundDone(false);
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [roundDone]);

  const handleTap = () => {
    if (roundDone) {
      return;
    }

    if (isBeatActive) {
      setFeedback("hit");
      setIsBeatActive(false);
      setSuccesses((current) => {
        const next = current + 1;
        onCombo(next);

        if (next >= goal) {
          setFeedback("win");
          setRoundDone(true);
          setRoundsFinished((count) => count + 1);
        }

        return next;
      });
      return;
    }

    setFeedback("miss");
  };

  return (
    <section className="play-screen music-screen">
      <TopBar
        title="Show de Estrellas"
        subtitle="Junta todas las estrellas brillantes para terminar la ronda"
        onHome={onHome}
      />

      <div className="game-layout">
        <div className="play-panel stage-panel rhythm-panel">
          <div className="stage-lights">
            <div />
            <div />
            <div />
          </div>

          <div className="rhythm-stage">
            <div className="rhythm-progress" aria-label="Progreso de estrellas">
              {Array.from({ length: goal }).map((_, index) => (
                <span
                  key={index}
                  className={`progress-star ${index < successes ? "filled" : ""} ${
                    roundDone ? "celebrate" : ""
                  }`}
                >
                  ⭐
                </span>
              ))}
            </div>

            <div className="rhythm-guide">
              <div className={`rhythm-mascot ${isBeatActive ? "dancing" : ""}`}>🦄</div>
              <div className="rhythm-instructions">
                <strong>{roundDone ? "Fiesta" : isBeatActive ? "Ahora" : "Mira"}</strong>
                <p>
                  {roundDone
                    ? "Terminaste la ronda y empieza otra."
                    : isBeatActive
                      ? "La estrella esta lista."
                      : "Espera a que se ilumine el boton."}
                </p>
              </div>
            </div>

            <button
              className={`rhythm-button ${isBeatActive ? "active" : ""} ${
                feedback === "miss" ? "miss" : ""
              } ${feedback === "hit" || feedback === "win" ? "hit" : ""}`}
              onClick={handleTap}
              aria-label="Tocar estrella"
            >
              <span className="rhythm-button-core">{isBeatActive ? "🌟" : "⭐"}</span>
              <span className="rhythm-button-text">
                {roundDone ? "BRAVO" : isBeatActive ? "TOCA" : "ESPERA"}
              </span>
            </button>

            <div className={`rhythm-feedback ${feedback ?? ""}`}>
              {feedback === "hit"
                ? "Una mas"
                : feedback === "miss"
                  ? "Todavia no"
                  : feedback === "win"
                    ? "Ronda completa"
                    : "Junta todas las estrellas"}
            </div>
          </div>
        </div>

        <aside className="side-panel">
          <StatCard label="Estrellas de la ronda" value={`${successes}/${goal}`} icon="⭐" />
          <StatCard label="Rondas terminadas" value={`${roundsFinished}`} icon="🎉" />
          <StatCard label="Mejor racha" value={`${bestCombo}`} icon="🌟" />
          <div className="tip-card">
            <strong>Ahora tiene final</strong>
            <p>
              La ronda termina cuando se llena la fila de estrellas. No depende de leer puntos ni
              entender un marcador.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
