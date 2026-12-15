const DIGITS = [
  "M20 6a14 14 0 0 1 14 14v24a14 14 0 0 1-28 0v-24a14 14 0 0 1 14-14z",
  "M10 16L22 6V58",
  "M6 20a14 14 0 0 1 28 0c0 12-14 20-28 38h28",
  "M7 14C10 8 15 6 20 6a12.5 12.5 0 0 1 0 25h-3h3a13.5 13.5 0 0 1 0 27c-6 0-11-3-14-8",
  "M27 58V6L5 43H35",
  "M32 6H11L8 29C11 26 15 25 18 25a16.5 16.5 0 0 1 0 33c-5 0-9-2-12-6",
  "M28 6C14 16 6 28 6 44a14 14 0 1 0 14-14c-7 0-12 4-13.5 10",
  "M6 6H34L16 58",
  "M20 30a12 12 0 1 0 0-24a12 12 0 1 0 0 24a14 14 0 1 0 0 28a14 14 0 1 0 0-28z",
  "M12 58C26 48 34 36 34 20a14 14 0 1 0-14 14c7 0 12-4 13.5-10",
];

const STEP = 50;
const COLON = 24;

export function Digits({ time }: { time: string }) {
  let x = 4;
  const glyphs = [...time].map((ch, i) => {
    const at = x;
    if (ch === ":") {
      x += COLON;
      return (
        <path
          key={i}
          d="M6 22v.01M6 44v.01"
          strokeWidth={11}
          transform={`translate(${at - 1} 0)`}
        />
      );
    }
    x += STEP;
    return <path key={i} d={DIGITS[Number(ch)]} transform={`translate(${at} 0)`} />;
  });
  return (
    <svg className="digits" viewBox={`0 0 ${x - 2} 64`} role="timer" aria-label={time}>
      {glyphs}
    </svg>
  );
}
