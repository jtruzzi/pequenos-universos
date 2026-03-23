import SpriteKit

final class RhythmScene: SKScene {
    var onComboChanged: ((Int) -> Void)?

    private var beatMap: BeatMap!
    private var startTime: TimeInterval = 0
    private var isPlaying = false
    private var nextBeatIndex = 0
    private var combo = 0
    private var totalHits = 0
    private var totalNotes = 0
    private var isComplete = false

    // Visual elements
    private var targetLine: SKShapeNode!
    private var dancerNode: SKNode!
    private var activeNotes: [NoteCircle] = []
    private let guidePuppy = GuidePuppyNode()

    // Config
    private let fallDuration: TimeInterval = 2.0
    private let hitWindow: TimeInterval = 0.4  // 400ms — generous for a 4yo
    private let targetLineY: CGFloat = 120

    // Note colors
    private let noteColors: [UIColor] = [
        UIColor(hex: "FF6B9D"),
        UIColor(hex: "A855F7"),
        UIColor(hex: "22D3EE"),
        UIColor(hex: "FFD700"),
        UIColor(hex: "FF7675")
    ]

    override func didMove(to view: SKView) {
        backgroundColor = UIColor(hex: "0F0A1A")

        beatMap = BeatMaps.forDifficulty(ProgressManager.shared.difficulty(for: "rhythm"))
        totalNotes = beatMap.beats.count

        setupBackground()
        setupTargetLine()
        setupDancer()
        guidePuppy.startIdleDetection(in: self)

        // Start after brief delay
        run(SKAction.wait(forDuration: 1.0)) { [weak self] in
            self?.startGame()
        }
    }

    // MARK: - Setup

    private func setupBackground() {
        // Dark gradient background
        let bg = SKShapeNode(rectOf: CGSize(width: size.width, height: size.height))
        bg.fillColor = UIColor(hex: "0F0A1A")
        bg.strokeColor = .clear
        bg.position = CGPoint(x: size.width / 2, y: size.height / 2)
        bg.zPosition = -10
        addChild(bg)

        // Spotlights
        for (i, color) in [UIColor(hex: "FF6B9D"), UIColor(hex: "22D3EE"), UIColor(hex: "A855F7")].enumerated() {
            let xPos = size.width * CGFloat(i + 1) / 4
            let spotPath = CGMutablePath()
            spotPath.move(to: .zero)
            spotPath.addLine(to: CGPoint(x: -60, y: -size.height * 0.7))
            spotPath.addLine(to: CGPoint(x: 60, y: -size.height * 0.7))
            spotPath.closeSubpath()

            let spot = SKShapeNode(path: spotPath)
            spot.fillColor = color.withAlphaComponent(0.06)
            spot.strokeColor = .clear
            spot.position = CGPoint(x: xPos, y: size.height)
            spot.zPosition = -5

            let sway = SKAction.sequence([
                SKAction.rotate(byAngle: 0.12, duration: 2.5),
                SKAction.rotate(byAngle: -0.12, duration: 2.5)
            ])
            spot.run(SKAction.repeatForever(sway))
            addChild(spot)
        }

        // Stage platform glow
        let stageGlow = SKShapeNode(rectOf: CGSize(width: size.width, height: 4))
        stageGlow.fillColor = UIColor(hex: "FF6B9D")
        stageGlow.strokeColor = .clear
        stageGlow.position = CGPoint(x: size.width / 2, y: targetLineY - 30)
        stageGlow.zPosition = 1
        stageGlow.glowWidth = 8
        let pulse = SKAction.sequence([
            SKAction.fadeAlpha(to: 0.3, duration: 0.5),
            SKAction.fadeAlpha(to: 1.0, duration: 0.5)
        ])
        stageGlow.run(SKAction.repeatForever(pulse))
        addChild(stageGlow)
    }

    private func setupTargetLine() {
        targetLine = SKShapeNode(rectOf: CGSize(width: size.width * 0.8, height: 6))
        targetLine.fillColor = .white.withAlphaComponent(0.3)
        targetLine.strokeColor = .clear
        targetLine.position = CGPoint(x: size.width / 2, y: targetLineY)
        targetLine.zPosition = 5
        targetLine.glowWidth = 3
        addChild(targetLine)
    }

