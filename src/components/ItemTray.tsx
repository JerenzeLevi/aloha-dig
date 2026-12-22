import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ITEMS } from '@/game/items';
import type { ItemId } from '@/game/types';
import { colors, fonts } from '@/theme';
import { ItemArt } from './ItemArt';

/** All seven items. `done` means planted while planting, or found while digging. */
export function ItemTray({
  done,
  doneLabel,
  selected,
  onSelect,
}: {
  done: readonly ItemId[];
  doneLabel: string;
  selected?: ItemId | null;
  onSelect?: (id: ItemId) => void;
}) {
  return (
    <View style={styles.tray}>
      {ITEMS.map((item) => {
        const isDone = done.includes(item.id);
        return (
          <Pressable
            key={item.id}
            role={onSelect ? 'button' : undefined}
            aria-label={`${item.name}, ${item.length * item.width} tiles${isDone ? `, ${doneLabel}` : ''}`}
            aria-selected={selected === item.id}
            disabled={!onSelect}
            onPress={() => onSelect?.(item.id)}
            style={[styles.chip, isDone && styles.done, selected === item.id && styles.selected]}>
            <ItemArt id={item.id} tile={item.width === 2 ? 15 : item.length === 2 ? 22 : 15} />
            {isDone && (
              <View style={styles.badge}>
                <Text style={styles.check}>✓</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tray: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  chip: {
    height: 44,
    minWidth: 58,
    paddingHorizontal: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.bambooDark,
    backgroundColor: colors.sand,
  },
  done: { backgroundColor: '#8FA868', borderColor: colors.jungle },
  selected: { borderColor: colors.hibiscusLight, backgroundColor: colors.cream },
  badge: {
    position: 'absolute',
    top: -6,
    right: -5,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.jungle,
  },
  check: { fontFamily: fonts.strong, color: colors.cream, fontSize: 11, lineHeight: 15 },
});
