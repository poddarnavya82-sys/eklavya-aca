import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Compass, RotateCcw } from "lucide-react";
import { useState } from "react";

import { OfferCard, PageIntro, useStudent } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { QUESTIONS, STREAMS, STREAM_INFO, scoreAssessment, type Stream } from "@/lib/assessment";
import { OFFERINGS } from "@/lib/institute";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/stream-finder")({
  head: () => pageHead("Stream Finder", "A 10-question quiz that shows which stream suits you after Class 10, with pathway and resources."),
  component: StreamFinderPage,
});

function StreamFinderPage() {
  const { profile, t, tb } = useStudent();
  const [answers, setAnswers] = useState<Record<string, Stream | undefined>>({});
  const [step, setStep] = useState(0);
  const result = scoreAssessment(answers);
  const question = QUESTIONS[Math.min(step, QUESTIONS.length - 1)];

  const intro = (
    <PageIntro
      icon={Compass}
      title={t("Stream Finder", "स्ट्रीम फाइंडर")}
      desc={t("Answer 10 easy questions. There are no wrong answers.", "10 आसान सवालों के जवाब दें। कोई जवाब गलत नहीं है।")}
    />
  );

  if (!result || !question) {
    if (!question) return intro;
    return (
      <>
        {intro}
        <section className="glass rounded-4xl p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div
              className="h-3 flex-1 overflow-hidden rounded-full bg-paper/80"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={QUESTIONS.length}
              aria-valuenow={step}
              aria-label={t("Quiz progress", "क्विज़ की प्रगति")}
            >
              <div
                className="h-full rounded-full bg-linear-to-r from-sky-deep via-blush-deep to-sun-warm transition-all"
                style={{ width: `${(step / QUESTIONS.length) * 100}%` }}
              />
            </div>
            <span className="text-sm font-extrabold text-muted-foreground">
              {step + 1} / {QUESTIONS.length}
            </span>
          </div>
          <h2 className="text-2xl font-black">{tb(question.text)}</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {question.options.map((option) => {
              const active = answers[question.id] === option.stream;
              return (
                <button
                  key={option.stream}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setAnswers((current) => ({ ...current, [question.id]: option.stream }));
                    setStep((current) => current + 1);
                  }}
                  className={
                    "rounded-3xl border p-4 text-left text-base font-bold transition hover:-translate-y-0.5 " +
                    (active ? "border-sun-warm bg-sun text-sun-foreground shadow-sun" : "border-input bg-paper/75 hover:bg-accent")
                  }
                >
                  {tb(option.text)}
                </button>
              );
            })}
          </div>
          {step > 0 && (
            <Button variant="ghost" className="mt-5 rounded-full font-bold" onClick={() => setStep((current) => current - 1)}>
              <ArrowLeft aria-hidden /> {t("Back", "पीछे")}
            </Button>
          )}
        </section>
      </>
    );
  }

  const info = STREAM_INFO[result.top];
  const offers = OFFERINGS.filter((offer) => info.offeringIds.includes(offer.id));
  const pathway = [
    profile.classLevel <= 10
      ? t(
          `Now (Class ${profile.classLevel}): build strong basics in Maths, Science and English, and score well in Class 10 boards.`,
          `अभी (कक्षा ${profile.classLevel}): गणित, साइंस और इंग्लिश की नींव मज़बूत करें और कक्षा 10 बोर्ड में अच्छे अंक लाएं।`,
        )
      : t(
          `Now (Class ${profile.classLevel}): give full focus to your stream subjects and board exams.`,
          `अभी (कक्षा ${profile.classLevel}): अपनी स्ट्रीम के विषयों और बोर्ड परीक्षा पर पूरा ध्यान दें।`,
        ),
    t(`Class 11 and 12: take ${info.subjects.slice(0, 3).join(", ")}.`, `कक्षा 11 और 12: ${info.subjects.slice(0, 3).join(", ")} लें।`),
    t(`Prepare for: ${info.exams.join(", ")}.`, `इन परीक्षाओं की तैयारी करें: ${info.exams.join(", ")}।`),
    t(`After that: ${info.careers.join(", ")}.`, `उसके बाद: ${info.careers.join(", ")}।`),
  ];

  return (
    <>
      {intro}
      <section className="glass rounded-4xl p-6 sm:p-8">
        <p className="text-sm font-extrabold uppercase tracking-wide text-muted-foreground">
          {t(`${profile.name}, your best match is`, `${profile.name}, आपके लिए सबसे सही है`)}
        </p>
        <h2 className="text-watercolor mt-1 text-4xl font-black sm:text-5xl">{tb(info.name)}</h2>
        <p className="mt-3 text-lg font-semibold">{tb(info.about)}</p>
        <div className="mt-6 space-y-3">
          {STREAMS.map((stream) => (
            <div key={stream}>
              <div className="mb-1 flex justify-between text-sm font-extrabold">
                <span>{tb(STREAM_INFO[stream].name)}</span>
                <span>{result.percent[stream]}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-paper/80">
                <div
                  className={"h-full rounded-full " + (stream === result.top ? "bg-linear-to-r from-sky-deep to-blush-deep" : "bg-sky")}
                  style={{ width: `${result.percent[stream]}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="glass rounded-4xl p-6">
          <h2 className="text-2xl font-black">{t("Your pathway", "आपका रास्ता")}</h2>
          <ol className="mt-4 space-y-4">
            {pathway.map((text, index) => (
              <li key={index} className="flex gap-3 font-semibold">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sun font-display font-black text-sun-foreground">
                  {index + 1}
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </section>
        <section className="glass rounded-4xl p-6">
          <h2 className="text-2xl font-black">{t("Free resources", "फ्री रिसोर्स")}</h2>
          <ul className="mt-4 space-y-3">
            {info.resources.map((resource) => (
              <li key={resource.url}>
                <a href={resource.url} target="_blank" rel="noopener noreferrer" className="font-bold text-primary underline underline-offset-4">
                  {resource.label}
                </a>
              </li>
            ))}
          </ul>
          <h3 className="mt-6 text-lg font-black">{t("Subjects", "विषय")}</h3>
          <p className="font-semibold">{info.subjects.join(" · ")}</p>
        </section>
      </div>

      {offers.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-2xl font-black">{t("Courses we suggest for you", "आपके लिए सुझाए गए कोर्स")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild variant="sky" className="h-11 px-6">
          <Link to="/course-builder">{t("Build a course for this stream", "इस स्ट्रीम का कोर्स बनाओ")}</Link>
        </Button>
        <Button
          variant="outline"
          className="h-11 rounded-full px-6 font-bold"
          onClick={() => {
            setAnswers({});
            setStep(0);
          }}
        >
          <RotateCcw aria-hidden /> {t("Take the quiz again", "क्विज़ फिर से दें")}
        </Button>
      </div>
    </>
  );
}