    private func setupDancer() {
        dancerNode = SKNode()
        dancerNode.position = CGPoint(x: size.width / 2, y: targetLineY - 50)
        dancerNode.zPosition = 20

        // Dancer body (silhouette style)
        let body = SKShapeNode(circleOfRadius: 30)
        body.fillColor = UIColor(hex: "FF6B9D")
        body.strokeColor = .white.withAlphaComponent(0.4)
        body.lineWidth = 2
        dancerNode.addChild(body)

        // Hair
        let hair = SKShapeNode(circleOfRadius: 18)
        hair.fillColor = UIColor(hex: "2D1B4E")
        hair.strokeColor = .clear
        hair.position = CGPoint(x: 0, y: 24)
        dancerNode.addChild(hair)

        // Star accessory
        let star = SKLabelNode(text: "⭐")
        star.fontSize = 16
        star.position = CGPoint(x: 18, y: 28)
        dancerNode.addChild(star)

        // Eyes
        for xOff: CGFloat in [-10, 10] {
            let eye = SKShapeNode(circleOfRadius: 3)
            eye.fillColor = .white
            eye.strokeColor = .clear
            eye.position = CGPoint(x: xOff, y: 6)
            dancerNode.addChild(eye)
        }

        // Dance animation
        let dance = SKAction.sequence([
            SKAction.moveBy(x: 0, y: 8, duration: 0.25),
            SKAction.moveBy(x: 0, y: -8, duration: 0.25)
        ])
        dancerNode.run(SKAction.repeatForever(dance))
        addChild(dancerNode)
    }

    // MARK: - Game Loop

    private func startGame() {
        startTime = CACurrentMediaTime()
        isPlaying = true
        nextBeatIndex = 0
    }

    override func update(_ currentTime: TimeInterval) {
        guard isPlaying, !isComplete else { return }
        let elapsed = CACurrentMediaTime() - startTime

        // Spawn notes that should appear now (need to fall for `fallDuration` before reaching target)
        while nextBeatIndex < beatMap.beats.count {
            let beatTime = beatMap.beats[nextBeatIndex]
            let spawnTime = beatTime - fallDuration

            if elapsed >= spawnTime {
                spawnNote(beatTime: beatTime)
                nextBeatIndex += 1
            } else {
                break
            }
        }

        // Check for missed notes
        for note in activeNotes where !note.isHit && !note.isMissed {
            let noteElapsed = elapsed - (note.beatTime - fallDuration)
            let progress = noteElapsed / fallDuration
            if progress > 1.2 {
                // Missed — note has fallen past target
                note.isMissed = true
                combo = 0
                onComboChanged?(combo)

                // Dim effect
                note.run(SKAction.fadeOut(withDuration: 0.3)) {
                    note.removeFromParent()
                }
            }
        }

        // Update note positions
        for note in activeNotes where !note.isHit && !note.isMissed {
            let noteElapsed = elapsed - (note.beatTime - fallDuration)
            let progress = CGFloat(noteElapsed / fallDuration)
            let startY = size.height + 30
            note.position.y = startY - progress * (startY - targetLineY)
        }

        // Check if song is over
        if nextBeatIndex >= beatMap.beats.count && activeNotes.allSatisfy({ $0.isHit || $0.isMissed }) {
            completeSong()
        }
    }

    // MARK: - Note Spawning

    private func spawnNote(beatTime: TimeInterval) {
        let noteSize: CGFloat = 50
        let note = NoteCircle(circleOfRadius: noteSize / 2)
        note.beatTime = beatTime
        let color = noteColors[activeNotes.count % noteColors.count]
        note.fillColor = color
        note.strokeColor = .white.withAlphaComponent(0.5)
        note.lineWidth = 3
        note.glowWidth = 4
        note.position = CGPoint(x: size.width / 2, y: size.height + 30)
        note.zPosition = 30

        // Inner glow
        let inner = SKShapeNode(circleOfRadius: noteSize / 4)
        inner.fillColor = .white.withAlphaComponent(0.4)
        inner.strokeColor = .clear
        note.addChild(inner)

        addChild(note)
        activeNotes.append(note)
    }

    // MARK: - Touch Handling

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard isPlaying, !isComplete else { return }
        guidePuppy.resetIdleTimer(in: self)

