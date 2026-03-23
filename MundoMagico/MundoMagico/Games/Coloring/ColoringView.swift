import SwiftUI
import SpriteKit

struct ColoringView: View {
    @ObservedObject var gameState: GameState
    @State private var selectedColorIndex: Int = 0
    @State private var scene: ColoringScene?

    private let colors: [(Color, UIColor)] = [
        (Color(hex: "E17055"), UIColor(hex: "E17055")),  // coral
        (Color(hex: "0984E3"), UIColor(hex: "0984E3")),  // blue
        (Color(hex: "00B894"), UIColor(hex: "00B894")),  // green
        (Color(hex: "FDCB6E"), UIColor(hex: "FDCB6E")),  // yellow
        (Color(hex: "A29BFE"), UIColor(hex: "A29BFE")),  // purple
        (Color(hex: "FD79A8"), UIColor(hex: "FD79A8")),  // pink
        (Color(hex: "FF7675"), UIColor(hex: "FF7675")),  // red
        (.white, .white),                                  // white
    ]

    var body: some View {
        GeometryReader { geo in
            ZStack {
                // SpriteKit scene
                if let scene {
                    SpriteView(scene: scene)
                        .ignoresSafeArea()
                }

                VStack {
                    // Top bar — home button
                    HStack {
                        HomeButton { gameState.returnToHub() }
                        Spacer()
                    }
                    .padding(.horizontal, 24)
                    .padding(.top, 12)

                    Spacer()

                    // Color palette — bottom
                    colorPalette
                        .padding(.bottom, 20)
                }
            }
            .onAppear {
                guard scene == nil else { return }
                let s = ColoringScene(size: geo.size)
                s.scaleMode = .resizeFill
                scene = s
            }
        }
    }

    private var colorPalette: some View {
        HStack(spacing: 14) {
            ForEach(colors.indices, id: \.self) { i in
                Button(action: {
                    selectedColorIndex = i
                    scene?.selectedColor = colors[i].1
                    HapticManager.shared.tap()
                }) {
                    Circle()
                        .fill(colors[i].0)
                        .frame(width: 52, height: 52)
                        .overlay(
                            Circle()
                                .stroke(.white, lineWidth: selectedColorIndex == i ? 4 : 0)
                                .shadow(color: .white.opacity(0.5), radius: selectedColorIndex == i ? 6 : 0)
                        )
                        .scaleEffect(selectedColorIndex == i ? 1.15 : 1.0)
                        .animation(.spring(response: 0.3), value: selectedColorIndex)
                        .shadow(color: .black.opacity(0.3), radius: 4, y: 2)
                }
            }
        }
        .padding(.horizontal, 28)
        .padding(.vertical, 14)
        .background(
            Capsule()
                .fill(.ultraThinMaterial)
                .shadow(color: .black.opacity(0.2), radius: 10, y: 5)
        )
    }
}
