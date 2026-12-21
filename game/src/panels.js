// Close-up panels for The Tide Ledger: examining clues, the drawer keypad,
// and the safe's rotary dial. The room stays visible behind every panel.

import { DIAL_MAX } from './puzzles.js';

export function createPanels({ sound, onDrawerCode, onSafeCombination, onPlayAgain }) {
  const backdrop = document.querySelector('#panel-backdrop');
  const examinePanel = document.querySelector('#examine-panel');
  const keypadPanel = document.querySelector('#keypad-panel');
  const dialPanel = document.querySelector('#dial-panel');
  const endingPanel = document.querySelector('#ending-panel');
  const allPanels = [examinePanel, keypadPanel, dialPanel, endingPanel];

  let openPanel = null;
  let keypadEntry = '';
  let dialValue = 0;
  let dialNumbers = [];

  function show(panel) {
    backdrop.hidden = false;
    for (const candidate of allPanels) candidate.hidden = candidate !== panel;
    openPanel = panel;
    const focusTarget = panel.querySelector('button:not([disabled])');
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }

  function closeAll() {
    backdrop.hidden = true;
    for (const panel of allPanels) panel.hidden = true;
    openPanel = null;
  }

  function shake(panel) {
    panel.classList.remove('shake');
    void panel.offsetWidth;
    panel.classList.add('shake');
  }

  function openExamine({ kicker, title, body }) {
    document.querySelector('#examine-kicker').textContent = kicker;
    document.querySelector('#examine-title').textContent = title;
    document.querySelector('#examine-body').innerHTML = body;
    show(examinePanel);
  }

  // ---- drawer keypad -------------------------------------------------------
  const keypadSlots = [...document.querySelectorAll('#keypad-display span')];

  function renderKeypad() {
    keypadSlots.forEach((slot, index) => {
      slot.textContent = keypadEntry[index] || '';
      slot.classList.toggle('empty', !keypadEntry[index]);
    });
  }

  function pressKeypadKey(key) {
    if (key === 'clear') {
      keypadEntry = '';
      sound.click();
    } else if (key === 'enter') {
      submitKeypad();
      return;
    } else if (/^[0-9]$/.test(key) && keypadEntry.length < 4) {
      keypadEntry += key;
      sound.keypadBeep(key);
      if (keypadEntry.length === 4) {
        renderKeypad();
        window.setTimeout(submitKeypad, 240);
        return;
      }
    }
    renderKeypad();
  }

  function submitKeypad() {
    if (keypadEntry.length !== 4) {
      shake(keypadPanel);
      sound.errorBuzz();
      return;
    }
    const solved = onDrawerCode(keypadEntry);
    if (solved) {
      window.setTimeout(closeAll, 420);
    } else {
      shake(keypadPanel);
      keypadEntry = '';
      renderKeypad();
    }
  }

  function openKeypad() {
    keypadEntry = '';
    renderKeypad();
    show(keypadPanel);
  }

  document.querySelector('#keypad-grid').addEventListener('click', (event) => {
    const button = event.target.closest('[data-key]');
    if (button) pressKeypadKey(button.dataset.key);
  });

  // ---- safe rotary dial ------------------------------------------------------
  const dialDisc = document.querySelector('#dial-disc');
  const dialNumbersEl = document.querySelector('#dial-numbers');
  const dialValueEl = document.querySelector('#dial-value');
  const dialPips = [...document.querySelectorAll('#dial-pips i')];
  const degreesPerNumber = 360 / (DIAL_MAX + 1);

  function buildDialFace() {
    dialNumbersEl.innerHTML = '';
    for (let value = 0; value <= DIAL_MAX; value += 1) {
      const angle = value * degreesPerNumber;
      const mark = document.createElement('span');
      if (value % 5 === 0) {
        mark.textContent = String(value);
        mark.style.transform = `rotate(${angle}deg) translateY(-104px) rotate(${-angle}deg)`;
      } else {
        mark.className = 'tick';
        mark.style.transform = `rotate(${angle}deg) translateY(-112px)`;
      }
      dialNumbersEl.append(mark);
    }
  }

  function renderDial() {
    dialDisc.style.transform = `rotate(${-dialValue * degreesPerNumber}deg)`;
    dialValueEl.textContent = String(dialValue);
    dialPips.forEach((pip, index) => pip.classList.toggle('set', index < dialNumbers.length));
  }

  function turnDial(step) {
    const next = ((dialValue + step) % (DIAL_MAX + 1) + DIAL_MAX + 1) % (DIAL_MAX + 1);
    if (next !== dialValue) sound.dialTick();
    dialValue = next;
    renderDial();
  }

  function setDialNumber() {
    dialNumbers.push(dialValue);
    sound.dialSet();
    renderDial();
    if (dialNumbers.length < 3) return;
    const solved = onSafeCombination([...dialNumbers]);
    if (solved) {
      window.setTimeout(closeAll, 520);
    } else {
      shake(dialPanel);
      dialNumbers = [];
      window.setTimeout(renderDial, 430);
    }
  }

  function openDial() {
    dialValue = 0;
    dialNumbers = [];
    renderDial();
    show(dialPanel);
  }

  document.querySelector('#dial-steps').addEventListener('click', (event) => {
    const button = event.target.closest('[data-dial-step]');
    if (button) turnDial(Number(button.dataset.dialStep));
  });

  document.querySelector('#dial-hub').addEventListener('click', setDialNumber);

  // Dragging the dial turns it with weight: one number per nine degrees.
  let dragAngle = null;
  let dragRemainder = 0;

  function pointerAngle(event) {
    const rect = dialDisc.getBoundingClientRect();
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);
    return Math.atan2(y, x) * 180 / Math.PI;
  }

  dialDisc.addEventListener('pointerdown', (event) => {
    dragAngle = pointerAngle(event);
    dragRemainder = 0;
    dialDisc.setPointerCapture(event.pointerId);
  });

  dialDisc.addEventListener('pointermove', (event) => {
    if (dragAngle === null) return;
    const angle = pointerAngle(event);
    let delta = angle - dragAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    dragAngle = angle;
    dragRemainder += delta;
    const steps = Math.trunc(dragRemainder / degreesPerNumber);
    if (steps !== 0) {
      dragRemainder -= steps * degreesPerNumber;
      turnDial(steps);
    }
  });

  for (const type of ['pointerup', 'pointercancel']) {
    dialDisc.addEventListener(type, () => { dragAngle = null; });
  }

  // ---- ending ----------------------------------------------------------------
  function openEnding({ time, moves, hints }) {
    document.querySelector('#ending-time').textContent = time;
    document.querySelector('#ending-moves').textContent = String(moves);
    document.querySelector('#ending-hints').textContent = String(hints);
    show(endingPanel);
  }

  document.querySelector('#play-again-button').addEventListener('click', () => {
    closeAll();
    onPlayAgain();
  });

  // ---- shared closing and keyboard -------------------------------------------
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop && openPanel !== endingPanel) closeAll();
    if (event.target.closest('[data-close-panel]')) {
      sound.click();
      closeAll();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!openPanel) return;
    if (event.key === 'Escape' && openPanel !== endingPanel) {
      closeAll();
      return;
    }
    if (openPanel === keypadPanel) {
      if (/^[0-9]$/.test(event.key)) pressKeypadKey(event.key);
      else if (event.key === 'Backspace') pressKeypadKey('clear');
      else if (event.key === 'Enter') pressKeypadKey('enter');
    } else if (openPanel === dialPanel) {
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') turnDial(1);
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') turnDial(-1);
      else if (event.key === 'Enter') setDialNumber();
      else return;
      event.preventDefault();
    }
  });

  buildDialFace();
  renderDial();
  renderKeypad();

  return {
    openExamine,
    openKeypad,
    openDial,
    openEnding,
    closeAll,
    isOpen: () => openPanel !== null,
  };
}
