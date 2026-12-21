// The Tide Ledger: boot, hotspot wiring, inventory, and the door.
// One room in a single frame; three locks; every clue in plain sight.

import { SoundBank } from './audio.js';
import { HintKeeper, roomHasStalled, secondsUntilHint } from './hints.js';
import { createPanels } from './panels.js';
import {
  EXAMINE_TEXTS,
  MESSAGES,
  checkDrawerCode,
  checkSafeCombination,
} from './puzzles.js';
import {
  ITEMS,
  OBJECTIVES,
  elapsedSeconds,
  formatClock,
  giveItem,
  hasItem,
  initialState,
  markProgress,
  stageOf,
} from './state.js';

const stageEl = document.querySelector('#stage');
const messageSpeaker = document.querySelector('#message-speaker');
const messageText = document.querySelector('#message-text');
const objectiveText = document.querySelector('#objective-text');
const hoverLabel = document.querySelector('#hover-label');
const inventorySlots = document.querySelector('#inventory-slots');
const timerEl = document.querySelector('#timer');
const hintButton = document.querySelector('#hint-button');
const soundButton = document.querySelector('#sound-button');

const sound = new SoundBank();
const hintKeeper = new HintKeeper();
let state = initialState();

const HOTSPOT_LABELS = {
  window: 'Harbour window — examine',
  shelf: 'Ledger shelf — examine',
  chart: 'Tide chart, 1923 — read the clue',
  clock: 'Stopped clock — examine',
  lamp: 'Desk lamp — switch',
  note: 'Desk note — read',
  drawer: 'Desk drawer — keypad lock',
  safe: 'Wall safe — rotary dial lock',
  coat: 'Keeper\u2019s coat — search the pockets',
  winch: 'Chain winch socket — use',
  door: 'Chained harbour door — try it',
  cat: 'Archive cat — pet',
};

function say(text, speaker = 'Night keeper') {
  messageSpeaker.textContent = speaker;
  messageText.textContent = text;
}

function fitStageToWindow() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stageEl.style.transform = `scale(${scale})`;
}

function renderRoomState() {
  stageEl.classList.toggle('drawer-open', state.drawerOpen);
  stageEl.classList.toggle('drawer-looted', state.drawerLooted);
  stageEl.classList.toggle('safe-open', state.safeOpen);
  stageEl.classList.toggle('safe-looted', state.safeLooted);
  stageEl.classList.toggle('chain-off', state.chainOff);
  stageEl.classList.toggle('crank-fitted', state.crankFitted);
  stageEl.classList.toggle('door-unlocked', state.doorUnlocked);
  stageEl.classList.toggle('escaped', state.escaped);
  stageEl.classList.toggle('lamp-off', !state.lampOn);
  document.querySelector('#lock-drawer').classList.toggle('open', state.drawerOpen);
  document.querySelector('#lock-safe').classList.toggle('open', state.safeOpen);
  document.querySelector('#lock-door').classList.toggle(
    'open',
    state.chainOff && state.doorUnlocked,
  );
  objectiveText.textContent = OBJECTIVES[stageOf(state)];
}

function renderInventory(justFoundId = null) {
  inventorySlots.innerHTML = '';
  for (let index = 0; index < 6; index += 1) {
    const itemId = state.inventory[index];
    const slot = document.createElement('button');
    slot.type = 'button';
    if (!itemId) {
      slot.className = 'inventory-slot';
      slot.disabled = true;
      slot.setAttribute('aria-label', 'Empty inventory slot');
      slot.innerHTML = '<span aria-hidden="true">·</span>';
    } else {
      const item = ITEMS[itemId];
      slot.className = 'inventory-slot filled';
      if (state.selectedItem === itemId) slot.classList.add('selected');
      if (justFoundId === itemId) slot.classList.add('just-found');
      slot.dataset.item = itemId;
      slot.setAttribute('aria-label', `${item.name}. ${item.description}`);
      slot.innerHTML = `${item.icon}<span>${item.shortName}</span>`;
      slot.addEventListener('click', () => onInventoryClick(itemId));
    }
    inventorySlots.append(slot);
  }
}

function refresh(justFoundId = null) {
  renderRoomState();
  renderInventory(justFoundId);
  updateHintButton();
}

function onInventoryClick(itemId) {
  sound.ensureContext();
  if (itemId === 'logPage') {
    sound.click();
    panels.openExamine(EXAMINE_TEXTS.logPage);
    return;
  }
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  sound.click();
  if (state.selectedItem) {
    say(`${ITEMS[itemId].description} ${MESSAGES.selectFirst}`, ITEMS[itemId].name);
  } else {
    say('Put away again. The room waits.');
  }
  renderInventory();
}

