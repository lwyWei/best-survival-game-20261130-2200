// survival-input.js — keyboard and mouse.
// One job: turn keys and clicks into the game's verbs, and remember what
// is held down right now.

export function createSurvivalInput() {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    mouseX: 0,
    mouseY: 0,
    mouseDown: false,
    clicked: null, // {x, y} in canvas pixels, consumed by the main loop
    pressedKeys: new Set(),
  };
}

const KEYMAP = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
};

export function bindSurvivalInput(input, canvas, handlers) {
  window.addEventListener('keydown', (event) => {
    if (KEYMAP[event.code] !== undefined) {
      input[KEYMAP[event.code]] = true;
      event.preventDefault();
    }
    if (event.code === 'Space') event.preventDefault();
    if (!event.repeat) {
      input.pressedKeys.add(event.code);
      if (handlers.onKey) handlers.onKey(event.code);
    }
  });
  window.addEventListener('keyup', (event) => {
    if (KEYMAP[event.code] !== undefined) input[KEYMAP[event.code]] = false;
  });
  window.addEventListener('blur', () => {
    input.up = input.down = input.left = input.right = false;
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('mousedown', (event) => {
    input.mouseDown = true;
    const rect = canvas.getBoundingClientRect();
    input.clicked = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
    if (handlers.onClick) handlers.onClick(input.clicked);
  });
  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
  });
}

// The movement direction right now, as a unit-ish vector.
export function survivalMoveVector(input) {
  const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  return { dx, dy };
}

// Was this key pressed since the last frame? Consumes it.
export function survivalConsumeKey(input, code) {
  if (input.pressedKeys.has(code)) {
    input.pressedKeys.delete(code);
    return true;
  }
  return false;
}

export function survivalConsumeClick(input) {
  const click = input.clicked;
  input.clicked = null;
  return click;
}
