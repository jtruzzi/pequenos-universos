import type { CSSProperties } from "react";

const COLORS = ["#ff7ba5", "#ffb347", "#ffd93d", "#6ed96e", "#5bc0ff", "#9b7bff", "#ff6b9d"];

export function Confetti() {
  const pieces = Array.from({ length: 30 }, (_, i) => {
    const angleDeg = -60 + Math.random() * 120;
    const angleRad = (angleDeg * Math.PI) / 180;
    const distance = 120 + Math.random() * 200;
    return {
      key: i,
      color: COLORS[i % COLORS.length],
      left: 40 + Math.random() * 20,
      dx: Math.cos(angleRad) * distance,
      dy: -distance,
      spin: Math.random() * 720 - 360,
      delay: Math.random() * 0.2,
      size: 6 + Math.random() * 6,
      isCircle: Math.random() > 0.5
    };
  });

  return (
    <div className="confetti-container">
      {pieces.map((p) => (
        <span
          key={p.key}
          className={`confetti-piece ${p.isCircle ? "circle" : ""}`}
          style={{
            "--left": `${p.left}%`,
            "--dx": `${p.dx}px`,
            "--dy": `${p.dy}px`,
            "--spin": `${p.spin}deg`,
            "--delay": `${p.delay}s`,
            "--color": p.color,
            width: p.size,
            height: p.size
          } as CSSProperties}
        />
      ))}
    </div>
  );
}
