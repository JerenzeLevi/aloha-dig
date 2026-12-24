import type { ReactNode } from 'react';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';

import type { ItemDrag } from './useItemDrag';

/** Makes its single child draggable. Taps still reach the child. */
export function DragHandle({
  drag,
  onStart,
  children,
}: {
  drag: ItemDrag;
  /** The finger has moved far enough to be a drag. x and y are inside the child. */
  onStart: (x: number, y: number) => void;
  children: ReactNode;
}) {
  const { x, y, baseX, baseY, cell, tile, onCell, begin, end } = drag;
  // These callbacks run on the UI thread, so the item follows the finger even when JavaScript is busy.
  const pan = usePanGesture({
    // Enough to forgive a shaky tap, but under the distance at which the page starts to scroll.
    minDistance: 6,
    maxPointers: 1,
    shouldCancelWhenOutside: false,
    // Fingers are bigger than the small items in the tray.
    hitSlop: 4,
    onActivate: (event) => {
      'worklet';
      scheduleOnRN(begin);
      scheduleOnRN(onStart, event.x - event.translationX, event.y - event.translationY);
    },
    onUpdate: (event) => {
      'worklet';
      const left = baseX.get() + event.translationX;
      const top = baseY.get() + event.translationY;
      x.set(left);
      y.set(top);
      const col = Math.round(left / tile);
      const row = Math.round(top / tile);
      // JavaScript only hears about it when the item reaches another tile.
      const next = row * 1000 + col;
      if (next === cell.get()) return;
      cell.set(next);
      scheduleOnRN(onCell, event.translationX, event.translationY);
    },
    onDeactivate: (event) => {
      'worklet';
      scheduleOnRN(end, event.canceled, event.translationX, event.translationY);
    },
  });
  return <GestureDetector gesture={pan}>{children}</GestureDetector>;
}
