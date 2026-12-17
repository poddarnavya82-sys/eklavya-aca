import { Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Chips, fieldClass } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { INSTITUTE } from "@/lib/institute";
import { useProfile, type Lang } from "@/lib/profile";

const CLASSES = Array.from({ length: 12 }, (_, i) => i + 1);

/** Name, language and class. Shown first, and again when the student wants to change them. */
export function Welcome({ onDone, compact = false }: { onDone?: () => void; compact?: boolean }) {
  const { profile, save } = useProfile();
  const [name, setName] = useState(profile?.name ?? "");
  const [lang, setLang] = useState<Lang>(profile?.lang ?? "en");
  const [classLevel, setClassLevel] = useState<number | null>(profile?.classLevel ?? null);
  const [tried, setTried] = useState(false);
  const t = (en: string, hi: string) => (lang === "hi" ? hi : en);
  const cleanName = name.trim();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (!cleanName || classLevel === null) return;
    save({ name: cleanName.slice(0, 60), lang, classLevel });
    onDone?.();
  };

  const form = (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <div>
        <label htmlFor="student-name" className="mb-2 block text-sm font-extrabold">
          {t("Your name", "आपका नाम")}
        </label>
        <input
          id="student-name"
          className={fieldClass}
          value={name}
          maxLength={60}
          autoComplete="given-name"
          placeholder={t("Write your name", "अपना नाम लिखें")}
          onChange={(event) => setName(event.target.value)}
        />
        {tried && !cleanName && (
          <p role="alert" className="mt-1 text-sm font-bold text-destructive">
            {t("Please write your name.", "कृपया अपना नाम लिखें।")}
          </p>
        )}
      </div>
      <Chips<Lang>
        label={t("Language", "भाषा")}
        value={lang}
        onChange={setLang}
        options={[
          { value: "en", label: "English" },
          { value: "hi", label: "हिन्दी" },
        ]}
      />
      <fieldset>
        <legend className="mb-2 text-sm font-extrabold">{t("Your class", "आपकी कक्षा")}</legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {CLASSES.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={classLevel === n}
              aria-label={t(`Class ${n}`, `कक्षा ${n}`)}
              onClick={() => setClassLevel(n)}
              className={
                "rounded-2xl border py-3 font-display text-lg font-black transition " +
                (classLevel === n
                  ? "border-sun-warm bg-sun text-sun-foreground shadow-sun"
                  : "border-input bg-paper/70 hover:bg-accent")
              }
            >
              {n}
            </button>
          ))}
        </div>
        {tried && classLevel === null && (
          <p role="alert" className="mt-1 text-sm font-bold text-destructive">
            {t("Please choose your class.", "कृपया अपनी कक्षा चुनें।")}
          </p>
        )}
      </fieldset>
      <Button type="submit" variant="sky" className="h-12 w-full text-base">
        <Sparkles aria-hidden /> {profile ? t("Save", "सेव करें") : t("Start learning", "पढ़ाई शुरू करें")}
      </Button>
      <p className="text-center text-xs font-semibold text-muted-foreground">
        {t(
          "No login needed. Your name stays only on this phone.",
          "लॉगिन की ज़रूरत नहीं। आपका नाम सिर्फ़ इसी फोन में रहता है।",
        )}
      </p>
    </form>
  );

  if (compact) return form;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-4 py-10">
      <div className="mb-6 text-center">
        <span className="blob mx-auto grid size-20 place-items-center font-display text-4xl font-black text-primary shadow-glow animate-float">
          E
        </span>
        <h1 className="text-watercolor mt-4 text-4xl font-black leading-tight sm:text-5xl">{INSTITUTE.name}</h1>
        <p className="mt-2 text-lg font-bold text-foreground/80">
          {INSTITUTE.motto} · {INSTITUTE.tagline}
        </p>
      </div>
      <section className="glass rounded-4xl p-6 sm:p-8">{form}</section>
    </main>
  );
}
