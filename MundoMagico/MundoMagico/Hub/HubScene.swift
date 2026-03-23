import SpriteKit

final class HubScene: SKScene {
    var onZoneSelected: ((Zone) -> Void)?

    private let cameraNode = SKCameraNode()
    private let worldWidth: CGFloat = 3072
    private var lastTouchX: CGFloat = 0
    private var isDragging = false
    private let guidePuppy = GuidePuppyNode()

    // Zone entry points
    private var iceEntry: SKNode!
    private var puppyEntry: SKNode!
    private var stageEntry: SKNode!

    override func didMove(to view: SKView) {
        backgroundColor = UIColor(hex: "0F0C29")

        setupCamera()
        buildSky()
        buildIceZone()
        buildPuppyZone()
        buildStageZone()
        buildGround()
        setupGuidePuppy()
    }

    // MARK: - Camera

    private func setupCamera() {
        cameraNode.position = CGPoint(x: worldWidth / 2, y: size.height / 2)
        addChild(cameraNode)
        camera = cameraNode
    }

    private func clampCamera() {
        let minX = size.width / 2
        let maxX = worldWidth - size.width / 2
        cameraNode.position.x = max(minX, min(maxX, cameraNode.position.x))
    }

    // MARK: - Sky (full width gradient)

    private func buildSky() {
        // Gradient background using multiple rectangles
        let segments = 8
        let segmentHeight = size.height / CGFloat(segments)

        for i in 0..<segments {
            let fraction = CGFloat(i) / CGFloat(segments)
            let topColor = UIColor(hex: "0F0C29")
            let bottomColor = UIColor(hex: "302B63")
            let blended = blend(topColor, bottomColor, fraction: fraction)

            let rect = SKShapeNode(rectOf: CGSize(width: worldWidth, height: segmentHeight + 2))
            rect.fillColor = blended
            rect.strokeColor = .clear
            rect.position = CGPoint(
                x: worldWidth / 2,
                y: size.height - segmentHeight * CGFloat(i) - segmentHeight / 2
            )
            rect.zPosition = -10
            addChild(rect)
        }

        // Stars scattered across sky
        for _ in 0..<80 {
            let star = SKShapeNode(circleOfRadius: CGFloat.random(in: 1...3))
            star.fillColor = .white
            star.strokeColor = .clear
            star.alpha = CGFloat.random(in: 0.3...0.9)
            star.position = CGPoint(
                x: CGFloat.random(in: 0...worldWidth),
                y: CGFloat.random(in: size.height * 0.4...size.height * 0.95)
            )
            star.zPosition = -5

            // Twinkle
            let fade = SKAction.sequence([
                SKAction.fadeAlpha(to: CGFloat.random(in: 0.1...0.4), duration: Double.random(in: 1...3)),
                SKAction.fadeAlpha(to: CGFloat.random(in: 0.6...1.0), duration: Double.random(in: 1...3))
            ])
            star.run(SKAction.repeatForever(fade))
            addChild(star)
        }
    }

    // MARK: - Ice Zone (left third: 0 - 1024)

    private func buildIceZone() {
        let centerX: CGFloat = 512

        // Aurora borealis (wavy colored bands)
        buildAurora(centerX: centerX)

        // Snow-covered mountains
        buildMountains(centerX: centerX)

        // Ice castle
        buildCastle(centerX: centerX)

        // Snowfall
        let snow = ParticleFactory.snowfall(sceneWidth: 1024)
        snow.position = CGPoint(x: centerX, y: size.height)
        snow.zPosition = 50
        addChild(snow)

        // Entry point — castle door
        iceEntry = makeEntryPoint(
            at: CGPoint(x: centerX, y: size.height * 0.22),
            color: SKColors.icePalaceBlue,
            icon: "❄️"
        )
        addChild(iceEntry)
    }

