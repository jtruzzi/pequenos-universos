# Polish & Life Update — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add audio, celebrations, animations, snap feel, and content depth to all 8 mini-games in Pequenos Universos.

**Architecture:** Shared modules (`src/audio/`, `src/effects/`, `src/hooks/useSnapDrag.ts`) provide audio, celebrations, and snap-drag behavior. Each game imports these hooks and wires them to its interaction events. No external libraries — Web Audio API for sound, CSS keyframes for animations.

**Tech Stack:** React 19, TypeScript, Vite 7, Web Audio API, CSS animations, PWA (vite-plugin-pwa)

**Spec:** `docs/superpowers/specs/2026-03-23-polish-and-life-design.md`

**Build:** `npm run build` (runs `tsc --noEmit` then `vite build`)

**Dev:** `npm run dev`

---

## Task 1: Spanish Accent Fixes

**Files:**
- Modify: `src/screens/HomeScreen.tsx`
- Modify: `src/data/playgrounds.ts`
- Modify: `src/games/SearchGame.tsx`
- Modify: `src/games/CleanGame.tsx`
- Modify: `src/games/MemoryGame.tsx`
- Modify: `src/games/DrawingGame.tsx`
- Modify: `src/games/MazeGame.tsx`
- Modify: `src/games/SortingGame.tsx`

- [ ] **Step 1: Fix HomeScreen.tsx accents**

Replace these strings:
- `"Una base para anos"` → `"Una base para años"`
- `"el ultimo rincón"` → `"el último rincón"`
- `"letras, musica, misiones"` → `"letras, música, misiones"`
- `"haciendo mas rico"` → `"haciendo más rico"`
- `"Despues"` → `"Después"` (in roadmap section)

- [ ] **Step 2: Fix playgrounds.ts accents**

Replace all `"Despues"` → `"Después"` (7 occurrences in growthNote fields).
Replace `"tematicas"` → `"temáticas"`, `"categorias"` → `"categorías"` (2x), `"precision"` → `"precisión"`, `"presion"` → `"presión"`, `"mas finas"` → `"más finas"`, `"mas piezas"` → `"más piezas"`.

- [ ] **Step 3: Fix game file accents**

- `SearchGame.tsx`: `"Atencion"` → `"Atención"`, `"alegria"` → `"alegría"`
- `CleanGame.tsx`: `"facil"` → `"fácil"`
- `MemoryGame.tsx`: `"monton"` → `"montón"`
- `DrawingGame.tsx`: `"Elegi"` → `"Elegí"`, `"Hace rayas"` → `"Hacé rayas"`, `"Proba"` → `"Probá"`
- `MazeGame.tsx`: `"mas finos y mas retorcidos"` → `"más finos y más retorcidos"`
- `SortingGame.tsx`: `"Precisión"` check — currently reads `"Precisión"` in tip card, verify and fix if needed.

- [ ] **Step 4: Build check**

Run: `npm run build`
Expected: Clean build, no errors.

- [ ] **Step 5: Commit**

```bash
git add src/screens/HomeScreen.tsx src/data/playgrounds.ts src/games/SearchGame.tsx src/games/CleanGame.tsx src/games/MemoryGame.tsx src/games/DrawingGame.tsx src/games/MazeGame.tsx src/games/SortingGame.tsx
git commit -m "fix: add missing Spanish diacritical marks across all games"
```

---

## Task 2: New Types

**Files:**
- Modify: `src/types.ts`

- [ ] **Step 1: Add audio, snap, celebration, and stamp types**

Append to `src/types.ts`:

```typescript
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
```

- [ ] **Step 2: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 3: Commit**

```bash
git add src/types.ts
git commit -m "feat: add audio, snap, celebration, and stamp types"
```

---

## Task 3: Sound Effects Synthesizer

**Files:**
- Create: `src/audio/synth.ts`

- [ ] **Step 1: Create the synth module**

Create `src/audio/synth.ts` that exports a function for each sound effect. All sounds use the Web Audio API with oscillators and gain envelopes. The module receives an `AudioContext` as parameter (not creating its own).

```typescript
// src/audio/synth.ts

export function pop(ctx: AudioContext) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(600, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.08);
  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.12);
}

export function chime(ctx: AudioContext) {
  const now = ctx.currentTime;
  [523.25, 659.25].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.25, now + i * 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.25);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.1);
    osc.stop(now + i * 0.1 + 0.25);
  });
}

export function whoosh(ctx: AudioContext) {
  const bufferSize = ctx.sampleRate * 0.15;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(800, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + 0.15);
  filter.Q.value = 1.5;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.2, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

export function buzz(ctx: AudioContext) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.value = 150;
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.15);
}

export function fanfare(ctx: AudioContext) {
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.25, now + i * 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.4);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.12);
    osc.stop(now + i * 0.12 + 0.4);
  });
}

export function megaCelebrate(ctx: AudioContext) {
  const now = ctx.currentTime;
  [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.2, now + i * 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.5);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.1);
    osc.stop(now + i * 0.1 + 0.5);

    const harm = ctx.createOscillator();
    const harmGain = ctx.createGain();
    harm.type = "sine";
    harm.frequency.value = freq * 2;
    harmGain.gain.setValueAtTime(0.08, now + i * 0.1);
    harmGain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.4);
    harm.connect(harmGain).connect(ctx.destination);
    harm.start(now + i * 0.1);
    harm.stop(now + i * 0.1 + 0.4);
  });
}
```

