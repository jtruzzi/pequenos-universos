import { useEffect, useState } from "react";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import type { FamilyMode } from "../types";

type SearchObject = {
  id: string;
  emoji: string;
  x: number;
  y: number;
  size: number;
};

type SearchScene = {
  id: string;
  name: string;
  backdrop: string;
  objects: SearchObject[];
};

const searchScenes: SearchScene[] = [
  {
    id: "garden",
    name: "Jardin suave",
    backdrop: "🌼",
    objects: [
      { id: "butterfly", emoji: "🦋", x: 112, y: 154, size: 76 },
      { id: "flower", emoji: "🌻", x: 262, y: 250, size: 82 },
      { id: "apple", emoji: "🍎", x: 454, y: 138, size: 80 },
      { id: "ladybug", emoji: "🐞", x: 610, y: 240, size: 74 },
      { id: "snail", emoji: "🐌", x: 372, y: 338, size: 78 }
    ]
  },
  {
    id: "room",
    name: "Cuarto de juegos",
    backdrop: "🧸",
    objects: [
      { id: "bear", emoji: "🧸", x: 126, y: 164, size: 82 },
      { id: "book", emoji: "📘", x: 292, y: 326, size: 74 },
      { id: "car", emoji: "🚗", x: 472, y: 258, size: 80 },
      { id: "star", emoji: "⭐", x: 620, y: 142, size: 72 },
      { id: "ball", emoji: "⚽", x: 376, y: 146, size: 84 }
    ]
  },
  {
    id: "beach",
    name: "Playa brillante",
    backdrop: "🏖️",
    objects: [
      { id: "fish", emoji: "🐠", x: 118, y: 304, size: 74 },
      { id: "shell", emoji: "🐚", x: 266, y: 182, size: 76 },
      { id: "bucket", emoji: "🪣", x: 438, y: 326, size: 76 },
      { id: "crab", emoji: "🦀", x: 602, y: 234, size: 82 },
      { id: "boat", emoji: "⛵", x: 508, y: 126, size: 76 }
    ]
  }
];

export function SearchGame({
  familyMode,
  onHome
}: {
  familyMode: FamilyMode;
  onHome: () => void;
}) {
  const [round, setRound] = useState(() => createSearchRound(familyMode));
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [completedScenes, setCompletedScenes] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setRound(createSearchRound(familyMode));
    setFoundIds([]);
    setDone(false);
  }, [familyMode]);

  useEffect(() => {
    if (round.targets.every((target) => foundIds.includes(target.id)) && round.targets.length > 0) {
      setDone(true);
      setCompletedScenes((current) => current + 1);
      const timer = window.setTimeout(() => {
        setRound(createSearchRound(familyMode, round.scene.id));
        setFoundIds([]);
        setDone(false);
      }, 1500);

      return () => window.clearTimeout(timer);
    }
  }, [familyMode, foundIds, round]);

  const handleFind = (id: string) => {
    const isTarget = round.targets.some((target) => target.id === id);
    if (!isTarget || foundIds.includes(id)) {
      return;
    }

    setFoundIds((current) => [...current, id]);
  };

  const remaining = round.targets.length - foundIds.length;

  return (
    <section className="play-screen search-screen">
      <TopBar
        title="Busca y Encuentra"
        subtitle="Toca los dibujitos grandes que aparecen arriba del escenario"
        onHome={onHome}
      />

      <div className="game-layout">
        <div className="play-panel search-panel">
          <div className={`search-stage ${done ? "done" : ""}`}>
            <div className="search-headline">
              <span className="search-backdrop">{round.scene.backdrop}</span>
              <div className="search-targets" aria-label="Objetos a encontrar">
                {round.targets.map((target) => {
                  const found = foundIds.includes(target.id);
                  return (
                    <div key={target.id} className={`search-target ${found ? "found" : ""}`}>
                      <span>{target.emoji}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="search-scene-markers" aria-hidden="true">
              <div className="marker-cloud one" />
              <div className="marker-cloud two" />
              <div className="marker-hill" />
            </div>

            {round.scene.objects.map((item) => {
              const isFound = foundIds.includes(item.id);
              const isTarget = round.targets.some((target) => target.id === item.id);

              return (
                <button
                  key={item.id}
                  className={`search-object ${isFound ? "found" : ""} ${isTarget ? "targeted" : ""}`}
                  style={{
                    left: item.x,
                    top: item.y,
                    width: item.size,
                    height: item.size
                  }}
                  onClick={() => handleFind(item.id)}
                >
                  <span>{item.emoji}</span>
                </button>
              );
            })}

            {done ? <div className="round-chip">Escena encontrada</div> : null}
          </div>
        </div>

        <aside className="side-panel">
          <StatCard label="Faltan" value={`${remaining}`} icon="🔎" />
          <StatCard label="Escenas listas" value={`${completedScenes}`} icon="🌈" />
          <div className="tip-card">
            <strong>Qué practica</strong>
            <p>Atencion visual, memoria cortita y alegria de encontrar algo por si sola.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function createSearchRound(familyMode: FamilyMode, previousSceneId?: string) {
  const pool = searchScenes.filter((scene) => scene.id !== previousSceneId);
  const scene = pool[Math.floor(Math.random() * pool.length)] ?? searchScenes[0];
  const targetCount = familyMode === "3-5" ? 3 : 4;
  const targets = shuffle(scene.objects).slice(0, targetCount);

  return {
    scene,
    targets
  };
}

function shuffle<T>(items: T[]) {
  const next = [...items];

  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }

  return next;
}
