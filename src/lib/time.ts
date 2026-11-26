/** Business runs in India (IST, UTC+5:30, no DST). All delivery dates/cut-offs are IST. */
const IST_OFFSET_MIN = 330;

/** Current IST wall-clock parts. */
export function nowIst(now = new Date()) {
  const ist = new Date(now.getTime() + IST_OFFSET_MIN * 60_000);
  return {
    date: ist.toISOString().slice(0, 10), // YYYY-MM-DD
    minutes: ist.getUTCHours() * 60 + ist.getUTCMinutes(),
  };
}

export function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** "YYYY-MM-DD" → Date at UTC midnight (how Prisma stores @db.Date). */
export function dateOnly(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

export function addDays(iso: string, days: number): string {
  const d = dateOnly(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Indian financial year label for a date, e.g. "2026-27". */
export function financialYear(now = new Date()): string {
  const { date } = nowIst(now);
  const [y, m] = date.split("-").map(Number);
  const start = m >= 4 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
}
