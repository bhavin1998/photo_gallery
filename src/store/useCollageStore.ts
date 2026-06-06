import { create } from "zustand";
import type {
  CellTransform,
  CollageLayout,
  ExportFormat,
  UploadedImage,
} from "@/lib/types";
import { DEFAULT_TRANSFORM, MAX_IMAGES } from "@/lib/types";
import { getLayoutById, layoutsForCount } from "@/lib/layouts";

/** Which mobile bottom-sheet panel is open (null = closed). */
export type MobilePanel = "add" | "collage" | "adjust" | "style" | "export";

/** How many undo/redo steps to keep. */
const HISTORY_LIMIT = 8;

const DEFAULT_STYLE = {
  gap: 8,
  padding: 16,
  borderRadius: 12,
  background: "#ffffff",
};

/** The slice of state that undo/redo restores. UI-only bits are excluded. */
interface Snapshot {
  images: UploadedImage[];
  transforms: CellTransform[];
  layoutId: string | null;
  selectedIndex: number | null;
  gap: number;
  padding: number;
  borderRadius: number;
  background: string;
}

interface CollageState extends Snapshot {
  // Export settings (not part of undo history)
  exportFormat: ExportFormat;
  exportQuality: number;

  // Mobile UI (not part of undo history)
  mobilePanel: MobilePanel | null;

  // Undo/redo
  past: Snapshot[];
  future: Snapshot[];
  /** Tag of the last recorded step, used to coalesce slider drags. */
  _tag: string | null;

  // Derived
  currentLayout: () => CollageLayout | null;

  // History
  undo: () => void;
  redo: () => void;
  resetAll: () => void;

  // Actions
  addImages: (images: UploadedImage[]) => number; // returns # actually added
  removeImage: (index: number) => void;
  setLayout: (id: string) => void;
  selectIndex: (index: number | null) => void;
  swap: (a: number, b: number) => void;
  updateTransform: (index: number, patch: Partial<CellTransform>, tag?: string) => void;
  resetTransform: (index: number) => void;
  replaceImage: (index: number, image: UploadedImage) => void;

  setGap: (v: number) => void;
  setPadding: (v: number) => void;
  setBorderRadius: (v: number) => void;
  setBackground: (v: string) => void;
  setExportFormat: (v: ExportFormat) => void;
  setExportQuality: (v: number) => void;
  setMobilePanel: (v: MobilePanel | null) => void;
}

/** Pick a layout for `count`, keeping `preferId` if it still fits. */
function layoutForCount(count: number, preferId: string | null): string | null {
  const options = layoutsForCount(count);
  if (options.length === 0) return null;
  if (preferId && options.some((l) => l.id === preferId)) return preferId;
  return options[0].id;
}

function snapshot(s: Snapshot): Snapshot {
  return {
    images: s.images,
    transforms: s.transforms,
    layoutId: s.layoutId,
    selectedIndex: s.selectedIndex,
    gap: s.gap,
    padding: s.padding,
    borderRadius: s.borderRadius,
    background: s.background,
  };
}

