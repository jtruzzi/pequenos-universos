# Mundo Magico — Design Spec

## Overview

An iPad game app for a 4-year-old Argentine Spanish-speaking girl who can't read. A hub world holds multiple mini-games across themed zones. Replaces YouTube Kids with healthy, beautiful interactive play.

**Target:** iPad only, landscape, iOS 18+
**Language:** Argentine Spanish (pre-recorded voice lines) + universal visual cues
**Navigation:** 100% visual — no text-based UI. Voice hints after idle timeout.
**Architecture:** SwiftUI shell + SpriteKit game scenes (Approach B hybrid)

---

## Hub World — "Mundo Magico"

A horizontally scrollable panoramic landscape rendered in SpriteKit. Three themed zones form one continuous scene with parallax scrolling.

### Zones

| Zone | Theme | Location | Idle Animations |
|------|-------|----------|-----------------|
| Palacio de Hielo | Snowy ice palace, aurora borealis | Left | Falling snow, shimmering castle, aurora waves |
| Villa Perritos | Colorful puppy village with park | Center | Puppies running, butterflies, swaying flowers |
| Escenario Estelar | Neon-pastel K-pop concert stage | Right | Pulsing spotlights, floating musical notes, waving character |

### Hub Behavior

- Drag/swipe to scroll between zones
- Each zone's entry point (castle door, puppy house, stage) pulses/glows to invite tapping
- Unplayed zones glow more prominently
- A **guide puppy** (small animated puppy with a bow) follows the scroll position and reacts near each zone
- Ambient background music plays (soft, magical, looping)
- Tapping a zone entry point triggers a transition animation into the game
- **Back to hub:** After game completion celebration (3 seconds), a glowing house icon appears. Tapping it returns to hub. During gameplay, a small semi-transparent house icon sits in the top-left corner — always available to exit.

---

## Game 1 — "Colorea el Hielo" (Ice Palace Zone)

**Type:** Coloring / drawing
**Core mechanic:** Tap pre-segmented regions to fill them with color

### Gameplay

1. An outlined magical scene appears (snowflake mandala, ice castle, princess silhouette)
2. Big chunky color buttons at the bottom of the screen (6-8 colors)
3. Tap a color, then tap a region to fill it with that color
5. Each filled region triggers sparkle particles + chime sound
6. When all regions are filled, the scene "comes alive" — snow falls, princess waves, celebration

### Scenes

5-6 different coloring templates, rotated per session:
- Snowflake mandala
- Ice castle
- Princess with cape
- Frozen forest
- Snow puppy
- Crystal crown

### Technical

- **Region-based coloring (v1):** Each template is a set of pre-segmented `SKSpriteNode` sprites (separate PNG assets per region). Tapping a region tints it with the selected color via `colorBlendFactor`. No flood-fill algorithm needed.
- **Templates format:** Each template is a plist defining region names, their z-positions, and the "alive" animation to play on completion. Corresponding PNG assets live in `Assets.xcassets/Sprites/Coloring/`.
- **Freestyle painting deferred to v2** — SKShapeNode path performance is problematic; v1 ships with region-tap coloring only.
- Particle emitters for sparkle effects (`.sks` files)
- Color palette as SwiftUI overlay on `SpriteView`

---

## Game 2 — "Parejas Perritas" (Puppy Village Zone)

**Type:** Memory matching
**Core mechanic:** Flip cards to find matching puppy pairs

### Gameplay

1. Grid of face-down cards with paw print backs
2. Tap a card to flip it — reveals a puppy breed with cute expression
3. Tap a second card — if match, both stay face-up with celebration
4. If no match, cards flip back after a brief pause
5. Match all pairs to complete the round

### Difficulty Progression

- Starts at 2x2 (2 pairs) — trivially easy, builds confidence
- Auto-progresses to 2x3, 3x4 based on success rate
- **Thresholds:** 2 consecutive completions with ≤1 wrong pair → grid grows. 3 consecutive rounds with ≥4 wrong pairs → grid shrinks. Minimum 2 rounds at a level before adaptation.
- If she fails repeatedly, grid shrinks back down
- No visible difficulty indicator — seamless adaptation

