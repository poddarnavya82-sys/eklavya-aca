// The student's name, language and class. Kept on the device only: the app has no accounts.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Bilingual } from "./institute";

export type Lang = "en" | "hi";
export type Profile = { name: string; lang: Lang; classLevel: number };

const STORAGE_KEY = "eklavya.profile.v1";

/** Reads a saved profile; anything incomplete or out of range counts as "not registered". */
export function parseProfile(raw: string | null): Profile | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const record = value as Record<string, unknown>;
    const rawName = record["name"];
    const name = typeof rawName === "string" ? rawName.trim().slice(0, 60) : "";
    const lang = record["lang"];
    const classLevel = record["classLevel"];
    if (!name || (lang !== "en" && lang !== "hi")) return null;
    if (typeof classLevel !== "number" || !Number.isInteger(classLevel)) return null;
    if (classLevel < 1 || classLevel > 12) return null;
    return { name, lang, classLevel };
  } catch {
    return null;
  }
}

type ProfileContextValue = {
  profile: Profile | null;
  /** False until the saved profile has been read in the browser. */
  ready: boolean;
  lang: Lang;
  save: (profile: Profile) => void;
  t: (en: string, hi: string) => string;
  tb: (text: Bilingual) => string;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setProfile(parseProfile(window.localStorage.getItem(STORAGE_KEY)));
    setReady(true);
  }, []);

  const lang: Lang = profile?.lang ?? "en";

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const save = useCallback((next: Profile) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setProfile(next);
  }, []);

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile,
      ready,
      lang,
      save,
      t: (en, hi) => (lang === "hi" ? hi : en),
      tb: (text) => text[lang],
    }),
    [profile, ready, lang, save],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
  const value = useContext(ProfileContext);
  if (!value) throw new Error("useProfile must be used inside ProfileProvider");
  return value;
}
