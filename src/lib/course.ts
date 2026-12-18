// A course built by the AI: what it contains, how it is kept on the device and when it counts as finished.
import { z } from "zod";

const mcqSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).min(2).max(6),
  answer: z.number().int().min(0),
  explanation: z.string(),
});
export type Mcq = z.infer<typeof mcqSchema>;

const courseSchema = z.object({
  title: z.string(),
  overview: z.string(),
  prerequisites: z.array(z.string()),
  weeks: z
    .array(
      z.object({
        title: z.string(),
        lesson: z.string(),
        tasks: z.array(z.string()),
        freeResources: z.array(z.object({ label: z.string(), url: z.string() })),
        paidResources: z.array(z.object({ label: z.string(), note: z.string() })),
        quiz: z.array(mcqSchema),
      }),
    )
    .min(1),
  finalTest: z.array(mcqSchema).min(1),
  nextSteps: z.array(z.string()),
});

export type Task = { id: string; text: string };
export type Week = Omit<z.infer<typeof courseSchema>["weeks"][number], "tasks"> & { tasks: Task[] };
export type Course = Omit<z.infer<typeof courseSchema>, "weeks"> & { weeks: Week[] };

export type SavedCourse = {
  id: string;
  createdAt: string;
  completedAt: string | null;
  course: Course;
  /** Ticked to-do items, by task id. */
  done: Record<string, boolean>;
  /** Chosen option per weekly quiz question, keyed "week-question". */
  quiz: Record<string, number>;
  finalAnswers: Record<string, number>;
  finalSubmitted: boolean;
};

const fixMcq = (q: Mcq): Mcq => ({ ...q, answer: Math.min(q.answer, q.options.length - 1) });

/** Reads the AI's answer. Null when it is cut off or not a course. */
export function parseCourse(raw: string, newId: () => string): Course | null {
  try {
    const parsed = courseSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    const data = parsed.data;
    return {
      ...data,
      finalTest: data.finalTest.map(fixMcq),
      weeks: data.weeks.map((week) => ({
        ...week,
        quiz: week.quiz.map(fixMcq),
        tasks: week.tasks.map((text) => ({ id: newId(), text })),
      })),
    };
  } catch {
    return null;
  }
}

/** Marks needed in the final test to earn the certificate. */
export const PASS_PERCENT = 60;

export function courseProgress(saved: SavedCourse) {
  const tasks = saved.course.weeks.flatMap((week) => week.tasks);
  const tasksDone = tasks.filter((task) => saved.done[task.id]).length;
  const finalTotal = saved.course.finalTest.length;
  const finalCorrect = saved.course.finalTest.filter((q, i) => saved.finalAnswers[String(i)] === q.answer).length;
  const finalPercent = finalTotal === 0 ? 0 : Math.round((finalCorrect / finalTotal) * 100);
  const passed = saved.finalSubmitted && finalPercent >= PASS_PERCENT;
  return {
    tasksTotal: tasks.length,
    tasksDone,
    finalTotal,
    finalCorrect,
    finalPercent,
    passed,
    /** The certificate needs every to-do ticked and the final test passed. */
    complete: tasks.length > 0 && tasksDone === tasks.length && passed,
  };
}

const COURSES_KEY = "eklavya.courses.v1";
const CERTIFICATES_KEY = "eklavya.certificates.v1";
const MAX_COURSES = 8;

function readList<T>(key: string): T[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? (value as T[]) : [];
  } catch {
    return [];
  }
}

export const loadCourses = () => readList<SavedCourse>(COURSES_KEY).filter((c) => c?.course?.weeks);
export function saveCourses(courses: SavedCourse[]) {
  try {
    window.localStorage.setItem(COURSES_KEY, JSON.stringify(courses.slice(0, MAX_COURSES)));
  } catch {
    // Storage full: the course stays usable until the page is closed.
  }
}

export type CertificateEntry = { id: string; title: string; date: string };
export const loadCertificates = () => readList<CertificateEntry>(CERTIFICATES_KEY).filter((c) => c?.title);
export function addCertificate(entry: CertificateEntry) {
  const rest = loadCertificates().filter((c) => c.id !== entry.id);
  window.localStorage.setItem(CERTIFICATES_KEY, JSON.stringify([entry, ...rest].slice(0, 20)));
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}
