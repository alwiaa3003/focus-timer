import { useState } from "react";
import {
  bestStreak,
  currentStreak,
  dayKey,
  isActive,
  monthCells,
  shiftDay,
  type History,
} from "../state/history";
import { Icon } from "./Icon";

interface Props {
  history: History;
  now: number;
  onClose: () => void;
}

function regionalFirstWeekday(): number {
  const locale = new Intl.Locale(navigator.language) as Intl.Locale & {
    getWeekInfo?: () => { firstDay: number };
  };
  return (locale.getWeekInfo?.().firstDay ?? 1) % 7;
}

const FIRST_WEEKDAY = regionalFirstWeekday();
const WEEKDAYS = Array.from({ length: 7 }, (_, i) =>
  new Date(2026, 1, 1 + ((FIRST_WEEKDAY + i) % 7)).toLocaleDateString(undefined, {
    weekday: "short",
  }),
);

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

function Day({ day, history, today }: { day: string; history: History; today: string }) {
  const count = history[day] ?? 0;
  const active = count > 0;
  const classes = ["day"];
  if (active) classes.push("active");
  if (active && isActive(history, shiftDay(day, -1))) classes.push("joins-previous");
  if (active && isActive(history, shiftDay(day, 1))) classes.push("joins-next");
  if (day === today) classes.push("is-today");
  if (day > today) classes.push("future");

  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(y, m - 1, d).toLocaleDateString(undefined, { day: "numeric", month: "long" });
  const label = `${date}: ${count} focus ${count === 1 ? "session" : "sessions"}`;
  return (
    <span className={classes.join(" ")} role="img" aria-label={label} title={label}>
      <span>{d}</span>
    </span>
  );
}

export function Calendar({ history, now, onClose }: Props) {
  const today = dayKey(now);
  const thisMonth = new Date(now);
  const [monthsBack, setMonthsBack] = useState(0);
  const shown = new Date(thisMonth.getFullYear(), thisMonth.getMonth() - monthsBack, 1);

  const streak = currentStreak(history, now);
  const hint = isActive(history, today)
    ? "Today is marked. Nice work!"
    : streak > 0
      ? "Finish a focus session today to keep your streak."
      : "Finish a focus session to start a streak.";

  return (
    <section className="panel" aria-label="Calendar">
      <header>
        <button className="plain" onClick={onClose} aria-label="Back" title="Back">
          <Icon name="back" />
        </button>
        <h2>Calendar</h2>
      </header>

      <dl className="streaks">
        <div>
          <dt>Current streak</dt>
          <dd>{days(streak)}</dd>
        </div>
        <div>
          <dt>Best streak</dt>
          <dd>{days(bestStreak(history))}</dd>
        </div>
      </dl>

      <div className="month">
        <button
          className="plain"
          onClick={() => setMonthsBack(monthsBack + 1)}
          aria-label="Previous month"
          title="Previous month"
        >
          <Icon name="back" />
        </button>
        <span aria-live="polite">
          {shown.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
        </span>
        <button
          className="plain"
          onClick={() => setMonthsBack(monthsBack - 1)}
          disabled={monthsBack === 0}
          aria-label="Next month"
          title="Next month"
        >
          <Icon name="forward" />
        </button>
      </div>

      <div className="days">
        {WEEKDAYS.map((name) => (
          <span key={name} className="weekday">
            {name}
          </span>
        ))}
        {monthCells(shown.getFullYear(), shown.getMonth(), FIRST_WEEKDAY).map((day, i) =>
          day ? <Day key={day} day={day} history={history} today={today} /> : <span key={i} />,
        )}
      </div>
      <p className="hint">{hint}</p>
    </section>
  );
}
