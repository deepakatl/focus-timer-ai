import React from "react";
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { colors, radius, spacing } from "../theme";
import { TimerSettings } from "../types";

interface Props {
  settings: TimerSettings;
  onChange: (settings: TimerSettings) => void;
}

const DURATION_OPTIONS = [5, 10, 15, 20, 25, 30, 45, 50, 60];
const BREAK_OPTIONS = [1, 5, 10, 15];

export default function SettingsScreen({ settings, onChange }: Props) {
  function setField<K extends keyof TimerSettings>(key: K, value: TimerSettings[K]) {
    onChange({ ...settings, [key]: value });
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.kicker}>CONFIGURE</Text>
      <Text style={styles.heading}>Session Settings</Text>

      <Text style={styles.label}>Deep Work Length</Text>
      <View style={styles.optionRow}>
        {DURATION_OPTIONS.map((min) => (
          <TouchableOpacity
            key={min}
            style={[styles.option, settings.focusMinutes === min && styles.optionActive]}
            onPress={() => setField("focusMinutes", min)}
          >
            <Text style={[styles.optionText, settings.focusMinutes === min && styles.optionTextActive]}>
              {min}m
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Short Break Length</Text>
      <View style={styles.optionRow}>
        {BREAK_OPTIONS.map((min) => (
          <TouchableOpacity
            key={min}
            style={[styles.option, settings.breakMinutes === min && styles.optionActive]}
            onPress={() => setField("breakMinutes", min)}
          >
            <Text style={[styles.optionText, settings.breakMinutes === min && styles.optionTextActive]}>
              {min}m
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Long Break Length</Text>
      <View style={styles.optionRow}>
        {[10, 15, 20, 30].map((min) => (
          <TouchableOpacity
            key={min}
            style={[styles.option, settings.longBreakMinutes === min && styles.optionActive]}
            onPress={() => setField("longBreakMinutes", min)}
          >
            <Text style={[styles.optionText, settings.longBreakMinutes === min && styles.optionTextActive]}>
              {min}m
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Sessions Until Long Break</Text>
      <View style={styles.optionRow}>
        {[2, 3, 4, 5].map((count) => (
          <TouchableOpacity
            key={count}
            style={[styles.option, settings.sessionsUntilLongBreak === count && styles.optionActive]}
            onPress={() => setField("sessionsUntilLongBreak", count)}
          >
            <Text
              style={[styles.optionText, settings.sessionsUntilLongBreak === count && styles.optionTextActive]}
            >
              {count}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.switchRow}>
        <Text style={styles.label}>Haptic feedback on session end</Text>
        <Switch
          value={settings.hapticsEnabled}
          onValueChange={(v) => setField("hapticsEnabled", v)}
          trackColor={{ false: colors.surfaceAlt, true: colors.accent }}
        />
      </View>

      <View style={styles.switchRow}>
        <Text style={styles.label}>Notification sound on session end</Text>
        <Switch
          value={settings.soundEnabled}
          onValueChange={(v) => setField("soundEnabled", v)}
          trackColor={{ false: colors.surfaceAlt, true: colors.accent }}
        />
      </View>

      <View style={styles.roadmapCard}>
        <Text style={styles.roadmapTitle}>🔮 Coming Soon</Text>
        <Text style={styles.roadmapItem}>• AI Daily Planner — turn a goal like "finish RAG search by Friday" into a session plan</Text>
        <Text style={styles.roadmapItem}>• Smart break suggestions based on session intensity</Text>
        <Text style={styles.roadmapItem}>• Weekly deep work reports</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: spacing.lg, paddingBottom: spacing.xl },
  kicker: { color: colors.accent, fontSize: 12, fontWeight: "700", letterSpacing: 1.5, marginBottom: spacing.xs },
  heading: { color: colors.text, fontSize: 24, fontWeight: "700", marginBottom: spacing.lg },
  label: { color: colors.textDim, fontSize: 13, marginBottom: spacing.sm, marginTop: spacing.md },
  optionRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  option: {
    borderColor: colors.border,
    borderWidth: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  optionActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  optionText: { color: colors.textDim, fontSize: 13, fontWeight: "600" },
  optionTextActive: { color: colors.background },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.xl,
  },
  roadmapCard: {
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  roadmapTitle: { color: colors.text, fontWeight: "700", marginBottom: spacing.sm },
  roadmapItem: { color: colors.textDim, fontSize: 12, marginBottom: spacing.xs, lineHeight: 18 },
});
