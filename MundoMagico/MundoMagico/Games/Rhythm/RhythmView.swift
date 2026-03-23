import SwiftUI
import SpriteKit

struct RhythmView: View {
    @ObservedObject var gameState: GameState
    @State private var scene: RhythmScene?
    @State private var starCount: Int = 0

    var body: some View {
        GeometryReader { geo in
            ZStack {
                // SpriteKit scene
                if let scene {
                    SpriteView(scene: scene)
                        .ignoresSafeArea()
                }

                VStack {
                    HStack {
                        // Home button
                        HomeButton { gameState.returnToHub() }

                        Spacer()

                        // Star combo counter
                        if starCount > 0 {
                            HStack(spacing: 3) {
                                ForEach(0..<min(starCount, 10), id: \.self) { _ in
                                    Image(systemName: "star.fill")
                                        .foregroundColor(MundoColors.spotlightGold)
                                        .font(.system(size: 18))
                                }
                            }
                            .padding(.horizontal, 14)
                            .padding(.vertical, 8)
                            .background(
                                Capsule()
                                    .fill(.ultraThinMaterial)
                            )
                            .transition(.scale.combined(with: .opacity))
                        }
                    }
                    .padding(.horizontal, 24)
                    .padding(.top, 12)

                    Spacer()
                }
                .animation(.spring(response: 0.3), value: starCount)
            }
            .onAppear {
                guard scene == nil else { return }
                let s = RhythmScene(size: geo.size)
                s.scaleMode = .resizeFill
                s.onComboChanged = { count in
                    starCount = count
                }
                scene = s
            }
        }
    }
}
