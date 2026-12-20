import { createFileRoute } from "@tanstack/react-router";
import { Award, Cloud, FileText, ImagePlus, Loader2, Mail, MapPin, Phone, Sparkles, Trash2, UserRound } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

import sky from "@/assets/watercolor-sky.jpg.asset.json";
import { ExportBar } from "@/components/ExportBar";
import { AiError, PageIntro, fieldClass, useStudent } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { formatDate, loadCertificates, type CertificateEntry } from "@/lib/course";
import { fileToDataUrl } from "@/lib/image";
import { pageHead } from "@/lib/seo";
import { useAiStream } from "@/lib/use-ai";

export const Route = createFileRoute("/resume")({
  head: () => pageHead("Resume Builder", "Fill a simple form, add your certificates and download a beautiful resume."),
  component: ResumePage,
});

type Fields = {
  name: string;
  role: string;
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
type Attachment = { id: string; name: string; image: string | null };

const STORAGE_KEY = "eklavya.resume.v1";
const EMPTY: Fields = { name: "", role: "", phone: "", email: "", address: "", objective: "", education: "", skills: "", achievements: "", languages: "", hobbies: "" };

const lines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

function Heading({ children }: { children: string }) {
  return (
    <h2 className="mb-2 mt-5 flex items-center gap-2 font-display text-lg font-black text-primary">
      <span className="h-1 w-6 rounded-full bg-sun-warm" />
      {children}
    </h2>
  );
}

function ResumePage() {
  const { profile, t } = useStudent();
  const ai = useAiStream();
  const previewRef = useRef<HTMLDivElement>(null);
  const [fields, setFields] = useState<Fields>({ ...EMPTY, name: profile.name });
  const [photo, setPhoto] = useState<string | null>(null);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [certificates, setCertificates] = useState<CertificateEntry[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [fileError, setFileError] = useState(false);

  useEffect(() => {
    setCertificates(loadCertificates());
    try {
      const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved && typeof saved === "object") setFields((current) => ({ ...current, ...(saved as Partial<Fields>) }));
    } catch {
      // Nothing saved yet.
    }
  }, []);

  const set = (key: keyof Fields) => (event: { target: { value: string } }) =>
    setFields((current) => {
      const next = { ...current, [key]: event.target.value };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Storage full: the resume still works until the page is closed.
      }
      return next;
    });

  const pickPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setFileError(false);
    try {
      setPhoto(await fileToDataUrl(file, 500));
    } catch {
      setFileError(true);
    }
  };

  const pickFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []).slice(0, 6);
    event.target.value = "";
    setFileError(false);
    for (const file of picked) {
      const name = file.name.replace(/\.[^.]+$/, "");
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      if (!file.type.startsWith("image/")) {
        setFiles((current) => [...current, { id, name, image: null }]);
        continue;
      }
      try {
        const image = await fileToDataUrl(file, 1100);
        setFiles((current) => [...current, { id, name, image }]);
      } catch {
        setFileError(true);
      }
    }
  };

  const details = [`Education: ${fields.education}`, `Skills: ${fields.skills}`, `Achievements: ${fields.achievements}`, `Hobbies: ${fields.hobbies}`]
    .join("\n")
    .slice(0, 4000);
  const canWrite = (fields.education + fields.skills + fields.achievements + fields.hobbies).trim().length >= 10;

  const writeObjective = async () => {
    if (!canWrite || ai.loading) return;
    const answer = await ai.run({ task: "resume", profile, details });
    if (answer) set("objective")({ target: { value: answer.trim() } });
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

  const shownCertificates = certificates.filter((c) => !hidden.includes(c.id));
  const docs = files.filter((f) => f.image === null);
  const pictures = files.filter((f) => f.image !== null);
  const side = [
    { title: "Skills", items: lines(fields.skills) },
    { title: "Languages", items: lines(fields.languages) },
    { title: "Hobbies", items: lines(fields.hobbies) },
  ].filter((section) => section.items.length > 0);
  const main = [
    { title: "Education", items: lines(fields.education) },
    { title: "Achievements & Activities", items: lines(fields.achievements) },
  ].filter((section) => section.items.length > 0);

  return (
    <>
      <PageIntro
        icon={FileText}
        title={t("Resume Builder", "रिज़्यूमे बिल्डर")}
        desc={t(
          "Fill what you have. Your resume appears below as you type. Write it in English.",
          "जो जानकारी है वो भरें। लिखते ही नीचे रिज़्यूमे बनता जाएगा। रिज़्यूमे इंग्लिश में लिखें।",
        )}
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="glass space-y-4 rounded-4xl p-6">
          {input("name", t("Full name", "पूरा नाम"), "Aarav Sharma")}
          {input("role", t("One line about you", "अपने बारे में एक लाइन"), "Class 10 student, CBSE")}
          <div className="grid gap-4 sm:grid-cols-2">
            {input("phone", t("Phone", "फोन"), "98765 43210", "tel")}
            {input("email", t("Email", "ईमेल"), "name@example.com", "email")}
          </div>
          {input("address", t("City / Area", "शहर / इलाका"), "Nangloi, New Delhi")}
          {area("education", t("Education (one per line)", "पढ़ाई (हर लाइन में एक)"), "Class 10, CBSE, ABC School, 2026, 85%")}
          {area("skills", t("Skills (one per line)", "स्किल (हर लाइन में एक)"), "MS Word and Excel\nGood at Maths")}
          {area("achievements", t("Achievements & activities", "उपलब्धियाँ और गतिविधियाँ"), "1st prize in school science fair")}
          {area("languages", t("Languages you know", "आपको कौन सी भाषाएँ आती हैं"), "Hindi\nEnglish")}
          {area("hobbies", t("Hobbies", "शौक"), "Cricket\nDrawing")}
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

          <div className="border-t-2 border-dashed border-border pt-4">
            <h2 className="text-lg font-black">{t("Photo, certificates and files", "फोटो, सर्टिफिकेट और फ़ाइलें")}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-blush px-5 text-sm font-extrabold shadow-soft hover:brightness-105">
                <UserRound className="size-5" aria-hidden /> {t("Add my photo", "मेरी फोटो जोड़ें")}
                <input type="file" accept="image/*" className="sr-only" onChange={(event) => void pickPhoto(event)} />
              </label>
              <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-sun px-5 text-sm font-extrabold text-sun-foreground shadow-sun hover:brightness-105">
                <ImagePlus className="size-5" aria-hidden /> {t("Add files", "फ़ाइलें जोड़ें")}
                <input type="file" multiple className="sr-only" onChange={(event) => void pickFiles(event)} />
              </label>
              {photo && (
                <Button type="button" variant="outline" className="h-11 rounded-full font-bold" onClick={() => setPhoto(null)}>
                  <Trash2 aria-hidden /> {t("Remove photo", "फोटो हटाएं")}
                </Button>
              )}
            </div>
            <p className="mt-2 text-xs font-bold text-muted-foreground">
              {t(
                "Pictures of certificates and marksheets are shown on the resume. Other files are listed by name.",
                "सर्टिफिकेट और मार्कशीट की फोटो रिज़्यूमे पर दिखती हैं। बाकी फ़ाइलों का नाम लिखा जाता है।",
              )}
            </p>
            {fileError && (
              <p role="alert" className="mt-2 text-sm font-bold text-destructive">
                {t("One file could not be added. Please try another.", "एक फ़ाइल नहीं जुड़ पाई। कृपया दूसरी चुनें।")}
              </p>
            )}
            {files.length > 0 && (
              <ul className="mt-3 space-y-2">
                {files.map((file) => (
                  <li key={file.id} className="flex items-center gap-2">
                    <input
                      aria-label={t("File title", "फ़ाइल का नाम")}
                      className={fieldClass}
                      value={file.name}
                      maxLength={80}
                      onChange={(event) => setFiles((current) => current.map((f) => (f.id === file.id ? { ...f, name: event.target.value } : f)))}
                    />
                    <button
                      type="button"
                      aria-label={t("Remove this file", "यह फ़ाइल हटाएं")}
                      onClick={() => setFiles((current) => current.filter((f) => f.id !== file.id))}
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-destructive/10 text-destructive"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {certificates.length > 0 && (
              <fieldset className="mt-4">
                <legend className="text-sm font-extrabold">{t("Course certificates you earned", "आपके कमाए हुए कोर्स सर्टिफिकेट")}</legend>
                {certificates.map((certificate) => (
                  <label key={certificate.id} className="mt-2 flex cursor-pointer items-center gap-3 font-semibold">
                    <input
                      type="checkbox"
                      className="size-5 accent-(--primary)"
                      checked={!hidden.includes(certificate.id)}
                      onChange={(event) =>
                        setHidden((current) => (event.target.checked ? current.filter((id) => id !== certificate.id) : [...current, certificate.id]))
                      }
                    />
                    {certificate.title}
                  </label>
                ))}
              </fieldset>
            )}
          </div>
        </section>

        <section>
          <div ref={previewRef} className="relative overflow-hidden rounded-3xl bg-paper shadow-soft">
            <div className="relative overflow-hidden px-6 pb-10 pt-8 sm:px-8">
              <img src={sky.url} alt="" className="absolute inset-0 size-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-b from-paper/0 to-paper" />
              <Cloud aria-hidden className="absolute right-6 top-4 size-14 fill-paper text-paper opacity-90" />
              <Cloud aria-hidden className="absolute right-24 top-12 size-8 fill-paper text-paper opacity-80" />
              <Cloud aria-hidden className="absolute bottom-6 left-1/2 size-10 fill-paper text-paper opacity-70" />
              <div className="relative flex items-center gap-4">
                {photo && <img src={photo} alt="" className="size-24 shrink-0 rounded-full border-4 border-paper object-cover shadow-soft" />}
                <div className="min-w-0">
                  <h1 className="font-display text-3xl font-black leading-tight text-foreground sm:text-4xl">{fields.name.trim() || "Your Name"}</h1>
                  {fields.role.trim() && <p className="mt-1 text-base font-extrabold text-primary">{fields.role.trim()}</p>}
                </div>
              </div>
              <div className="relative mt-4 flex flex-wrap gap-2 text-sm font-bold">
                {fields.phone.trim() && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-3 py-1">
                    <Phone className="size-3.5 text-primary" aria-hidden /> {fields.phone.trim()}
                  </span>
                )}
                {fields.email.trim() && (
                  <span className="inline-flex items-center gap-1.5 break-all rounded-full bg-paper/90 px-3 py-1">
                    <Mail className="size-3.5 text-primary" aria-hidden /> {fields.email.trim()}
                  </span>
                )}
                {fields.address.trim() && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-3 py-1">
                    <MapPin className="size-3.5 text-primary" aria-hidden /> {fields.address.trim()}
                  </span>
                )}
              </div>
            </div>

            <div className="px-6 pb-8 sm:px-8">
              {fields.objective.trim() && (
                <p className="rounded-3xl bg-accent/70 p-4 text-sm font-semibold leading-relaxed text-accent-foreground">{fields.objective.trim()}</p>
              )}
              <div className="grid gap-x-6 sm:grid-cols-[3fr_2fr]">
                <div>
                  {main.map((section) => (
                    <div key={section.title}>
                      <Heading>{section.title}</Heading>
                      <ul className="space-y-1.5 text-sm font-semibold">
                        {section.items.map((item, index) => (
                          <li key={index} className="flex gap-2">
                            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-blush-deep" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {(shownCertificates.length > 0 || docs.length > 0) && (
                    <>
                      <Heading>Certificates</Heading>
                      <ul className="space-y-1.5 text-sm font-semibold">
                        {shownCertificates.map((certificate) => (
                          <li key={certificate.id} className="flex gap-2">
                            <Award className="mt-0.5 size-4 shrink-0 text-sun-warm" aria-hidden />
                            <span>
                              {certificate.title}
                              <span className="block text-xs text-muted-foreground">Course completed on {formatDate(certificate.date)}</span>
                            </span>
                          </li>
                        ))}
                        {docs.map((file) => (
                          <li key={file.id} className="flex gap-2">
                            <Award className="mt-0.5 size-4 shrink-0 text-sun-warm" aria-hidden />
                            <span>{file.name}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
                <div>
                  {side.map((section) => (
                    <div key={section.title}>
                      <Heading>{section.title}</Heading>
                      <ul className="flex flex-wrap gap-1.5 text-sm font-bold">
                        {section.items.map((item, index) => (
                          <li key={index} className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
              {pictures.length > 0 && (
                <>
                  <Heading>Documents</Heading>
                  <div className="grid grid-cols-2 gap-3">
                    {pictures.map((file) => (
                      <figure key={file.id} className="overflow-hidden rounded-2xl border border-border bg-paper">
                        {file.image && <img src={file.image} alt="" className="aspect-[4/3] w-full object-cover" />}
                        <figcaption className="px-2 py-1.5 text-center text-xs font-bold">{file.name}</figcaption>
                      </figure>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
          <ExportBar target={previewRef} title={`Resume - ${fields.name.trim() || "My resume"}`} />
        </section>
      </div>
    </>
  );
}
