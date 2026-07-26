import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "../theme";
import { CompletedSession } from "../types";
import { computeDailyStats, computeStreak, formatDuration } from "../storage";
import StatCard from "../components/StatCard";

interface Props {
  sessions: CompletedSession[];
}

export default function DashboardScreen({ sessions }: Props) {
  const now = new Date();
  const today = computeDailyStats(sessions, now.toISOString());
  const streak = computeStreak(sessions, now);

  const recent = useMemo(
    () =>
      [...sessions]
        .filter((s) => s.kind === "focus")
        .sort((a, b) => (a.completedAt < b.completedAt ? 1 : -1))
        .slice(0, 8),
    [sessions]
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.kicker}>TODAY'S AI WORK</Text>
      <Text style={styles.heading}>Productivity Dashboard</Text>

      <View style={styles.grid}>
        <StatCard emoji="🧠" label="Deep Work" value={today.deepWorkSeconds > 0 ? formatDuration(today.deepWorkSeconds) : "0m"} />
        <StatCard emoji="✅" label="Sessions" value={`${today.sessionCount}`} />
        <StatCard
          emoji="⏱️"
          label="Longest Session"
          value={today.longestSessionSeconds > 0 ? formatDuration(today.longestSessionSeconds) : "—"}
        />
        <StatCard emoji="🔥" label="Current Streak" value={`${streak} day${streak === 1 ? "" : "s"}`} />
      </View>

      <Text style={styles.sectionTitle}>Recent Sessions</Text>
      {recent.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No focus sessions yet. Start one from the Focus tab.</Text>
        </View>
      ) : (
        recent.map((s) => (
          <View key={s.id} style={styles.sessionRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sessionTask}>{s.taskLabel}</Text>
              <Text style={styles.sessionMeta}>
                {new Date(s.completedAt).toLocaleString([], {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </View>
            <Text style={styles.sessionDuration}>
              {formatDuration(s.actualSeconds)}
              {!s.wasCompletedFully ? " (ended early)" : ""}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: spacing.lg, paddingBottom: spacing.xl },
  kicker: { color: colors.accent, fontSize: 12, fontWeight: "700", letterSpacing: 1.5, marginBottom: spacing.xs },
  heading: { color: colors.text, fontSize: 24, fontWeight: "700", marginBottom: spacing.lg },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: "700", marginTop: spacing.sm, marginBottom: spacing.md },
  emptyState: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  emptyText: { color: colors.textDim, fontSize: 13 },
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  sessionTask: { color: colors.text, fontSize: 14, fontWeight: "600" },
  sessionMeta: { color: colors.textDim, fontSize: 12, marginTop: 2 },
  sessionDuration: { color: colors.accent, fontSize: 13, fontWeight: "700" },
});
