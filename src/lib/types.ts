// Core domain types for the collage maker. All data is client-side only.

/** An image uploaded by the user, held in browser memory for the session. */
export interface UploadedImage {
  id: string;
  /** Data URL (base64). Used so exports never hit CORS / taint issues. */
  src: string;
  name: string;
  width: number;
  height: number;
}

/**
 * Per-slot image adjustment.
 * `fit: "cover"` fills the whole slot (full width/height, may crop edges) —
 * this is the default so uploads look full-bleed. `fit: "contain"` shows the
 * whole image with no cropping.
 */
export interface CellTransform {
  fit: "cover" | "contain";
  /** Pan offset in percentage of slot size. */
  offsetX: number;
  offsetY: number;
  /** Scale factor. */
  zoom: number;
  /** Rotation in degrees. */
  rotation: number;
}

/**
 * A collage layout expressed as a binary/n-ary split tree. Leaves (`cell`) are
 * photo slots, filled in depth-first left-to-right order. Splits divide space
 * row- or column-wise using per-child flex `weights`.
 */
export type LayoutNode =
  | { type: "cell" }
  | {
      type: "split";
      dir: "row" | "col";
      weights: number[];
      children: LayoutNode[];
    };

export interface CollageLayout {
  id: string;
  name: string;
  photoCount: number;
  root: LayoutNode;
}

export type ExportFormat = "png" | "jpeg";

export const DEFAULT_TRANSFORM: CellTransform = {
  fit: "cover",
  offsetX: 0,
  offsetY: 0,
  zoom: 1,
  rotation: 0,
};

export const MIN_IMAGES = 2;
export const MAX_IMAGES = 6;
