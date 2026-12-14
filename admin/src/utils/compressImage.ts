/**
 * Resize & re-encode images before upload to cut transfer time (smaller payloads).
 * `fastEncoding: true` uses JPEG only (faster CPU) — best for “add book” background saves.
 */

function encodeCanvas(
  canvas: HTMLCanvasElement,
  quality: number,
  fastEncoding: boolean
): Promise<Blob | null> {
  if (fastEncoding) {
    return new Promise((resolve) => {
      canvas.toBlob((jpeg) => resolve(jpeg), 'image/jpeg', quality);
    });
  }
  return new Promise((resolve) => {
    canvas.toBlob(
      (webp) => {
        if (webp && webp.size > 0) {
          resolve(webp);
          return;
        }
        canvas.toBlob((jpeg) => resolve(jpeg), 'image/jpeg', quality);
      },
      'image/webp',
      quality
    );
  });
}

export async function compressImageForUpload(
  file: File,
  options?: {
    maxEdge?: number;
    quality?: number;
    skipBelowBytes?: number;
    /** Skip WebP attempt — smaller CPU cost, slightly larger files than WebP */
    fastEncoding?: boolean;
  }
): Promise<File> {
  const maxEdge = options?.maxEdge ?? 1600;
  const quality = options?.quality ?? 0.76;
  const skipBelowBytes = options?.skipBelowBytes ?? 64 * 1024;
  const fastEncoding = options?.fastEncoding ?? false;

  if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
    return file;
  }

  if (file.size < skipBelowBytes) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const w = bitmap.width;
    const h = bitmap.height;
    const scale = Math.min(1, maxEdge / Math.max(w, h));
    const tw = Math.max(1, Math.round(w * scale));
    const th = Math.max(1, Math.round(h * scale));

    /* Already small enough — skip re-encode (saves CPU) */
    if (scale >= 1 && file.size < 256 * 1024) {
      bitmap.close();
      return file;
    }

    const canvas = document.createElement('canvas');
    canvas.width = tw;
    canvas.height = th;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'low';
    ctx.drawImage(bitmap, 0, 0, tw, th);
    bitmap.close();

    const blob = await encodeCanvas(canvas, quality, fastEncoding);
    if (!blob) return file;
    if (blob.size >= file.size * 0.98 && scale >= 1) {
      return file;
    }

    const base = file.name.replace(/\.[^.]+$/, '') || 'image';
    const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
    const mime = blob.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    return new File([blob], `${base}.${ext}`, { type: mime });
  } catch {
    return file;
  }
}