    private func buildAurora(centerX: CGFloat) {
        let colors: [UIColor] = [
            SKColors.auroraGreen,
            SKColors.auroraViolet,
            UIColor(hex: "81ECEC")
        ]

        for (i, color) in colors.enumerated() {
            let path = CGMutablePath()
            let y = size.height * 0.75 + CGFloat(i) * 20
            path.move(to: CGPoint(x: centerX - 450, y: y))
            for x in stride(from: centerX - 450, through: centerX + 450, by: 20) {
                let waveY = y + sin((x - centerX) * 0.01 + CGFloat(i)) * 30
                path.addLine(to: CGPoint(x: x, y: waveY))
            }
            let aurora = SKShapeNode(path: path)
            aurora.strokeColor = color.withAlphaComponent(0.4)
            aurora.lineWidth = 15
            aurora.glowWidth = 10
            aurora.zPosition = -3

            // Gentle wave animation
            let moveUp = SKAction.moveBy(x: 0, y: 10, duration: Double.random(in: 3...5))
            let moveDown = SKAction.moveBy(x: 0, y: -10, duration: Double.random(in: 3...5))
            aurora.run(SKAction.repeatForever(SKAction.sequence([moveUp, moveDown])))
            addChild(aurora)
        }
    }

    private func buildMountains(centerX: CGFloat) {
        // Far mountains (darker, parallax-back)
        let farMtn = makeTriangle(
            base: 600, height: 280,
            at: CGPoint(x: centerX - 100, y: size.height * 0.3),
            color: UIColor(hex: "2D3436")
        )
        farMtn.zPosition = -2
        addChild(farMtn)

        let farMtn2 = makeTriangle(
            base: 500, height: 220,
            at: CGPoint(x: centerX + 200, y: size.height * 0.3),
            color: UIColor(hex: "353B48")
        )
        farMtn2.zPosition = -2
        addChild(farMtn2)

        // Near mountains (snowy peaks)
        let nearMtn = makeTriangle(
            base: 400, height: 200,
            at: CGPoint(x: centerX - 200, y: size.height * 0.25),
            color: UIColor(hex: "636E72")
        )
        nearMtn.zPosition = 0
        addChild(nearMtn)

        // Snow caps
        let snowCap = makeTriangle(
            base: 120, height: 50,
            at: CGPoint(x: centerX - 200, y: size.height * 0.25 + 150),
            color: .white
        )
        snowCap.zPosition = 1
        addChild(snowCap)
    }

    private func buildCastle(centerX: CGFloat) {
        // Main tower
        let tower = SKShapeNode(rectOf: CGSize(width: 80, height: 160))
        tower.fillColor = SKColors.icePalaceBlue.withAlphaComponent(0.8)
        tower.strokeColor = .white.withAlphaComponent(0.6)
        tower.lineWidth = 2
        tower.position = CGPoint(x: centerX, y: size.height * 0.32)
        tower.zPosition = 5
        addChild(tower)

        // Tower top (triangle roof)
        let roof = makeTriangle(
            base: 100, height: 60,
            at: CGPoint(x: centerX, y: size.height * 0.32 + 80),
            color: SKColors.auroraViolet.withAlphaComponent(0.7)
        )
        roof.zPosition = 6
        addChild(roof)

        // Side towers
        for xOffset: CGFloat in [-70, 70] {
            let sideTower = SKShapeNode(rectOf: CGSize(width: 50, height: 110))
            sideTower.fillColor = SKColors.icePalaceBlue.withAlphaComponent(0.6)
            sideTower.strokeColor = .white.withAlphaComponent(0.4)
            sideTower.lineWidth = 1.5
            sideTower.position = CGPoint(x: centerX + xOffset, y: size.height * 0.3)
            sideTower.zPosition = 4
            addChild(sideTower)

            let sideRoof = makeTriangle(
                base: 60, height: 35,
                at: CGPoint(x: centerX + xOffset, y: size.height * 0.3 + 55),
                color: SKColors.auroraViolet.withAlphaComponent(0.5)
            )
            sideRoof.zPosition = 5
            addChild(sideRoof)
        }

        // Windows (glowing)
        for pos in [CGPoint(x: centerX, y: size.height * 0.36), CGPoint(x: centerX, y: size.height * 0.28)] {
            let window = SKShapeNode(rectOf: CGSize(width: 18, height: 24))
            window.fillColor = SKColors.spotlightGold.withAlphaComponent(0.6)
            window.strokeColor = .white.withAlphaComponent(0.3)
            window.position = pos
            window.zPosition = 7

            let glow = SKAction.sequence([
                SKAction.fadeAlpha(to: 0.4, duration: 2),
                SKAction.fadeAlpha(to: 1.0, duration: 2)
            ])
            window.run(SKAction.repeatForever(glow))
            addChild(window)
        }
    }

