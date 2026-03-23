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
            // Audio file not found — silent fallback for v1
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
            // SFX file not found — silent fallback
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
            // Voice file not found — silent fallback
        }
    }

    // MARK: - Cleanup

    func stopAll() {
        bgmPlayer?.stop()
        bgmPlayer = nil
        sfxPlayers.values.forEach { $0.stop() }
        sfxPlayers.removeAll()
    }
}
