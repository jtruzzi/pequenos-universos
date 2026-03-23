# Pequenos Universos — Polish & Life Update

> Add audio, celebrations, animations, snap feel, and content depth to all 8 mini-games.

## Context

Pequenos Universos is a web-first playground (React + Vite + PWA) with 8 mini-games for a 4-year-old. The games work mechanically but feel silent, flat, and short-lived. This update brings them to life.

## Goals

1. Every interaction produces sound — taps pop, matches chime, drags whoosh, rounds celebrate
2. Background music sets the mood per game (all synthesized in-browser, zero asset downloads)
3. Celebrations scale with achievement — sparkles for small wins, confetti for rounds, emoji rain for milestones
4. Drag-to-target games feel satisfying — magnetic snap, proximity glow, bounce on landing
5. Content depth doubles or triples so games stay fresh across many sessions

## Non-Goals

- No new games in this update
- No recorded audio assets (everything synthesized via Web Audio API)
- No external animation libraries
- No changes to home screen layout or navigation

---

## 0. Spanish Accent Fix (Prerequisite)

Fix missing diacritical marks across all user-facing strings before other work begins.

| Wrong | Correct | Locations |
|-------|---------|-----------|
| anos | años | HomeScreen |
| Despues | Después | HomeScreen, playgrounds.ts (7x) |
| ultimo | último | HomeScreen |
| musica | música | HomeScreen |
| monton | montón | MemoryGame |
| facil | fácil | CleanGame |
| Atencion | Atención | SearchGame |
| alegria | alegría | SearchGame |
| Elegi | Elegí | DrawingGame |
| Hace rayas | Hacé rayas | DrawingGame |
| mas (adverb) | más | HomeScreen, MazeGame, playgrounds.ts (4x) |
| tematicas | temáticas | playgrounds.ts |
| categorias | categorías | playgrounds.ts (2x) |
| precision | precisión | playgrounds.ts, SortingGame |
| presion | presión | playgrounds.ts |
| Proba | Probá | DrawingGame |

---

## 1. Audio System

### Architecture

```
src/audio/
  synth.ts       — Web Audio API sound effects
  music.ts       — Procedural background music generator
  AudioProvider.tsx — React Context provider (single shared AudioContext)
  useAudio.ts    — React hook consuming AudioProvider context
```

### Audio Provider (`AudioProvider.tsx`)

A React Context provider mounted once at the App root. Creates a single `AudioContext` instance on first user interaction (browser autoplay policy). All games share this context through `useAudio()`.

```typescript
type SoundName = "pop" | "chime" | "whoosh" | "buzz" | "fanfare" | "megaCelebrate"

type MusicMood = "curious" | "playful" | "calm" | "creative" | "adventure" | "cheerful" | "whimsical" | "cozy"

type AudioContextValue = {
  play: (sound: SoundName) => void
  playMusic: (mood: MusicMood) => void
  stopMusic: () => void
  muted: boolean
  toggleMute: () => void
}
```

- Single `AudioContext` shared across all game navigation
- Mute state persisted in localStorage via `usePersistentState`
- Music crossfades handled internally when `playMusic` is called with a new mood
- `stopMusic()` fades out over 500ms (used when returning to home screen)

### Audio Hook (`useAudio.ts`)

Thin wrapper: `const audio = useAudio()` reads from the `AudioProvider` context. No standalone AudioContext creation — always consumes the provider.

### Sound Effects (`synth.ts`)

All sounds synthesized from oscillators + gain envelopes. No downloads.

| Function | Trigger | Sound Character |
|----------|---------|-----------------|
| `pop()` | Tap/find item, flip card | Short sine blip, rising pitch |
| `chime()` | Match pair, snap piece to target | Two-note ascending tone |
| `whoosh()` | Begin dragging | Filtered noise sweep |
| `buzz()` | Maze wall hit, wrong match | Low short buzz |
| `fanfare()` | Round complete | Three-note ascending arpeggio |
| `megaCelebrate()` | Milestone (every 5th round) | Extended arpeggio with harmonics |

### Background Music (`music.ts`)

Procedurally generated ambient loops per game mood using layered oscillators, arpeggios, and filtered noise.

| Game | Mood | Sound Palette |
|------|------|---------------|
| Search | Curious, exploring | Soft plucked arpeggios, gentle bell tones |
| Clean | Playful, bubbly | Light staccato notes, airy pads |
| Memory | Calm, focused | Slow sine pads, music box melody |
| Drawing | Creative, free | Warm ambient drone, occasional twinkle |
| Maze | Adventure, careful | Soft marimba pattern, suspenseful pad |
| Sorting | Cheerful, methodical | Bright xylophone loop, steady pulse |
| Buddy | Whimsical, silly | Bouncy bass, playful chirps |
| Feeding | Cozy, nurturing | Gentle guitar-like arpeggios, warm tone |

