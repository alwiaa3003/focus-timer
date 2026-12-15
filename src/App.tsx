import { useEffect, useState } from "react";
import { Bunny } from "./components/Bunny";
import { Calendar } from "./components/Calendar";
import { Controls } from "./components/Controls";
import { Digits } from "./components/Digits";
import { Icon } from "./components/Icon";
import { SessionDots } from "./components/SessionDots";
import { Settings } from "./components/Settings";
import { TimerRing } from "./components/TimerRing";
import { closeWindow, minimizeWindow } from "./lib/desktop";
import { PHASE_LABEL, useTimer } from "./state/useTimer";

type View = "timer" | "settings" | "calendar";

export default function App() {
  const timer = useTimer();
  const { state, ready, toggle } = timer;
  const [view, setView] = useState<View>("timer");
  const open = (target: View) => setView(view === target ? "timer" : target);

  useEffect(() => {
    if (!ready) return;
    const onKey = (e: KeyboardEvent) => {
      if (view !== "timer") {
        if (e.key === "Escape") setView("timer");
        return;
      }
      if (e.code !== "Space") return;
      e.preventDefault();
      if (e.type === "keydown" && !e.repeat) toggle();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, [ready, view, toggle]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.phase = state.phase;
    root.dataset.mode = state.settings.themeMode;
  }, [state.phase, state.settings.themeMode]);

  if (!ready) return <main className="card" />;

  return (
    <main className="card">
      <div className="titlebar" data-tauri-drag-region>
        <button
          className="plain"
          onClick={() => open("settings")}
          aria-label="Settings"
          title="Settings"
        >
          <Icon name="settings" />
        </button>
        <button
          className="plain"
          onClick={() => open("calendar")}
          aria-label="Calendar"
          title="Calendar"
        >
          <Icon name="calendar" />
        </button>
        <span data-tauri-drag-region />
        <button className="plain" onClick={minimizeWindow} aria-label="Minimize" title="Minimize">
          <Icon name="minimize" />
        </button>
        <button
          className="plain"
          onClick={closeWindow}
          aria-label="Hide to tray"
          title="Hide to tray"
        >
          <Icon name="close" />
        </button>
      </div>

      {view === "settings" && (
        <Settings
          settings={state.settings}
          onChange={timer.setSettings}
          onClose={() => setView("timer")}
        />
      )}
      {view === "calendar" && (
        <Calendar history={state.history} now={timer.now} onClose={() => setView("timer")} />
      )}
      {view === "timer" && (
        <div className="timer">
          <h1>{PHASE_LABEL[state.phase]}</h1>
          <TimerRing progress={timer.progress}>
            <Bunny
              phase={state.phase}
              status={state.status}
              completedSeq={state.completion.seq}
            />
          </TimerRing>
          <Digits time={timer.time} />
          <SessionDots
            total={state.settings.sessionsBeforeLongBreak}
            completed={state.completedInCycle}
            phase={state.phase}
            todayCount={timer.todayCount}
          />
          <Controls
            status={state.status}
            onToggle={toggle}
            onReset={timer.reset}
            onSkip={timer.skip}
          />
        </div>
      )}
    </main>
  );
}
