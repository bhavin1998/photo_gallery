"use client";

import { layoutsForCount } from "@/lib/layouts";
import type { CollageLayout } from "@/lib/types";
import { MIN_IMAGES } from "@/lib/types";
import { useCollageStore } from "@/store/useCollageStore";
import { renderLayout } from "./LayoutTree";

function LayoutThumb({ layout }: { layout: CollageLayout }) {
  return (
    <div className="flex h-12 w-12">
      {renderLayout(layout.root, {
        gap: 2,
        radius: 2,
        renderLeaf: () => <span className="block h-full w-full bg-current" />,
      })}
    </div>
  );
}

export default function LayoutPicker() {
  const count = useCollageStore((s) => s.images.length);
  const current = useCollageStore((s) => s.currentLayout());
  const setLayout = useCollageStore((s) => s.setLayout);

  if (count < MIN_IMAGES) {
    return (
      <p className="px-1 py-3 text-center text-xs text-zinc-400">
        Layouts appear once you upload at least {MIN_IMAGES} images.
      </p>
    );
  }

  const options = layoutsForCount(count);

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 lg:grid lg:max-h-72 lg:grid-cols-3 lg:overflow-x-visible lg:overflow-y-auto lg:pr-1">
      {options.map((l) => {
        const active = l.id === current?.id;
        return (
          <button
            key={l.id}
            onClick={() => setLayout(l.id)}
            title={l.name}
            className={`flex shrink-0 items-center justify-center rounded-xl border p-2 transition ${
              active
                ? "border-indigo-500 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40"
                : "border-zinc-200 text-zinc-300 hover:border-indigo-300 hover:text-indigo-400 dark:border-zinc-700"
            }`}
          >
            <LayoutThumb layout={l} />
          </button>
        );
      })}
    </div>
  );
}
