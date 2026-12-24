import { setAudioModeAsync } from 'expo-audio';

let ready: Promise<void> | null = null;

/**
 * Plays even when the phone is on silent or vibrate, like other games. The in-app switches turn it
 * off. The player's own music keeps going.
 */
export function prepareAudio() {
  ready ??= setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(
    () => {}
  );
  return ready;
}
