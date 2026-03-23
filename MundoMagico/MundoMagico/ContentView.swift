import SwiftUI

struct ContentView: View {
    @StateObject private var gameState = GameState()

    var body: some View {
        ZStack {
            switch gameState.currentZone {
            case .hub:
                HubView(gameState: gameState)
                    .transition(.asymmetric(
                        insertion: .opacity,
                        removal: .scale(scale: 1.2).combined(with: .opacity)
                    ))
            case .icePalace:
                ColoringView(gameState: gameState)
                    .transition(.asymmetric(
                        insertion: .move(edge: .trailing).combined(with: .opacity),
                        removal: .scale(scale: 0.8).combined(with: .opacity)
                    ))
            case .puppyVillage:
                MatchingView(gameState: gameState)
                    .transition(.asymmetric(
                        insertion: .scale(scale: 0.5).combined(with: .opacity),
                        removal: .scale(scale: 0.8).combined(with: .opacity)
                    ))
            case .starStage:
                RhythmView(gameState: gameState)
                    .transition(.asymmetric(
                        insertion: .opacity,
                        removal: .opacity
                    ))
            }
        }
        .animation(.easeInOut(duration: 0.6), value: gameState.currentZone)
        .ignoresSafeArea()
        .statusBarHidden()
        .persistentSystemOverlays(.hidden)
    }
}
