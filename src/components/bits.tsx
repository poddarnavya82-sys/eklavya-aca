// Small pieces shared by the pages.
import { Download, Loader2, MessageCircle, Printer, Square, type LucideIcon } from "lucide-react";
import { useRef, type RefObject } from "react";

import { Markdown } from "@/components/Markdown";
import { Button } from "@/components/ui/button";
import type { AiErrorCode } from "@/lib/ai-request";
import { downloadHtml } from "@/lib/download";
import { formatRupees, whatsappLink, type Offering } from "@/lib/institute";
import { useProfile } from "@/lib/profile";

/** The registered student. Pages render only after registration, so the profile exists. */
export function useStudent() {
  const value = useProfile();
  if (!value.profile) throw new Error("Student is not registered yet");
  return { ...value, profile: value.profile };
}

export function PageIntro({ icon: Icon, title, desc }: { icon: LucideIcon; title: string; desc: string }) {
  return (
    <header className="mb-6 flex items-start gap-4">
      <span className="blob grid size-14 shrink-0 place-items-center text-primary shadow-glow animate-float">
        <Icon className="size-7" aria-hidden />
      </span>
      <div className="min-w-0">
        <h1 className="text-watercolor text-3xl font-black sm:text-4xl">{title}</h1>
        <p className="mt-1 text-base font-semibold text-muted-foreground">{desc}</p>
      </div>
    </header>
  );
}

export function AiError({ code }: { code: AiErrorCode }) {
  const { t } = useProfile();
  const message =
    code === "credits"
      ? t(
          "The AI helper is resting right now. Please tell your teacher and try again later.",
          "AI हेल्पर अभी उपलब्ध नहीं है। कृपया अपने शिक्षक को बताएं और बाद में कोशिश करें।",
        )
      : code === "busy"
        ? t("Too many students are asking right now. Please try again in a minute.", "अभी बहुत बच्चे पूछ रहे हैं। एक मिनट बाद फिर कोशिश करें।")
        : t("Something went wrong. Please try again.", "कुछ गड़बड़ हो गई। कृपया फिर से कोशिश करें।");
  return (
    <p role="alert" className="no-print mb-4 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive">
      {message}
    </p>
  );
}

export function DocActions({ title, target }: { title: string; target: RefObject<HTMLDivElement | null> }) {
  const { t } = useProfile();
  return (
    <div className="no-print mt-6 flex flex-wrap gap-3">
      <Button
        variant="sky"
        className="h-11 px-6"
        onClick={() => {
          const element = target.current;
          if (element) void downloadHtml(title, element.innerHTML);
        }}
      >
        <Download aria-hidden /> {t("Download", "डाउनलोड करें")}
      </Button>
      <Button variant="outline" className="h-11 rounded-full px-6 font-bold" onClick={() => window.print()}>
        <Printer aria-hidden /> {t("Print / Save as PDF", "प्रिंट / PDF सेव करें")}
      </Button>
    </div>
  );
}

/** A course or notes being written by the AI, with download buttons once it is finished. */
export function AiDocument(props: {
  title: string;
  text: string;
  loading: boolean;
  error: AiErrorCode | null;
  onStop: () => void;
}) {
  const { t } = useProfile();
  const ref = useRef<HTMLDivElement>(null);
  if (!props.text && !props.loading && !props.error) return null;
  return (
    <section className="glass mt-6 rounded-3xl p-5 sm:p-8" aria-live="polite">
      {props.error && <AiError code={props.error} />}
      {props.loading && (
        <div className="no-print mb-4 flex items-center gap-3 text-sm font-bold text-primary">
          <Loader2 className="size-5 animate-spin" aria-hidden />
          <span>{t("Eklavya Guru is writing…", "एकलव्य गुरु लिख रहे हैं…")}</span>
          <Button size="sm" variant="outline" className="ml-auto rounded-full" onClick={props.onStop}>
            <Square aria-hidden /> {t("Stop", "रोकें")}
          </Button>
        </div>
      )}
      {props.text && (
        <>
          <div ref={ref} className="print-area">
            <Markdown text={props.text} />
          </div>
          {!props.loading && <DocActions title={props.title} target={ref} />}
        </>
      )}
    </section>
  );
}

const KIND_LABEL: Record<Offering["kind"], { en: string; hi: string }> = {
  batch: { en: "Batch", hi: "बैच" },
  classroom: { en: "Classroom", hi: "क्लासरूम" },
  exam: { en: "Entrance exam", hi: "प्रवेश परीक्षा" },
  book: { en: "Book", hi: "किताब" },
  extra: { en: "More", hi: "और भी" },
};

export function OfferCard({ offer }: { offer: Offering }) {
  const { profile, t, tb } = useStudent();
  const message = `Hello, I am ${profile.name} from Class ${profile.classLevel}. I want to know about: ${offer.title.en}`;
  return (
    <article className="glass flex flex-col rounded-3xl p-5 transition-transform hover:-translate-y-1">
      <span className="w-fit rounded-full bg-sun px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-sun-foreground">
        {tb(KIND_LABEL[offer.kind])}
      </span>
      <h3 className="mt-3 text-lg font-bold leading-snug">{tb(offer.title)}</h3>
      <p className="mt-1 flex-1 text-sm font-medium text-muted-foreground">{tb(offer.desc)}</p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <p className="font-display text-2xl font-black text-primary">
          {offer.price === null ? t("Ask for fee", "फीस पूछें") : formatRupees(offer.price)}
          {offer.oldPrice !== null && (
            <span className="ml-2 text-sm font-bold text-muted-foreground line-through">{formatRupees(offer.oldPrice)}</span>
          )}
        </p>
        <a
          href={whatsappLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-blush px-4 py-2 text-sm font-extrabold text-foreground shadow-soft transition hover:brightness-105"
        >
          <MessageCircle className="size-4" aria-hidden /> {t("Enquire", "पूछताछ")}
        </a>
      </div>
    </article>
  );
}

export const fieldClass =
  "w-full rounded-2xl border border-input bg-paper/80 px-4 py-3 text-base font-semibold text-foreground shadow-xs outline-hidden placeholder:text-muted-foreground/70 focus-visible:ring-3 focus-visible:ring-ring/40";

export function Chips<T extends string | number>(props: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-extrabold">{props.label}</legend>
      <div className="flex flex-wrap gap-2">
        {props.options.map((option) => {
          const active = option.value === props.value;
          return (
            <button
              key={String(option.value)}
              type="button"
              aria-pressed={active}
              onClick={() => props.onChange(option.value)}
              className={
                "rounded-full border px-4 py-2 text-sm font-bold transition " +
                (active
                  ? "border-primary bg-primary text-primary-foreground shadow-glow"
                  : "border-input bg-paper/70 text-foreground hover:bg-accent")
              }
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
