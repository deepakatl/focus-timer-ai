# Focus Timer for AI Developers

A deep-work timer built for AI/ML developers — reading papers, building RAG
pipelines, debugging ML pipelines, fine-tuning models, evaluating prompts,
and designing agent workflows. It's an Expo (React Native) app that runs on
iOS, Android, and web from one codebase.

## Why this exists

The timer itself isn't the point — it's a trigger for a "coding mode"
mindset ("🚀 Start Model Training Session" instead of "Start Timer") and a
way to protect and measure deep work, the same way a Pomodoro timer does but
speaking the AI developer's language.

## Features

- **Task-flavored sessions** — pick a preset (Building RAG Pipeline,
  Fine-Tuning Model, Debugging ML Pipeline, Building MCP Server, etc.) or
  enter a custom task. The start button changes to match ("Start Model
  Training Session").
- **Focus Mode Active screen** — shows task, countdown, and a rotating
  "Agent is processing..." style status line while a session runs.
- **Automatic break cadence** — short breaks after each session, a long
  break every N sessions (configurable).
- **Productivity dashboard** — today's deep work time, session count,
  longest session, and current daily streak, plus a recent-sessions log.
- **All data stored locally** on-device via AsyncStorage — no backend, no
  account required.
- **Settings screen** — customize focus/break lengths and long-break
  cadence.

## Project structure

```
App.tsx                     # root: tab state + data loading/wiring
src/
  types.ts                  # session & settings types
  theme.ts                  # dark, terminal-inspired color palette
  storage.ts                # AsyncStorage persistence + stats/streak math
  data/taskPresets.ts        # AI-developer task presets & status messages
  hooks/useTimer.ts          # countdown timer state machine
  components/
    StatCard.tsx
    TabBar.tsx
  screens/
    TimerScreen.tsx          # picker + "Focus Mode Active" view
    DashboardScreen.tsx      # today's stats + recent sessions
    SettingsScreen.tsx       # durations, long-break cadence, roadmap
```

## Running it

Requires Node 18+.

```bash
cd focus-timer-ai
npm install
npm start
```

This opens the Expo dev tools. From there:

- Press `i` for iOS Simulator, `a` for Android Emulator, `w` for web, or
- Scan the QR code with the **Expo Go** app on your phone (fastest way to
  test on a real device — no native build needed).

To build a real installable app later:

```bash
npx eas build --platform ios
npx eas build --platform android
```

(Requires a free Expo/EAS account — see https://docs.expo.dev/build/setup/.)

## Roadmap (from the product idea)

1. ✅ Deep work timer with dev-flavored session framing
2. ✅ Coding-mode focus screen
3. ✅ Local productivity tracking (deep work time, sessions, streaks)
4. 🔜 AI Daily Planner — turn "finish RAG search by Friday" into a
   session-by-session plan (natural fit for a Claude/agent-powered follow-up
   feature; could call an LLM API to break the goal into timed tasks)
5. 🔜 Ship notes / Medium-post hooks — e.g. an in-app "Share your streak"
   card, useful for driving readers from a Medium article into the app

## Notes on this build

- No native modules beyond `@react-native-async-storage/async-storage` and
  `expo-haptics`, so it should build cleanly with a standard Expo/EAS
  pipeline.
- No backend — all state is local to the device. If you want sync across
  devices or the AI Daily Planner feature, you'll need to add a backend
  (e.g. Supabase, or a small API calling the Claude API) and auth.
- Icons/splash screen are left as Expo defaults — drop your own `icon.png`
  / `splash.png` into `assets/` and reference them in `app.json` before
  shipping to the App Store / Play Store.
