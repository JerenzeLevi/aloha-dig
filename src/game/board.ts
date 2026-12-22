import { ITEMS, itemById } from './items';
import type { ItemId, Placement } from './types';

export const BOARD_SIZE = 10;
export const TILE_COUNT = BOARD_SIZE * BOARD_SIZE;

export type Rng = () => number;

export const tileAt = (row: number, col: number) => row * BOARD_SIZE + col;

export function footprint({ id, rotated }: Pick<Placement, 'id' | 'rotated'>) {
  const { length, width } = itemById(id);
  return rotated ? { rows: length, cols: width } : { rows: width, cols: length };
}

export function isInside(placement: Placement): boolean {
  const { rows, cols } = footprint(placement);
  const { row, col } = placement;
  return (
    Number.isInteger(row) &&
    Number.isInteger(col) &&
    row >= 0 &&
    col >= 0 &&
    row + rows <= BOARD_SIZE &&
    col + cols <= BOARD_SIZE
  );
}

/** Slides a placement back onto the board if it hangs over an edge. */
export function clampToBoard(placement: Placement): Placement {
  const { rows, cols } = footprint(placement);
  return {
    ...placement,
    row: Math.max(0, Math.min(placement.row, BOARD_SIZE - rows)),
    col: Math.max(0, Math.min(placement.col, BOARD_SIZE - cols)),
  };
}

export function tilesOf(placement: Placement): number[] {
  const { rows, cols } = footprint(placement);
  const tiles: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) tiles.push(tileAt(placement.row + r, placement.col + c));
  }
  return tiles;
}

export function itemAtTile(placements: readonly Placement[], tile: number): Placement | undefined {
  return placements.find((placement) => tilesOf(placement).includes(tile));
}

/** The first other item this placement would overlap. Touching is fine. */
export function blockerOf(
  placements: readonly Placement[],
  candidate: Placement
): Placement | undefined {
  const wanted = new Set(tilesOf(candidate));
  return placements.find(
    (other) => other.id !== candidate.id && tilesOf(other).some((tile) => wanted.has(tile))
  );
}

export function canPlace(placements: readonly Placement[], candidate: Placement): boolean {
  return isInside(candidate) && !blockerOf(placements, candidate);
}

export function withPlacement(placements: readonly Placement[], next: Placement): Placement[] {
  return [...placements.filter((placement) => placement.id !== next.id), next];
}

export function isCompleteBoard(placements: readonly Placement[]): boolean {
  return (
    placements.length === ITEMS.length &&
    new Set(placements.map((placement) => placement.id)).size === ITEMS.length &&
    placements.every((placement) => canPlace(placements, placement))
  );
}

export function randomPlacements(rng: Rng = Math.random): Placement[] {
  for (;;) {
    let placements: Placement[] = [];
    for (const { id } of ITEMS) {
      const choices: Placement[] = [];
      for (const rotated of [false, true]) {
        for (let tile = 0; tile < TILE_COUNT; tile++) {
          const candidate = {
            id,
            rotated,
            row: Math.floor(tile / BOARD_SIZE),
            col: tile % BOARD_SIZE,
          };
          if (canPlace(placements, candidate)) choices.push(candidate);
        }
      }
      if (choices.length === 0) break;
      placements = withPlacement(placements, choices[Math.floor(rng() * choices.length)]);
    }
    if (isCompleteBoard(placements)) return placements;
  }
}

export function isHit(placements: readonly Placement[], tile: number): boolean {
  return itemAtTile(placements, tile) !== undefined;
}

export function foundItems(placements: readonly Placement[], digs: readonly number[]): ItemId[] {
  const dug = new Set(digs);
  return placements
    .filter((placement) => tilesOf(placement).every((tile) => dug.has(tile)))
    .map((placement) => placement.id);
}

export function isCleared(placements: readonly Placement[], digs: readonly number[]): boolean {
  return placements.length > 0 && foundItems(placements, digs).length === placements.length;
}
