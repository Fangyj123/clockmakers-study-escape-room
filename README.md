# The Tide Ledger

![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Fangyj123/clockmakers-study-escape-room/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Fangyj123/clockmakers-study-escape-room/reward.svg)

An entry for make.fun's [best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600)
competition on [make.fun](https://make.fun).

One rain-lit harbour archive room, in a single frame, and the tide coming in.
You are the night keeper, the door has slammed, and the chain has dropped.
Everything needed to get out is already in the room — most of it in plain sight.

## The three locks

1. **The desk drawer** — a four-digit keypad. The keeper filed by the water,
   not by the calendar.
2. **The wall safe** — a rotary dial, 0 to 39, three numbers in the order a
   torn log page names them. Every number is hanging or standing in the room.
3. **The chained door** — a winch that wants a crank (and oil, if rust has
   opinions), and a keyhole that wants the brass key from the safe.

Clues chain: the chart opens the drawer, the drawer explains the safe, the
safe and the coat between them open the door. A hint is offered only once
the room has stalled, and each further hint is more specific than the last.

## Play it

The game is plain static files under `game/` — no build step, no network.
Serve the folder with any static HTTP server and open `game/index.html`
in a desktop browser, or from this repository:

```sh
node serve.ts
# then open http://localhost:8080
```

Mouse and keyboard both work: click or tab to anything in the room,
type digits on the keypad, drag the dial or turn it with the arrow keys,
and press Enter to set a number. Sound is synthesised in the browser;
there are no audio files.

## Layout

- `game/index.html` — the room itself, one SVG frame with every hotspot
- `game/room.css` — the stage, the scene, and the room's small animations
- `game/interface.css` — bars, inventory, lock checklist, close-up panels
- `game/src/state.js` — inventory, locks, and the clue chain as stages
- `game/src/puzzles.js` — the three locks and the clues that open them
- `game/src/panels.js` — examining, the keypad, and the rotary dial
- `game/src/hints.js` — the stall-gated hint ladder
- `game/src/audio.js` — synthesised clicks, clunks, and the archive cat
- `game/src/main.js` — boot, hotspot wiring, and the door
- `screenshots/` — four screenshots of the game, cover first
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's library, unchanged

## Hand it in locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT. See [LICENSE](LICENSE).