export const useCollageStore = create<CollageState>((set, get) => {
  /**
   * Capture the current state into the undo stack before a mutation.
   * Pass `tag` for continuous edits (slider drags) so a whole drag collapses
   * into a single undo step instead of one step per pixel.
   */
  function record(tag?: string) {
    const s = get();
    if (tag && tag === s._tag) return; // same drag in progress — already recorded
    const past = [...s.past, snapshot(s)].slice(-HISTORY_LIMIT);
    set({ past, future: [], _tag: tag ?? null });
  }

  return {
    ...DEFAULT_STYLE,
    images: [],
    layoutId: null,
    transforms: [],
    selectedIndex: null,

    exportFormat: "png",
    exportQuality: 0.92,

    mobilePanel: "add",

    past: [],
    future: [],
    _tag: null,

    currentLayout: () => {
      const { images, layoutId } = get();
      const resolvedId = layoutForCount(images.length, layoutId);
      return resolvedId ? getLayoutById(resolvedId) ?? null : null;
    },

    undo: () => {
      const s = get();
      if (s.past.length === 0) return;
      const previous = s.past[s.past.length - 1];
      set({
        ...previous,
        past: s.past.slice(0, -1),
        future: [snapshot(s), ...s.future].slice(0, HISTORY_LIMIT),
        _tag: null,
      });
    },

    redo: () => {
      const s = get();
      if (s.future.length === 0) return;
      const next = s.future[0];
      set({
        ...next,
        past: [...s.past, snapshot(s)].slice(-HISTORY_LIMIT),
        future: s.future.slice(1),
        _tag: null,
      });
    },

    resetAll: () => {
      record();
      set({
        ...DEFAULT_STYLE,
        images: [],
        transforms: [],
        layoutId: null,
        selectedIndex: null,
      });
    },

    addImages: (incoming) => {
      const { images, transforms, layoutId } = get();
      const room = MAX_IMAGES - images.length;
      if (room <= 0) return 0;
      const toAdd = incoming.slice(0, room);
      record();
      const nextImages = [...images, ...toAdd];
      const nextTransforms = [
        ...transforms,
        ...toAdd.map(() => ({ ...DEFAULT_TRANSFORM })),
      ];
      set({
        images: nextImages,
        transforms: nextTransforms,
        layoutId: layoutForCount(nextImages.length, layoutId),
      });
      return toAdd.length;
    },

    removeImage: (index) => {
      const { images, transforms, layoutId, selectedIndex } = get();
      record();
      const nextImages = images.filter((_, i) => i !== index);
      const nextTransforms = transforms.filter((_, i) => i !== index);
      set({
        images: nextImages,
        transforms: nextTransforms,
        layoutId: layoutForCount(nextImages.length, layoutId),
        selectedIndex:
          selectedIndex === null
            ? null
            : selectedIndex === index
              ? null
              : selectedIndex > index
                ? selectedIndex - 1
                : selectedIndex,
      });
    },

    setLayout: (id) => {
      record();
      set({ layoutId: id });
    },

    selectIndex: (index) => set({ selectedIndex: index }),

    swap: (a, b) => {
      if (a === b) return;
      const { images, transforms } = get();
      if (!images[a] || !images[b]) return;
      record();
      const nextImages = [...images];
      const nextTransforms = [...transforms];
      [nextImages[a], nextImages[b]] = [nextImages[b], nextImages[a]];
      [nextTransforms[a], nextTransforms[b]] = [
        nextTransforms[b],
        nextTransforms[a],
      ];
      set({ images: nextImages, transforms: nextTransforms });
    },

    updateTransform: (index, patch, tag) => {
      record(tag ? `transform:${index}:${tag}` : undefined);
      set((s) => ({
        transforms: s.transforms.map((t, i) =>
          i === index ? { ...t, ...patch } : t
        ),
      }));
    },

    resetTransform: (index) => {
      record();
      set((s) => ({
        transforms: s.transforms.map((t, i) =>
          i === index ? { ...DEFAULT_TRANSFORM } : t
        ),
      }));
    },

    replaceImage: (index, image) => {
      record();
      set((s) => ({
        images: s.images.map((img, i) => (i === index ? image : img)),
        transforms: s.transforms.map((t, i) =>
          i === index ? { ...DEFAULT_TRANSFORM } : t
        ),
      }));
    },

    setGap: (gap) => {
      record("gap");
      set({ gap });
    },
    setPadding: (padding) => {
      record("padding");
      set({ padding });
    },
    setBorderRadius: (borderRadius) => {
      record("radius");
      set({ borderRadius });
    },
    setBackground: (background) => {
      record("background");
      set({ background });
    },
    setExportFormat: (exportFormat) => set({ exportFormat }),
    setExportQuality: (exportQuality) => set({ exportQuality }),
    setMobilePanel: (mobilePanel) => set({ mobilePanel }),
  };
});
