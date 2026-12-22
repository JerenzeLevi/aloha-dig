import { setAudioModeAsync } from 'expo-audio';

let ready: Promise<void> | null = null;

/** Respects the silent switch and lets the player's own music keep going. */
export function prepareAudio() {
  ready ??= setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(
    () => {}
  );
  return ready;
}
