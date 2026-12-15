import type { ReactNode } from "react";

const R = 108;
const LENGTH = 2 * Math.PI * R;

export function TimerRing({ progress, children }: { progress: number; children: ReactNode }) {
  return (
    <div className="ring">
      <svg viewBox="0 0 232 232" aria-hidden="true">
        <circle className="ring-track" cx="116" cy="116" r={R} />
        <circle
          className="ring-value"
          cx="116"
          cy="116"
          r={R}
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - progress)}
          transform="rotate(-90 116 116)"
        />
      </svg>
      <div className="ring-inner">{children}</div>
    </div>
  );
}
