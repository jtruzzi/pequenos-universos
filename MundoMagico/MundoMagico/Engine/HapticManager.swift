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
