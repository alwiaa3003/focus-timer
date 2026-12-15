import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, sanitizeSettings, type Settings } from "./settings";
import {
  createTimer,
  formatTime,
  getRemainingMs,
  getTodayCount,
  timerReducer,
  type TimerState,
} from "./timer";

const MIN = 60_000;
const T0 = new Date(2026, 0, 15, 10, 0, 0).getTime();

const make = (over: Partial<Settings> = {}) => createTimer({ ...DEFAULT_SETTINGS, ...over });

function finish(state: TimerState, now: number): [TimerState, number] {
  const s = timerReducer(state, { type: "start", now });
  const end = s.endAt!;
  return [timerReducer(s, { type: "tick", now: end }), end];
}

describe("remaining time", () => {
  it("comes from the end timestamp, not from the number of ticks", () => {
    const s = timerReducer(make(), { type: "start", now: T0 });
    expect(s.endAt).toBe(T0 + 25 * MIN);
    expect(getRemainingMs(s, T0 + 10 * MIN)).toBe(15 * MIN);
  });

  it("never goes below zero or above the session length", () => {
    const s = timerReducer(make(), { type: "start", now: T0 });
    expect(getRemainingMs(s, T0 + 99 * MIN)).toBe(0);
    expect(getRemainingMs(s, T0 - 5 * MIN)).toBe(25 * MIN);
  });

  it("is frozen while paused and continues on resume", () => {
    let s = timerReducer(make(), { type: "start", now: T0 });
    s = timerReducer(s, { type: "pause", now: T0 + 5 * MIN });
    expect(s.status).toBe("paused");
    expect(getRemainingMs(s, T0 + 60 * MIN)).toBe(20 * MIN);
    s = timerReducer(s, { type: "start", now: T0 + 60 * MIN });
    expect(s.endAt).toBe(T0 + 80 * MIN);
  });

  it("formats by rounding up to whole seconds", () => {
    expect(formatTime(25 * MIN)).toBe("25:00");
    expect(formatTime(59_001)).toBe("01:00");
    expect(formatTime(1)).toBe("00:01");
    expect(formatTime(0)).toBe("00:00");
    expect(formatTime(180 * MIN)).toBe("180:00");
  });
});

describe("state transitions", () => {
  it("begins idle in focus", () => {
    expect(make()).toMatchObject({ phase: "focus", status: "idle", remainingMs: 25 * MIN });
  });

  it("toggle starts, pauses and resumes", () => {
    let s = timerReducer(make(), { type: "toggle", now: T0 });
    expect(s.status).toBe("running");
    s = timerReducer(s, { type: "toggle", now: T0 + 1000 });
    expect(s.status).toBe("paused");
    s = timerReducer(s, { type: "toggle", now: T0 + 2000 });
    expect(s.status).toBe("running");
  });

  it("starting twice does not extend the session", () => {
    const s = timerReducer(make(), { type: "start", now: T0 });
    expect(timerReducer(s, { type: "start", now: T0 + MIN })).toBe(s);
  });

  it("ticks do nothing until the end is reached", () => {
    const s = timerReducer(make(), { type: "start", now: T0 });
    expect(timerReducer(s, { type: "tick", now: T0 + 25 * MIN - 1 })).toBe(s);
    const done = timerReducer(s, { type: "tick", now: T0 + 25 * MIN });
    expect(done).toMatchObject({ phase: "shortBreak", status: "idle", remainingMs: 5 * MIN });
    expect(done.completion).toEqual({ seq: 1, phase: "focus" });
  });

  it("does not complete while paused", () => {
    let s = timerReducer(make(), { type: "start", now: T0 });
    s = timerReducer(s, { type: "pause", now: T0 + MIN });
    expect(timerReducer(s, { type: "tick", now: T0 + 500 * MIN })).toBe(s);
  });

  it("pausing after the end completes the session", () => {
    const s = timerReducer(make(), { type: "start", now: T0 });
    const done = timerReducer(s, { type: "pause", now: T0 + 26 * MIN });
    expect(done.phase).toBe("shortBreak");
    expect(done.completion.seq).toBe(1);
  });

  it("reset restores the full current session", () => {
    let s = timerReducer(make(), { type: "start", now: T0 });
    s = timerReducer(s, { type: "pause", now: T0 + 5 * MIN });
    s = timerReducer(s, { type: "reset" });
    expect(s).toMatchObject({ phase: "focus", status: "idle", endAt: null, remainingMs: 25 * MIN });
  });

  it("auto-start runs the next session from now, even after a long sleep", () => {
    const s = timerReducer(make({ autoStart: true }), { type: "start", now: T0 });
    const woke = T0 + 300 * MIN;
    const next = timerReducer(s, { type: "tick", now: woke });
    expect(next).toMatchObject({ phase: "shortBreak", status: "running", endAt: woke + 5 * MIN });
    expect(next.completion.seq).toBe(1);
  });
});

