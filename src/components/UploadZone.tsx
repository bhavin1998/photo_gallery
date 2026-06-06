"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { filesToImages } from "@/lib/image";
import { useCollageStore } from "@/store/useCollageStore";
import { MAX_IMAGES, MIN_IMAGES } from "@/lib/types";
import { UploadIcon } from "./icons";

export default function UploadZone() {
  const addImages = useCollageStore((s) => s.addImages);
  const count = useCollageStore((s) => s.images.length);
  const [loading, setLoading] = useState(false);

  const full = count >= MAX_IMAGES;

  const onDrop = useCallback(
    async (accepted: File[]) => {
      if (accepted.length === 0) return;
      setLoading(true);
      try {
        const images = await filesToImages(accepted);
        const added = addImages(images);
        if (added < images.length) {
          alert(
            `Only ${added} image(s) added — the maximum is ${MAX_IMAGES}.`
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [addImages]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: true,
    disabled: full,
  });

  return (
    <div
      {...getRootProps()}
      className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
        full
          ? "cursor-not-allowed border-zinc-200 opacity-60 dark:border-zinc-800"
          : isDragActive
            ? "cursor-pointer border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40"
            : "cursor-pointer border-zinc-300 hover:border-indigo-400 dark:border-zinc-700"
      }`}
    >
      <input {...getInputProps()} />
      <UploadIcon className="h-7 w-7 text-indigo-500" />
      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
        {loading
          ? "Loading images…"
          : full
            ? "Maximum reached"
            : isDragActive
              ? "Drop images here"
              : "Drag & drop images"}
      </p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        {full
          ? `Remove one to add another (max ${MAX_IMAGES})`
          : `or click to browse · ${MIN_IMAGES}–${MAX_IMAGES} images`}
      </p>
    </div>
  );
}
