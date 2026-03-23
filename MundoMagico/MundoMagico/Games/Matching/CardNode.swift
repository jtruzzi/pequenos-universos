import SpriteKit

final class CardNode: SKSpriteNode {
    let puppyId: Int
    private(set) var isFaceUp = false
    private(set) var isMatched = false

    private let frontTexture: SKTexture
    private let backTexture: SKTexture

    init(puppyId: Int, cardSize: CGSize) {
        self.puppyId = puppyId
        self.frontTexture = CardNode.makePuppyTexture(id: puppyId, size: cardSize)
        self.backTexture = CardNode.makeBackTexture(size: cardSize)
        super.init(texture: backTexture, color: .clear, size: cardSize)
        isUserInteractionEnabled = false
    }

    required init?(coder: NSCoder) { fatalError() }

    func flip(faceUp: Bool, completion: (() -> Void)? = nil) {
        guard faceUp != isFaceUp else {
            completion?()
            return
        }
        isFaceUp = faceUp
        let target = faceUp ? frontTexture : backTexture

        let flipOut = SKAction.scaleX(to: 0, duration: 0.12)
        flipOut.timingMode = .easeIn
        let changeTexture = SKAction.run { [weak self] in self?.texture = target }
        let flipIn = SKAction.scaleX(to: 1.0, duration: 0.12)
        flipIn.timingMode = .easeOut
        run(SKAction.sequence([flipOut, changeTexture, flipIn])) {
            completion?()
        }
    }

    func markMatched() {
        isMatched = true
        let bounce = SKAction.sequence([
            SKAction.scale(to: 1.2, duration: 0.12),
            SKAction.scale(to: 1.0, duration: 0.12)
        ])
        run(bounce)
    }

    func wobble() {
        let wobble = SKAction.sequence([
            SKAction.rotate(byAngle: 0.08, duration: 0.06),
            SKAction.rotate(byAngle: -0.16, duration: 0.06),
            SKAction.rotate(byAngle: 0.16, duration: 0.06),
            SKAction.rotate(byAngle: -0.08, duration: 0.06)
        ])
        run(wobble)
    }

    // MARK: - Texture Generation

    private static let puppyEmojis = ["🐶", "🐕", "🐩", "🦮", "🐕‍🦺", "🐾", "🦊", "🐻"]
    private static let puppyColors: [UIColor] = [
        UIColor(hex: "DEB887"), UIColor(hex: "F5DEB3"), .white,
        UIColor(hex: "FD79A8"), UIColor(hex: "74B9FF"), UIColor(hex: "FFEAA7"),
        UIColor(hex: "FF7675"), UIColor(hex: "81ECEC")
    ]

    private static func makePuppyTexture(id: Int, size: CGSize) -> SKTexture {
        let renderer = UIGraphicsImageRenderer(size: size)
        let image = renderer.image { ctx in
            let rect = CGRect(origin: .zero, size: size).insetBy(dx: 6, dy: 6)

            // Card background
            let path = UIBezierPath(roundedRect: rect, cornerRadius: 16)
            puppyColors[id % puppyColors.count].setFill()
            path.fill()

            // Border
            UIColor.white.withAlphaComponent(0.6).setStroke()
            path.lineWidth = 3
            path.stroke()

            // Emoji
            let emoji = puppyEmojis[id % puppyEmojis.count]
            let attrs: [NSAttributedString.Key: Any] = [
                .font: UIFont.systemFont(ofSize: size.width * 0.45)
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
            let rect = CGRect(origin: .zero, size: size).insetBy(dx: 6, dy: 6)

            // Card back — rich green
            let path = UIBezierPath(roundedRect: rect, cornerRadius: 16)
            UIColor(hex: "00B894").setFill()
            path.fill()

            // Border
            UIColor(hex: "55EFC4").setStroke()
            path.lineWidth = 3
            path.stroke()

            // Paw print
            let attrs: [NSAttributedString.Key: Any] = [
                .font: UIFont.systemFont(ofSize: size.width * 0.35)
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
