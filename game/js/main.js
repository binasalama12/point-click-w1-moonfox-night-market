// main.js — boot and the one loop: read input, advance the world, paint.
// ?seed=N fixes the star/firefly layout. ?shot=cover|dialogue|puzzle|solved
// (with &seed=N) stages that scene, paints it twice and sets
// window.__shotReady for the screenshot tool. ?autotest=1 runs the puzzle
// chain through the real click handlers and records window.__testResult.

window.__errs = [];
window.addEventListener('error', (e) => window.__errs.push(String(e.message || e.error)));

(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
  const seed = Number.isInteger(seedParam) ? seedParam : 1;
  const autotest = params.get('autotest') === '1';

  const state = {
    seed,
    flags: Npc.freshFlags(),
    inv: Inventory.fresh(),
    line: Dialogue.INTRO,
    hoverId: null,
    shot: shot || 'cover',
  };

  // Test/state hooks for the screenshot tool and the autotest.
  window.__pc = state;

  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }

  function setStatus(text) {
    const el = document.getElementById('status');
    if (el) el.textContent = text;
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    const h = Scenes.hotspotAt(p.x, p.y);
    state.hoverId = h ? h.id : null;
    canvas.style.cursor = h ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (e) => {
    const p = toCanvas(e);
    // Inventory slots first.
    const slot = Inventory.slotAt(state.inv, p.x, p.y);
    if (slot >= 0) {
      state.inv.selected = state.inv.selected === slot ? -1 : slot;
      const item = Inventory.selectedItem(state.inv);
      setStatus(item ? 'Selected ' + item.name + '.' : 'Inventory selection cleared.');
      return;
    }
    const h = Scenes.hotspotAt(p.x, p.y);
    if (!h) return;
    state.line = Puzzles.onHotspot(state, h.id, Inventory.selectedItem(state.inv));
    setStatus(state.line.speaker + ': ' + state.line.text);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === '1' || e.key === '2') {
      const idx = Number(e.key) - 1;
      state.inv.selected = state.inv.selected === idx ? -1 : idx;
    } else if (e.key === 'Escape') {
      state.inv.selected = -1;
      state.line = state.flags.solved ? Dialogue.solvedLine() : Dialogue.INTRO;
    }
  });

  let t = 0;
  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    t += dt;
    Scenes.render(ctx, t, state, state.hoverId, Inventory.selectedItem(state.inv));
    Dialogue.drawBar(ctx, state.line);
    Inventory.drawStrip(ctx, state.inv, state.flags.solved);
    if (state.flags.solved) {
      ctx.fillStyle = '#ffe9b0';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ The festival is saved! ★', 640, 580);
    }
    requestAnimationFrame(frame);
  }

  // Stage the requested shot before the first paint.
  if (shot) Puzzles.stageShot(state, shot);
  if (autotest) {
    window.__testResult = Puzzles.autotest(state, null);
    setStatus(window.__testResult);
  }
  // Paint twice so a screenshot never catches a half-drawn first frame.
  Scenes.render(ctx, 0, state, state.hoverId, Inventory.selectedItem(state.inv));
  Dialogue.drawBar(ctx, state.line);
  Inventory.drawStrip(ctx, state.inv, state.flags.solved);
  Scenes.render(ctx, 0.016, state, state.hoverId, Inventory.selectedItem(state.inv));
  Dialogue.drawBar(ctx, state.line);
  Inventory.drawStrip(ctx, state.inv, state.flags.solved);
  window.__shotReady = true;
  requestAnimationFrame(frame);
})();
