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
        defaults.set(max(0, level), forKey: "difficulty_\(game)")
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

    // MARK: - Adaptive difficulty tracking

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

    func resetStreaks(for game: String) {
        defaults.set(0, forKey: "wins_\(game)")
        defaults.set(0, forKey: "losses_\(game)")
    }
}
