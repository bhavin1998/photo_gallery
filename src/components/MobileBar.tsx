"use client";

import { useState } from "react";
import UploadZone from "./UploadZone";
import ImageTray from "./ImageTray";
import LayoutPicker from "./LayoutPicker";
import CellToolbar from "./CellToolbar";
import StyleControls from "./StyleControls";
import ExportBar from "./ExportBar";
import {
  CloseIcon,
  CropIcon,
  DownloadIcon,
  GridIcon,
  SlidersIcon,
  UploadIcon,
} from "./icons";

type PanelId = "add" | "collage" | "adjust" | "style" | "export";

interface MobileBarProps {
  onExport: () => void;
  busy: boolean;
  canExport: boolean;
}

const TABS: {
  id: PanelId;
  label: string;
  title: string;
  icon: (p: { className?: string }) => React.ReactNode;
}[] = [
  { id: "add", label: "Add more", title: "Add images", icon: (p) => <UploadIcon {...p} /> },
  { id: "collage", label: "Collage", title: "Pick a collage", icon: (p) => <GridIcon {...p} /> },
  { id: "adjust", label: "Adjust", title: "Adjust image", icon: (p) => <CropIcon {...p} /> },
  { id: "style", label: "Style", title: "Style", icon: (p) => <SlidersIcon {...p} /> },
  { id: "export", label: "Export", title: "Export", icon: (p) => <DownloadIcon {...p} /> },
];

export default function MobileBar({ onExport, busy, canExport }: MobileBarProps) {
  // Open the "Add" panel first so the upload control shows on initial load.
  const [active, setActive] = useState<PanelId | null>("add");

  const current = TABS.find((t) => t.id === active);

  return (
    <div className="lg:hidden">
      {/* Bottom sheet for the active panel */}
      {active && current && (
        <>
          <button
            aria-label="Close panel"
            onClick={() => setActive(null)}
            className="fixed inset-0 z-30 bg-black/40"
          />
          <div className="fixed inset-x-0 bottom-16 z-40 max-h-[60vh] overflow-y-auto rounded-t-2xl border-t border-zinc-200 bg-white p-4 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                {current.title}
              </h3>
              <button
                onClick={() => setActive(null)}
                aria-label="Close"
                className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            {active === "add" && (
              <div className="flex flex-col gap-3">
                <UploadZone />
                <ImageTray />
              </div>
            )}
            {active === "collage" && <LayoutPicker />}
            {active === "adjust" && <CellToolbar />}
            {active === "style" && <StyleControls />}
            {active === "export" && (
              <ExportBar onExport={onExport} busy={busy} disabled={!canExport} />
            )}
          </div>
        </>
      )}

      {/* Sticky bottom nav menu */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        {TABS.map((tab) => {
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActive(isActive ? null : tab.id)}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition ${
                isActive
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-500 dark:text-zinc-400"
              }`}
            >
              {tab.icon({ className: "h-5 w-5" })}
              {tab.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
