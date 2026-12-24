import {
  canPlace,
  clampToBoard,
  foundItems,
  isCleared,
  isCompleteBoard,
  nearestFit,
  randomPlacements,
  snapToBoard,
  tileAt,
  tilesOf,
  turnedPlacement,
} from '../board';
import { ITEMS, TOTAL_ITEM_TILES } from '../items';
import type { Placement } from '../types';

const board = (row: number, col: number, rotated = false): Placement => ({
  id: 'surfboard',
  row,
  col,
  rotated,
});

test('the item set is 7 items covering 25 tiles', () => {
  expect(ITEMS).toHaveLength(7);
  expect(TOTAL_ITEM_TILES).toBe(25);
});

test('items fit against edges but not over them', () => {
  expect(canPlace([], board(0, 5))).toBe(true);
  expect(canPlace([], board(0, 6))).toBe(false);
  expect(canPlace([], board(5, 9, true))).toBe(true);
  expect(canPlace([], board(6, 9, true))).toBe(false);
  expect(canPlace([], board(-1, 0))).toBe(false);
});

test('rotation swaps the tiles an item covers', () => {
  expect(tilesOf({ id: 'mug', row: 2, col: 3, rotated: false })).toEqual([23, 24]);
  expect(tilesOf({ id: 'mug', row: 2, col: 3, rotated: true })).toEqual([23, 33]);
  expect(tilesOf({ id: 'puffer', row: 0, col: 0, rotated: true })).toEqual([0, 1, 10, 11]);
});

test('overlap is blocked while touching is allowed', () => {
  const placed = [board(0, 0)];
  expect(canPlace(placed, { id: 'torch', row: 0, col: 4, rotated: true })).toBe(false);
  expect(canPlace(placed, { id: 'torch', row: 1, col: 0, rotated: false })).toBe(true);
});

test('an item can move onto tiles it already covers', () => {
  expect(canPlace([board(0, 0)], board(0, 1))).toBe(true);
});

test('clamping slides an overhanging item back onto the board', () => {
  expect(clampToBoard(board(9, 9))).toMatchObject({ row: 9, col: 5 });
  expect(clampToBoard(board(9, 9, true))).toMatchObject({ row: 5, col: 9 });
});

test('random planting is always complete and legal', () => {
  for (let i = 0; i < 300; i++) {
    const placements = randomPlacements();
    expect(isCompleteBoard(placements)).toBe(true);
    expect(new Set(placements.flatMap(tilesOf)).size).toBe(25);
  }
});

test('an item counts as found only when every tile is dug', () => {
  const placed = [board(0, 0)];
  const four = [0, 1, 2, 3];
  expect(foundItems(placed, four)).toEqual([]);
  expect(foundItems(placed, [...four, tileAt(0, 4)])).toEqual(['surfboard']);
  expect(isCleared([], four)).toBe(false);
});

test('a dragged item lands on the nearest tiles', () => {
  const item = { id: 'surfboard', rotated: false } as const;
  expect(snapToBoard(item, 2.4, 3.6)).toEqual({ ...item, row: 4, col: 2 });
  expect(snapToBoard(item, 6.2, 9.3)).toEqual({ ...item, row: 9, col: 5 });
  expect(snapToBoard(item, 2, 10.2)).toBeNull();
  expect(snapToBoard(item, -4, 2)).toBeNull();
});

test('turning keeps an item around its middle', () => {
  expect(turnedPlacement([board(4, 2)], board(4, 2))).toEqual(board(2, 4, true));
});

test('turning slides away from edges and other items', () => {
  const atEdge = board(0, 0);
  expect(turnedPlacement([atEdge], atEdge)).toEqual(board(0, 2, true));
  const beside: Placement = { id: 'torch', row: 3, col: 4, rotated: true };
  const middle = board(2, 2);
  const turned = turnedPlacement([middle, beside], middle);
  expect(turned).not.toBeNull();
  expect(canPlace([middle, beside], turned!)).toBe(true);
});

test('a dropped item slides to the nearest free spot', () => {
  const placed = [board(4, 2)];
  const torch: Placement = { id: 'torch', row: 4, col: 3, rotated: false };
  const slid = nearestFit(placed, torch);
  expect(slid).toMatchObject({ col: 3 });
  expect([3, 5]).toContain(slid!.row);
  expect(nearestFit(placed, { ...torch, row: 0 })).toEqual({ ...torch, row: 0 });
});
