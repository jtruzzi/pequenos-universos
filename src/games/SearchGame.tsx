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
    name: "Jardín suave",
    backdrop: "🌼",
    objects: [
      { id: "butterfly", emoji: "🦋", x: 112, y: 154, size: 64 },
      { id: "flower", emoji: "🌻", x: 262, y: 250, size: 68 },
      { id: "apple", emoji: "🍎", x: 454, y: 138, size: 66 },
      { id: "ladybug", emoji: "🐞", x: 610, y: 240, size: 62 },
      { id: "snail", emoji: "🐌", x: 372, y: 338, size: 64 },
      { id: "tulip", emoji: "🌷", x: 180, y: 330, size: 60 },
      { id: "bee", emoji: "🐝", x: 530, y: 310, size: 58 },
      { id: "mushroom", emoji: "🍄", x: 90, y: 280, size: 62 },
      { id: "caterpillar", emoji: "🐛", x: 680, y: 160, size: 60 },
      { id: "cherry", emoji: "🍒", x: 330, y: 180, size: 58 },
      { id: "leaf", emoji: "🍃", x: 560, y: 120, size: 56 },
      { id: "rose", emoji: "🌹", x: 160, y: 380, size: 64 },
      { id: "worm", emoji: "🪱", x: 490, y: 370, size: 56 },
      { id: "chestnut", emoji: "🌰", x: 640, y: 370, size: 58 }
    ]
  },
  {
    id: "room",
    name: "Cuarto de juegos",
    backdrop: "🧸",
    objects: [
      { id: "bear", emoji: "🧸", x: 126, y: 164, size: 68 },
      { id: "book", emoji: "📘", x: 292, y: 326, size: 62 },
      { id: "car", emoji: "🚗", x: 472, y: 258, size: 66 },
      { id: "star", emoji: "⭐", x: 620, y: 142, size: 60 },
      { id: "ball", emoji: "⚽", x: 376, y: 146, size: 68 },
      { id: "robot", emoji: "🤖", x: 180, y: 290, size: 64 },
      { id: "blocks", emoji: "🧱", x: 540, y: 340, size: 60 },
      { id: "drum", emoji: "🥁", x: 90, y: 370, size: 62 },
      { id: "puzzle", emoji: "🧩", x: 680, y: 280, size: 58 },
      { id: "crayon", emoji: "🖍️", x: 330, y: 240, size: 56 },
      { id: "balloon", emoji: "🎈", x: 560, y: 130, size: 64 },
      { id: "dice", emoji: "🎲", x: 160, y: 120, size: 58 },
      { id: "unicorn", emoji: "🦄", x: 450, y: 370, size: 66 },
      { id: "rocket-toy", emoji: "🚀", x: 240, y: 180, size: 60 }
    ]
  },
  {
    id: "beach",
    name: "Playa brillante",
    backdrop: "🏖️",
    objects: [
      { id: "fish", emoji: "🐠", x: 118, y: 304, size: 62 },
      { id: "shell", emoji: "🐚", x: 266, y: 182, size: 64 },
      { id: "bucket", emoji: "🪣", x: 438, y: 326, size: 64 },
      { id: "crab", emoji: "🦀", x: 602, y: 234, size: 68 },
      { id: "boat", emoji: "⛵", x: 508, y: 126, size: 64 },
      { id: "whale", emoji: "🐳", x: 160, y: 200, size: 66 },
      { id: "starfish", emoji: "⭐", x: 340, y: 370, size: 58 },
      { id: "sun", emoji: "☀️", x: 680, y: 120, size: 62 },
      { id: "palm-tree", emoji: "🌴", x: 90, y: 140, size: 70 },
      { id: "jellyfish", emoji: "🪼", x: 550, y: 280, size: 60 },
      { id: "dolphin", emoji: "🐬", x: 380, y: 120, size: 62 },
      { id: "surfboard", emoji: "🏄", x: 200, y: 370, size: 64 },
      { id: "octopus-b", emoji: "🐙", x: 490, y: 380, size: 60 },
      { id: "seagull", emoji: "🦅", x: 640, y: 360, size: 56 }
    ]
  },
  {
    id: "cocina",
    name: "La cocina",
    backdrop: "🍳",
    objects: [
      { id: "pan", emoji: "🍳", x: 100, y: 140, size: 66 },
      { id: "spoon", emoji: "🥄", x: 270, y: 310, size: 60 },
      { id: "cupcake", emoji: "🧁", x: 460, y: 200, size: 68 },
      { id: "cookie", emoji: "🍪", x: 620, y: 330, size: 62 },
      { id: "teapot", emoji: "🫖", x: 350, y: 110, size: 64 },
      { id: "pizza", emoji: "🍕", x: 180, y: 240, size: 66 },
      { id: "donut", emoji: "🍩", x: 540, y: 130, size: 60 },
      { id: "cheese", emoji: "🧀", x: 90, y: 340, size: 62 },
      { id: "strawberry", emoji: "🍓", x: 680, y: 200, size: 58 },
      { id: "banana", emoji: "🍌", x: 330, y: 250, size: 60 },
      { id: "watermelon", emoji: "🍉", x: 150, y: 380, size: 64 },
      { id: "cake", emoji: "🎂", x: 500, y: 360, size: 66 },
      { id: "grape", emoji: "🍇", x: 420, y: 300, size: 56 },
      { id: "icecream", emoji: "🍦", x: 600, y: 140, size: 60 }
    ]
  },
  {
    id: "selva",
    name: "La selva",
    backdrop: "🌴",
    objects: [
      { id: "parrot", emoji: "🦜", x: 90, y: 120, size: 68 },
      { id: "monkey", emoji: "🐒", x: 280, y: 240, size: 66 },
      { id: "palm", emoji: "🌴", x: 470, y: 130, size: 72 },
      { id: "lizard", emoji: "🦎", x: 630, y: 310, size: 60 },
      { id: "hibiscus", emoji: "🌺", x: 370, y: 370, size: 62 },
      { id: "snake", emoji: "🐍", x: 160, y: 300, size: 64 },
      { id: "frog", emoji: "🐸", x: 540, y: 250, size: 62 },
      { id: "toucan", emoji: "🦤", x: 90, y: 380, size: 60 },
      { id: "gorilla", emoji: "🦍", x: 680, y: 180, size: 68 },
      { id: "tiger", emoji: "🐯", x: 350, y: 160, size: 64 },
      { id: "sloth", emoji: "🦥", x: 200, y: 180, size: 58 },
      { id: "crocodile", emoji: "🐊", x: 500, y: 370, size: 66 },
      { id: "peacock", emoji: "🦚", x: 420, y: 260, size: 62 },
      { id: "bat", emoji: "🦇", x: 600, y: 120, size: 56 }
    ]
  },
  {
    id: "espacio",
    name: "El espacio",
    backdrop: "🚀",
    objects: [
      { id: "rocket", emoji: "🚀", x: 110, y: 150, size: 68 },
      { id: "moon", emoji: "🌙", x: 290, y: 110, size: 66 },
      { id: "star", emoji: "⭐", x: 480, y: 260, size: 60 },
      { id: "ufo", emoji: "🛸", x: 630, y: 140, size: 64 },
      { id: "planet", emoji: "🪐", x: 370, y: 340, size: 70 },
      { id: "astronaut", emoji: "🧑‍🚀", x: 160, y: 280, size: 66 },
      { id: "satellite", emoji: "🛰️", x: 540, y: 340, size: 60 },
      { id: "comet", emoji: "☄️", x: 90, y: 360, size: 62 },
      { id: "telescope", emoji: "🔭", x: 680, y: 260, size: 58 },
      { id: "alien", emoji: "👽", x: 330, y: 200, size: 64 },
      { id: "sun-s", emoji: "☀️", x: 200, y: 120, size: 62 },
      { id: "earth", emoji: "🌍", x: 560, y: 190, size: 66 },
      { id: "sparkles", emoji: "✨", x: 440, y: 380, size: 54 },
      { id: "meteor", emoji: "🌠", x: 400, y: 130, size: 58 }
    ]
  },
  {
    id: "nieve",
    name: "La nieve",
    backdrop: "❄️",
    objects: [
      { id: "snowman", emoji: "⛄", x: 100, y: 160, size: 70 },
      { id: "snowflake", emoji: "❄️", x: 280, y: 300, size: 60 },
      { id: "scarf", emoji: "🧣", x: 460, y: 140, size: 62 },
      { id: "skis", emoji: "🎿", x: 620, y: 240, size: 66 },
      { id: "penguin", emoji: "🐧", x: 370, y: 360, size: 68 },
      { id: "bear-n", emoji: "🐻‍❄️", x: 160, y: 240, size: 66 },
      { id: "mitten", emoji: "🧤", x: 540, y: 330, size: 58 },
      { id: "sled", emoji: "🛷", x: 90, y: 370, size: 64 },
      { id: "snowboard", emoji: "🏂", x: 680, y: 160, size: 62 },
      { id: "hot-cocoa", emoji: "☕", x: 330, y: 180, size: 60 },
      { id: "pine", emoji: "🌲", x: 200, y: 120, size: 68 },
      { id: "deer", emoji: "🦌", x: 490, y: 280, size: 64 },
      { id: "igloo", emoji: "🏠", x: 580, y: 370, size: 60 },
      { id: "seal", emoji: "🦭", x: 420, y: 230, size: 58 }
    ]
  },
  {
    id: "fondo-del-mar",
    name: "El mar",
    backdrop: "🐙",
    objects: [
      { id: "octopus", emoji: "🐙", x: 90, y: 130, size: 70 },
      { id: "squid", emoji: "🦑", x: 270, y: 280, size: 66 },
      { id: "pufferfish", emoji: "🐡", x: 460, y: 170, size: 62 },
      { id: "coral", emoji: "🪸", x: 620, y: 330, size: 64 },
      { id: "bubbles", emoji: "🫧", x: 370, y: 100, size: 58 },
      { id: "shark", emoji: "🦈", x: 160, y: 240, size: 68 },
      { id: "turtle", emoji: "🐢", x: 540, y: 250, size: 64 },
      { id: "whale-m", emoji: "🐳", x: 90, y: 360, size: 66 },
      { id: "seahorse", emoji: "🐴", x: 680, y: 200, size: 60 },
      { id: "crab-m", emoji: "🦀", x: 350, y: 340, size: 62 },
      { id: "lobster", emoji: "🦞", x: 200, y: 180, size: 60 },
      { id: "fish-m", emoji: "🐟", x: 500, y: 370, size: 58 },
      { id: "dolphin-m", emoji: "🐬", x: 420, y: 220, size: 64 },
      { id: "shrimp", emoji: "🦐", x: 600, y: 140, size: 56 }
    ]
  },
  {
    id: "castillo",
    name: "El castillo",
    backdrop: "🏰",
    objects: [
      { id: "crown", emoji: "👑", x: 100, y: 130, size: 66 },
      { id: "castle", emoji: "🏰", x: 280, y: 240, size: 72 },
      { id: "key", emoji: "🗝️", x: 460, y: 150, size: 60 },
      { id: "dragon", emoji: "🐉", x: 630, y: 290, size: 68 },
      { id: "shield", emoji: "🛡️", x: 370, y: 370, size: 62 },
      { id: "sword", emoji: "⚔️", x: 160, y: 300, size: 64 },
      { id: "princess", emoji: "👸", x: 540, y: 180, size: 66 },
      { id: "horse", emoji: "🐴", x: 90, y: 380, size: 62 },
      { id: "flag", emoji: "🏴", x: 680, y: 140, size: 58 },
      { id: "gem", emoji: "💎", x: 330, y: 180, size: 56 },
      { id: "candle", emoji: "🕯️", x: 200, y: 200, size: 60 },
      { id: "owl", emoji: "🦉", x: 500, y: 340, size: 64 },
      { id: "scroll", emoji: "📜", x: 420, y: 280, size: 58 },
      { id: "bell", emoji: "🔔", x: 580, y: 370, size: 60 }
    ]
  },
  {
    id: "granja",
    name: "La granja",
    backdrop: "🚜",
    objects: [
      { id: "cow", emoji: "🐄", x: 110, y: 160, size: 68 },
      { id: "rooster", emoji: "🐓", x: 290, y: 290, size: 62 },
      { id: "wheat", emoji: "🌾", x: 470, y: 140, size: 60 },
      { id: "tractor", emoji: "🚜", x: 630, y: 260, size: 66 },
      { id: "sheep", emoji: "🐑", x: 370, y: 370, size: 64 },
      { id: "pig", emoji: "🐷", x: 160, y: 240, size: 66 },
      { id: "horse-g", emoji: "🐴", x: 540, y: 320, size: 64 },
      { id: "duck", emoji: "🦆", x: 90, y: 350, size: 60 },
      { id: "rabbit", emoji: "🐰", x: 680, y: 180, size: 62 },
      { id: "chick", emoji: "🐥", x: 330, y: 200, size: 56 },
      { id: "sunflower", emoji: "🌻", x: 200, y: 120, size: 64 },
      { id: "corn", emoji: "🌽", x: 500, y: 380, size: 58 },
      { id: "barn", emoji: "🏠", x: 420, y: 130, size: 66 },
      { id: "dog-g", emoji: "🐶", x: 580, y: 370, size: 60 }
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

const fillerEmojis = [
  "🌸", "🍀", "🎵", "💫", "🧲", "🪁", "🎯", "🏀", "🎪", "🌍",
  "🦩", "🦔", "🐿️", "🦨", "🪲", "🌵", "🍂", "🪨", "🎭",
  "🧊", "📦", "🎸", "🪗", "🎺", "🥨", "🫑", "🥥", "🍄"
];

function createSearchRound(familyMode: FamilyMode, previousSceneId?: string) {
  const pool = searchScenes.filter((scene) => scene.id !== previousSceneId);
  const scene = pool[Math.floor(Math.random() * pool.length)] ?? searchScenes[0];
  const targetCount = familyMode === "3-5" ? 3 : 4;
  const targets = shuffle(scene.objects).slice(0, targetCount);

  const usedEmojis = new Set(scene.objects.map((o) => o.emoji));
  const extraCount = 12;
  const availableFillers = shuffle(fillerEmojis.filter((e) => !usedEmojis.has(e)));

  // Collect all occupied positions from the base scene
  const occupied = scene.objects.map((o) => ({ x: o.x, y: o.y, size: o.size }));
  const minGap = 70;

  const extras: SearchObject[] = [];
  for (let i = 0; i < extraCount && i < availableFillers.length; i++) {
    const pos = findNonOverlappingPosition(occupied, minGap);
    if (!pos) break;
    const size = 50 + Math.random() * 14;
    occupied.push({ x: pos.x, y: pos.y, size });
    extras.push({
      id: `filler-${i}`,
      emoji: availableFillers[i],
      x: pos.x,
      y: pos.y,
      size
    });
  }

  const expandedScene = {
    ...scene,
    objects: shuffle([...scene.objects, ...extras])
  };

  return {
    scene: expandedScene,
    targets
  };
}

function findNonOverlappingPosition(
  occupied: { x: number; y: number; size: number }[],
  minGap: number
): { x: number; y: number } | null {
  for (let attempt = 0; attempt < 60; attempt++) {
    const x = 60 + Math.random() * 640;
    const y = 110 + Math.random() * 290;
    const overlaps = occupied.some(
      (o) => Math.abs(x - o.x) < minGap && Math.abs(y - o.y) < minGap
    );
    if (!overlaps) {
      return { x, y };
    }
  }
  return null;
}

function shuffle<T>(items: T[]) {
  const next = [...items];

  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }

  return next;
}
