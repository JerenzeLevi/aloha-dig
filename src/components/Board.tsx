import { LinearGradient } from 'expo-linear-gradient';
import { memo, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { BOARD_SIZE, TILE_COUNT, footprint } from '@/game/board';
import { itemById } from '@/game/items';
import type { ItemId, Placement } from '@/game/types';
import { colors } from '@/theme';
import { Flower, ItemArt } from './ItemArt';
import { DragHandle } from './DragHandle';
import { DigBurst } from './Motion';
import type { ItemDrag } from './useItemDrag';

const FRAME = 9;

const frameOf = (size: number) => (size < 220 ? 5 : FRAME);

/** The width of one tile on a board of this outer size. */
export const tileSize = (size: number) => Math.floor((size - frameOf(size) * 2) / BOARD_SIZE);

interface BoardProps {
  /** Outer width including the bamboo frame. */
  size: number;
  /** Only pass items the person holding the phone is allowed to see. */
  items: readonly Placement[];
  marks?: ReadonlyMap<number, 'hit' | 'miss'>;
  aim?: number | null;
  latest?: number | null;
  selected?: ItemId | null;
  blocked?: Placement | null;
  onPressTile?: (tile: number) => void;
  /** Keeps the tiles in place but ignores taps. */
  locked?: boolean;
  /** Lets the player pick items up and move them. */
  planting?: {
    drag: ItemDrag;
    onPressItem: (id: ItemId) => void;
    onLift: (id: ItemId) => void;
    /** Marks the top-left tile, so touches elsewhere can be measured from it. */
    originRef: Ref<ComponentRef<typeof View>>;
  };
  label: string;
}

export function Board({ size, items, marks, aim, latest, selected, blocked, onPressTile, locked = false, planting, label }: BoardProps) {
  const frame = frameOf(size);
  const tile = tileSize(size);
  const held = planting?.drag.held;
  const edge = tile * BOARD_SIZE;

  const box = (placement: Placement) => {
    const { rows, cols } = footprint(placement);
    return {
      left: placement.col * tile,
      top: placement.row * tile,
      width: cols * tile,
      height: rows * tile,
    };
  };

  return (
    <View aria-label={label} style={[styles.frame, { padding: frame, borderRadius: frame }, planting && styles.onTop]}>
      {/* Rope-tied bamboo joints at the corners */}
      {[styles.tl, styles.tr, styles.bl, styles.br].map((corner, i) => (
        <View key={i} style={[styles.joint, corner, { width: frame * 1.7, height: frame * 1.7 }]} />
      ))}
      <LinearGradient colors={['#F4D6A0', '#E6C187', '#D9AE6C']} style={{ width: edge, height: edge }}>
        {!onPressTile && <StillSand size={edge} marks={marks} />}
        {onPressTile && <SandTexture size={edge} />}
        {onPressTile && <View ref={planting?.originRef} collapsable={false} style={styles.tiles}>
          {Array.from({ length: TILE_COUNT }, (_, index) => {
            const row = Math.floor(index / BOARD_SIZE);
            const col = index % BOARD_SIZE;
            const mark = marks?.get(index);
            const look = [
              { width: tile, height: tile },
              styles.tile,
              (row + col) % 2 === 1 && styles.altTile,
            ];
            const content = mark && <Mark kind={mark} size={tile} animate={index === latest} />;
            return (
              <Pressable
                key={index}
                role="button"
                aria-label={`Row ${row + 1}, column ${col + 1}${mark ? `, ${mark}` : ''}`}
                aria-selected={aim === index}
                disabled={locked || mark !== undefined}
                onPress={() => onPressTile(index)}
                style={look}>
                {content}
              </Pressable>
            );
          })}
        </View>}

        {held?.spot && (
          <View style={[styles.overlay, held.fits ? styles.landing : styles.blocked, box(held.spot)]} />
        )}

        {items.map((placement) => {
          const look = [
            box(placement),
            selected === placement.id && styles.selected,
            held?.id === placement.id && styles.lifted,
          ];
          const art = (
            <View style={styles.art}>
              <ItemArt id={placement.id} tile={tile} rotated={placement.rotated} />
            </View>
          );
          if (!planting) {
            return (
              <View key={placement.id} style={[styles.overlay, look]}>
                {art}
              </View>
            );
          }
          const { drag, onPressItem, onLift } = planting;
          return (
            <DragHandle
              key={placement.id}
              drag={drag}
              onStart={() => {
                if (drag.start(placement, placement.col * tile, placement.row * tile)) onLift(placement.id);
              }}>
              <Pressable
                role="button"
                aria-label={`${itemById(placement.id).name}, buried. Tap to turn, drag to move.`}
                hitSlop={5}
                onPress={() => onPressItem(placement.id)}
                style={[styles.item, look]}>
                {art}
              </Pressable>
            </DragHandle>
          );
        })}

        {latest !== null && latest !== undefined && marks?.has(latest) && (
          <View
            key={latest}
            style={[
              styles.overlay,
              { left: (latest % BOARD_SIZE) * tile, top: Math.floor(latest / BOARD_SIZE) * tile },
            ]}>
            <DigBurst size={tile} hit={marks.get(latest) === 'hit'} />
          </View>
        )}

        <LinearGradient colors={['rgba(70, 30, 8, 0.42)', 'rgba(70, 30, 8, 0)']} style={styles.edgeShade} />

        {blocked && <View style={[styles.overlay, styles.blocked, box(blocked)]} />}

        {aim !== null && aim !== undefined && (
          <View
            style={[
              styles.overlay,
              {
                left: (aim % BOARD_SIZE) * tile,
                top: Math.floor(aim / BOARD_SIZE) * tile,
                width: tile,
                height: tile,
              },
            ]}>
            <Svg width={tile} height={tile} viewBox="0 0 100 100">
              <Path d="M22 22 L78 78 M78 22 L22 78" stroke={colors.cream} strokeWidth={30} strokeLinecap="round" />
              <Path d="M22 22 L78 78 M78 22 L22 78" stroke={colors.hibiscus} strokeWidth={18} strokeLinecap="round" />
            </Svg>
          </View>
        )}
      </LinearGradient>
      {planting && held && (
        <HeldArt key={held.id} drag={planting.drag} id={held.id} rotated={held.rotated} tile={tile} frame={frame} />
      )}
    </View>
  );
}

/** The item under the player's finger. It may leave the board, so it is drawn over everything. */
function HeldArt({ drag, id, rotated, tile, frame }: { drag: ItemDrag; id: ItemId; rotated: boolean; tile: number; frame: number }) {
  const { x, y } = drag;
  const follow = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: 1.08 }],
  }));
  return (
    <Animated.View style={[styles.overlay, styles.held, { left: frame, top: frame }, follow]}>
      <ItemArt id={id} tile={tile} rotated={rotated} />
    </Animated.View>
  );
}