Each mood generates a 4-8 bar repeating pattern. Music crossfades when switching games. Fades out on home screen.

### Per-Game Audio Trigger Map

| Game | `pop()` | `chime()` | `whoosh()` | `buzz()` | `fanfare()` |
|------|---------|-----------|------------|----------|-------------|
| Search | Find target item | — | — | Tap non-target | All targets found |
| Clean | — | Patch fully cleaned | Begin scrubbing | — | All patches clean |
| Memory | Flip card | Match pair | — | Mismatch (flip back) | All pairs matched |
| Drawing | Place stamp | — | Begin stroke | — | — |
| Maze | — | — | Begin drag on token | Hit wall (reset) | Reach finish |
| Sorting | — | Piece snaps to home | Pick up piece | — | All pieces placed |
| Buddy | — | Part snaps to slot | Pick up part | — | All parts placed |
| Feeding | — | Food snaps to friend | Pick up food | — | All friends fed |

---

## 2. Celebration & Animation System

### Architecture

```
src/effects/
  Confetti.tsx        — CSS-only confetti burst
  Sparkle.tsx         — Small particle burst at (x,y)
  EmojiRain.tsx       — Full-screen emoji rain
  useCelebration.ts   — Hook coordinating effects + audio
```

### Celebration Hook (`useCelebration.ts`)

```typescript
type CelebrationAPI = {
  sparkleAt: (x: number, y: number) => void    // micro-win
  celebrate: () => void                          // round complete
  megaCelebrate: () => void                      // milestone
  overlay: ReactNode                             // render this in JSX
}
```

- `sparkleAt(x, y)` mounts a `Sparkle` at the given position, plays `pop()`, unmounts after 400ms via internal `setTimeout`
- `celebrate()` mounts `Confetti`, plays `fanfare()`, unmounts after 1.5s
- `megaCelebrate()` mounts `EmojiRain`, plays `megaCelebrate()` sound, unmounts after 2s
- `overlay` is a ReactNode that games render at the end of their JSX — it contains all currently active effect components
- The hook manages a list of active effects with unique keys, auto-removing each after its duration

### Celebration Tiers

| Tier | Trigger | Visual | Audio |
|------|---------|--------|-------|
| Micro-win | Find one item, clean one patch, match one pair | `Sparkle` at interaction point (5-8 particles) | `pop()` |
| Round complete | All targets done | `Confetti` burst (30 pieces) + game area bounce + "Bravo!" banner | `fanfare()` |
| Milestone | Every 5th round completed within the current game session (resets on navigate home) | `EmojiRain` (full screen, 2s) + bigger banner | `megaCelebrate()` |

The milestone counter is transient — each game component tracks its own round count in local state. No changes to `PlaygroundProgress`.

### Confetti Component

- Pure CSS animations — 30 colored squares/circles with randomized trajectory angle, speed, rotation, color
- Parent (`useCelebration`) mounts the component and unmounts it after 1.5s via `setTimeout`
- No JS animation loop, no canvas, no library

### Sparkle Component

- 5-8 small star/circle elements burst from a given (x,y)
- CSS keyframes: scale up + fade out + translate outward
- Duration: 400ms, parent unmounts after completion

### EmojiRain Component

- ~20 random emojis fall from top of viewport
- Staggered start times, varied speeds
- Duration: 2s, parent unmounts after completion

### Micro-Interactions (CSS additions to `styles.css`)

| Element | Effect | Implementation |
|---------|--------|----------------|
| Tappable tiles/buttons | Scale to 1.05 on press | `:active { transform: scale(1.05) }` |
| Draggable pieces | Slight rotation on grab | Class toggle: `transform: rotate(2deg)` |
| Draggable pieces at rest | Breathing glow | `@keyframes breathe` pulse on box-shadow |
| Game screen entry | Fade in + slide up | `@keyframes slideIn` on mount |
| Round transition | Brief fade between rounds | Opacity transition on game stage |

Note: breathing glow applies only to draggable pieces, not to target slots. Target slots use only the snap proximity glow (Section 3).

---

## 3. Snap & Polish

### SnapPiece Type

All three drag-to-target games normalize their pieces to this shared interface:

```typescript
type SnapPiece = {
  id: string
  x: number
  y: number
  targetX: number
  targetY: number
  matched: boolean
}
```

Games map their domain types to/from `SnapPiece`:
- **SortingGame**: `homeX/homeY` → `targetX/targetY`
- **BuddyGame**: `homeX/homeY` → `targetX/targetY`
- **FeedingGame**: already uses `targetX/targetY` — no mapping needed

### Shared Drag Hook

Extract `useSnapDrag` from the duplicated pointer-tracking code in SortingGame, BuddyGame, and FeedingGame.

