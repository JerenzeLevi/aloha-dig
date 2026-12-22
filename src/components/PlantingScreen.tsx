import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  BOARD_SIZE,
  blockerOf,
  canPlace,
  clampToBoard,
  isCompleteBoard,
  itemAtTile,
  randomPlacements,
} from '@/game/board';
import { ITEMS, itemById } from '@/game/items';
import type { ItemId, Match, Placement, PlayerId } from '@/game/types';
import { useGame } from '@/state/MatchProvider';
import { useBoardSize } from '@/theme/useBoardSize';
import { Board } from './Board';
import { GameHeader } from './GameHeader';
import type { IconName } from './Icon';
import { ItemTray } from './ItemTray';
import { Body, Button, Screen } from './ui';

export function PlantingScreen({
  match,
  player,
  onLeave,
}: {
  match: Match;
  player: PlayerId;
  onLeave: () => void;
}) {
  const { dispatch, feedback } = useGame();
  const boardSize = useBoardSize();
  // Short phones keep the text only, so nothing is pushed off the screen.
  const tall = useWindowDimensions().height >= 760;
  const icon = (name: IconName) => (tall ? name : undefined);
  const { name, placements } = match.players[player];
  const [selected, setSelected] = useState<ItemId | null>(ITEMS[0].id);
  // Direction for the next item that has not been planted yet.
  const [turned, setTurned] = useState(false);
  const [blocked, setBlocked] = useState<Placement | null>(null);

  const planted = placements.find((placement) => placement.id === selected);
  const complete = isCompleteBoard(placements);

  const tryPlace = (wanted: Placement) => {
    const placement = clampToBoard(wanted);
    if (canPlace(placements, placement)) {
      dispatch({ type: 'place', placement });
      setBlocked(null);
      feedback('tap');
    } else {
      setBlocked(placement);
      feedback('blocked');
    }
  };

  const select = (id: ItemId) => {
    setSelected(id);
    setBlocked(null);
  };

  const rotate = () => {
    if (planted) tryPlace({ ...planted, rotated: !planted.rotated });
    else setTurned(!turned);
  };

  const pressTile = (tile: number) => {
    const existing = itemAtTile(placements, tile);
    if (existing && existing.id === selected) return rotate();
    if (existing) return select(existing.id);
    if (!selected) return;
    tryPlace({
      id: selected,
      row: Math.floor(tile / BOARD_SIZE),
      col: tile % BOARD_SIZE,
      rotated: planted?.rotated ?? turned,
    });
  };

  const replaceAll = (next: Placement[]) => {
    dispatch({ type: 'setPlacements', placements: next });
    setBlocked(null);
    setSelected(next.length > 0 ? null : ITEMS[0].id);
  };

  const hint = (() => {
    if (blocked) {
      const blocker = blockerOf(placements, blocked);
      return `No room there${blocker ? `, the ${itemById(blocker.id).name.toLowerCase()} is in the way` : ''}.`;
    }
    if (complete && !planted) return 'All buried! Tap an item to change it, or save.';
    if (planted) return 'Tap it again to turn it, or tap sand to move it.';
    if (selected) {
      return `Tap the sand to bury the ${itemById(selected).name.toLowerCase()} ${turned ? 'top to bottom' : 'left to right'}.`;
    }
    return 'Pick an item below.';
  })();

  return (
    <Screen>
      <GameHeader
        player={player}
        title={`${name}, bury your items`}
        detail={`${placements.length} of ${ITEMS.length} buried`}
        progress={placements.length / ITEMS.length}
        onLeave={onLeave}
      />
      <Body aria-live="polite" style={styles.hint}>
        {hint}
      </Body>
      <Board
        label={`${name}’s beach`}
        size={boardSize}
        items={placements}
        selected={selected}
        blocked={blocked}
        onPressTile={pressTile}
      />
      <ItemTray
        done={placements.map((placement) => placement.id)}
        doneLabel="buried"
        selected={selected}
        onSelect={select}
      />
      <View style={styles.row}>
        <Button label="Turn" icon={icon('turn')} stacked={tall} kind="bamboo" compact grow silent={planted !== undefined} disabled={!selected} onPress={rotate} />
        <Button
          label="Remove"
          icon={icon('remove')}
          stacked={tall}
          kind="quiet"
          compact
          grow
          disabled={!planted}
          onPress={() => {
            if (selected) dispatch({ type: 'remove', id: selected });
            setBlocked(null);
          }}
        />
        <Button label="Random" icon={icon('dice')} stacked={tall} kind="bamboo" compact grow onPress={() => replaceAll(randomPlacements())} />
        <Button
          label="Clear"
          icon={icon('clear')}
          stacked={tall}
          kind="quiet"
          compact
          grow
          disabled={placements.length === 0}
          onPress={() => replaceAll([])}
        />
      </View>
      <Button label="Save my beach" disabled={!complete} silent
        onPress={() => {
          feedback('pass');
          dispatch({ type: 'savePlanting' });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: { textAlign: 'center', fontSize: 14, lineHeight: 19, minHeight: 19 },
  row: { flexDirection: 'row', gap: 6 },
});