### Puppy Breeds (Sprite Pairs)

8 distinct puppies: golden retriever, dalmatian, corgi, poodle, husky, beagle, shiba inu, pug

### Feedback

- Match: puppies bark happily + bounce + star burst particles
- No match: gentle wobble + soft "nope" tone
- Board complete: all matched puppies run onto screen in a parade celebration
- Haptic feedback on meaningful events only (match, mismatch, board complete) — not raw taps, to avoid fatigue

### Technical

- SpriteKit scene with `SKSpriteNode` cards
- 3D flip animation via `SKAction` scale x-axis trick
- Sprite atlas for puppy faces
- Particle emitters for star bursts
- Adaptive difficulty stored in `UserDefaults`

---

## Game 3 — "Ritmo Estelar" (Star Stage Zone)

**Type:** Rhythm / tap game
**Core mechanic:** Tap colored circles as they reach the target zone, synced to music

### Gameplay

1. A cute warrior-girl dances on stage (animated sprite)
2. Colored circles descend from top toward a target line at bottom
3. Tap anywhere on screen when a circle hits the target zone
4. Timing: generous hit window (400ms) — this is a 4yo, not Dark Souls
5. Songs are 30-40 seconds, short and catchy

### Difficulty Progression

- Level 1: Single lane, slow speed, one note every 2 beats — tap anywhere
- Level 2: Single lane, more frequent notes — still tap anywhere
- Level 3: Visual-only lane differentiation (circles are colored left/right) but tap anywhere still works — no spatial targeting required for a 4yo
- Auto-adjusts based on hit rate: <60% → level down, >85% over 2 consecutive songs → level up. Minimum 2 songs at a level before adaptation.

### Feedback

- Hit: spotlight flash + crowd cheer + combo counter grows (visual only, shown as stacking stars)
- Near-miss: still counts as hit (forgiving)
- Miss: light dims briefly, no punishment
- Song complete: fireworks + character victory dance + crowd roar

### Music

- 3-4 simple K-pop-inspired loops (royalty-free or AI-generated)
- Strong beat, catchy melody, 100-120 BPM
- Beat maps defined as arrays of timestamps

### Technical

- SpriteKit scene with falling `SKSpriteNode` circles
- Beat maps as `[TimeInterval]` arrays synced to audio playback
- **Audio:** Uses `AVAudioEngine` for precise playback scheduling. Known latency tradeoff: with a 400ms hit window on iPad, minor audio latency (~50-150ms) is absorbed. No per-device calibration needed for v1.
- Character sprite sheet animation (idle, dance, victory)
- Particle emitters for fireworks and spotlight effects
- Hit detection via distance-to-target-zone calculation

---

## Shared Systems

### Audio Manager

Centralized singleton managing all audio:
- **BGM:** `AVAudioPlayer` for background music (hub ambient, game music)
- **SFX:** Pre-loaded `AVAudioPlayer` pool for sound effects (tap, sparkle, bark, cheer, etc.)
- **Voice:** Pre-recorded `.m4a` files for Argentine Spanish guide lines
- Volume controls: master, music, effects (parent-accessible settings)
- Crossfade between hub and game music during transitions

### Guide Puppy

A small animated puppy character that serves as the non-verbal tutorial system. Implemented as a reusable `GuidePuppyNode` (SKSpriteNode subclass) added to each SpriteKit scene.

- **In hub:** Follows scroll position, bounces near zone entry points
- **In games (v1):** Voice line plays on first entry + puppy peeks from the side with a pointing animation. No full animated demo for v1 — voice + point is sufficient.
- **Idle hint:** If idle >8 seconds during a game, puppy peeks in from the side with a point animation + voice hint
- **Architecture:** Single `GuidePuppyNode` class instantiated per scene. Hub scene and each game scene create their own instance.

