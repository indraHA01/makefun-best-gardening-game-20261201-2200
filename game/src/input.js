// Moonpetal Hollow — input.js
// Keyboard + mouse, with one-shot action flags the game loop consumes each frame.

export class GardenInput {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouseX = 0;
    this.mouseY = 0;
    this.mouseDown = false;
    this.clicked = false;      // one-shot: a full click this frame
    this.clickedX = 0;
    this.clickedY = 0;
    this.keys = new Set();
    this.pressed = new Set();  // one-shot keys, consumed by endFrame()
    this.wheelDelta = 0;
    this.attach(canvas);
  }

  attach(canvas) {
    const toGame = (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
    };
    canvas.addEventListener('mousemove', (e) => {
      const p = toGame(e);
      this.mouseX = p.x;
      this.mouseY = p.y;
    });
    canvas.addEventListener('mousedown', (e) => {
      const p = toGame(e);
      this.mouseX = p.x;
      this.mouseY = p.y;
      this.mouseDown = true;
    });
    canvas.addEventListener('mouseup', (e) => {
      const p = toGame(e);
      this.mouseX = p.x;
      this.mouseY = p.y;
      this.mouseDown = false;
      this.clicked = true;
      this.clickedX = p.x;
      this.clickedY = p.y;
    });
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.wheelDelta += e.deltaY;
    }, { passive: false });
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
      if (!e.repeat) this.pressed.add(k);
      this.keys.add(k);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => { this.keys.clear(); this.mouseDown = false; });
  }

  isDown(key) { return this.keys.has(key.toLowerCase()); }
  wasPressed(key) { return this.pressed.has(key.toLowerCase()); }

  endFrame() {
    this.clicked = false;
    this.pressed.clear();
    this.wheelDelta = 0;
  }
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}
