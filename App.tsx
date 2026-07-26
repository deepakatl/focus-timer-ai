import React, { useCallback, useEffect, useState } from "react";
import { StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "./src/theme";
import TabBar, { TabKey } from "./src/components/TabBar";
import TimerScreen from "./src/screens/TimerScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import { CompletedSession, DEFAULT_SETTINGS, TimerSettings } from "./src/types";
import { loadSessions, loadSettings, saveSession, saveSettings, computeDailyStats } from "./src/storage";

export default function App() {
  const [tab, setTab] = useState<TabKey>("timer");
  const [sessions, setSessions] = useState<CompletedSession[]>([]);
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const [loadedSessions, loadedSettings] = await Promise.all([loadSessions(), loadSettings()]);
      setSessions(loadedSessions);
      setSettings(loadedSettings);
      setReady(true);
    })();
  }, []);

  const handleSessionComplete = useCallback(async (session: CompletedSession) => {
    const updated = await saveSession(session);
    setSessions(updated);
  }, []);

  const handleSettingsChange = useCallback(async (next: TimerSettings) => {
    setSettings(next);
    await saveSettings(next);
  }, []);

  if (!ready) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Booting Focus Timer…</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const todaySessionCount = computeDailyStats(sessions, new Date().toISOString()).sessionCount;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} />
        <View style={styles.content}>
          {tab === "timer" && (
            <TimerScreen
              settings={settings}
              onSessionComplete={handleSessionComplete}
              sessionsCompletedToday={todaySessionCount}
            />
          )}
          {tab === "dashboard" && <DashboardScreen sessions={sessions} />}
          {tab === "settings" && <SettingsScreen settings={settings} onChange={handleSettingsChange} />}
        </View>
        <TabBar active={tab} onChange={setTab} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1 },
  loadingContainer: { flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  loadingText: { color: colors.textDim, fontSize: 14 },
});
