import SpriteKit

final class MatchingScene: SKScene {
    private var cards: [CardNode] = []
    private var flippedCards: [CardNode] = []
    private var isProcessing = false
    private var wrongPairs = 0
    private var matchedPairs = 0
    private var totalPairs = 0
    private let guidePuppy = GuidePuppyNode()

    private var gridCols: Int {
        let level = ProgressManager.shared.difficulty(for: "matching")
        switch level {
        case 0: return 2   // 2x2 = 2 pairs
        case 1: return 3   // 2x3 = 3 pairs
        default: return 4  // 3x4 = 6 pairs
        }
    }

    private var gridRows: Int {
        let level = ProgressManager.shared.difficulty(for: "matching")
        switch level {
        case 0: return 2
        case 1: return 2
        default: return 3
        }
    }

    override func didMove(to view: SKView) {
        backgroundColor = .clear
        setupCards()
        guidePuppy.startIdleDetection(in: self)
    }

    // MARK: - Setup

    private func setupCards() {
        totalPairs = (gridCols * gridRows) / 2
        matchedPairs = 0
        wrongPairs = 0

        // Generate pairs
        var puppyIds: [Int] = []
        for i in 0..<totalPairs {
            puppyIds.append(i)
            puppyIds.append(i)
        }
        puppyIds.shuffle()

        // Card sizing
        let padding: CGFloat = 20
        let topMargin: CGFloat = 80
        let bottomMargin: CGFloat = 40
        let availableWidth = size.width - padding * 2
        let availableHeight = size.height - topMargin - bottomMargin
        let cardWidth = min(120, (availableWidth - CGFloat(gridCols - 1) * 16) / CGFloat(gridCols))
        let cardHeight = min(150, (availableHeight - CGFloat(gridRows - 1) * 16) / CGFloat(gridRows))
        let cardSize = CGSize(width: cardWidth, height: cardHeight)

        // Grid positioning
        let totalGridWidth = CGFloat(gridCols) * cardWidth + CGFloat(gridCols - 1) * 16
        let totalGridHeight = CGFloat(gridRows) * cardHeight + CGFloat(gridRows - 1) * 16
        let startX = (size.width - totalGridWidth) / 2 + cardWidth / 2
        let startY = (size.height - totalGridHeight) / 2 + cardHeight / 2

        for row in 0..<gridRows {
            for col in 0..<gridCols {
                let index = row * gridCols + col
                guard index < puppyIds.count else { continue }

                let card = CardNode(puppyId: puppyIds[index], cardSize: cardSize)
                card.position = CGPoint(
                    x: startX + CGFloat(col) * (cardWidth + 16),
                    y: startY + CGFloat(row) * (cardHeight + 16)
                )
                card.zPosition = 10

                // Entrance animation
                card.alpha = 0
                card.setScale(0.5)
                let delay = SKAction.wait(forDuration: Double(index) * 0.08)
                let appear = SKAction.group([
                    SKAction.fadeIn(withDuration: 0.3),
                    SKAction.scale(to: 1.0, duration: 0.3)
                ])
                appear.timingMode = .easeOut
                card.run(SKAction.sequence([delay, appear]))

                addChild(card)
                cards.append(card)
            }
        }
    }

    // MARK: - Touch Handling

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let touch = touches.first, !isProcessing else { return }
        let location = touch.location(in: self)
        guidePuppy.resetIdleTimer(in: self)

        // Find tapped card
        let tappedCard = cards.first { card in
            !card.isFaceUp && !card.isMatched && card.frame.contains(location)
        }

        guard let card = tappedCard else { return }

        card.flip(faceUp: true)
        flippedCards.append(card)

        if flippedCards.count == 2 {
            isProcessing = true
            checkMatch()
        }
    }

    // MARK: - Match Logic

    private func checkMatch() {
        guard flippedCards.count == 2 else { return }
        let first = flippedCards[0]
        let second = flippedCards[1]

        if first.puppyId == second.puppyId {
            // Match!
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { [weak self] in
                guard let self else { return }
                first.markMatched()
                second.markMatched()
                HapticManager.shared.success()

                // Sparkle on both cards
                let sparkle1 = ParticleFactory.sparkle(at: first.position, color: SKColors.spotlightGold)
                sparkle1.zPosition = 100
                self.addChild(sparkle1)
                sparkle1.run(SKAction.sequence([SKAction.wait(forDuration: 1.5), SKAction.removeFromParent()]))

                let sparkle2 = ParticleFactory.sparkle(at: second.position, color: SKColors.spotlightGold)
                sparkle2.zPosition = 100
                self.addChild(sparkle2)
                sparkle2.run(SKAction.sequence([SKAction.wait(forDuration: 1.5), SKAction.removeFromParent()]))

                self.matchedPairs += 1
                self.flippedCards.removeAll()
                self.isProcessing = false

                if self.matchedPairs >= self.totalPairs {
                    self.celebrateCompletion()
                }
            }
        } else {
            // No match
            wrongPairs += 1
            first.wobble()
            second.wobble()

            DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { [weak self] in
                guard let self else { return }
                first.flip(faceUp: false)
                second.flip(faceUp: false)
                self.flippedCards.removeAll()
                self.isProcessing = false
            }
        }
    }

    // MARK: - Celebration

    private func celebrateCompletion() {
        guidePuppy.stopIdleDetection()
        HapticManager.shared.celebration()
        ProgressManager.shared.incrementPlayCount(for: "matching")

        // Adaptive difficulty
        if wrongPairs <= 1 {
            ProgressManager.shared.recordWin(for: "matching")
            if ProgressManager.shared.consecutiveWins(for: "matching") >= 2 {
                let current = ProgressManager.shared.difficulty(for: "matching")
                ProgressManager.shared.setDifficulty(min(current + 1, 2), for: "matching")
                ProgressManager.shared.resetStreaks(for: "matching")
            }
        } else if wrongPairs >= 4 {
            ProgressManager.shared.recordLoss(for: "matching")
            if ProgressManager.shared.consecutiveLosses(for: "matching") >= 3 {
                let current = ProgressManager.shared.difficulty(for: "matching")
                ProgressManager.shared.setDifficulty(max(current - 1, 0), for: "matching")
                ProgressManager.shared.resetStreaks(for: "matching")
            }
        } else {
            ProgressManager.shared.resetStreaks(for: "matching")
        }

        // Hearts particle burst
        let hearts = ParticleFactory.hearts(at: CGPoint(x: size.width / 2, y: size.height / 2))
        hearts.zPosition = 200
        hearts.particlePositionRange = CGVector(dx: size.width * 0.6, dy: size.height * 0.3)
        addChild(hearts)

        // Star bursts at card positions
        for card in cards {
            let delay = Double.random(in: 0...1.0)
            run(SKAction.sequence([
                SKAction.wait(forDuration: delay),
                SKAction.run { [weak self] in
                    let stars = ParticleFactory.starBurst(at: card.position)
                    stars.zPosition = 150
                    self?.addChild(stars)
                    stars.run(SKAction.sequence([SKAction.wait(forDuration: 2), SKAction.removeFromParent()]))
                }
            ]))
        }

        // Cards float away after celebration
        run(SKAction.wait(forDuration: 2.5)) { [weak self] in
            guard let self else { return }
            for card in self.cards {
                let flyUp = SKAction.moveBy(x: CGFloat.random(in: -100...100), y: 400, duration: 0.8)
                flyUp.timingMode = .easeIn
                let fade = SKAction.fadeOut(withDuration: 0.8)
                card.run(SKAction.group([flyUp, fade]))
            }
        }
    }
}
