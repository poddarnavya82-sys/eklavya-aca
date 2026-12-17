import { createFileRoute } from "@tanstack/react-router";
import { NotebookPen, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";

import { AiDocument, Chips, PageIntro, fieldClass, useStudent } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { subjectsForClass } from "@/lib/institute";
import { pageHead } from "@/lib/seo";
import { useAiStream } from "@/lib/use-ai";

export const Route = createFileRoute("/notes")({
  head: () => pageHead("Notes Builder", "Neat notes for any chapter, made for your class and ready to download."),
  component: NotesPage,
});

type Style = "short" | "detailed" | "qa";

function NotesPage() {
  const { profile, t } = useStudent();
  const ai = useAiStream();
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [style, setStyle] = useState<Style>("short");
  const [title, setTitle] = useState("");
  const ready = topic.trim().length >= 2;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!ready || ai.loading) return;
    setTitle(`Notes - ${topic.trim()}`);
    void ai.run({ task: "notes", profile, topic: topic.trim(), subject, style });
  };

  return (
    <>
      <PageIntro
        icon={NotebookPen}
        title={t("Notes Builder", "नोट्स बिल्डर")}
        desc={t(
          `Notes written for Class ${profile.classLevel}. Download or print them.`,
          `कक्षा ${profile.classLevel} के हिसाब से नोट्स। डाउनलोड या प्रिंट करें।`,
        )}
      />
      <form onSubmit={submit} className="glass no-print space-y-5 rounded-4xl p-6 sm:p-8">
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
        <Chips<string>
          label={t("Subject", "विषय")}
          value={subject}
          onChange={setSubject}
          options={[{ value: "", label: t("Any", "कोई भी") }, ...subjectsForClass(profile.classLevel).map((s) => ({ value: s, label: s }))]}
        />
        <Chips<Style>
          label={t("Type of notes", "नोट्स का प्रकार")}
          value={style}
          onChange={setStyle}
          options={[
            { value: "short", label: t("Short revision", "छोटे रिवीज़न नोट्स") },
            { value: "detailed", label: t("Detailed", "विस्तार से") },
            { value: "qa", label: t("Questions & answers", "प्रश्न-उत्तर") },
          ]}
        />
        <Button type="submit" variant="sky" className="h-12 px-8 text-base" disabled={!ready || ai.loading}>
          <Sparkles aria-hidden /> {t("Make my notes", "मेरे नोट्स बनाओ")}
        </Button>
      </form>
      <AiDocument title={title} text={ai.text} loading={ai.loading} error={ai.error} onStop={ai.stop} />
    </>
  );
}
