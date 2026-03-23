import SpriteKit

struct ColorRegion {
    let name: String
    let path: CGPath
    let defaultColor: UIColor
}

struct ColoringTemplate {
    let name: String
    let regions: [ColorRegion]
    let backgroundColor: UIColor
}

// MARK: - Template Builders

enum ColoringTemplates {

    static func snowflake(in size: CGSize) -> ColoringTemplate {
        let cx = size.width / 2
        let cy = size.height / 2
        var regions: [ColorRegion] = []

        // Center hexagon
        let centerPath = makeRegularPolygon(center: CGPoint(x: cx, y: cy), radius: 60, sides: 6)
        regions.append(ColorRegion(name: "center", path: centerPath, defaultColor: .white))

        // 6 petals around center
        for i in 0..<6 {
            let angle = CGFloat(i) * (.pi / 3) - .pi / 6
            let petalCx = cx + cos(angle) * 130
            let petalCy = cy + sin(angle) * 130
            let petalPath = makeDiamond(center: CGPoint(x: petalCx, y: petalCy), width: 70, height: 110, rotation: angle)
            regions.append(ColorRegion(name: "petal_\(i)", path: petalPath, defaultColor: .white))
        }

        // 6 small circles between petals
        for i in 0..<6 {
            let angle = CGFloat(i) * (.pi / 3)
            let dotCx = cx + cos(angle) * 80
            let dotCy = cy + sin(angle) * 80
            let dotPath = CGPath(ellipseIn: CGRect(x: dotCx - 22, y: dotCy - 22, width: 44, height: 44), transform: nil)
            regions.append(ColorRegion(name: "dot_\(i)", path: dotPath, defaultColor: .white))
        }

        return ColoringTemplate(name: "snowflake", regions: regions, backgroundColor: SKColors.iceBlue)
    }

    static func castle(in size: CGSize) -> ColoringTemplate {
        let cx = size.width / 2
        let baseY = size.height * 0.15
        var regions: [ColorRegion] = []

        // Main wall
        let wallPath = CGPath(
            rect: CGRect(x: cx - 100, y: baseY, width: 200, height: 180),
            transform: nil
        )
        regions.append(ColorRegion(name: "wall", path: wallPath, defaultColor: .white))

        // Left tower
        let leftTowerPath = CGPath(
            rect: CGRect(x: cx - 160, y: baseY, width: 60, height: 220),
            transform: nil
        )
        regions.append(ColorRegion(name: "left_tower", path: leftTowerPath, defaultColor: .white))

        // Right tower
        let rightTowerPath = CGPath(
            rect: CGRect(x: cx + 100, y: baseY, width: 60, height: 220),
            transform: nil
        )
        regions.append(ColorRegion(name: "right_tower", path: rightTowerPath, defaultColor: .white))

        // Main roof (triangle)
        let mainRoofPath = makeTrianglePath(
            base: CGPoint(x: cx - 110, y: baseY + 180),
            tip: CGPoint(x: cx, y: baseY + 280),
            baseEnd: CGPoint(x: cx + 110, y: baseY + 180)
        )
        regions.append(ColorRegion(name: "main_roof", path: mainRoofPath, defaultColor: .white))

        // Left roof
        let leftRoofPath = makeTrianglePath(
            base: CGPoint(x: cx - 170, y: baseY + 220),
            tip: CGPoint(x: cx - 130, y: baseY + 290),
            baseEnd: CGPoint(x: cx - 90, y: baseY + 220)
        )
        regions.append(ColorRegion(name: "left_roof", path: leftRoofPath, defaultColor: .white))

        // Right roof
        let rightRoofPath = makeTrianglePath(
            base: CGPoint(x: cx + 90, y: baseY + 220),
            tip: CGPoint(x: cx + 130, y: baseY + 290),
            baseEnd: CGPoint(x: cx + 170, y: baseY + 220)
        )
        regions.append(ColorRegion(name: "right_roof", path: rightRoofPath, defaultColor: .white))

        // Door
        let doorPath = CGPath(
            rect: CGRect(x: cx - 25, y: baseY, width: 50, height: 70),
            transform: nil
        )
        regions.append(ColorRegion(name: "door", path: doorPath, defaultColor: .white))

        // Windows (4)
        for (i, pos) in [
            CGPoint(x: cx - 55, y: baseY + 110),
            CGPoint(x: cx + 35, y: baseY + 110),
            CGPoint(x: cx - 130, y: baseY + 130),
            CGPoint(x: cx + 130, y: baseY + 130)
        ].enumerated() {
            let windowPath = CGPath(
                rect: CGRect(x: pos.x, y: pos.y, width: 30, height: 40),
                transform: nil
            )
            regions.append(ColorRegion(name: "window_\(i)", path: windowPath, defaultColor: .white))
        }

        return ColoringTemplate(name: "castle", regions: regions, backgroundColor: SKColors.iceBlue)
    }

    // MARK: - Path Helpers

    private static func makeRegularPolygon(center: CGPoint, radius: CGFloat, sides: Int) -> CGPath {
        let path = CGMutablePath()
        for i in 0...sides {
            let angle = CGFloat(i) * (2.0 * .pi / CGFloat(sides)) - .pi / 2
            let point = CGPoint(x: center.x + cos(angle) * radius, y: center.y + sin(angle) * radius)
            if i == 0 {
                path.move(to: point)
            } else {
                path.addLine(to: point)
            }
        }
        path.closeSubpath()
        return path
    }

    private static func makeDiamond(center: CGPoint, width: CGFloat, height: CGFloat, rotation: CGFloat) -> CGPath {
        let path = CGMutablePath()
        let points = [
            CGPoint(x: 0, y: height / 2),
            CGPoint(x: width / 2, y: 0),
            CGPoint(x: 0, y: -height / 2),
            CGPoint(x: -width / 2, y: 0)
        ]
        let transform = CGAffineTransform(translationX: center.x, y: center.y)
            .rotated(by: rotation)

        for (i, pt) in points.enumerated() {
            let transformed = pt.applying(CGAffineTransform(rotationAngle: rotation))
            let final = CGPoint(x: transformed.x + center.x, y: transformed.y + center.y)
            if i == 0 {
                path.move(to: final)
            } else {
                path.addLine(to: final)
            }
        }
        path.closeSubpath()
        _ = transform // suppress warning
        return path
    }

    private static func makeTrianglePath(base: CGPoint, tip: CGPoint, baseEnd: CGPoint) -> CGPath {
        let path = CGMutablePath()
        path.move(to: base)
        path.addLine(to: tip)
        path.addLine(to: baseEnd)
        path.closeSubpath()
        return path
    }
}
