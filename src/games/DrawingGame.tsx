import { useMemo, useRef, useState, type PointerEvent } from "react";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import type { DrawingPoint, DrawingStroke, FamilyMode } from "../types";

const palette = ["#ff7ba5", "#ffb347", "#ffd93d", "#6ed96e", "#5bc0ff", "#9b7bff", "#7a4a27"];
const brushSizes = [10, 18, 28];

export function DrawingGame({
  familyMode,
  onHome
}: {
  familyMode: FamilyMode;
  onHome: () => void;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [strokes, setStrokes] = useState<DrawingStroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<DrawingStroke | null>(null);
  const [selectedColor, setSelectedColor] = useState(palette[0]);
  const [selectedSize, setSelectedSize] = useState(familyMode === "3-5" ? 18 : 10);

  const totalLines = strokes.length + (currentStroke ? 1 : 0);

  const guideText = familyMode === "3-5" ? "Hacé rayas grandes con el dedo" : "Probá detalles y formas";

  const allStrokes = useMemo(
    () => (currentStroke ? [...strokes, currentStroke] : strokes),
    [currentStroke, strokes]
  );

  const beginStroke = (event: PointerEvent<SVGSVGElement>) => {
    const point = pointFromEvent(event, svgRef.current);
    if (!point) {
      return;
    }

    pointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    setCurrentStroke({
      id: Date.now() + Math.random(),
      color: selectedColor,
      size: selectedSize,
      points: [point, point]
    });
  };

  const moveStroke = (event: PointerEvent<SVGSVGElement>) => {
    if (pointerIdRef.current !== event.pointerId) {
      return;
    }

    const point = pointFromEvent(event, svgRef.current);
    if (!point) {
      return;
    }

    setCurrentStroke((stroke) =>
      stroke
        ? {
            ...stroke,
            points: [...stroke.points, point]
          }
        : stroke
    );
  };

  const endStroke = (event: PointerEvent<SVGSVGElement>) => {
    if (pointerIdRef.current !== event.pointerId) {
      return;
    }

    pointerIdRef.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setCurrentStroke((stroke) => {
      if (!stroke) {
        return null;
      }

      setStrokes((current) => [...current, stroke]);
      return null;
    });
  };

  return (
    <section className="play-screen drawing-screen">
      <TopBar
        title="Mesa de Dibujo"
        subtitle="Elegí un color y dibuja con el dedo en la hoja"
        onHome={onHome}
      />

      <div className="game-layout drawing-layout">
        <div className="play-panel drawing-panel">
          <div className="drawing-header">
            <div className="drawing-guide">
              <strong>{guideText}</strong>
              <p>No hay reglas. Solo jugar con colores y llenar la hoja.</p>
            </div>

            <button
              className="drawing-clear"
              onClick={() => {
                setStrokes([]);
                setCurrentStroke(null);
              }}
            >
              Hoja nueva
            </button>
          </div>

          <div className="drawing-canvas-shell">
            <svg
              ref={svgRef}
              className="drawing-canvas"
              viewBox="0 0 1000 620"
              onPointerDown={beginStroke}
              onPointerMove={moveStroke}
              onPointerUp={endStroke}
              onPointerCancel={endStroke}
            >
              <rect x="0" y="0" width="1000" height="620" rx="36" className="drawing-paper" />
              {Array.from({ length: 10 }).map((_, index) => (
                <circle
                  key={index}
                  cx={80 + index * 95}
                  cy={70 + (index % 2) * 18}
                  r="8"
                  className="drawing-sparkle"
                />
              ))}

              {allStrokes.map((stroke) => (
                <polyline
                  key={stroke.id}
                  points={stroke.points.map((point) => `${point.x},${point.y}`).join(" ")}
                  fill="none"
                  stroke={stroke.color}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={stroke.size}
                />
              ))}
            </svg>
          </div>
        </div>

        <aside className="side-panel">
          <div className="drawing-tools">
            <div className="tool-group">
              <small>Colores</small>
              <div className="color-palette">
                {palette.map((color) => (
                  <button
                    key={color}
                    className={`color-dot ${selectedColor === color ? "active" : ""}`}
                    style={{ background: color }}
                    onClick={() => setSelectedColor(color)}
                    aria-label="Elegir color"
                  />
                ))}
              </div>
            </div>

            <div className="tool-group">
              <small>Pincel</small>
              <div className="brush-sizes">
                {brushSizes.map((size) => (
                  <button
                    key={size}
                    className={`brush-dot ${selectedSize === size ? "active" : ""}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    <span style={{ width: size, height: size, background: selectedColor }} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <StatCard label="Trazos" value={`${totalLines}`} icon="✏️" />
          <StatCard label="Color" value={colorName(selectedColor)} icon="🌈" />
          <div className="tip-card">
            <strong>Lo lindo de este rincón</strong>
            <p>Es inmediato. Tu hija toca, aparece color, y eso ya alcanza para divertirla.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function pointFromEvent(
  event: PointerEvent<SVGSVGElement>,
  element: SVGSVGElement | null
): DrawingPoint | null {
  if (!element) {
    return null;
  }

  const ctm = element.getScreenCTM();
  if (!ctm) {
    return null;
  }

  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
  return { x: point.x, y: point.y };
}

function colorName(color: string) {
  switch (color) {
    case "#ff7ba5":
      return "rosa";
    case "#ffb347":
      return "naranja";
    case "#ffd93d":
      return "amarillo";
    case "#6ed96e":
      return "verde";
    case "#5bc0ff":
      return "celeste";
    case "#9b7bff":
      return "violeta";
    default:
      return "marron";
  }
}
