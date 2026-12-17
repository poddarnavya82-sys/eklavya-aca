import { createFileRoute } from "@tanstack/react-router";
import { Camera, ImagePlus, Loader2, RotateCcw, Send, Square, X } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";

import { Markdown } from "@/components/Markdown";
import { AiError, PageIntro, fieldClass, useStudent } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { MAX_IMAGE_CHARS } from "@/lib/ai-request";
import { fileToDataUrl } from "@/lib/image";
import { pageHead } from "@/lib/seo";
import { useAiStream } from "@/lib/use-ai";

export const Route = createFileRoute("/doubts")({
  head: () => pageHead("Ask a Doubt", "Upload a photo of any question and get a step-by-step answer from Eklavya Guru."),
  component: DoubtsPage,
});

type Message = { role: "user" | "assistant"; text: string; image?: string };

function DoubtsPage() {
  const { profile, t } = useStudent();
  const ai = useAiStream();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length > 0) endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length, ai.text]);

  const pickImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setImageError(false);
    try {
      const dataUrl = await fileToDataUrl(file);
      if (dataUrl.length > MAX_IMAGE_CHARS) throw new Error("Image too large");
      setImage(dataUrl);
    } catch {
      setImageError(true);
    }
  };

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if ((!text && !image) || ai.loading) return;
    const next: Message[] = [...messages, { role: "user", text, ...(image ? { image } : {}) }];
    setMessages(next);
    setDraft("");
    setImage(null);
    const answer = await ai.run({
      task: "doubt",
      profile,
      messages: next.slice(-30).map((m) => ({ role: m.role, text: m.text.slice(0, 8000) })),
      ...(image ? { image } : {}),
    });
    if (answer) {
      setMessages((current) => [...current, { role: "assistant", text: answer }]);
      ai.reset();
    }
  };

  return (
    <>
      <PageIntro
        icon={Camera}
        title={t("Ask a Doubt", "डाउट पूछें")}
        desc={t(
          "Type your question or add a photo of it. Eklavya Guru explains it step by step.",
          "अपना सवाल लिखें या उसकी फोटो डालें। एकलव्य गुरु स्टेप-बाय-स्टेप समझाएंगे।",
        )}
      />
      <section className="glass rounded-4xl p-4 sm:p-6">
        {messages.length === 0 && !ai.loading && (
          <p className="rounded-3xl bg-accent/70 p-4 font-bold text-accent-foreground">
            {t(
              `Hi ${profile.name}! Ask anything from your Class ${profile.classLevel} studies: maths sums, science, grammar, or what to study next.`,
              `नमस्ते ${profile.name}! कक्षा ${profile.classLevel} की पढ़ाई से कुछ भी पूछें: गणित के सवाल, साइंस, ग्रामर, या आगे क्या पढ़ें।`,
            )}
          </p>
        )}
        <div className="space-y-4" aria-live="polite">
          {messages.map((message, index) =>
            message.role === "user" ? (
              <div key={index} className="ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-md bg-primary px-4 py-3 font-semibold text-primary-foreground shadow-glow">
                {message.image && (
                  <img src={message.image} alt={t("Your question photo", "आपके सवाल की फोटो")} className="mb-2 max-h-64 rounded-2xl" />
                )}
                {message.text && <p className="whitespace-pre-wrap">{message.text}</p>}
              </div>
            ) : (
              <div key={index} className="max-w-full rounded-3xl rounded-bl-md bg-paper/85 px-4 py-3 shadow-soft sm:max-w-[92%]">
                <Markdown text={message.text} />
              </div>
            ),
          )}
          {(ai.loading || ai.text) && (
            <div className="max-w-full rounded-3xl rounded-bl-md bg-paper/85 px-4 py-3 shadow-soft sm:max-w-[92%]">
              {ai.text ? (
                <Markdown text={ai.text} />
              ) : (
                <p className="flex items-center gap-2 font-bold text-primary">
                  <Loader2 className="size-5 animate-spin" aria-hidden /> {t("Thinking…", "सोच रहे हैं…")}
                </p>
              )}
            </div>
          )}
          <div ref={endRef} />
        </div>
        {ai.error && (
          <div className="mt-4">
            <AiError code={ai.error} />
          </div>
        )}

        <form onSubmit={send} className="mt-5 space-y-3">
          {image && (
            <div className="relative w-fit">
              <img src={image} alt={t("Photo to send", "भेजने वाली फोटो")} className="max-h-40 rounded-2xl shadow-soft" />
              <button
                type="button"
                aria-label={t("Remove photo", "फोटो हटाएं")}
                onClick={() => setImage(null)}
                className="absolute -right-2 -top-2 grid size-8 place-items-center rounded-full bg-destructive text-destructive-foreground shadow-soft"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          )}
          {imageError && (
            <p role="alert" className="text-sm font-bold text-destructive">
              {t("This photo could not be used. Please try another one.", "यह फोटो नहीं चल पाई। कृपया दूसरी फोटो डालें।")}
            </p>
          )}
          <label htmlFor="doubt-text" className="sr-only">
            {t("Your question", "आपका सवाल")}
          </label>
          <textarea
            id="doubt-text"
            rows={3}
            className={fieldClass}
            value={draft}
            maxLength={4000}
            placeholder={t("Write your doubt here…", "अपना डाउट यहाँ लिखें…")}
            onChange={(event) => setDraft(event.target.value)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-sun px-5 text-sm font-extrabold text-sun-foreground shadow-sun hover:brightness-105">
              <ImagePlus className="size-5" aria-hidden /> {t("Add photo", "फोटो डालें")}
              <input type="file" accept="image/*" className="sr-only" onChange={pickImage} />
            </label>
            <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-blush px-5 text-sm font-extrabold text-foreground shadow-soft hover:brightness-105">
              <Camera className="size-5" aria-hidden /> {t("Camera", "कैमरा")}
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pickImage} />
            </label>
            {messages.length > 0 && !ai.loading && (
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-full font-bold"
                onClick={() => {
                  setMessages([]);
                  ai.reset();
                }}
              >
                <RotateCcw aria-hidden /> {t("New doubt", "नया डाउट")}
              </Button>
            )}
            {ai.loading ? (
              <Button type="button" variant="outline" className="ml-auto h-11 rounded-full px-6 font-bold" onClick={ai.stop}>
                <Square aria-hidden /> {t("Stop", "रोकें")}
              </Button>
            ) : (
              <Button type="submit" variant="sky" className="ml-auto h-11 px-7" disabled={!draft.trim() && !image}>
                <Send aria-hidden /> {t("Ask", "पूछें")}
              </Button>
            )}
          </div>
        </form>
      </section>
    </>
  );
}
