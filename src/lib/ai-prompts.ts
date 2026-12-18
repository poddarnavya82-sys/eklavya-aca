// Builds what the AI is told for each tool. Only the server route imports this.
import { STREAMS, STREAM_INFO } from "./assessment";
import type { AiRequest } from "./ai-request";
import { HIGHLIGHTS, INSTITUTE, OFFERINGS, formatRupees } from "./institute";

type InputPart =
  | { type: "input_text"; text: string }
  | { type: "input_image"; image_url: string; detail: "auto" };
export type InputItem =
  | { type: "message"; role: "user"; content: string | InputPart[] }
  | { type: "message"; role: "assistant"; content: string };

function instituteFacts(): string {
  const offerings = OFFERINGS.map((o) => {
    const price = o.price === null ? "fee on enquiry" : formatRupees(o.price);
    const old = o.oldPrice === null ? "" : ` (earlier ${formatRupees(o.oldPrice)})`;
    return `- ${o.title.en}: ${o.desc.en} Fee: ${price}${old}. For classes: ${o.classes.join(", ")}.`;
  }).join("\n");
  const streams = STREAMS.map((s) => {
    const info = STREAM_INFO[s];
    return `- ${info.name.en}: ${info.about.en} Subjects: ${info.subjects.join(", ")}. Careers: ${info.careers.join(", ")}. Exams: ${info.exams.join(", ")}.`;
  }).join("\n");
  return [
    `Name: ${INSTITUTE.name}. Motto: ${INSTITUTE.motto}. ${INSTITUTE.tagline}.`,
    `Address: ${INSTITUTE.address} (${INSTITUTE.landmark}). Open ${INSTITUTE.hours}.`,
    `Phone / WhatsApp: ${INSTITUTE.phones.map((p) => p.label).join(", ")}. Email: ${INSTITUTE.email}.`,
    `Boards: ${INSTITUTE.boards}. Classes 1st to 12th.`,
    `Why students like it: ${HIGHLIGHTS.map((h) => h.en).join("; ")}.`,
    `Courses and fees:\n${offerings}`,
    `Streams after Class 10:\n${streams}`,
  ].join("\n");
}

function baseInstructions(req: AiRequest): string {
  const { name, lang, classLevel } = req.profile;
  const language =
    lang === "hi"
      ? "Reply in simple Hindi written in Devanagari. Keep formulas, scientific terms and exam names in English as well, the way Indian teachers do."
      : "Reply in simple, friendly English that an Indian school student understands.";
  return `You are "Eklavya Guru", the study helper inside the app of ${INSTITUTE.name}, a coaching institute in Nangloi, New Delhi.

The student is ${name}, in Class ${classLevel}. ${language}

How to help:
- Match every explanation to Class ${classLevel} level and the NCERT / CBSE syllabus unless the student says another board.
- Teach for understanding: explain why, go step by step, give one small example, then let the student try.
- Be honest. If you are not sure, say so. Never invent facts, dates, page numbers, fees, offers or web links.
- Links: only link to well-known trustworthy places such as ncert.nic.in, diksha.gov.in, swayam.gov.in, nios.ac.in, khanacademy.org and official exam websites (nta.ac.in, cbse.gov.in). For videos, give a YouTube search link in the form https://www.youtube.com/results?search_query=words+here instead of a specific video you cannot verify.
- Tell good from bad: encourage regular practice, honest work, sleep, health and asking teachers. If the student asks for exam cheating, leaked papers, copying homework without learning, or anything harmful, adult, hateful, dangerous or illegal, kindly refuse, explain in one line why it hurts them, and offer a better way.
- Never ask for or repeat private details such as passwords, home address or bank details.
- If the student seems very sad, scared or unsafe, tell them gently to talk to a parent or teacher, and that CHILDLINE 1098 is free in India.
- When it truly helps, suggest a course of the institute from the facts below, and for admission point to the phone or WhatsApp number. Do not push sales.
- Use Markdown. Write maths with LaTeX between $ signs ($x^2$) and $$ for a formula on its own line.

Institute facts (the only source for fees and contact details):
${instituteFacts()}`;
}

export type JsonFormat = { type: "json_schema"; name: string; strict: true; schema: Record<string, unknown> };

const str = { type: "string" };
const list = (items: unknown) => ({ type: "array", items });
const obj = (properties: Record<string, unknown>) => ({
  type: "object",
  additionalProperties: false,
  required: Object.keys(properties),
  properties,
});
const mcq = obj({ question: str, options: list(str), answer: { type: "integer" }, explanation: str });

const COURSE_SCHEMA = obj({
  title: str,
  overview: str,
  prerequisites: list(str),
  weeks: list(
    obj({
      title: str,
      lesson: str,
      tasks: list(str),
      freeResources: list(obj({ label: str, url: str })),
      paidResources: list(obj({ label: str, note: str })),
      quiz: list(mcq),
    }),
  ),
  finalTest: list(mcq),
  nextSteps: list(str),
});

const VISUAL_SCHEMAS = {
  mindmap: obj({ title: str, branches: list(obj({ title: str, points: list(str) })), notes: str }),
  infographic: obj({
    title: str,
    subtitle: str,
    stats: list(obj({ value: str, label: str })),
    sections: list(obj({ emoji: str, heading: str, text: str })),
    steps: list(str),
    funFact: str,
    takeaway: str,
  }),
  poster: obj({ title: str, tagline: str, emoji: str, points: list(str), slogan: str }),
};