```typescript
type SnapDragConfig = {
  pieces: SnapPiece[]
  setPieces: (updater: (current: SnapPiece[]) => SnapPiece[]) => void
  snapRadius: number       // distance to trigger snap (default: 35)
  glowRadius: number       // distance to show proximity glow (default: 60)
  onSnap?: (pieceId: string) => void
}

type SnapDragResult = {
  activeDragId: string | null
  glowingTargetIds: Set<string>   // piece IDs whose targets should show proximity glow
  handlers: {
    onPointerDown: (e: React.PointerEvent<HTMLElement>, piece: SnapPiece) => void
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => void
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => void
    onPointerCancel: (e: React.PointerEvent<HTMLElement>) => void
  }
}
```

Target slots render the `proximity` CSS class when their corresponding piece ID is in `glowingTargetIds`.

### Snap Behavior

1. **Proximity glow** (60px): target slot gets CSS class `proximity` → pulsing glow animation
2. **Magnetic snap** (35px): piece transitions to target position over 150ms with `ease-out`
3. **Snap sound**: `chime()` on snap (via `onSnap` callback)
4. **Snap animation**: piece scales 1.0 → 1.15 → 1.0 (200ms bounce via CSS transition)
5. **No teleport**: the current `matched` teleport is replaced by the spring transition

### Games Affected

- **SortingGame**: replace manual drag code with `useSnapDrag`, map `homeX/homeY` → `targetX/targetY`
- **BuddyGame**: replace manual drag code with `useSnapDrag`, map `homeX/homeY` → `targetX/targetY`
- **FeedingGame**: replace manual drag code with `useSnapDrag` (fields already match)

---

## 4. Content Depth

### Search Game: 3 → 10 scenes

New scenes with 5-6 objects each:

| Scene | Emoji Set |
|-------|-----------|
| Cocina (kitchen) | 🍳 🥄 🧁 🍪 🫖 |
| Selva (jungle) | 🦜 🐒 🌴 🦎 🌺 |
| Espacio (space) | 🚀 🌙 ⭐ 🛸 🪐 |
| Nieve (snow) | ⛄ ❄️ 🧣 🎿 🐧 |
| Fondo del Mar (underwater) | 🐙 🦑 🐡 🪸 🫧 |
| Castillo (castle) | 👑 🏰 🗝️ 🐉 🛡️ |
| Granja (farm) | 🐄 🐓 🌾 🚜 🐑 |

New scenes use hardcoded positions like the existing 3 scenes. Each object gets fixed `x`, `y`, `size` values tuned for the 760x460 play area. No zone abstraction needed — the variety comes from having 10 different scenes to rotate through.

### Clean Game: 4 → 10 friends

Add: 🐼, 🦊, 🐨, 🦋, 🐙, 🐧

Randomize patch positions per round: apply ±30px jitter to the base `patchPositions` array coordinates. This uses the existing position array as a starting point but adds slight variation each round.

### Memory Game: 3 themed packs

New file: `src/data/memoryPacks.ts`

| Pack | Symbols |
|------|---------|
| Animals | 🐶 🐱 🐰 🦊 🐻 🐼 🐨 🦁 🐸 🐧 🦋 🐙 🐢 🦕 🐞 🐳 |
| Food | 🍎 🍌 🍓 🍕 🍩 🧁 🍪 🍉 🥕 🍇 🍒 🫐 🥝 🍭 🍬 🧀 |
| Vehicles | 🚗 🚌 🚂 ✈️ 🚀 🛸 ⛵ 🚲 🏎️ 🚁 🛵 🚜 🚒 🚑 🎠 🛶 |

Random pack selected per round. Current `starterSymbols` in `playgrounds.ts` becomes the default "Mixed" pack (4 packs total). Each pack has 16 symbols. Board sizes: 3-5 mode uses 8 pairs (16 cards) from one pack, 6-8 mode uses 10 pairs (20 cards) by drawing 10 symbols from the selected pack's 16. The `pairCount` values change from 16/20 to 8/10 — the current values of 16/20 are total cards, not pair counts, but the variable name is misleading. The new values are: `const pairCount = familyMode === "3-5" ? 8 : 10`.

### Drawing Game: stamps + backgrounds

- **Stamp tool**: new tool mode alongside brush. Tap canvas to place an emoji at that position. Stamps are stored as a separate array from strokes. "Hoja nueva" clears both strokes and stamps.
  - Stamp type: `{ id: number; emoji: string; x: number; y: number; size: number }`
  - Stamp palette: ⭐ ❤️ 🌸 🐱 🐶 🦋 🌈 🎵
  - Stamps render as SVG `<text>` elements above the paper rect but below the stroke polylines, so strokes paint over stamps
