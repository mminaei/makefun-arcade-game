// Keyboard and mouse state, read once per frame by the main loop.
export function createInput(canvas) {
  const keys = new Set();
  const mouse = { x: 640, y: 200, down: false };
  let dashQueued = false;
  let restartQueued = false;
  window.addEventListener('keydown', (event) => {
    keys.add(event.code);
    if (event.code === 'Space') { dashQueued = true; event.preventDefault(); }
    if (event.code === 'KeyR' || event.code === 'Enter') restartQueued = true;
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('mousedown', () => { mouse.down = true; });
  window.addEventListener('mouseup', () => { mouse.down = false; });
  return {
    keys, mouse,
    takeDash() { const v = dashQueued; dashQueued = false; return v; },
    takeRestart() { const v = restartQueued; restartQueued = false; return v; },
    moveVector() {
      let x = 0; let y = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
    },
  };
}
