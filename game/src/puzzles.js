// The three locks of The Tide Ledger and the clues that open them.
// Every code is read off something already in the room, in plain sight:
//   drawer keypad  -> the low-water hour on the framed tide chart
//   safe dial      -> stopped clock, ledger count, chart year (log page order)
//   chained door   -> crank from the drawer, oil from the coat, key from the safe

export const DRAWER_CODE = '0318';
export const SAFE_COMBINATION = [11, 7, 23];
export const DIAL_MAX = 39;

export function checkDrawerCode(entry) {
  return entry === DRAWER_CODE;
}

export function checkSafeCombination(numbers) {
  return numbers.length === SAFE_COMBINATION.length
    && numbers.every((value, index) => value === SAFE_COMBINATION[index]);
}

export const EXAMINE_TEXTS = {
  window: {
    kicker: 'Examine',
    title: 'The harbour window',
    body: `<p>Rain, black water, and the lighthouse doing its slow arithmetic across the harbour. The tide is already over the lower steps.</p>
      <p>Climbing out would mean a two-storey drop into the harbour. The door it is.</p>`,
  },
  shelf: {
    kicker: 'Examine',
    title: 'The ledger shelf',
    body: `<p>Seven harbour ledgers in a row, spines faded to harbour colours. The seventh leans like it is listening.</p>
      <p class="clue-line">Seven ledgers. Counted twice, because keepers count everything twice.</p>
      <p>Below them, archive boxes for 1919 and 1920. Nothing here opens, but the room is keeping count of something.</p>`,
  },
  chart: {
    kicker: 'Clue in plain sight',
    title: 'Tide chart, 1923',
    body: `<p>The framed chart has hung over the night desk for years. Somebody underlined the low-water hour in red pencil, hard enough to tear the paper.</p>
      <p class="clue-line">LOW WATER <span class="big-number">03:18</span></p>
      <p>High water 09:41, evening high 22:05. The year in the corner, printed small: <strong>1923</strong>.</p>`,
  },
  clock: {
    kicker: 'Examine',
    title: 'The stopped clock',
    body: `<p>The archive clock stopped at five past eleven, pendulum still, dust on the glass. Nobody winds it; everybody glances at it.</p>
      <p class="clue-line">Stopped at <span class="big-number">11:05</span> — the hour is eleven.</p>`,
  },
  note: {
    kicker: 'Read',
    title: 'Note on the desk',
    body: `<p>A note in pencil, weighted down by the inkwell:</p>
      <p class="clue-line">&ldquo;I file by low water, not by the calendar. Drawer keeps the hour. &mdash; E.&rdquo;</p>
      <p>Four digits, then. The room has already told you where they are written.</p>`,
  },
  coatEmpty: {
    kicker: 'Search',
    title: 'The keeper\u2019s coat',
    body: `<p>Oilskin, salt-stiff, smelling of rope and paraffin. The pockets hold a bus ticket, three buttons, and nothing else worth carrying.</p>`,
  },
  logPage: {
    kicker: 'Read',
    title: 'Torn log page',
    body: `<p>The night log, torn out cleanly. The last entry is not about the weather:</p>
      <p class="clue-line">&ldquo;Safe remembers the room: the stopped hour, the count of ledgers, the year on the chart. In that order. &mdash; E.&rdquo;</p>
      <p>Three numbers, all of them hanging or standing in this room where anyone can see them.</p>`,
  },
  safeOpen: {
    kicker: 'Examine',
    title: 'Inside the safe',
    body: `<p>Ferry bonds, a bundle of harbour stamps, and an empty hook where the brass door key hung until a moment ago.</p>
      <p>The safe did its job. The door is the last of it.</p>`,
  },
  drawerOpen: {
    kicker: 'Examine',
    title: 'The night desk drawer',
    body: `<p>Empty now but for pencil stubs and a smell of cedar. The crank and the log page are yours.</p>`,
  },
};

export const MESSAGES = {
  start: 'The door slammed, the chain dropped, and the tide bell is counting. Everything I need is in this room — it usually is.',
  drawerLocked: 'A four-digit keypad on the desk drawer. E. filed by the water, not by the calendar.',
  drawerWrong: 'The keypad buzzes, unimpressed. Four digits, and the room is showing them somewhere.',
  drawerOpen: 'The drawer sighs open: a brass crank handle and a torn log page, lying in the cedar dark. Click the drawer to take them.',
  drawerLooted: 'Crank and log page, pocketed. The page first — pages explain things. Click it in your inventory.',
  safeLocked: 'The harbour safe. A rotary dial, 0 to 39, and no patience for guessing.',
  safeWrong: 'The dial spins free and the bolt stays put. Three numbers, in the log page\u2019s order.',
  safeOpen: 'Clunk, clunk, clunk — the safe swings open. The brass door key hangs inside, catching the lamplight. Click the safe to take it.',
  safeLooted: 'The brass door key, heavy and warm from the lamp. One lock left, and it has a chain on it.',
  coatOil: 'Coat pocket: a keeper\u2019s oil can, half full. Rusty mechanisms fear this.',
  coatEmpty: 'Just a bus ticket and three buttons now. The coat has given what it had.',
  lampOff: 'Lamp off. The room goes harbour-dark, and the chart still glows a little in the window light.',
  lampOn: 'Lamp on. Cedar, paper, rain on glass — the archive at its best.',
  cat: 'The archive cat opens one eye, judges the escape attempt, and goes back to sleep.',
  catAgain: 'Purring now. Morale is a resource, and the cat is supplying it.',
  doorBoth: 'Chain across, keyhole below. Two mechanisms, one door, no shortcuts.',
  doorChainOnly: 'The key has done its half. The chain still wants the winch.',
  doorKeyOnly: 'The chain is down. The keyhole is the last word.',
  winchNoCrank: 'A square winch socket that winds the door chain. It wants a crank handle with a square shaft.',
  winchRusty: 'The crank fits — and will not turn. Rust has opinions. Something in this room dissolves opinions.',
  winchOiled: 'Oil works into the socket with a smell like a machine shop. Now the crank should turn.',
  crankFitted: 'Crank fitted. One good turn should walk the chain off its hooks.',
  chainOff: 'The winch walks, the chain rattles down in a heap. One mechanism left on that door.',
  keyTurned: 'The brass key turns like it was oiled yesterday. The door is only a door now.',
  escaped: 'Dawn over the harbour, wet stone, gulls starting up. Out — before the tide bell.',
  wrongItem: 'That does not belong there. The room is particular about its mechanisms.',
  selectFirst: 'Selected. Now show it where it belongs.',
};
