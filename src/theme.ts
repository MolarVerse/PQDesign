import { useEffect, useSyncExternalStore } from "react";

export type ThemePreference = "system" | "light" | "dark";
export type ResolvedScheme = "light" | "dark";

export const THEME_STORAGE_KEY = "pq-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Inline script snippet for index.html to apply the stored theme before first paint. */
export const themeBootScript =
  'try{var t=localStorage.getItem("pq-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}';

const listeners = new Set<() => void>();
let memoryPreference: ThemePreference | null = null;

function parsePreference(value: string | null | undefined): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}

function applyTheme(preference: ThemePreference): void {
  if (typeof document === "undefined") return;
  if (preference === "light" || preference === "dark") {
    document.documentElement.dataset.theme = preference;
  } else {
    delete document.documentElement.dataset.theme;
  }
}

export function getStoredThemePreference(): ThemePreference {
  if (typeof localStorage === "undefined") return "system";
  try {
    return parsePreference(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

function getPreferenceSnapshot(): ThemePreference {
  return memoryPreference ?? getStoredThemePreference();
}

export function applyStoredTheme(): ThemePreference {
  memoryPreference = null;
  const preference = getStoredThemePreference();
  applyTheme(preference);
  return preference;
}

export function setThemePreference(preference: ThemePreference): void {
  const next = parsePreference(preference);
  let stored = false;
  if (typeof localStorage !== "undefined") {
    try {
      if (next === "system") localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, next);
      stored = true;
    } catch {
      // Ignore storage write errors in restricted contexts.
    }
  }
  memoryPreference = stored ? null : next;
  applyTheme(next);
  for (const listener of listeners) listener();
}

export function getSystemScheme(): ResolvedScheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

export function getResolvedScheme(): ResolvedScheme {
  const preference = getPreferenceSnapshot();
  return preference === "system" ? getSystemScheme() : preference;
}

export function subscribePreference(listener: () => void): () => void {
  listeners.add(listener);
  const win = typeof window !== "undefined" ? window : null;
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
    const stored = getStoredThemePreference();
    const hasNewValue = event.key === THEME_STORAGE_KEY && event.newValue !== undefined;
    const next = hasNewValue ? parsePreference(event.newValue) : stored;
    memoryPreference = hasNewValue && next !== stored ? next : null;
    applyTheme(next);
    listener();
  };
  win?.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    win?.removeEventListener("storage", onStorage);
    if (listeners.size === 0) memoryPreference = null;
  };
}

export function subscribeScheme(listener: () => void): () => void {
  const unsubscribePref = subscribePreference(listener);
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return unsubscribePref;
  }
  const media = window.matchMedia(DARK_QUERY);
  const onMediaChange = () => listener();
  media.addEventListener("change", onMediaChange);
  return () => {
    unsubscribePref();
    media.removeEventListener("change", onMediaChange);
  };
}

export function useThemePreference(): [
  ThemePreference,
  (preference: ThemePreference) => void,
] {
  const preference = useSyncExternalStore(
    subscribePreference,
    getPreferenceSnapshot,
    (): ThemePreference => "system",
  );
  useEffect(() => {
    applyTheme(preference);
  }, [preference]);
  return [preference, setThemePreference];
}

export function useResolvedScheme(): ResolvedScheme {
  return useSyncExternalStore(
    subscribeScheme,
    getResolvedScheme,
    (): ResolvedScheme => "light",
  );
}
