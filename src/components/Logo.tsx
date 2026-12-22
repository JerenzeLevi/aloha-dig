import { useId } from 'react';
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { colors } from '@/theme';
import { Flower } from './ItemArt';
import { Palm } from './Scenery';

/** The Aloha Dig badge: a shovel in an island beach at sunset, framed in bamboo. */
export function Logo({ size }: { size: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" aria-label="Aloha Dig logo">
      <Defs>
        <LinearGradient id={`logosky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#8E0F0A" />
          <Stop offset="0.6" stopColor="#E23D12" />
          <Stop offset="1" stopColor="#FF9A2B" />
        </LinearGradient>
        <ClipPath id={`logoclip${uid}`}>
          <Circle cx={100} cy={100} r={84} />
        </ClipPath>
      </Defs>
      <Circle cx={100} cy={100} r={97} fill={colors.ink} />
      <Circle cx={100} cy={100} r={90} fill="none" stroke={colors.bamboo} strokeWidth={12} />
      {Array.from({ length: 12 }, (_, i) => (
        <Path key={i} transform={`rotate(${i * 30 + 15} 100 100)`} d="M100 3 V17" stroke={colors.bambooDark} strokeWidth={5} />
      ))}
      <G clipPath={`url(#logoclip${uid})`}>
        <Rect x={10} y={10} width={180} height={122} fill={`url(#logosky${uid})`} />
        <Circle cx={116} cy={98} r={39} fill="#FFD34F" />
        <Rect x={10} y={122} width={180} height={70} fill="#8D1F4B" />
        <Path d="M22 134 h34 M144 132 h38 M152 142 h26" stroke="#FFB65C" strokeWidth={3} strokeLinecap="round" />
        <Palm x={66} y={146} height={88} lean={-6} fill="#1C0A1E" />
        <Path d="M8 200 V164 C40 136 78 138 104 146 C138 136 172 146 194 168 V200Z" fill={colors.sand} />
        <Path d="M104 160 C116 148 146 148 156 160 C146 168 114 168 104 160Z" fill={colors.sandHole} />
      </G>
      <G transform="rotate(16 130 110)">
        <Rect x={126} y={66} width={8} height={62} rx={3} fill={colors.bamboo} stroke={colors.ink} strokeWidth={3} />
        <Path d="M116 58 h28 v10 h-28Z" fill={colors.hibiscus} stroke={colors.ink} strokeWidth={3} strokeLinejoin="round" />
        <Path d="M115 124 h30 v18 C145 154 135 160 130 164 C125 160 115 154 115 142Z" fill={colors.cream} stroke={colors.ink} strokeWidth={3} strokeLinejoin="round" />
      </G>
      <Flower x={62} y={164} size={27} />
      <Flower x={92} y={176} size={17} color={colors.lantern} />
    </Svg>
  );
}
