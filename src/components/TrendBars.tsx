import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "../theme";
import { BucketStat } from "../storage";

interface Props {
  buckets: BucketStat[];
}

export default function TrendBars({ buckets }: Props) {
  const max = Math.max(1, ...buckets.map((b) => b.deepWorkSeconds));

  return (
    <View style={styles.container}>
      {buckets.map((b, i) => {
        const heightPct = b.deepWorkSeconds === 0 ? 0 : Math.max(6, (b.deepWorkSeconds / max) * 100);
        return (
          <View key={i} style={styles.column}>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { height: `${heightPct}%` }]} />
            </View>
            <Text style={styles.label}>{b.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 120,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  column: { flex: 1, alignItems: "center", height: "100%", justifyContent: "flex-end" },
  barTrack: {
    width: "60%",
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    overflow: "hidden",
  },
  barFill: { width: "100%", backgroundColor: colors.accent, borderRadius: radius.sm },
  label: { color: colors.textDim, fontSize: 10, marginTop: spacing.xs },
});