function removeItem(itemId) {
  state.inventory = state.inventory.filter((candidate) => candidate !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

function turnWinch() {
  state.chainOff = true;
  markProgress(state);
  sound.chainRattle();
  say(state.doorUnlocked ? MESSAGES.chainOff : `${MESSAGES.chainOff} ${MESSAGES.doorKeyOnly}`);
  refresh();
}

function fitCrank() {
  state.crankFitted = true;
  removeItem('crank');
  markProgress(state);
  if (state.socketOiled) {
    say(MESSAGES.crankFitted);
    refresh();
    window.setTimeout(turnWinch, 650);
  } else {
    sound.rustySqueak();
    say(MESSAGES.winchRusty);
    refresh();
  }
}

function oilWinch() {
  if (state.chainOff) {
    say('The chain is already down. Oil cannot improve a heap.');
    return;
  }
  if (state.socketOiled) {
    say('Already oiled and gleaming. The winch is ready when the crank is.');
    return;
  }
  state.socketOiled = true;
  state.selectedItem = null;
  markProgress(state);
  sound.pickup();
  say(MESSAGES.winchOiled);
  refresh();
  if (state.crankFitted) window.setTimeout(turnWinch, 650);
}

function useKeyOnDoor() {
  if (state.doorUnlocked) {
    say('Already unlocked. The key has done its one job beautifully.');
    return;
  }
  state.doorUnlocked = true;
  removeItem('brassKey');
  markProgress(state);
  sound.unlockClunk();
  say(state.chainOff
    ? `${MESSAGES.keyTurned} ${OBJECTIVES['open-door']}`
    : `${MESSAGES.keyTurned} ${MESSAGES.doorChainOnly}`);
  refresh();
}

function escapeRoom() {
  state.escaped = true;
  markProgress(state);
  sound.doorCreak();
  say(MESSAGES.escaped);
  refresh();
  window.setTimeout(() => {
    panels.openEnding({
      time: formatClock(elapsedSeconds(state)),
      moves: state.moves,
      hints: state.hintsUsed,
    });
  }, 1100);
}

function onWinch() {
  if (state.chainOff) {
    say('The winch has done its work. The chain is a heap on the floorboards.');
    return;
  }
  if (state.selectedItem === 'oilCan') return oilWinch();
  if (state.selectedItem === 'crank') return fitCrank();
  if (state.selectedItem) return say(MESSAGES.wrongItem);
  if (state.crankFitted) {
    if (state.socketOiled) return turnWinch();
    sound.rustySqueak();
    return say(MESSAGES.winchRusty);
  }
  if (hasItem(state, 'crank')) return fitCrank();
  if (hasItem(state, 'oilCan') && !state.socketOiled) {
    return say(`${MESSAGES.winchNoCrank} The socket is rusty, too — oil first would be keeperly.`);
  }
  return say(MESSAGES.winchNoCrank);
}

function onDoor() {
  if (state.escaped) return;
  if (state.selectedItem === 'brassKey') return useKeyOnDoor();
  if (state.selectedItem) return say(MESSAGES.wrongItem);
  if (state.chainOff && state.doorUnlocked) return escapeRoom();
  if (!state.doorUnlocked && hasItem(state, 'brassKey')) return useKeyOnDoor();
  if (state.chainOff) return say(MESSAGES.doorKeyOnly);
  if (state.doorUnlocked) return say(MESSAGES.doorChainOnly);
  sound.errorBuzz();
  return say(MESSAGES.doorBoth);
}

function onCoat() {
  if (!state.coatSearched) {
    state.coatSearched = true;
    giveItem(state, 'oilCan');
    sound.pickup();
    say(MESSAGES.coatOil, 'Found');
    refresh('oilCan');
  } else {
    say(MESSAGES.coatEmpty);
    panels.openExamine(EXAMINE_TEXTS.coatEmpty);
  }
}

function onHotspot(name) {
  if (panels.isOpen() || state.escaped) return;
  sound.ensureContext();
  state.moves += 1;
  switch (name) {
    case 'window':
      sound.click();
      panels.openExamine(EXAMINE_TEXTS.window);
      break;
    case 'shelf':
      sound.click();
      panels.openExamine(EXAMINE_TEXTS.shelf);
      break;
    case 'chart':
      sound.click();
      panels.openExamine(EXAMINE_TEXTS.chart);
      break;
    case 'clock':
      sound.click();
      panels.openExamine(EXAMINE_TEXTS.clock);
      break;
    case 'note':
      sound.click();
      panels.openExamine(EXAMINE_TEXTS.note);
      break;
    case 'lamp':
      state.lampOn = !state.lampOn;
      sound.click();
      say(state.lampOn ? MESSAGES.lampOn : MESSAGES.lampOff);
      refresh();
      break;
    case 'drawer':
      if (state.drawerOpen && !state.drawerLooted) {
        state.drawerLooted = true;
        giveItem(state, 'crank');
        giveItem(state, 'logPage');
        sound.pickup();
        say(MESSAGES.drawerLooted, 'Found');
        refresh('logPage');
      } else if (state.drawerOpen) {
        sound.click();
        panels.openExamine(EXAMINE_TEXTS.drawerOpen);
      } else {
        say(MESSAGES.drawerLocked, 'Lock 1 · Drawer keypad');
        panels.openKeypad();
      }
      break;
    case 'safe':
      if (state.safeOpen && !state.safeLooted) {
        state.safeLooted = true;
        giveItem(state, 'brassKey');
        sound.pickup();
        say(MESSAGES.safeLooted, 'Found');
        refresh('brassKey');
      } else if (state.safeOpen) {
        sound.click();
        panels.openExamine(EXAMINE_TEXTS.safeOpen);
      } else {
        say(MESSAGES.safeLocked, 'Lock 2 · Safe dial');
        panels.openDial();
      }
      break;
    case 'coat':
      onCoat();
      break;
    case 'winch':
      onWinch();
      break;
    case 'door':
      onDoor();
      break;
    case 'cat':
      state.catPets += 1;
      sound.catMeow();
      say(state.catPets > 1 ? MESSAGES.catAgain : MESSAGES.cat, 'Archive cat');
      break;
    default:
      break;
  }
}

const panels = createPanels({
  sound,
  onDrawerCode(entry) {
    state.moves += 1;
    if (!checkDrawerCode(entry)) {
      state.failedAttempts += 1;
      sound.errorBuzz();
      say(MESSAGES.drawerWrong, 'Lock 1 · Drawer keypad');
      updateHintButton();
      return false;
    }
    state.drawerOpen = true;
    markProgress(state);
    sound.unlockClunk();
    say(MESSAGES.drawerOpen, 'Lock 1 open');
    refresh();
    return true;
  },
  onSafeCombination(numbers) {
    state.moves += 1;
    if (!checkSafeCombination(numbers)) {
      state.failedAttempts += 1;
      sound.errorBuzz();
      say(MESSAGES.safeWrong, 'Lock 2 · Safe dial');
      updateHintButton();
      return false;
    }
    state.safeOpen = true;
    markProgress(state);
    sound.unlockClunk();
    say(MESSAGES.safeOpen, 'Lock 2 open');
    refresh();
    return true;
  },
  onPlayAgain() {
    restartRoom();
  },
});

function updateHintButton() {
  const stalled = roomHasStalled(state);
  hintButton.disabled = !stalled;
  hintButton.classList.toggle('ready', stalled);
  hintButton.title = stalled
    ? 'The room has stalled. Take a hint.'
    : `A hint arrives once the room has stalled (about ${secondsUntilHint(state)}s, or after a few wrong tries).`;
}

hintButton.addEventListener('click', () => {
  if (!roomHasStalled(state)) return;
  state.hintsUsed += 1;
  const hint = hintKeeper.nextHint(stageOf(state));
  // The next hint waits for the room to stall again.
  state.lastProgressAt = Date.now();
  state.failedAttempts = 0;
  sound.click();
  say(hint, 'Hint');
  updateHintButton();
});

soundButton.addEventListener('click', () => {
  sound.setEnabled(!sound.enabled);
  soundButton.textContent = sound.enabled ? 'Sound on' : 'Sound off';
  soundButton.setAttribute('aria-pressed', String(sound.enabled));
  if (sound.enabled) sound.click();
});

function restartRoom() {
  state = initialState();
  hintKeeper.reset();
  panels.closeAll();
  say(MESSAGES.start);
  refresh();
}

document.querySelector('#restart-button').addEventListener('click', () => {
  sound.click();
  restartRoom();
});

for (const hotspot of document.querySelectorAll('.hotspot')) {
  const name = hotspot.dataset.hotspot;
  const showLabel = () => {
    hoverLabel.textContent = HOTSPOT_LABELS[name] || name;
    hoverLabel.classList.add('visible');
  };
  const hideLabel = () => hoverLabel.classList.remove('visible');
  hotspot.addEventListener('mouseenter', showLabel);
  hotspot.addEventListener('mouseleave', hideLabel);
  hotspot.addEventListener('focus', showLabel);
  hotspot.addEventListener('blur', hideLabel);
  hotspot.addEventListener('click', () => onHotspot(name));
  hotspot.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onHotspot(name);
    }
  });
}

window.addEventListener('resize', fitStageToWindow);
fitStageToWindow();
say(MESSAGES.start);
refresh();

window.setInterval(() => {
  timerEl.textContent = formatClock(elapsedSeconds(state));
  updateHintButton();
}, 250);
