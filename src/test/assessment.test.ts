import { describe, expect, it } from "vitest";
import { QUESTIONS, scoreAssessment, type Stream } from "@/lib/assessment";
import { offeringsForClass } from "@/lib/institute";

const allOf = (s: Stream) => Object.fromEntries(QUESTIONS.map((q) => [q.id, s]));

describe("stream finder", () => {
  it("gives no result until every question is answered", () => {
    const answers: Record<string, Stream> = allOf("arts");
    delete answers["q3"];
    expect(scoreAssessment(answers)).toBeNull();
  });

  it("picks the stream chosen most often", () => {
    for (const s of ["pcm", "pcb", "commerce", "arts"] as const) {
      expect(scoreAssessment(allOf(s))?.top).toBe(s);
    }
    const mixed: Record<string, Stream> = { ...allOf("pcm"), q1: "commerce", q2: "commerce", q3: "commerce", q4: "commerce", q5: "commerce", q6: "commerce" };
    const r = scoreAssessment(mixed);
    expect(r?.top).toBe("commerce");
    expect(r?.percent.commerce).toBe(60);
    expect(r?.percent.pcm).toBe(40);
  });
});

describe("courses follow the student's class", () => {
  it("shows the Class 10 batch only to Class 10", () => {
    expect(offeringsForClass(10).map((o) => o.id)).toContain("c10-eklavya");
    expect(offeringsForClass(9).map((o) => o.id)).not.toContain("c10-eklavya");
    expect(offeringsForClass(3).map((o) => o.id)).toContain("c1-5");
    expect(offeringsForClass(3).map((o) => o.id)).not.toContain("c6-10");
  });
});

import { courseProgress, parseCourse, type SavedCourse } from "@/lib/course";

describe("course certificate", () => {
  const q = (answer: number) => ({ question: "q", options: ["a", "b", "c", "d"], answer, explanation: "e" });
  const raw = JSON.stringify({
    title: "T",
    overview: "o",
    prerequisites: [],
    weeks: [{ title: "w", lesson: "l", tasks: ["one", "two"], freeResources: [], paidResources: [], quiz: [q(1)] }],
    finalTest: [q(0), q(1), q(2), q(3), q(0)],
    nextSteps: [],
  });
  let n = 0;
  const course = parseCourse(raw, () => `t${n++}`);
  const base = (): SavedCourse => {
    if (!course) throw new Error("course did not parse");
    return { id: "c", createdAt: "", completedAt: null, course, done: {}, quiz: {}, finalAnswers: {}, finalSubmitted: false };
  };
  const allDone = () => Object.fromEntries(base().course.weeks.flatMap((w) => w.tasks.map((task) => [task.id, true])));

  it("is given only when every to-do is ticked and the final test is passed with 60%", () => {
    const pass = { "0": 0, "1": 1, "2": 2, "3": 0, "4": 3 }; // 3 of 5 right = 60%
    expect(courseProgress({ ...base(), done: allDone(), finalAnswers: pass, finalSubmitted: true }).complete).toBe(true);
    expect(courseProgress({ ...base(), done: allDone(), finalAnswers: pass, finalSubmitted: false }).complete).toBe(false);
    expect(courseProgress({ ...base(), done: {}, finalAnswers: pass, finalSubmitted: true }).complete).toBe(false);
    const fail = { "0": 0, "1": 1, "2": 0, "3": 0, "4": 3 }; // 2 of 5 = 40%
    const failed = courseProgress({ ...base(), done: allDone(), finalAnswers: fail, finalSubmitted: true });
    expect(failed.finalPercent).toBe(40);
    expect(failed.complete).toBe(false);
  });

  it("rejects a cut-off answer from the AI", () => {
    expect(parseCourse(raw.slice(0, 80), () => "x")).toBeNull();
  });
});
