import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { colors } from '@/theme';
import { Flower } from './ItemArt';
import { Sway } from './Motion';

const FRONDS = [-172, -148, -118, -88, -58, -30, -6];

export function Palm({ x, y, height, lean, fill }: { x: number; y: number; height: number; lean: number; fill: string }) {
  const s = height / 100;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <Path d={`M-4 0 C-2 -40 ${lean * 0.4} -72 ${lean - 1.5} -100 L${lean + 2} -100 C${lean * 0.4 + 6} -70 4 -40 5 0Z`} />
      <G transform={`translate(${lean} -100)`}>
        {FRONDS.map((angle) => (
          <Path
            key={angle}
            transform={`rotate(${angle})`}
            d={
              angle < -90
                ? 'M0 0 C14 12 36 10 56 -10 L46 -10 L44 -3 L36 -6 L32 2 L25 -3 L19 2 L13 -3Z'
                : 'M0 0 C14 -12 36 -10 56 10 L46 10 L44 3 L36 6 L32 -2 L25 3 L19 -2 L13 3Z'
            }
          />
        ))}
      </G>
    </G>
  );
}

/** Big jungle leaf growing from its base at 0,0 towards the top. */
function Leaf({ x, y, size, angle, color }: { x: number; y: number; size: number; angle: number; color: string }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${angle}) scale(${size / 100})`}>
      <Path
        d="M0 0 C-14 -10 -34 -18 -36 -30 L-14 -32 C-34 -40 -42 -48 -40 -58 L-14 -54 C-30 -64 -32 -74 -28 -82 L-9 -74 C-12 -88 -4 -96 0 -102 C4 -96 12 -88 9 -74 L28 -82 C32 -74 30 -64 14 -54 L40 -58 C42 -48 34 -40 14 -32 L36 -30 C34 -18 14 -10 0 0Z"
        fill={color}
      />
      <Path d="M0 0 V-92" stroke={colors.jungleDark} strokeWidth={2} />
    </G>
  );
}

const SKIES = {
  sunset: { top: '#8E0F0A', mid: '#E23D12', low: '#FF9A2B', seaTop: '#B0263C', seaLow: '#2C0F45', sun: '#FFD34F' },
  lagoon: { top: '#0E2A3F', mid: '#1D6A72', low: '#F2A65A', seaTop: '#1F7F80', seaLow: '#0B2430', sun: '#FFE3A0' },
};

/** The full-screen sunset with an island, used on the home, pass and win screens. */
export function SunsetScene({
  sky = 'sunset',
  island = true,
}: {
  sky?: keyof typeof SKIES;
  /** Without the island and sun, the sky fills with light rays instead. */
  island?: boolean;
}) {
  const c = SKIES[sky];
  // On web, ids are shared by every drawing on the page, including hidden screens.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ink = sky === 'sunset' ? '#1C0A1E' : '#07191F';
  return (
    <View style={[StyleSheet.absoluteFill, styles.noTouch]} aria-hidden>
      <Svg width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin slice">
        <Defs>
          <LinearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c.top} />
            <Stop offset="0.6" stopColor={c.mid} />
            <Stop offset="1" stopColor={c.low} />
          </LinearGradient>
          <LinearGradient id={`sea-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c.seaTop} />
            <Stop offset="0.75" stopColor={c.seaLow} />
          </LinearGradient>
          <LinearGradient id={`dim-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.55" stopColor="#2C0F45" stopOpacity={0} />
            <Stop offset="0.95" stopColor="#2C0F45" stopOpacity={0.95} />
          </LinearGradient>
          <RadialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={c.sun} stopOpacity={0.75} />
            <Stop offset="1" stopColor={c.sun} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={390} height={472} fill={`url(#sky-${uid})`} />
        {!island && (
          <>
            <Rect y={470} width={390} height={374} fill={c.low} />
            <G fill={c.sun} opacity={0.2}>
              {Array.from({ length: 18 }, (_, i) => (
                <Path key={i} transform={`rotate(${i * 20} 195 380)`} d="M195 380 L150 -420 H240Z" />
              ))}
            </G>
            <Rect width={390} height={844} fill={`url(#dim-${uid})`} />
          </>
        )}
        {island && (
          <>
        <Circle cx={258} cy={384} r={190} fill={`url(#glow-${uid})`} />
        <Circle cx={258} cy={384} r={62} fill={c.sun} />
        <Path
          d="M150 408 q50 -13 96 -4 q50 9 100 -4 q-40 20 -92 14 q-60 6 -104 -6Z M218 372 q40 -9 78 0 q34 6 60 -3 q-30 17 -70 12 q-40 3 -68 -9Z M10 330 q50 -10 110 0 q-50 12 -110 0Z"
          fill={c.mid}
          opacity={0.85}
        />
        <Rect y={470} width={390} height={374} fill={`url(#sea-${uid})`} />
        <G fill={c.sun}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <Rect
              key={i}
              x={258 - (58 - i * 6) + (i % 2 ? 7 : -5)}
              y={480 + i * 15}
              width={(58 - i * 6) * 2}
              height={5}
              rx={2.5}
              opacity={0.8 - i * 0.09}
            />
          ))}
        </G>
        <Path d="M18 484 C50 454 82 460 104 452 C140 448 168 470 192 484 C140 494 60 494 18 484Z" fill={ink} />
        <Palm x={82} y={462} height={92} lean={-16} fill={ink} />
        <Palm x={106} y={458} height={122} lean={12} fill={ink} />
        <Palm x={138} y={466} height={74} lean={26} fill={ink} />
        <Path d="M40 498 h126 M62 510 h84 M84 522 h52" stroke={ink} strokeWidth={4} opacity={0.55} strokeLinecap="round" />
          </>
        )}
      </Svg>
    </View>
  );
}

