import type { ReactNode, Ref } from "react";

import sky from "@/assets/watercolor-sky.jpg.asset.json";

/** The decorated paper that notes, reports and courses sit on; this is what gets downloaded. */
export function DocFrame(props: { frameRef?: Ref<HTMLDivElement>; label: string; footer?: string; editable?: boolean; children: ReactNode }) {
  return (
    <div ref={props.frameRef} className="relative overflow-hidden rounded-3xl bg-paper shadow-soft">
      <div className="relative h-24 overflow-hidden sm:h-28">
        <img src={sky.url} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-14 bg-linear-to-b from-paper/0 to-paper" />
        <span className="absolute left-5 top-4 rounded-full bg-paper/90 px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-primary">
          {props.label}
        </span>
        <span aria-hidden className="absolute right-5 top-3 text-2xl">
          🎀
        </span>
      </div>
      <div
        className={"px-5 pb-6 sm:px-10 " + (props.editable ? "rounded-2xl outline-2 outline-dashed outline-sun-warm" : "")}
        contentEditable={props.editable}
        suppressContentEditableWarning
      >
        {props.children}
      </div>
      <p className="flex items-center justify-center gap-2 pb-5 text-xs font-bold text-muted-foreground">
        <span aria-hidden>💛 ☁️ ✨</span> {props.footer} <span aria-hidden>✨ ☁️ 💛</span>
      </p>
    </div>
  );
}