- [ ] **Step 2: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 3: Commit**

```bash
git add src/audio/synth.ts
git commit -m "feat: add Web Audio synthesized sound effects"
```

---

## Task 4: Procedural Background Music Generator

**Files:**
- Create: `src/audio/music.ts`

- [ ] **Step 1: Create the music module**

Create `src/audio/music.ts` — a procedural ambient music generator. Each mood creates layered oscillators with arpeggiated patterns. Exposes `startMood(ctx, mood)`, `stopAll(ctx)` and handles crossfading internally.

```typescript
// src/audio/music.ts
import type { MusicMood } from "../types";

type Voice = {
  oscillator: OscillatorNode;
  gain: GainNode;
};

let activeVoices: Voice[] = [];
let loopTimer: number | null = null;

const moodConfigs: Record<MusicMood, { notes: number[]; waveform: OscillatorType; tempo: number; volume: number }> = {
  curious:   { notes: [392, 440, 523.25, 587.33], waveform: "sine",     tempo: 320, volume: 0.06 },
  playful:   { notes: [523.25, 587.33, 659.25, 783.99], waveform: "triangle", tempo: 240, volume: 0.05 },
  calm:      { notes: [261.63, 329.63, 392, 523.25], waveform: "sine",     tempo: 500, volume: 0.05 },
  creative:  { notes: [349.23, 440, 523.25, 659.25], waveform: "sine",     tempo: 420, volume: 0.04 },
  adventure: { notes: [392, 440, 523.25, 659.25], waveform: "triangle", tempo: 280, volume: 0.05 },
  cheerful:  { notes: [523.25, 659.25, 783.99, 880], waveform: "triangle", tempo: 220, volume: 0.05 },
  whimsical: { notes: [440, 523.25, 587.33, 783.99], waveform: "square",   tempo: 260, volume: 0.03 },
  cozy:      { notes: [329.63, 392, 440, 523.25], waveform: "sine",     tempo: 380, volume: 0.05 }
};

export function startMood(ctx: AudioContext, mood: MusicMood) {
  fadeOutAll(ctx);
  const config = moodConfigs[mood];
  let noteIndex = 0;

  const playNote = () => {
    const freq = config.notes[noteIndex % config.notes.length];
    noteIndex += 1;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = config.waveform;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(config.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + config.tempo / 1000 * 0.9);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + config.tempo / 1000);
    activeVoices.push({ oscillator: osc, gain });
  };

  // Pad layer
  const pad = ctx.createOscillator();
  const padGain = ctx.createGain();
  pad.type = "sine";
  pad.frequency.value = config.notes[0] / 2;
  padGain.gain.value = config.volume * 0.5;
  pad.connect(padGain).connect(ctx.destination);
  pad.start();
  activeVoices.push({ oscillator: pad, gain: padGain });

  playNote();
  loopTimer = window.setInterval(playNote, config.tempo);
}

function fadeOutAll(ctx: AudioContext) {
  if (loopTimer !== null) {
    window.clearInterval(loopTimer);
    loopTimer = null;
  }
  const now = ctx.currentTime;
  for (const voice of activeVoices) {
    try {
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
      voice.gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      voice.oscillator.stop(now + 0.5);
    } catch {
      // Already stopped
    }
  }
  activeVoices = [];
}

export function stopAll(ctx: AudioContext) {
  fadeOutAll(ctx);
}
```

- [ ] **Step 2: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 3: Commit**

```bash
git add src/audio/music.ts
git commit -m "feat: add procedural background music generator"
```

---

## Task 5: Audio Provider & Hook

**Files:**
- Create: `src/audio/AudioProvider.tsx`
- Create: `src/audio/useAudio.ts`
- Modify: `src/App.tsx`
- Modify: `src/components/TopBar.tsx`

- [ ] **Step 1: Create AudioProvider.tsx**

