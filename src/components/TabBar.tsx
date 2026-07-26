import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors, spacing } from "../theme";

export type TabKey = "timer" | "dashboard" | "settings";

interface Props {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

const TABS: { key: TabKey; label: string; emoji: string }[] = [
  { key: "timer", label: "Focus", emoji: "🧠" },
  { key: "dashboard", label: "Stats", emoji: "📊" },
  { key: "settings", label: "Settings", emoji: "⚙️" },
];

export default function TabBar({ active, onChange }: Props) {
  return (
    <View style={styles.bar}>
      {TABS.map((tab) => {
        const isActive = tab.key === active;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => onChange(tab.key)}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
          >
            <Text style={[styles.emoji, isActive && styles.emojiActive]}>{tab.emoji}</Text>
            <Text style={[styles.label, isActive && styles.labelActive]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  tab: { flex: 1, alignItems: "center", gap: 2 },
  emoji: { fontSize: 18, opacity: 0.5 },
  emojiActive: { opacity: 1 },
  label: { fontSize: 11, color: colors.textDim },
  labelActive: { color: colors.accent, fontWeight: "600" },
});
