"use client";

import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import type { CellTransform, UploadedImage } from "@/lib/types";
import { useCollageStore } from "@/store/useCollageStore";
import { MoveIcon } from "./icons";

interface CollageCellProps {
  image: UploadedImage;
  transform: CellTransform;
  index: number;
  selected: boolean;
  /** When true, hide all editing chrome so exports stay clean. */
  exporting: boolean;
  onSelect: () => void;
}

export default function CollageCell({
  image,
  transform,
  index,
  selected,
  exporting,
  onSelect,
}: CollageCellProps) {
  const updateTransform = useCollageStore((s) => s.updateTransform);
  const containerRef = useRef<HTMLDivElement>(null);
  const panState = useRef<{
    startX: number;
    startY: number;
    ox: number;
    oy: number;
  } | null>(null);

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `drop:${index}`,
    data: { type: "cell-drop", index },
  });

  const {
    setNodeRef: setDragRef,
    listeners,
    attributes,
    isDragging,
  } = useDraggable({
    id: `cellsrc:${index}`,
    data: { type: "cell", index },
  });

  // Pan the image within the slot via pointer drag.
  const onPointerDown = (e: ReactPointerEvent) => {
    onSelect();
    const el = containerRef.current;
    if (!el) return;
    panState.current = {
      startX: e.clientX,
      startY: e.clientY,
      ox: transform.offsetX,
      oy: transform.offsetY,
    };
    el.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const ps = panState.current;
    const el = containerRef.current;
    if (!ps || !el) return;
    const rect = el.getBoundingClientRect();
    const dx = ((e.clientX - ps.startX) / rect.width) * 100;
    const dy = ((e.clientY - ps.startY) / rect.height) * 100;
    updateTransform(index, { offsetX: ps.ox + dx, offsetY: ps.oy + dy });
  };

  const endPan = (e: ReactPointerEvent) => {
    if (panState.current) {
      containerRef.current?.releasePointerCapture(e.pointerId);
      panState.current = null;
    }
  };

  const { offsetX, offsetY, zoom, rotation } = transform;

  return (
    <div
      ref={setDropRef}
      onClick={onSelect}
      className="group/cell relative h-full w-full overflow-hidden"
      style={{ borderRadius: "inherit" }}
    >
      <div
        ref={containerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPan}
        onPointerCancel={endPan}
        className={`relative h-full w-full cursor-grab touch-none overflow-hidden active:cursor-grabbing ${
          selected && !exporting ? "ring-2 ring-inset ring-indigo-500" : ""
        } ${isOver && !exporting ? "ring-2 ring-inset ring-emerald-500" : ""}`}
        style={{ borderRadius: "inherit" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- in-memory data URL; html-to-image needs the raw element */}
        <img
          src={image.src}
          alt={image.name}
          draggable={false}
          className="pointer-events-none absolute left-1/2 top-1/2 h-full w-full select-none"
          style={{
            objectFit: transform.fit,
            transform: `translate(-50%, -50%) translate(${offsetX}%, ${offsetY}%) scale(${zoom}) rotate(${rotation}deg)`,
            opacity: isDragging ? 0.3 : 1,
          }}
        />

        {/* Drag-to-swap handle */}
        {!exporting && (
          <button
            ref={setDragRef}
            {...listeners}
            {...attributes}
            onClick={(e) => e.stopPropagation()}
            className="absolute left-1.5 top-1.5 z-10 cursor-grab rounded-md bg-black/55 p-1 text-white opacity-0 transition hover:bg-black/75 active:cursor-grabbing group-hover/cell:opacity-100"
            title="Drag to swap positions"
            aria-label="Drag to swap positions"
          >
            <MoveIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