    // MARK: - Puppy Zone (center third: 1024 - 2048)

    private func buildPuppyZone() {
        let centerX: CGFloat = 1536

        // Green hills
        let hill1 = makeHill(width: 600, height: 120, at: CGPoint(x: centerX - 150, y: size.height * 0.18), color: UIColor(hex: "00B894"))
        hill1.zPosition = 0
        addChild(hill1)

        let hill2 = makeHill(width: 500, height: 100, at: CGPoint(x: centerX + 200, y: size.height * 0.16), color: UIColor(hex: "00CEC9"))
        hill2.zPosition = 0
        addChild(hill2)

        // Sun
        let sun = SKShapeNode(circleOfRadius: 50)
        sun.fillColor = SKColors.sunnyYellow
        sun.strokeColor = .clear
        sun.position = CGPoint(x: centerX + 300, y: size.height * 0.8)
        sun.zPosition = -4
        sun.glowWidth = 20
        addChild(sun)

        // Houses
        buildHouse(at: CGPoint(x: centerX - 200, y: size.height * 0.22), roofColor: UIColor(hex: "E17055"), wallColor: UIColor(hex: "FFEAA7"))
        buildHouse(at: CGPoint(x: centerX + 200, y: size.height * 0.22), roofColor: UIColor(hex: "FD79A8"), wallColor: .white)

        // Flowers
        for _ in 0..<12 {
            let x = centerX + CGFloat.random(in: -400...400)
            let y = CGFloat.random(in: size.height * 0.05...size.height * 0.15)
            buildFlower(at: CGPoint(x: x, y: y))
        }

        // Butterflies
        let bflies = ParticleFactory.butterflies()
        bflies.position = CGPoint(x: centerX, y: size.height * 0.4)
        bflies.particlePositionRange = CGVector(dx: 600, dy: 200)
        bflies.zPosition = 60
        addChild(bflies)

        // Animated puppies (simple bouncing circles with emoji)
        for i in 0..<3 {
            let puppyX = centerX + CGFloat(i - 1) * 150 + CGFloat.random(in: -30...30)
            let puppy = makePuppySprite(at: CGPoint(x: puppyX, y: size.height * 0.12))
            addChild(puppy)
        }

        // Entry point — big puppy house door
        puppyEntry = makeEntryPoint(
            at: CGPoint(x: centerX, y: size.height * 0.22),
            color: SKColors.warmOrange,
            icon: "🐶"
        )
        addChild(puppyEntry)
    }

    private func buildHouse(at pos: CGPoint, roofColor: UIColor, wallColor: UIColor) {
        let wall = SKShapeNode(rectOf: CGSize(width: 80, height: 70))
        wall.fillColor = wallColor
        wall.strokeColor = UIColor(hex: "B2BEC3")
        wall.lineWidth = 2
        wall.position = pos
        wall.zPosition = 3
        addChild(wall)

        let roof = makeTriangle(base: 100, height: 50, at: CGPoint(x: pos.x, y: pos.y + 35), color: roofColor)
        roof.zPosition = 4
        addChild(roof)
    }

    private func buildFlower(at pos: CGPoint) {
        let stem = SKShapeNode(rectOf: CGSize(width: 2, height: 15))
        stem.fillColor = UIColor(hex: "00B894")
        stem.strokeColor = .clear
        stem.position = CGPoint(x: pos.x, y: pos.y + 7)
        stem.zPosition = 2
        addChild(stem)

        let petals = SKShapeNode(circleOfRadius: 6)
        petals.fillColor = [SKColors.flowerPink, SKColors.sunnyYellow, .white, UIColor(hex: "A29BFE")].randomElement()!
        petals.strokeColor = .clear
        petals.position = CGPoint(x: pos.x, y: pos.y + 15)
        petals.zPosition = 3

        // Gentle sway
        let sway = SKAction.sequence([
            SKAction.rotate(byAngle: 0.1, duration: Double.random(in: 1.5...2.5)),
            SKAction.rotate(byAngle: -0.1, duration: Double.random(in: 1.5...2.5))
        ])
        petals.run(SKAction.repeatForever(sway))
        addChild(petals)
    }