/** Wind ripples, pebbles and shells. The same on every board, so it gives nothing away. */
function SandTexture({ size }: { size: number }) {
  return (
    <View style={styles.texture} aria-hidden>
      <Svg width={size} height={size} viewBox="0 0 400 400">
        <Ripples />
      </Svg>
    </View>
  );
}

function Ripples() {
  return (
    <>
        {Array.from({ length: 15 }, (_, i) => (
          <Path
            key={i}
            d={`M-10 ${i * 28 + 8} q35 ${i % 2 ? -13 : 13} 70 0 t70 0 t70 0 t70 0 t70 0 t70 0`}
            fill="none"
            stroke="#B98238"
            strokeWidth={2}
            opacity={0.24}
          />
        ))}
        {Array.from({ length: 46 }, (_, i) => (
          <Circle key={i} cx={(i * 83) % 400} cy={(i * 139) % 397} r={1.4 + (i % 3) * 0.6} fill={i % 2 ? '#9C6A34' : '#FFF1D2'} opacity={0.55} />
        ))}
    </>
  );
}

/** A board nobody can tap, as one drawing. A hundred separate tiles are slow to put on screen. */
function StillSand({ size, marks }: { size: number; marks?: ReadonlyMap<number, 'hit' | 'miss'> }) {
  const full = BOARD_SIZE * 100;
  const at = (index: number) => ({ x: (index % BOARD_SIZE) * 100, y: Math.floor(index / BOARD_SIZE) * 100 });
  const tiles = Array.from({ length: TILE_COUNT }, (_, index) => ({ index, ...at(index) }));
  const lines = Array.from({ length: BOARD_SIZE + 1 }, (_, i) => `M${i * 100} 0 V${full} M0 ${i * 100} H${full}`);
  return (
    <View style={styles.texture} aria-hidden>
      <Svg width={size} height={size} viewBox={`0 0 ${full} ${full}`}>
        <G transform={`scale(${full / 400})`}>
          <Ripples />
        </G>
        <Path
          d={tiles
            .filter(({ x, y }) => ((x + y) / 100) % 2 === 1)
            .map(({ x, y }) => `M${x} ${y} h100 v100 h-100Z`)
            .join(' ')}
          fill="rgba(143, 91, 34, 0.1)"
        />
        <Path d={lines.join(' ')} stroke="rgba(122, 74, 24, 0.42)" strokeWidth={3} />
        {[...(marks ?? [])].map(([index, kind]) => (
          <G key={index} transform={`translate(${at(index).x} ${at(index).y})`}>
            <Hole kind={kind} />
          </G>
        ))}
      </Svg>
    </View>
  );
}