```typescript
// src/audio/AudioProvider.tsx
import { createContext, useCallback, useRef, type ReactNode } from "react";
import { usePersistentState } from "../hooks/usePersistentState";
import type { MusicMood, SoundName } from "../types";
import { startMood, stopAll } from "./music";
import * as synth from "./synth";

export type AudioContextValue = {
  play: (sound: SoundName) => void;
  playMusic: (mood: MusicMood) => void;
  stopMusic: () => void;
  muted: boolean;
  toggleMute: () => void;
};

export const AudioCtx = createContext<AudioContextValue | null>(null);

const soundMap: Record<SoundName, (ctx: AudioContext) => void> = {
  pop: synth.pop,
  chime: synth.chime,
  whoosh: synth.whoosh,
  buzz: synth.buzz,
  fanfare: synth.fanfare,
  megaCelebrate: synth.megaCelebrate
};

export function AudioProvider({ children }: { children: ReactNode }) {
  const ctxRef = useRef<AudioContext | null>(null);
  const [muted, setMuted] = usePersistentState("pequenos-universos-muted", false);

  const ensureContext = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const play = useCallback(
    (sound: SoundName) => {
      if (muted) return;
      const ctx = ensureContext();
      soundMap[sound](ctx);
    },
    [muted, ensureContext]
  );

  const playMusic = useCallback(
    (mood: MusicMood) => {
      if (muted) return;
      const ctx = ensureContext();
      startMood(ctx, mood);
    },
    [muted, ensureContext]
  );

  const stopMusic = useCallback(() => {
    if (ctxRef.current) {
      stopAll(ctxRef.current);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((current) => {
      const next = !current;
      if (next && ctxRef.current) {
        stopAll(ctxRef.current);
      }
      return next;
    });
  }, [setMuted]);

  return (
    <AudioCtx.Provider value={{ play, playMusic, stopMusic, muted, toggleMute }}>
      {children}
    </AudioCtx.Provider>
  );
}
```

- [ ] **Step 2: Create useAudio.ts**

```typescript
// src/audio/useAudio.ts
import { useContext } from "react";
import { AudioCtx, type AudioContextValue } from "./AudioProvider";

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioCtx);
  if (!ctx) {
    throw new Error("useAudio must be used within AudioProvider");
  }
  return ctx;
}
```

- [ ] **Step 3: Wrap App with AudioProvider**

In `src/App.tsx`, import `AudioProvider` and wrap the entire return in `<AudioProvider>...</AudioProvider>`. Also call `audio.stopMusic()` when navigating home:

```typescript
// Add import at top:
import { AudioProvider } from "./audio/AudioProvider";
import { useAudio } from "./audio/useAudio";
```

Wrap the component — the outer `App` becomes a wrapper that provides audio, and the inner content uses it. The simplest approach: rename `App` to `AppContent`, wrap in `AudioProvider` in a new `App`:

```typescript
function App() {
  return (
    <AudioProvider>
      <AppContent />
    </AudioProvider>
  );
}

function AppContent() {
  const audio = useAudio();
  // ... existing state and logic ...

  const openPlayground = (next: PlaygroundId) => {
    setScreen(next);
    if (next === "home") {
      audio.stopMusic();
    }
    if (next !== "home") {
      setProgress((current) => ({
        ...current,
        lastPlayed: next
      }));
    }
  };

  // ... rest of existing JSX ...
}
```

- [ ] **Step 4: Add mute toggle to TopBar**

Modify `src/components/TopBar.tsx` to accept optional `muted` and `onToggleMute` props:

```typescript
export function TopBar({
  title,
  subtitle,
  onHome,
  muted,
  onToggleMute
}: {
  title: string;
  subtitle: string;
  onHome: () => void;
  muted?: boolean;
  onToggleMute?: () => void;
}) {
  return (
    <header className="top-bar">
      <button className="home-button" onClick={onHome} aria-label="Volver al inicio">
        <span>🏠</span>
      </button>
      <div>
        <p>{subtitle}</p>
        <h2>{title}</h2>
      </div>
      {onToggleMute ? (
        <button className="mute-button" onClick={onToggleMute} aria-label={muted ? "Activar sonido" : "Silenciar"}>
          <span>{muted ? "🔇" : "🔊"}</span>
        </button>
      ) : null}
    </header>
  );
}
```

- [ ] **Step 5: Add mute button CSS**

Append to `src/styles.css` in the `.top-bar` section:

```css
.mute-button {
  margin-left: auto;
  font-size: 1.5rem;
  padding: 6px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.25);
  transition: background 0.15s;
}
.mute-button:active {
  background: rgba(255, 255, 255, 0.45);
}
```

- [ ] **Step 6: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 7: Commit**

```bash
git add src/audio/AudioProvider.tsx src/audio/useAudio.ts src/App.tsx src/components/TopBar.tsx src/styles.css
git commit -m "feat: add AudioProvider, useAudio hook, and mute toggle"
```

---

## Task 6: Celebration Effect Components

**Files:**
- Create: `src/effects/Sparkle.tsx`
- Create: `src/effects/Confetti.tsx`
- Create: `src/effects/EmojiRain.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Create Sparkle.tsx**

```typescript
// src/effects/Sparkle.tsx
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
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Create Confetti.tsx**

```typescript
// src/effects/Confetti.tsx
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
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Create EmojiRain.tsx**

```typescript
// src/effects/EmojiRain.tsx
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
          } as React.CSSProperties}
        >
          {d.emoji}
        </span>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Add celebration CSS**

Append to `src/styles.css`:

