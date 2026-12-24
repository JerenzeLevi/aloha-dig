import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  BOARD_SIZE,
  blockerOf,
  canPlace,
  clampToBoard,
  isCompleteBoard,
  itemAtTile,
  randomPlacements,
  turnedPlacement,
} from '@/game/board';
import { ITEMS, itemById } from '@/game/items';
import type { ItemId, Match, Placement, PlayerId } from '@/game/types';
import { useGame } from '@/state/MatchProvider';
import { isTall, useBoardSize } from '@/theme/useBoardSize';
import { Board, tileSize } from './Board';
import { GameHeader } from './GameHeader';
import type { IconName } from './Icon';
import { ItemTray } from './ItemTray';
import { Body, Button, Screen } from './ui';
import { useItemDrag } from './useItemDrag';

export function PlantingScreen({
  match,
  player,
  onPause,
}: {
  match: Match;
  player: PlayerId;
  onPause: () => void;
}) {
  const { dispatch, feedback } = useGame();
  const boardSize = useBoardSize();
  // Short phones keep the text only, so nothing is pushed off the screen.
  const tall = isTall(useWindowDimensions().height);
  const icon = (name: IconName) => (tall ? name : undefined);
  const { name, placements } = match.players[player];
  const [selected, setSelected] = useState<ItemId | null>(ITEMS[0].id);
  // Direction for the next item that has not been planted yet.
  const [turned, setTurned] = useState(false);
  const [blocked, setBlocked] = useState<Placement | null>(null);

  const planted = placements.find((placement) => placement.id === selected);
  const complete = isCompleteBoard(placements);

  const originRef = useRef<ComponentRef<typeof View>>(null);

  const tryPlace = (wanted: Placement) => {
    const placement = clampToBoard(wanted);
    if (canPlace(placements, placement)) {
      dispatch({ type: 'place', placement });
      setBlocked(null);
      feedback('plant');
    } else {
      setBlocked(placement);
      feedback('blocked');
    }
  };

  const remove = (id: ItemId) => {
    dispatch({ type: 'remove', id });
    setBlocked(null);
    feedback('sweep');
  };

  const lift = (id: ItemId) => {
    setSelected(id);
    setBlocked(null);
    feedback('lift');
  };

  const drag = useItemDrag(tileSize(boardSize), placements, ({ id, spot }) => {
    if (spot) return tryPlace(spot);
    // Dragged off the beach: dig it back up. An item that was never buried just returns to the tray.
    if (placements.some((placement) => placement.id === id)) remove(id);
  });

  /** Turns a buried item where it lies, or the next one before it is buried. */
  const turn = (id: ItemId) => {
    setSelected(id);
    setBlocked(null);
    const current = placements.find((placement) => placement.id === id);
    if (!current) {
      setTurned(!turned);
      return feedback('turn');
    }
    const placement = turnedPlacement(placements, current);
    if (placement) {
      dispatch({ type: 'place', placement });
      feedback('turn');
    } else {
      setBlocked(clampToBoard({ ...current, rotated: !current.rotated }));
      feedback('blocked');
    }
  };

  const pressTile = (tile: number) => {
    const existing = itemAtTile(placements, tile);
    if (existing) return turn(existing.id);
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
    if (drag.held) {
      if (drag.held.fits) return 'Let go to bury it here.';
      return drag.held.spot ? 'No room around there.' : 'Drag it onto the sand.';
    }
    if (blocked) {
      const blocker = blockerOf(placements, blocked);
      return `No room there${blocker ? `, the ${itemById(blocker.id).name.toLowerCase()} is in the way` : ''}.`;
    }
    if (complete && !planted) return 'All buried! Drag or tap items to change them, or save.';
    if (planted) return 'Drag it to move it. Tap it to turn it.';
    if (selected) {
      return `Drag the ${itemById(selected).name.toLowerCase()} onto the sand${turned ? ' (turned)' : ''}.`;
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
        onPause={onPause}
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
        planting={{ drag, originRef, onPressItem: (id) => !drag.isDropTap() && turn(id), onLift: lift }}
      />
      <ItemTray
        done={placements.map((placement) => placement.id)}
        doneLabel="buried"
        selected={selected}
        onSelect={(id) => !drag.isDropTap() && lift(id)}
        planting={{
          drag,
          originRef,
          isTurned: (id) => placements.find((placement) => placement.id === id)?.rotated ?? turned,
          onLift: lift,
        }}
      />
      <View style={styles.row}>
        <Button label="Turn" icon={icon('turn')} stacked={tall} kind="bamboo" compact grow silent disabled={!selected} onPress={() => selected && turn(selected)} />
        <Button
          label="Remove"
          icon={icon('remove')}
          stacked={tall}
          kind="quiet"
          compact
          grow
          disabled={!planted}
          silent
          onPress={() => selected && remove(selected)}
        />
        <Button label="Random" icon={icon('dice')} stacked={tall} kind="bamboo" compact grow sound="sweep" onPress={() => replaceAll(randomPlacements())} />
        <Button
          label="Clear"
          icon={icon('clear')}
          stacked={tall}
          kind="quiet"
          compact
          grow
          disabled={placements.length === 0}
          sound="sweep"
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