- **Background templates**: 3 options toggled by a button in the side panel
  - Blank (current), dotted grid, rainbow stripes
  - Implemented as SVG `<pattern>` + `<rect>` rendered immediately above the paper rect, replacing the existing sparkle circles (which are removed)

### Sorting Game: 4 → 6 shapes

Add hexagon (⬡) and heart (♥). Each shape gets a distinct fill color for visual reinforcement. `familyMode` affects count: 3-5 mode shows 3 shapes (unchanged), 6-8 mode shows 5 shapes (was 4). The full `shapeOrder` is `["circle", "square", "triangle", "star", "hexagon", "heart"]` and is sliced by count.

### Buddy Game: 4 character bases

Rotate randomly each round: 🙂 (current), 🐱, 🐻, 👽.

Accessory sets per base:

| Base | Eyes | Nose/Mouth | Accessory | Crown |
|------|------|------------|-----------|-------|
| 🙂 (default) | 👀 | 👃 | 🎀 | ✨ |
| 🐱 (cat) | 👀 | 👅 | 🎀 | 🐟 |
| 🐻 (bear) | 👀 | 🍯 | 🧣 | ⭐ |
| 👽 (alien) | 👁️ | 👄 | 🎩 | 🛸 |

Same 4 slot positions (`homeX/homeY`), different emoji per character. Start positions (`startX/startY` in the tray) are unchanged regardless of character — parts always begin in the same tray layout. No back-to-back character repeats: use the same `previousFriend` exclusion pattern as CleanGame. `familyMode` still controls part count: 3-5 shows 3 parts, 6-8 shows 4 parts (sliced from the character's accessory row).

### Feeding Game: 4 → 8 pairs

| Food | Friend |
|------|--------|
| 🍎 | 🐰 |
| 🍌 | 🐻 |
| 🍓 | 🐥 |
| 🥕 | 🐱 |
| 🍇 | 🐶 |
| 🧀 | 🐭 |
| 🍯 | 🐝 |
| 🐟 | 🐧 |

Random subset of 3 (age 3-5) or 4 (age 6-8) selected each round. Positions are assigned dynamically based on the subset size: items are evenly spaced across the tray width, not inherited from the pair definition. The `startX/startY/targetX/targetY` fields are dropped from the template type — positions are computed at round creation time based on the index and count.

---

## File Changes Summary

### New files

| File | Purpose | ~Lines |
|------|---------|--------|
| `src/audio/synth.ts` | Web Audio synthesized sound effects | 150 |
| `src/audio/music.ts` | Procedural background music generator | 200 |
| `src/audio/AudioProvider.tsx` | React Context provider for shared AudioContext | 80 |
| `src/audio/useAudio.ts` | React hook consuming AudioProvider context | 15 |
| `src/effects/Confetti.tsx` | CSS confetti burst component | 80 |
| `src/effects/Sparkle.tsx` | Small particle burst component | 50 |
| `src/effects/EmojiRain.tsx` | Full-screen emoji rain component | 60 |
| `src/effects/useCelebration.ts` | Hook coordinating effects + audio | 70 |
| `src/hooks/useSnapDrag.ts` | Shared drag-to-target with snap logic | 100 |
| `src/data/memoryPacks.ts` | Themed symbol packs for memory game | 30 |

### Modified files

| File | Changes |
|------|---------|
| `src/App.tsx` | Wrap with `AudioProvider`, pass audio context down |
| `src/components/TopBar.tsx` | Add mute toggle button |
| `src/games/SearchGame.tsx` | +7 scenes, audio triggers, celebrations |
| `src/games/CleanGame.tsx` | +6 friends, position jitter, audio triggers, celebrations |
| `src/games/MemoryGame.tsx` | Import themed packs, audio triggers, celebrations |
| `src/games/DrawingGame.tsx` | Stamp tool, background templates, audio triggers |
| `src/games/MazeGame.tsx` | Audio triggers (whoosh on drag, buzz on wall, fanfare on finish) |
| `src/games/SortingGame.tsx` | +2 shapes, colors, useSnapDrag, audio + celebrations |
| `src/games/BuddyGame.tsx` | 4 character bases with accessory sets, useSnapDrag, audio + celebrations |
| `src/games/FeedingGame.tsx` | +4 pairs, dynamic positioning, useSnapDrag, audio + celebrations |
| `src/styles.css` | Micro-interactions, snap glow, transitions, celebration styles |
| `src/data/playgrounds.ts` | Accent fixes only (symbol sets moved to memoryPacks.ts) |
| `src/types.ts` | New types: SnapPiece, SoundName, MusicMood, CelebrationAPI |
| `src/screens/HomeScreen.tsx` | Accent fixes only |

### Unchanged

- `src/hooks/usePersistentState.ts`
- `src/components/Sky.tsx`
- `src/components/StatCard.tsx`
- `src/main.tsx`