/** Jungle leaves and flowers growing in from the bottom corners. */
export function JungleFloor({ dim = false }: { dim?: boolean }) {
  const back = dim ? '#0F3319' : '#164A25';
  const front = dim ? '#1E5C2D' : colors.jungle;
  return (
    <View style={[styles.floor, styles.noTouch]} aria-hidden>
        <Svg width="100%" height={210} viewBox="0 0 390 210" preserveAspectRatio="xMidYMax slice">
          <Leaf x={-6} y={216} size={190} angle={16} color={back} />
          <Leaf x={60} y={228} size={160} angle={34} color={front} />
          <Leaf x={-4} y={166} size={120} angle={48} color={front} />
          <Leaf x={396} y={216} size={190} angle={-16} color={back} />
          <Leaf x={330} y={228} size={160} angle={-34} color={front} />
          <Leaf x={394} y={166} size={120} angle={-48} color={front} />
          <Flower x={34} y={172} size={34} />
          <Flower x={78} y={194} size={20} color={colors.lantern} />
          <Flower x={360} y={178} size={30} color={colors.lantern} />
        </Svg>
    </View>
  );
}

/** Lantern-lit bamboo wall of the tiki bar, behind the boards. */
export function BarInterior() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View style={[StyleSheet.absoluteFill, styles.noTouch]} aria-hidden>
      <Svg width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin slice">
        <Defs>
          <LinearGradient id={`pole${uid}`} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#1A0C07" />
            <Stop offset="0.4" stopColor="#5B3216" />
            <Stop offset="1" stopColor="#1F0F08" />
          </LinearGradient>
          <RadialGradient id={`warm${uid}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FF8A2B" stopOpacity={0.6} />
            <Stop offset="1" stopColor="#FF5A1F" stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id={`fade${uid}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.1" stopColor="#150807" stopOpacity={0.15} />
            <Stop offset="1" stopColor="#150807" stopOpacity={0.88} />
          </LinearGradient>
        </Defs>
        {Array.from({ length: 13 }, (_, i) => (
          <G key={i}>
            <Rect x={i * 30} width={30} height={844} fill={`url(#pole${uid})`} />
            {[0, 1, 2, 3, 4].map((n) => (
              <Rect key={n} x={i * 30 + 1} y={((i * 67) % 190) + n * 190} width={28} height={5} rx={2} fill="#7A4720" />
            ))}
          </G>
        ))}
        <Rect width={390} height={844} fill={`url(#fade${uid})`} />
        <Ellipse cx={20} cy={90} rx={210} ry={230} fill={`url(#warm${uid})`} />
        <Ellipse cx={380} cy={130} rx={210} ry={260} fill={`url(#warm${uid})`} />
        <Ellipse cx={195} cy={640} rx={260} ry={170} fill={`url(#warm${uid})`} opacity={0.5} />
      </Svg>
    </View>
  );
}

