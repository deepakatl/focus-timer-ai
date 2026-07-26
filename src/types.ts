export type SessionKind = "focus" | "break";

export interface CompletedSession {
  id: string;
  taskLabel: string;
  kind: SessionKind;
  /** planned duration in seconds */
  plannedSeconds: number;
  /** actual seconds spent before it was completed or stopped */
  actualSeconds: number;
  startedAt: string; // ISO timestamp
  completedAt: string; // ISO timestamp
  wasCompletedFully: boolean;
}

export interface TimerSettings {
  focusMinutes: number;
  breakMinutes: number;
  longBreakMinutes: number;
  sessionsUntilLongBreak: number;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
}

export const DEFAULT_SETTINGS: TimerSettings = {
  focusMinutes: 25,
  breakMinutes: 5,
  longBreakMinutes: 15,
  sessionsUntilLongBreak: 4,
  hapticsEnabled: true,
  soundEnabled: true,
};

export interface DailyStats {
  deepWorkSeconds: number;
  sessionCount: number;
  longestSessionSeconds: number;
}
