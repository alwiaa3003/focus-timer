export type History = Record<string, number>;

const pad = (n: number) => String(n).padStart(2, "0");

function toKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function dayKey(now: number): string {
  return toKey(new Date(now));
}

export function shiftDay(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return toKey(new Date(y, m - 1, d + days));
}

export function isActive(history: History, key: string): boolean {
  return (history[key] ?? 0) > 0;
}

export function addSession(history: History, now: number): History {
  const key = dayKey(now);
  return { ...history, [key]: (history[key] ?? 0) + 1 };
}

export function currentStreak(history: History, now: number): number {
  let key = dayKey(now);
  if (!isActive(history, key)) key = shiftDay(key, -1);
  let length = 0;
  while (isActive(history, key)) {
    length++;
    key = shiftDay(key, -1);
  }
  return length;
}

export function bestStreak(history: History): number {
  let best = 0;
  let length = 0;
  let previous = "";
  for (const key of Object.keys(history).sort()) {
    if (!isActive(history, key)) continue;
    length = previous && shiftDay(previous, 1) === key ? length + 1 : 1;
    best = Math.max(best, length);
    previous = key;
  }
  return best;
}

export function monthCells(year: number, month: number, firstWeekday: number): (string | null)[] {
  const blanks = (new Date(year, month, 1).getDay() - firstWeekday + 7) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return [
    ...Array<null>(blanks).fill(null),
    ...Array.from({ length: days }, (_, i) => toKey(new Date(year, month, i + 1))),
  ];
}

export function sanitizeHistory(raw: unknown, legacyToday?: unknown): History {
  const history: History = {};
  const add = (key: unknown, count: unknown) => {
    if (typeof key !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return;
    if (shiftDay(key, 0) !== key || key in history) return;
    if (Number.isInteger(count) && (count as number) > 0) history[key] = count as number;
  };
  if (raw && typeof raw === "object") Object.entries(raw).forEach(([k, v]) => add(k, v));
  const old = legacyToday as { date?: unknown; count?: unknown } | null | undefined;
  add(old?.date, old?.count);
  return history;
}
