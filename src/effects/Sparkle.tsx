import type { CSSProperties } from "react";

export function Sparkle({ x, y }: { x: number; y: number }) {
  const particles = Array.from({ length: 7 }, (_, i) => {
    const angle = (i / 7) * 360;
    const distance = 20 + Math.random() * 25;
    return {
      key: i,
      dx: Math.cos((angle * Math.PI) / 180) * distance,
      dy: Math.sin((angle * Math.PI) / 180) * distance,
      delay: Math.random() * 0.05,
      size: 4 + Math.random() * 6
    };
  });

  return (
    <div className="sparkle-container" style={{ left: x, top: y }}>
      {particles.map((p) => (
        <span
          key={p.key}
          className="sparkle-dot"
          style={{
            "--dx": `${p.dx}px`,
            "--dy": `${p.dy}px`,
            "--delay": `${p.delay}s`,
            width: p.size,
            height: p.size
          } as CSSProperties}
        />
      ))}
    </div>
  );
}
