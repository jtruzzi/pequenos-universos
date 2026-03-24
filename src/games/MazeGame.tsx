import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useAudio } from "../audio/useAudio";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import { useCelebration } from "../effects/useCelebration";
import type { FamilyMode } from "../types";

type Point = {
  x: number;
  y: number;
};

type MazeTemplate = {
  id: string;
  token: "circle" | "square" | "diamond";
  startLabel: string;
  finishLabel: string;
  color: string;
  corridorWidth: number;
  path: Point[];
};

const tokenRadius = 25;

const templates: MazeTemplate[] = [
  {
    id: "rainbow-river",
    token: "circle",
    startLabel: "🫧",
    finishLabel: "🌈",
    color: "#75d8ff",
    corridorWidth: 142,
    path: [
      { x: 100, y: 520 },
      { x: 200, y: 470 },
      { x: 310, y: 500 },
      { x: 405, y: 430 },
      { x: 520, y: 455 },
      { x: 620, y: 330 },
      { x: 745, y: 320 },
      { x: 900, y: 170 }
    ]
  },
  {
    id: "cake-walk",
    token: "square",
    startLabel: "🍓",
    finishLabel: "🧁",
    color: "#ff9ec0",
    corridorWidth: 138,
    path: [
      { x: 110, y: 120 },
      { x: 240, y: 170 },
      { x: 210, y: 290 },
      { x: 360, y: 330 },
      { x: 330, y: 470 },
      { x: 500, y: 520 },
      { x: 710, y: 500 },
      { x: 900, y: 540 }
    ]
  },
  {
    id: "space-slide",
    token: "diamond",
    startLabel: "⭐",
    finishLabel: "🛸",
    color: "#b79cff",
    corridorWidth: 134,
    path: [
      { x: 900, y: 510 },
      { x: 800, y: 450 },
      { x: 840, y: 330 },
      { x: 720, y: 285 },
      { x: 600, y: 340 },
      { x: 500, y: 240 },
      { x: 365, y: 255 },
      { x: 210, y: 180 },
      { x: 110, y: 105 }
    ]
  },
  {
    id: "flower-garden",
    token: "circle",
    startLabel: "🌼",
    finishLabel: "🦋",
    color: "#91e28f",
    corridorWidth: 128,
    path: [
      { x: 120, y: 500 },
      { x: 150, y: 390 },
      { x: 270, y: 360 },
      { x: 260, y: 220 },
      { x: 420, y: 210 },
      { x: 455, y: 360 },
      { x: 620, y: 385 },
      { x: 700, y: 240 },
      { x: 890, y: 210 }
    ]
  },
  {
    id: "toy-train",
    token: "square",
    startLabel: "🚂",
    finishLabel: "🎁",
    color: "#ffbf7e",
    corridorWidth: 122,
    path: [
      { x: 110, y: 530 },
      { x: 250, y: 530 },
      { x: 250, y: 390 },
      { x: 410, y: 390 },
      { x: 410, y: 250 },
      { x: 590, y: 250 },
      { x: 590, y: 120 },
      { x: 880, y: 120 }
    ]
  },
  {
    id: "moon-arc",
    token: "diamond",
    startLabel: "🌙",
    finishLabel: "☀️",
    color: "#9fc5ff",
    corridorWidth: 118,
    path: [
      { x: 890, y: 530 },
      { x: 760, y: 470 },
      { x: 620, y: 430 },
      { x: 490, y: 365 },
      { x: 390, y: 260 },
      { x: 310, y: 180 },
      { x: 200, y: 120 },
      { x: 110, y: 100 }
    ]
  },
  {
    id: "shell-zigzag",
    token: "circle",
    startLabel: "🐚",
    finishLabel: "🐠",
    color: "#7fd8d4",
    corridorWidth: 112,
    path: [
      { x: 110, y: 120 },
      { x: 290, y: 120 },
      { x: 200, y: 245 },
      { x: 430, y: 245 },
      { x: 300, y: 380 },
      { x: 620, y: 380 },
      { x: 470, y: 525 },
      { x: 900, y: 525 }
    ]
  },
  {
    id: "candy-loop",
    token: "square",
    startLabel: "🍭",
    finishLabel: "🍬",
    color: "#ff98ba",
    corridorWidth: 106,
    path: [
      { x: 120, y: 300 },
      { x: 240, y: 165 },
      { x: 430, y: 160 },
      { x: 540, y: 300 },
      { x: 450, y: 455 },
      { x: 265, y: 470 },
      { x: 190, y: 350 },
      { x: 350, y: 320 },
      { x: 520, y: 325 },
      { x: 760, y: 250 },
      { x: 900, y: 135 }
    ]
  },
  {
    id: "volcano-steps",
    token: "diamond",
    startLabel: "🪨",
    finishLabel: "🔥",
    color: "#ff9d74",
    corridorWidth: 100,
    path: [
      { x: 120, y: 530 },
      { x: 210, y: 460 },
      { x: 320, y: 460 },
      { x: 320, y: 360 },
      { x: 460, y: 360 },
      { x: 460, y: 265 },
      { x: 620, y: 265 },
      { x: 620, y: 170 },
      { x: 810, y: 170 },
      { x: 900, y: 95 }
    ]
  },
  {
    id: "forest-snake",
    token: "circle",
    startLabel: "🍃",
    finishLabel: "🦊",
    color: "#8fd594",
    corridorWidth: 94,
    path: [
      { x: 110, y: 510 },
      { x: 230, y: 445 },
      { x: 360, y: 475 },
      { x: 470, y: 390 },
      { x: 620, y: 410 },
      { x: 735, y: 300 },
      { x: 620, y: 185 },
      { x: 460, y: 205 },
      { x: 300, y: 145 },
      { x: 110, y: 105 }
    ]
  },
  {
    id: "city-corners",
    token: "square",
    startLabel: "🚗",
    finishLabel: "🏠",
    color: "#90bbff",
    corridorWidth: 88,
    path: [
      { x: 900, y: 530 },
      { x: 730, y: 530 },
      { x: 730, y: 400 },
      { x: 580, y: 400 },
      { x: 580, y: 250 },
      { x: 420, y: 250 },
      { x: 420, y: 120 },
      { x: 140, y: 120 }
    ]
  },
  {
    id: "star-sprint",
    token: "diamond",
    startLabel: "✨",
    finishLabel: "👑",
    color: "#c2a2ff",
    corridorWidth: 82,
    path: [
      { x: 110, y: 530 },
      { x: 235, y: 430 },
      { x: 175, y: 320 },
      { x: 345, y: 255 },
      { x: 305, y: 145 },
      { x: 505, y: 118 },
      { x: 580, y: 225 },
      { x: 735, y: 185 },
      { x: 820, y: 285 },
      { x: 900, y: 180 }
    ]
  }
];

