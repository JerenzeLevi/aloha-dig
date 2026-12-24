# Aloha Dig

A two-player, pass-and-play digging game for one phone. Each player buries seven items on their
beach, then they take turns digging up the other's. First to find everything wins.

![Aloha Dig logo](assets/images/logo.svg)

Made with Expo, React Native and TypeScript. Works fully offline once installed.

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (phone and computer on the same Wi-Fi), or press `w` for the browser.

## Where things are

| Change | File |
|---|---|
| Truth or Dare cards | `src/party/cards.ts` |
| Items and sizes | `src/game/items.ts` |
| Item drawings | `src/components/ItemArt.tsx` |
| Colours and fonts | `src/theme/index.ts` |
| Creator page and support links | `src/config/creator.ts` |
| Music (add your own songs here) | `src/config/playlist.ts`, files in `assets/music` |
| Rules | `src/game/matchReducer.ts`, `src/game/board.ts` |
| Sound effects | `scripts/make-sounds.mjs`, then `npm run sounds` |

## Check it

```bash
npm test
npm run typecheck
npm run lint
```

## Inspiration

Aloha Dig was inspired by Minesweeper, a game I've always liked. This is my own two-player take on
digging up what's hidden. It is not affiliated with or endorsed by the makers of the original.

## Creator

Made by [Jerenze Levi](https://github.com/JerenzeLevi). The art and sound effects were made for this
game, and the music was generated with AI from my own ideas. If you enjoy it, please star the repo, follow me, or
[buy me a coffee](https://buymeacoffee.com/jerenzelevi).