    private func makePuppySprite(at pos: CGPoint) -> SKNode {
        let node = SKNode()
        node.position = pos
        node.zPosition = 40

        let body = SKShapeNode(circleOfRadius: 20)
        body.fillColor = [UIColor(hex: "DEB887"), UIColor(hex: "8B4513"), .white].randomElement()!
        body.strokeColor = UIColor(hex: "795548")
        body.lineWidth = 2
        node.addChild(body)

        // Eyes
        for xOff: CGFloat in [-7, 7] {
            let eye = SKShapeNode(circleOfRadius: 3)
            eye.fillColor = .black
            eye.strokeColor = .clear
            eye.position = CGPoint(x: xOff, y: 3)
            node.addChild(eye)
        }

        // Nose
        let nose = SKShapeNode(circleOfRadius: 3)
        nose.fillColor = UIColor(hex: "3D2B1F")
        nose.strokeColor = .clear
        nose.position = CGPoint(x: 0, y: -4)
        node.addChild(nose)

        // Bouncing run animation
        let moveRight = SKAction.moveBy(x: CGFloat.random(in: 40...100), y: 0, duration: Double.random(in: 2...4))
        let moveLeft = SKAction.moveBy(x: CGFloat.random(in: -100 ... -40), y: 0, duration: Double.random(in: 2...4))
        let hop = SKAction.sequence([
            SKAction.moveBy(x: 0, y: 10, duration: 0.2),
            SKAction.moveBy(x: 0, y: -10, duration: 0.2)
        ])
        let run = SKAction.sequence([
            SKAction.group([moveRight, SKAction.repeat(hop, count: 5)]),
            SKAction.wait(forDuration: Double.random(in: 0.5...2)),
            SKAction.group([moveLeft, SKAction.repeat(hop, count: 5)]),
            SKAction.wait(forDuration: Double.random(in: 0.5...2))
        ])
        node.run(SKAction.repeatForever(run))
        return node
    }

    // MARK: - Stage Zone (right third: 2048 - 3072)

    private func buildStageZone() {
        let centerX: CGFloat = 2560

        // Stage platform
        let platform = SKShapeNode(rectOf: CGSize(width: 500, height: 40))
        platform.fillColor = UIColor(hex: "2D1B4E")
        platform.strokeColor = SKColors.neonPurple.withAlphaComponent(0.5)
        platform.lineWidth = 2
        platform.position = CGPoint(x: centerX, y: size.height * 0.18)
        platform.zPosition = 5
        addChild(platform)

        // Stage glow edge
        let glow = SKShapeNode(rectOf: CGSize(width: 500, height: 4))
        glow.fillColor = SKColors.neonPink
        glow.strokeColor = .clear
        glow.position = CGPoint(x: centerX, y: size.height * 0.2)
        glow.zPosition = 6
        glow.glowWidth = 8
        let pulse = SKAction.sequence([
            SKAction.fadeAlpha(to: 0.3, duration: 0.5),
            SKAction.fadeAlpha(to: 1.0, duration: 0.5)
        ])
        glow.run(SKAction.repeatForever(pulse))
        addChild(glow)

        // Spotlights
        buildSpotlight(at: CGPoint(x: centerX - 200, y: size.height * 0.8), angle: 0.3, color: SKColors.neonPink)
        buildSpotlight(at: CGPoint(x: centerX, y: size.height * 0.85), angle: 0, color: SKColors.neonCyan)
        buildSpotlight(at: CGPoint(x: centerX + 200, y: size.height * 0.8), angle: -0.3, color: SKColors.neonPurple)

        // Dancer character on stage
        let dancer = buildDancer(at: CGPoint(x: centerX, y: size.height * 0.28))
        addChild(dancer)

        // Musical notes
        let notes = ParticleFactory.musicalNotes()
        notes.position = CGPoint(x: centerX, y: size.height * 0.4)
        notes.particlePositionRange = CGVector(dx: 400, dy: 100)
        notes.zPosition = 55
        addChild(notes)

        // Entry point
        stageEntry = makeEntryPoint(
            at: CGPoint(x: centerX, y: size.height * 0.22),
            color: SKColors.neonPink,
            icon: "🎤"
        )
        addChild(stageEntry)
    }

