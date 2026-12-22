import type { ItemId } from './types';

export interface ItemDef {
  id: ItemId;
  name: string;
  length: number;
  width: number;
}

export const ITEMS: readonly ItemDef[] = [
  { id: 'surfboard', name: 'Flower surfboard', length: 5, width: 1 },
  { id: 'torch', name: 'Tiki torch', length: 4, width: 1 },
  { id: 'totem', name: 'Tiki totem', length: 4, width: 1 },
  { id: 'ukulele', name: 'Ukulele', length: 3, width: 1 },
  { id: 'slipper', name: 'Beach slipper', length: 3, width: 1 },
  { id: 'puffer', name: 'Puffer lamp', length: 2, width: 2 },
  { id: 'mug', name: 'Tiki mug', length: 2, width: 1 },
];

export function itemById(id: ItemId): ItemDef {
  const item = ITEMS.find((candidate) => candidate.id === id);
  if (!item) throw new Error(`Unknown item: ${id}`);
  return item;
}

export const TOTAL_ITEM_TILES = ITEMS.reduce((sum, item) => sum + item.length * item.width, 0);