```css
/* --- Sparkle --- */
.sparkle-container {
  position: absolute;
  pointer-events: none;
  z-index: 50;
}
.sparkle-dot {
  position: absolute;
  border-radius: 50%;
  background: #ffd93d;
  animation: sparkle-burst 0.4s ease-out var(--delay) forwards;
  opacity: 0;
}
@keyframes sparkle-burst {
  0% { transform: translate(0, 0) scale(0); opacity: 1; }
  100% { transform: translate(var(--dx), var(--dy)) scale(1); opacity: 0; }
}

/* --- Confetti --- */
.confetti-container {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 50;
  overflow: hidden;
}
.confetti-piece {
  position: absolute;
  left: var(--left);
  top: 50%;
  background: var(--color);
  border-radius: 2px;
  animation: confetti-fly 1.5s ease-out var(--delay) forwards;
  opacity: 0;
}
.confetti-piece.circle { border-radius: 50%; }
@keyframes confetti-fly {
  0% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
  100% { transform: translate(var(--dx), var(--dy)) rotate(var(--spin)); opacity: 0; }
}

/* --- Emoji Rain --- */
.emoji-rain-container {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 100;
  overflow: hidden;
}
.emoji-drop {
  position: absolute;
  left: var(--left);
  top: -40px;
  animation: emoji-fall var(--duration) ease-in var(--delay) forwards;
}
@keyframes emoji-fall {
  0% { transform: translateY(0); opacity: 1; }
  85% { opacity: 1; }
  100% { transform: translateY(calc(100vh + 60px)); opacity: 0; }
}

/* --- Micro-interactions --- */
.search-object:active,
.memory-tile:active,
.sort-piece:active,
.buddy-part:active,
.food-piece:active {
  transform: scale(1.05);
}

.sort-piece:not(.matched),
.buddy-part:not(.matched),
.food-piece:not(.matched) {
  animation: breathe 2s ease-in-out infinite;
}
@keyframes breathe {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255, 213, 135, 0); }
  50% { box-shadow: 0 0 12px 4px rgba(255, 213, 135, 0.4); }
}

/* --- Snap proximity glow --- */
.sort-home.proximity,
.buddy-slot.proximity,
.friend-card.proximity {
  animation: proximity-pulse 0.6s ease-in-out infinite;
}
@keyframes proximity-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(110, 217, 110, 0); }
  50% { box-shadow: 0 0 16px 6px rgba(110, 217, 110, 0.5); }
}

/* --- Snap bounce --- */
.sort-piece.snapping,
.buddy-part.snapping,
.food-piece.snapping {
  transition: left 0.15s ease-out, top 0.15s ease-out;
  animation: snap-bounce 0.2s ease-out;
}
@keyframes snap-bounce {
  0% { transform: scale(1); }
  50% { transform: scale(1.15); }
  100% { transform: scale(1); }
}

/* --- Game screen entry --- */
.play-screen {
  animation: slideIn 0.2s ease-out;
}
@keyframes slideIn {
  0% { opacity: 0; transform: translateY(12px); }
  100% { opacity: 1; transform: translateY(0); }
}

/* --- Round transition --- */
.search-stage,
.clean-stage,
.sort-stage,
.buddy-stage,
.feeding-stage {
  transition: opacity 0.2s ease;
}
.search-stage.done,
.clean-stage.done,
.sort-stage.win,
.buddy-stage.done,
.feeding-stage.done {
  opacity: 0.7;
}
```

- [ ] **Step 5: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 6: Commit**

```bash
git add src/effects/Sparkle.tsx src/effects/Confetti.tsx src/effects/EmojiRain.tsx src/styles.css
git commit -m "feat: add Sparkle, Confetti, EmojiRain components and celebration CSS"
```

---

## Task 7: Celebration Hook

**Files:**
- Create: `src/effects/useCelebration.ts`

- [ ] **Step 1: Create useCelebration.ts**

```typescript
// src/effects/useCelebration.ts
import { useCallback, useRef, useState, type ReactNode, createElement } from "react";
import { useAudio } from "../audio/useAudio";
import { Confetti } from "./Confetti";
import { EmojiRain } from "./EmojiRain";
import { Sparkle } from "./Sparkle";

type ActiveEffect = {
  key: number;
  node: ReactNode;
};

export type CelebrationAPI = {
  sparkleAt: (x: number, y: number) => void;
  celebrate: () => void;
  megaCelebrate: () => void;
  overlay: ReactNode;
};

export function useCelebration(): CelebrationAPI {
  const nextKeyRef = useRef(0);
  const audio = useAudio();
  const [effects, setEffects] = useState<ActiveEffect[]>([]);

  const addEffect = useCallback((node: ReactNode, durationMs: number) => {
    const key = nextKeyRef.current;
    nextKeyRef.current += 1;
    setEffects((current) => [...current, { key, node }]);
    window.setTimeout(() => {
      setEffects((current) => current.filter((effect) => effect.key !== key));
    }, durationMs);
  }, []);

  const sparkleAt = useCallback(
    (x: number, y: number) => {
      audio.play("pop");
      addEffect(createElement(Sparkle, { x, y }), 400);
    },
    [audio, addEffect]
  );

  const celebrate = useCallback(() => {
    audio.play("fanfare");
    addEffect(createElement(Confetti), 1500);
  }, [audio, addEffect]);

  const megaCelebrateAction = useCallback(() => {
    audio.play("megaCelebrate");
    addEffect(createElement(EmojiRain), 2000);
  }, [audio, addEffect]);

  const overlay = effects.length > 0
    ? createElement("div", { key: "celebration-overlay" },
        effects.map((effect) =>
          createElement("div", { key: effect.key }, effect.node)
        )
      )
    : null;

  return { sparkleAt, celebrate, megaCelebrate: megaCelebrateAction, overlay };
}
```

