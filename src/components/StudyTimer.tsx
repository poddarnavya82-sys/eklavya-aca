import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Check, Flame } from "lucide-react";

type Lang = "en" | "hi";
type Mode = "focus" | "break";
type State = {
  mode: Mode; focusMin: number; subject: string; total: number; left: number;
  endAt: number | null; away: number; rounds: number;
  days: Record<string, Record<string, number>>;
};

const KEY = "eklavya-study-timer";
const SUBJECTS = ["Maths", "Science", "English", "Hindi", "SST", "Other"];
const TEXT = {
  en: { title: "Smart Study Timer", focus: "Focus time", break: "Break time", start: "Start", pause: "Pause", reset: "Reset", finish: "Finish now", today: "Studied today", streak: "day streak", away: "Times you left during focus", tip: "★ is suggested for your class", min: "min" },
  hi: { title: "स्मार्ट स्टडी टाइमर", focus: "पढ़ाई का समय", break: "ब्रेक का समय", start: "शुरू करें", pause: "रोकें", reset: "रीसेट", finish: "अभी पूरा करें", today: "आज की पढ़ाई", streak: "दिन लगातार", away: "पढ़ाई के बीच app कितनी बार छोड़ा", tip: "★ आपकी class के लिए सुझाव", min: "मिनट" },
};

const planFor = (c: number) =>
  c <= 5 ? { focus: 15, rest: 5, goal: 45 }
  : c <= 8 ? { focus: 25, rest: 5, goal: 90 }
  : c <= 10 ? { focus: 40, rest: 10, goal: 150 }
  : { focus: 50, rest: 10, goal: 200 };

const dayKey = (d = new Date()) => d.toLocaleDateString("en-CA"); // local YYYY-MM-DD

