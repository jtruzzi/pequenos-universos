import SpriteKit

final class GuidePuppyNode: SKNode {
    private let bodyNode: SKNode
    private var idleTimer: Timer?

    override init() {
        bodyNode = SKNode()
        super.init()

        setupPuppy()
        startBounceAnimation()
        zPosition = 900
    }

    required init?(coder: NSCoder) { fatalError() }

    private func setupPuppy() {
        // Body — round circle
        let body = SKShapeNode(circleOfRadius: 28)
        body.fillColor = UIColor(hex: "DEB887")
        body.strokeColor = UIColor(hex: "A0784C")
        body.lineWidth = 2.5
        bodyNode.addChild(body)

        // Left ear
        let leftEar = makeEar(flipped: false)
        leftEar.position = CGPoint(x: -18, y: 22)
        bodyNode.addChild(leftEar)

        // Right ear
        let rightEar = makeEar(flipped: true)
        rightEar.position = CGPoint(x: 18, y: 22)
        bodyNode.addChild(rightEar)

        // Left eye
        let leftEye = SKShapeNode(circleOfRadius: 5)
        leftEye.fillColor = .black
        leftEye.strokeColor = .clear
        leftEye.position = CGPoint(x: -10, y: 5)
        bodyNode.addChild(leftEye)

        // Left eye shine
        let leftShine = SKShapeNode(circleOfRadius: 2)
        leftShine.fillColor = .white
        leftShine.strokeColor = .clear
        leftShine.position = CGPoint(x: -8, y: 7)
        bodyNode.addChild(leftShine)

        // Right eye
        let rightEye = SKShapeNode(circleOfRadius: 5)
        rightEye.fillColor = .black
        rightEye.strokeColor = .clear
        rightEye.position = CGPoint(x: 10, y: 5)
        bodyNode.addChild(rightEye)

        // Right eye shine
        let rightShine = SKShapeNode(circleOfRadius: 2)
        rightShine.fillColor = .white
        rightShine.strokeColor = .clear
        rightShine.position = CGPoint(x: 12, y: 7)
        bodyNode.addChild(rightShine)

        // Nose
        let nose = SKShapeNode(ellipseOf: CGSize(width: 8, height: 6))
        nose.fillColor = UIColor(hex: "3D2B1F")
        nose.strokeColor = .clear
        nose.position = CGPoint(x: 0, y: -6)
        bodyNode.addChild(nose)

        // Mouth (smile arc)
        let mouthPath = CGMutablePath()
        mouthPath.addArc(center: CGPoint(x: 0, y: -10), radius: 6, startAngle: .pi * 0.1, endAngle: .pi * 0.9, clockwise: true)
        let mouth = SKShapeNode(path: mouthPath)
        mouth.strokeColor = UIColor(hex: "3D2B1F")
        mouth.lineWidth = 1.5
        mouth.fillColor = .clear
        bodyNode.addChild(mouth)

        // Pink bow on right ear
        let bow = SKShapeNode(circleOfRadius: 7)
        bow.fillColor = UIColor(hex: "FF69B4")
        bow.strokeColor = UIColor(hex: "FF1493")
        bow.lineWidth = 1.5
        bow.position = CGPoint(x: 24, y: 28)
        bodyNode.addChild(bow)

        addChild(bodyNode)
    }

    private func makeEar(flipped: Bool) -> SKShapeNode {
        let path = CGMutablePath()
        let direction: CGFloat = flipped ? 1 : -1
        path.move(to: .zero)
        path.addLine(to: CGPoint(x: direction * 12, y: 20))
        path.addLine(to: CGPoint(x: direction * (-3), y: 10))
        path.closeSubpath()
        let ear = SKShapeNode(path: path)
        ear.fillColor = UIColor(hex: "C4915E")
        ear.strokeColor = UIColor(hex: "A0784C")
        ear.lineWidth = 2
        return ear
    }

    private func startBounceAnimation() {
        let bounce = SKAction.sequence([
            SKAction.moveBy(x: 0, y: 6, duration: 0.5),
            SKAction.moveBy(x: 0, y: -6, duration: 0.5)
        ])
        bounce.timingMode = .easeInEaseOut
        run(SKAction.repeatForever(bounce), withKey: "bounce")
    }

    // MARK: - Excited reaction (near zone entry in hub)

    func doExcitedBounce() {
        removeAction(forKey: "bounce")
        let excited = SKAction.sequence([
            SKAction.moveBy(x: 0, y: 15, duration: 0.15),
            SKAction.moveBy(x: 0, y: -15, duration: 0.15),
            SKAction.moveBy(x: 0, y: 12, duration: 0.12),
            SKAction.moveBy(x: 0, y: -12, duration: 0.12),
            SKAction.moveBy(x: 0, y: 8, duration: 0.1),
            SKAction.moveBy(x: 0, y: -8, duration: 0.1),
        ])
        run(excited) { [weak self] in
            self?.startBounceAnimation()
        }
    }

    // MARK: - Peek from side (idle hint in games)

    func peekFromRight(in scene: SKScene) {
        guard parent == nil else { return }

        let startX = scene.size.width + 40
        let targetX = scene.size.width - 50
        let y = scene.size.height * 0.5
        position = CGPoint(x: startX, y: y)
        scene.addChild(self)

        let slideIn = SKAction.moveTo(x: targetX, duration: 0.35)
        slideIn.timingMode = .easeOut
        let wait = SKAction.wait(forDuration: 3.0)
        let slideOut = SKAction.moveTo(x: startX, duration: 0.25)
        let remove = SKAction.removeFromParent()

        run(SKAction.sequence([slideIn, wait, slideOut, remove]))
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
