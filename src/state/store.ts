import { isTauri } from "@tauri-apps/api/core";
import { LazyStore } from "@tauri-apps/plugin-store";
import { sanitizeHistory, type History } from "./history";
import { sanitizeSettings, type Settings } from "./settings";

const store = new LazyStore("settings.json");

export interface Saved {
  settings: Settings;
  history: History;
}

const EMPTY: Saved = { settings: sanitizeSettings(null), history: {} };

export async function loadSaved(): Promise<Saved> {
  if (!isTauri()) return EMPTY;
  try {
    return {
      settings: sanitizeSettings(await store.get("settings")),
      history: sanitizeHistory(await store.get("history"), await store.get("today")),
    };
  } catch (err) {
    console.error("[focus-timer] could not load saved data", err);
    return EMPTY;
  }
}

export function save<K extends keyof Saved>(key: K, value: Saved[K]) {
  if (!isTauri()) return;
  store.set(key, value).catch((err) => console.error("[focus-timer] could not save", err));
}