- [ ] **Step 2: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 3: Commit**

```bash
git add src/effects/useCelebration.ts
git commit -m "feat: add useCelebration hook coordinating effects and audio"
```

---

## Task 8: Snap Drag Hook

**Files:**
- Create: `src/hooks/useSnapDrag.ts`

- [ ] **Step 1: Create useSnapDrag.ts**

```typescript
// src/hooks/useSnapDrag.ts
import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { SnapPiece } from "../types";

type SnapDragConfig = {
  pieces: SnapPiece[];
  setPieces: (updater: (current: SnapPiece[]) => SnapPiece[]) => void;
  snapRadius?: number;
  glowRadius?: number;
  onSnap?: (pieceId: string) => void;
  boardClamp?: { width: number; height: number; pieceSize: number };
};

export type SnapDragResult = {
  activeDragId: string | null;
  glowingTargetIds: Set<string>;
  handlers: {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>, piece: SnapPiece) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => void;
  };
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function useSnapDrag({
  pieces,
  setPieces,
  snapRadius = 35,
  glowRadius = 60,
  onSnap,
  boardClamp
}: SnapDragConfig): SnapDragResult {
  const pointerIdRef = useRef<number | null>(null);
  const dragIdRef = useRef<string | null>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [glowingTargetIds, setGlowingTargetIds] = useState<Set<string>>(new Set());

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>, piece: SnapPiece) => {
      if (piece.matched) return;
      const rect = e.currentTarget.getBoundingClientRect();
      pointerIdRef.current = e.pointerId;
      dragIdRef.current = piece.id;
      offsetRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      setActiveDragId(piece.id);
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    []
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (pointerIdRef.current !== e.pointerId || !dragIdRef.current) return;
      const boardRect = e.currentTarget.getBoundingClientRect();
      const rawX = e.clientX - boardRect.left - offsetRef.current.x;
      const rawY = e.clientY - boardRect.top - offsetRef.current.y;
      const maxX = boardClamp ? boardClamp.width - boardClamp.pieceSize : boardRect.width - 96;
      const maxY = boardClamp ? boardClamp.height - boardClamp.pieceSize : boardRect.height - 96;
      const nextX = clamp(rawX, 12, maxX);
      const nextY = clamp(rawY, 12, maxY);
      const currentDragId = dragIdRef.current;

      setPieces((current) =>
        current.map((p) =>
          p.id === currentDragId ? { ...p, x: nextX, y: nextY } : p
        )
      );

      // Check proximity for glow
      const glowing = new Set<string>();
      for (const p of pieces) {
        const id = p.id === currentDragId ? currentDragId : p.id;
        const px = p.id === currentDragId ? nextX : p.x;
        const py = p.id === currentDragId ? nextY : p.y;
        if (!p.matched && Math.abs(px - p.targetX) < glowRadius && Math.abs(py - p.targetY) < glowRadius) {
          glowing.add(id);
        }
      }
      setGlowingTargetIds(glowing);
    },
    [pieces, setPieces, glowRadius, boardClamp]
  );

  const onPointerUp = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (pointerIdRef.current !== e.pointerId || !dragIdRef.current) return;
      const currentId = dragIdRef.current;

      setPieces((current) =>
        current.map((p) => {
          if (p.id !== currentId) return p;
          const near =
            Math.abs(p.x - p.targetX) < snapRadius &&
            Math.abs(p.y - p.targetY) < snapRadius;
          if (near) {
            onSnap?.(p.id);
            return { ...p, x: p.targetX, y: p.targetY, matched: true };
          }
          return p;
        })
      );

      pointerIdRef.current = null;
      dragIdRef.current = null;
      setActiveDragId(null);
      setGlowingTargetIds(new Set());
    },
    [setPieces, snapRadius, onSnap]
  );

  const onPointerCancel = onPointerUp;

  return {
    activeDragId,
    glowingTargetIds,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel }
  };
}
```

