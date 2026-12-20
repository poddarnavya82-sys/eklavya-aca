import { Link, createFileRoute } from "@tanstack/react-router";
import { Award, Check, ListChecks, Loader2, Lock, Pencil, Plus, Route as RouteIcon, Sparkles, Square, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Certificate } from "@/components/Certificate";
import { DocFrame } from "@/components/DocFrame";
import { ExportBar } from "@/components/ExportBar";
import { Markdown } from "@/components/Markdown";
import { McqItem } from "@/components/Mcq";
import { AiError, Chips, PageIntro, fieldClass, useStudent } from "@/components/bits";
import { Button } from "@/components/ui/button";
import {
  PASS_PERCENT,
  addCertificate,
  courseProgress,
  loadCertificates,
  loadCourses,
  parseCourse,
  saveCourses,
  type Course,
  type SavedCourse,
  type Week,
} from "@/lib/course";
import { pageHead } from "@/lib/seo";
import { useAiStream } from "@/lib/use-ai";

export const Route = createFileRoute("/course-builder")({
  head: () => pageHead("Course Builder", "A full course for any topic with to-do lists, free and paid resources, real tests and a certificate."),
  component: CourseBuilderPage,
});

type Level = "beginner" | "intermediate" | "advanced";

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const isLink = (url: string) => /^https:\/\//.test(url);

