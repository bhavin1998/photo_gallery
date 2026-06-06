"use client";

import { useRef } from "react";
import { useCollageStore } from "@/store/useCollageStore";
import { filesToImages } from "@/lib/image";
import {
  ReplaceIcon,
  ResetIcon,
  RotateIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "./icons";

const ZOOM_MIN = 1;
const ZOOM_MAX = 4;

function Btn({
  onClick,
  title,
  children,
}: {
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
    >
      {children}
    </button>
  );
}

export default function CellToolbar() {
  const fileRef = useRef<HTMLInputElement>(null);
  const index = useCollageStore((s) => s.selectedIndex);
  const transform = useCollageStore((s) =>
    s.selectedIndex !== null ? s.transforms[s.selectedIndex] ?? null : null
  );
  const updateTransform = useCollageStore((s) => s.updateTransform);
  const resetTransform = useCollageStore((s) => s.resetTransform);
  const replaceImage = useCollageStore((s) => s.replaceImage);

  if (index === null || !transform) {
    return (
      <p className="px-1 py-3 text-center text-xs text-zinc-400">
        Select an image (in the collage or tray) to adjust it.
      </p>
    );
  }

  const t = transform;
  const clampZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));

  const handleReplace = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const [img] = await filesToImages(Array.from(files));
    if (img) replaceImage(index, img);
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Editing image <span className="font-semibold">#{index + 1}</span>
      </p>

      <div className="flex gap-2">
        {(["cover", "contain"] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => updateTransform(index, { fit: mode })}
            className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              t.fit === mode
                ? "border-indigo-500 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40"
                : "border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            }`}
          >
            {mode === "cover" ? "Fill slot" : "Fit (no crop)"}
          </button>
        ))}
      </div>

      <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
        <ZoomInIcon className="h-4 w-4 shrink-0" />
        <input
          type="range"
          min={ZOOM_MIN}
          max={ZOOM_MAX}
          step={0.01}
          value={t.zoom}
          onChange={(e) =>
            updateTransform(index, { zoom: Number(e.target.value) }, "zoom")
          }
          className="flex-1 accent-indigo-600"
        />
        <span className="w-8 text-right tabular-nums">{t.zoom.toFixed(1)}×</span>
      </label>

      <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
        <RotateIcon className="h-4 w-4 shrink-0" />
        <input
          type="range"
          min={0}
          max={360}
          step={1}
          value={t.rotation}
          onChange={(e) =>
            updateTransform(index, { rotation: Number(e.target.value) }, "rotation")
          }
          className="flex-1 accent-indigo-600"
        />
        <span className="w-8 text-right tabular-nums">{t.rotation}°</span>
      </label>

      <div className="grid grid-cols-3 gap-2">
        <Btn
          title="Zoom out"
          onClick={() =>
            updateTransform(index, { zoom: clampZoom(t.zoom - 0.2) })
          }
        >
          <ZoomOutIcon className="h-4 w-4" />
        </Btn>
        <Btn
          title="Zoom in"
          onClick={() =>
            updateTransform(index, { zoom: clampZoom(t.zoom + 0.2) })
          }
        >
          <ZoomInIcon className="h-4 w-4" />
        </Btn>
        <Btn
          title="Rotate 90°"
          onClick={() =>
            updateTransform(index, { rotation: (t.rotation + 90) % 360 })
          }
        >
          <RotateIcon className="h-4 w-4" />
        </Btn>
        <Btn title="Replace image" onClick={() => fileRef.current?.click()}>
          <ReplaceIcon className="h-4 w-4" />
        </Btn>
        <Btn title="Reset adjustments" onClick={() => resetTransform(index)}>
          <ResetIcon className="h-4 w-4" />
        </Btn>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleReplace(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
