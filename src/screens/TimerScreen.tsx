import React, { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";
import { colors, radius, spacing } from "../theme";
import { TASK_PRESETS, TaskPreset, randomStatusMessage } from "../data/taskPresets";
import { CompletedSession, TimerSettings } from "../types";
import { formatClock } from "../storage";
import { useTimer } from "../hooks/useTimer";
import { playBreakCompleteSound, playFocusCompleteSound } from "../sound";

interface Props {
  settings: TimerSettings;
  onSessionComplete: (session: CompletedSession) => void;
  sessionsCompletedToday: number;
}

export default function TimerScreen({ settings, onSessionComplete, sessionsCompletedToday }: Props) {
  const [selectedPreset, setSelectedPreset] = useState<TaskPreset>(TASK_PRESETS[3]); // Fine-Tuning by default
  const [customLabel, setCustomLabel] = useState("");
  const [statusMessage, setStatusMessage] = useState(randomStatusMessage());

  const isCustom = selectedPreset.label === "Custom Task";
  const effectiveLabel = isCustom ? customLabel.trim() || "Custom Task" : selectedPreset.label;

  // Decide focus vs break automatically based on completed session count,
  // using the long-break cadence from settings.
  const nextIsLongBreak =
    sessionsCompletedToday > 0 && sessionsCompletedToday % settings.sessionsUntilLongBreak === 0;

  const timer = useTimer({
    onComplete: ({ actualSeconds, wasCompletedFully }) => {
      if (timer.totalSeconds === 0) return;
      const now = new Date();
      const session: CompletedSession = {
        id: `${now.getTime()}`,
        taskLabel: timer.taskLabel,
        kind: timer.kind,
        plannedSeconds: timer.totalSeconds,
        actualSeconds,
        startedAt: timer.startedAt ?? now.toISOString(),
        completedAt: now.toISOString(),
        wasCompletedFully,
      };
      onSessionComplete(session);
      if (settings.hapticsEnabled) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      if (settings.soundEnabled) {
        if (timer.kind === "focus") {
          playFocusCompleteSound();
        } else {
          playBreakCompleteSound();
        }
      }
    },
  });

  useEffect(() => {
    if (timer.phase !== "running") return;
    const id = setInterval(() => setStatusMessage(randomStatusMessage()), 4000);
    return () => clearInterval(id);
  }, [timer.phase]);

  const startFocus = () => {
    timer.start({ kind: "focus", taskLabel: effectiveLabel, minutes: settings.focusMinutes });
  };

  const startBreak = () => {
    const minutes = nextIsLongBreak ? settings.longBreakMinutes : settings.breakMinutes;
    timer.start({ kind: "break", taskLabel: nextIsLongBreak ? "Long Break" : "Short Break", minutes });
  };

  const isActive = timer.phase === "running" || timer.phase === "paused";

  const ctaLabel = useMemo(() => {
    if (isCustom) return "Start Focus Session";
    return selectedPreset.ctaLabel;
  }, [isCustom, selectedPreset]);

  if (isActive) {
    return (
      <View style={styles.activeContainer}>
        <Text style={styles.activeKicker}>
          {timer.kind === "focus" ? "🧠 FOCUS MODE ACTIVE" : "☕ BREAK MODE"}
        </Text>

        <View style={styles.activeCard}>
          <Text style={styles.activeSectionLabel}>Task</Text>
          <Text style={styles.activeTask}>{timer.taskLabel}</Text>

          <View style={styles.divider} />

          <Text style={styles.activeSectionLabel}>Time</Text>
          <Text style={styles.clock}>{formatClock(timer.remainingSeconds)} remaining</Text>

          <View style={styles.divider} />

          <Text style={styles.activeSectionLabel}>Status</Text>
          <Text style={styles.status}>
            {timer.phase === "paused" ? "Paused." : timer.kind === "focus" ? statusMessage : "Recharging..."}
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.min(100, timer.progress * 100)}%` }]} />
        </View>

        <View style={styles.controlsRow}>
          {timer.phase === "running" ? (
            <TouchableOpacity style={styles.secondaryButton} onPress={timer.pause}>
              <Text style={styles.secondaryButtonText}>Pause</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.secondaryButton} onPress={timer.resume}>
              <Text style={styles.secondaryButtonText}>Resume</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.dangerButton} onPress={() => timer.stop(false)}>
            <Text style={styles.dangerButtonText}>End Session</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.kicker}>PROTECT YOUR DEEP WORK</Text>
      <Text style={styles.heading}>What are you shipping today?</Text>

      <View style={styles.presetGrid}>
        {TASK_PRESETS.map((preset) => {
          const active = preset.label === selectedPreset.label;
          return (
            <TouchableOpacity
              key={preset.label}
              style={[styles.presetChip, active && styles.presetChipActive]}
              onPress={() => setSelectedPreset(preset)}
            >
              <Text style={styles.presetEmoji}>{preset.emoji}</Text>
              <Text style={[styles.presetLabel, active && styles.presetLabelActive]}>{preset.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isCustom && (
        <TextInput
          style={styles.input}
          placeholder="e.g. Implementing RAG search endpoint"
          placeholderTextColor={colors.textDim}
          value={customLabel}
          onChangeText={setCustomLabel}
        />
      )}

      <View style={styles.summaryRow}>
        <Text style={styles.summaryText}>
          {settings.focusMinutes} min deep work → {settings.breakMinutes} min break
        </Text>
        {nextIsLongBreak && sessionsCompletedToday > 0 && (
          <Text style={styles.summaryHint}>Long break unlocked after this one 🎉</Text>
        )}
      </View>

      <TouchableOpacity style={styles.startButton} onPress={startFocus}>
        <Text style={styles.startButtonText}>🚀 {ctaLabel}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.breakButton} onPress={startBreak}>
        <Text style={styles.breakButtonText}>
          ☕ Start {nextIsLongBreak ? "Long " : ""}Break Instead
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: spacing.lg, paddingBottom: spacing.xl },
  kicker: { color: colors.accent, fontSize: 12, fontWeight: "700", letterSpacing: 1.5, marginBottom: spacing.xs },
  heading: { color: colors.text, fontSize: 24, fontWeight: "700", marginBottom: spacing.lg },

  presetGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.md },
  presetChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  presetChipActive: { borderColor: colors.accent, backgroundColor: colors.surfaceAlt },
  presetEmoji: { fontSize: 14 },
  presetLabel: { color: colors.textDim, fontSize: 13 },
  presetLabelActive: { color: colors.text, fontWeight: "600" },

  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.text,
    marginBottom: spacing.md,
  },

  summaryRow: { marginBottom: spacing.lg },
  summaryText: { color: colors.textDim, fontSize: 13 },
  summaryHint: { color: colors.warning, fontSize: 12, marginTop: spacing.xs },

  startButton: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  startButtonText: { color: colors.background, fontSize: 16, fontWeight: "700" },

  breakButton: {
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  breakButtonText: { color: colors.textDim, fontSize: 14, fontWeight: "600" },

  // active / focus-mode view
  activeContainer: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, justifyContent: "center" },
  activeKicker: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1.5,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  activeCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  activeSectionLabel: { color: colors.textDim, fontSize: 11, textTransform: "uppercase", letterSpacing: 1 },
  activeTask: { color: colors.text, fontSize: 20, fontWeight: "700", marginTop: spacing.xs, marginBottom: spacing.md },
  divider: { height: 1, backgroundColor: colors.border, marginBottom: spacing.md },
  clock: { color: colors.accent, fontSize: 32, fontWeight: "800", marginTop: spacing.xs, marginBottom: spacing.md, fontVariant: ["tabular-nums"] },
  status: { color: colors.accent2, fontSize: 14, marginTop: spacing.xs, fontStyle: "italic" },

  progressTrack: {
    height: 6,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    overflow: "hidden",
    marginBottom: spacing.lg,
  },
  progressFill: { height: "100%", backgroundColor: colors.accent },

  controlsRow: { flexDirection: "row", gap: spacing.md },
  secondaryButton: {
    flex: 1,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  secondaryButtonText: { color: colors.text, fontWeight: "600" },
  dangerButton: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  dangerButtonText: { color: colors.danger, fontWeight: "700" },
});
