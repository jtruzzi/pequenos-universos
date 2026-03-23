import type { CSSProperties } from "react";
import { playgroundCards } from "../data/playgrounds";
import type { FamilyMode, PlaygroundId, PlaygroundProgress } from "../types";

export function HomeScreen({
  progress,
  setFamilyMode,
  openPlayground,
  showInstallHint,
  dismissInstallHint
}: {
  progress: PlaygroundProgress;
  setFamilyMode: (mode: FamilyMode) => void;
  openPlayground: (next: PlaygroundId) => void;
  showInstallHint: boolean;
  dismissInstallHint: () => void;
}) {
  const totalMoments = progress.memoryWins * 8 + progress.sessionsStarted;

  return (
    <main className="home-screen">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Un solo lugar para jugar, crecer y compartir</p>
          <h1>Pequenos Universos</h1>
          <p className="hero-text">
            Un playground vivo para tu hija y para las familias amigas. Empezamos con juegos
            simples, grandes y alegres, y lo vamos haciendo más rico a medida que crece.
          </p>

          <div className="hero-controls">
            <div className="age-switch" role="tablist" aria-label="Edades">
              <button
                className={progress.familyMode === "3-5" ? "active" : ""}
                onClick={() => setFamilyMode("3-5")}
              >
                3 a 5
              </button>
              <button
                className={progress.familyMode === "6-8" ? "active" : ""}
                onClick={() => setFamilyMode("6-8")}
              >
                6 a 8
              </button>
            </div>

            <div className="moment-chip">
              <span>✨</span>
              <strong>{totalMoments}</strong>
              <small>momentos guardados</small>
            </div>
          </div>
        </div>

        <div className="hero-stage" aria-hidden="true">
          <div className="planet planet-sun" />
          <div className="planet planet-candy" />
          <div className="planet planet-pond" />
          <div className="toy-face">
            <span>🧸</span>
          </div>
          <div className="toy-face toy-two">
            <span>🐰</span>
          </div>
        </div>
      </section>

      <section className="family-dashboard">
        <article className="family-card">
          <p className="eyebrow">Estado de la casita</p>
          <h2>Una base para años, no para una tarde.</h2>
          <p>
            Esta cuenta cuida progreso local, edad sugerida y el último rincón visitado para que el
            mundo siga creciendo sin perder identidad.
          </p>
        </article>

        <article className="family-stats">
          <div>
            <small>Sesiones</small>
            <strong>{progress.sessionsStarted}</strong>
          </div>
          <div>
            <small>Ultimo juego</small>
            <strong>{progress.lastPlayed ? labelForPlayground(progress.lastPlayed) : "recién armando"}</strong>
          </div>
          <div>
            <small>Edad activa</small>
            <strong>{progress.familyMode === "3-5" ? "primeros descubrimientos" : "exploracion larga"}</strong>
          </div>
        </article>
      </section>

      {showInstallHint ? (
        <section className="install-banner">
          <div>
            <strong>Modo app</strong>
            <p>
              En iPhone o iPad, agregalo a pantalla de inicio para abrirlo como si fuera una app.
            </p>
          </div>
          <button onClick={dismissInstallHint}>Listo</button>
        </section>
      ) : null}

      <section className="playgrounds">
        {playgroundCards.map((card) => (
          <button
            key={card.id}
            className="play-card"
            style={
              {
                "--card-a": card.colors[0],
                "--card-b": card.colors[1]
              } as CSSProperties
            }
            onClick={() => openPlayground(card.id)}
          >
            <div className="play-card-head">
              <span className="play-emoji">{card.emoji}</span>
              <span className="play-age">{card.age}</span>
            </div>
            <div className="play-card-copy">
              <small>{card.strap}</small>
              <h2>{card.name}</h2>
              <p>{card.description}</p>
            </div>
            <span className="play-growth">{card.growthNote}</span>
            <span className="play-card-cta">Entrar</span>
          </button>
        ))}
      </section>

      <section className="roadmap">
        <div className="roadmap-copy">
          <p className="eyebrow">Base para crecer</p>
          <h2>Esto ya nació como plataforma, no como demo.</h2>
          <p>
            Podemos sumar cuentos interactivos, dibujo libre, letras, música, misiones en grupo y
            perfiles por familia sin rehacer toda la app.
          </p>
        </div>
        <div className="roadmap-list">
          <article>
            <span>🌱</span>
            <strong>Ahora</strong>
            <p>Tap games enormes, dibujo libre, memoria y sesiones cortas.</p>
          </article>
          <article>
            <span>🚲</span>
            <strong>Después</strong>
            <p>Historias, logros suaves, amigos y eventos compartidos.</p>
          </article>
          <article>
            <span>🛸</span>
            <strong>Mas adelante</strong>
            <p>Modos por edad, desafios cooperativos y rincones creativos nuevos.</p>
          </article>
        </div>
      </section>
    </main>
  );
}

function labelForPlayground(id: Exclude<PlaygroundId, "home"> | string) {
  switch (id) {
    case "search":
      return "busca y encuentra";
    case "clean":
      return "limpieza";
    case "memory":
      return "parejas";
    case "drawing":
      return "dibujo";
    case "maze":
      return "caminitos";
    case "sorting":
      return "formas";
    case "buddy":
      return "amiguitos";
    case "feeding":
      return "comidita";
    default:
      return "otro rincón";
  }
}
