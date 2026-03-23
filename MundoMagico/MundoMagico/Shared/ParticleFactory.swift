import SpriteKit

enum ParticleFactory {

    // MARK: - Snowfall (gentle, ambient)

    static func snowfall(sceneWidth: CGFloat) -> SKEmitterNode {
        let emitter = SKEmitterNode()
        emitter.particleBirthRate = 25
        emitter.particleLifetime = 10
        emitter.particleLifetimeRange = 3
        emitter.particleSpeed = 25
        emitter.particleSpeedRange = 15
        emitter.emissionAngle = .pi * 1.5
        emitter.emissionAngleRange = 0.4
        emitter.particleAlpha = 0.8
        emitter.particleAlphaRange = 0.2
        emitter.particleAlphaSpeed = -0.05
        emitter.particleScale = 0.08
        emitter.particleScaleRange = 0.06
        emitter.particleColor = .white
        emitter.particleColorBlendFactor = 1.0
        emitter.particlePositionRange = CGVector(dx: sceneWidth, dy: 0)
        emitter.particleTexture = makeCircleTexture(radius: 8, color: .white)
        return emitter
    }

    // MARK: - Sparkle burst (on coloring fill, matching success)

    static func sparkle(at position: CGPoint, color: UIColor = .yellow) -> SKEmitterNode {
        let emitter = SKEmitterNode()
        emitter.position = position
        emitter.particleBirthRate = 100
        emitter.numParticlesToEmit = 25
        emitter.particleLifetime = 0.7
        emitter.particleLifetimeRange = 0.3
        emitter.particleSpeed = 120
        emitter.particleSpeedRange = 60
        emitter.emissionAngleRange = .pi * 2
        emitter.particleAlpha = 1.0
        emitter.particleAlphaSpeed = -1.4
        emitter.particleScale = 0.15
        emitter.particleScaleRange = 0.08
        emitter.particleScaleSpeed = -0.15
        emitter.particleColor = color
        emitter.particleColorBlendFactor = 1.0
        emitter.particleColorRedRange = 0.3
        emitter.particleColorGreenRange = 0.3
        emitter.particleColorBlueRange = 0.3
        emitter.particleTexture = makeCircleTexture(radius: 6, color: .white)
        emitter.targetNode = emitter.parent
        return emitter
    }

    // MARK: - Hearts (puppy matching celebration)

    static func hearts(at position: CGPoint) -> SKEmitterNode {
        let emitter = SKEmitterNode()
        emitter.position = position
        emitter.particleBirthRate = 12
        emitter.numParticlesToEmit = 15
        emitter.particleLifetime = 2.0
        emitter.particleLifetimeRange = 0.5
        emitter.particleSpeed = 80
        emitter.particleSpeedRange = 40
        emitter.emissionAngle = .pi / 2
        emitter.emissionAngleRange = 1.0
        emitter.particleAlpha = 1.0
        emitter.particleAlphaSpeed = -0.4
        emitter.particleScale = 0.35
        emitter.particleScaleRange = 0.15
        emitter.particleColor = UIColor(hex: "FD79A8")
        emitter.particleColorBlendFactor = 1.0
        emitter.particleTexture = makeHeartTexture()
        return emitter
    }

    // MARK: - Fireworks (rhythm game completion)

    static func fireworks(at position: CGPoint) -> SKEmitterNode {
        let emitter = SKEmitterNode()
        emitter.position = position
        emitter.particleBirthRate = 250
        emitter.numParticlesToEmit = 80
        emitter.particleLifetime = 1.5
        emitter.particleLifetimeRange = 0.5
        emitter.particleSpeed = 250
        emitter.particleSpeedRange = 120
        emitter.emissionAngleRange = .pi * 2
        emitter.particleAlpha = 1.0
        emitter.particleAlphaSpeed = -0.6
        emitter.particleScale = 0.2
        emitter.particleScaleRange = 0.1
        emitter.particleScaleSpeed = -0.1
        emitter.particleColorBlendFactor = 1.0
        emitter.particleColor = .white
        emitter.particleColorRedRange = 1.0
        emitter.particleColorGreenRange = 1.0
        emitter.particleColorBlueRange = 1.0
        emitter.particleTexture = makeCircleTexture(radius: 5, color: .white)
        return emitter
    }

    // MARK: - Musical notes (stage zone ambient)