        // Find closest note to target line within hit window
        let elapsed = CACurrentMediaTime() - startTime

        var closestNote: NoteCircle?
        var closestDistance: TimeInterval = .infinity

        for note in activeNotes where !note.isHit && !note.isMissed {
            let timeDiff = abs(elapsed - note.beatTime)
            if timeDiff < hitWindow / 2 && timeDiff < closestDistance {
                closestDistance = timeDiff
                closestNote = note
            }
        }

        if let note = closestNote {
            // Hit!
            note.isHit = true
            totalHits += 1
            combo += 1
            onComboChanged?(combo)
            HapticManager.shared.success()

            // Flash target line
            let flash = SKAction.sequence([
                SKAction.run { [weak self] in self?.targetLine.fillColor = .white },
                SKAction.wait(forDuration: 0.1),
                SKAction.run { [weak self] in self?.targetLine.fillColor = .white.withAlphaComponent(0.3) }
            ])
            targetLine.run(flash)

            // Sparkle at note position
            let sparkle = ParticleFactory.sparkle(at: note.position, color: note.fillColor)
            sparkle.zPosition = 100
            addChild(sparkle)
            sparkle.run(SKAction.sequence([SKAction.wait(forDuration: 1), SKAction.removeFromParent()]))

            // Note pops
            note.run(SKAction.group([
                SKAction.scale(to: 1.5, duration: 0.15),
                SKAction.fadeOut(withDuration: 0.15)
            ])) {
                note.removeFromParent()
            }

            // Dancer reacts — extra bounce
            dancerNode.run(SKAction.sequence([
                SKAction.scale(to: 1.15, duration: 0.1),
                SKAction.scale(to: 1.0, duration: 0.1)
            ]))
        }
    }

    // MARK: - Song Completion

    private func completeSong() {
        guard !isComplete else { return }
        isComplete = true
        isPlaying = false
        guidePuppy.stopIdleDetection()
        HapticManager.shared.celebration()
        ProgressManager.shared.incrementPlayCount(for: "rhythm")

        // Adaptive difficulty
        let hitRate = totalNotes > 0 ? Double(totalHits) / Double(totalNotes) : 0
        if hitRate >= 0.85 {
            ProgressManager.shared.recordWin(for: "rhythm")
            if ProgressManager.shared.consecutiveWins(for: "rhythm") >= 2 {
                let current = ProgressManager.shared.difficulty(for: "rhythm")
                ProgressManager.shared.setDifficulty(min(current + 1, 2), for: "rhythm")
                ProgressManager.shared.resetStreaks(for: "rhythm")
            }
        } else if hitRate < 0.6 {
            ProgressManager.shared.recordLoss(for: "rhythm")
            if ProgressManager.shared.consecutiveLosses(for: "rhythm") >= 2 {
                let current = ProgressManager.shared.difficulty(for: "rhythm")
                ProgressManager.shared.setDifficulty(max(current - 1, 0), for: "rhythm")
                ProgressManager.shared.resetStreaks(for: "rhythm")
            }
        } else {
            ProgressManager.shared.resetStreaks(for: "rhythm")
        }

        // Fireworks celebration
        for i in 0..<5 {
            let delay = Double(i) * 0.4
            run(SKAction.sequence([
                SKAction.wait(forDuration: delay),
                SKAction.run { [weak self] in
                    guard let self else { return }
                    let pos = CGPoint(
                        x: CGFloat.random(in: self.size.width * 0.2...self.size.width * 0.8),
                        y: CGFloat.random(in: self.size.height * 0.4...self.size.height * 0.8)
                    )
                    let fw = ParticleFactory.fireworks(at: pos)
                    fw.zPosition = 200
                    self.addChild(fw)
                    fw.run(SKAction.sequence([SKAction.wait(forDuration: 2), SKAction.removeFromParent()]))
                }
            ]))
        }

        // Dancer victory — spin and scale up
        dancerNode.removeAllActions()
        let victory = SKAction.group([
            SKAction.scale(to: 1.5, duration: 0.5),
            SKAction.rotate(byAngle: .pi * 4, duration: 1.5)
        ])
        dancerNode.run(victory)
    }
}

// MARK: - Note Circle

final class NoteCircle: SKShapeNode {
    var beatTime: TimeInterval = 0
    var isHit = false
    var isMissed = false
}
