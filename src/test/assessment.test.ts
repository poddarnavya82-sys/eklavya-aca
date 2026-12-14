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
