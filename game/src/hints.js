// Hints for The Tide Ledger. A hint is offered only once the room has
// stalled — no progress for a while, or several failed attempts — and each
// further hint for the same stage is more specific than the last.

export const STALL_SECONDS = 25;
export const STALL_FAILURES = 3;

export const HINT_LADDERS = {
  drawer: [
    'Read the note on the desk. E. filed by the water, not by the calendar.',
    'The framed tide chart is the room showing its hand. Which hour is underlined in red?',
    'Low water is 03:18. Four digits, no colon: the drawer keypad wants exactly that.',
  ],
  'take-drawer': [
    'The drawer is open and showing its contents. Click the drawer to take the crank and the log page.',
  ],
  'take-key': [
    'The safe is open and the brass key is hanging in it. Click the safe to take the key.',
  ],
  safe: [
    'Read the torn log page in your inventory. It names three things in the room, in order.',
    'The stopped hour, the count of ledgers, the year on the chart. Look at the clock, the shelf, and the chart corner.',
    'Clock stopped at eleven, seven ledgers, chart from 1923. Dial 11, set it, 7, set it, 23, set it.',
  ],
  door: [
    'Two mechanisms: the chain answers to the winch socket, the keyhole to the brass key.',
    'The crank fits the winch, but rust will not let it turn. Something in a coat pocket dissolves rust.',
    'Oil the winch socket, fit the crank, turn the chain down, then use the brass key on the door.',
  ],
  'open-door': [
    'Nothing is holding that door now. Click it and walk out.',
  ],
  escaped: [
    'You are out. The cat has already taken credit.',
  ],
};

export function roomHasStalled(state, now = Date.now()) {
  if (state.escaped) return false;
  const secondsStalled = (now - state.lastProgressAt) / 1000;
  return secondsStalled >= STALL_SECONDS || state.failedAttempts >= STALL_FAILURES;
}

export function secondsUntilHint(state, now = Date.now()) {
  const secondsStalled = (now - state.lastProgressAt) / 1000;
  return Math.max(0, Math.ceil(STALL_SECONDS - secondsStalled));
}

export class HintKeeper {
  constructor() {
    this.levelByStage = new Map();
  }

  reset() {
    this.levelByStage.clear();
  }

  nextHint(stage) {
    const ladder = HINT_LADDERS[stage] || HINT_LADDERS.drawer;
    const level = Math.min(this.levelByStage.get(stage) || 0, ladder.length - 1);
    this.levelByStage.set(stage, level + 1);
    return ladder[level];
  }
}