    static func musicalNotes() -> SKEmitterNode {
        let emitter = SKEmitterNode()
        emitter.particleBirthRate = 2
        emitter.particleLifetime = 5
        emitter.particleLifetimeRange = 2
        emitter.particleSpeed = 15
        emitter.particleSpeedRange = 10
        emitter.emissionAngle = .pi / 2
        emitter.emissionAngleRange = 0.6
        emitter.particleAlpha = 0.7
        emitter.particleAlphaSpeed = -0.12
        emitter.particleScale = 0.3
        emitter.particleScaleRange = 0.1
        emitter.particleRotation = 0
        emitter.particleRotationRange = .pi / 4
        emitter.particleColor = SKColors.spotlightGold
        emitter.particleColorBlendFactor = 1.0
        emitter.particleTexture = makeNoteTexture()
        return emitter
    }

    // MARK: - Butterflies (puppy zone ambient)

    static func butterflies() -> SKEmitterNode {
        let emitter = SKEmitterNode()
        emitter.particleBirthRate = 1.5
        emitter.particleLifetime = 8
        emitter.particleSpeed = 12
        emitter.particleSpeedRange = 8
        emitter.emissionAngleRange = .pi * 2
        emitter.particleAlpha = 0.8
        emitter.particleAlphaSpeed = -0.08
        emitter.particleScale = 0.2
        emitter.particleScaleRange = 0.08
        emitter.particleColor = UIColor(hex: "FD79A8")
        emitter.particleColorBlendFactor = 1.0
        emitter.particleColorRedRange = 0.4
        emitter.particleColorGreenRange = 0.2
        emitter.particleColorBlueRange = 0.4
        emitter.particleTexture = makeButterflyTexture()
        return emitter
    }

    // MARK: - Star burst (celebration)

    static func starBurst(at position: CGPoint) -> SKEmitterNode {
        let emitter = SKEmitterNode()
        emitter.position = position
        emitter.particleBirthRate = 60
        emitter.numParticlesToEmit = 20
        emitter.particleLifetime = 1.0
        emitter.particleSpeed = 150
        emitter.particleSpeedRange = 60
        emitter.emissionAngleRange = .pi * 2
        emitter.particleAlpha = 1.0
        emitter.particleAlphaSpeed = -1.0
        emitter.particleScale = 0.25
        emitter.particleScaleSpeed = -0.2
        emitter.particleColor = SKColors.spotlightGold
        emitter.particleColorBlendFactor = 1.0
        emitter.particleTexture = makeStarTexture()
        return emitter
    }

    // MARK: - Texture Generation

    private static func makeCircleTexture(radius: CGFloat, color: UIColor) -> SKTexture {
        let size = CGSize(width: radius * 2, height: radius * 2)
        let renderer = UIGraphicsImageRenderer(size: size)
        let image = renderer.image { ctx in
            color.setFill()
            ctx.cgContext.fillEllipse(in: CGRect(origin: .zero, size: size))
        }
        return SKTexture(image: image)
    }

    private static func makeHeartTexture() -> SKTexture {
        let size = CGSize(width: 32, height: 32)
        let renderer = UIGraphicsImageRenderer(size: size)
        let image = renderer.image { _ in
            let attrs: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 26)]
            ("❤️" as NSString).draw(at: CGPoint(x: 2, y: 0), withAttributes: attrs)
        }
        return SKTexture(image: image)
    }

    private static func makeStarTexture() -> SKTexture {
        let size = CGSize(width: 32, height: 32)
        let renderer = UIGraphicsImageRenderer(size: size)
        let image = renderer.image { _ in
            let attrs: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 26)]
            ("⭐" as NSString).draw(at: CGPoint(x: 2, y: 0), withAttributes: attrs)
        }
        return SKTexture(image: image)
    }

    private static func makeNoteTexture() -> SKTexture {
        let size = CGSize(width: 32, height: 32)
        let renderer = UIGraphicsImageRenderer(size: size)
        let image = renderer.image { _ in
            let attrs: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 24)]
            ("🎵" as NSString).draw(at: CGPoint(x: 2, y: 2), withAttributes: attrs)
        }
        return SKTexture(image: image)
    }

    private static func makeButterflyTexture() -> SKTexture {
        let size = CGSize(width: 32, height: 32)
        let renderer = UIGraphicsImageRenderer(size: size)
        let image = renderer.image { _ in
            let attrs: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 24)]
            ("🦋" as NSString).draw(at: CGPoint(x: 2, y: 2), withAttributes: attrs)
        }
        return SKTexture(image: image)
    }
}