export function MazeGame({
  familyMode,
  onHome
}: {
  familyMode: FamilyMode;
  onHome: () => void;
}) {
  const audio = useAudio();
  const celebration = useCelebration();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const dragOffsetRef = useRef<Point>({ x: 0, y: 0 });
  const roundCountRef = useRef(0);
  const winTimerRef = useRef<number | null>(null);
  const [mazeIndex, setMazeIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [tokenPoint, setTokenPoint] = useState<Point>(templates[0]!.path[0]!);
  const [rounds, setRounds] = useState(0);
  const [bumps, setBumps] = useState(0);
  const [flash, setFlash] = useState<"error" | "win" | null>(null);

  const maze = templates[mazeIndex % templates.length];
  const finishPoint = maze.path[maze.path.length - 1]!;
  const finishRadius = familyMode === "3-5" ? 52 : 42;
  const safeDistance = maze.corridorWidth / 2 - tokenRadius;

  useEffect(() => {
    audio.playMusic("adventure");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setTokenPoint(maze.path[0]!);
    setDragging(false);
    pointerIdRef.current = null;
  }, [mazeIndex, familyMode, maze]);

  useEffect(() => {
    if (!flash) {
      return;
    }

    const timer = window.setTimeout(() => {
      setFlash(null);
    }, flash === "win" ? 650 : 320);

    return () => window.clearTimeout(timer);
  }, [flash]);

  useEffect(() => {
    return () => {
      if (winTimerRef.current !== null) {
        window.clearTimeout(winTimerRef.current);
      }
    };
  }, []);

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    const point = pointFromPointer(event, svgRef.current);
    if (!point) {
      return;
    }

    if (distanceBetween(point, tokenPoint) > 58) {
      return;
    }

    dragOffsetRef.current = {
      x: point.x - tokenPoint.x,
      y: point.y - tokenPoint.y
    };
    audio.play("whoosh");
    pointerIdRef.current = event.pointerId;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!dragging || pointerIdRef.current !== event.pointerId) {
      return;
    }

    const point = pointFromPointer(event, svgRef.current);
    if (!point) {
      return;
    }

    const desiredPoint = {
      x: point.x - dragOffsetRef.current.x,
      y: point.y - dragOffsetRef.current.y
    };
    const nearest = nearestDistanceOnPath(maze.path, desiredPoint);

    if (nearest > safeDistance) {
      audio.play("buzz");
      setBumps((current) => current + 1);
      setTokenPoint(maze.path[0]!);
      setDragging(false);
      pointerIdRef.current = null;
      setFlash("error");
      event.currentTarget.releasePointerCapture(event.pointerId);
      return;
    }

    setTokenPoint(desiredPoint);

    if (distanceBetween(desiredPoint, finishPoint) <= finishRadius) {
      roundCountRef.current += 1;
      if (roundCountRef.current % 5 === 0) {
        celebration.megaCelebrate();
      } else {
        celebration.celebrate();
      }
      setRounds((current) => current + 1);
      setDragging(false);
      pointerIdRef.current = null;
      setFlash("win");
      event.currentTarget.releasePointerCapture(event.pointerId);
      winTimerRef.current = window.setTimeout(() => {
        setMazeIndex((current) => current + 1);
      }, 720);
    }
  };

  const handlePointerUp = (event: PointerEvent<SVGSVGElement>) => {
    if (pointerIdRef.current !== event.pointerId) {
      return;
    }

    pointerIdRef.current = null;
    setDragging(false);
    event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return (
    <section className="play-screen maze-screen">
      <TopBar
        title="Caminitos Mágicos"
        subtitle="Agarra la pieza y llevala hasta el premio sin tocar los bordes"
        onHome={onHome}
        muted={audio.muted}
        onToggleMute={audio.toggleMute}
      />

      <div className="game-layout maze-layout">
        <div className="play-panel maze-panel">
          <div className="maze-header">
            <div className="maze-guide">
              <strong>{familyMode === "3-5" ? "Despacio y suave" : "Mano firme"}</strong>
              <p>Si te sales del camino, vuelves al comienzo y pruebas otra vez.</p>
            </div>

            <div className="maze-targets" aria-hidden="true">
              <span>{maze.startLabel}</span>
              <span>➡️</span>
              <span>{maze.finishLabel}</span>
            </div>
          </div>

          <div className="maze-board-shell">
            <svg
              ref={svgRef}
              className={`maze-board ${flash === "error" ? "error" : ""} ${flash === "win" ? "win" : ""}`}
              viewBox="0 0 1000 620"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              <rect x="0" y="0" width="1000" height="620" rx="40" className="maze-paper" />

              <polyline
                points={maze.path.map((point) => `${point.x},${point.y}`).join(" ")}
                fill="none"
                stroke="rgba(93, 75, 137, 0.18)"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={maze.corridorWidth + 28}
              />
              <polyline
                points={maze.path.map((point) => `${point.x},${point.y}`).join(" ")}
                fill="none"
                stroke={maze.color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={maze.corridorWidth}
              />
              <polyline
                points={maze.path.map((point) => `${point.x},${point.y}`).join(" ")}
                fill="none"
                stroke="rgba(255,255,255,0.58)"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={maze.corridorWidth - 30}
              />

              <g transform={`translate(${maze.path[0]!.x}, ${maze.path[0]!.y})`}>
                <circle r="32" className="maze-start" />
                <text className="maze-marker" textAnchor="middle" dominantBaseline="central">
                  {maze.startLabel}
                </text>
              </g>

              <g transform={`translate(${finishPoint.x}, ${finishPoint.y})`}>
                <circle r="34" className="maze-finish" />
                <text className="maze-marker" textAnchor="middle" dominantBaseline="central">
                  {maze.finishLabel}
                </text>
              </g>

              <g
                className={`maze-token ${dragging ? "dragging" : ""}`}
                transform={`translate(${tokenPoint.x}, ${tokenPoint.y})`}
              >
                {maze.token === "circle" ? <circle r={tokenRadius} className="maze-token-shape" /> : null}
                {maze.token === "square" ? (
                  <rect
                    x={-24}
                    y={-24}
                    width={48}
                    height={48}
                    rx={14}
                    className="maze-token-shape"
                  />
                ) : null}
                {maze.token === "diamond" ? (
                  <rect
                    x={-22}
                    y={-22}
                    width={44}
                    height={44}
                    rx={12}
                    className="maze-token-shape"
                    transform="rotate(45)"
                  />
                ) : null}
              </g>
            </svg>

            {flash === "error" ? <div className="maze-flash error" aria-hidden="true" /> : null}
            {flash === "win" ? <div className="maze-flash win" aria-hidden="true" /> : null}
            {celebration.overlay}
          </div>
        </div>

        <aside className="side-panel">
          <StatCard label="Nivel" value={`${mazeIndex + 1}/${templates.length}`} icon="🗺️" />
          <StatCard label="Caminos hechos" value={`${rounds}`} icon="🏁" />
          <StatCard label="Choques" value={`${bumps}`} icon="💥" />
          <div className="tip-card">
            <strong>Dificultad creciente</strong>
            <p>Los caminos se vuelven más finos y más retorcidos a medida que avanzas.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function pointFromPointer(
  event: PointerEvent<SVGSVGElement>,
  element: SVGSVGElement | null
) {
  if (!element) {
    return null;
  }

  const ctm = element.getScreenCTM();
  if (!ctm) {
    return null;
  }

  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
  return { x: point.x, y: point.y };
}

function nearestDistanceOnPath(path: Point[], point: Point) {
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let index = 0; index < path.length - 1; index += 1) {
    const start = path[index]!;
    const end = path[index + 1]!;
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const segmentLengthSquared = dx * dx + dy * dy;
    const t =
      segmentLengthSquared === 0
        ? 0
        : clamp(
            ((point.x - start.x) * dx + (point.y - start.y) * dy) / segmentLengthSquared,
            0,
            1
          );
    const nearest = { x: start.x + dx * t, y: start.y + dy * t };
    const distance = distanceBetween(point, nearest);

    if (distance < bestDistance) {
      bestDistance = distance;
    }
  }

  return bestDistance;
}

function distanceBetween(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
