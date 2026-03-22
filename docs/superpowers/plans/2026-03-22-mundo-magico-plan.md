# Mundo Magico Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an iPad game app with a scrollable hub world and 3 mini-games (coloring, memory matching, rhythm) for a 4-year-old.

**Architecture:** SwiftUI app shell wrapping SpriteKit scenes via `SpriteView`. Each game is a self-contained SpriteKit scene with an `ObservableObject` game state bridging to SwiftUI overlays (color palette, back button). Hub world is a horizontally scrollable SpriteKit panorama.

**Tech Stack:** Swift, SwiftUI, SpriteKit, AVAudioEngine, iOS 18+, iPad only, landscape

**Spec:** `docs/superpowers/specs/2026-03-22-mundo-magico-design.md`

**Simulator:** iPad (A16) — `A01EB108-70A7-4DF7-A375-30569E1C737B` (closest to the user's 10" 2024 iPad)

---

## File Map

```
MundoMagico/
├── MundoMagico.xcodeproj              # Created by Xcode project scaffolding
├── .xcodebuildmcp/config.yaml         # XcodeBuildMCP session defaults
├── CLAUDE.md                          # Project instructions for Claude
├── MundoMagico/
│   ├── MundoMagicoApp.swift           # App entry point, landscape lock
│   ├── ContentView.swift              # Root view: routes between hub and games
│   ├── Models/
│   │   └── GameState.swift            # ObservableObject: current zone, navigation state
│   ├── Engine/
│   │   ├── AudioManager.swift         # Centralized BGM + SFX via AVAudioEngine
│   │   ├── ProgressManager.swift      # UserDefaults wrapper for difficulty/progress
│   │   └── HapticManager.swift        # UIImpactFeedbackGenerator wrapper
│   ├── Hub/
│   │   ├── HubScene.swift             # SpriteKit panoramic hub with 3 zones
│   │   └── HubView.swift              # SwiftUI wrapper with SpriteView + back button overlay
│   ├── Games/
│   │   ├── Coloring/
│   │   │   ├── ColoringScene.swift    # SpriteKit scene: tappable regions, sparkle particles
│   │   │   ├── ColoringView.swift     # SwiftUI wrapper: color palette overlay + SpriteView
│   │   │   └── ColoringTemplate.swift # Template model: region definitions per scene
│   │   ├── Matching/
│   │   │   ├── MatchingScene.swift    # SpriteKit scene: card grid, flip animations
│   │   │   ├── MatchingView.swift     # SwiftUI wrapper: SpriteView + home button
│   │   │   └── CardNode.swift         # SKSpriteNode subclass for flip-able cards
│   │   └── Rhythm/
│   │       ├── RhythmScene.swift      # SpriteKit scene: falling notes, dancer, scoring
│   │       ├── RhythmView.swift       # SwiftUI wrapper: SpriteView + star counter overlay
│   │       └── BeatMap.swift          # Beat timing data model
│   ├── Shared/
│   │   ├── DesignSystem.swift         # MundoColors, Color(hex:) init, OutlinedText
│   │   ├── GuidePuppyNode.swift       # SKSpriteNode subclass: animated guide puppy
│   │   └── ParticleFactory.swift      # Programmatic particle emitter creation
│   └── Assets.xcassets/               # Colors, placeholder sprites, app icon
│       ├── AppIcon.appiconset/
│       └── AccentColor.colorset/
```

---

## Task 1: Xcode Project Scaffolding

**Goal:** Create a buildable, runnable iPad-only SwiftUI + SpriteKit project that shows a colored background.

**Files:**
- Create: `MundoMagico/MundoMagico.xcodeproj` (via Xcode tooling)
- Create: `MundoMagico/MundoMagico/MundoMagicoApp.swift`
- Create: `MundoMagico/MundoMagico/ContentView.swift`
- Create: `MundoMagico/MundoMagico/Shared/DesignSystem.swift`
- Create: `MundoMagico/.xcodebuildmcp/config.yaml`
- Create: `MundoMagico/CLAUDE.md`

- [ ] **Step 1: Create Xcode project**

Use XcodeBuildMCP or `xcodebuild` to scaffold a new SwiftUI app project named "MundoMagico" under `/Users/jtruzzi/dev/games/MundoMagico/`. Target iPad only, iOS 18.0+, landscape orientation, Swift language, SwiftUI lifecycle.

If XcodeBuildMCP doesn't support scaffolding, create the project manually:
- Create the directory structure
- Write the `MundoMagicoApp.swift` entry point
- Write a `ContentView.swift` showing a gradient background with MundoColors
- Create a minimal `project.pbxproj` or use `swift package init` and convert

- [ ] **Step 2: Write DesignSystem.swift**

```swift
// MundoMagico/Shared/DesignSystem.swift
import SwiftUI

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 6:
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (255, 0, 0, 0)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue: Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

enum MundoColors {
    // Hub sky
    static let skyGradientTop = Color(hex: "1B1464")
    static let skyGradientBottom = Color(hex: "6B48FF")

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

struct OutlinedText: View {
    let text: String
    let fontSize: CGFloat
    let strokeWidth: CGFloat
    let textColor: Color
    let strokeColor: Color

    var body: some View {
        ZStack {
            Text(text)
                .font(.system(size: fontSize, weight: .black, design: .rounded))
                .foregroundColor(strokeColor)
                .offset(x: -strokeWidth, y: -strokeWidth)
            Text(text)
                .font(.system(size: fontSize, weight: .black, design: .rounded))
                .foregroundColor(strokeColor)
                .offset(x: strokeWidth, y: -strokeWidth)
            Text(text)
                .font(.system(size: fontSize, weight: .black, design: .rounded))
                .foregroundColor(strokeColor)
                .offset(x: -strokeWidth, y: strokeWidth)
            Text(text)
                .font(.system(size: fontSize, weight: .black, design: .rounded))
                .foregroundColor(strokeColor)
                .offset(x: strokeWidth, y: strokeWidth)
            Text(text)
                .font(.system(size: fontSize, weight: .black, design: .rounded))
                .foregroundColor(textColor)
        }
    }
}
```

- [ ] **Step 3: Write MundoMagicoApp.swift**

```swift
// MundoMagico/MundoMagicoApp.swift
import SwiftUI

@main
struct MundoMagicoApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
                .statusBarHidden()
                .persistentSystemOverlays(.hidden)
        }
    }
}
```

Also set in Info.plist (or via project settings):
- `UISupportedInterfaceOrientations~ipad`: landscape only
- `UILaunchStoryboardName`: empty or default
- `UIRequiresFullScreen`: true

- [ ] **Step 4: Write ContentView.swift**

```swift
// MundoMagico/ContentView.swift
import SwiftUI

struct ContentView: View {
    var body: some View {
        ZStack {
            LinearGradient(
                colors: [MundoColors.skyGradientTop, MundoColors.skyGradientBottom],
                startPoint: .top,
                endPoint: .bottom
            )
            .ignoresSafeArea()

            Text("Mundo Magico")
                .font(.system(size: 48, weight: .black, design: .rounded))
                .foregroundColor(.white)
        }
    }
}
```

- [ ] **Step 5: Create XcodeBuildMCP config**

```yaml
# MundoMagico/.xcodebuildmcp/config.yaml
schemaVersion: 1
sessionDefaults:
  projectPath: /Users/jtruzzi/dev/games/MundoMagico/MundoMagico.xcodeproj
  scheme: MundoMagico
  simulatorName: iPad (A16)
  simulatorId: A01EB108-70A7-4DF7-A375-30569E1C737B
  simulatorPlatform: iOS Simulator
```

- [ ] **Step 6: Create CLAUDE.md**

Write project-level instructions covering architecture (SwiftUI + SpriteKit hybrid), file organization conventions, and the spec location.

- [ ] **Step 7: Build and run**

Run: `build_run_sim` via XcodeBuildMCP
Expected: App launches on iPad simulator showing purple gradient with "Mundo Magico" text.

- [ ] **Step 8: Commit**

```bash
git add MundoMagico/
git commit -m "feat: scaffold MundoMagico iPad project with design system"
```

---

## Task 2: Shared Engine (Audio, Progress, Haptics)

**Goal:** Build the three shared manager singletons used by all games.

**Files:**
- Create: `MundoMagico/MundoMagico/Engine/AudioManager.swift`
- Create: `MundoMagico/MundoMagico/Engine/ProgressManager.swift`
- Create: `MundoMagico/MundoMagico/Engine/HapticManager.swift`

**Note on AudioManager:** The spec calls for `AVAudioEngine` but we use `AVAudioPlayer` for v1 simplicity. The rhythm game's 400ms hit window absorbs the ~50-150ms latency. We can upgrade to `AVAudioEngine` in v2 if timing feels off during testing.

- [ ] **Step 1: Write HapticManager.swift**

```swift
// MundoMagico/Engine/HapticManager.swift
import UIKit

final class HapticManager {
    static let shared = HapticManager()

    private let light = UIImpactFeedbackGenerator(style: .light)
    private let medium = UIImpactFeedbackGenerator(style: .medium)
    private let heavy = UIImpactFeedbackGenerator(style: .heavy)

    private init() {
        light.prepare()
        medium.prepare()
        heavy.prepare()
    }

    func tap() { light.impactOccurred() }
    func success() { medium.impactOccurred() }
    func celebration() { heavy.impactOccurred() }
}
```

- [ ] **Step 2: Write ProgressManager.swift**

```swift
// MundoMagico/Engine/ProgressManager.swift
import Foundation

final class ProgressManager {
    static let shared = ProgressManager()

    private let defaults = UserDefaults.standard

    private init() {}

    // MARK: - Difficulty

    func difficulty(for game: String) -> Int {
        defaults.integer(forKey: "difficulty_\(game)")
    }

    func setDifficulty(_ level: Int, for game: String) {
        defaults.set(level, forKey: "difficulty_\(game)")
    }

    // MARK: - Play count

    func playCount(for game: String) -> Int {
        defaults.integer(forKey: "plays_\(game)")
    }

    func incrementPlayCount(for game: String) {
        let current = playCount(for: game)
        defaults.set(current + 1, forKey: "plays_\(game)")
    }

    // MARK: - First time check

    func isFirstPlay(for game: String) -> Bool {
        playCount(for: game) == 0
    }

    // MARK: - Consecutive wins/losses for adaptive difficulty

    func consecutiveWins(for game: String) -> Int {
        defaults.integer(forKey: "wins_\(game)")
    }

    func recordWin(for game: String) {
        let wins = consecutiveWins(for: game) + 1
        defaults.set(wins, forKey: "wins_\(game)")
        defaults.set(0, forKey: "losses_\(game)")
    }

    func consecutiveLosses(for game: String) -> Int {
        defaults.integer(forKey: "losses_\(game)")
    }

    func recordLoss(for game: String) {
        let losses = consecutiveLosses(for: game) + 1
        defaults.set(losses, forKey: "losses_\(game)")
        defaults.set(0, forKey: "wins_\(game)")
    }
}
```

- [ ] **Step 3: Write AudioManager.swift**

```swift
// MundoMagico/Engine/AudioManager.swift
import AVFoundation

final class AudioManager {
    static let shared = AudioManager()

    private var bgmPlayer: AVAudioPlayer?
    private var sfxPlayers: [String: AVAudioPlayer] = [:]

    private init() {
        configureAudioSession()
    }

    private func configureAudioSession() {
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default)
        try? AVAudioSession.sharedInstance().setActive(true)
    }

    // MARK: - Background Music

    func playBGM(_ filename: String, loop: Bool = true) {
        guard let url = Bundle.main.url(forResource: filename, withExtension: nil) else { return }
        do {
            bgmPlayer = try AVAudioPlayer(contentsOf: url)
            bgmPlayer?.numberOfLoops = loop ? -1 : 0
            bgmPlayer?.volume = 0.4
            bgmPlayer?.play()
        } catch {
            print("BGM error: \(error)")
        }
    }

    func stopBGM() {
        bgmPlayer?.stop()
        bgmPlayer = nil
    }

    func fadeOutBGM(duration: TimeInterval = 0.5) {
        guard let player = bgmPlayer else { return }
        let steps = 20
        let interval = duration / Double(steps)
        let volumeStep = player.volume / Float(steps)
        Timer.scheduledTimer(withTimeInterval: interval, repeats: true) { timer in
            player.volume -= volumeStep
            if player.volume <= 0 {
                timer.invalidate()
                player.stop()
            }
        }
    }

    // MARK: - Sound Effects

    func playSFX(_ filename: String) {
        guard let url = Bundle.main.url(forResource: filename, withExtension: nil) else { return }
        do {
            let player = try AVAudioPlayer(contentsOf: url)
            player.volume = 0.6
            player.play()
            sfxPlayers[filename] = player
        } catch {
            print("SFX error: \(error)")
        }
    }

    // MARK: - Voice

    func playVoice(_ filename: String) {
        guard let url = Bundle.main.url(forResource: filename, withExtension: nil) else { return }
        do {
            let player = try AVAudioPlayer(contentsOf: url)
            player.volume = 0.8
            player.play()
            sfxPlayers["voice_\(filename)"] = player
        } catch {
            print("Voice error: \(error)")
        }
    }
}
```

- [ ] **Step 4: Build**

Run: `build_sim` via XcodeBuildMCP
Expected: Clean build with no errors.

- [ ] **Step 5: Commit**

```bash
git add MundoMagico/MundoMagico/Engine/
git commit -m "feat: add AudioManager, ProgressManager, HapticManager"
```

---

## Task 3: Game Navigation & State

**Goal:** Build the navigation system that routes between hub and games using SwiftUI state.

**Files:**
- Create: `MundoMagico/MundoMagico/Models/GameState.swift`
- Modify: `MundoMagico/MundoMagico/ContentView.swift`

- [ ] **Step 1: Write GameState.swift**

```swift
// MundoMagico/Models/GameState.swift
import SwiftUI

enum Zone: String, CaseIterable {
    case hub
    case icePalace
    case puppyVillage
    case starStage
}

final class GameState: ObservableObject {
    @Published var currentZone: Zone = .hub

    func enterZone(_ zone: Zone) {
        withAnimation(.easeInOut(duration: 0.5)) {
            currentZone = zone
        }
    }

    func returnToHub() {
        withAnimation(.easeInOut(duration: 0.5)) {
            currentZone = .hub
        }
    }
}
```

- [ ] **Step 2: Update ContentView.swift to route between zones**

```swift
// MundoMagico/ContentView.swift
import SwiftUI

struct ContentView: View {
    @StateObject private var gameState = GameState()

    var body: some View {
        ZStack {
            switch gameState.currentZone {
            case .hub:
                HubView(gameState: gameState)
                    .transition(.asymmetric(
                        insertion: .opacity,
                        removal: .scale(scale: 1.2).combined(with: .opacity)
                    ))
            case .icePalace:
                ColoringView(gameState: gameState)
                    .transition(.asymmetric(
                        insertion: .move(edge: .trailing).combined(with: .opacity),
                        removal: .scale(scale: 0.8).combined(with: .opacity)
                    ))
            case .puppyVillage:
                MatchingView(gameState: gameState)
                    .transition(.asymmetric(
                        insertion: .scale(scale: 0.5).combined(with: .opacity),
                        removal: .scale(scale: 0.8).combined(with: .opacity)
                    ))
            case .starStage:
                RhythmView(gameState: gameState)
                    .transition(.asymmetric(
                        insertion: .opacity.animation(.easeIn(duration: 0.3)),
                        removal: .opacity.animation(.easeOut(duration: 0.3))
                    ))
            }
        }
        .animation(.easeInOut(duration: 0.6), value: gameState.currentZone)
        .ignoresSafeArea()
        .statusBarHidden()
        .persistentSystemOverlays(.hidden)
    }
}
```

**Note on transitions:** The spec describes elaborate custom transitions (frost growing, puppy running across, spotlight iris-in). For v1 we use themed SwiftUI transitions that evoke each zone's feel — scale+fade for ice (expanding), bounce-in for puppies, fade for stage (spotlight). Custom SpriteKit transitions are deferred to v2.

**Note on SwiftUI ↔ SpriteKit communication:** The spec prescribes Combine publishers on an ObservableObject. For v1 we use simpler closures (`onZoneSelected`, `onComboChanged`) and direct property setting (`scene?.selectedColor`). This is a deliberate simplification — closures are lighter-weight and sufficient for the current scope. If game state grows more complex, we'll refactor to the Combine pattern.

- [ ] **Step 3: Create stub views for all games + hub**

Create minimal stub files so the project compiles:
- `Hub/HubView.swift` — shows gradient + "Hub" text + 3 tappable zone buttons (temporary)
- `Games/Coloring/ColoringView.swift` — shows ice blue gradient + home button
- `Games/Matching/MatchingView.swift` — shows green gradient + home button
- `Games/Rhythm/RhythmView.swift` — shows purple gradient + home button

Each stub should accept `gameState: GameState` and the home button calls `gameState.returnToHub()`.

- [ ] **Step 4: Build and run**

Run: `build_run_sim` via XcodeBuildMCP
Expected: App shows hub with 3 buttons. Tapping each navigates to a colored screen. Home button returns to hub.

- [ ] **Step 5: Commit**

```bash
git add MundoMagico/MundoMagico/Models/ MundoMagico/MundoMagico/ContentView.swift MundoMagico/MundoMagico/Hub/ MundoMagico/MundoMagico/Games/
git commit -m "feat: add zone navigation with stub views for hub and 3 games"
```

---

## Task 4: Hub World SpriteKit Scene

**Goal:** Build the scrollable panoramic hub with 3 themed zones, idle animations, and tappable entry points.

**Files:**
- Create: `MundoMagico/MundoMagico/Hub/HubScene.swift`
- Modify: `MundoMagico/MundoMagico/Hub/HubView.swift`
- Create: `MundoMagico/MundoMagico/Shared/ParticleFactory.swift`

- [ ] **Step 1: Write ParticleFactory.swift**

Create programmatic particle emitters (no .sks files needed — we build them in code):

```swift
// MundoMagico/Shared/ParticleFactory.swift
import SpriteKit

enum ParticleFactory {
    static func snowfall() -> SKEmitterNode {
        let emitter = SKEmitterNode()
        emitter.particleBirthRate = 20
        emitter.particleLifetime = 8
        emitter.particleSpeed = 30
        emitter.particleSpeedRange = 15
        emitter.emissionAngle = .pi * 1.5  // downward
        emitter.emissionAngleRange = 0.3
        emitter.particleAlpha = 0.7
        emitter.particleAlphaRange = 0.3
        emitter.particleScale = 0.15
        emitter.particleScaleRange = 0.1
        emitter.particleColor = .white
        emitter.particleColorBlendFactor = 1.0
        emitter.particleTexture = SKTexture(imageNamed: "spark")  // built-in or placeholder
        return emitter
    }

    static func sparkle(at position: CGPoint) -> SKEmitterNode {
        let emitter = SKEmitterNode()
        emitter.position = position
        emitter.particleBirthRate = 80
        emitter.numParticlesToEmit = 30
        emitter.particleLifetime = 0.8
        emitter.particleSpeed = 100
        emitter.particleSpeedRange = 50
        emitter.emissionAngleRange = .pi * 2
        emitter.particleAlpha = 1.0
        emitter.particleAlphaSpeed = -1.2
        emitter.particleScale = 0.2
        emitter.particleScaleRange = 0.1
        emitter.particleScaleSpeed = -0.2
        emitter.particleColor = .yellow
        emitter.particleColorBlendFactor = 1.0
        return emitter
    }

    static func hearts(at position: CGPoint) -> SKEmitterNode {
        let emitter = SKEmitterNode()
        emitter.position = position
        emitter.particleBirthRate = 15
        emitter.numParticlesToEmit = 12
        emitter.particleLifetime = 1.5
        emitter.particleSpeed = 60
        emitter.particleSpeedRange = 30
        emitter.emissionAngle = .pi / 2  // upward
        emitter.emissionAngleRange = 0.8
        emitter.particleAlpha = 1.0
        emitter.particleAlphaSpeed = -0.7
        emitter.particleScale = 0.3
        emitter.particleScaleRange = 0.15
        emitter.particleColor = UIColor(red: 1, green: 0.4, blue: 0.6, alpha: 1)
        emitter.particleColorBlendFactor = 1.0
        return emitter
    }

    static func fireworks(at position: CGPoint) -> SKEmitterNode {
        let emitter = SKEmitterNode()
        emitter.position = position
        emitter.particleBirthRate = 200
        emitter.numParticlesToEmit = 60
        emitter.particleLifetime = 1.2
        emitter.particleSpeed = 200
        emitter.particleSpeedRange = 100
        emitter.emissionAngleRange = .pi * 2
        emitter.particleAlpha = 1.0
        emitter.particleAlphaSpeed = -0.8
        emitter.particleScale = 0.25
        emitter.particleScaleSpeed = -0.2
        emitter.particleColorSequence = nil
        emitter.particleColorBlendFactor = 1.0
        // Rainbow colors via random per-particle
        emitter.particleColor = .white
        emitter.particleColorRedRange = 1.0
        emitter.particleColorGreenRange = 1.0
        emitter.particleColorBlueRange = 1.0
        return emitter
    }

    static func musicalNotes() -> SKEmitterNode {
        let emitter = SKEmitterNode()
        emitter.particleBirthRate = 3
        emitter.particleLifetime = 4
        emitter.particleSpeed = 20
        emitter.particleSpeedRange = 10
        emitter.emissionAngle = .pi / 2  // upward
        emitter.emissionAngleRange = 0.5
        emitter.particleAlpha = 0.6
        emitter.particleAlphaSpeed = -0.15
        emitter.particleScale = 0.3
        emitter.particleScaleRange = 0.1
        emitter.particleColor = UIColor(red: 1, green: 0.84, blue: 0, alpha: 1)
        emitter.particleColorBlendFactor = 1.0
        return emitter
    }
}
```

- [ ] **Step 2: Write HubScene.swift**

Build the SpriteKit hub world scene:
- Scene size: 3072 x 768 (3 screens wide for iPad landscape, scrollable)
- Camera node that follows touch drag for horizontal scrolling
- Three zone backgrounds drawn with `SKShapeNode` gradients and `SKSpriteNode` elements:
  - Left (x: 0-1024): Ice zone — blue/white gradient, ice castle shapes, snowfall emitter, aurora shimmer
  - Center (x: 1024-2048): Puppy zone — green gradient, house shapes, animated "puppy" circles bouncing
  - Right (x: 2048-3072): Stage zone — dark purple gradient, spotlight beams, musical note emitter
- Each zone has a glowing tappable entry point (pulsing circle with icon)
- Touch handling: pan gesture scrolls camera, tap on entry point triggers zone entry
- Zone entry calls a delegate/callback to notify SwiftUI

Key implementation details:
- Use `SKCameraNode` for scrolling, clamp x position to [512, 2560]
- Entry points: `SKShapeNode` circles with `SKAction.repeatForever` pulse animation
- Parallax: background layer scrolls slower than foreground elements
- The scene communicates zone selection via a closure: `var onZoneSelected: ((Zone) -> Void)?`

- [ ] **Step 3: Update HubView.swift**

Replace the stub with a `SpriteView` hosting `HubScene`:

```swift
// MundoMagico/Hub/HubView.swift
import SwiftUI
import SpriteKit

struct HubView: View {
    @ObservedObject var gameState: GameState

    var body: some View {
        GeometryReader { geo in
            SpriteView(scene: makeScene(size: geo.size))
                .ignoresSafeArea()
        }
    }

    private func makeScene(size: CGSize) -> HubScene {
        let scene = HubScene(size: size)
        scene.scaleMode = .resizeFill
        scene.onZoneSelected = { zone in
            gameState.enterZone(zone)
        }
        return scene
    }
}
```

Note: `makeScene` will be called on every re-render. To avoid recreating the scene, use `@State` or store the scene outside the view body. The implementer should use a `@StateObject` wrapper or `@State` to create the scene once.

- [ ] **Step 4: Build and run**

Run: `build_run_sim` via XcodeBuildMCP
Expected: Hub displays a scrollable panoramic scene with 3 themed zones. Dragging scrolls between zones. Tapping entry points navigates to the corresponding game stub.

- [ ] **Step 5: Commit**

```bash
git add MundoMagico/MundoMagico/Hub/ MundoMagico/MundoMagico/Shared/ParticleFactory.swift
git commit -m "feat: add SpriteKit hub world with 3 scrollable zones"
```

---

## Task 5: Coloring Game — "Colorea el Hielo"

**Goal:** Build the coloring game with tappable regions, color palette, sparkle effects, and completion celebration.

**Files:**
- Create: `MundoMagico/MundoMagico/Games/Coloring/ColoringTemplate.swift`
- Modify: `MundoMagico/MundoMagico/Games/Coloring/ColoringScene.swift`
- Modify: `MundoMagico/MundoMagico/Games/Coloring/ColoringView.swift`

- [ ] **Step 1: Write ColoringTemplate.swift**

```swift
// MundoMagico/Games/Coloring/ColoringTemplate.swift
import SpriteKit

struct ColorRegion {
    let name: String
    let path: CGPath
    let zPosition: CGFloat
}

struct ColoringTemplate {
    let name: String
    let regions: [ColorRegion]
    let backgroundColor: UIColor
}

enum ColoringTemplates {
    static func snowflake(sceneSize: CGSize) -> ColoringTemplate {
        // Build a simple snowflake with 6 triangular petals + center circle
        // Each region is a CGPath that can be filled independently
        // Use CGMutablePath to create geometric shapes
        // ... (implementer builds 6-8 regions as geometric paths)
        // This is a simplified example — each template creates regions programmatically
        ColoringTemplate(
            name: "snowflake",
            regions: buildSnowflakeRegions(in: sceneSize),
            backgroundColor: UIColor(red: 0.72, green: 0.89, blue: 0.94, alpha: 1) // iceBlue
        )
    }

    // Build additional templates: castle, princess, forest, puppy, crown
    // Each returns a ColoringTemplate with 6-12 tappable regions
}
```

The implementer should create at least 2 templates for v1 (snowflake + castle). Each template defines 6-12 regions as `CGPath` shapes positioned within the scene. Regions should be large and chunky — easy for a 4yo to tap.

- [ ] **Step 2: Write ColoringScene.swift**

SpriteKit scene implementation:
- Background colored per template
- Each region is an `SKShapeNode` created from the template's `CGPath`, initially filled with white/light gray (uncolored)
- Outline strokes on all regions (dark lines, 3pt)
- Touch handling: on tap, find which region contains the touch point. If found, fill it with the currently selected color + trigger sparkle particle at touch point + play chime SFX + haptic
- Track colored regions count. When all regions filled → play celebration: all regions pulse, snowfall emitter starts, play celebration SFX + voice "Muy bien!"
- After celebration (3 sec delay) → show glowing home button

- [ ] **Step 3: Write ColoringView.swift**

SwiftUI wrapper with color palette overlay:

```swift
// MundoMagico/Games/Coloring/ColoringView.swift
import SwiftUI
import SpriteKit

struct ColoringView: View {
    @ObservedObject var gameState: GameState
    @State private var selectedColor: Color = .red
    @State private var scene: ColoringScene?

    private let colors: [Color] = [
        .red, .blue, .green, .yellow, .purple, .orange, MundoColors.flowerPink, .white
    ]

    var body: some View {
        GeometryReader { geo in
            ZStack {
                if let scene {
                    SpriteView(scene: scene)
                        .ignoresSafeArea()
                }

                // Home button — top left
                VStack {
                    HStack {
                        homeButton
                        Spacer()
                    }
                    Spacer()

                    // Color palette — bottom
                    colorPalette
                }
                .padding()
            }
            .onAppear {
                let s = ColoringScene(size: geo.size)
                s.scaleMode = .resizeFill
                scene = s
            }
        }
    }

    private var homeButton: some View {
        Button(action: { gameState.returnToHub() }) {
            Image(systemName: "house.fill")
                .font(.system(size: 32))
                .foregroundColor(.white)
                .padding(12)
                .background(Circle().fill(.black.opacity(0.3)))
        }
    }

    private var colorPalette: some View {
        HStack(spacing: 16) {
            ForEach(colors.indices, id: \.self) { i in
                Button(action: {
                    selectedColor = colors[i]
                    scene?.selectedColor = UIColor(colors[i])
                    HapticManager.shared.tap()
                }) {
                    Circle()
                        .fill(colors[i])
                        .frame(width: 56, height: 56)
                        .overlay(
                            Circle()
                                .stroke(.white, lineWidth: selectedColor == colors[i] ? 4 : 0)
                        )
                        .shadow(radius: 4)
                }
            }
        }
        .padding(.horizontal, 24)
        .padding(.vertical, 16)
        .background(
            RoundedRectangle(cornerRadius: 28)
                .fill(.black.opacity(0.2))
        )
    }
}
```

- [ ] **Step 4: Build and run**

Run: `build_run_sim` via XcodeBuildMCP
Expected: Entering Ice Palace shows a coloring scene with outlined regions. Tapping a color then tapping a region fills it. Sparkles appear on fill. Filling all regions triggers celebration.

- [ ] **Step 5: Commit**

```bash
git add MundoMagico/MundoMagico/Games/Coloring/
git commit -m "feat: add coloring game with tappable regions and sparkle effects"
```

---

## Task 6: Memory Matching Game — "Parejas Perritas"

**Goal:** Build the card-matching game with flip animations, puppy sprites, adaptive difficulty, and celebration.

**Files:**
- Modify: `MundoMagico/MundoMagico/Games/Matching/MatchingScene.swift`
- Modify: `MundoMagico/MundoMagico/Games/Matching/MatchingView.swift`
- Create: `MundoMagico/MundoMagico/Games/Matching/CardNode.swift`

- [ ] **Step 1: Write CardNode.swift**

```swift
// MundoMagico/Games/Matching/CardNode.swift
import SpriteKit

final class CardNode: SKSpriteNode {
    let puppyId: Int
    private(set) var isFaceUp = false
    private(set) var isMatched = false

    private let frontTexture: SKTexture
    private let backTexture: SKTexture

    init(puppyId: Int, cardSize: CGSize) {
        self.puppyId = puppyId
        // Create colored rectangles as textures (placeholder for real puppy art)
        self.frontTexture = CardNode.makePuppyTexture(id: puppyId, size: cardSize)
        self.backTexture = CardNode.makeBackTexture(size: cardSize)
        super.init(texture: backTexture, color: .clear, size: cardSize)
        self.isUserInteractionEnabled = false  // parent scene handles touches
    }

    required init?(coder: NSCoder) { fatalError() }

    func flip(faceUp: Bool, completion: (() -> Void)? = nil) {
        guard faceUp != isFaceUp else { return }
        isFaceUp = faceUp
        let target = faceUp ? frontTexture : backTexture

        let flipOut = SKAction.scaleX(to: 0, duration: 0.15)
        let changeTexture = SKAction.run { self.texture = target }
        let flipIn = SKAction.scaleX(to: 1.0, duration: 0.15)
        let sequence = SKAction.sequence([flipOut, changeTexture, flipIn])

        run(sequence) { completion?() }
    }

    func markMatched() {
        isMatched = true
        let bounce = SKAction.sequence([
            SKAction.scale(to: 1.15, duration: 0.15),
            SKAction.scale(to: 1.0, duration: 0.15)
        ])
        run(bounce)
    }

    // Placeholder textures — colored rounded rects with emoji-style puppy faces
    private static func makePuppyTexture(id: Int, size: CGSize) -> SKTexture {
        let colors: [UIColor] = [
            .systemBrown, .systemOrange, .white, .systemPink,
            .lightGray, .systemYellow, .systemRed, .systemTeal
        ]
        let puppyEmojis = ["🐕", "🐶", "🐩", "🦮", "🐕‍🦺", "🐾", "🐺", "🦊"]

        let renderer = UIGraphicsImageRenderer(size: size)
        let image = renderer.image { ctx in
            let rect = CGRect(origin: .zero, size: size)
            let path = UIBezierPath(roundedRect: rect.insetBy(dx: 4, dy: 4), cornerRadius: 16)
            (colors[id % colors.count]).setFill()
            path.fill()
            UIColor.white.withAlphaComponent(0.3).setStroke()
            path.lineWidth = 3
            path.stroke()

            // Draw emoji
            let emoji = puppyEmojis[id % puppyEmojis.count]
            let attrs: [NSAttributedString.Key: Any] = [
                .font: UIFont.systemFont(ofSize: size.width * 0.5)
            ]
            let emojiSize = (emoji as NSString).size(withAttributes: attrs)
            let emojiPoint = CGPoint(
                x: (size.width - emojiSize.width) / 2,
                y: (size.height - emojiSize.height) / 2
            )
            (emoji as NSString).draw(at: emojiPoint, withAttributes: attrs)
        }
        return SKTexture(image: image)
    }

    private static func makeBackTexture(size: CGSize) -> SKTexture {
        let renderer = UIGraphicsImageRenderer(size: size)
        let image = renderer.image { ctx in
            let rect = CGRect(origin: .zero, size: size)
            let path = UIBezierPath(roundedRect: rect.insetBy(dx: 4, dy: 4), cornerRadius: 16)
            UIColor(red: 0.48, green: 0.57, blue: 0.37, alpha: 1).setFill()  // cozy green
            path.fill()

            // Paw print emoji
            let attrs: [NSAttributedString.Key: Any] = [
                .font: UIFont.systemFont(ofSize: size.width * 0.4)
            ]
            let paw = "🐾"
            let pawSize = (paw as NSString).size(withAttributes: attrs)
            let pawPoint = CGPoint(
                x: (size.width - pawSize.width) / 2,
                y: (size.height - pawSize.height) / 2
            )
            (paw as NSString).draw(at: pawPoint, withAttributes: attrs)
        }
        return SKTexture(image: image)
    }
}
```

- [ ] **Step 2: Write MatchingScene.swift**

SpriteKit scene implementation:
- Read current difficulty from `ProgressManager` to determine grid size (2x2 → 2x3 → 3x4)
- Generate shuffled pairs of `CardNode` instances
- Layout cards in a centered grid with spacing
- Touch handling: tap a card → flip face up. When 2 cards are face up:
  - If match: both `markMatched()`, sparkle particle at each, play bark SFX, haptic success
  - If no match: wobble animation, "nope" SFX, flip both back after 1 sec delay
- Block input while cards are flipping/evaluating
- When all matched: celebration — hearts particle burst, play celebration voice, haptic celebration
- Track wrong pairs count for adaptive difficulty
- After celebration: increment play count, adjust difficulty per thresholds (2 wins with ≤1 wrong → level up, 3 losses with ≥4 wrong → level down)

- [ ] **Step 3: Write MatchingView.swift**

SwiftUI wrapper — simpler than coloring (no palette needed):

```swift
// MundoMagico/Games/Matching/MatchingView.swift
import SwiftUI
import SpriteKit

struct MatchingView: View {
    @ObservedObject var gameState: GameState
    @State private var scene: MatchingScene?

    var body: some View {
        GeometryReader { geo in
            ZStack {
                // Background
                LinearGradient(
                    colors: [MundoColors.grassGreen, MundoColors.sunnyYellow],
                    startPoint: .top,
                    endPoint: .bottom
                )
                .ignoresSafeArea()

                if let scene {
                    SpriteView(scene: scene, options: [.allowsTransparency])
                        .ignoresSafeArea()
                }

                // Home button
                VStack {
                    HStack {
                        Button(action: { gameState.returnToHub() }) {
                            Image(systemName: "house.fill")
                                .font(.system(size: 32))
                                .foregroundColor(.white)
                                .padding(12)
                                .background(Circle().fill(.black.opacity(0.3)))
                        }
                        Spacer()
                    }
                    Spacer()
                }
                .padding()
            }
            .onAppear {
                let s = MatchingScene(size: geo.size)
                s.scaleMode = .resizeFill
                s.backgroundColor = .clear
                scene = s
            }
        }
    }
}
```

- [ ] **Step 4: Build and run**

Run: `build_run_sim` via XcodeBuildMCP
Expected: Entering Puppy Village shows a grid of face-down cards. Tapping flips cards. Matching pairs stay up with celebration effects. Completing the board triggers a celebration.

- [ ] **Step 5: Commit**

```bash
git add MundoMagico/MundoMagico/Games/Matching/
git commit -m "feat: add memory matching game with card flip animations and adaptive difficulty"
```

---

## Task 7: Rhythm Game — "Ritmo Estelar"

**Goal:** Build the rhythm tap game with falling notes, hit detection, stage effects, and dancer.

**Files:**
- Create: `MundoMagico/MundoMagico/Games/Rhythm/BeatMap.swift`
- Modify: `MundoMagico/MundoMagico/Games/Rhythm/RhythmScene.swift`
- Modify: `MundoMagico/MundoMagico/Games/Rhythm/RhythmView.swift`

- [ ] **Step 1: Write BeatMap.swift**

```swift
// MundoMagico/Games/Rhythm/BeatMap.swift
import Foundation

struct BeatMap {
    let name: String
    let bpm: Double
    let beats: [TimeInterval]  // timestamps in seconds when notes should be hit

    var duration: TimeInterval {
        (beats.last ?? 0) + 2.0  // 2 sec buffer after last beat
    }
}

enum BeatMaps {
    // Simple 4/4 beat at 100 BPM — one note every 2 beats
    static let easyBeat = BeatMap(
        name: "easy_beat",
        bpm: 100,
        beats: stride(from: 1.2, through: 30.0, by: 1.2).map { $0 }
    )

    // Medium — one note per beat at 110 BPM
    static let mediumGroove = BeatMap(
        name: "medium_groove",
        bpm: 110,
        beats: stride(from: 0.545, through: 30.0, by: 0.545).map { $0 }
    )

    // Upbeat — syncopated at 120 BPM
    static let starDance = BeatMap(
        name: "star_dance",
        bpm: 120,
        beats: {
            var beats: [TimeInterval] = []
            var t: TimeInterval = 0.5
            while t < 35.0 {
                beats.append(t)
                t += [0.5, 0.5, 1.0][beats.count % 3]
            }
            return beats
        }()
    )

    static func forDifficulty(_ level: Int) -> BeatMap {
        switch level {
        case 0: return easyBeat
        case 1: return mediumGroove
        default: return starDance
        }
    }
}
```

- [ ] **Step 2: Write RhythmScene.swift**

SpriteKit scene implementation:
- Background: dark gradient (stageBlack to neonPurple)
- Dancer: an animated circle/emoji character at center-bottom that pulses to the beat
- Spotlight beams: 2-3 `SKShapeNode` triangles with rotating/color-cycling animation
- Target line: a glowing horizontal line near the bottom of the screen
- Falling notes: colored `SKShapeNode` circles that spawn at the top and fall toward the target line
- Game loop in `update(_:)`:
  - Track elapsed time since song start
  - Spawn note circles 2 seconds before their beat timestamp (so they arrive at the target line on time)
  - Note fall speed = distance from top to target line / 2.0 seconds
  - On each frame, check if any note has passed the target line without being hit → mark as missed, dim lights briefly
- Touch handling: on tap anywhere:
  - Find the note closest to the target line within 400ms hit window
  - If hit: remove note with spotlight flash + sparkle, increment combo counter (shown as stacking stars), play hit SFX, haptic success
  - If no note near target: no penalty (forgiving — she's 4)
- Song complete (all notes processed):
  - Fireworks particle burst
  - Dancer victory animation (scale up + spin)
  - Play celebration voice
  - Show home button after 3 seconds
- Adaptive difficulty: track hit rate. After song: <60% → level down, >85% for 2 consecutive → level up

- [ ] **Step 3: Write RhythmView.swift**

```swift
// MundoMagico/Games/Rhythm/RhythmView.swift
import SwiftUI
import SpriteKit

struct RhythmView: View {
    @ObservedObject var gameState: GameState
    @State private var scene: RhythmScene?
    @State private var starCount: Int = 0

    var body: some View {
        GeometryReader { geo in
            ZStack {
                if let scene {
                    SpriteView(scene: scene)
                        .ignoresSafeArea()
                }

                VStack {
                    HStack {
                        // Home button
                        Button(action: { gameState.returnToHub() }) {
                            Image(systemName: "house.fill")
                                .font(.system(size: 32))
                                .foregroundColor(.white)
                                .padding(12)
                                .background(Circle().fill(.black.opacity(0.3)))
                        }

                        Spacer()

                        // Star combo counter
                        HStack(spacing: 4) {
                            ForEach(0..<min(starCount, 10), id: \.self) { _ in
                                Image(systemName: "star.fill")
                                    .foregroundColor(MundoColors.spotlightGold)
                                    .font(.system(size: 20))
                            }
                        }
                        .padding(.horizontal, 12)
                        .padding(.vertical, 8)
                        .background(Capsule().fill(.black.opacity(0.3)))
                    }
                    Spacer()
                }
                .padding()
            }
            .onAppear {
                let s = RhythmScene(size: geo.size)
                s.scaleMode = .resizeFill
                s.onComboChanged = { combo in
                    starCount = combo
                }
                scene = s
            }
        }
    }
}
```

- [ ] **Step 4: Build and run**

Run: `build_run_sim` via XcodeBuildMCP
Expected: Entering Star Stage shows a dark stage with spotlight effects. Colored circles fall down. Tapping when they reach the target line scores hits. Stars accumulate. Song ends with fireworks.

Note: Without actual audio files, the rhythm game will play silently. This is fine for v1 — we'll add audio files later. The game should work visually even without music.

- [ ] **Step 5: Commit**

```bash
git add MundoMagico/MundoMagico/Games/Rhythm/
git commit -m "feat: add rhythm game with falling notes, hit detection, and stage effects"
```

---

## Task 8: Guide Puppy & Polish

**Goal:** Add the guide puppy character, voice line hooks, and visual polish across all scenes.

**Files:**
- Create: `MundoMagico/MundoMagico/Shared/GuidePuppyNode.swift`
- Modify: `MundoMagico/MundoMagico/Hub/HubScene.swift` (add puppy)
- Modify: All game scenes (add idle hint)

- [ ] **Step 1: Write GuidePuppyNode.swift**

```swift
// MundoMagico/Shared/GuidePuppyNode.swift
import SpriteKit

final class GuidePuppyNode: SKNode {
    private let bodyNode: SKShapeNode
    private var idleTimer: Timer?

    override init() {
        // Cute puppy as a simple shape composite (circle head + body + ears)
        bodyNode = SKShapeNode(circleOfRadius: 30)
        bodyNode.fillColor = UIColor(red: 0.77, green: 0.57, blue: 0.37, alpha: 1) // warm brown
        bodyNode.strokeColor = UIColor(red: 0.55, green: 0.35, blue: 0.17, alpha: 1)
        bodyNode.lineWidth = 2

        super.init()

        // Body
        addChild(bodyNode)

        // Eyes
        let leftEye = SKShapeNode(circleOfRadius: 5)
        leftEye.fillColor = .black
        leftEye.position = CGPoint(x: -10, y: 5)
        bodyNode.addChild(leftEye)

        let rightEye = SKShapeNode(circleOfRadius: 5)
        rightEye.fillColor = .black
        rightEye.position = CGPoint(x: 10, y: 5)
        bodyNode.addChild(rightEye)

        // Nose
        let nose = SKShapeNode(circleOfRadius: 4)
        nose.fillColor = UIColor(red: 0.3, green: 0.15, blue: 0.1, alpha: 1)
        nose.position = CGPoint(x: 0, y: -5)
        bodyNode.addChild(nose)

        // Ears (triangles)
        let leftEar = SKShapeNode(path: earPath(flipped: false))
        leftEar.fillColor = bodyNode.fillColor
        leftEar.strokeColor = bodyNode.strokeColor
        leftEar.position = CGPoint(x: -20, y: 25)
        bodyNode.addChild(leftEar)

        let rightEar = SKShapeNode(path: earPath(flipped: true))
        rightEar.fillColor = bodyNode.fillColor
        rightEar.strokeColor = bodyNode.strokeColor
        rightEar.position = CGPoint(x: 20, y: 25)
        bodyNode.addChild(rightEar)

        // Bow
        let bow = SKShapeNode(circleOfRadius: 6)
        bow.fillColor = UIColor(red: 1, green: 0.42, blue: 0.62, alpha: 1) // pink
        bow.position = CGPoint(x: 22, y: 20)
        bodyNode.addChild(bow)

        // Idle bounce animation
        let bounce = SKAction.sequence([
            SKAction.moveBy(x: 0, y: 8, duration: 0.6),
            SKAction.moveBy(x: 0, y: -8, duration: 0.6)
        ])
        run(SKAction.repeatForever(bounce))
        zPosition = 1000
    }

    required init?(coder: NSCoder) { fatalError() }

    private func earPath(flipped: Bool) -> CGPath {
        let path = CGMutablePath()
        if flipped {
            path.move(to: .zero)
            path.addLine(to: CGPoint(x: 10, y: 18))
            path.addLine(to: CGPoint(x: -5, y: 8))
        } else {
            path.move(to: .zero)
            path.addLine(to: CGPoint(x: -10, y: 18))
            path.addLine(to: CGPoint(x: 5, y: 8))
        }
        path.closeSubpath()
        return path
    }

    // MARK: - Peek from side for hints

    func peekFromRight(in scene: SKScene) {
        let startX = scene.size.width + 40
        let targetX = scene.size.width - 60
        let y = scene.size.height / 2
        position = CGPoint(x: startX, y: y)
        scene.addChild(self)

        let slideIn = SKAction.moveTo(x: targetX, duration: 0.4)
        slideIn.timingMode = .easeOut
        let wait = SKAction.wait(forDuration: 3.0)
        let slideOut = SKAction.moveTo(x: startX, duration: 0.3)
        let remove = SKAction.removeFromParent()

        run(SKAction.sequence([slideIn, wait, slideOut, remove]))

        AudioManager.shared.playVoice("hint.m4a")
    }

    // MARK: - Idle detection

    func startIdleDetection(in scene: SKScene, timeout: TimeInterval = 8.0) {
        stopIdleDetection()
        idleTimer = Timer.scheduledTimer(withTimeInterval: timeout, repeats: false) { [weak self] _ in
            guard let self, self.parent == nil else { return }
            self.peekFromRight(in: scene)
        }
    }

    func resetIdleTimer(in scene: SKScene, timeout: TimeInterval = 8.0) {
        startIdleDetection(in: scene, timeout: timeout)
    }

    func stopIdleDetection() {
        idleTimer?.invalidate()
        idleTimer = nil
    }
}
```

- [ ] **Step 2: Add guide puppy to hub scene**

Modify `HubScene.swift`:
- Create a `GuidePuppyNode` instance
- Position it near the camera
- In the camera scroll update, move the puppy to follow slightly behind the camera with a springy animation
- When camera is near a zone entry point, puppy does an excited bounce

- [ ] **Step 3: Add idle hints to game scenes**

In each game scene's `didMove(to:)`:
- If `ProgressManager.shared.isFirstPlay(for: gameName)`:
  - Play the voice instruction line (e.g., `AudioManager.shared.playVoice("coloring_intro.m4a")`)
- Create a `GuidePuppyNode` and call `startIdleDetection(in: self)`
- On every user touch, call `puppyNode.resetIdleTimer(in: self)`

- [ ] **Step 4: Build and run**

Run: `build_run_sim` via XcodeBuildMCP
Expected: Guide puppy visible in hub, follows scrolling. In games, puppy peeks from the side after 8 seconds of inactivity.

- [ ] **Step 5: Commit**

```bash
git add MundoMagico/MundoMagico/Shared/GuidePuppyNode.swift MundoMagico/MundoMagico/Hub/ MundoMagico/MundoMagico/Games/
git commit -m "feat: add guide puppy with idle detection and hub follow behavior"
```

---

## Task 9: Final Integration & Build Verification

**Goal:** Verify everything works end-to-end. Fix any build errors. Clean up.

**Files:**
- Modify: Any files with build errors
- Modify: `MundoMagico/MundoMagico/MundoMagicoApp.swift` (ensure landscape lock in Info.plist)

- [ ] **Step 1: Verify landscape-only + full screen**

Ensure Info.plist contains:
```xml
<key>UISupportedInterfaceOrientations~ipad</key>
<array>
    <string>UIInterfaceOrientationLandscapeLeft</string>
    <string>UIInterfaceOrientationLandscapeRight</string>
</array>
<key>UIRequiresFullScreen</key>
<true/>
```

- [ ] **Step 2: Clean build**

Run: `clean` then `build_sim` via XcodeBuildMCP
Expected: Clean build with zero errors, zero warnings.

- [ ] **Step 3: Full run-through test**

Run: `build_run_sim` via XcodeBuildMCP
Test manually:
1. App launches in landscape on iPad simulator
2. Hub world is scrollable with 3 zones
3. Can enter and exit each game via zone tap + home button
4. Coloring: can select colors and tap regions to fill
5. Matching: cards flip, match detection works, board completion celebrates
6. Rhythm: notes fall, tapping registers hits, song completes with fireworks
7. Guide puppy appears after idle

- [ ] **Step 4: Final commit**

```bash
git add MundoMagico/
git commit -m "feat: complete Mundo Magico v1 — hub world + 3 mini-games"
```

---

## Open Items (Post-v1)

These are NOT part of this plan but noted for future work:

- **Real sprite art**: Replace emoji/shape placeholders with proper puppy illustrations, character art, and hub world backgrounds
- **Audio assets**: Add background music loops, sound effects, and pre-recorded Argentine Spanish voice lines
- **Freestyle painting**: Add finger-paint mode to coloring game (requires texture flattening approach)
- **More coloring templates**: Expand from 2 to 6 templates
- **App icon**: Design and add a proper app icon
- **VoiceOver accessibility**: Add minimal accessibility support for Apple review
