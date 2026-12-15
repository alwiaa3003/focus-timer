import { useEffect, useState } from "react";
import {
  clampSetting,
  LIMITS,
  type NumericSetting,
  type Settings as SettingsValues,
} from "../state/settings";
import { Icon } from "./Icon";

interface Props {
  settings: SettingsValues;
  onChange: (settings: SettingsValues) => void;
  onClose: () => void;
}

const NUMBERS: [NumericSetting, string][] = [
  ["focusMinutes", "Focus minutes"],
  ["shortBreakMinutes", "Short break minutes"],
  ["longBreakMinutes", "Long break minutes"],
  ["sessionsBeforeLongBreak", "Sessions before long break"],
];

function NumberRow(props: {
  name: NumericSetting;
  label: string;
  value: number;
  onCommit: (value: number) => void;
}) {
  const { name, label, value, onCommit } = props;
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const { min, max } = LIMITS[name];

  const commit = () => {
    const next = draft ? clampSetting(name, Number(draft)) : value;
    setDraft(String(next));
    if (next !== value) onCommit(next);
  };

  return (
    <div className="row">
      <label htmlFor={name}>{label}</label>
      <div className="stepper">
        <button
          aria-label={`Decrease ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => onCommit(clampSetting(name, value - 1))}
        >
          −
        </button>
        <input
          id={name}
          inputMode="numeric"
          value={draft}
          onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 3))}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
        />
        <button
          aria-label={`Increase ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => onCommit(clampSetting(name, value + 1))}
        >
          +
        </button>
      </div>
    </div>
  );
}

function SwitchRow(props: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="row">
      <span>{props.label}</span>
      <button
        className="switch"
        role="switch"
        aria-checked={props.on}
        aria-label={props.label}
        onClick={() => props.onChange(!props.on)}
      >
        <span />
      </button>
    </div>
  );
}

export function Settings({ settings, onChange, onClose }: Props) {
  const set = (patch: Partial<SettingsValues>) => onChange({ ...settings, ...patch });
  return (
    <section className="panel" aria-label="Settings">
      <header>
        <button className="plain" onClick={onClose} aria-label="Back" title="Back">
          <Icon name="back" />
        </button>
        <h2>Settings</h2>
      </header>
      {NUMBERS.map(([name, label]) => (
        <NumberRow
          key={name}
          name={name}
          label={label}
          value={settings[name]}
          onCommit={(value) => set({ [name]: value })}
        />
      ))}
      <SwitchRow
        label="Auto-start next session"
        on={settings.autoStart}
        onChange={(autoStart) => set({ autoStart })}
      />
      <SwitchRow label="Sound" on={settings.sound} onChange={(sound) => set({ sound })} />
      <SwitchRow
        label="Dark mode"
        on={settings.themeMode === "dark"}
        onChange={(dark) => set({ themeMode: dark ? "dark" : "light" })}
      />
    </section>
  );
}
