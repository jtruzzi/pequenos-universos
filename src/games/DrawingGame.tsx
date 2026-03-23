import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { StatCard } from "../components/StatCard";
import { TopBar } from "../components/TopBar";
import { useAudio } from "../audio/useAudio";
import type { DrawingPoint, DrawingStamp, DrawingStroke, FamilyMode } from "../types";

const palette = ["#ff7ba5", "#ffb347", "#ffd93d", "#6ed96e", "#5bc0ff", "#9b7bff", "#7a4a27"];
const brushSizes = [10, 18, 28];
const stampPalette = ["⭐", "❤️", "🌸", "🐱", "🐶", "🦋", "🌈", "🎵"];

export function DrawingGame({
  familyMode,
  onHome
}: {
  familyMode: FamilyMode;
  onHome: () => void;
}) {
  const audio = useAudio();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [strokes, setStrokes] = useState<DrawingStroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<DrawingStroke | null>(null);
  const [selectedColor, setSelectedColor] = useState(palette[0]);
  const [selectedSize, setSelectedSize] = useState(familyMode === "3-5" ? 18 : 10);
  const [stamps, setStamps] = useState<DrawingStamp[]>([]);
  const [toolMode, setToolMode] = useState<"brush" | "stamp">("brush");
  const [selectedStamp, setSelectedStamp] = useState("⭐");
  const [bgTemplate, setBgTemplate] = useState<"blank" | "dots" | "stripes">("blank");

  useEffect(() => {
    audio.playMusic("creative");
  }, []);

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

    audio.play("whoosh");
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

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (toolMode === "stamp") {
      const point = pointFromEvent(event, svgRef.current);
      if (point) {
        audio.play("pop");
        setStamps((current) => [
          ...current,
          {
            id: Date.now() + Math.random(),
            emoji: selectedStamp,
            x: point.x,
            y: point.y,
            size: selectedSize + 16
          }
        ]);
      }
      return;
    }
    beginStroke(event);
  };

  return (
    <section className="play-screen drawing-screen">
      <TopBar
        title="Mesa de Dibujo"
        subtitle="Elegí un color y dibuja con el dedo en la hoja"
        onHome={onHome}
        muted={audio.muted}
        onToggleMute={audio.toggleMute}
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
                setStamps([]);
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
              onPointerDown={handlePointerDown}
              onPointerMove={moveStroke}
              onPointerUp={endStroke}
              onPointerCancel={endStroke}
            >
              <rect x="0" y="0" width="1000" height="620" rx="36" className="drawing-paper" />

              {bgTemplate === "dots" ? (
                <>
                  <defs>
                    <pattern id="dot-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <circle cx="20" cy="20" r="2" fill="rgba(0,0,0,0.08)" />
                    </pattern>
                  </defs>
                  <rect x="0" y="0" width="1000" height="620" rx="36" fill="url(#dot-grid)" />
                </>
              ) : null}

              {bgTemplate === "stripes" ? (
                <>
                  <defs>
                    <linearGradient id="rainbow-stripe" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="rgba(255,123,165,0.2)" />
                      <stop offset="50%" stopColor="rgba(255,217,61,0.2)" />
                      <stop offset="100%" stopColor="rgba(91,192,255,0.2)" />
                    </linearGradient>
                  </defs>
                  <rect x="0" y="0" width="1000" height="620" rx="36" fill="url(#rainbow-stripe)" />
                </>
              ) : null}

              {stamps.map((stamp) => (
                <text
                  key={stamp.id}
                  x={stamp.x}
                  y={stamp.y}
                  fontSize={stamp.size}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {stamp.emoji}
                </text>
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
              <small>Herramienta</small>
              <div className="brush-sizes">
                <button
                  className={`brush-dot ${toolMode === "brush" ? "active" : ""}`}
                  onClick={() => setToolMode("brush")}
                >
                  <span>🖌️</span>
                </button>
                <button
                  className={`brush-dot ${toolMode === "stamp" ? "active" : ""}`}
                  onClick={() => setToolMode("stamp")}
                >
                  <span>⭐</span>
                </button>
              </div>
            </div>

            {toolMode === "stamp" ? (
              <div className="tool-group">
                <small>Sellos</small>
                <div className="color-palette">
                  {stampPalette.map((emoji) => (
                    <button
                      key={emoji}
                      className={`color-dot ${selectedStamp === emoji ? "active" : ""}`}
                      onClick={() => setSelectedStamp(emoji)}
                      aria-label="Elegir sello"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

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

            <div className="tool-group">
              <small>Fondo</small>
              <div className="brush-sizes">
                <button
                  className={`brush-dot ${bgTemplate === "blank" ? "active" : ""}`}
                  onClick={() => setBgTemplate("blank")}
                >
                  <span style={{ width: 18, height: 18, background: "#fff", borderRadius: 4, display: "inline-block" }} />
                </button>
                <button
                  className={`brush-dot ${bgTemplate === "dots" ? "active" : ""}`}
                  onClick={() => setBgTemplate("dots")}
                >
                  <span>·····</span>
                </button>
                <button
                  className={`brush-dot ${bgTemplate === "stripes" ? "active" : ""}`}
                  onClick={() => setBgTemplate("stripes")}
                >
                  <span>🌈</span>
                </button>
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
