import type { CSSProperties } from "react";

const RAIN_EMOJI = ["🎉", "⭐", "🌈", "🎊", "✨", "💖", "🦋", "🌸", "🎵", "🍭"];

export function EmojiRain() {
  const drops = Array.from({ length: 20 }, (_, i) => ({
    key: i,
    emoji: RAIN_EMOJI[i % RAIN_EMOJI.length],
    left: 5 + Math.random() * 90,
    delay: Math.random() * 0.8,
    duration: 1.2 + Math.random() * 0.8,
    size: 24 + Math.random() * 16
  }));

  return (
    <div className="emoji-rain-container">
      {drops.map((d) => (
        <span
          key={d.key}
          className="emoji-drop"
          style={{
            "--left": `${d.left}%`,
            "--delay": `${d.delay}s`,
            "--duration": `${d.duration}s`,
            fontSize: d.size
          } as CSSProperties}
        >
          {d.emoji}
        </span>
      ))}
    </div>
  );
}
