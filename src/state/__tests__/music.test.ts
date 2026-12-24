import { createAudioPlayer } from 'expo-audio';

import { setMusic } from '../music';

interface FakePlayer {
  playing: boolean;
  released: boolean;
}

const mockPlayers: FakePlayer[] = [];

jest.mock('expo-audio', () => ({
  setAudioModeAsync: jest.fn(async () => {}),
  // Like Android: remove() does not stop the sound.
  createAudioPlayer: jest.fn(() => {
    const player = {
      playing: false,
      released: false,
      addListener: jest.fn(),
      play: () => void (player.playing = true),
      pause: () => void (player.playing = false),
      remove: () => {},
      release: () => void (player.released = true),
    };
    mockPlayers.push(player);
    return player;
  }),
}));

const playing = () => mockPlayers.filter((player) => player.playing).length;

test('only one song plays when moving between screens', async () => {
  await setMusic('menu');
  expect(playing()).toBe(1);
  await setMusic('game');
  expect(playing()).toBe(1);
  expect(mockPlayers[0]).toMatchObject({ playing: false, released: true });
});

test('quitting from a match is silent, and coming back plays one song', async () => {
  await setMusic('game');
  // Quit goes to the home screen and leaves the app at the same moment.
  await Promise.all([setMusic('menu'), setMusic(null)]);
  expect(playing()).toBe(0);
  await setMusic('menu');
  expect(playing()).toBe(1);
});

test('leaving and returning quickly never doubles the song', async () => {
  await setMusic(null);
  await Promise.all([setMusic('menu'), setMusic(null), setMusic('menu')]);
  expect(playing()).toBe(1);
  expect(createAudioPlayer).toHaveBeenCalled();
});
