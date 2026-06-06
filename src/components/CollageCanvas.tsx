"use client";

import { forwardRef } from "react";
import { useCollageStore } from "@/store/useCollageStore";
import { MIN_IMAGES } from "@/lib/types";
import { renderLayout } from "./LayoutTree";
import CollageCell from "./CollageCell";
import { ImageIcon } from "./icons";

interface CollageCanvasProps {
  /** Hide editing chrome (selection rings, handles) during export. */
  exporting?: boolean;
}

const CollageCanvas = forwardRef<HTMLDivElement, CollageCanvasProps>(
  function CollageCanvas({ exporting = false }, ref) {
    const images = useCollageStore((s) => s.images);
    const transforms = useCollageStore((s) => s.transforms);
    const layout = useCollageStore((s) => s.currentLayout());
    const selectedIndex = useCollageStore((s) => s.selectedIndex);
    const selectIndex = useCollageStore((s) => s.selectIndex);
    const gap = useCollageStore((s) => s.gap);
    const padding = useCollageStore((s) => s.padding);
    const borderRadius = useCollageStore((s) => s.borderRadius);
    const background = useCollageStore((s) => s.background);

    if (!layout || images.length < MIN_IMAGES) {
      return (
        <div className="flex aspect-[4/3] w-full max-w-3xl flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-zinc-300 bg-white text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900">
          <ImageIcon className="h-10 w-10" />
          <p className="text-sm font-medium">
            Upload {MIN_IMAGES}–6 images to build a collage
          </p>
          <p className="text-xs">
            {images.length === 0
              ? "No images yet"
              : `${images.length} image — add ${MIN_IMAGES - images.length} more`}
          </p>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        style={{ background, padding, display: "flex" }}
        className="aspect-[4/3] w-full max-w-3xl"
      >
        {renderLayout(layout.root, {
          gap,
          radius: borderRadius,
          renderLeaf: (i) => {
            const image = images[i];
            const transform = transforms[i];
            if (!image || !transform) return null;
            return (
              <CollageCell
                image={image}
                transform={transform}
                index={i}
                selected={!exporting && i === selectedIndex}
                exporting={exporting}
                onSelect={() => selectIndex(i)}
              />
            );
          },
        })}
      </div>
    );
  }
);

export default CollageCanvas;
