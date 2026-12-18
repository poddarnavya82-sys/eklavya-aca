// Mind maps, infographics and posters the AI fills in and the app draws.
import { z } from "zod";

const mindmapSchema = z.object({
  title: z.string(),
  branches: z.array(z.object({ title: z.string(), points: z.array(z.string()) })).min(1),
  notes: z.string(),
});
const infographicSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  stats: z.array(z.object({ value: z.string(), label: z.string() })),
  sections: z.array(z.object({ emoji: z.string(), heading: z.string(), text: z.string() })),
  steps: z.array(z.string()),
  funFact: z.string(),
  takeaway: z.string(),
});
const posterSchema = z.object({
  title: z.string(),
  tagline: z.string(),
  emoji: z.string(),
  points: z.array(z.string()),
  slogan: z.string(),
});

export type MindmapData = z.infer<typeof mindmapSchema>;
export type InfographicData = z.infer<typeof infographicSchema>;
export type PosterData = z.infer<typeof posterSchema>;
export type VisualKind = "mindmap" | "infographic" | "poster";
export type Visual =
  | { kind: "mindmap"; data: MindmapData }
  | { kind: "infographic"; data: InfographicData }
  | { kind: "poster"; data: PosterData };

export function parseVisual(kind: VisualKind, raw: string): Visual | null {
  try {
    const json: unknown = JSON.parse(raw);
    if (kind === "mindmap") {
      const r = mindmapSchema.safeParse(json);
      return r.success ? { kind, data: r.data } : null;
    }
    if (kind === "infographic") {
      const r = infographicSchema.safeParse(json);
      return r.success ? { kind, data: r.data } : null;
    }
    const r = posterSchema.safeParse(json);
    return r.success ? { kind, data: r.data } : null;
  } catch {
    return null;
  }
}