function streakOf(days: State["days"]) {
  const d = new Date();
  if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export default function StudyTimer({ studentClass = 8, lang = "en" }: { studentClass?: number; lang?: Lang }) {
  const plan = planFor(studentClass);
  const t = TEXT[lang];
  const [s, setS] = useState<State>(() => ({
    mode: "focus", focusMin: plan.focus, subject: "Maths", total: plan.focus * 60,
    left: plan.focus * 60, endAt: null, away: 0, rounds: 0, days: {},
  }));
  const [ready, setReady] = useState(false);
  const [, tick] = useState(0);
  const audio = useRef<AudioContext | null>(null);

  // Load after mount (safe with server rendering), then save every change
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setS((v) => ({ ...v, ...JSON.parse(raw) }));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
  }, [s, ready]);

  // Based on the end time, so it stays correct even if the browser slows the timer
  const left = s.endAt ? Math.max(0, Math.ceil((s.endAt - Date.now()) / 1000)) : s.left;

  const beep = () => {
    navigator.vibrate?.([300, 150, 300]);
    const a = audio.current;
    if (!a) return;
    [0, 0.35, 0.7].forEach((at) => {
      const o = a.createOscillator(), g = a.createGain();
      o.frequency.value = 880;
      g.gain.value = 0.15;
      o.connect(g);
      g.connect(a.destination);
      o.start(a.currentTime + at);
      o.stop(a.currentTime + at + 0.2);
    });
  };

  // End this phase, save focus minutes, move to the next one
  const complete = (minutes: number) =>
    setS((v) => {
      let { days, rounds } = v;
      const next: Mode = v.mode === "focus" ? "break" : "focus";
      if (v.mode === "focus" && minutes > 0) {
        const d = dayKey();
        days = { ...days, [d]: { ...days[d], [v.subject]: (days[d]?.[v.subject] ?? 0) + minutes } };
        rounds += 1;
      }
      // every 4th session earns a longer break
      const mins = next === "focus" ? v.focusMin : rounds > 0 && rounds % 4 === 0 ? plan.rest * 3 : plan.rest;
      return { ...v, mode: next, days, rounds, endAt: null, total: mins * 60, left: mins * 60, away: next === "focus" ? 0 : v.away };
    });

  useEffect(() => {
    if (!s.endAt) return;
    const id = setInterval(() => {
      if (Date.now() >= s.endAt!) { clearInterval(id); beep(); complete(s.total / 60); }
      else tick((n) => n + 1);
    }, 500);
    return () => clearInterval(id);
  }, [s.endAt]);

  // Keep the screen awake, and count when the student leaves the app
  useEffect(() => {
    if (!s.endAt) return;
    let lock: any;
    const hold = () => (navigator as any).wakeLock?.request("screen").then((l: any) => (lock = l)).catch(() => {});
    const onChange = () => {
      if (document.hidden) setS((v) => (v.mode === "focus" ? { ...v, away: v.away + 1 } : v));
      else hold();
    };
    hold();
    document.addEventListener("visibilitychange", onChange);
    return () => {
      document.removeEventListener("visibilitychange", onChange);
      lock?.release().catch(() => {});
    };
  }, [s.endAt]);

  const toggle = () => {
    if (s.endAt) return setS({ ...s, endAt: null, left });
    try { audio.current ??= new AudioContext(); audio.current.resume(); } catch {}
    setS({ ...s, endAt: Date.now() + left * 1000 });
  };
  const pick = (m: number) => setS({ ...s, mode: "focus", focusMin: m, endAt: null, total: m * 60, left: m * 60, away: 0 });

  const todayBy = s.days[dayKey()] ?? {};
  const studied = Object.values(todayBy).reduce((a, b) => a + b, 0);
  const idle = !s.endAt && s.left === s.total;
  const C = 2 * Math.PI * 110;
  const card = "rounded-3xl border border-white bg-white/75 p-5 shadow-lg backdrop-blur";
  const chip = (on: boolean) =>
    `rounded-full border px-4 py-2 text-sm font-bold disabled:opacity-50 ${on ? "border-[#0073D9] bg-[#0073D9] text-white" : "border-sky-200 bg-white"}`;

  return (
    <div className="mx-auto max-w-md space-y-4 p-4 text-[#0B2249]">
      <h1 className="text-3xl font-black">{t.title}</h1>

      <div className={`${card} flex flex-col items-center gap-4`}>
        <div className="flex flex-wrap justify-center gap-2">
          {SUBJECTS.map((x) => (
            <button key={x} disabled={!idle} onClick={() => setS({ ...s, subject: x })} className={chip(s.subject === x)}>{x}</button>
          ))}
        </div>

        <div className="relative h-64 w-64">
          <svg viewBox="0 0 240 240" className="h-full w-full -rotate-90">
            <circle cx="120" cy="120" r="110" fill="none" stroke="#E3F1FF" strokeWidth="14" />
            <circle cx="120" cy="120" r="110" fill="none" strokeWidth="14" strokeLinecap="round"
              stroke={s.mode === "focus" ? "#0073D9" : "#F2698A"} strokeDasharray={C} strokeDashoffset={C * (1 - left / s.total)} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-black tabular-nums">
              {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
            </span>
            <span className="text-sm font-bold opacity-70">{t[s.mode]}</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {[15, 25, 40, 50].map((m) => (
            <button key={m} disabled={!idle} onClick={() => pick(m)} className={chip(s.focusMin === m)}>
              {m === plan.focus ? "★ " : ""}{m} {t.min}
            </button>
          ))}
        </div>
        <p className="text-xs opacity-60">{t.tip}</p>

        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={toggle} className="flex items-center gap-2 rounded-full bg-[#0073D9] px-7 py-3 font-bold text-white">
            {s.endAt ? <Pause size={18} /> : <Play size={18} />}{s.endAt ? t.pause : t.start}
          </button>
          <button onClick={() => complete(Math.floor((s.total - left) / 60))} disabled={s.mode === "focus" && s.total - left < 60}
            className="flex items-center gap-2 rounded-full bg-[#FFD23F] px-4 py-3 font-bold disabled:opacity-40">
            <Check size={18} />{t.finish}
          </button>
          <button onClick={() => pick(s.focusMin)} aria-label={t.reset} className="rounded-full bg-[#FFB7C5] p-3">
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      <div className={`${card} space-y-3`}>
        <div className="flex justify-between font-bold"><span>{t.today}</span><span>{studied} / {plan.goal} {t.min}</span></div>
        <div className="h-3 overflow-hidden rounded-full bg-sky-100">
          <div className="h-full bg-gradient-to-r from-[#0073D9] to-[#F2698A]" style={{ width: `${Math.min(100, (studied / plan.goal) * 100)}%` }} />
        </div>
        {Object.entries(todayBy).map(([k, v]) => (
          <div key={k} className="flex justify-between text-sm"><span>{k}</span><span>{v} {t.min}</span></div>
        ))}
        <div className="flex items-center gap-2 font-bold"><Flame size={18} className="text-orange-500" />{streakOf(s.days)} {t.streak}</div>
        <div className="text-sm opacity-70">{t.away}: {s.away}</div>
      </div>
    </div>
  );
}