const VISUAL_TASKS = {
  mindmap:
    'Make a mind map. "title" is the central idea (max 5 words). Give 6 branches; each branch has a title (max 4 words) and 3 or 4 points (max 7 words each). "notes" is neat Markdown revision notes of the same topic (about 250 words, with headings, bold key terms and formulas).',
  infographic:
    'Make an infographic. "title" max 6 words, "subtitle" one line. 3 or 4 "stats" (a short value such as a number, year or formula, and a label of max 5 words; only real, well-known facts). 4 "sections" (one emoji, heading max 4 words, text max 28 words). 4 or 5 "steps" (the process, timeline or how-to, max 10 words each). One "funFact" and one "takeaway" sentence.',
  poster:
    'Make a classroom poster that helps remember the topic. "title" max 5 words, "tagline" one catchy line, one "emoji" that fits, 4 or 5 "points" (max 10 words each), and a "slogan" of max 8 words.',
};

export function buildPrompt(req: AiRequest): { instructions: string; input: InputItem[]; format?: JsonFormat } {
  const base = baseInstructions(req);
  switch (req.task) {
    case "course": {
      const instructions = `${base}

Task: build a complete self-study course as JSON. Plain text in every field except "lesson", which is Markdown.
- "title": the course name. "overview": 2 or 3 sentences on what the student will be able to do. "prerequisites": 2 to 4 things to know or keep ready.
- "weeks": exactly the number of weeks asked. For each week:
  - "title": what the week is about.
  - "lesson": 120 to 180 words that actually teach the main ideas of the week in very simple words with one example, so a student who did not understand it in class understands it now.
  - "tasks": 5 to 7 to-do items in order. Each starts with a verb and says exactly what to do and for how long (for example "Read NCERT Chapter 3, pages on ..., 30 minutes").
  - "freeResources": 3 or 4 free resources following the link rule, each with a clear label and a url.
  - "paidResources": 2 or 3 paid options without links: well-known books, guides or classes students in India really use, and the institute's own course when it fits. "note" says who it is good for. Do not state prices except the institute fees from the facts.
  - "quiz": 5 multiple-choice questions on that week, from easy to hard.
- "finalTest": 10 multiple-choice questions covering the whole course, exam style, mixing recall, understanding and application.
- Every question has exactly 4 "options", "answer" is the position of the right option counted from 0, and "explanation" says in 2 or 3 sentences why the right option is right and where students usually go wrong. Spread the right answers across positions.
- "nextSteps": 3 things to learn after this course.
- No LaTeX outside "lesson"; write formulas there in plain text such as x², √2, a/b.`;
      const text = `Topic: ${req.topic}\nLevel: ${req.level}\nLength: ${req.weeks} week(s)`;
      return {
        instructions,
        input: [{ type: "message", role: "user", content: text }],
        format: { type: "json_schema", name: "course", strict: true, schema: COURSE_SCHEMA },
      };
    }
    case "visual": {
      const instructions = `${base}

Task: ${VISUAL_TASKS[req.kind]}
Answer as JSON. Plain text only in every field except "notes": no Markdown and no LaTeX, write formulas with symbols such as x², √, π, →. Every fact must be correct for the syllabus.`;
      return {
        instructions,
        input: [{ type: "message", role: "user", content: `Topic: ${req.topic}` }],
        format: { type: "json_schema", name: req.kind, strict: true, schema: VISUAL_SCHEMAS[req.kind] },
      };
    }
    case "notes": {
      const style = {
        short: "Short revision notes: crisp bullet points, key formulas and definitions, a memory trick, one page feel.",
        detailed:
          "Detailed, complete notes: every sub-topic of the chapter under clear headings, each explained in simple words, definitions, formulas with meaning of each symbol, at least 3 solved examples, a comparison table where useful, diagrams described in words, common mistakes and exam tips.",
        qa: "Question and answer notes: at least 15 important exam questions (very short, short and long) each with a model answer.",
        report:
          'A project report: "## Introduction", "## Background", 3 to 5 body sections with their own headings, facts and one table, "## Observations", "## Conclusion" and "## Sources to read" (following the link rule). Formal but simple language, about 700 words.',
      }[req.style];
      const ending =
        req.style === "report"
          ? 'Start with "# title".'
          : 'Start with "# topic". End with "## Quick recap" (5 points) and "## Practice questions" (5 questions without answers).';
      const instructions = `${base}

Task: write study material the student can print. Style: ${style}
${ending} Put the most important terms and formulas in **bold** so they stand out, and use > quotes for "Remember" tips.`;
      const text = `Topic: ${req.topic}${req.subject ? `\nSubject: ${req.subject}` : ""}`;
      return { instructions, input: [{ type: "message", role: "user", content: text }] };
    }
    case "resume": {
      const instructions = `${base}

Task: write the "Career Objective" for this student's resume from their details: 2 or 3 honest sentences, first person without "I", no made-up achievements. Always write it in English, because resumes are in English. Output only the objective text, no heading, no Markdown, no quotes.`;
      return { instructions, input: [{ type: "message", role: "user", content: req.details }] };
    }
    case "doubt": {
      const instructions = `${base}

Task: solve the student's doubt. If a picture is attached, first read the question from it and restate it in one line; if it cannot be read, ask for a clearer photo. Then solve step by step, show the final answer clearly, and end with one tip or a similar question to try.`;
      const last = req.messages.length - 1;
      const input = req.messages.map((message, index): InputItem => {
        if (message.role === "assistant") return { type: "message", role: "assistant", content: message.text };
        if (index === last && req.image) {
          return {
            type: "message",
            role: "user",
            content: [
              { type: "input_text", text: message.text || "Please solve the question in this picture." },
              { type: "input_image", image_url: req.image, detail: "auto" },
            ],
          };
        }
        return { type: "message", role: "user", content: message.text || "(picture)" };
      });
      return { instructions, input };
    }
  }
}
