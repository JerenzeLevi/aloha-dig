import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

import { MUSIC_VOLUME, PLAYLIST, type MusicScene } from '@/config/playlist';
import { prepareAudio } from './audioMode';

let player: AudioPlayer | null = null;
let scene: MusicScene | null = null;
let track = 0;

function stop() {
  const old = player;
  player = null;
  if (!old) return;
  // On Android, remove() only forgets the player and leaves its song playing, so pause it first.
  old.pause();
  old.remove();
  old.release();
}

function start(next: MusicScene) {
  stop();
  const songs = PLAYLIST[next];
  const current = createAudioPlayer(songs[track % songs.length]);
  player = current;
  current.volume = MUSIC_VOLUME;
  current.loop = songs.length === 1;
  current.addListener('playbackStatusUpdate', (status) => {
    if (status.didJustFinish && !current.loop && player === current) {
      track += 1;
      start(next);
    }
  });
  current.play();
}

/** Plays the music for a part of the app, or stops it with null. Safe to call repeatedly. */
export async function setMusic(next: MusicScene | null) {
  if (next === scene) return;
  scene = next;
  track = 0;
  if (next === null) return stop();
  await prepareAudio();
  // The scene may have changed again while the audio system was getting ready.
  if (scene === next) start(next);
}
