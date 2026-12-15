import type { Status } from "../state/timer";
import { Icon } from "./Icon";

interface Props {
  status: Status;
  onToggle: () => void;
  onReset: () => void;
  onSkip: () => void;
}

export function Controls({ status, onToggle, onReset, onSkip }: Props) {
  const running = status === "running";
  return (
    <div className="controls">
      <button className="round" onClick={onReset} aria-label="Reset" title="Reset">
        <Icon name="reset" />
      </button>
      <button className="primary" onClick={onToggle} title="Space">
        <Icon name={running ? "pause" : "play"} />
        {running ? "Pause" : "Start"}
      </button>
      <button className="round" onClick={onSkip} aria-label="Skip" title="Skip">
        <Icon name="skip" />
      </button>
    </div>
  );
}