function CourseBuilderPage() {
  const { profile, t } = useStudent();
  const ai = useAiStream();
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<Level>("beginner");
  const [weeks, setWeeks] = useState(2);
  const [courses, setCourses] = useState<SavedCourse[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [unreadable, setUnreadable] = useState(false);
  const [editing, setEditing] = useState(false);
  const [onResume, setOnResume] = useState<string[]>([]);
  const courseRef = useRef<HTMLDivElement>(null);
  const certRef = useRef<HTMLDivElement>(null);
  const ready = topic.trim().length >= 2;

  useEffect(() => {
    const saved = loadCourses();
    setCourses(saved);
    setActiveId(saved[0]?.id ?? null);
    setOnResume(loadCertificates().map((c) => c.id));
  }, []);

  const active = courses.find((c) => c.id === activeId) ?? null;

  const change = (fn: (saved: SavedCourse) => SavedCourse) => {
    if (!activeId) return;
    setCourses((current) => {
      const next = current.map((saved) => {
        if (saved.id !== activeId) return saved;
        const updated = fn(saved);
        // The day the last to-do is ticked and the final test is passed goes on the certificate.
        return courseProgress(updated).complete && !updated.completedAt
          ? { ...updated, completedAt: new Date().toISOString() }
          : updated;
      });
      saveCourses(next);
      return next;
    });
  };
  const changeCourse = (fn: (course: Course) => Course) => change((saved) => ({ ...saved, course: fn(saved.course) }));
  const changeWeek = (index: number, fn: (week: Week) => Week) =>
    changeCourse((course) => ({ ...course, weeks: course.weeks.map((week, i) => (i === index ? fn(week) : week)) }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!ready || ai.loading) return;
    setUnreadable(false);
    const answer = await ai.run({ task: "course", profile, topic: topic.trim(), level, weeks });
    if (!answer) return;
    const course = parseCourse(answer, newId);
    if (!course) {
      setUnreadable(true);
      return;
    }
    const saved: SavedCourse = {
      id: newId(),
      createdAt: new Date().toISOString(),
      completedAt: null,
      course,
      done: {},
      quiz: {},
      finalAnswers: {},
      finalSubmitted: false,
    };
    setCourses((current) => {
      const next = [saved, ...current];
      saveCourses(next);
      return next;
    });
    setActiveId(saved.id);
    setEditing(false);
    setTopic("");
    ai.reset();
  };

  const removeCourse = (id: string) => {
    setCourses((current) => {
      const next = current.filter((c) => c.id !== id);
      saveCourses(next);
      return next;
    });
    if (activeId === id) setActiveId(null);
  };

  const progress = active ? courseProgress(active) : null;

  return (
    <>
      <PageIntro
        icon={RouteIcon}
        title={t("Course Builder", "कोर्स बिल्डर")}
        desc={t(
          "Write any topic. You get lessons, a to-do list, free and paid resources, real tests and a certificate at the end.",
          "कोई भी टॉपिक लिखें। लेसन, टू-डू लिस्ट, फ्री और पेड रिसोर्स, असली टेस्ट और आख़िर में सर्टिफिकेट मिलेगा।",
        )}
      />
      <form onSubmit={(event) => void submit(event)} className="glass space-y-5 rounded-4xl p-6 sm:p-8">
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
          options={[1, 2, 3, 4, 6, 8].map((n) => ({ value: n, label: t(`${n} week${n > 1 ? "s" : ""}`, `${n} हफ्ते`) }))}
        />
        {ai.error && <AiError code={ai.error} />}
        {unreadable && <AiError code="failed" />}
        {ai.loading ? (
          <div role="status" className="flex flex-wrap items-center gap-3 rounded-3xl bg-accent/70 p-4 font-bold text-accent-foreground">
            <Loader2 className="size-5 animate-spin" aria-hidden />
            <span className="min-w-0 flex-1">
              {t(
                "Eklavya Guru is building your course. A full course takes 1 to 3 minutes, please keep this page open.",
                "एकलव्य गुरु आपका कोर्स बना रहे हैं। पूरा कोर्स बनने में 1 से 3 मिनट लगते हैं, यह पेज खुला रखें।",
              )}
            </span>
            <Button type="button" size="sm" variant="outline" className="rounded-full" onClick={ai.stop}>
              <Square aria-hidden /> {t("Stop", "रोकें")}
            </Button>
          </div>
        ) : (
          <Button type="submit" variant="sky" className="h-12 px-8 text-base" disabled={!ready}>
            <Sparkles aria-hidden /> {t("Build my course", "मेरा कोर्स बनाओ")}
          </Button>
        )}
      </form>

      {courses.length > 0 && (
        <section className="mt-6" aria-labelledby="my-courses">
          <h2 id="my-courses" className="mb-3 text-xl font-black">
            {t("My courses", "मेरे कोर्स")}
          </h2>
          <div className="flex flex-wrap gap-2">
            {courses.map((saved) => {
              const p = courseProgress(saved);
              const isActive = saved.id === activeId;
              return (
                <button
                  key={saved.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setActiveId(saved.id);
                    setEditing(false);
                  }}
                  className={
                    "max-w-full rounded-full border px-4 py-2 text-left text-sm font-bold transition " +
                    (isActive ? "border-primary bg-primary text-primary-foreground shadow-glow" : "border-input bg-paper/75 hover:bg-accent")
                  }
                >
                  <span className="block max-w-56 truncate">{saved.course.title}</span>
                  <span className="block text-xs opacity-80">
                    {p.complete ? t("Completed", "पूरा हुआ") : `${p.tasksDone}/${p.tasksTotal} ${t("done", "पूरे")}`}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {active && progress && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap gap-3">
            <Button variant={editing ? "sky" : "sun"} className="h-11 px-6" onClick={() => setEditing((value) => !value)}>
              {editing ? <Check aria-hidden /> : <Pencil aria-hidden />}
              {editing ? t("Done editing", "एडिट पूरा") : t("Edit course", "कोर्स एडिट करें")}
            </Button>
            <Button variant="outline" className="h-11 rounded-full font-bold" onClick={() => removeCourse(active.id)}>
              <Trash2 aria-hidden /> {t("Delete course", "कोर्स हटाएं")}
            </Button>
          </div>

          <DocFrame frameRef={courseRef} label={t("Course", "कोर्स")} footer={profile.name}>
            {editing ? (
              <div className="space-y-3">
                <label className="block text-sm font-extrabold" htmlFor="edit-title">
                  {t("Course name", "कोर्स का नाम")}
                </label>
                <input
                  id="edit-title"
                  className={fieldClass}
                  value={active.course.title}
                  onChange={(event) => changeCourse((course) => ({ ...course, title: event.target.value }))}
                />
                <label className="block text-sm font-extrabold" htmlFor="edit-overview">
                  {t("About this course", "कोर्स के बारे में")}
                </label>
                <textarea
                  id="edit-overview"
                  rows={3}
                  className={fieldClass}
                  value={active.course.overview}
                  onChange={(event) => changeCourse((course) => ({ ...course, overview: event.target.value }))}
                />
              </div>
            ) : (
              <>
                <h2 className="font-display text-3xl font-black leading-tight sm:text-4xl">{active.course.title}</h2>
                <p className="mt-2 text-base font-semibold text-foreground/85">{active.course.overview}</p>
              </>
            )}
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-sm font-extrabold">
                <span>{t("Your progress", "आपकी प्रगति")}</span>
                <span>
                  {progress.tasksDone} / {progress.tasksTotal}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-linear-to-r from-sky-deep via-blush-deep to-sun-warm transition-all"
                  style={{ width: `${progress.tasksTotal ? (progress.tasksDone / progress.tasksTotal) * 100 : 0}%` }}
                />
              </div>
            </div>
            {active.course.prerequisites.length > 0 && (
              <div className="mt-5 rounded-3xl bg-accent/70 p-4">
                <h3 className="font-display text-lg font-black">{t("Before you start", "शुरू करने से पहले")}</h3>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm font-semibold">
                  {active.course.prerequisites.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {active.course.weeks.map((week, weekIndex) => (
              <section key={weekIndex} className="mt-8 border-t-2 border-dashed border-border pt-6">
                <p className="w-fit rounded-full bg-sun px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-sun-foreground">
                  {t(`Week ${weekIndex + 1}`, `हफ्ता ${weekIndex + 1}`)}
                </p>
                {editing ? (
                  <div className="mt-3 space-y-3">
                    <input
                      aria-label={t(`Week ${weekIndex + 1} name`, `हफ्ता ${weekIndex + 1} का नाम`)}
                      className={fieldClass}
                      value={week.title}
                      onChange={(event) => changeWeek(weekIndex, (w) => ({ ...w, title: event.target.value }))}
                    />
                    <textarea
                      aria-label={t(`Week ${weekIndex + 1} lesson`, `हफ्ता ${weekIndex + 1} का लेसन`)}
                      rows={7}
                      className={fieldClass}
                      value={week.lesson}
                      onChange={(event) => changeWeek(weekIndex, (w) => ({ ...w, lesson: event.target.value }))}
                    />
                  </div>
                ) : (
                  <>
                    <h3 className="mt-2 font-display text-2xl font-black leading-tight">{week.title}</h3>
                    <div className="mt-2">
                      <Markdown text={week.lesson} />
                    </div>
                  </>
                )}

                <h4 className="mt-5 flex items-center gap-2 font-display text-lg font-black">
                  <ListChecks className="size-5 text-primary" aria-hidden /> {t("To-do list", "टू-डू लिस्ट")}
                </h4>
                <ul className="mt-2 space-y-2">
                  {week.tasks.map((task) =>
                    editing ? (
                      <li key={task.id} className="flex items-center gap-2">
                        <input
                          aria-label={t("To-do", "टू-डू")}
                          className={fieldClass}
                          value={task.text}
                          onChange={(event) =>
                            changeWeek(weekIndex, (w) => ({
                              ...w,
                              tasks: w.tasks.map((item) => (item.id === task.id ? { ...item, text: event.target.value } : item)),
                            }))
                          }
                        />
                        <button
                          type="button"
                          aria-label={t("Remove this to-do", "यह टू-डू हटाएं")}
                          onClick={() => changeWeek(weekIndex, (w) => ({ ...w, tasks: w.tasks.filter((item) => item.id !== task.id) }))}
                          className="grid size-10 shrink-0 place-items-center rounded-full bg-destructive/10 text-destructive"
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      </li>
                    ) : (
                      <li key={task.id}>
                        <label
                          className={
                            "flex cursor-pointer items-start gap-3 rounded-2xl border-2 px-3 py-2.5 font-semibold transition " +
                            (active.done[task.id] ? "border-success bg-success/10 text-foreground/60 line-through" : "border-input bg-paper hover:bg-accent")
                          }
                        >
                          <input
                            type="checkbox"
                            className="mt-1 size-5 shrink-0 accent-(--success)"
                            checked={active.done[task.id] ?? false}
                            onChange={(event) => change((saved) => ({ ...saved, done: { ...saved.done, [task.id]: event.target.checked } }))}
                          />
                          <span className="min-w-0">{task.text}</span>
                        </label>
                      </li>
                    ),
                  )}
                </ul>
                {editing && (
                  <Button
                    variant="outline"
                    className="mt-2 rounded-full font-bold"
                    onClick={() => changeWeek(weekIndex, (w) => ({ ...w, tasks: [...w.tasks, { id: newId(), text: "" }] }))}
                  >
                    <Plus aria-hidden /> {t("Add a to-do", "टू-डू जोड़ें")}
                  </Button>
                )}

                <h4 className="mt-6 font-display text-lg font-black">{t("Resources if you want more help", "और मदद के लिए रिसोर्स")}</h4>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl border-2 border-sky-deep bg-sky/25 p-4">
                    <p className="w-fit rounded-full bg-sky-deep px-3 py-0.5 text-xs font-extrabold uppercase tracking-wide text-primary-foreground">
                      {t("Free", "फ्री")}
                    </p>
                    <ul className="mt-2 space-y-2 text-sm font-bold">
                      {week.freeResources.map((resource, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="min-w-0 flex-1">
                            {isLink(resource.url) ? (
                              <a href={resource.url} target="_blank" rel="noopener noreferrer" className="break-words text-primary underline underline-offset-4">
                                {resource.label}
                              </a>
                            ) : (
                              resource.label
                            )}
                          </span>
                          {editing && (
                            <button
                              type="button"
                              aria-label={t("Remove this resource", "यह रिसोर्स हटाएं")}
                              onClick={() => changeWeek(weekIndex, (w) => ({ ...w, freeResources: w.freeResources.filter((_, i) => i !== index) }))}
                              className="text-destructive"
                            >
                              <Trash2 className="size-4" aria-hidden />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-3xl border-2 border-sun-warm bg-sun/35 p-4">
                    <p className="w-fit rounded-full bg-sun-warm px-3 py-0.5 text-xs font-extrabold uppercase tracking-wide text-sun-foreground">
                      {t("Paid", "पेड")}
                    </p>
                    <ul className="mt-2 space-y-2 text-sm font-bold">
                      {week.paidResources.map((resource, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="min-w-0 flex-1">
                            {resource.label}
                            <span className="block text-xs font-semibold text-muted-foreground">{resource.note}</span>
                          </span>
                          {editing && (
                            <button
                              type="button"
                              aria-label={t("Remove this resource", "यह रिसोर्स हटाएं")}
                              onClick={() => changeWeek(weekIndex, (w) => ({ ...w, paidResources: w.paidResources.filter((_, i) => i !== index) }))}
                              className="text-destructive"
                            >
                              <Trash2 className="size-4" aria-hidden />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {week.quiz.length > 0 && (
                  <>
                    <h4 className="mt-6 font-display text-lg font-black">
                      {t(`Week ${weekIndex + 1} quiz`, `हफ्ता ${weekIndex + 1} का क्विज़`)}
                    </h4>
                    <div className="mt-2 space-y-3">
                      {week.quiz.map((q, questionIndex) => {
                        const key = `${weekIndex}-${questionIndex}`;
                        return (
                          <McqItem
                            key={key}
                            number={questionIndex + 1}
                            q={q}
                            chosen={active.quiz[key]}
                            reveal={active.quiz[key] !== undefined}
                            onChoose={(option) => change((saved) => ({ ...saved, quiz: { ...saved.quiz, [key]: option } }))}
                          />
                        );
                      })}
                    </div>
                  </>
                )}
              </section>
            ))}

            {active.course.nextSteps.length > 0 && (
              <section className="mt-8 border-t-2 border-dashed border-border pt-6">
                <h3 className="font-display text-xl font-black">{t("Where to go next", "इसके बाद क्या सीखें")}</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 font-semibold">
                  {active.course.nextSteps.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </section>
            )}
          </DocFrame>
          <ExportBar target={courseRef} title={`Course - ${active.course.title}`} />

          <section className="glass rounded-4xl p-5 sm:p-8" aria-labelledby="final-test">
            <h2 id="final-test" className="text-2xl font-black sm:text-3xl">
              {t("Final test", "फाइनल टेस्ट")}
            </h2>
            <p className="mt-1 text-sm font-bold text-muted-foreground">
              {t(
                `${progress.finalTotal} questions. Score ${PASS_PERCENT}% or more to pass.`,
                `${progress.finalTotal} सवाल। पास होने के लिए ${PASS_PERCENT}% या ज़्यादा अंक लाएं।`,
              )}
            </p>
            <div className="mt-4 space-y-3">
              {active.course.finalTest.map((q, index) => (
                <McqItem
                  key={index}
                  number={index + 1}
                  q={q}
                  chosen={active.finalAnswers[String(index)]}
                  reveal={active.finalSubmitted}
                  onChoose={(option) => change((saved) => ({ ...saved, finalAnswers: { ...saved.finalAnswers, [String(index)]: option } }))}
                />
              ))}
            </div>
            {active.finalSubmitted ? (
              <div role="status" className={"mt-5 rounded-3xl p-5 " + (progress.passed ? "bg-success/15" : "bg-destructive/10")}>
                <p className="font-display text-2xl font-black">
                  {t("Your score:", "आपके अंक:")} {progress.finalCorrect} / {progress.finalTotal} ({progress.finalPercent}%)
                </p>
                <p className="mt-1 font-bold">
                  {progress.passed
                    ? t("You passed. Wonderful work!", "आप पास हो गए। बहुत बढ़िया!")
                    : t(
                        "Not passed yet. Read the explanations above, revise, and try again.",
                        "अभी पास नहीं हुए। ऊपर दी गई व्याख्या पढ़ें, दोहराएं और फिर कोशिश करें।",
                      )}
                </p>
                {!progress.passed && (
                  <Button variant="sun" className="mt-3 h-11 px-6" onClick={() => change((saved) => ({ ...saved, finalAnswers: {}, finalSubmitted: false }))}>
                    {t("Try the test again", "टेस्ट फिर से दें")}
                  </Button>
                )}
              </div>
            ) : (
              <Button
                variant="sky"
                className="mt-5 h-12 px-8 text-base"
                disabled={Object.keys(active.finalAnswers).length < progress.finalTotal}
                onClick={() => change((saved) => ({ ...saved, finalSubmitted: true }))}
              >
                {t("Submit test", "टेस्ट जमा करें")}
              </Button>
            )}
          </section>

          <section className="glass rounded-4xl p-5 sm:p-8" aria-labelledby="certificate">
            <h2 id="certificate" className="flex items-center gap-2 text-2xl font-black sm:text-3xl">
              <Award className="size-7 text-sun-warm" aria-hidden /> {t("Your certificate", "आपका सर्टिफिकेट")}
            </h2>
            {progress.complete && active.completedAt ? (
              <>
                <div className="mt-4">
                  <Certificate certRef={certRef} name={profile.name} course={active.course.title} date={active.completedAt} score={progress.finalPercent} />
                </div>
                <ExportBar target={certRef} title={`Certificate - ${active.course.title}`} />
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {onResume.includes(active.id) ? (
                    <p className="flex items-center gap-2 font-extrabold text-success">
                      <Check className="size-5" aria-hidden /> {t("Added to your resume", "आपके रिज़्यूमे में जोड़ दिया गया")}
                    </p>
                  ) : (
                    <Button
                      variant="sun"
                      className="h-11 px-6"
                      onClick={() => {
                        addCertificate({ id: active.id, title: active.course.title, date: active.completedAt ?? active.createdAt });
                        setOnResume((current) => [...current, active.id]);
                      }}
                    >
                      <Plus aria-hidden /> {t("Add to my resume", "मेरे रिज़्यूमे में जोड़ें")}
                    </Button>
                  )}
                  <Link to="/resume" className="text-sm font-extrabold text-primary underline underline-offset-4">
                    {t("Open resume builder", "रिज़्यूमे बिल्डर खोलें")}
                  </Link>
                </div>
              </>
            ) : (
              <div className="mt-3 flex items-start gap-3 rounded-3xl bg-paper/75 p-4 font-bold">
                <Lock className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
                <ul className="space-y-1">
                  <li className={progress.tasksDone === progress.tasksTotal && progress.tasksTotal > 0 ? "text-success" : ""}>
                    {t(
                      `Tick every to-do (${progress.tasksDone} of ${progress.tasksTotal} done).`,
                      `सारे टू-डू पूरे करें (${progress.tasksTotal} में से ${progress.tasksDone} पूरे)।`,
                    )}
                  </li>
                  <li className={progress.passed ? "text-success" : ""}>
                    {t(`Pass the final test with ${PASS_PERCENT}% or more.`, `फाइनल टेस्ट ${PASS_PERCENT}% या ज़्यादा अंकों से पास करें।`)}
                  </li>
                </ul>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
