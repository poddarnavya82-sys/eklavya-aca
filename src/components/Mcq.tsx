import { CheckCircle2, XCircle } from "lucide-react";

import type { Mcq } from "@/lib/course";
import { useProfile } from "@/lib/profile";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

/** One multiple-choice question. Once `reveal` is on it shows right or wrong and explains why. */
export function McqItem(props: { number: number; q: Mcq; chosen: number | undefined; reveal: boolean; onChoose: (option: number) => void }) {
  const { t } = useProfile();
  const { q, chosen, reveal } = props;
  const correct = chosen === q.answer;
  return (
    <fieldset className="rounded-3xl border border-border bg-paper/80 p-4">
      <legend className="sr-only">{t(`Question ${props.number}`, `प्रश्न ${props.number}`)}</legend>
      <p className="font-bold">
        <span className="mr-2 inline-grid size-7 place-items-center rounded-full bg-sun font-display text-sm font-black text-sun-foreground">
          {props.number}
        </span>
        {q.question}
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {q.options.map((option, index) => {
          const isAnswer = index === q.answer;
          const isChosen = index === chosen;
          const tone = reveal
            ? isAnswer
              ? "border-success bg-success/15"
              : isChosen
                ? "border-destructive bg-destructive/10"
                : "border-input bg-paper/60 opacity-70"
            : isChosen
              ? "border-primary bg-secondary"
              : "border-input bg-paper/60 hover:bg-accent";
          return (
            <button
              key={index}
              type="button"
              disabled={reveal}
              aria-pressed={isChosen}
              onClick={() => props.onChoose(index)}
              className={`flex items-start gap-2 rounded-2xl border-2 px-3 py-2.5 text-left text-sm font-semibold transition ${tone}`}
            >
              <span className="font-display font-black text-primary">{LETTERS[index]}.</span>
              <span className="min-w-0 flex-1">{option}</span>
              {reveal && isAnswer && <CheckCircle2 className="size-5 shrink-0 text-success" aria-hidden />}
              {reveal && isChosen && !isAnswer && <XCircle className="size-5 shrink-0 text-destructive" aria-hidden />}
            </button>
          );
        })}
      </div>
      {reveal && (
        <div
          role="status"
          className={"mt-3 rounded-2xl px-4 py-3 text-sm font-semibold " + (correct ? "bg-success/15" : "bg-destructive/10")}
        >
          <p className={"font-extrabold " + (correct ? "text-success" : "text-destructive")}>
            {correct
              ? t("Correct! Well done.", "सही जवाब! शाबाश।")
              : chosen === undefined
                ? t(`Not answered. The right answer is ${LETTERS[q.answer]}.`, `जवाब नहीं दिया। सही जवाब ${LETTERS[q.answer]} है।`)
                : t(`This is wrong. The right answer is ${LETTERS[q.answer]}.`, `यह गलत है। सही जवाब ${LETTERS[q.answer]} है।`)}
          </p>
          <p className="mt-1">{q.explanation}</p>
        </div>
      )}
    </fieldset>
  );
}
