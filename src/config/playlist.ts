/**
 * Background music. To add a song, put the file in assets/music and add a line below.
 * Songs in each list play one after another, then start again.
 * Only publish music you made or have a licence to use in an app.
 */
export const PLAYLIST = {
  menu: [
    require('@/assets/music/MAP-tropical-breeze.mp3'),
    require('@/assets/music/MAP-tropical-breeze-2.mp3'),
  ],
  game: [require('@/assets/music/MAP-tropical-breeze-memories.mp3')],
} satisfies Record<string, number[]>;

export type MusicScene = keyof typeof PLAYLIST;

/** 0 is silent, 1 is full volume. Kept low so sound effects stay clear. */
export const MUSIC_VOLUME = 0.4;
