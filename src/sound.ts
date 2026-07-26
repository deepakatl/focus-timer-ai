import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from "expo-audio";

// Two distinct chimes: a brighter one when a deep-work session finishes,
// a softer one when a break (short or long) finishes.
const focusPlayer: AudioPlayer = createAudioPlayer(require("../assets/sounds/focus-complete.wav"));
const breakPlayer: AudioPlayer = createAudioPlayer(require("../assets/sounds/break-complete.wav"));

let audioModeReady = false;
async function ensureAudioMode() {
  if (audioModeReady) return;
  audioModeReady = true;
  try {
    // Make sure the chime plays even if the phone's silent/mute switch is on,
    // and mix with other audio instead of interrupting it.
    await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "mixWithOthers" });
  } catch (err) {
    console.warn("[sound] setAudioModeAsync failed:", err);
  }
}

async function playFrom(player: AudioPlayer, label: string) {
  try {
    await ensureAudioMode();
    console.warn(`[sound] ${label} isLoaded=${player.isLoaded} playing=${player.playing}`);
    await player.seekTo(0);
    player.play();
  } catch (err) {
    console.warn(`[sound] failed to play ${label}:`, err);
  }
}

export function playFocusCompleteSound() {
  return playFrom(focusPlayer, "focus-complete");
}

export function playBreakCompleteSound() {
  return playFrom(breakPlayer, "break-complete");
}
