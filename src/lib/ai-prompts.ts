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

export function buildPrompt(req: AiRequest): { instructions: string; input: InputItem[] } {
  const base = baseInstructions(req);
  switch (req.task) {
    case "course": {
      const instructions = `${base}

Task: build a complete self-study course. Structure it exactly like this:
# course title
A short overview and what the student will be able to do at the end.
## Before you start (what to know, what to keep ready)
## Roadmap (a table: week, what you learn, time needed)
Then one "## Week N: title" section per week, each with: Goals, Lessons in order (numbered steps saying exactly what to study and how), Practice (tasks to do), Free resources (links, following the link rule), and a Mini quiz of 3 questions.
## Final project or test
## How to check your progress
## Answers to the mini quizzes
## Where to go next
Keep it practical so the student never wonders what to do next.`;
      const text = `Topic: ${req.topic}\nLevel: ${req.level}\nLength: ${req.weeks} week(s)`;
      return { instructions, input: [{ type: "message", role: "user", content: text }] };
    }
    case "notes": {
      const style = {
        short: "Short revision notes: crisp bullet points, key formulas and definitions, one page feel.",
        detailed:
          "Detailed notes: clear headings, explanations, solved examples, diagrams described in words, common mistakes.",
        qa: "Question and answer notes: important exam questions (very short, short and long) each with a model answer.",
      }[req.style];
      const instructions = `${base}

Task: write study notes the student can print. Style: ${style}
Start with "# topic". End with "## Quick recap" (5 points) and "## Practice questions" (5 questions without answers).`;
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
