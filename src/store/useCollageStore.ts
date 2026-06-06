import { create } from "zustand";
import type {
  CellTransform,
  CollageLayout,
  ExportFormat,
  UploadedImage,
} from "@/lib/types";
import { DEFAULT_TRANSFORM, MAX_IMAGES } from "@/lib/types";
import { getLayoutById, layoutsForCount } from "@/lib/layouts";

interface CollageState {
  images: UploadedImage[];
  /** Chosen layout id; may not match the current count until reconciled. */
  layoutId: string | null;
  /** One transform per image, index-aligned with `images`. */
  transforms: CellTransform[];
  selectedIndex: number | null;

  // Canvas styling
  gap: number;
  padding: number;
  borderRadius: number;
  background: string;

  // Export settings
  exportFormat: ExportFormat;
  exportQuality: number;

  // Derived
  currentLayout: () => CollageLayout | null;

  // Actions
  addImages: (images: UploadedImage[]) => number; // returns # actually added
  removeImage: (index: number) => void;
  setLayout: (id: string) => void;
  selectIndex: (index: number | null) => void;
  swap: (a: number, b: number) => void;
  updateTransform: (index: number, patch: Partial<CellTransform>) => void;
  resetTransform: (index: number) => void;
  replaceImage: (index: number, image: UploadedImage) => void;

  setGap: (v: number) => void;
  setPadding: (v: number) => void;
  setBorderRadius: (v: number) => void;
  setBackground: (v: string) => void;
  setExportFormat: (v: ExportFormat) => void;
  setExportQuality: (v: number) => void;
}

/** Pick a layout for `count`, keeping `preferId` if it still fits. */
function layoutForCount(count: number, preferId: string | null): string | null {
  const options = layoutsForCount(count);
  if (options.length === 0) return null;
  if (preferId && options.some((l) => l.id === preferId)) return preferId;
  return options[0].id;
}

export const useCollageStore = create<CollageState>((set, get) => ({
  images: [],
  layoutId: null,
  transforms: [],
  selectedIndex: null,

  gap: 8,
  padding: 16,
  borderRadius: 12,
  background: "#ffffff",

  exportFormat: "png",
  exportQuality: 0.92,

  currentLayout: () => {
    const { images, layoutId } = get();
    const resolvedId = layoutForCount(images.length, layoutId);
    return resolvedId ? getLayoutById(resolvedId) ?? null : null;
  },

  addImages: (incoming) => {
    const { images, transforms, layoutId } = get();
    const room = MAX_IMAGES - images.length;
    if (room <= 0) return 0;
    const toAdd = incoming.slice(0, room);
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

  setLayout: (id) => set({ layoutId: id }),

  selectIndex: (index) => set({ selectedIndex: index }),

  swap: (a, b) => {
    if (a === b) return;
    const { images, transforms } = get();
    if (!images[a] || !images[b]) return;
    const nextImages = [...images];
    const nextTransforms = [...transforms];
    [nextImages[a], nextImages[b]] = [nextImages[b], nextImages[a]];
    [nextTransforms[a], nextTransforms[b]] = [
      nextTransforms[b],
      nextTransforms[a],
    ];
    set({ images: nextImages, transforms: nextTransforms });
  },

  updateTransform: (index, patch) =>
    set((s) => ({
      transforms: s.transforms.map((t, i) =>
        i === index ? { ...t, ...patch } : t
      ),
    })),

  resetTransform: (index) =>
    set((s) => ({
      transforms: s.transforms.map((t, i) =>
        i === index ? { ...DEFAULT_TRANSFORM } : t
      ),
    })),

  replaceImage: (index, image) =>
    set((s) => ({
      images: s.images.map((img, i) => (i === index ? image : img)),
      transforms: s.transforms.map((t, i) =>
        i === index ? { ...DEFAULT_TRANSFORM } : t
      ),
    })),

  setGap: (gap) => set({ gap }),
  setPadding: (padding) => set({ padding }),
  setBorderRadius: (borderRadius) => set({ borderRadius }),
  setBackground: (background) => set({ background }),
  setExportFormat: (exportFormat) => set({ exportFormat }),
  setExportQuality: (exportQuality) => set({ exportQuality }),
}));
