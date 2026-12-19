import { Check, Download, ExternalLink, ImageDown, Loader2, Share2 } from "lucide-react";
import { useEffect, useState, type RefObject } from "react";

import { Button } from "@/components/ui/button";
import { deliverFile, downloadBlob, fileSafe } from "@/lib/download";
import { canvasToBlob, canvasToPdf, captureElement } from "@/lib/export";
import { useProfile } from "@/lib/profile";

type Ready = { blob: Blob; name: string; url: string };

/** Download buttons for anything shown on the page: makes a PDF or a picture of it. */
export function ExportBar({ target, title }: { target: RefObject<HTMLElement | null>; title: string }) {
  const { t } = useProfile();
  const [busy, setBusy] = useState<"pdf" | "png" | null>(null);
  const [file, setFile] = useState<Ready | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!file) return;
    return () => URL.revokeObjectURL(file.url);
  }, [file]);

  const make = async (kind: "pdf" | "png") => {
    const element = target.current;
    if (!element || busy) return;
    setBusy(kind);
    setFailed(false);
    setFile(null);
    try {
      const canvas = await captureElement(element);
      const blob = kind === "pdf" ? await canvasToPdf(canvas) : await canvasToBlob(canvas);
      const name = `${fileSafe(title)}.${kind}`;
      setFile({ blob, name, url: URL.createObjectURL(blob) });
      downloadBlob(blob, name);
    } catch (error) {
      console.error("Export failed", error);
      setFailed(true);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="no-print mt-5 space-y-3">
      <div className="flex flex-wrap gap-3">
        <Button variant="sky" className="h-11 px-6" disabled={busy !== null} onClick={() => void make("pdf")}>
          {busy === "pdf" ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}
          {t("Download PDF", "PDF डाउनलोड करें")}
        </Button>
        <Button variant="sun" className="h-11 px-6" disabled={busy !== null} onClick={() => void make("png")}>
          {busy === "png" ? <Loader2 className="animate-spin" aria-hidden /> : <ImageDown aria-hidden />}
          {t("Download picture", "फोटो डाउनलोड करें")}
        </Button>
      </div>
      {busy && <p className="text-sm font-bold text-primary">{t("Making your file…", "आपकी फ़ाइल बन रही है…")}</p>}
      {failed && (
        <p role="alert" className="text-sm font-bold text-destructive">
          {t("The file could not be made. Please try again.", "फ़ाइल नहीं बन पाई। कृपया फिर से कोशिश करें।")}
        </p>
      )}
      {file && (
        <div role="status" className="glass flex flex-wrap items-center gap-3 rounded-3xl p-4">
          <p className="flex min-w-0 flex-1 items-center gap-2 text-sm font-extrabold">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-success text-primary-foreground">
              <Check className="size-4" aria-hidden />
            </span>
            <span className="min-w-0 break-all">
              {t("Your file is ready:", "आपकी फ़ाइल तैयार है:")} {file.name}
            </span>
          </p>
          <Button variant="outline" className="h-10 rounded-full font-bold" onClick={() => void deliverFile(file.blob, file.name)}>
            <Share2 aria-hidden /> {t("Save to phone", "फोन में सेव करें")}
          </Button>
          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-input bg-paper/80 px-4 text-sm font-bold hover:bg-accent"
          >
            <ExternalLink className="size-4" aria-hidden /> {t("Open", "खोलें")}
          </a>
        </div>
      )}
    </div>
  );
}
