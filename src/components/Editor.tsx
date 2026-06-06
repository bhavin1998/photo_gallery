"use client";

import { useCallback, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useCollageStore } from "@/store/useCollageStore";
import { MIN_IMAGES } from "@/lib/types";
import { nodeToDataURL, downloadDataURL } from "@/lib/export";
import UploadZone from "./UploadZone";
import ImageTray from "./ImageTray";
import LayoutPicker from "./LayoutPicker";
import CollageCanvas from "./CollageCanvas";
import CellToolbar from "./CellToolbar";
import ExportBar from "./ExportBar";
import StyleControls from "./StyleControls";
import MobileBar from "./MobileBar";
import { GridIcon, UndoIcon, RedoIcon, ResetIcon } from "./icons";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
        {title}
      </h3>
      {children}
    </section>
  );
}

function HeaderBtn({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
    >
      {children}
    </button>
  );
}

export default function Editor() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [activeSrc, setActiveSrc] = useState<string | null>(null);

  const images = useCollageStore((s) => s.images);
  const swap = useCollageStore((s) => s.swap);
  const exportFormat = useCollageStore((s) => s.exportFormat);
  const exportQuality = useCollageStore((s) => s.exportQuality);
  const background = useCollageStore((s) => s.background);

  const undo = useCollageStore((s) => s.undo);
  const redo = useCollageStore((s) => s.redo);
  const resetAll = useCollageStore((s) => s.resetAll);
  const canUndo = useCollageStore((s) => s.past.length > 0);
  const canRedo = useCollageStore((s) => s.future.length > 0);
  const canReset = useCollageStore((s) => s.images.length > 0);
  const mobilePanel = useCollageStore((s) => s.mobilePanel);

  const handleReset = useCallback(() => {
    if (canReset && confirm("Reset everything? This clears all images and adjustments.")) {
      resetAll();
    }
  }, [canReset, resetAll]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const onDragStart = useCallback(
    (e: DragStartEvent) => {
      const index = e.active.data.current?.index as number | undefined;
      if (index != null) setActiveSrc(images[index]?.src ?? null);
    },
    [images]
  );

  const onDragEnd = useCallback(
    (e: DragEndEvent) => {
      setActiveSrc(null);
      const from = e.active.data.current?.index as number | undefined;
      const over = e.over?.data.current;
      if (from == null || !over || over.type !== "cell-drop") return;
      swap(from, over.index as number);
    },
    [swap]
  );

  const canExport = images.length >= MIN_IMAGES;

  const handleExport = useCallback(async () => {
    const node = canvasRef.current;
    if (!node) return;
    setBusy(true);
    setExporting(true);
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    try {
      const dataUrl = await nodeToDataURL(node, {
        format: exportFormat,
        quality: exportQuality,
        pixelRatio: 2,
        backgroundColor: exportFormat === "jpeg" ? background : undefined,
      });
      downloadDataURL(dataUrl, `collage-${Date.now()}.${exportFormat}`);
    } catch (err) {
      console.error("Export failed", err);
      alert("Export failed. Please try again.");
    } finally {
      setExporting(false);
      setBusy(false);
    }
  }, [exportFormat, exportQuality, background]);

  return (
    <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
        <header className="flex items-center gap-2 border-b border-zinc-200 bg-white px-5 py-3 dark:border-zinc-800 dark:bg-zinc-900">
          <GridIcon className="h-6 w-6 text-indigo-600" />
          <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Collage Studio
          </h1>
          <span className="ml-2 hidden text-xs text-zinc-400 sm:inline">
            Pick 2–6 images · the layout adapts to how many you add · nothing is
            uploaded.
          </span>

          <div className="ml-auto flex items-center gap-1">
            <HeaderBtn label="Undo" onClick={undo} disabled={!canUndo}>
              <UndoIcon className="h-4 w-4" />
            </HeaderBtn>
            <HeaderBtn label="Redo" onClick={redo} disabled={!canRedo}>
              <RedoIcon className="h-4 w-4" />
            </HeaderBtn>
            <HeaderBtn label="Reset" onClick={handleReset} disabled={!canReset}>
              <ResetIcon className="h-4 w-4" />
              <span className="hidden text-xs font-medium sm:inline">Reset</span>
            </HeaderBtn>
          </div>
        </header>

        <div className="flex flex-1 flex-col lg:flex-row">
          <aside className="hidden w-full shrink-0 flex-col gap-6 border-b border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 lg:flex lg:w-80 lg:overflow-y-auto lg:border-b-0 lg:border-r">
            <Section title="Upload">
              <UploadZone />
              <ImageTray />
            </Section>

            <Section title="Layout">
              <LayoutPicker />
            </Section>

            <Section title="Adjust image">
              <CellToolbar />
            </Section>

            <Section title="Style">
              <StyleControls />
            </Section>

            <Section title="Export">
              <ExportBar onExport={handleExport} busy={busy} disabled={!canExport} />
            </Section>
          </aside>

          <main
            className={`flex flex-1 items-center justify-center p-4 sm:px-8 sm:pt-8 lg:pb-8 ${
              mobilePanel ? "pb-[58vh]" : "pb-24"
            }`}
          >
            <div className="w-full max-w-3xl">
              <CollageCanvas ref={canvasRef} exporting={exporting} />
              <p className="mt-3 hidden text-center text-xs text-zinc-400 lg:block">
                Images fill their slot by default — switch to “Fit (no crop)”
                per image in the panel. Drag the move handle to swap · drag
                inside a slot to reposition · zoom &amp; rotate in the panel.
              </p>
            </div>
          </main>
        </div>
      </div>

      <MobileBar onExport={handleExport} busy={busy} canExport={canExport} />

      <DragOverlay>
        {activeSrc ? (
          // eslint-disable-next-line @next/next/no-img-element -- in-memory data URL
          <img
            src={activeSrc}
            alt=""
            className="h-20 w-20 rounded-lg object-cover shadow-2xl ring-2 ring-indigo-500"
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
