import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

import { prepareAudio } from './audioMode';
import type { Prefs } from './storage';

const SOUNDS = {
  tap: require('@/assets/sounds/tap.wav'),
  blocked: require('@/assets/sounds/blocked.wav'),
  pass: require('@/assets/sounds/pass.wav'),
  card: require('@/assets/sounds/card.wav'),
  miss: require('@/assets/sounds/miss.wav'),
  hit: require('@/assets/sounds/hit.wav'),
  found: require('@/assets/sounds/found.wav'),
  win: require('@/assets/sounds/win.wav'),
};

export type FeedbackKind = keyof typeof SOUNDS;
export const SOUND_FILES: number[] = Object.values(SOUNDS);

// A few short clips kept for the life of the app, so they play without delay.
const players = new Map<FeedbackKind, AudioPlayer>();

async function play(name: FeedbackKind) {
  let player = players.get(name);
  if (!player) {
    await prepareAudio();
    player = createAudioPlayer(SOUNDS[name]);
    players.set(name, player);
  }
  await player.seekTo(0);
  player.play();
}

function vibrate(kind: FeedbackKind) {
  switch (kind) {
    case 'tap':
    case 'pass':
    case 'card':
      return Haptics.selectionAsync();
    case 'blocked':
      return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    case 'miss':
      return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    case 'hit':
      return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    default:
      return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }
}

/** Sound and vibration are extras: a device that cannot do them must not interrupt the game. */
export function giveFeedback(kind: FeedbackKind, prefs: Pick<Prefs, 'sound' | 'vibration'>) {
  if (prefs.sound) play(kind).catch(() => {});
  if (prefs.vibration) vibrate(kind).catch(() => {});
}
