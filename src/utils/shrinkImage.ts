// ================================================================
//  Makes big pictures smaller in the browser before upload, so 200
//  exam PCs don't all pull multi-megabyte photos over the LAN.
//  The file NAME is kept (the Excel refers to pictures by name).
// ================================================================

const MAX_SIDE  = 1400;          // pixels
const KEEP_UNDER = 350 * 1024;   // small enough already

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = (): void => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = (): void => { URL.revokeObjectURL(url); reject(new Error(`Could not read ${file.name}`)); };
    img.src = url;
  });
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function shrinkImage(file: File): Promise<File> {
  if (file.type === 'image/gif') return file;               // may be animated
  let img: HTMLImageElement;
  try { img = await loadImage(file); } catch { return file; } // server will report it
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  if (scale === 1 && file.size <= KEEP_UNDER) return file;

  const canvas = document.createElement('canvas');
  canvas.width  = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const g = canvas.getContext('2d');
  if (g === null) return file;
  // Diagrams (PNG) stay PNG so lines stay sharp; photos become JPEG.
  const png = file.type === 'image/png';
  if (!png) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, canvas.width, canvas.height); }
  g.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await toBlob(canvas, png ? 'image/png' : 'image/jpeg', png ? undefined : 0.85);
  if (blob === null || blob.size >= file.size) return file;
  return new File([blob], file.name, { type: blob.type });
}