function Hole({ kind }: { kind: 'hit' | 'miss' }) {
  return (
    <>
      <Ellipse cx={50} cy={54} rx={42} ry={36} fill="#F3D9A8" />
      <Ellipse cx={50} cy={54} rx={34} ry={27} fill={colors.sandHole} />
      <Ellipse cx={50} cy={60} rx={28} ry={18} fill="#68401E" />
      {kind === 'hit' && <Flower x={50} y={52} size={44} />}
    </>
  );
}

const Mark = memo(function Mark({ kind, size, animate }: { kind: 'hit' | 'miss'; size: number; animate: boolean }) {
  return (
    <Animated.View entering={animate ? ZoomIn.duration(260) : undefined}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Hole kind={kind} />
      </Svg>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    backgroundColor: colors.bamboo,
    borderWidth: 1,
    borderColor: colors.bambooDark,
    boxShadow: '0 7px 18px rgba(10, 3, 1, 0.55)',
  },
  joint: {
    position: 'absolute',
    zIndex: 1,
    backgroundColor: colors.bambooDark,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.thatch,
    pointerEvents: 'none',
  },
  tl: { top: -3, left: -3 },
  tr: { top: -3, right: -3 },
  bl: { bottom: -3, left: -3 },
  br: { bottom: -3, right: -3 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap' },
  texture: { position: 'absolute', top: 0, left: 0, pointerEvents: 'none' },
  edgeShade: { position: 'absolute', top: 0, left: 0, right: 0, height: 9, pointerEvents: 'none' },
  tile: { borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(122, 74, 24, 0.42)' },
  altTile: { backgroundColor: 'rgba(143, 91, 34, 0.1)' },
  overlay: { position: 'absolute', pointerEvents: 'none' },
  item: { position: 'absolute' },
  onTop: { zIndex: 5 },
  held: { zIndex: 6, opacity: 0.94 },
  lifted: { opacity: 0.25 },
  landing: {
    borderWidth: 3,
    borderColor: colors.jungle,
    borderRadius: 6,
    backgroundColor: 'rgba(46, 125, 60, 0.4)',
  },
  // Takes no layout space, so a selection border never shifts the drawing.
  art: { position: 'absolute', top: 0, left: 0 },
  selected: {
    outlineWidth: 3,
    outlineColor: colors.hibiscus,
    outlineStyle: 'solid',
    borderRadius: 6,
    backgroundColor: 'rgba(255, 235, 196, 0.65)',
  },
  blocked: {
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: '#7C0F20',
    borderRadius: 6,
    backgroundColor: 'rgba(201, 34, 58, 0.5)',
  },
});
