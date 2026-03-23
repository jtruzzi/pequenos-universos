import Foundation

struct BeatMap {
    let name: String
    let bpm: Double
    let beats: [TimeInterval]

    var duration: TimeInterval {
        (beats.last ?? 0) + 2.0
    }
}

enum BeatMaps {
    // Easy: one note every ~1.2 seconds, 25 notes, ~30 seconds
    static let easyBeat = BeatMap(
        name: "easy_beat",
        bpm: 100,
        beats: stride(from: 1.2, through: 31.2, by: 1.2).map { $0 }
    )

    // Medium: one note every ~0.6 seconds, more notes
    static let mediumGroove = BeatMap(
        name: "medium_groove",
        bpm: 110,
        beats: stride(from: 0.6, through: 30.0, by: 0.6).map { $0 }
    )

    // Hard: syncopated pattern
    static let starDance: BeatMap = {
        var beats: [TimeInterval] = []
        var t: TimeInterval = 0.5
        let intervals: [TimeInterval] = [0.5, 0.5, 1.0]
        var i = 0
        while t < 35.0 {
            beats.append(t)
            t += intervals[i % intervals.count]
            i += 1
        }
        return BeatMap(name: "star_dance", bpm: 120, beats: beats)
    }()

    static func forDifficulty(_ level: Int) -> BeatMap {
        switch level {
        case 0: return easyBeat
        case 1: return mediumGroove
        default: return starDance
        }
    }
}
