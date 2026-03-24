import type { CSSProperties } from "react";
import { playgroundCards } from "../data/playgrounds";
import type { PlaygroundId } from "../types";

export function HomeScreen({
  openPlayground
}: {
  openPlayground: (next: PlaygroundId) => void;
}) {
  return (
    <main className="home-grid">
      {playgroundCards.map((card) => (
        <button
          key={card.id}
          className="game-tile"
          style={
            {
              "--tile-a": card.colors[0],
              "--tile-b": card.colors[1]
            } as CSSProperties
          }
          onClick={() => openPlayground(card.id)}
        >
          <span className="game-tile-emoji">{card.emoji}</span>
          <span className="game-tile-name">{card.name}</span>
        </button>
      ))}
    </main>
  );
}
