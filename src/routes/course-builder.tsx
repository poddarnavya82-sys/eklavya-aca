import { createFileRoute } from "@tanstack/react-router";
import { Route as RouteIcon, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";

import { AiDocument, Chips, PageIntro, fieldClass, useStudent } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";
import { useAiStream } from "@/lib/use-ai";

export const Route = createFileRoute("/course-builder")({
  head: () => pageHead("Course Builder", "Type any topic and get a complete week-by-week course with free resources."),
  component: CourseBuilderPage,
});

type Level = "beginner" | "intermediate" | "advanced";

function CourseBuilderPage() {
  const { profile, t } = useStudent();
  const ai = useAiStream();
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<Level>("beginner");
  const [weeks, setWeeks] = useState(4);
  const [title, setTitle] = useState("");
  const ready = topic.trim().length >= 2;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!ready || ai.loading) return;
    setTitle(`Course - ${topic.trim()}`);
    void ai.run({ task: "course", profile, topic: topic.trim(), level, weeks });
  };

  return (
    <>
      <PageIntro
        icon={RouteIcon}
        title={t("Course Builder", "कोर्स बिल्डर")}
        desc={t(
          "Write any topic. You get a full course: what to study, in which order, with free resources.",
          "कोई भी टॉपिक लिखें। पूरा कोर्स मिलेगा: क्या पढ़ना है, किस क्रम में, फ्री रिसोर्स के साथ।",
        )}
      />
      <form onSubmit={submit} className="glass no-print space-y-5 rounded-4xl p-6 sm:p-8">
        <div>
          <label htmlFor="course-topic" className="mb-2 block text-sm font-extrabold">
            {t("What do you want to learn?", "आप क्या सीखना चाहते हैं?")}
          </label>
          <input
            id="course-topic"
            className={fieldClass}
            value={topic}
            maxLength={200}
            placeholder={t("e.g. HTML, Trigonometry, English speaking", "जैसे HTML, त्रिकोणमिति, इंग्लिश स्पीकिंग")}
            onChange={(event) => setTopic(event.target.value)}
          />
        </div>
        <Chips<Level>
          label={t("Your level", "आपका स्तर")}
          value={level}
          onChange={setLevel}
          options={[
            { value: "beginner", label: t("Beginner", "शुरुआत") },
            { value: "intermediate", label: t("I know a little", "थोड़ा आता है") },
            { value: "advanced", label: t("Advanced", "एडवांस") },
          ]}
        />
        <Chips<number>
          label={t("How long?", "कितने समय का?")}
          value={weeks}
          onChange={setWeeks}
          options={[1, 2, 4, 6, 8, 12].map((n) => ({ value: n, label: t(`${n} week${n > 1 ? "s" : ""}`, `${n} हफ्ते`) }))}
        />
        <Button type="submit" variant="sky" className="h-12 px-8 text-base" disabled={!ready || ai.loading}>
          <Sparkles aria-hidden /> {t("Build my course", "मेरा कोर्स बनाओ")}
        </Button>
      </form>
      <AiDocument title={title} text={ai.text} loading={ai.loading} error={ai.error} onStop={ai.stop} />
    </>
  );
}
