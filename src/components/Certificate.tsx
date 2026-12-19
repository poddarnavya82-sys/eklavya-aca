import type { Ref } from "react";

import sky from "@/assets/watercolor-sky.jpg.asset.json";
import { formatDate } from "@/lib/course";
import { INSTITUTE } from "@/lib/institute";

/** The certificate a student earns for finishing a course. Sizes follow its own width so it prints sharp. */
export function Certificate(props: { certRef?: Ref<HTMLDivElement>; name: string; course: string; date: string; score: number }) {
  return (
    <div ref={props.certRef} className="@container relative aspect-[297/210] w-full overflow-hidden rounded-2xl bg-paper shadow-soft">
      <img src={sky.url} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-[2.5cqw] rounded-[2cqw] border-[0.5cqw] border-sun-warm bg-paper/85" />
      <div className="absolute inset-[4cqw] rounded-[1.4cqw] border-[0.2cqw] border-blush-deep" />
      <span aria-hidden className="absolute left-[6cqw] top-[5.5cqw] text-[length:4cqw]">🎀</span>
      <span aria-hidden className="absolute right-[6cqw] top-[5.5cqw] text-[length:4cqw]">🎀</span>
      <span aria-hidden className="absolute bottom-[6cqw] left-[6.5cqw] text-[length:3cqw]">💛</span>
      <span aria-hidden className="absolute bottom-[6cqw] right-[6.5cqw] text-[length:3cqw]">💛</span>
      <div className="absolute inset-[6cqw] flex flex-col items-center justify-between text-center">
        <div>
          <p className="text-[length:1.9cqw] font-extrabold uppercase tracking-[0.35em] text-primary">{INSTITUTE.name}</p>
          <p className="mt-[1cqw] font-display text-[length:6.2cqw] font-black leading-none text-foreground">Certificate</p>
          <p className="mt-[0.6cqw] text-[length:2.1cqw] font-extrabold uppercase tracking-[0.3em] text-blush-deep">of Completion</p>
        </div>
        <div className="w-full">
          <p className="text-[length:1.9cqw] font-bold text-muted-foreground">This certificate is proudly presented to</p>
          <p className="mx-auto mt-[1cqw] w-fit max-w-full truncate border-b-[0.3cqw] border-sun-warm px-[4cqw] pb-[0.6cqw] font-display text-[length:6cqw] font-black leading-tight text-primary">
            {props.name}
          </p>
          <p className="mt-[1.6cqw] text-[length:1.9cqw] font-bold text-muted-foreground">for successfully completing the course</p>
          <p className="mx-auto mt-[0.6cqw] line-clamp-2 max-w-[80%] font-display text-[length:3.2cqw] font-black leading-tight text-foreground">
            {props.course}
          </p>
        </div>
        <div className="grid w-full grid-cols-3 items-end text-[length:1.7cqw] font-bold">
          <div>
            <p className="font-display text-[length:2.2cqw] font-black">{formatDate(props.date)}</p>
            <p className="mx-auto mt-[0.4cqw] w-3/4 border-t-[0.15cqw] border-foreground/50 pt-[0.4cqw] text-muted-foreground">Date</p>
          </div>
          <div className="mx-auto grid size-[13cqw] place-items-center rounded-full border-[0.5cqw] border-sun-warm bg-sun text-sun-foreground">
            <div>
              <p className="text-[length:3.4cqw] leading-none">★</p>
              <p className="font-display text-[length:1.5cqw] font-black uppercase leading-tight">Final test</p>
              <p className="font-display text-[length:2.6cqw] font-black leading-none">{props.score}%</p>
            </div>
          </div>
          <div>
            <p className="font-display text-[length:2.2cqw] font-black">{INSTITUTE.motto}</p>
            <p className="mx-auto mt-[0.4cqw] w-3/4 border-t-[0.15cqw] border-foreground/50 pt-[0.4cqw] text-muted-foreground">{INSTITUTE.tagline}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
