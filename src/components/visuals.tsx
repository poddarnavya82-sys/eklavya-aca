// Drawings of the AI's mind maps, infographics and posters.
import sky from "@/assets/watercolor-sky.jpg.asset.json";
import { Markdown } from "@/components/Markdown";
import type { InfographicData, MindmapData, PosterData } from "@/lib/visuals";

const TINTS = [
  { card: "bg-sky/35 border-sky-deep", dot: "bg-sky-deep" },
  { card: "bg-sun/55 border-sun-warm", dot: "bg-sun-warm" },
  { card: "bg-blush/45 border-blush-deep", dot: "bg-blush-deep" },
];
const tint = (index: number) => TINTS[index % TINTS.length] ?? { card: "", dot: "" };

export function MindMapView({ data }: { data: MindmapData }) {
  const half = Math.ceil(data.branches.length / 2);
  const column = (from: number, to: number, side: "left" | "right") =>
    data.branches.slice(from, to).map((branch, offset) => {
      const colors = tint(from + offset);
      return (
        <div key={from + offset} className={`relative rounded-3xl border-2 p-3.5 ${colors.card}`}>
          <span
            aria-hidden
            className={`absolute top-1/2 hidden h-1 w-4 rounded-full sm:block ${colors.dot} ${side === "left" ? "left-full" : "right-full"}`}
          />
          <h3 className="font-display text-lg font-black leading-tight">{branch.title}</h3>
          <ul className="mt-2 space-y-1 text-sm font-semibold">
            {branch.points.map((point, index) => (
              <li key={index} className="flex gap-2">
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${colors.dot}`} />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    });
  return (
    <div>
      <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
        <div className="order-2 space-y-3 sm:order-1">{column(0, half, "left")}</div>
        <div className="blob order-1 mx-auto grid size-40 place-items-center p-5 text-center font-display text-xl font-black leading-tight text-primary shadow-glow sm:order-2">
          {data.title}
        </div>
        <div className="order-3 space-y-3">{column(half, data.branches.length, "right")}</div>
      </div>
      {data.notes.trim() && (
        <div className="mt-8 border-t-2 border-dashed border-border pt-6">
          <Markdown text={data.notes} />
        </div>
      )}
    </div>
  );
}

export function InfographicView({ data }: { data: InfographicData }) {
  return (
    <div className="space-y-5">
      <header className="wash rounded-3xl p-6 text-center">
        <h2 className="font-display text-3xl font-black leading-tight sm:text-4xl">{data.title}</h2>
        <p className="mt-2 text-base font-bold text-foreground/80">{data.subtitle}</p>
      </header>
      {data.stats.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {data.stats.map((stat, index) => (
            <div key={index} className={`rounded-3xl border-2 p-4 text-center ${tint(index).card}`}>
              <p className="font-display text-2xl font-black leading-tight text-primary">{stat.value}</p>
              <p className="mt-1 text-xs font-extrabold uppercase tracking-wide">{stat.label}</p>
            </div>
          ))}
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {data.sections.map((section, index) => (
          <div key={index} className="flex gap-3 rounded-3xl border border-border bg-paper p-4">
            <span className="blob grid size-12 shrink-0 place-items-center text-2xl">{section.emoji}</span>
            <div className="min-w-0">
              <h3 className="font-display text-lg font-black leading-tight">{section.heading}</h3>
              <p className="mt-1 text-sm font-semibold text-foreground/85">{section.text}</p>
            </div>
          </div>
        ))}
      </div>
      {data.steps.length > 0 && (
        <ol className="space-y-2 rounded-3xl bg-secondary/60 p-5">
          {data.steps.map((step, index) => (
            <li key={index} className="flex items-start gap-3 font-bold">
              <span className={`grid size-8 shrink-0 place-items-center rounded-full font-display font-black text-primary-foreground ${tint(index).dot}`}>
                {index + 1}
              </span>
              <span className="pt-1">{step}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <p className="rounded-3xl bg-blush/45 p-4 font-bold">
          <span aria-hidden>💡 </span>
          {data.funFact}
        </p>
        <p className="rounded-3xl bg-sun/70 p-4 font-extrabold text-sun-foreground">
          <span aria-hidden>🎀 </span>
          {data.takeaway}
        </p>
      </div>
    </div>
  );
}

export function PosterView({ data }: { data: PosterData }) {
  return (
    <div className="@container relative overflow-hidden rounded-2xl">
      <img src={sky.url} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="relative flex min-h-[130cqw] flex-col items-center gap-[3cqw] px-[7cqw] py-[8cqw] text-center">
        <span aria-hidden className="absolute left-[5cqw] top-[4cqw] text-[length:6cqw]">🎀</span>
        <span aria-hidden className="absolute right-[5cqw] top-[4cqw] text-[length:6cqw]">💛</span>
        <span className="blob grid size-[24cqw] place-items-center bg-paper/80 text-[length:13cqw] leading-none">{data.emoji}</span>
        <h2 className="font-display text-[length:10cqw] font-black leading-[1.05] text-foreground">{data.title}</h2>
        <p className="rounded-full bg-paper/85 px-[4cqw] py-[1.2cqw] text-[length:3.6cqw] font-extrabold text-primary">{data.tagline}</p>
        <ul className="mt-[2cqw] w-full flex-1 space-y-[2.2cqw] text-left">
          {data.points.map((point, index) => (
            <li key={index} className="flex items-center gap-[3cqw] rounded-[4cqw] bg-paper/90 px-[4cqw] py-[2.6cqw] text-[length:3.8cqw] font-bold shadow-soft">
              <span className={`grid size-[8cqw] shrink-0 place-items-center rounded-full font-display font-black text-primary-foreground ${tint(index).dot}`}>
                {index + 1}
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <p className="w-full rounded-[4cqw] bg-sun px-[4cqw] py-[3cqw] font-display text-[length:5.4cqw] font-black leading-tight text-sun-foreground">
          {data.slogan}
        </p>
      </div>
    </div>
  );
}
