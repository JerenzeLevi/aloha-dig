import type { PlayerId } from '@/game/types';

/** Taken from a dim tiki bar at sunset: dark wood, bamboo, lantern light and jungle. */
export const colors = {
  night: '#1B0D0A',
  wood: '#34180F',
  bamboo: '#DDA84E',
  bambooDark: '#8F5B22',
  thatch: '#B98238',
  cream: '#FFEBC4',
  muted: '#DDB98A',
  hibiscus: '#C9223A',
  hibiscusLight: '#F4566A',
  lantern: '#FFB638',
  sunset: '#F0641E',
  dusk: '#5E1B5C',
  jungle: '#2E7D3C',
  jungleDark: '#123A1E',
  lagoon: '#2C9C93',
  sand: '#E6C187',
  sandHole: '#8A5A2E',
  ink: '#2A130B',
} as const;

export const fonts = {
  title: 'Pacifico_400Regular',
  body: 'Nunito_700Bold',
  strong: 'Nunito_900Black',
} as const;

export const playerColors: Record<PlayerId, string> = { 0: colors.hibiscus, 1: '#1D7A72' };
