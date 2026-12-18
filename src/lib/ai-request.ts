// What the app may ask the AI for. Shared by the pages and the server route.
import { z } from "zod";

export const MAX_IMAGE_CHARS = 4_000_000;

const profileSchema = z.object({
  name: z.string().trim().min(1).max(60),
  lang: z.enum(["en", "hi"]),
  classLevel: z.number().int().min(1).max(12),
});

const imageSchema = z
  .string()
  .max(MAX_IMAGE_CHARS)
  .regex(/^data:image\/(jpeg|png|webp);base64,/);

export const aiRequestSchema = z.discriminatedUnion("task", [
  z.object({
    task: z.literal("course"),
    profile: profileSchema,
    topic: z.string().trim().min(2).max(200),
    level: z.enum(["beginner", "intermediate", "advanced"]),
    weeks: z.number().int().min(1).max(12),
  }),
  z.object({
    task: z.literal("notes"),
    profile: profileSchema,
    topic: z.string().trim().min(2).max(200),
    subject: z.string().trim().max(60),
    style: z.enum(["short", "detailed", "qa", "report"]),
  }),
  z.object({
    task: z.literal("visual"),
    profile: profileSchema,
    topic: z.string().trim().min(2).max(200),
    kind: z.enum(["mindmap", "infographic", "poster"]),
  }),
  z.object({
    task: z.literal("resume"),
    profile: profileSchema,
    details: z.string().trim().min(10).max(4000),
  }),
  z.object({
    task: z.literal("doubt"),
    profile: profileSchema,
    messages: z
      .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(8000) }))
      .min(1)
      .max(30),
    image: imageSchema.optional(),
  }),
]);

export type AiRequest = z.infer<typeof aiRequestSchema>;
export type AiErrorCode = "credits" | "busy" | "failed";
export const AI_ERROR_MARK = "\n\n[[AI_ERROR]]";
