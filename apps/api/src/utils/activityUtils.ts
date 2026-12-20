export function isValidTimeZone(tz: string): boolean {
  if (!tz || tz.length > 80) return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function resolveTimeZone(tz?: string | null): string {
  if (tz && isValidTimeZone(tz)) return tz;
  return 'UTC';
}

export function formatDateInTimeZone(date: Date, timeZone: string): string {
  const tz = resolveTimeZone(timeZone);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function addDaysToIsoDate(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y!, m! - 1, d! + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function getWeekStartIsoDate(referenceIsoDate: string): string {
  const [y, m, d] = referenceIsoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y!, m! - 1, d!));
  const day = dt.getUTCDay(); // 0=Sun, 1=Mon, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  dt.setUTCDate(dt.getUTCDate() + diffToMonday);
  return dt.toISOString().slice(0, 10);
}

export function computeStreaks(
  dates: string[],
  referenceDateStr: string
): { currentStreak: number; longestStreak: number } {
  const unique = Array.from(new Set(dates)).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  if (unique.length === 0) return { currentStreak: 0, longestStreak: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < unique.length; i++) {
    const expectedNext = addDaysToIsoDate(unique[i - 1]!, 1);
    if (unique[i] === expectedNext) {
      run++;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const set = new Set(unique);
  let cursor = referenceDateStr;
  if (!set.has(cursor)) {
    cursor = addDaysToIsoDate(cursor, -1);
  }
  let current = 0;
  while (set.has(cursor)) {
    current++;
    cursor = addDaysToIsoDate(cursor, -1);
  }

  return { currentStreak: current, longestStreak: longest };
}

export function computeRevisionDueDate(
  confidence: 'low' | 'medium' | 'high',
  fromDate: Date = new Date()
): Date {
  const days = confidence === 'low' ? 1 : confidence === 'medium' ? 3 : 7;
  return new Date(fromDate.getTime() + days * 24 * 60 * 60 * 1000);
}
