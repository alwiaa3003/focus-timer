import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { playChime, unlockAudio } from "../lib/chime";
import { notify, onDesktopEvent, updateTray } from "../lib/desktop";
import type { Settings } from "./settings";
import { loadSaved, save } from "./store";
import {
  createTimer,
  formatTime,
  getRemainingMs,
  getTodayCount,
  timerReducer,
  type Phase,
} from "./timer";

export const PHASE_LABEL: Record<Phase, string> = {
  focus: "Focus",
  shortBreak: "Short break",
  longBreak: "Long break",
};

const NEXT_MESSAGE: Record<Phase, string> = {
  focus: "Time to focus again.",
  shortBreak: "Take a short break.",
  longBreak: "You earned a long break.",
};

export function useTimer() {
  const [state, dispatch] = useReducer(timerReducer, undefined, () => createTimer());
  const [now, setNow] = useState(() => Date.now());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadSaved().then((saved) => {
      if (cancelled) return;
      dispatch({ type: "hydrate", ...saved });
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (ready) save("settings", state.settings);
  }, [ready, state.settings]);

  useEffect(() => {
    if (ready) save("history", state.history);
  }, [ready, state.history]);

  const running = state.status === "running";
  useEffect(() => {
    const tick = () => {
      const t = Date.now();
      setNow(t);
      dispatch({ type: "tick", now: t });
    };
    const id = setInterval(tick, running ? 250 : 30_000);
    const off = onDesktopEvent("tick", tick);
    return () => {
      clearInterval(id);
      off();
    };
  }, [running]);

  const act = useCallback((type: "toggle" | "skip") => {
    unlockAudio();
    const t = Date.now();
    setNow(t);
    dispatch({ type, now: t });
  }, []);
  const toggle = useCallback(() => act("toggle"), [act]);
  const skip = useCallback(() => act("skip"), [act]);
  const reset = useCallback(() => dispatch({ type: "reset" }), []);
  const setSettings = useCallback(
    (settings: Settings) => dispatch({ type: "settings", settings }),
    [],
  );

  useEffect(() => onDesktopEvent("tray-toggle", toggle), [toggle]);

  const announced = useRef(0);
  const { completion, phase, settings } = state;
  useEffect(() => {
    if (completion.seq === announced.current || !completion.phase) return;
    announced.current = completion.seq;
    notify(`${PHASE_LABEL[completion.phase]} finished`, NEXT_MESSAGE[phase]);
    if (settings.sound) playChime();
  }, [completion, phase, settings.sound]);

  const remainingMs = getRemainingMs(state, now);
  const time = formatTime(remainingMs);
  const suffix = state.status === "paused" ? " (paused)" : "";
  const tooltip = `${PHASE_LABEL[state.phase]}: ${time} left${suffix}`;
  useEffect(() => updateTray(tooltip, running), [tooltip, running]);

  return {
    state,
    now,
    ready,
    time,
    progress: remainingMs / state.durationMs,
    todayCount: getTodayCount(state, now),
    toggle,
    skip,
    reset,
    setSettings,
  };
}
