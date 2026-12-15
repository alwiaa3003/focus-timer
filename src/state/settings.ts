export type ThemeMode = "light" | "dark";

export interface Settings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  autoStart: boolean;
  sound: boolean;
  themeMode: ThemeMode;
}

export const DEFAULT_SETTINGS: Settings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  sessionsBeforeLongBreak: 4,
  autoStart: false,
  sound: true,
  themeMode: "light",
};

export const LIMITS = {
  focusMinutes: { min: 1, max: 180 },
  shortBreakMinutes: { min: 1, max: 60 },
  longBreakMinutes: { min: 1, max: 60 },
  sessionsBeforeLongBreak: { min: 1, max: 8 },
} as const;

export type NumericSetting = keyof typeof LIMITS;

export function clampSetting(key: NumericSetting, value: number): number {
  const { min, max } = LIMITS[key];
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function sanitizeSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const num = (key: NumericSetting) => {
    const v = r[key];
    return typeof v === "number" && Number.isFinite(v)
      ? clampSetting(key, v)
      : DEFAULT_SETTINGS[key];
  };
  const bool = (key: "autoStart" | "sound") => {
    const v = r[key];
    return typeof v === "boolean" ? v : DEFAULT_SETTINGS[key];
  };
  return {
    focusMinutes: num("focusMinutes"),
    shortBreakMinutes: num("shortBreakMinutes"),
    longBreakMinutes: num("longBreakMinutes"),
    sessionsBeforeLongBreak: num("sessionsBeforeLongBreak"),
    autoStart: bool("autoStart"),
    sound: bool("sound"),
    themeMode: r.themeMode === "dark" ? "dark" : "light",
  };
}
