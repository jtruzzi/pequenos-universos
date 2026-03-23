import SwiftUI
import SpriteKit

// MARK: - Color Hex Init

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 6:
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (255, 0, 0, 0)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue: Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

// MARK: - Mundo Colors

enum MundoColors {
    // Hub sky
    static let skyGradientTop = Color(hex: "0F0C29")
    static let skyGradientMid = Color(hex: "302B63")
    static let skyGradientBottom = Color(hex: "24243E")

    // Ice Zone
    static let iceBlue = Color(hex: "A8D8EA")
    static let frostWhite = Color(hex: "F0F8FF")
    static let icePalaceBlue = Color(hex: "74B9FF")
    static let auroraGreen = Color(hex: "55EFC4")
    static let auroraBlue = Color(hex: "81ECEC")
    static let auroraViolet = Color(hex: "A29BFE")
    static let snowSparkle = Color(hex: "DFE6E9")

    // Puppy Zone
    static let grassGreen = Color(hex: "00B894")
    static let meadowGreen = Color(hex: "55EFC4")
    static let sunnyYellow = Color(hex: "FFEAA7")
    static let cozyBrown = Color(hex: "E17055")
    static let flowerPink = Color(hex: "FD79A8")
    static let skyBlue = Color(hex: "74B9FF")
    static let warmOrange = Color(hex: "FAB1A0")

    // Stage Zone
    static let neonPink = Color(hex: "FF6B9D")
    static let neonPurple = Color(hex: "A855F7")
    static let neonCyan = Color(hex: "22D3EE")
    static let spotlightGold = Color(hex: "FFD700")
    static let stageBlack = Color(hex: "0F0A1A")
    static let stageDark = Color(hex: "1A1033")
    static let electricBlue = Color(hex: "3B82F6")

    // UI
    static let homeButtonBg = Color.black.opacity(0.35)
}

// MARK: - UIColor Helpers

extension UIColor {
    convenience init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let r, g, b: UInt64
        switch hex.count {
        case 6:
            (r, g, b) = (int >> 16, int >> 8 & 0xFF, int & 0xFF)
        default:
            (r, g, b) = (0, 0, 0)
        }
        self.init(
            red: CGFloat(r) / 255,
            green: CGFloat(g) / 255,
            blue: CGFloat(b) / 255,
            alpha: 1
        )
    }
}

// MARK: - SKColor Palettes

enum SKColors {
    // Ice
    static let iceBlue = UIColor(hex: "A8D8EA")
    static let frostWhite = UIColor(hex: "F0F8FF")
    static let icePalaceBlue = UIColor(hex: "74B9FF")
    static let auroraGreen = UIColor(hex: "55EFC4")
    static let auroraViolet = UIColor(hex: "A29BFE")
    static let snowSparkle = UIColor(hex: "DFE6E9")

    // Puppy
    static let grassGreen = UIColor(hex: "00B894")
    static let meadowGreen = UIColor(hex: "55EFC4")
    static let sunnyYellow = UIColor(hex: "FFEAA7")
    static let flowerPink = UIColor(hex: "FD79A8")
    static let warmOrange = UIColor(hex: "FAB1A0")
    static let skyBlue = UIColor(hex: "74B9FF")

    // Stage
    static let neonPink = UIColor(hex: "FF6B9D")
    static let neonPurple = UIColor(hex: "A855F7")
    static let neonCyan = UIColor(hex: "22D3EE")
    static let spotlightGold = UIColor(hex: "FFD700")
    static let stageBlack = UIColor(hex: "0F0A1A")
    static let stageDark = UIColor(hex: "1A1033")
}

// MARK: - Outlined Text

struct OutlinedText: View {
    let text: String
    let fontSize: CGFloat
    var strokeWidth: CGFloat = 2
    var textColor: Color = .white
    var strokeColor: Color = .black

    var body: some View {
        ZStack {
            ForEach(offsets, id: \.0) { dx, dy in
                Text(text)
                    .font(.system(size: fontSize, weight: .black, design: .rounded))
                    .foregroundColor(strokeColor)
                    .offset(x: dx, y: dy)
            }
            Text(text)
                .font(.system(size: fontSize, weight: .black, design: .rounded))
                .foregroundColor(textColor)
        }
    }

    private var offsets: [(CGFloat, CGFloat)] {
        [
            (-strokeWidth, -strokeWidth),
            (strokeWidth, -strokeWidth),
            (-strokeWidth, strokeWidth),
            (strokeWidth, strokeWidth),
            (0, -strokeWidth),
            (0, strokeWidth),
            (-strokeWidth, 0),
            (strokeWidth, 0)
        ]
    }
}

// MARK: - Home Button

struct HomeButton: View {
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: "house.fill")
                .font(.system(size: 28, weight: .bold))
                .foregroundColor(.white)
                .padding(14)
                .background(
                    Circle()
                        .fill(MundoColors.homeButtonBg)
                        .overlay(Circle().stroke(.white.opacity(0.2), lineWidth: 1))
                )
                .shadow(color: .black.opacity(0.3), radius: 8, y: 4)
        }
    }
}
