import { useCallback, useEffect, useRef, useState } from "react";
import { SessionKind } from "../types";

export type TimerPhase = "idle" | "running" | "paused" | "completed";

interface UseTimerArgs {
  onComplete: (args: { actualSeconds: number; wasCompletedFully: boolean }) => void;
}

/**
 * Countdown timer for a single focus/break session. Keeps its own
 * remainingSeconds ticking every second while `running`.
 */
export function useTimer({ onComplete }: UseTimerArgs) {
  const [phase, setPhase] = useState<TimerPhase>("idle");
  const [kind, setKind] = useState<SessionKind>("focus");
  const [taskLabel, setTaskLabel] = useState<string>("");
  const [totalSeconds, setTotalSeconds] = useState<number>(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [startedAt, setStartedAt] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTick = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => clearTick, [clearTick]);

  const start = useCallback(
    (opts: { kind: SessionKind; taskLabel: string; minutes: number }) => {
      clearTick();
      const seconds = Math.round(opts.minutes * 60);
      setKind(opts.kind);
      setTaskLabel(opts.taskLabel);
      setTotalSeconds(seconds);
      setRemainingSeconds(seconds);
      setStartedAt(new Date().toISOString());
      setPhase("running");
    },
    [clearTick]
  );

  const pause = useCallback(() => setPhase("paused"), []);
  const resume = useCallback(() => setPhase("running"), []);

  const stop = useCallback(
    (wasCompletedFully: boolean) => {
      clearTick();
      const actualSeconds = totalSeconds - remainingSeconds;
      setPhase("idle");
      onComplete({ actualSeconds, wasCompletedFully });
    },
    [clearTick, onComplete, remainingSeconds, totalSeconds]
  );

  useEffect(() => {
    if (phase !== "running") return;
    intervalRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearTick();
          setPhase("completed");
          onComplete({ actualSeconds: totalSeconds, wasCompletedFully: true });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return clearTick;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const progress = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 0;

  return {
    phase,
    kind,
    taskLabel,
    totalSeconds,
    remainingSeconds,
    startedAt,
    progress,
    start,
    pause,
    resume,
    stop,
  };
}
