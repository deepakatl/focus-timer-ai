import AsyncStorage from "@react-native-async-storage/async-storage";
import { CompletedSession, DailyStats, DEFAULT_SETTINGS, TimerSettings } from "./types";

const SESSIONS_KEY = "focus-timer/sessions";
const SETTINGS_KEY = "focus-timer/settings";

function dayKey(iso: string): string {
  return iso.slice(0, 10); // YYYY-MM-DD
}

export async function loadSessions(): Promise<CompletedSession[]> {
  const raw = await AsyncStorage.getItem(SESSIONS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CompletedSession[];
  } catch {
    return [];
  }
}

export async function saveSession(session: CompletedSession): Promise<CompletedSession[]> {
  const existing = await loadSessions();
  const updated = [...existing, session];
  await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
  return updated;
}

export async function loadSettings(): Promise<TimerSettings> {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  if (!raw) return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<TimerSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: TimerSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

/** Deep work stats for a single calendar day, from focus (not break) sessions. */
export function computeDailyStats(sessions: CompletedSession[], isoDate: string): DailyStats {
  const key = dayKey(isoDate);
  const todays = sessions.filter((s) => s.kind === "focus" && dayKey(s.completedAt) === key);
  const deepWorkSeconds = todays.reduce((sum, s) => sum + s.actualSeconds, 0);
  const longestSessionSeconds = todays.reduce((max, s) => Math.max(max, s.actualSeconds), 0);
  return {
    deepWorkSeconds,
    sessionCount: todays.length,
    longestSessionSeconds,
  };
}

/**
 * Current streak: consecutive days (ending today or yesterday) that have
 * at least one completed focus session. A day with zero sessions breaks it,
 * except "today" is allowed to still be empty without breaking a streak
 * that ran through yesterday.
 */
export function computeStreak(sessions: CompletedSession[], now: Date = new Date()): number {
  const focusDays = new Set(
    sessions.filter((s) => s.kind === "focus").map((s) => dayKey(s.completedAt))
  );
  if (focusDays.size === 0) return 0;

  let streak = 0;
  const cursor = new Date(now);
  cursor.setHours(0, 0, 0, 0);

  // If today has no sessions yet, start counting from yesterday instead,
  // so the streak doesn't zero out before the user has had a chance today.
  const todayKey = cursor.toISOString().slice(0, 10);
  if (!focusDays.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (focusDays.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export type StatsPeriod = "daily" | "weekly" | "monthly" | "yearly";

export interface BucketStat {
  label: string;
  deepWorkSeconds: number;
  sessionCount: number;
}

function startOfDay(d: Date): Date {
  const r = new Date(d);
  r.setHours(0, 0, 0, 0);
  return r;
}

function startOfWeek(d: Date): Date {
  // Week starts Monday.
  const r = startOfDay(d);
  const day = r.getDay(); // 0 = Sun ... 6 = Sat
  const diff = (day === 0 ? -6 : 1) - day;
  r.setDate(r.getDate() + diff);
  return r;
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function startOfYear(d: Date): Date {
  return new Date(d.getFullYear(), 0, 1);
}

function addPeriod(d: Date, period: StatsPeriod, amount: number): Date {
  const r = new Date(d);
  switch (period) {
    case "daily":
      r.setDate(r.getDate() + amount);
      break;
    case "weekly":
      r.setDate(r.getDate() + amount * 7);
      break;
    case "monthly":
      r.setMonth(r.getMonth() + amount);
      break;
    case "yearly":
      r.setFullYear(r.getFullYear() + amount);
      break;
  }
  return r;
}

/** Start (inclusive) and end (exclusive) of the period containing `anchor`. */
export function getPeriodRange(period: StatsPeriod, anchor: Date): { start: Date; end: Date } {
  let start: Date;
  switch (period) {
    case "daily":
      start = startOfDay(anchor);
      break;
    case "weekly":
      start = startOfWeek(anchor);
      break;
    case "monthly":
      start = startOfMonth(anchor);
      break;
    case "yearly":
      start = startOfYear(anchor);
      break;
  }
  return { start, end: addPeriod(start, period, 1) };
}

/** Move the anchor date to the previous/next period (e.g. +1 = next week). */
export function shiftPeriod(period: StatsPeriod, anchor: Date, amount: number): Date {
  return addPeriod(anchor, period, amount);
}

export function formatPeriodLabel(period: StatsPeriod, anchor: Date): string {
  const { start, end } = getPeriodRange(period, anchor);
  switch (period) {
    case "daily":
      return start.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
    case "weekly": {
      const endInclusive = new Date(end);
      endInclusive.setDate(endInclusive.getDate() - 1);
      const sameMonth = start.getMonth() === endInclusive.getMonth();
      const startStr = start.toLocaleDateString([], { month: "short", day: "numeric" });
      const endStr = endInclusive.toLocaleDateString(
        [],
        sameMonth ? { day: "numeric" } : { month: "short", day: "numeric" }
      );
      return `${startStr} – ${endStr}`;
    }
    case "monthly":
      return start.toLocaleDateString([], { month: "long", year: "numeric" });
    case "yearly":
      return `${start.getFullYear()}`;
  }
}

/** Aggregate deep-work stats for focus sessions completed within [start, end). */
export function computeRangeStats(sessions: CompletedSession[], start: Date, end: Date): DailyStats {
  const inRange = sessions.filter((s) => {
    if (s.kind !== "focus") return false;
    const t = new Date(s.completedAt).getTime();
    return t >= start.getTime() && t < end.getTime();
  });
  const deepWorkSeconds = inRange.reduce((sum, s) => sum + s.actualSeconds, 0);
  const longestSessionSeconds = inRange.reduce((max, s) => Math.max(max, s.actualSeconds), 0);
  return {
    deepWorkSeconds,
    sessionCount: inRange.length,
    longestSessionSeconds,
  };
}

/**
 * Sub-buckets within a period, for trend visualization:
 * weekly -> 7 days, monthly -> weeks, yearly -> 12 months. Daily has no
 * sub-breakdown and returns an empty array.
 */
export function computeBreakdown(
  sessions: CompletedSession[],
  period: StatsPeriod,
  anchor: Date
): BucketStat[] {
  const { start, end } = getPeriodRange(period, anchor);
  const buckets: BucketStat[] = [];

  if (period === "daily") {
    return buckets;
  }

  if (period === "weekly") {
    for (let i = 0; i < 7; i++) {
      const dayStart = new Date(start);
      dayStart.setDate(dayStart.getDate() + i);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      const stat = computeRangeStats(sessions, dayStart, dayEnd);
      buckets.push({
        label: dayStart.toLocaleDateString([], { weekday: "narrow" }),
        deepWorkSeconds: stat.deepWorkSeconds,
        sessionCount: stat.sessionCount,
      });
    }
  } else if (period === "monthly") {
    let weekStart = new Date(start);
    let weekIndex = 1;
    while (weekStart < end) {
      const weekEndCandidate = addPeriod(weekStart, "weekly", 1);
      const weekEnd = weekEndCandidate < end ? weekEndCandidate : end;
      const stat = computeRangeStats(sessions, weekStart, weekEnd);
      buckets.push({
        label: `W${weekIndex}`,
        deepWorkSeconds: stat.deepWorkSeconds,
        sessionCount: stat.sessionCount,
      });
      weekStart = weekEndCandidate;
      weekIndex += 1;
    }
  } else if (period === "yearly") {
    const year = start.getFullYear();
    for (let m = 0; m < 12; m++) {
      const monthStart = new Date(year, m, 1);
      const monthEnd = new Date(year, m + 1, 1);
      const stat = computeRangeStats(sessions, monthStart, monthEnd);
      buckets.push({
        label: monthStart.toLocaleDateString([], { month: "narrow" }),
        deepWorkSeconds: stat.deepWorkSeconds,
        sessionCount: stat.sessionCount,
      });
    }
  }

  return buckets;
}

export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}