describe("long-break cycle", () => {
  it("gives a long break after the 4th focus session, then starts over", () => {
    let s = make();
    let now = T0;
    const phases: string[] = [];
    for (let i = 0; i < 10; i++) {
      phases.push(s.phase);
      [s, now] = finish(s, now);
    }
    expect(phases).toEqual([
      "focus", "shortBreak", "focus", "shortBreak", "focus", "shortBreak", "focus", "longBreak",
      "focus", "shortBreak",
    ]);
  });

  it("keeps all sessions filled during the long break and clears them after it", () => {
    let s = make({ sessionsBeforeLongBreak: 1 });
    let now = T0;
    [s, now] = finish(s, now);
    expect(s).toMatchObject({ phase: "longBreak", completedInCycle: 1 });
    [s, now] = finish(s, now);
    expect(s).toMatchObject({ phase: "focus", completedInCycle: 0 });
  });

  it("respects a lowered session count mid-cycle", () => {
    let s = make();
    let now = T0;
    for (let i = 0; i < 4; i++) [s, now] = finish(s, now);
    expect(s.completedInCycle).toBe(2);
    s = timerReducer(s, { type: "settings", settings: { ...s.settings, sessionsBeforeLongBreak: 2 } });
    [s, now] = finish(s, now);
    expect(s.phase).toBe("longBreak");
  });
});

describe("skip", () => {
  it("moves on without counting the focus session", () => {
    let s = timerReducer(make(), { type: "start", now: T0 });
    s = timerReducer(s, { type: "skip", now: T0 + MIN });
    expect(s).toMatchObject({ phase: "shortBreak", status: "idle", completedInCycle: 0 });
    expect(s.completion.seq).toBe(0);
    expect(getTodayCount(s, T0)).toBe(0);
    expect(timerReducer(s, { type: "skip", now: T0 }).phase).toBe("focus");
  });

  it("only keeps running when auto-start is on and the timer was running", () => {
    const idle = make({ autoStart: true });
    expect(timerReducer(idle, { type: "skip", now: T0 }).status).toBe("idle");
    const running = timerReducer(idle, { type: "start", now: T0 });
    expect(timerReducer(running, { type: "skip", now: T0 }).status).toBe("running");
  });

  it("skipping the long break starts a new cycle", () => {
    const [s] = finish(make({ sessionsBeforeLongBreak: 1 }), T0);
    expect(timerReducer(s, { type: "skip", now: T0 }).completedInCycle).toBe(0);
  });
});

describe("today's count", () => {
  it("counts focus sessions only and resets on a new day", () => {
    let s = make();
    let now = T0;
    [s, now] = finish(s, now);
    [s, now] = finish(s, now);
    expect(getTodayCount(s, now)).toBe(1);
    const tomorrow = now + 24 * 60 * MIN;
    expect(getTodayCount(s, tomorrow)).toBe(0);
    [s, now] = finish(s, tomorrow);
    expect(getTodayCount(s, now)).toBe(1);
  });
});

describe("settings", () => {
  it("new lengths apply at once when idle, but not to a session under way", () => {
    const settings = { ...DEFAULT_SETTINGS, focusMinutes: 50 };
    expect(timerReducer(make(), { type: "settings", settings }).remainingMs).toBe(50 * MIN);
    const running = timerReducer(make(), { type: "start", now: T0 });
    expect(timerReducer(running, { type: "settings", settings }).endAt).toBe(T0 + 25 * MIN);
  });

  it("repairs missing or invalid saved values", () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(
      sanitizeSettings({ focusMinutes: 9999, shortBreakMinutes: "x", sound: false, themeMode: "dark" }),
    ).toEqual({ ...DEFAULT_SETTINGS, focusMinutes: 180, sound: false, themeMode: "dark" });
  });
});
