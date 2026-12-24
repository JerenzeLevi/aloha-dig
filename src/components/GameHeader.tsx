import { StyleSheet, Text, View } from 'react-native';

import type { PlayerId } from '@/game/types';
import { colors, fonts, playerColors } from '@/theme';
import { Button } from './ui';

export function GameHeader({
  player,
  title,
  detail,
  progress,
  onPause,
}: {
  player: PlayerId;
  title: string;
  detail: string;
  /** 0 to 1, drawn along the bottom of the sign. */
  progress: number;
  onPause: () => void;
}) {
  return (
    <View style={styles.row}>
      <View style={[styles.sign, { backgroundColor: playerColors[player] }]}>
        <Text role="heading" numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <Text numberOfLines={1} style={styles.detail}>
          {detail}
        </Text>
        <View style={[styles.progress, { width: `${progress * 100}%` }]} />
      </View>
      <View style={styles.pause}>
        <Button label="Pause" icon="pause" kind="quiet" compact onPress={onPause} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pause: { minWidth: 92 },
  sign: {
    flex: 1,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.bamboo,
    paddingHorizontal: 12,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  progress: { position: 'absolute', left: 0, bottom: 0, height: 4, backgroundColor: colors.lantern },
  title: { fontFamily: fonts.strong, color: colors.cream, fontSize: 16, lineHeight: 21 },
  detail: { fontFamily: fonts.body, color: colors.cream, fontSize: 13, lineHeight: 17 },
});
