import { Link } from "@tanstack/react-router";
import { MoreVertical, UserRoundPen } from "lucide-react";
import { useState, type ReactNode } from "react";

import sky from "@/assets/watercolor-sky.jpg.asset.json";
import { Welcome } from "@/components/Welcome";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { INSTITUTE } from "@/lib/institute";
import { NAV } from "@/lib/nav";
import { useProfile } from "@/lib/profile";

function Sky() {
  return (
    <div aria-hidden className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <img src={sky.url} alt="" width={1920} height={1080} fetchPriority="high" className="size-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-b from-background/0 via-background/25 to-background/70" />
      <div className="blob absolute -left-16 top-24 size-56 opacity-60 blur-2xl animate-float" />
      <div className="blob absolute -right-10 bottom-20 size-72 opacity-60 blur-2xl animate-float" />
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { profile, ready, t } = useProfile();
  const [editing, setEditing] = useState(false);

  return (
    <div className="relative isolate min-h-screen overflow-x-clip">
      <Sky />
      {!ready ? (
        <div className="grid min-h-screen place-items-center">
          <span className="blob grid size-20 place-items-center font-display text-4xl font-black text-primary shadow-glow animate-float">
            E
          </span>
        </div>
      ) : !profile ? (
        <Welcome />
      ) : (
        <>
          <header className="no-print sticky top-0 z-40 px-3 pt-3">
            <div className="glass mx-auto flex max-w-5xl items-center gap-3 rounded-full py-2 pl-3 pr-2">
              <Link to="/" className="flex min-w-0 flex-1 items-center gap-2.5">
                <span className="blob grid size-10 shrink-0 place-items-center font-display text-xl font-black text-primary">E</span>
                <span className="min-w-0">
                  <span className="block truncate font-display text-base font-black leading-tight sm:text-lg">{INSTITUTE.name}</span>
                  <span className="block truncate text-xs font-bold text-muted-foreground">
                    {profile.name} · {t(`Class ${profile.classLevel}`, `कक्षा ${profile.classLevel}`)}
                  </span>
                </span>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={t("Menu", "मेन्यू")}
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-sun text-sun-foreground shadow-sun outline-hidden transition hover:brightness-105 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <MoreVertical className="size-6" aria-hidden />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 rounded-3xl p-2">
                  {NAV.map((item) => (
                    <DropdownMenuItem key={item.to} asChild className="cursor-pointer rounded-2xl px-3 py-2.5 text-base font-bold">
                      <Link to={item.to}>
                        <item.icon className="size-5 text-primary" aria-hidden />
                        {t(item.en, item.hi)}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="cursor-pointer rounded-2xl px-3 py-2.5 text-base font-bold"
                    onSelect={() => setEditing(true)}
                  >
                    <UserRoundPen className="size-5 text-blush-deep" aria-hidden />
                    {t("Change name, class, language", "नाम, कक्षा, भाषा बदलें")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8">{children}</main>
          <footer className="no-print px-4 pb-8 text-center text-sm font-bold text-foreground/70">
            {INSTITUTE.name} · {INSTITUTE.tagline}
          </footer>
          <Dialog open={editing} onOpenChange={setEditing}>
            <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl">
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">{t("Your details", "आपकी जानकारी")}</DialogTitle>
                <DialogDescription>
                  {t("Everything in the app follows your class and language.", "ऐप की हर चीज़ आपकी कक्षा और भाषा के हिसाब से दिखती है।")}
                </DialogDescription>
              </DialogHeader>
              <Welcome compact onDone={() => setEditing(false)} />
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
