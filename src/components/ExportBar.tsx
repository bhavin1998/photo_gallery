"use client";

import { useCollageStore } from "@/store/useCollageStore";
import type { ExportFormat } from "@/lib/types";
import { DownloadIcon } from "./icons";

interface ExportBarProps {
  onExport: () => void;
  busy: boolean;
  disabled: boolean;
}

const FORMATS: ExportFormat[] = ["png", "jpeg"];

export default function ExportBar({ onExport, busy, disabled }: ExportBarProps) {
  const format = useCollageStore((s) => s.exportFormat);
  const setFormat = useCollageStore((s) => s.setExportFormat);
  const quality = useCollageStore((s) => s.exportQuality);
  const setQuality = useCollageStore((s) => s.setExportQuality);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        {FORMATS.map((f) => (
          <button
            key={f}
            onClick={() => setFormat(f)}
            className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold uppercase transition ${
              format === f
                ? "border-indigo-500 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40"
                : "border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <label
        className={`flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300 ${
          format === "png" ? "opacity-40" : ""
        }`}
      >
        <span className="w-14">Quality</span>
        <input
          type="range"
          min={0.3}
          max={1}
          step={0.01}
          value={quality}
          disabled={format === "png"}
          onChange={(e) => setQuality(Number(e.target.value))}
          className="flex-1 accent-indigo-600"
        />
        <span className="w-9 text-right tabular-nums">
          {Math.round(quality * 100)}%
        </span>
      </label>

      <button
        onClick={onExport}
        disabled={disabled || busy}
        className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <DownloadIcon className="h-4 w-4" />
        {busy ? "Rendering…" : "Download collage"}
      </button>
      {format === "png" && (
        <p className="text-[11px] text-zinc-400">
          PNG is lossless — quality applies to JPEG only.
        </p>
      )}
    </div>
  );
}
