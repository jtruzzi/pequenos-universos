export type PlaygroundId =
  | "home"
  | "search"
  | "clean"
  | "memory"
  | "drawing"
  | "maze"
  | "sorting"
  | "buddy"
  | "feeding";

export type FamilyMode = "3-5" | "6-8";

export type PlaygroundCard = {
  id: Exclude<PlaygroundId, "home">;
  emoji: string;
  name: string;
  strap: string;
  description: string;
  age: string;
  colors: [string, string];
  growthNote: string;
};

export type Bubble = {
  id: number;
  x: number;
  y: number;
  size: number;
  hue: number;
};

export type ConfettiBurst = {
  id: number;
  x: number;
  y: number;
  hue: number;
};

export type MemoryTile = {
  id: number;
  symbol: string;
  flipped: boolean;
  matched: boolean;
};

export type PlaygroundProgress = {
  familyMode: FamilyMode;
  memoryWins: number;
  sessionsStarted: number;
  lastPlayed: Exclude<PlaygroundId, "home"> | null;
};

export type DrawingPoint = {
  x: number;
  y: number;
};

export type DrawingStroke = {
  id: number;
  color: string;
  size: number;
  points: DrawingPoint[];
};

export type SoundName = "pop" | "chime" | "whoosh" | "buzz" | "fanfare" | "megaCelebrate";

export type MusicMood = "curious" | "playful" | "calm" | "creative" | "adventure" | "cheerful" | "whimsical" | "cozy";

export type SnapPiece = {
  id: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  matched: boolean;
};

export type DrawingStamp = {
  id: number;
  emoji: string;
  x: number;
  y: number;
  size: number;
};
