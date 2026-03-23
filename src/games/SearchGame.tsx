import { useEffect, useState } from "react";
import { useAudio } from "../audio/useAudio";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import { useCelebration } from "../effects/useCelebration";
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
  },
  {
    id: "cocina",
    name: "La cocina",
    backdrop: "🍳",
    objects: [
      { id: "pan", emoji: "🍳", x: 100, y: 140, size: 80 },
      { id: "spoon", emoji: "🥄", x: 270, y: 310, size: 74 },
      { id: "cupcake", emoji: "🧁", x: 460, y: 200, size: 82 },
      { id: "cookie", emoji: "🍪", x: 620, y: 330, size: 76 },
      { id: "teapot", emoji: "🫖", x: 350, y: 110, size: 78 }
    ]
  },
  {
    id: "selva",
    name: "La selva",
    backdrop: "🌴",
    objects: [
      { id: "parrot", emoji: "🦜", x: 90, y: 120, size: 82 },
      { id: "monkey", emoji: "🐒", x: 280, y: 240, size: 80 },
      { id: "palm", emoji: "🌴", x: 470, y: 130, size: 86 },
      { id: "lizard", emoji: "🦎", x: 630, y: 310, size: 74 },
      { id: "flower", emoji: "🌺", x: 370, y: 370, size: 76 }
    ]
  },
  {
    id: "espacio",
    name: "El espacio",
    backdrop: "🚀",
    objects: [
      { id: "rocket", emoji: "🚀", x: 110, y: 150, size: 82 },
      { id: "moon", emoji: "🌙", x: 290, y: 110, size: 80 },
      { id: "star", emoji: "⭐", x: 480, y: 260, size: 74 },
      { id: "ufo", emoji: "🛸", x: 630, y: 140, size: 78 },
      { id: "planet", emoji: "🪐", x: 370, y: 340, size: 86 }
    ]
  },
  {
    id: "nieve",
    name: "La nieve",
    backdrop: "❄️",
    objects: [
      { id: "snowman", emoji: "⛄", x: 100, y: 160, size: 84 },
      { id: "snowflake", emoji: "❄️", x: 280, y: 300, size: 74 },
      { id: "scarf", emoji: "🧣", x: 460, y: 140, size: 76 },
      { id: "skis", emoji: "🎿", x: 620, y: 240, size: 80 },
      { id: "penguin", emoji: "🐧", x: 370, y: 360, size: 82 }
    ]
  },
  {
    id: "fondo-del-mar",
    name: "El mar",
    backdrop: "🐙",
    objects: [
      { id: "octopus", emoji: "🐙", x: 90, y: 130, size: 84 },
      { id: "squid", emoji: "🦑", x: 270, y: 280, size: 80 },
      { id: "fish", emoji: "🐡", x: 460, y: 170, size: 76 },
      { id: "coral", emoji: "🪸", x: 620, y: 330, size: 78 },
      { id: "bubbles", emoji: "🫧", x: 370, y: 100, size: 72 }
    ]
  },
  {
    id: "castillo",
    name: "El castillo",
    backdrop: "🏰",
    objects: [
      { id: "crown", emoji: "👑", x: 100, y: 130, size: 80 },
      { id: "castle", emoji: "🏰", x: 280, y: 240, size: 86 },
      { id: "key", emoji: "🗝️", x: 460, y: 150, size: 74 },
      { id: "dragon", emoji: "🐉", x: 630, y: 290, size: 82 },
      { id: "shield", emoji: "🛡️", x: 370, y: 370, size: 76 }
    ]
  },
  {
    id: "granja",
    name: "La granja",
    backdrop: "🚜",
    objects: [
      { id: "cow", emoji: "🐄", x: 110, y: 160, size: 82 },
      { id: "rooster", emoji: "🐓", x: 290, y: 290, size: 76 },
      { id: "wheat", emoji: "🌾", x: 470, y: 140, size: 74 },
      { id: "tractor", emoji: "🚜", x: 630, y: 260, size: 80 },
      { id: "sheep", emoji: "🐑", x: 370, y: 370, size: 78 }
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
  const audio = useAudio();
  const celebration = useCelebration();

  const [round, setRound] = useState(() => createSearchRound(familyMode));
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [completedScenes, setCompletedScenes] = useState(0);
  const [done, setDone] = useState(false);
  const [roundCount, setRoundCount] = useState(0);

  useEffect(() => {
    audio.playMusic("curious");
  }, []);

  useEffect(() => {
    setRound(createSearchRound(familyMode));
    setFoundIds([]);
    setDone(false);
  }, [familyMode]);

  useEffect(() => {
    if (round.targets.every((target) => foundIds.includes(target.id)) && round.targets.length > 0) {
      setDone(true);
      setCompletedScenes((current) => current + 1);

      const nextRoundCount = roundCount + 1;
      setRoundCount(nextRoundCount);

      if (nextRoundCount % 5 === 0) {
        celebration.megaCelebrate();
      } else {
        celebration.celebrate();
      }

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

    if (foundIds.includes(id)) {
      return;
    }

    if (isTarget) {
      audio.play("pop");
      setFoundIds((current) => [...current, id]);
    } else {
      audio.play("buzz");
    }
  };

  const remaining = round.targets.length - foundIds.length;

  return (
    <section className="play-screen search-screen">
      <TopBar
        title="Busca y Encuentra"
        subtitle="Toca los dibujitos grandes que aparecen arriba del escenario"
        onHome={onHome}
        muted={audio.muted}
        onToggleMute={audio.toggleMute}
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
            {celebration.overlay}
          </div>
        </div>

        <aside className="side-panel">
          <StatCard label="Faltan" value={`${remaining}`} icon="🔎" />
          <StatCard label="Escenas listas" value={`${completedScenes}`} icon="🌈" />
          <div className="tip-card">
            <strong>Qué practica</strong>
            <p>Atención visual, memoria cortita y alegría de encontrar algo por si sola.</p>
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