### Voice Lines (Pre-recorded Argentine Spanish)

Minimal set — only for key moments:
- Hub: "Hola!" on app launch, zone name when approaching each zone
- Each game: one instruction line on first play ("Toca los colores y pinta!", "Encontra las parejas!", "Toca cuando baje la estrella!")
- Celebration: "Muy bien!", "Genial!", "Sos una genia!"
- Idle hint: "Proba tocar aca" (with pointing animation)

~15-20 voice lines total. Recorded once, bundled in app.

### Progress Manager

Simple `UserDefaults`-based tracking:
- Games played count per zone
- Current difficulty level per game
- Last session date (for "welcome back" hub animation)
- No scores, no leaderboards, no pressure — pure play

### Haptic Manager

Thin wrapper around `UIImpactFeedbackGenerator`:
- Light tap: color selection, card tap
- Medium: successful match, note hit
- Heavy: celebration moments (board complete, song finish)

### Design System

Reuses eat-meter's pattern of centralized design tokens:

```swift
enum MundoColors {
    // Hub
    static let skyGradientTop = Color(hex: "1B1464")    // deep night blue
    static let skyGradientBottom = Color(hex: "6B48FF")  // magical purple

    // Ice Zone
    static let iceBlue = Color(hex: "B8E4F0")
    static let frostWhite = Color(hex: "F0F8FF")
    static let auroraGreen = Color(hex: "7BFFA0")
    static let auroraBlue = Color(hex: "7BB8FF")

    // Puppy Zone
    static let grassGreen = Color(hex: "7AC74F")
    static let sunnyYellow = Color(hex: "FFD93D")
    static let cozyBrown = Color(hex: "C4915E")
    static let flowerPink = Color(hex: "FF87AB")

    // Stage Zone
    static let neonPink = Color(hex: "FF6B9D")
    static let neonPurple = Color(hex: "C147E9")
    static let spotlightGold = Color(hex: "FFD700")
    static let stageBlack = Color(hex: "1A1A2E")
}
```

### Particle Library

Pre-configured `.sks` particle emitter files:
- `Snowfall.sks` — gentle falling snow for ice zone
- `Sparkle.sks` — burst on color fill / match
- `StarBurst.sks` — celebration moments
- `Fireworks.sks` — rhythm game completion
- `Hearts.sks` — puppy match celebration
- `MusicalNotes.sks` — floating notes in stage zone

### Scene Transitions

Animated transitions between hub and games:
- Hub → Ice: frost grows from edges, dissolves into game
- Hub → Puppies: puppy runs across screen, scene follows
- Hub → Stage: spotlight iris-in effect
- Game → Hub: reverse of entry transition

---

## Project Structure

