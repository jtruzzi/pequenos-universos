import SwiftUI
import SpriteKit

struct HubView: View {
    @ObservedObject var gameState: GameState
    @State private var scene: HubScene?

    var body: some View {
        GeometryReader { geo in
            ZStack {
                if let scene {
                    SpriteView(scene: scene)
                        .ignoresSafeArea()
                }
            }
            .onAppear {
                guard scene == nil else { return }
                let s = HubScene(size: geo.size)
                s.scaleMode = .resizeFill
                s.onZoneSelected = { zone in
                    gameState.enterZone(zone)
                }
                scene = s
            }
        }
    }
}
