/**
 * Converts a PDF into one compressed JPEG File per page, fully in the browser.
 * Requires:  npm i pdfjs-dist   (v4 or newer, Vite)
 */

export interface PdfToImagesOptions {
  /** Width (px) each page is rendered at; height follows the page's aspect ratio. */
  targetWidth?: number;
  /** JPEG quality, 0..1 (0.7 is a good size/quality balance for book pages) */
  quality?: number;
  /** Called after each page is converted. */
  onProgress?: (current: number, total: number) => void;
}

const errMsg = (err: unknown): string =>
  err instanceof Error ? err.message : String(err);

/** Renders one PDF page to a JPEG blob. Throws if anything goes wrong. */
async function renderPageToJpeg(
  page: any,
  width: number,
  quality: number,
): Promise<Blob> {
  const unscaled = page.getViewport({ scale: 1 });
  const scale = Math.min(width / unscaled.width, 3); // cap to avoid huge canvases
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser");

  try {
    // JPEG has no transparency, so paint white first
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // `canvas` is needed by pdf.js v5, `canvasContext` by v4; passing both works on either
    await page.render({ canvasContext: ctx, canvas, viewport } as any).promise;

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (!blob) throw new Error("Browser could not encode the page as JPEG");
    return blob;
  } finally {
    // Free canvas memory right away
    canvas.width = 0;
    canvas.height = 0;
  }
}

export async function pdfToImageFiles(
  file: File,
  options: PdfToImagesOptions = {},
): Promise<File[]> {
  // 1100px wide + quality 0.72 keeps each page roughly 100-250 KB
  const { targetWidth = 1100, quality = 0.72, onProgress } = options;

  // Loaded lazily so pdf.js is only downloaded when someone actually uploads a PDF
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const data = await file.arrayBuffer();

  let pdf: any;
  try {
    pdf = await pdfjsLib.getDocument({ data }).promise;
  } catch (err: any) {
    if (err?.name === "PasswordException") {
      throw new Error("This PDF is password protected");
    }
    throw new Error(`Could not open the PDF (${errMsg(err)})`);
  }

  const baseName = file.name.replace(/\.pdf$/i, "") || "page";
  const total: number = pdf.numPages;
  const files: File[] = [];

  try {
    for (let i = 1; i <= total; i++) {
      const page = await pdf.getPage(i);
      let blob: Blob;

      try {
        try {
          blob = await renderPageToJpeg(page, targetWidth, quality);
        } catch (firstErr) {
          // Retry once at a smaller size (usually fixes memory/canvas-size problems)
          console.warn(`Page ${i} failed, retrying smaller:`, firstErr);
          blob = await renderPageToJpeg(
            page,
            Math.round(targetWidth * 0.7),
            quality,
          );
        }
      } catch (err) {
        throw new Error(`Page ${i} of ${total} failed: ${errMsg(err)}`);
      } finally {
        try {
          page.cleanup();
        } catch {
          /* ignore */
        }
      }

      files.push(
        new File([blob], `${baseName}-page-${String(i).padStart(3, "0")}.jpg`, {
          type: "image/jpeg",
        }),
      );
      onProgress?.(i, total);

      // Let the browser paint the progress text and free memory between pages
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  } finally {
    // destroy() can reject on some versions; that must never break a finished conversion
    try {
      await pdf.destroy();
    } catch (err) {
      console.warn("pdf.destroy() failed (ignored):", err);
    }
  }

  return files;
}
