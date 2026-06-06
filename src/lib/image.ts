import type { UploadedImage } from "./types";

let idCounter = 0;
function uid(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter}`;
}

/** Read a File into a data URL. */
function readAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error("read failed"));
    reader.readAsDataURL(file);
  });
}

/** Load an image element from a src and resolve once dimensions are known. */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = src;
  });
}

/**
 * Convert dropped/selected files into UploadedImage records.
 * Non-image files are skipped. All data stays in-memory (data URLs).
 */
export async function filesToImages(files: File[]): Promise<UploadedImage[]> {
  const imageFiles = files.filter((f) => f.type.startsWith("image/"));
  const results = await Promise.all(
    imageFiles.map(async (file) => {
      const src = await readAsDataURL(file);
      const el = await loadImage(src);
      return {
        id: uid("img"),
        src,
        name: file.name,
        width: el.naturalWidth,
        height: el.naturalHeight,
      } satisfies UploadedImage;
    })
  );
  return results;
}

export { uid };
