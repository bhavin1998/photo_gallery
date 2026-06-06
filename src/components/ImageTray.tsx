"use client";

import { useDraggable } from "@dnd-kit/core";
import { useCollageStore } from "@/store/useCollageStore";
import { MAX_IMAGES, MIN_IMAGES, type UploadedImage } from "@/lib/types";
import { TrashIcon } from "./icons";

function TrayItem({ image, index }: { image: UploadedImage; index: number }) {
  const removeImage = useCollageStore((s) => s.removeImage);
  const selectIndex = useCollageStore((s) => s.selectIndex);
  const selected = useCollageStore((s) => s.selectedIndex === index);

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `tray:${index}`,
    data: { type: "tray", index },
  });

  return (
    <div
      onClick={() => selectIndex(index)}
      className={`group relative aspect-square overflow-hidden rounded-lg border ${
        selected
          ? "border-indigo-500 ring-1 ring-indigo-500"
          : "border-zinc-200 dark:border-zinc-700"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- in-memory data URL */}
      <img
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        src={image.src}
        alt={image.name}
        draggable={false}
        className={`h-full w-full cursor-grab touch-none object-cover transition active:cursor-grabbing ${
          isDragging ? "opacity-40" : ""
        }`}
      />
      <span className="pointer-events-none absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
        {index + 1}
      </span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          removeImage(index);
        }}
        className="absolute right-1 top-1 rounded-md bg-black/60 p-1 text-white opacity-0 transition group-hover:opacity-100 hover:bg-red-600"
        aria-label={`Remove ${image.name}`}
      >
        <TrashIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export default function ImageTray() {
  const images = useCollageStore((s) => s.images);

  const status =
    images.length === 0
      ? `Add ${MIN_IMAGES}–${MAX_IMAGES} images`
      : images.length < MIN_IMAGES
        ? `${images.length}/${MAX_IMAGES} — need ${MIN_IMAGES - images.length} more`
        : images.length >= MAX_IMAGES
          ? `${images.length}/${MAX_IMAGES} — maximum reached`
          : `${images.length}/${MAX_IMAGES} images`;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
        {status}
      </p>
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((img, i) => (
            <TrayItem key={img.id} image={img} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
