import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { itemById } from '@/game/items';
import type { ItemId } from '@/game/types';
import { colors } from '@/theme';

/** Every item is drawn lying left to right, 100 units per tile, with its top on the left. */
const ART: Record<ItemId, () => React.ReactNode> = {
  surfboard: Surfboard,
  totem: Totem,
  torch: Torch,
  ukulele: Ukulele,
  slipper: Slipper,
  puffer: Puffer,
  mug: Mug,
};

export function ItemArt({ id, tile, rotated = false }: { id: ItemId; tile: number; rotated?: boolean }) {
  const { length, width } = itemById(id);
  const Art = ART[id];
  const long = length * 100;
  const short = width * 100;
  // A square item looks the same size either way, so it always stays upright.
  const turn = rotated && length !== width;
  return (
    <Svg
      width={(turn ? width : length) * tile}
      height={(turn ? length : width) * tile}
      viewBox={turn ? `0 0 ${short} ${long}` : `0 0 ${long} ${short}`}>
      <G transform={turn ? `translate(${short} 0) rotate(90)` : undefined}>
        <Art />
      </G>
    </Svg>
  );
}

export function Flower({
  x,
  y,
  size,
  color = colors.hibiscusLight,
}: {
  x: number;
  y: number;
  size: number;
  color?: string;
}) {
  return (
    <G transform={`translate(${x} ${y}) scale(${size / 50})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <Path
          key={angle}
          transform={`rotate(${angle})`}
          d="M0 0 C-26 -14 -24 -48 -6 -46 L0 -41 L6 -46 C24 -48 26 -14 0 0Z"
          fill={color}
          stroke="#8E1226"
          strokeWidth={2.5}
        />
      ))}
      <Circle r={8} fill="#8E1226" />
      <Path d="M0 0 L17 -17" stroke={colors.lantern} strokeWidth={5} strokeLinecap="round" />
      <Circle cx={18} cy={-18} r={5} fill={colors.lantern} />
    </G>
  );
}

function Surfboard() {
  return (
    <>
      <Path
        d="M8 50 C70 12 190 7 320 9 C420 11 474 28 492 50 C474 72 420 89 320 91 C190 93 70 88 8 50Z"
        fill="#F6D9A0"
        stroke="#7A2E12"
        strokeWidth={5}
      />
      <Path
        d="M36 50 C90 24 200 19 320 21 C402 22 450 34 472 50 C450 66 402 78 320 79 C200 81 90 76 36 50Z"
        fill="none"
        stroke={colors.sunset}
        strokeWidth={6}
      />
      <Path d="M20 50 H482" stroke="#7A2E12" strokeWidth={3} />
      <Path
        d="M120 52 C170 20 200 78 250 50 S340 26 395 52"
        fill="none"
        stroke={colors.jungle}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <Path d="M170 38 q14 -18 30 -10 q-8 16 -30 10Z M330 40 q16 -14 30 -2 q-14 12 -30 2Z M208 64 q14 14 30 4 q-14 -12 -30 -4Z" fill={colors.jungle} />
      <Flower x={150} y={48} size={24} />
      <Flower x={262} y={50} size={33} />
      <Flower x={372} y={50} size={24} color={colors.lantern} />
    </>
  );
}

function TikiFace({ x, color }: { x: number; color: string }) {
  return (
    <G transform={`translate(${x} 0)`}>
      <Path d="M6 16 L18 44 L18 56 L6 84" fill="none" stroke={color} strokeWidth={9} strokeLinejoin="round" />
      <Ellipse cx={34} cy={30} rx={11} ry={13} fill={colors.cream} stroke={colors.ink} strokeWidth={4} />
      <Ellipse cx={34} cy={70} rx={11} ry={13} fill={colors.cream} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={36} cy={30} r={5} fill={colors.ink} />
      <Circle cx={36} cy={70} r={5} fill={colors.ink} />
      <Path d="M30 50 L62 38 L62 62Z" fill={color} stroke={colors.ink} strokeWidth={3} />
      <Rect x={72} y={22} width={27} height={56} rx={9} fill={colors.ink} />
      <Path d="M76 27 h9 v46 h-9Z" fill={colors.cream} />
      <Path d="M76 38 h9 M76 50 h9 M76 62 h9" stroke={colors.ink} strokeWidth={3} />
    </G>
  );
}

function Totem() {
  return (
    <>
      <Path d="M52 12 L10 2 L26 30Z M52 88 L10 98 L26 70Z" fill={colors.jungle} stroke={colors.ink} strokeWidth={4} />
      <Rect x={18} y={9} width={370} height={82} rx={13} fill="#8A4B22" stroke={colors.ink} strokeWidth={5} />
      <Path d="M26 20 H380 M26 80 H380" stroke="#B46A32" strokeWidth={4} />
      <Rect x={136} y={6} width={12} height={88} rx={5} fill={colors.bamboo} stroke={colors.ink} strokeWidth={3} />
      <Rect x={258} y={6} width={12} height={88} rx={5} fill={colors.bamboo} stroke={colors.ink} strokeWidth={3} />
      <TikiFace x={27} color={colors.hibiscusLight} />
      <TikiFace x={150} color={colors.lantern} />
      <TikiFace x={273} color={colors.lagoon} />
    </>
  );
}

function Torch() {
  return (
    <>
      <Path d="M128 50 C108 6 62 10 6 44 C40 42 34 58 14 66 C66 92 110 92 128 50Z" fill={colors.sunset} />
      <Path d="M126 50 C108 24 76 28 42 48 C66 48 60 62 54 66 C88 78 112 74 126 50Z" fill={colors.lantern} />
      <Path d="M124 50 C112 38 98 38 80 50 C98 62 112 62 124 50Z" fill={colors.cream} />
      <Rect x={190} y={39} width={202} height={22} rx={8} fill={colors.bamboo} stroke={colors.ink} strokeWidth={4} />
      <Path d="M240 39 v22 M290 39 v22 M340 39 v22" stroke={colors.bambooDark} strokeWidth={7} />
      <Path d="M118 20 L196 36 V64 L118 80Z" fill="#A5672B" stroke={colors.ink} strokeWidth={5} strokeLinejoin="round" />
      <Path d="M134 25 L156 77 M156 29 L178 70 M178 33 L190 62 M134 76 L156 28 M156 71 L178 32 M178 67 L190 38" stroke={colors.bamboo} strokeWidth={4} />
    </>
  );
}

function Ukulele() {
  return (
    <>
      <Path d="M20 20 v60 M38 18 v64" stroke={colors.cream} strokeWidth={8} strokeLinecap="round" />
      <Path d="M8 32 L56 36 V64 L8 68Z" fill="#5A2A14" stroke={colors.ink} strokeWidth={4} />
      <Rect x={54} y={39} width={110} height={22} fill="#6E3518" stroke={colors.ink} strokeWidth={4} />
      <Path d="M78 40 v20 M98 40 v20 M116 40 v20" stroke={colors.bamboo} strokeWidth={3} />
      <Path
        d="M146 50 C146 14 184 12 200 24 C226 -4 292 6 292 50 C292 94 226 104 200 76 C184 88 146 86 146 50Z"
        fill="#D07A2C"
        stroke={colors.ink}
        strokeWidth={5}
      />
      <Circle cx={190} cy={50} r={15} fill={colors.ink} stroke={colors.cream} strokeWidth={4} />
      <Flower x={256} y={28} size={16} />
      <Rect x={240} y={36} width={10} height={28} rx={3} fill="#5A2A14" />
      <Path d="M14 44 H244 M14 50 H244 M14 56 H244" stroke={colors.cream} strokeWidth={2} />
    </>
  );
}

function Slipper() {
  return (
    <>
      <Path
        d="M10 48 C12 10 86 2 142 18 C200 32 224 12 262 18 C302 28 302 76 262 84 C224 90 196 74 146 84 C80 98 10 90 10 48Z"
        fill="#7A1626"
        stroke={colors.ink}
        strokeWidth={5}
      />
      <Path
        d="M22 48 C24 20 88 14 140 28 C200 42 226 24 258 29 C288 36 288 68 258 74 C226 80 194 64 144 74 C82 86 22 80 22 48Z"
        fill="#F2D29A"
      />
      <Path d="M206 36 q18 14 0 30 M226 34 q18 16 0 34 M246 35 q14 15 0 32" fill="none" stroke="#CFA265" strokeWidth={5} />
      <Path
        d="M72 50 C100 40 130 28 158 16 M72 50 C100 58 130 72 158 84"
        fill="none"
        stroke={colors.hibiscus}
        strokeWidth={15}
        strokeLinecap="round"
      />
      <Flower x={82} y={50} size={25} color={colors.lantern} />
    </>
  );
}

function Puffer() {
  return (
    <>
      <Path d="M100 4 V34" stroke={colors.bambooDark} strokeWidth={7} strokeLinecap="round" />
      <Circle cx={100} cy={108} r={90} fill={colors.lantern} opacity={0.28} />
      {Array.from({ length: 18 }, (_, i) => (
        <Path
          key={i}
          transform={`rotate(${i * 20} 100 108)`}
          d="M93 44 L100 20 L107 44Z"
          fill={colors.cream}
          stroke={colors.ink}
          strokeWidth={3}
        />
      ))}
      <Path d="M34 108 L8 86 V130Z M166 108 L192 86 V130Z" fill={colors.sunset} stroke={colors.ink} strokeWidth={4} strokeLinejoin="round" />
      <Circle cx={100} cy={108} r={68} fill={colors.lantern} stroke={colors.ink} strokeWidth={5} />
      <Path d="M40 126 C62 188 138 188 160 126 C130 142 70 142 40 126Z" fill={colors.cream} />
      <Circle cx={74} cy={96} r={17} fill={colors.cream} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={126} cy={96} r={17} fill={colors.cream} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={77} cy={98} r={8} fill={colors.ink} />
      <Circle cx={123} cy={98} r={8} fill={colors.ink} />
      <Ellipse cx={100} cy={127} rx={13} ry={9} fill={colors.hibiscus} stroke={colors.ink} strokeWidth={4} />
      <Path d="M68 62 l8 7 M100 54 v10 M132 62 l-8 7" stroke={colors.sunset} strokeWidth={7} strokeLinecap="round" />
    </>
  );
}

function Mug() {
  return (
    <>
      <Path d="M52 34 L8 20" stroke={colors.hibiscusLight} strokeWidth={8} strokeLinecap="round" />
      <Path d="M52 58 L20 46 C2 62 8 88 24 94Z" fill={colors.lantern} stroke={colors.ink} strokeWidth={4} strokeLinejoin="round" />
      <Path d="M48 10 H172 Q190 10 190 28 V72 Q190 90 172 90 H48Z" fill="#8A4B22" stroke={colors.ink} strokeWidth={5} />
      <Rect x={44} y={7} width={14} height={86} rx={6} fill={colors.lagoon} stroke={colors.ink} strokeWidth={4} />
      <Rect x={172} y={14} width={10} height={72} rx={4} fill={colors.lagoon} />
      <TikiFace x={66} color={colors.hibiscusLight} />
    </>
  );
}
