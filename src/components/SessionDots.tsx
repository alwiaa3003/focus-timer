import type { Phase } from "../state/timer";

interface Props {
  total: number;
  completed: number;
  phase: Phase;
  todayCount: number;
}

export function SessionDots({ total, completed, phase, todayCount }: Props) {
  const done = Math.min(completed, total);
  const label =
    phase === "focus"
      ? `Focus session ${Math.min(done + 1, total)} of ${total}`
      : `${done} of ${total} focus sessions done`;
  return (
    <div className="sessions">
      <div className="dots" role="img" aria-label={label} title={label}>
        {Array.from({ length: total }, (_, i) => {
          const kind = i < done ? "done" : i === done && phase === "focus" ? "current" : "";
          return <span key={i} className={`dot ${kind}`} />;
        })}
      </div>
      <span className="today">Today: {todayCount}</span>
    </div>
  );
}
