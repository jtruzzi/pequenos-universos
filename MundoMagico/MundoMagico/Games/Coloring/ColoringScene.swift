import SpriteKit

final class ColoringScene: SKScene {
    var selectedColor: UIColor = .red

    private var regionNodes: [String: SKShapeNode] = [:]
    private var coloredRegions: Set<String> = []
    private var template: ColoringTemplate!
    private var totalRegions = 0
    private let guidePuppy = GuidePuppyNode()
    private var isComplete = false

    override func didMove(to view: SKView) {
        template = ColoringTemplates.snowflake(in: size)
        backgroundColor = template.backgroundColor

        setupRegions()
        setupOutlines()
        setupGuidePuppy()

        totalRegions = template.regions.count
    }

    // MARK: - Setup

    private func setupRegions() {
        for region in template.regions {
            let node = SKShapeNode(path: region.path)
            node.fillColor = region.defaultColor.withAlphaComponent(0.9)
            node.strokeColor = UIColor(hex: "2D3436").withAlphaComponent(0.8)
            node.lineWidth = 3
            node.zPosition = 10
            node.name = region.name
            addChild(node)
            regionNodes[region.name] = node
        }
    }

    private func setupOutlines() {
        // Extra thick outline layer behind for visual pop
        for region in template.regions {
            let outline = SKShapeNode(path: region.path)
            outline.fillColor = .clear
            outline.strokeColor = UIColor(hex: "2D3436")
            outline.lineWidth = 5
            outline.zPosition = 9
            addChild(outline)
        }
    }

    private func setupGuidePuppy() {
        guidePuppy.startIdleDetection(in: self)
    }

    // MARK: - Touch Handling

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let touch = touches.first, !isComplete else { return }
        let location = touch.location(in: self)
        guidePuppy.resetIdleTimer(in: self)

        // Find which region was tapped
        for (name, node) in regionNodes {
            guard !coloredRegions.contains(name) else { continue }
            if node.path?.contains(location) == true {
                fillRegion(name: name, node: node, at: location)
                return
            }
        }
    }

    // MARK: - Fill Region

    private func fillRegion(name: String, node: SKShapeNode, at position: CGPoint) {
        coloredRegions.insert(name)

        // Animate the fill
        node.fillColor = selectedColor

        // Scale pop
        let pop = SKAction.sequence([
            SKAction.scale(to: 1.08, duration: 0.1),
            SKAction.scale(to: 1.0, duration: 0.1)
        ])
        node.run(pop)

        // Sparkle particle at touch point
        let sparkle = ParticleFactory.sparkle(at: position, color: selectedColor)
        sparkle.zPosition = 100
        addChild(sparkle)

        // Auto-remove particles
        let wait = SKAction.wait(forDuration: 1.5)
        let remove = SKAction.removeFromParent()
        sparkle.run(SKAction.sequence([wait, remove]))

        HapticManager.shared.tap()

        // Check completion
        if coloredRegions.count >= totalRegions {
            celebrateCompletion()
        }
    }

    // MARK: - Celebration

    private func celebrateCompletion() {
        isComplete = true
        guidePuppy.stopIdleDetection()
        HapticManager.shared.celebration()

        // Pulse all regions
        for node in regionNodes.values {
            let pulse = SKAction.sequence([
                SKAction.scale(to: 1.05, duration: 0.3),
                SKAction.scale(to: 1.0, duration: 0.3)
            ])
            node.run(SKAction.repeatForever(pulse))
        }

        // Star bursts at random positions
        for _ in 0..<5 {
            let pos = CGPoint(
                x: CGFloat.random(in: size.width * 0.2...size.width * 0.8),
                y: CGFloat.random(in: size.height * 0.3...size.height * 0.8)
            )
            let delay = SKAction.wait(forDuration: Double.random(in: 0...1.5))
            let spawn = SKAction.run { [weak self] in
                guard let self else { return }
                let stars = ParticleFactory.starBurst(at: pos)
                stars.zPosition = 200
                self.addChild(stars)
                stars.run(SKAction.sequence([
                    SKAction.wait(forDuration: 2),
                    SKAction.removeFromParent()
                ]))
            }
            run(SKAction.sequence([delay, spawn]))
        }

        // Snowfall for ice theme
        let snow = ParticleFactory.snowfall(sceneWidth: size.width)
        snow.position = CGPoint(x: size.width / 2, y: size.height)
        snow.zPosition = 150
        addChild(snow)
    }
}
