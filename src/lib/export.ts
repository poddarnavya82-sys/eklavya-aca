// Turns something shown on the page into a picture or a PDF the student can keep.

/** Largest picture phones can draw safely. */
const MAX_PIXELS = 12_000_000;

export async function captureElement(element: HTMLElement): Promise<HTMLCanvasElement> {
  const { toCanvas } = await import("html-to-image");
  const width = element.offsetWidth;
  const height = element.offsetHeight;
  // Sharp enough to print even when made on a small phone screen.
  const wanted = Math.min(4, Math.max(2, 1600 / width));
  const pixelRatio = Math.max(0.4, Math.min(wanted, Math.sqrt(MAX_PIXELS / (width * height)), 16000 / height));
  const options = {
    pixelRatio,
    // Paper white behind see-through parts of the exported picture.
    backgroundColor: "#ffffff",
    width,
    height,
    filter: (node: HTMLElement) => !node.classList?.contains("no-print"),
  };
  // Safari leaves pictures out of the first capture.
  if (element.querySelector("img")) await toCanvas(element, options);
  return toCanvas(element, options);
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not make the picture"))), "image/png"),
  );
}

/** Looks upward from `end` for an empty line, so a page does not cut through text. */
function findCut(context: CanvasRenderingContext2D, width: number, start: number, end: number): number {
  const top = Math.max(start + 1, Math.floor(end - (end - start) * 0.25));
  const band = context.getImageData(0, top, width, end - top).data;
  for (let row = end - top - 1; row >= 0; row--) {
    const base = row * width * 4;
    let uniform = true;
    for (let x = 4; x < width; x += 4) {
      const i = base + x * 4;
      if (
        Math.abs((band[i] ?? 0) - (band[base] ?? 0)) > 6 ||
        Math.abs((band[i + 1] ?? 0) - (band[base + 1] ?? 0)) > 6 ||
        Math.abs((band[i + 2] ?? 0) - (band[base + 2] ?? 0)) > 6
      ) {
        uniform = false;
        break;
      }
    }
    if (uniform) return top + row;
  }
  return end;
}

export async function canvasToPdf(canvas: HTMLCanvasElement): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const ratio = canvas.height / canvas.width;
  // One designed page (poster, certificate, resume): the page takes the picture's shape.
  if (ratio <= 1.6) {
    const pageWidth = ratio < 1 ? 297 : 210;
    const pdf = new jsPDF({ unit: "mm", format: [pageWidth, pageWidth * ratio], orientation: ratio < 1 ? "landscape" : "portrait" });
    pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, pageWidth, pageWidth * ratio);
    return pdf.output("blob");
  }
  // A long document: A4 pages, cut between lines.
  const margin = 8;
  const usableWidth = 210 - margin * 2;
  const usableHeight = 297 - margin * 2;
  const pagePixels = Math.floor((canvas.width * usableHeight) / usableWidth);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  let y = 0;
  let first = true;
  while (y < canvas.height) {
    let end = Math.min(y + pagePixels, canvas.height);
    if (end < canvas.height && context) end = findCut(context, canvas.width, y, end);
    const slice = document.createElement("canvas");
    slice.width = canvas.width;
    slice.height = end - y;
    slice.getContext("2d")?.drawImage(canvas, 0, y, canvas.width, end - y, 0, 0, canvas.width, end - y);
    if (!first) pdf.addPage();
    pdf.addImage(slice.toDataURL("image/jpeg", 0.9), "JPEG", margin, margin, usableWidth, (slice.height * usableWidth) / canvas.width);
    first = false;
    y = end;
  }
  return pdf.output("blob");
}