    private func buildSpotlight(at origin: CGPoint, angle: CGFloat, color: UIColor) {
        let path = CGMutablePath()
        let spread: CGFloat = 80
        let length: CGFloat = size.height * 0.6
        path.move(to: .zero)
        path.addLine(to: CGPoint(x: -spread, y: -length))
        path.addLine(to: CGPoint(x: spread, y: -length))
        path.closeSubpath()

        let spotlight = SKShapeNode(path: path)
        spotlight.fillColor = color.withAlphaComponent(0.08)
        spotlight.strokeColor = .clear
        spotlight.position = origin
        spotlight.zRotation = angle
        spotlight.zPosition = 2

        // Gentle sway
        let sway = SKAction.sequence([
            SKAction.rotate(byAngle: 0.15, duration: 3),
            SKAction.rotate(byAngle: -0.15, duration: 3)
        ])
        spotlight.run(SKAction.repeatForever(sway))
        addChild(spotlight)
    }

    private func buildDancer(at pos: CGPoint) -> SKNode {
        let node = SKNode()
        node.position = pos
        node.zPosition = 30

        // Body
        let body = SKShapeNode(circleOfRadius: 25)
        body.fillColor = SKColors.neonPink
        body.strokeColor = .white.withAlphaComponent(0.5)
        body.lineWidth = 2
        node.addChild(body)

        // Hair (top circle)
        let hair = SKShapeNode(circleOfRadius: 15)
        hair.fillColor = UIColor(hex: "2D1B4E")
        hair.strokeColor = .clear
        hair.position = CGPoint(x: 0, y: 20)
        node.addChild(hair)

        // Eyes
        for xOff: CGFloat in [-8, 8] {
            let eye = SKShapeNode(circleOfRadius: 3)
            eye.fillColor = .white
            eye.strokeColor = .clear
            eye.position = CGPoint(x: xOff, y: 5)
            node.addChild(eye)
        }

        // Star accessory
        let star = SKLabelNode(text: "⭐")
        star.fontSize = 14
        star.position = CGPoint(x: 15, y: 22)
        node.addChild(star)

        // Dance animation
        let dance = SKAction.sequence([
            SKAction.moveBy(x: 0, y: 8, duration: 0.3),
            SKAction.moveBy(x: 0, y: -8, duration: 0.3),
            SKAction.scaleX(to: -1, duration: 0.15),
            SKAction.moveBy(x: 0, y: 8, duration: 0.3),
            SKAction.moveBy(x: 0, y: -8, duration: 0.3),
            SKAction.scaleX(to: 1, duration: 0.15)
        ])
        node.run(SKAction.repeatForever(dance))
        return node
    }

    // MARK: - Ground

    private func buildGround() {
        // Ground bar across full width
        let ground = SKShapeNode(rectOf: CGSize(width: worldWidth, height: size.height * 0.08))
        ground.fillColor = UIColor(hex: "1A1A2E")
        ground.strokeColor = .clear
        ground.position = CGPoint(x: worldWidth / 2, y: size.height * 0.04)
        ground.zPosition = 70
        addChild(ground)
    }

    // MARK: - Guide Puppy

    private func setupGuidePuppy() {
        guidePuppy.position = CGPoint(x: cameraNode.position.x, y: size.height * 0.08 + 40)
        guidePuppy.setScale(0.8)
        addChild(guidePuppy)
    }

    // MARK: - Entry Points

    private func makeEntryPoint(at pos: CGPoint, color: UIColor, icon: String) -> SKNode {
        let container = SKNode()
        container.position = pos
        container.zPosition = 80
        container.name = "entry"

        // Glowing circle
        let circle = SKShapeNode(circleOfRadius: 35)
        circle.fillColor = color.withAlphaComponent(0.3)
        circle.strokeColor = color
        circle.lineWidth = 3
        circle.glowWidth = 6
        circle.name = "entryCircle"
        container.addChild(circle)

        // Pulse animation
        let pulse = SKAction.sequence([
            SKAction.scale(to: 1.15, duration: 0.8),
            SKAction.scale(to: 1.0, duration: 0.8)
        ])
        circle.run(SKAction.repeatForever(pulse))

        // Icon
        let label = SKLabelNode(text: icon)
        label.fontSize = 36
        label.verticalAlignmentMode = .center
        label.horizontalAlignmentMode = .center
        container.addChild(label)

        return container
    }

