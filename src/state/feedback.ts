import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

import { prepareAudio } from './audioMode';
import type { Prefs } from './storage';

const SOUNDS = {
  tap: require('@/assets/sounds/tap.wav'),
  aim: require('@/assets/sounds/aim.wav'),
  lift: require('@/assets/sounds/lift.wav'),
  plant: require('@/assets/sounds/plant.wav'),
  turn: require('@/assets/sounds/turn.wav'),
  sweep: require('@/assets/sounds/sweep.wav'),
  on: require('@/assets/sounds/on.wav'),
  off: require('@/assets/sounds/off.wav'),
  start: require('@/assets/sounds/start.wav'),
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

function playerFor(name: FeedbackKind) {
  let player = players.get(name);
  if (!player) {
    player = createAudioPlayer(SOUNDS[name]);
    players.set(name, player);
  }
  return player;
}

/** Loads the sounds of a match one at a time, so none of them holds up the dig that needs it. */
export function warmUpSounds() {
  const waiting: FeedbackKind[] = ['aim', 'miss', 'hit', 'found', 'win', 'pass', 'tap', 'card', 'start'];
  const timer = setInterval(() => {
    const next = waiting.shift();
    if (!next) return clearInterval(timer);
    try {
      playerFor(next);
    } catch {
      // Loaded when it is first played instead.
    }
  }, 250);
  return () => clearInterval(timer);
}

async function play(name: FeedbackKind) {
  await prepareAudio();
  const player = playerFor(name);
  await player.seekTo(0);
  player.play();
}

function vibrate(kind: FeedbackKind) {
  switch (kind) {
    case 'tap':
    case 'aim':
    case 'lift':
    case 'turn':
    case 'sweep':
    case 'on':
    case 'off':
    case 'start':
    case 'pass':
    case 'card':
      return Haptics.selectionAsync();
    case 'blocked':
      return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    case 'plant':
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
