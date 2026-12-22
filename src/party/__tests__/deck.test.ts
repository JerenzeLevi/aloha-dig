import { DECKS } from '../cards';
import { dealCards } from '../deck';

test.each(['truth', 'dare'] as const)('the %s deck has 40 different cards', (kind) => {
  const texts = Object.values(DECKS[kind]);
  expect(texts).toHaveLength(40);
  expect(new Set(texts).size).toBe(40);
});

test('no card repeats until the whole deck has been played', () => {
  let used: string[] = [];
  for (let i = 0; i < 40; i++) {
    const deal = dealCards('truth', used);
    expect(deal.options.length).toBe(Math.min(3, 40 - i));
    expect(used).not.toContain(deal.options[0]);
    used = [...deal.usedCards, deal.options[0]];
  }
  expect(new Set(used).size).toBe(40);

  const again = dealCards('truth', [...used, 'dare-1']);
  expect(again.options).toHaveLength(3);
  expect(again.usedCards).toEqual(['dare-1']);
});
