import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyStoredTheme,
  getResolvedScheme,
  getStoredThemePreference,
  setThemePreference,
  subscribePreference,
  subscribeScheme,
  THEME_STORAGE_KEY,
  themeBootScript,
} from "./theme";

function installDom(initialDark = false) {
  const store = new Map<string, string>();
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  const dataset: Record<string, string | undefined> = {};
  const doc = { documentElement: { dataset } };

  let dark = initialDark;
  const mediaListeners = new Set<() => void>();
  const mediaQueryList = {
    get matches() {
      return dark;
    },
    addEventListener: (type: string, listener: () => void) => {
      if (type === "change") mediaListeners.add(listener);
    },
    removeEventListener: (type: string, listener: () => void) => {
      if (type === "change") mediaListeners.delete(listener);
    },
  };

  const storageListeners = new Set<(event: StorageEvent) => void>();
  const win = {
    matchMedia: () => mediaQueryList,
    addEventListener: (type: string, listener: (event: StorageEvent) => void) => {
      if (type === "storage") storageListeners.add(listener);
    },
    removeEventListener: (type: string, listener: (event: StorageEvent) => void) => {
      if (type === "storage") storageListeners.delete(listener);
    },
  };

  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", win);

  return {
    dataset,
    storage,
    setSystemDark(next: boolean) {
      dark = next;
      for (const listener of mediaListeners) listener();
    },
    dispatchStorage(key: string | null, newValue: string | null) {
      if (key === null) store.clear();
      else if (newValue === null) store.delete(key);
      else store.set(key, newValue);
      const event = { key, newValue } as StorageEvent;
      for (const listener of storageListeners) listener(event);
    },
  };
}

describe("theme", () => {
  let env: ReturnType<typeof installDom>;

  beforeEach(() => {
    env = installDom(false);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("persists preference in localStorage and updates data-theme", () => {
    expect(getStoredThemePreference()).toBe("system");
    expect(applyStoredTheme()).toBe("system");
    expect("theme" in env.dataset).toBe(false);

    setThemePreference("dark");
    expect(env.storage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(env.dataset.theme).toBe("dark");

    setThemePreference("light");
    expect(env.storage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(env.dataset.theme).toBe("light");

    setThemePreference("system");
    expect(env.storage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect("theme" in env.dataset).toBe(false);
  });

  it("applies stored preference and ignores invalid values", () => {
    env.storage.setItem(THEME_STORAGE_KEY, "dark");
    expect(applyStoredTheme()).toBe("dark");
    expect(env.dataset.theme).toBe("dark");

    env.storage.setItem(THEME_STORAGE_KEY, "sepia");
    expect(applyStoredTheme()).toBe("system");
    expect("theme" in env.dataset).toBe(false);
  });

  it("applies stored theme via themeBootScript without throwing", () => {
    env.storage.setItem(THEME_STORAGE_KEY, "dark");
    new Function(themeBootScript)();
    expect(env.dataset.theme).toBe("dark");

    delete env.dataset.theme;
    env.storage.setItem(THEME_STORAGE_KEY, "invalid");
    new Function(themeBootScript)();
    expect("theme" in env.dataset).toBe(false);

    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("denied");
      },
    });
    expect(() => new Function(themeBootScript)()).not.toThrow();
  });

  it("resolves scheme from preference and live matchMedia changes", () => {
    const onScheme = vi.fn();
    const unsubscribe = subscribeScheme(onScheme);

    expect(getResolvedScheme()).toBe("light");

    env.setSystemDark(true);
    expect(getResolvedScheme()).toBe("dark");
    expect(onScheme).toHaveBeenCalledTimes(1);

    setThemePreference("light");
    expect(getResolvedScheme()).toBe("light");

    env.setSystemDark(false);
    setThemePreference("dark");
    expect(getResolvedScheme()).toBe("dark");

    setThemePreference("system");
    expect(getResolvedScheme()).toBe("light");

    unsubscribe();
  });

  it("syncs preference and data-theme across tabs via storage events", () => {
    const onPreference = vi.fn();
    const unsubscribe = subscribePreference(onPreference);

    env.dispatchStorage("unrelated-key", "dark");
    expect(onPreference).not.toHaveBeenCalled();
    expect("theme" in env.dataset).toBe(false);

    env.dispatchStorage(THEME_STORAGE_KEY, "dark");
    expect(onPreference).toHaveBeenCalledTimes(1);
    expect(env.dataset.theme).toBe("dark");
    expect(getResolvedScheme()).toBe("dark");

    env.dispatchStorage(THEME_STORAGE_KEY, null);
    expect(onPreference).toHaveBeenCalledTimes(2);
    expect("theme" in env.dataset).toBe(false);
    expect(getResolvedScheme()).toBe("light");

    env.dispatchStorage(THEME_STORAGE_KEY, "light");
    env.dispatchStorage(null, null);
    expect("theme" in env.dataset).toBe(false);
    expect(getStoredThemePreference()).toBe("system");

    unsubscribe();
  });
});
