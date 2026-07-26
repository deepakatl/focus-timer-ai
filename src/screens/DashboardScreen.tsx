import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "../theme";
import { CompletedSession } from "../types";
import {
  computeBreakdown,
  computeRangeStats,
  computeStreak,
  formatDuration,
  formatPeriodLabel,
  getPeriodRange,
  shiftPeriod,
  StatsPeriod,
} from "../storage";
import StatCard from "../components/StatCard";
import TrendBars from "../components/TrendBars";

interface Props {
  sessions: CompletedSession[];
}

const PERIODS: { key: StatsPeriod; label: string }[] = [
  { key: "daily", label: "Day" },
  { key: "weekly", label: "Week" },
  { key: "monthly", label: "Month" },
  { key: "yearly", label: "Year" },
];

export default function DashboardScreen({ sessions }: Props) {
  const [period, setPeriod] = useState<StatsPeriod>("daily");
  const [anchor, setAnchor] = useState(new Date());

  const { start, end } = useMemo(() => getPeriodRange(period, anchor), [period, anchor]);
  const stats = useMemo(() => computeRangeStats(sessions, start, end), [sessions, start, end]);
  const breakdown = useMemo(() => computeBreakdown(sessions, period, anchor), [sessions, period, anchor]);
  const streak = useMemo(() => computeStreak(sessions), [sessions]);
  const periodLabel = useMemo(() => formatPeriodLabel(period, anchor), [period, anchor]);

  const now = new Date();
  const isCurrentPeriod = now >= start && now < end;

  const daysElapsed = Math.max(
    1,
    Math.ceil((Math.min(now.getTime(), end.getTime()) - start.getTime()) / (1000 * 60 * 60 * 24))
  );
  const dailyAverageSeconds = period === "daily" ? stats.deepWorkSeconds : Math.round(stats.deepWorkSeconds / daysElapsed);

  const recent = useMemo(
    () =>
      [...sessions]
        .filter((s) => s.kind === "focus")
        .filter((s) => {
          const t = new Date(s.completedAt).getTime();
          return t >= start.getTime() && t < end.getTime();
        })
        .sort((a, b) => (a.completedAt < b.completedAt ? 1 : -1))
        .slice(0, 8),
    [sessions, start, end]
  );

  function changePeriod(next: StatsPeriod) {
    setPeriod(next);
    setAnchor(new Date());
  }

  function goPrev() {
    setAnchor((a) => shiftPeriod(period, a, -1));
  }

  function goNext() {
    setAnchor((a) => shiftPeriod(period, a, 1));
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.kicker}>AI WORK STATS</Text>
      <Text style={styles.heading}>Productivity Dashboard</Text>

      <View style={styles.segmentRow}>
        {PERIODS.map((p) => (
          <Pressable
            key={p.key}
            onPress={() => changePeriod(p.key)}
            style={[styles.segment, period === p.key && styles.segmentActive]}
          >
            <Text style={[styles.segmentText, period === p.key && styles.segmentTextActive]}>{p.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.rangeRow}>
        <Pressable onPress={goPrev} style={styles.rangeArrow} hitSlop={8}>
          <Text style={styles.rangeArrowText}>‹</Text>
        </Pressable>
        <Text style={styles.rangeLabel}>{periodLabel}</Text>
        <Pressable
          onPress={goNext}
          style={[styles.rangeArrow, isCurrentPeriod && styles.rangeArrowDisabled]}
          hitSlop={8}
          disabled={isCurrentPeriod}
        >
          <Text style={styles.rangeArrowText}>›</Text>
        </Pressable>
      </View>

      <View style={styles.grid}>
        <StatCard emoji="🧠" label="Deep Work" value={stats.deepWorkSeconds > 0 ? formatDuration(stats.deepWorkSeconds) : "0m"} />
        <StatCard emoji="✅" label="Sessions" value={`${stats.sessionCount}`} />
        <StatCard
          emoji="⏱️"
          label="Longest Session"
          value={stats.longestSessionSeconds > 0 ? formatDuration(stats.longestSessionSeconds) : "—"}
        />
        {period === "daily" ? (
          <StatCard emoji="🔥" label="Current Streak" value={`${streak} day${streak === 1 ? "" : "s"}`} />
        ) : (
          <StatCard
            emoji="📊"
            label="Daily Average"
            value={dailyAverageSeconds > 0 ? formatDuration(dailyAverageSeconds) : "0m"}
          />
        )}
      </View>

      {breakdown.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Trend</Text>
          <TrendBars buckets={breakdown} />
        </>
      )}

      <Text style={styles.sectionTitle}>Sessions in this range</Text>
      {recent.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No focus sessions in this range yet.</Text>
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
  segmentRow: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.md,
  },
  segment: { flex: 1, paddingVertical: spacing.sm, borderRadius: radius.pill, alignItems: "center" },
  segmentActive: { backgroundColor: colors.accent },
  segmentText: { color: colors.textDim, fontSize: 13, fontWeight: "600" },
  segmentTextActive: { color: colors.background },
  rangeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  rangeArrow: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  rangeArrowDisabled: { opacity: 0.3 },
  rangeArrowText: { color: colors.accent, fontSize: 22, fontWeight: "700" },
  rangeLabel: { color: colors.text, fontSize: 15, fontWeight: "600", marginHorizontal: spacing.md },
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