```
MundoMagico/
├── MundoMagico.xcodeproj
├── .xcodebuildmcp/config.yaml
├── CLAUDE.md
├── MundoMagico/
│   ├── MundoMagicoApp.swift
│   ├── ContentView.swift              # Root view, shows HubView
│   ├── Models/
│   │   ├── GameProgress.swift
│   │   └── ZoneState.swift
│   ├── Engine/
│   │   ├── AudioManager.swift
│   │   ├── ProgressManager.swift
│   │   └── HapticManager.swift
│   ├── Hub/
│   │   ├── HubScene.swift             # SpriteKit panoramic hub
│   │   ├── HubView.swift              # SwiftUI SpriteView wrapper
│   │   └── ZoneNode.swift             # Tappable zone areas
│   ├── Games/
│   │   ├── Coloring/
│   │   │   ├── ColoringScene.swift
│   │   │   ├── ColoringView.swift
│   │   │   ├── ColorPalette.swift
│   │   │   └── Templates/            # Coloring region data
│   │   ├── Matching/
│   │   │   ├── MatchingScene.swift
│   │   │   ├── MatchingView.swift
│   │   │   ├── CardNode.swift
│   │   │   └── PuppySprites.swift
│   │   └── Rhythm/
│   │       ├── RhythmScene.swift
│   │       ├── RhythmView.swift
│   │       ├── NoteNode.swift
│   │       └── BeatMap.swift
│   ├── Shared/
│   │   ├── DesignSystem.swift
│   │   ├── ParticleLibrary.swift
│   │   ├── TransitionManager.swift
│   │   ├── GuidePuppy.swift
│   │   └── OutlinedText.swift         # From eat-meter
│   ├── Assets.xcassets/
│   │   ├── AppIcon.appiconset/
│   │   ├── Sprites/
│   │   │   ├── Puppies/              # 8 puppy breed sprites
│   │   │   ├── Characters/           # Warrior girl, princess, guide puppy
│   │   │   └── Hub/                  # Zone elements
│   │   ├── Particles/                 # Particle textures
│   │   └── Colors/
│   ├── Particles/
│   │   ├── Snowfall.sks
│   │   ├── Sparkle.sks
│   │   ├── StarBurst.sks
│   │   ├── Fireworks.sks
│   │   ├── Hearts.sks
│   │   └── MusicalNotes.sks
│   ├── Sounds/
│   │   ├── Effects/                   # .wav/.m4a SFX files
│   │   ├── Music/                     # .m4a BGM loops
│   │   └── Voice/                     # .m4a AR Spanish lines
│   └── Info.plist
└── docs/
    └── superpowers/
        └── specs/
            └── 2026-03-22-mundo-magico-design.md
```

---

## Patterns Inspired by eat-meter

These are architectural patterns we adopt from `/Users/jtruzzi/dev/eat-meter/` — not code imports. We write fresh implementations following the same approach.

| Pattern | eat-meter Reference | Our Usage |
|---------|---------------------|-----------|
| Centralized design tokens | `CalorieMeter/Views/Components/DesignSystem.swift` | `MundoColors` enum with hex-based `Color` init |
| Outlined text for game UI | `CalorieMeter/Views/Components/OutlinedText.swift` | Zone labels in hub (parent-facing only, not child UI text) |
| XcodeBuildMCP config | `.xcodebuildmcp/config.yaml` | Build/run workflow via MCP |
| Component-based views | Small focused SwiftUI files | Same architecture: many small files, feature-organized |
| CLAUDE.md + agent setup | Project root conventions | Development workflow |

### SwiftUI ↔ SpriteKit Communication

Each game's SwiftUI wrapper view owns an `ObservableObject` game state. The SpriteKit scene receives a reference to this state object via its initializer. Scene-to-SwiftUI communication uses `Combine` publishers on the state object. This avoids tight coupling between the two rendering systems.

---

## Out of Scope (v1)

- No accounts or profiles
- No network connectivity
- No in-app purchases
- No parental controls beyond iPad's built-in Screen Time
- No text anywhere in the child-facing UI (OutlinedText is only used for zone labels visible to parents, not gameplay)
- No scoring pressure (no fail states, no "you lost")
- No freestyle painting in coloring game (deferred to v2)
- No full animated tutorials from guide puppy (voice + point animation only)
- No VoiceOver accessibility (deferred — noted for future Apple review)
- watchOS / widgets (iPad only)

## Memory Management

- Game scenes are loaded on entry and fully deallocated on return to hub
- Hub scene stays in memory throughout the session
- Sprite atlases are loaded per-game, released with scene
- Audio assets for the current game are loaded on entry, released on exit
- Hub ambient music stays loaded throughout

---

## Open Items

- **Sprites:** Need to source or create sprite assets (puppies, characters, hub elements). Options: AI-generated, asset packs, or hand-drawn.
- **Voice recording:** Need Argentine Spanish female voice actor or high-quality TTS generation for ~20 lines.
- **Music:** Need 3-4 short K-pop-inspired loops. Options: royalty-free libraries, AI music generation.
- **Beat maps:** Need to create timing arrays for rhythm game songs.
