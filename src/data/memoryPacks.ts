import { starterSymbols } from "./playgrounds";

export type MemoryPack = {
  name: string;
  symbols: string[];
};

export const memoryPacks: MemoryPack[] = [
  {
    name: "mixed",
    symbols: starterSymbols.slice(0, 16)
  },
  {
    name: "animals",
    symbols: ["🐶", "🐱", "🐰", "🦊", "🐻", "🐼", "🐨", "🦁", "🐸", "🐧", "🦋", "🐙", "🐢", "🦕", "🐞", "🐳"]
  },
  {
    name: "food",
    symbols: ["🍎", "🍌", "🍓", "🍕", "🍩", "🧁", "🍪", "🍉", "🥕", "🍇", "🍒", "🫐", "🥝", "🍭", "🍬", "🧀"]
  },
  {
    name: "vehicles",
    symbols: ["🚗", "🚌", "🚂", "✈️", "🚀", "🛸", "⛵", "🚲", "🏎️", "🚁", "🛵", "🚜", "🚒", "🚑", "🎠", "🛶"]
  }
];

export function randomPack(): MemoryPack {
  return memoryPacks[Math.floor(Math.random() * memoryPacks.length)];
}
