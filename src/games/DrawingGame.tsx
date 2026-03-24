import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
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
  useEffect(() => {
    audio.playMusic("creative");
  }, []);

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

      <div className="drawing-toolbar">
        {palette.map((color) => (
          <button
            key={color}
            className={`drawing-tool-btn ${selectedColor === color && toolMode === "brush" ? "active" : ""}`}
            style={{ background: color }}
            onClick={() => { setSelectedColor(color); setToolMode("brush"); }}
            aria-label="Elegir color"
          />
        ))}
        <span className="drawing-tool-sep" />
        {brushSizes.map((size) => (
          <button
            key={size}
            className={`drawing-tool-btn brush-size-btn ${selectedSize === size && toolMode === "brush" ? "active" : ""}`}
            onClick={() => { setSelectedSize(size); setToolMode("brush"); }}
          >
            <span style={{ width: size, height: size, background: selectedColor, borderRadius: "50%" } as CSSProperties} />
          </button>
        ))}
        <span className="drawing-tool-sep" />
        {stampPalette.slice(0, 4).map((emoji) => (
          <button
            key={emoji}
            className={`drawing-tool-btn stamp-btn ${toolMode === "stamp" && selectedStamp === emoji ? "active" : ""}`}
            onClick={() => { setToolMode("stamp"); setSelectedStamp(emoji); }}
          >
            {emoji}
          </button>
        ))}
        <span className="drawing-tool-sep" />
        <button
          className="drawing-tool-btn clear-btn"
          onClick={() => { setStrokes([]); setCurrentStroke(null); setStamps([]); }}
        >
          🗑️
        </button>
      </div>

      <div className="drawing-canvas-shell" style={{ flex: 1 }}>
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