    // MARK: - Helper: Triangle

    private func makeTriangle(base: CGFloat, height: CGFloat, at pos: CGPoint, color: UIColor) -> SKShapeNode {
        let path = CGMutablePath()
        path.move(to: CGPoint(x: -base / 2, y: 0))
        path.addLine(to: CGPoint(x: 0, y: height))
        path.addLine(to: CGPoint(x: base / 2, y: 0))
        path.closeSubpath()
        let node = SKShapeNode(path: path)
        node.fillColor = color
        node.strokeColor = .clear
        node.position = pos
        return node
    }

    // MARK: - Helper: Hill

    private func makeHill(width: CGFloat, height: CGFloat, at pos: CGPoint, color: UIColor) -> SKShapeNode {
        let path = CGMutablePath()
        path.move(to: CGPoint(x: -width / 2, y: 0))
        path.addQuadCurve(to: CGPoint(x: width / 2, y: 0), control: CGPoint(x: 0, y: height))
        path.closeSubpath()
        let node = SKShapeNode(path: path)
        node.fillColor = color
        node.strokeColor = .clear
        node.position = pos
        return node
    }

    // MARK: - Helper: Color blending

    private func blend(_ c1: UIColor, _ c2: UIColor, fraction: CGFloat) -> UIColor {
        var r1: CGFloat = 0, g1: CGFloat = 0, b1: CGFloat = 0, a1: CGFloat = 0
        var r2: CGFloat = 0, g2: CGFloat = 0, b2: CGFloat = 0, a2: CGFloat = 0
        c1.getRed(&r1, green: &g1, blue: &b1, alpha: &a1)
        c2.getRed(&r2, green: &g2, blue: &b2, alpha: &a2)
        let f = max(0, min(1, fraction))
        return UIColor(
            red: r1 + (r2 - r1) * f,
            green: g1 + (g2 - g1) * f,
            blue: b1 + (b2 - b1) * f,
            alpha: a1 + (a2 - a1) * f
        )
    }

    // MARK: - Touch Handling

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let touch = touches.first else { return }
        let location = touch.location(in: self)
        lastTouchX = location.x
        isDragging = false

        // Check if tapped on an entry point
        let tappedNodes = nodes(at: location)
        for node in tappedNodes {
            if node.name == "entry" || node.name == "entryCircle" || node.parent?.name == "entry" {
                let entryNode = findEntryParent(node)
                if let entry = entryNode {
                    handleEntryTap(entry)
                    return
                }
            }
        }
    }

    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let touch = touches.first else { return }
        let location = touch.location(in: self)
        let dx = location.x - lastTouchX

        if abs(dx) > 3 {
            isDragging = true
        }

        if isDragging {
            cameraNode.position.x -= dx
            clampCamera()

            // Guide puppy follows camera with lerp
            let targetX = cameraNode.position.x - size.width * 0.35
            guidePuppy.position.x += (targetX - guidePuppy.position.x) * 0.15
        }

        lastTouchX = location.x
    }

    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) {
        isDragging = false
    }

    private func findEntryParent(_ node: SKNode) -> SKNode? {
        var current: SKNode? = node
        while let n = current {
            if n.name == "entry" { return n }
            current = n.parent
        }
        return nil
    }

    private func handleEntryTap(_ entry: SKNode) {
        HapticManager.shared.success()

        // Scale up animation then transition
        let scaleUp = SKAction.scale(to: 1.5, duration: 0.2)
        let scaleDown = SKAction.scale(to: 1.0, duration: 0.15)
        entry.run(SKAction.sequence([scaleUp, scaleDown])) { [weak self] in
            guard let self else { return }
            if entry === self.iceEntry {
                self.onZoneSelected?(.icePalace)
            } else if entry === self.puppyEntry {
                self.onZoneSelected?(.puppyVillage)
            } else if entry === self.stageEntry {
                self.onZoneSelected?(.starStage)
            }
        }
    }
}
