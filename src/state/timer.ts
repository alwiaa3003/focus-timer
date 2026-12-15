import { addSession, dayKey, type History } from "./history";
import { DEFAULT_SETTINGS, type Settings } from "./settings";

export type Phase = "focus" | "shortBreak" | "longBreak";
export type Status = "idle" | "running" | "paused";

export interface TimerState {
  settings: Settings;
  phase: Phase;
  status: Status;
  durationMs: number;
  endAt: number | null;
  remainingMs: number;
  completedInCycle: number;
  history: History;
  completion: { seq: number; phase: Phase | null };
}

export type TimerAction =
  | { type: "start"; now: number }
  | { type: "pause"; now: number }
  | { type: "toggle"; now: number }
  | { type: "reset" }
  | { type: "skip"; now: number }
  | { type: "tick"; now: number }
  | { type: "settings"; settings: Settings }
  | { type: "hydrate"; settings: Settings; history: History };

export function phaseDurationMs(phase: Phase, s: Settings): number {
  const minutes = {
    focus: s.focusMinutes,
    shortBreak: s.shortBreakMinutes,
    longBreak: s.longBreakMinutes,
  }[phase];
  return minutes * 60_000;
}

export function createTimer(settings: Settings = DEFAULT_SETTINGS): TimerState {
  const durationMs = phaseDurationMs("focus", settings);
  return {
    settings,
    phase: "focus",
    status: "idle",
    durationMs,
    endAt: null,
    remainingMs: durationMs,
    completedInCycle: 0,
    history: {},
    completion: { seq: 0, phase: null },
  };
}

export function getRemainingMs(state: TimerState, now: number): number {
  if (state.endAt === null) return state.remainingMs;
  return Math.min(state.durationMs, Math.max(0, state.endAt - now));
}

export function getTodayCount(state: TimerState, now: number): number {
  return state.history[dayKey(now)] ?? 0;
}

export function formatTime(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

function enterPhase(state: TimerState, phase: Phase, run: boolean, now: number): TimerState {
  const durationMs = phaseDurationMs(phase, state.settings);
  return {
    ...state,
    phase,
    durationMs,
    status: run ? "running" : "idle",
    endAt: run ? now + durationMs : null,
    remainingMs: durationMs,
  };
}

function completeSession(state: TimerState, now: number): TimerState {
  const finished = state.phase;
  const next: TimerState = {
    ...state,
    completion: { seq: state.completion.seq + 1, phase: finished },
  };
  const run = state.settings.autoStart;

  if (finished === "focus") {
    next.completedInCycle = state.completedInCycle + 1;
    next.history = addSession(state.history, now);
    const long = next.completedInCycle >= state.settings.sessionsBeforeLongBreak;
    return enterPhase(next, long ? "longBreak" : "shortBreak", run, now);
  }
  if (finished === "longBreak") next.completedInCycle = 0;
  return enterPhase(next, "focus", run, now);
}

function skipSession(state: TimerState, now: number): TimerState {
  const run = state.settings.autoStart && state.status === "running";
  if (state.phase === "focus") return enterPhase(state, "shortBreak", run, now);
  const next = state.phase === "longBreak" ? { ...state, completedInCycle: 0 } : state;
  return enterPhase(next, "focus", run, now);
}

export function timerReducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case "start":
      if (state.status === "running") return state;
      return { ...state, status: "running", endAt: action.now + state.remainingMs };

    case "pause": {
      if (state.status !== "running") return state;
      const remainingMs = getRemainingMs(state, action.now);
      if (remainingMs === 0) return completeSession(state, action.now);
      return { ...state, status: "paused", endAt: null, remainingMs };
    }

    case "toggle":
      return timerReducer(state, {
        type: state.status === "running" ? "pause" : "start",
        now: action.now,
      });

    case "reset":
      return enterPhase(state, state.phase, false, 0);

    case "skip":
      return skipSession(state, action.now);

    case "tick":
      if (state.status !== "running" || getRemainingMs(state, action.now) > 0) return state;
      return completeSession(state, action.now);

    case "settings": {
      const next = { ...state, settings: action.settings };
      return state.status === "idle" ? enterPhase(next, state.phase, false, 0) : next;
    }

    case "hydrate": {
      const next = timerReducer(state, { type: "settings", settings: action.settings });
      return { ...next, history: action.history };
    }
  }
}
