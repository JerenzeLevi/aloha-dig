import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

const PATHS = {
  shovel: 'M15 3l6 6M18 6l-8 8M8.5 11.500l4 4-3 3.500c-2 2-4.500 2-6.500 2 0-2 0-4.500 2-6.500z',
  book: 'M12 6c-2-1.600-5-2-9-2v14c4 0 7 .4 9 2 2-1.600 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14',
  sliders: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.500v5M8 14.500v5',
  turn: 'M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500',
  remove: 'M6 6l12 12M18 6L6 18',
  dice: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01',
  clear: 'M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
  star: 'M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z',
  coffee: 'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10.500h1.500a2.500 2.500 0 0 1 0 5H17M8 3v2.500M12.500 3v2.500',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  play: 'M8 5l11 7-11 7z',
  pause: 'M8 5v14M16 5v14',
  quit: 'M14 4H5v16h9M10 12h11M17 8l4 4-4 4',
  home: 'M3 12l9-8 9 8M6 10v10h12V10M10 20v-6h4v6',
  pass: 'M4 12h15M13 6l6 6-6 6',
} as const;

export type IconName = keyof typeof PATHS | 'person';

export function Icon({ name, size = 22, color }: { name: IconName; size?: number; color: string }) {
  return (
    // The View keeps the icon in front of a button's shine in browsers.
    <View aria-hidden>
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        {name === 'person' ? (
          <>
            <Circle cx={12} cy={8} r={4} />
            <Path d="M4 21c0-5 3.500-7 8-7s8 2 8 7" />
          </>
        ) : (
          <Path d={PATHS[name]} />
        )}
      </G>
    </Svg>
    </View>
  );
}
