import { useRef, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { footprint, nearestFit, snapToBoard } from '@/game/board';
import type { ItemId, Placement } from '@/game/types';

type Item = Pick<Placement, 'id' | 'rotated'>;

export interface HeldItem {
  id: ItemId;
  rotated: boolean;
  /** Where it lands if dropped now, or null when it is off the board. */
  spot: Placement | null;
  fits: boolean;
}

/** Tracks one item being dragged. Positions are measured from the board's top-left tile. */
export function useItemDrag(
  tile: number,
  placements: readonly Placement[],
  onDrop: (item: HeldItem) => void
) {
  const [held, setHeld] = useState<HeldItem | null>(null);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  // Where the item was when the drag began.
  const baseX = useSharedValue(0);
  const baseY = useSharedValue(0);
  const cell = useSharedValue(-1);
  const current = useRef<{ item: HeldItem; left: number; top: number } | null>(null);
  const active = useRef(false);
  const endedAt = useRef(0);

  const settle = (dx: number, dy: number) => {
    const drag = current.current;
    if (!drag) return;
    const wanted = snapToBoard(drag.item, (drag.left + dx) / tile, (drag.top + dy) / tile);
    const free = wanted && nearestFit(placements, wanted);
    const spot = free ?? wanted;
    const before = drag.item.spot;
    if (before?.row === spot?.row && before?.col === spot?.col) return;
    drag.item = { ...drag.item, spot, fits: free !== null };
    setHeld(drag.item);
  };

  return {
    held,
    tile,
    x,
    y,
    baseX,
    baseY,
    cell,
    begin: () => {
      active.current = true;
    },
    /** Picks an item up. Ignored when the finger has already let go. */
    start: (item: Item, left: number, top: number) => {
      if (!active.current) return false;
      baseX.set(left);
      baseY.set(top);
      x.set(left);
      y.set(top);
      cell.set(-1);
      const fresh = { id: item.id, rotated: item.rotated, spot: null, fits: false };
      current.current = { item: fresh, left, top };
      setHeld(fresh);
      settle(0, 0);
      return true;
    },
    onCell: settle,
    end: (canceled: boolean, dx: number, dy: number) => {
      settle(dx, dy);
      const drag = current.current;
      active.current = false;
      current.current = null;
      endedAt.current = Date.now();
      setHeld(null);
      if (drag && !canceled) onDrop(drag.item);
    },
    /** Some devices also report letting go as a tap on the item. */
    isDropTap: () => Date.now() - endedAt.current < 60,
    /** Centres an item over a finger, raised so the finger does not hide it. */
    above: (item: Item, fingerX: number, fingerY: number) => {
      const { rows, cols } = footprint(item);
      return { left: fingerX - (cols * tile) / 2, top: fingerY - (rows + 0.8) * tile };
    },
  };
}

export type ItemDrag = ReturnType<typeof useItemDrag>;
