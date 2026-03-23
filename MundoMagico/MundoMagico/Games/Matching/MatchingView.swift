import SwiftUI
import SpriteKit

struct MatchingView: View {
    @ObservedObject var gameState: GameState
    @State private var scene: MatchingScene?

    var body: some View {
        GeometryReader { geo in
            ZStack {
                // Background gradient
                LinearGradient(
                    colors: [
                        MundoColors.grassGreen,
                        MundoColors.meadowGreen,
                        MundoColors.sunnyYellow.opacity(0.6)
                    ],
                    startPoint: .top,
                    endPoint: .bottom
                )
                .ignoresSafeArea()

                // SpriteKit scene
                if let scene {
                    SpriteView(scene: scene, options: [.allowsTransparency])
                        .ignoresSafeArea()
                }

                // Home button
                VStack {
                    HStack {
                        HomeButton { gameState.returnToHub() }
                        Spacer()
                    }
                    .padding(.horizontal, 24)
                    .padding(.top, 12)
                    Spacer()
                }
            }
            .onAppear {
                guard scene == nil else { return }
                let s = MatchingScene(size: geo.size)
                s.scaleMode = .resizeFill
                s.backgroundColor = .clear
                scene = s
            }
        }
    }
}
