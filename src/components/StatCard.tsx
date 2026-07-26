import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "../theme";

interface Props {
  emoji: string;
  label: string;
  value: string;
}

export default function StatCard({ emoji, label, value }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: "47%",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  emoji: { fontSize: 20, marginBottom: spacing.xs },
  label: { color: colors.textDim, fontSize: 12, marginBottom: spacing.xs, textTransform: "uppercase", letterSpacing: 0.5 },
  value: { color: colors.text, fontSize: 22, fontWeight: "700" },
});
