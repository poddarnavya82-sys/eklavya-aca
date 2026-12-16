// Files the student builds in the browser and keeps: notes, courses and the resume.

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** On phones offers the share sheet ("Save to Files"); elsewhere a normal download. */
export async function deliverFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  downloadBlob(blob, filename);
}

export function fileSafe(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 60);
  return cleaned || "eklavya";
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Styles of the downloaded page itself, which opens outside the app.
const DOC_CSS = `
body{font-family:Nunito,"Hind",system-ui,sans-serif;line-height:1.7;color:#1d2b53;max-width:820px;margin:0 auto;padding:32px 20px;background:#f7fbff}
h1,h2,h3{font-family:Georgia,serif;line-height:1.25;color:#1d2b53}
h1{font-size:1.9rem}h2{font-size:1.4rem;border-bottom:2px solid #f6d860;padding-bottom:.3em;margin-top:1.6em}h3{color:#2b6cd4}
a{color:#2b6cd4;font-weight:700}
table{border-collapse:collapse;width:100%}th,td{border:1px solid #c9dcf2;padding:.45em .7em;text-align:left}th{background:#dcecfb}
blockquote{border-left:4px solid #e87aa0;background:#fdeef3;margin:1em 0;padding:.6em 1em}
code{background:#dcecfb;padding:.1em .35em;border-radius:.35rem}
pre{background:#1d2b53;color:#fff;padding:1em;border-radius:.8rem;overflow-x:auto}pre code{background:none}
footer{margin-top:3em;font-size:.85rem;color:#5a6b91;border-top:1px dashed #c9dcf2;padding-top:1em}
`;

export function htmlDocument(title: string, bodyHtml: string, extraCss = ""): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<style>${DOC_CSS}${extraCss}</style>
</head>
<body>
${bodyHtml}
<footer>Made with the Eklavya Coaching Institute app</footer>
</body>
</html>`;
}

export function downloadHtml(title: string, bodyHtml: string, extraCss = "") {
  const blob = new Blob([htmlDocument(title, bodyHtml, extraCss)], {
    type: "text/html;charset=utf-8",
  });
  return deliverFile(blob, `${fileSafe(title)}.html`);
}
