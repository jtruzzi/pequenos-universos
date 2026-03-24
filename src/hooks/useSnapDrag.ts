import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { SnapPiece } from "../types";

type SnapDragConfig = {
  pieces: SnapPiece[];
  setPieces: (updater: (current: SnapPiece[]) => SnapPiece[]) => void;
  snapRadius?: number;
  glowRadius?: number;
  onSnap?: (pieceId: string) => void;
  boardClamp?: { width: number; height: number; pieceSize: number };
};

export type SnapDragResult = {
  activeDragId: string | null;
  glowingTargetIds: Set<string>;
  handlers: {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>, piece: SnapPiece) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => void;
  };
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function useSnapDrag({
  pieces,
  setPieces,
  snapRadius = 35,
  glowRadius = 60,
  onSnap,
  boardClamp
}: SnapDragConfig): SnapDragResult {
  const pointerIdRef = useRef<number | null>(null);
  const dragIdRef = useRef<string | null>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [glowingTargetIds, setGlowingTargetIds] = useState<Set<string>>(new Set());

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>, piece: SnapPiece) => {
      if (piece.matched) return;
      const rect = e.currentTarget.getBoundingClientRect();
      pointerIdRef.current = e.pointerId;
      dragIdRef.current = piece.id;
      offsetRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      setActiveDragId(piece.id);
      // Don't setPointerCapture on the piece button — pointer move/up handlers
      // are on the stage container, which needs to receive the events directly.
      e.preventDefault();
    },
    []
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (pointerIdRef.current !== e.pointerId || !dragIdRef.current) return;
      const boardRect = e.currentTarget.getBoundingClientRect();
      const rawX = e.clientX - boardRect.left - offsetRef.current.x;
      const rawY = e.clientY - boardRect.top - offsetRef.current.y;
      const maxX = boardClamp ? boardClamp.width - boardClamp.pieceSize : boardRect.width - 96;
      const maxY = boardClamp ? boardClamp.height - boardClamp.pieceSize : boardRect.height - 96;
      const nextX = clamp(rawX, 12, maxX);
      const nextY = clamp(rawY, 12, maxY);
      const currentDragId = dragIdRef.current;

      setPieces((current) =>
        current.map((p) =>
          p.id === currentDragId ? { ...p, x: nextX, y: nextY } : p
        )
      );

      const glowing = new Set<string>();
      for (const p of pieces) {
        const px = p.id === currentDragId ? nextX : p.x;
        const py = p.id === currentDragId ? nextY : p.y;
        if (!p.matched && Math.abs(px - p.targetX) < glowRadius && Math.abs(py - p.targetY) < glowRadius) {
          glowing.add(p.id);
        }
      }
      setGlowingTargetIds(glowing);
    },
    [pieces, setPieces, glowRadius, boardClamp]
  );

  const onPointerUp = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (pointerIdRef.current !== e.pointerId || !dragIdRef.current) return;
      const currentId = dragIdRef.current;

      setPieces((current) =>
        current.map((p) => {
          if (p.id !== currentId) return p;
          const near =
            Math.abs(p.x - p.targetX) < snapRadius &&
            Math.abs(p.y - p.targetY) < snapRadius;
          if (near) {
            onSnap?.(p.id);
            return { ...p, x: p.targetX, y: p.targetY, matched: true };
          }
          return p;
        })
      );

      pointerIdRef.current = null;
      dragIdRef.current = null;
      setActiveDragId(null);
      setGlowingTargetIds(new Set());
    },
    [setPieces, snapRadius, onSnap]
  );

  const onPointerCancel = onPointerUp;

  return {
    activeDragId,
    glowingTargetIds,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel }
  };
}
