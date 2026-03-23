import SwiftUI

enum Zone: String, CaseIterable, Equatable {
    case hub
    case icePalace
    case puppyVillage
    case starStage
}

final class GameState: ObservableObject {
    @Published var currentZone: Zone = .hub

    func enterZone(_ zone: Zone) {
        withAnimation(.easeInOut(duration: 0.6)) {
            currentZone = zone
        }
    }

    func returnToHub() {
        withAnimation(.easeInOut(duration: 0.6)) {
            currentZone = .hub
        }
    }
}