- [ ] **Step 2: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/useSnapDrag.ts
git commit -m "feat: add useSnapDrag hook with proximity glow and magnetic snap"
```

---

## Task 9: Memory Packs Data

**Files:**
- Create: `src/data/memoryPacks.ts`

- [ ] **Step 1: Create memoryPacks.ts**

> Note: `starterSymbols` is already exported from `src/data/playgrounds.ts`. Verify this before proceeding — if not exported, add `export` to its declaration.

```typescript
// src/data/memoryPacks.ts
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
```

- [ ] **Step 2: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 3: Commit**

```bash
git add src/data/memoryPacks.ts
git commit -m "feat: add themed memory card packs (animals, food, vehicles)"
```

---

## Task 10: Wire Audio + Celebrations into SearchGame

**Files:**
- Modify: `src/games/SearchGame.tsx`

- [ ] **Step 1: Add 7 new scenes**

Add 7 new scene objects to the `searchScenes` array. Each with an `id`, `name`, `backdrop` emoji, and 5 objects with `{ id, emoji, x, y, size }` tuned for the play area (x: 80-680, y: 100-400, size: 70-86). Use the scenes from the spec: cocina, selva, espacio, nieve, fondo-del-mar, castillo, granja.

- [ ] **Step 2: Add audio and celebration hooks**

Import `useAudio` and `useCelebration`. In the component:

```typescript
const audio = useAudio();
const celebration = useCelebration();
```

- [ ] **Step 3: Wire audio triggers**

- In `handleFind`: call `audio.play("pop")` and `celebration.sparkleAt(x, y)` on successful find (using the object's x,y from the scene). Call `audio.play("buzz")` when tapping a non-target.
- In the round-complete `useEffect`: call `celebration.celebrate()`. Track local round count and call `celebration.megaCelebrate()` every 5th round.
- Start music on mount via `useEffect`: `useEffect(() => { audio.playMusic("curious"); }, [])`. No cleanup needed — `App.tsx` calls `stopMusic()` on navigate home, and `playMusic` crossfades internally.

- [ ] **Step 4: Add celebration overlay**

Add `{celebration.overlay}` as the last child inside the `.search-stage` div.

- [ ] **Step 5: Pass mute props to TopBar**

```typescript
<TopBar ... muted={audio.muted} onToggleMute={audio.toggleMute} />
```

- [ ] **Step 6: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 7: Commit**

```bash
git add src/games/SearchGame.tsx
git commit -m "feat: add 7 scenes, audio, and celebrations to SearchGame"
```

---

## Task 11: Wire Audio + Celebrations into CleanGame

**Files:**
- Modify: `src/games/CleanGame.tsx`

- [ ] **Step 1: Add 6 new friends**

Add to `cleanFriends`: `🐼/🌟`, `🦊/💫`, `🐨/🍃`, `🦋/🌸`, `🐙/💧`, `🐧/❄️`.

- [ ] **Step 2: Add position jitter**

In `createCleanRound`, apply `±30px` jitter to each patch position:

```typescript
x: patch.x + Math.round((Math.random() - 0.5) * 60),
y: patch.y + Math.round((Math.random() - 0.5) * 60),
```

- [ ] **Step 3: Add audio and celebration hooks**

Import and use `useAudio` and `useCelebration`. Start music on mount: `useEffect(() => { audio.playMusic("playful"); }, [])`. Wire:
- `chime()` when a patch reaches `level <= 0`
- `celebrate()` + round counter on full clean
- `megaCelebrate()` every 5th round
- Overlay in `.clean-stage`
- Mute props to TopBar

- [ ] **Step 4: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 5: Commit**

```bash
git add src/games/CleanGame.tsx
git commit -m "feat: add 6 friends, jitter, audio, and celebrations to CleanGame"
```

---

## Task 12: Wire Audio + Celebrations into MemoryGame

**Files:**
- Modify: `src/games/MemoryGame.tsx`

- [ ] **Step 1: Use themed packs**

Import `randomPack` from `../data/memoryPacks`. Replace `starterSymbols.slice(0, pairCount)` with `randomPack().symbols.slice(0, pairCount)` inside `makeBoard`. Update `pairCount`: `const pairCount = familyMode === "3-5" ? 8 : 10`.

- [ ] **Step 2: Add audio and celebration hooks**

Import and use `useAudio` and `useCelebration`. Start music on mount: `useEffect(() => { audio.playMusic("calm"); }, [])`. Wire:
- `pop()` on card flip
- `chime()` + `sparkleAt()` on match
- `buzz()` on mismatch
- `celebrate()` on round win
- `megaCelebrate()` every 5th win
- Overlay inside `.play-panel`
- Mute props to TopBar

- [ ] **Step 3: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 4: Commit**

```bash
git add src/games/MemoryGame.tsx
git commit -m "feat: add themed packs, audio, and celebrations to MemoryGame"
```

---

## Task 13: Wire Audio + Stamps + Backgrounds into DrawingGame

**Files:**
- Modify: `src/games/DrawingGame.tsx`
- Modify: `src/types.ts` (DrawingStamp already added in Task 2)

- [ ] **Step 1: Add stamp state and tool mode**

Add state for stamps, active tool mode ("brush" | "stamp"), selected stamp emoji, and selected background:

```typescript
const [stamps, setStamps] = useState<DrawingStamp[]>([]);
const [toolMode, setToolMode] = useState<"brush" | "stamp">("brush");
const [selectedStamp, setSelectedStamp] = useState("⭐");
const [bgTemplate, setBgTemplate] = useState<"blank" | "dots" | "stripes">("blank");
```

Update "Hoja nueva" to also clear stamps: `setStamps([])`.

- [ ] **Step 2: Add stamp placement**

When `toolMode === "stamp"`, tapping the canvas places a stamp at (x, y) instead of starting a stroke. Note: `pointFromEvent` and `svgRef` are existing utilities/refs already defined in `DrawingGame.tsx` — use them as-is:

```typescript
const handleCanvasTap = (event: PointerEvent<SVGSVGElement>) => {
  if (toolMode === "stamp") {
    const point = pointFromEvent(event, svgRef.current);
    if (point) {
      audio.play("pop");
      setStamps((current) => [...current, {
        id: Date.now() + Math.random(),
        emoji: selectedStamp,
        x: point.x,
        y: point.y,
        size: selectedSize + 16
      }]);
    }
    return;
  }
  beginStroke(event);
};
```

- [ ] **Step 3: Render stamps and backgrounds in SVG**

Remove the sparkle `<circle>` elements. Add background pattern `<defs>` and stamps layer:

```xml
{/* Background patterns */}
{bgTemplate === "dots" ? (
  <>
    <defs>
      <pattern id="dot-grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <circle cx="20" cy="20" r="2" fill="rgba(0,0,0,0.08)" />
      </pattern>
    </defs>
    <rect x="0" y="0" width="1000" height="620" rx="36" fill="url(#dot-grid)" />
  </>
) : null}
{bgTemplate === "stripes" ? (
  <>
    <defs>
      <linearGradient id="rainbow-stripe" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#ff7ba533" />
        <stop offset="50%" stopColor="#ffd93d33" />
        <stop offset="100%" stopColor="#5bc0ff33" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="1000" height="620" rx="36" fill="url(#rainbow-stripe)" />
  </>
) : null}

