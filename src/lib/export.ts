import { toPng, toJpeg } from "html-to-image";
import type { ExportFormat } from "./types";

interface ExportOptions {
  format: ExportFormat;
  /** 0..1 — used for JPEG; PNG ignores it. */
  quality: number;
  /** Multiplier on the node's rendered size for higher-res output. */
  pixelRatio?: number;
  /** Background colour painted behind the collage (esp. for JPEG). */
  backgroundColor?: string;
}

/** Render a DOM node to an image data URL using html-to-image. */
export async function nodeToDataURL(
  node: HTMLElement,
  { format, quality, pixelRatio = 2, backgroundColor }: ExportOptions
): Promise<string> {
  const opts = {
    pixelRatio,
    quality,
    cacheBust: true,
    backgroundColor,
  };
  return format === "jpeg" ? toJpeg(node, opts) : toPng(node, opts);
}

/** Trigger a browser download for a data URL. */
export function downloadDataURL(dataUrl: string, filename: string): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
