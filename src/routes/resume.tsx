import { createFileRoute } from "@tanstack/react-router";
import { FileText, Loader2, Sparkles } from "lucide-react";
import { useRef, useState } from "react";

import { AiError, DocActions, PageIntro, fieldClass, useStudent } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";
import { useAiStream } from "@/lib/use-ai";

export const Route = createFileRoute("/resume")({
  head: () => pageHead("Resume Builder", "Fill a simple form and download a clean resume."),
  component: ResumePage,
});

type Fields = {
  name: string;
  phone: string;
  email: string;
  address: string;
  objective: string;
  education: string;
  skills: string;
  achievements: string;
  languages: string;
  hobbies: string;
};

const lines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

function ResumePage() {
  const { profile, t } = useStudent();
  const ai = useAiStream();
  const previewRef = useRef<HTMLDivElement>(null);
  const [fields, setFields] = useState<Fields>({
    name: profile.name,
    phone: "",
    email: "",
    address: "",
    objective: "",
    education: "",
    skills: "",
    achievements: "",
    languages: "",
    hobbies: "",
  });
  const set = (key: keyof Fields) => (event: { target: { value: string } }) =>
    setFields((current) => ({ ...current, [key]: event.target.value }));

  const details = [
    `Education: ${fields.education}`,
    `Skills: ${fields.skills}`,
    `Achievements: ${fields.achievements}`,
    `Hobbies: ${fields.hobbies}`,
  ]
    .join("\n")
    .slice(0, 4000);
  const canWrite = (fields.education + fields.skills + fields.achievements + fields.hobbies).trim().length >= 10;

  const writeObjective = async () => {
    if (!canWrite || ai.loading) return;
    const answer = await ai.run({ task: "resume", profile, details });
    if (answer) setFields((current) => ({ ...current, objective: answer.trim() }));
  };

  const input = (key: keyof Fields, label: string, placeholder: string, type = "text") => (
    <div>
      <label htmlFor={`resume-${key}`} className="mb-1.5 block text-sm font-extrabold">
        {label}
      </label>
      <input id={`resume-${key}`} type={type} className={fieldClass} value={fields[key]} placeholder={placeholder} maxLength={200} onChange={set(key)} />
    </div>
  );
  const area = (key: keyof Fields, label: string, placeholder: string) => (
    <div>
      <label htmlFor={`resume-${key}`} className="mb-1.5 block text-sm font-extrabold">
        {label}
      </label>
      <textarea id={`resume-${key}`} rows={3} className={fieldClass} value={fields[key]} placeholder={placeholder} maxLength={1500} onChange={set(key)} />
    </div>
  );

  const contact = [fields.phone, fields.email, fields.address].map((v) => v.trim()).filter(Boolean);
  const sections = [
    { title: "Education", items: lines(fields.education) },
    { title: "Skills", items: lines(fields.skills) },
    { title: "Achievements & Activities", items: lines(fields.achievements) },
    { title: "Languages", items: lines(fields.languages) },
    { title: "Hobbies & Interests", items: lines(fields.hobbies) },
  ].filter((section) => section.items.length > 0);

  return (
    <>
      <PageIntro
        icon={FileText}
        title={t("Resume Builder", "रिज़्यूमे बिल्डर")}
        desc={t(
          "Fill what you have. Your resume appears below, ready to download. Write it in English.",
          "जो जानकारी है वो भरें। नीचे रिज़्यूमे बनता जाएगा। रिज़्यूमे इंग्लिश में लिखें।",
        )}
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="glass no-print space-y-4 rounded-4xl p-6">
          {input("name", t("Full name", "पूरा नाम"), "Aarav Sharma")}
          <div className="grid gap-4 sm:grid-cols-2">
            {input("phone", t("Phone", "फोन"), "98765 43210", "tel")}
            {input("email", t("Email", "ईमेल"), "name@example.com", "email")}
          </div>
          {input("address", t("City / Area", "शहर / इलाका"), "Nangloi, New Delhi")}
          {area("education", t("Education (one per line)", "पढ़ाई (हर लाइन में एक)"), "Class 10, CBSE, ABC School, 2026, 85%")}
          {area("skills", t("Skills (one per line)", "स्किल (हर लाइन में एक)"), "MS Word and Excel\nGood at Maths")}
          {area("achievements", t("Achievements & activities", "उपलब्धियाँ और गतिविधियाँ"), "1st prize in school science fair")}
          {area("languages", t("Languages you know", "आपको कौन सी भाषाएँ आती हैं"), "Hindi\nEnglish")}
          {area("hobbies", t("Hobbies", "शौक"), "Cricket, drawing")}
          {area("objective", t("Career objective", "करियर ऑब्जेक्टिव"), "A hardworking student looking to…")}
          {ai.error && <AiError code={ai.error} />}
          <Button type="button" variant="sun" className="h-11 px-6" disabled={!canWrite || ai.loading} onClick={() => void writeObjective()}>
            {ai.loading ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
            {t("Write my objective with AI", "AI से ऑब्जेक्टिव लिखवाएं")}
          </Button>
          {!canWrite && (
            <p className="text-xs font-bold text-muted-foreground">
              {t("Fill education or skills first, then the AI can write it.", "पहले पढ़ाई या स्किल भरें, फिर AI लिख पाएगा।")}
            </p>
          )}
        </section>

        <section>
          <div className="rounded-3xl bg-paper p-6 shadow-soft sm:p-8">
            <div ref={previewRef} className="md print-area">
              <h1>{fields.name.trim() || "Your Name"}</h1>
              {contact.length > 0 && <p>{contact.join(" | ")}</p>}
              {fields.objective.trim() && (
                <>
                  <h2>Career Objective</h2>
                  <p>{fields.objective.trim()}</p>
                </>
              )}
              {sections.map((section) => (
                <div key={section.title}>
                  <h2>{section.title}</h2>
                  <ul>
                    {section.items.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <DocActions title={`Resume - ${fields.name.trim() || "Eklavya"}`} target={previewRef} />
        </section>
      </div>
    </>
  );
}