{/* Stamps layer — above paper, below strokes */}
{stamps.map((stamp) => (
  <text
    key={stamp.id}
    x={stamp.x}
    y={stamp.y}
    fontSize={stamp.size}
    textAnchor="middle"
    dominantBaseline="central"
  >
    {stamp.emoji}
  </text>
))}
```

- [ ] **Step 4: Add tool mode and background UI to side panel**

Add tool mode toggle (brush/stamp), stamp palette, and background selector to the side panel.

- [ ] **Step 5: Add audio**

Import `useAudio`. Start music on mount: `useEffect(() => { audio.playMusic("creative"); }, [])`. Wire `whoosh()` on stroke begin, `pop()` on stamp place. Mute props to TopBar.

- [ ] **Step 6: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 7: Commit**

```bash
git add src/games/DrawingGame.tsx
git commit -m "feat: add stamps, backgrounds, and audio to DrawingGame"
```

---

## Task 14: Wire Audio into MazeGame

**Files:**
- Modify: `src/games/MazeGame.tsx`

- [ ] **Step 1: Add audio hook**

Import `useAudio` and `useCelebration`. Start music on mount: `useEffect(() => { audio.playMusic("adventure"); }, [])`.

- [ ] **Step 2: Wire audio triggers**

- `whoosh()` in `handlePointerDown` when drag starts (distance check passes)
- `buzz()` in `handlePointerMove` when wall hit triggers reset
- `celebrate()` in `handlePointerMove` when finish reached
- Track round count, `megaCelebrate()` every 5th round
- Overlay inside `.maze-board-shell`
- Mute props to TopBar

- [ ] **Step 3: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 4: Commit**

```bash
git add src/games/MazeGame.tsx
git commit -m "feat: add audio and celebrations to MazeGame"
```

---

## Task 15: Refactor SortingGame with useSnapDrag + Content

**Files:**
- Modify: `src/games/SortingGame.tsx`

- [ ] **Step 1: Add hexagon and heart shapes**

Update `shapeOrder` to: `["circle", "square", "triangle", "star", "hexagon", "heart"]`.
Update `createRound`: `const count = familyMode === "3-5" ? 3 : 5`.
Add `renderShape` cases for hexagon (`⬡`) and heart (`♥`).
Add distinct colors per shape.

- [ ] **Step 2: Normalize to SnapPiece and use useSnapDrag**

Map `Piece` to `SnapPiece` (homeX→targetX, homeY→targetY). Replace manual drag handlers with `useSnapDrag`. Wire `onSnap` to play `chime()`.

- [ ] **Step 3: Add audio and celebrations**

Import `useAudio` and `useCelebration`. Start music on mount: `useEffect(() => { audio.playMusic("cheerful"); }, [])`. Wire:
- `whoosh()` on pickup: fire `audio.play("whoosh")` inside the piece element's `onPointerDown` callback, then call `handlers.onPointerDown(e, piece)` to delegate to the snap hook
- `chime()` on snap (via `onSnap`)
- `celebrate()` on all matched
- `megaCelebrate()` every 5th round
- Proximity glow: apply `proximity` CSS class to `.sort-home` when piece ID is in `glowingTargetIds`
- Overlay, mute props to TopBar

- [ ] **Step 4: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 5: Commit**

```bash
git add src/games/SortingGame.tsx
git commit -m "feat: add shapes, useSnapDrag, audio, and celebrations to SortingGame"
```

---

## Task 16: Refactor BuddyGame with useSnapDrag + Character Bases

**Files:**
- Modify: `src/games/BuddyGame.tsx`

- [ ] **Step 1: Add character base system**

Replace single `partTemplates` with a `characterBases` array:

```typescript
const characterBases = [
  { face: "🙂", parts: [
    { kind: "eyes", emoji: "👀" }, { kind: "nose", emoji: "👃" },
    { kind: "bow", emoji: "🎀" }, { kind: "sparkle", emoji: "✨" }
  ]},
  { face: "🐱", parts: [
    { kind: "eyes", emoji: "👀" }, { kind: "nose", emoji: "👅" },
    { kind: "bow", emoji: "🎀" }, { kind: "sparkle", emoji: "🐟" }
  ]},
  { face: "🐻", parts: [
    { kind: "eyes", emoji: "👀" }, { kind: "nose", emoji: "🍯" },
    { kind: "bow", emoji: "🧣" }, { kind: "sparkle", emoji: "⭐" }
  ]},
  { face: "👽", parts: [
    { kind: "eyes", emoji: "👁️" }, { kind: "nose", emoji: "👄" },
    { kind: "bow", emoji: "🎩" }, { kind: "sparkle", emoji: "🛸" }
  ]}
];
```

Slot positions (homeX/homeY) and start positions (startX/startY) remain the same as current `partTemplates`. Randomly select a base each round with no-repeat logic (`previousBase` exclusion).

- [ ] **Step 2: Normalize to SnapPiece and use useSnapDrag**

Map `BuddyPart` to `SnapPiece` (homeX→targetX, homeY→targetY). Replace manual drag handlers with `useSnapDrag`. Wire `onSnap` to play `chime()`.

- [ ] **Step 3: Add audio and celebrations**

Import `useAudio` and `useCelebration`. Start music on mount: `useEffect(() => { audio.playMusic("whimsical"); }, [])`. Wire whoosh, chime, celebrate, megaCelebrate, proximity glow on `.buddy-slot`, overlay, mute props to TopBar.

- [ ] **Step 4: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 5: Commit**

```bash
git add src/games/BuddyGame.tsx
git commit -m "feat: add character bases, useSnapDrag, audio, and celebrations to BuddyGame"
```

---

## Task 17: Refactor FeedingGame with useSnapDrag + Content

**Files:**
- Modify: `src/games/FeedingGame.tsx`

- [ ] **Step 1: Expand to 8 pairs with dynamic positioning**

Replace `foodTemplates` with a simple pairs array (no positions):

```typescript
const foodPairs = [
  { emoji: "🍎", friendEmoji: "🐰" },
  { emoji: "🍌", friendEmoji: "🐻" },
  { emoji: "🍓", friendEmoji: "🐥" },
  { emoji: "🥕", friendEmoji: "🐱" },
  { emoji: "🍇", friendEmoji: "🐶" },
  { emoji: "🧀", friendEmoji: "🐭" },
  { emoji: "🍯", friendEmoji: "🐝" },
  { emoji: "🐟", friendEmoji: "🐧" }
];
```

In `createFeedingRound`, shuffle and select `count` pairs (3 or 4), then compute positions dynamically:

```typescript
function createFeedingRound(familyMode: FamilyMode): FoodPiece[] {
  const count = familyMode === "3-5" ? 3 : 4;
  const shuffled = [...foodPairs].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, count);
  const spacing = 680 / (count + 1);

  return selected.map((pair, index) => ({
    id: `${pair.emoji}-${Date.now()}-${index}`,
    emoji: pair.emoji,
    friendEmoji: pair.friendEmoji,
    x: 60 + spacing * (index + 1) - 40,
    y: 372,
    targetX: 60 + spacing * (index + 1) - 40,
    targetY: 240,
    matched: false
  }));
}
```

Update the `FoodPiece` type to no longer extend `FoodTemplate` — it now uses `targetX/targetY` matching `SnapPiece`.

- [ ] **Step 2: Use useSnapDrag**

`FoodPiece` already has `targetX/targetY`, so it maps directly to `SnapPiece`. Replace manual drag handlers with `useSnapDrag`. Wire `onSnap` to play `chime()`.

- [ ] **Step 3: Add audio and celebrations**

Import `useAudio` and `useCelebration`. Start music on mount: `useEffect(() => { audio.playMusic("cozy"); }, [])`. Wire whoosh, chime, celebrate, megaCelebrate, proximity glow on `.friend-card`, overlay, mute props to TopBar.

- [ ] **Step 4: Build check**

Run: `npm run build`
Expected: Clean build.

- [ ] **Step 5: Commit**

```bash
git add src/games/FeedingGame.tsx
git commit -m "feat: add 8 pairs, dynamic positioning, useSnapDrag, audio to FeedingGame"
```

---

## Task 18: Final Build Verification & Visual Smoke Test

- [ ] **Step 1: Full build**

Run: `npm run build`
Expected: Clean build with no TypeScript errors, no warnings.

- [ ] **Step 2: Dev server check**

Run: `npm run dev` and open in browser. Quick smoke test:
- Home screen loads, no console errors
- Each game loads with background music playing
- Mute toggle works
- Tapping/dragging produces sound effects
- Round completions show confetti
- Drag-to-target games show proximity glow and snap feel
- Memory game shows varied symbol packs
- Drawing game has stamp tool and background templates
- Spanish accents display correctly

- [ ] **Step 3: Commit any final fixes**

If any issues found during smoke test, fix and commit.

- [ ] **Step 4: Final commit**

```bash
git add src/
git commit -m "chore: final polish and verification pass"
```
