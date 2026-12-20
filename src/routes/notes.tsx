import { createFileRoute } from "@tanstack/react-router";
import { Check, Loader2, NotebookPen, Pencil, Sparkles, Square } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";

import { DocFrame } from "@/components/DocFrame";
import { ExportBar } from "@/components/ExportBar";
import { Markdown } from "@/components/Markdown";
import { AiError, Chips, PageIntro, fieldClass, useStudent } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { InfographicView, MindMapView, PosterView } from "@/components/visuals";
import { subjectsForClass } from "@/lib/institute";
import { pageHead } from "@/lib/seo";
import { useAiStream } from "@/lib/use-ai";
import { parseVisual, type Visual } from "@/lib/visuals";

export const Route = createFileRoute("/notes")({
  head: () => pageHead("Notes & Creations", "Notes, mind maps, reports, infographics and posters for any topic, ready to download."),
  component: NotesPage,
});

type Kind = "notes" | "mindmap" | "report" | "infographic" | "poster";
type Style = "short" | "detailed" | "qa";
type Result = { run: number; kind: Kind; topic: string; visual: Visual | null };

function NotesPage() {
  const { profile, t } = useStudent();
  const ai = useAiStream();
  const frameRef = useRef<HTMLDivElement>(null);
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [kind, setKind] = useState<Kind>("notes");
  const [style, setStyle] = useState<Style>("detailed");
  const [result, setResult] = useState<Result | null>(null);
  const [unreadable, setUnreadable] = useState(false);
  const [editing, setEditing] = useState(false);
  const ready = topic.trim().length >= 2;

  const labels: Record<Kind, string> = {
    notes: t("Notes", "नोट्स"),
    mindmap: t("Mind map + notes", "माइंड मैप + नोट्स"),
    report: t("Report", "रिपोर्ट"),
    infographic: t("Infographic", "इन्फोग्राफिक"),
    poster: t("Poster", "पोस्टर"),
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!ready || ai.loading) return;
    const clean = topic.trim();
    const run = (result?.run ?? 0) + 1;
    setUnreadable(false);
    setEditing(false);
    setResult({ run, kind, topic: clean, visual: null });
    if (kind === "notes" || kind === "report") {
      await ai.run({ task: "notes", profile, topic: clean, subject, style: kind === "report" ? "report" : style });
      return;
    }
    const answer = await ai.run({ task: "visual", profile, topic: clean, kind });
    if (!answer) return;
    const visual = parseVisual(kind, answer);
    if (visual) setResult({ run, kind, topic: clean, visual });
    else setUnreadable(true);
  };

  const isText = result?.kind === "notes" || result?.kind === "report";
  const hasOutput = result !== null && (isText ? ai.text.length > 0 : result.visual !== null);
  const finished = hasOutput && !ai.loading;

  return (
    <>
      <PageIntro
        icon={NotebookPen}
        title={t("Notes & Creations", "नोट्स और क्रिएशन")}
        desc={t(
          `Made for Class ${profile.classLevel}. Edit anything, then download it as a PDF or a picture.`,
          `कक्षा ${profile.classLevel} के हिसाब से। कुछ भी एडिट करें, फिर PDF या फोटो डाउनलोड करें।`,
        )}
      />
      <form onSubmit={(event) => void submit(event)} className="glass space-y-5 rounded-4xl p-6 sm:p-8">
        <Chips<Kind>
          label={t("What do you want to make?", "आप क्या बनाना चाहते हैं?")}
          value={kind}
          onChange={setKind}
          options={(["notes", "mindmap", "report", "infographic", "poster"] as const).map((value) => ({ value, label: labels[value] }))}
        />
        <div>
          <label htmlFor="notes-topic" className="mb-2 block text-sm font-extrabold">
            {t("Chapter or topic", "चैप्टर या टॉपिक")}
          </label>
          <input
            id="notes-topic"
            className={fieldClass}
            value={topic}
            maxLength={200}
            placeholder={t("e.g. Photosynthesis, Quadratic Equations", "जैसे प्रकाश संश्लेषण, द्विघात समीकरण")}
            onChange={(event) => setTopic(event.target.value)}
          />
        </div>
        {(kind === "notes" || kind === "report") && (
          <Chips<string>
            label={t("Subject", "विषय")}
            value={subject}
            onChange={setSubject}
            options={[{ value: "", label: t("Any", "कोई भी") }, ...subjectsForClass(profile.classLevel).map((s) => ({ value: s, label: s }))]}
          />
        )}
        {kind === "notes" && (
          <Chips<Style>
            label={t("Type of notes", "नोट्स का प्रकार")}
            value={style}
            onChange={setStyle}
            options={[
              { value: "detailed", label: t("Detailed", "विस्तार से") },
              { value: "short", label: t("Short revision", "छोटे रिवीज़न नोट्स") },
              { value: "qa", label: t("Questions & answers", "प्रश्न-उत्तर") },
            ]}
          />
        )}
        {ai.loading ? (
          <div role="status" className="flex flex-wrap items-center gap-3 rounded-3xl bg-accent/70 p-4 font-bold text-accent-foreground">
            <Loader2 className="size-5 animate-spin" aria-hidden />
            <span className="min-w-0 flex-1">{t("Eklavya Guru is making it…", "एकलव्य गुरु बना रहे हैं…")}</span>
            <Button type="button" size="sm" variant="outline" className="rounded-full" onClick={ai.stop}>
              <Square aria-hidden /> {t("Stop", "रोकें")}
            </Button>
          </div>
        ) : (
          <Button type="submit" variant="sky" className="h-12 px-8 text-base" disabled={!ready}>
            <Sparkles aria-hidden /> {t("Make it", "बनाओ")}
          </Button>
        )}
      </form>

      <div className="mt-6" aria-live="polite">
        {ai.error && <AiError code={ai.error} />}
        {unreadable && <AiError code="failed" />}
        {result && hasOutput && (
          <>
            {finished && (
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <Button variant={editing ? "sky" : "sun"} className="h-11 px-6" onClick={() => setEditing((value) => !value)}>
                  {editing ? <Check aria-hidden /> : <Pencil aria-hidden />}
                  {editing ? t("Done editing", "एडिट पूरा") : t("Edit", "एडिट करें")}
                </Button>
                {editing && (
                  <p className="text-sm font-bold text-primary">
                    {t("Tap any text inside the dotted line and change it.", "बिंदीदार रेखा के अंदर किसी भी टेक्स्ट को छूकर बदलें।")}
                  </p>
                )}
              </div>
            )}
            <DocFrame key={result.run} frameRef={frameRef} label={labels[result.kind]} footer={profile.name} editable={editing}>
              {isText ? (
                <Markdown text={ai.text} />
              ) : result.visual?.kind === "mindmap" ? (
                <MindMapView data={result.visual.data} />
              ) : result.visual?.kind === "infographic" ? (
                <InfographicView data={result.visual.data} />
              ) : result.visual?.kind === "poster" ? (
                <PosterView data={result.visual.data} />
              ) : null}
            </DocFrame>
            {finished && <ExportBar target={frameRef} title={`${labels[result.kind]} - ${result.topic}`} />}
          </>
        )}
      </div>
    </>
  );
}