const straw = (count: number, base: number, drop: number, shift: number) =>
  Array.from({ length: count }, (_, i) => {
    const x = (i / count) * 400 + shift;
    const tip = base + drop * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.7 + shift)));
    return `M${x - 5} 0 L${x + 12} 0 L${x + 3 + Math.sin(i) * 3} ${tip}Z`;
  }).join(' ');
const BACK_STRAW = straw(38, 22, 26, 4);
const FRONT_STRAW = straw(34, 12, 22, 0);

const LANTERNS = [
  { left: '11%', drop: 78, color: colors.hibiscusLight, duration: 2600 },
  { left: '30%', drop: 60, color: colors.lantern, duration: 3100 },
  { left: '71%', drop: 62, color: colors.lantern, duration: 2850 },
  { left: '89%', drop: 80, color: '#5CB85F', duration: 3300 },
] as const;

function Lantern({ drop, color }: { drop: number; color: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width={84} height={drop + 44} viewBox={`-42 0 84 ${drop + 44}`}>
      <Defs>
        <RadialGradient id={`halo${uid}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color} stopOpacity={0.7} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={`lamp${uid}`} cx="50%" cy="58%" r="60%">
          <Stop offset="0" stopColor="#FFF6D0" />
          <Stop offset="0.45" stopColor={color} />
          <Stop offset="1" stopColor={color} />
        </RadialGradient>
      </Defs>
      <Path d={`M0 0 V${drop - 14}`} stroke={colors.ink} strokeWidth={1.500} />
      <Circle cy={drop} r={42} fill={`url(#halo${uid})`} />
      <Ellipse cy={drop} rx={14} ry={16} fill={`url(#lamp${uid})`} />
      <Path
        d={`M-12 ${drop - 8} H12 M-14 ${drop} H14 M-12 ${drop + 8} H12`}
        stroke={colors.ink}
        strokeWidth={1}
        opacity={0.35}
      />
      <Path d={`M-7 ${drop - 16} H7 M-7 ${drop + 16} H7`} stroke={colors.ink} strokeWidth={3.500} strokeLinecap="round" />
      <Path d={`M0 ${drop + 17} v9 M-3 ${drop + 17} v6 M3 ${drop + 17} v6`} stroke={colors.hibiscus} strokeWidth={1.600} />
    </Svg>
  );
}

export const roofHeight = (lanterns = false) => (lanterns ? 112 : 46);

/** Thatched roof edge across the top of every screen. */
export function ThatchRoof({ lanterns = false }: { lanterns?: boolean }) {
  return (
    <View style={[styles.roof, styles.noTouch, { height: roofHeight(lanterns) }]} aria-hidden>
      {lanterns &&
        LANTERNS.map(({ left, drop, color, duration }) => (
          <Sway key={left} degrees={4} duration={duration} style={{ ...styles.lantern, left }}>
            <Lantern drop={drop} color={color} />
          </Sway>
        ))}
      <Svg width="100%" height={46} viewBox="0 0 400 46" preserveAspectRatio="none">
        <Path d={BACK_STRAW} fill="#6B421B" />
        <Path d={FRONT_STRAW} fill={colors.thatch} />
        <Path d={FRONT_STRAW} fill="none" stroke="#E2B262" strokeWidth={0.700} opacity={0.6} />
        <Path d="M0 3 H400" stroke={colors.bambooDark} strokeWidth={8} />
        <Path d="M0 1.500 H400" stroke={colors.bamboo} strokeWidth={2} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  noTouch: { pointerEvents: 'none' },
  roof: { width: '100%' },
  lantern: { position: 'absolute', top: 0, marginLeft: -42 },
  floor: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
