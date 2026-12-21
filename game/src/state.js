// Game state for The Tide Ledger: what the keeper carries, which locks are
// open, and how far the chain of clues has carried them.

export const ITEMS = {
  oilCan: {
    id: 'oilCan',
    name: 'Oil can',
    shortName: 'Oil can',
    description: 'A keeper\u2019s oil can from the coat pocket. Still half full, still smelling of machine shops and rain.',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 42 V24 l10-8 h8 v26 Z" fill="#8a4a34"/><path d="M28 16 L42 6 l3 4 L32 20 Z" fill="#c8a15a"/><rect x="18" y="28" width="10" height="9" rx="2" fill="#e8d9ae"/><path d="M14 30 q-8 2 -6 10" fill="none" stroke="#8a4a34" stroke-width="4"/></svg>',
  },
  crank: {
    id: 'crank',
    name: 'Crank handle',
    shortName: 'Crank',
    description: 'A heavy brass crank handle from the desk drawer. Its square shaft matches the winch socket beside the door.',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="34" width="11" height="11" fill="#54666d"/><path d="M16 39 h16 V17" fill="none" stroke="#e8b95e" stroke-width="7" stroke-linecap="round"/><path d="M24 10 h17" stroke="#33241a" stroke-width="9" stroke-linecap="round"/><path d="M24 10 h17" stroke="#c8a15a" stroke-width="5" stroke-linecap="round"/></svg>',
  },
  logPage: {
    id: 'logPage',
    name: 'Torn log page',
    shortName: 'Log page',
    description: 'A page torn from the night log. Click it again to read it.',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 4 h20 l6 8 v32 H12 Z" fill="#f2e3bc"/><path d="M32 4 v8 h6" fill="#ddc491"/><path d="M18 20 h16 M18 27 h16 M18 34 h10" stroke="#8a7a52" stroke-width="3"/></svg>',
  },
  brassKey: {
    id: 'brassKey',
    name: 'Brass door key',
    shortName: 'Brass key',
    description: 'The harbour door key, kept in the safe with the ferry bonds. Heavy, warm from the lamp, and exactly the right shape.',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="15" cy="15" r="9" fill="none" stroke="#e8b95e" stroke-width="6"/><path d="M21 21 L40 40 M32 32 v8 M40 40 h-8" fill="none" stroke="#e8b95e" stroke-width="6" stroke-linecap="round"/></svg>',
  },
};

export function initialState() {
  return {
    inventory: [],
    selectedItem: null,
    drawerOpen: false,
    drawerLooted: false,
    safeOpen: false,
    safeLooted: false,
    coatSearched: false,
    socketOiled: false,
    crankFitted: false,
    chainOff: false,
    doorUnlocked: false,
    escaped: false,
    lampOn: true,
    catPets: 0,
    moves: 0,
    hintsUsed: 0,
    failedAttempts: 0,
    startedAt: Date.now(),
    lastProgressAt: Date.now(),
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
  markProgress(state);
}

export function markProgress(state) {
  state.lastProgressAt = Date.now();
  state.failedAttempts = 0;
}

// The clue chain as stages, used for the objective line and the hint ladder.
// A stage only advances when its lock or discovery is actually done, so the
// objective never spoils a step the keeper has not reached.
export function stageOf(state) {
  if (state.escaped) return 'escaped';
  if (state.chainOff && state.doorUnlocked) return 'open-door';
  if (state.safeLooted) return 'door';
  if (state.safeOpen) return 'take-key';
  if (state.drawerLooted) return 'safe';
  if (state.drawerOpen) return 'take-drawer';
  return 'drawer';
}

export const OBJECTIVES = {
  drawer: 'Get out before the tide bell. Start with what the room is showing you.',
  'take-drawer': 'Drawer open. Take the crank handle and the torn log page.',
  safe: 'The drawer gave up a crank and a log page. The page knows the safe.',
  'take-key': 'Safe open. Take the brass door key.',
  door: 'Key in hand. Now the chained door: winch first, or key first — both must give.',
  'open-door': 'Chain down, key turned. Open the door.',
  escaped: 'Out. The ledger stays dry for one more night.',
};

export function elapsedSeconds(state, now = Date.now()) {
  return Math.max(0, Math.floor((now - state.startedAt) / 1000));
}

export function formatClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
