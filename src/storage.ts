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
