// art.js — paints the night-market backdrop procedurally: a purple night sky,
// a glowing moon, hanging paper lanterns, three wooden stalls and a cobbled street.
// Everything is drawn with layered shapes and gradients so the scene reads as a
// painted background, never a flat fill. All randomness is seeded (mulberry32).

/** Deterministic PRNG so every screenshot with &seed=1 renders identically. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const Art = (() => {
  const W = 1280, H = 720;
  let stars = [];
  let fireflies = [];
  let seedUsed = -1;

  function buildSeeded(seed) {
    if (seed === seedUsed) return;
    seedUsed = seed;
    const rnd = mulberry32(seed);
    stars = [];
    for (let i = 0; i < 130; i++) {
      stars.push({ x: rnd() * W, y: rnd() * 330, r: 0.6 + rnd() * 1.7, tw: rnd() * Math.PI * 2 });
    }
    fireflies = [];
    for (let i = 0; i < 26; i++) {
      fireflies.push({ x: 60 + rnd() * 1160, y: 300 + rnd() * 260, ph: rnd() * Math.PI * 2, sp: 0.4 + rnd() * 0.9 });
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawSky(ctx, t, solved) {
    const g = ctx.createLinearGradient(0, 0, 0, 460);
    g.addColorStop(0, '#160a2e');
    g.addColorStop(0.55, '#3d1458');
    g.addColorStop(1, '#7b2d5e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 470);
    // Stars, gently twinkling.
    for (const s of stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffe9b0';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // The moon, high on the right, brighter once the shrine is lit.
    const mx = 1050, my = 110, mr = solved ? 66 : 58;
    const glow = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.2);
    glow.addColorStop(0, solved ? 'rgba(255,236,170,0.55)' : 'rgba(255,236,170,0.38)');
    glow.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(mx - mr * 3.2, my - mr * 3.2, mr * 6.4, mr * 6.4);
    ctx.fillStyle = '#ffedb5';
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(214,164,90,0.5)';
    ctx.beginPath(); ctx.arc(mx - 18, my - 10, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 14, my + 16, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 22, my - 22, 5, 0, Math.PI * 2); ctx.fill();
    // Distant rooftops and a pagoda silhouette.
    ctx.fillStyle = '#241239';
    ctx.beginPath();
    ctx.moveTo(0, 470); ctx.lineTo(0, 380); ctx.lineTo(90, 380); ctx.lineTo(130, 350);
    ctx.lineTo(170, 380); ctx.lineTo(260, 380); ctx.lineTo(260, 470); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2c1547';
    ctx.fillRect(980, 330, 300, 140);
    ctx.beginPath();
    ctx.moveTo(960, 335); ctx.lineTo(1130, 285); ctx.lineTo(1300, 335); ctx.closePath(); ctx.fill();
    ctx.fillRect(1122, 250, 16, 40);
    ctx.beginPath();
    ctx.moveTo(1100, 255); ctx.lineTo(1130, 228); ctx.lineTo(1160, 255); ctx.closePath(); ctx.fill();
  }

  function drawLantern(ctx, x, y, r, hue, lit, t, ph) {
    const sway = Math.sin(t * 0.9 + ph) * 3;
    const cx = x + sway;
    ctx.strokeStyle = '#2a1608';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - r - 14); ctx.lineTo(cx, y - r); ctx.stroke();
    if (lit) {
      const glow = ctx.createRadialGradient(cx, y, 2, cx, y, r * 4);
      glow.addColorStop(0, 'rgba(255,200,100,0.85)');
      glow.addColorStop(0.5, 'rgba(255,190,90,0.35)');
      glow.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - r * 4, y - r * 4, r * 8, r * 8);
    }
    const body = ctx.createRadialGradient(cx - r * 0.35, y - r * 0.35, r * 0.15, cx, y, r);
    body.addColorStop(0, hue[0]);
    body.addColorStop(1, hue[1]);
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(cx, y, r * 0.82, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(60,20,10,0.65)';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.ellipse(cx, y, r * 0.82 * Math.abs(Math.cos(i * 0.6)), r, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(cx - 6, y - r - 4, 12, 5);
    ctx.fillRect(cx - 6, y + r - 1, 12, 5);
  }

  function drawLanternStrings(ctx, t, lit) {
    // Two sagging strings of paper lanterns across the street.
    const strings = [
      { y0: 96, y1: 150, n: 7, hues: [['#ffb347', '#e25822'], ['#ff8fb0', '#c2185b'], ['#ffe08a', '#d4880a']] },
      { y0: 150, y1: 196, n: 6, hues: [['#ffe08a', '#d4880a'], ['#c9a7ff', '#6a3fb5'], ['#ffb347', '#e25822']] },
    ];
    for (const s of strings) {
      ctx.strokeStyle = '#1c0e2e';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, s.y0); ctx.quadraticCurveTo(640, s.y1 + 60, 1280, s.y0); ctx.stroke();
      for (let i = 0; i < s.n; i++) {
        const fx = (i + 0.5) / s.n;
        const x = fx * 1280;
        const y = s.y0 + (s.y1 - s.y0) * 4 * fx * (1 - fx) + 46;
        drawLantern(ctx, x, y, 15, s.hues[i % s.hues.length], lit, t, i * 1.3);
      }
    }
  }

  function drawStall(ctx, x, y, w, awningA, awningB, lit) {
    // Wooden counter.
    ctx.fillStyle = '#4a2c17';
    ctx.fillRect(x, y + 120, w, 90);
    ctx.fillStyle = '#5d3a20';
    ctx.fillRect(x, y + 120, w, 10);
    ctx.fillStyle = '#3a2110';
    for (let i = 1; i < 5; i++) {
      ctx.fillRect(x + (w / 5) * i - 1, y + 120, 2, 90);
    }
    // Posts.
    ctx.fillStyle = '#3a2110';
    ctx.fillRect(x + 8, y + 10, 10, 120);
    ctx.fillRect(x + w - 18, y + 10, 10, 120);
    // Striped awning.
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
      const sx = x - 14 + (i * (w + 28)) / 8;
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx + (w + 28) / 8, y);
      ctx.lineTo(sx + (w + 28) / 8 - 8, y + 42);
      ctx.lineTo(sx - 8, y + 42);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x - 14, y + 38, w + 28, 6);
    if (lit) {
      ctx.fillStyle = 'rgba(255,200,100,0.10)';
      ctx.fillRect(x - 14, y, w + 28, 210);
    }
  }

  function drawShrine(ctx, x, y, lit, t) {
    // Stone moon shrine on the right: steps, pillars, crescent roof.
    ctx.fillStyle = '#3d3350';
    ctx.fillRect(x - 70, y + 150, 200, 18);
    ctx.fillRect(x - 55, y + 132, 170, 18);
    ctx.fillStyle = '#4c4066';
    ctx.fillRect(x - 46, y + 40, 26, 96);
    ctx.fillRect(x + 80, y + 40, 26, 96);
    ctx.fillStyle = '#5a4c78';
    ctx.beginPath();
    ctx.moveTo(x - 70, y + 46); ctx.quadraticCurveTo(x + 30, y - 26, x + 130, y + 46);
    ctx.quadraticCurveTo(x + 30, y + 18, x - 70, y + 46);
    ctx.closePath(); ctx.fill();
    // Crescent emblem — a thick gold crescent once the shrine is lit.
    ctx.fillStyle = lit ? '#ffe9a8' : '#8d7fb5';
    ctx.beginPath(); ctx.arc(x + 30, y + 78, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lit ? '#7b2d5e' : '#4c4066';
    ctx.beginPath(); ctx.arc(x + 44, y + 68, 20, 0, Math.PI * 2); ctx.fill();
    if (lit) {
      // A bright gold wash over the whole shrine, a flame in the offering
      // bowl, and embers rising — the scene change must read at a glance.
      const glow = ctx.createRadialGradient(x + 30, y + 78, 6, x + 30, y + 78, 220);
      glow.addColorStop(0, 'rgba(255,215,110,0.75)');
      glow.addColorStop(0.5, 'rgba(255,200,100,0.35)');
      glow.addColorStop(1, 'rgba(255,200,100,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 190, y - 140, 440, 440);
      // Flame in the bowl.
      ctx.fillStyle = '#ff9d2e';
      ctx.beginPath();
      ctx.moveTo(x + 30, y + 96);
      ctx.quadraticCurveTo(x + 12, y + 112, x + 30, y + 128);
      ctx.quadraticCurveTo(x + 48, y + 112, x + 30, y + 96);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.moveTo(x + 30, y + 106);
      ctx.quadraticCurveTo(x + 20, y + 116, x + 30, y + 126);
      ctx.quadraticCurveTo(x + 40, y + 116, x + 30, y + 106);
      ctx.closePath(); ctx.fill();
      // Rising embers, bigger and brighter.
      for (let i = 0; i < 16; i++) {
        const p = (t * 0.22 + i / 16) % 1;
        ctx.globalAlpha = 1 - p;
        ctx.fillStyle = '#ffd76a';
        ctx.beginPath();
        ctx.arc(x + 30 + Math.sin(i * 7.3) * 44 * p, y + 60 - p * 150, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Warm light pool on the ground.
      const pool = ctx.createRadialGradient(x + 30, y + 168, 6, x + 30, y + 168, 150);
      pool.addColorStop(0, 'rgba(255,200,100,0.4)');
      pool.addColorStop(1, 'rgba(255,200,100,0)');
      ctx.fillStyle = pool;
      ctx.fillRect(x - 120, y + 18, 300, 300);
    }
    // Offering bowl.
    ctx.fillStyle = '#6b5a8a';
    ctx.beginPath(); ctx.ellipse(x + 30, y + 128, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lit ? '#ffb347' : '#3a2f52';
    ctx.beginPath(); ctx.ellipse(x + 30, y + 124, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawGround(ctx, t) {
    const g = ctx.createLinearGradient(0, 460, 0, 720);
    g.addColorStop(0, '#4b2b4d');
    g.addColorStop(1, '#241327');
    ctx.fillStyle = g;
    ctx.fillRect(0, 460, W, 260);
    // Cobbles.
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 5; row++) {
      const y = 490 + row * 44;
      for (let col = -1; col < 12; col++) {
        const x = col * 120 + (row % 2) * 60;
        ctx.beginPath(); ctx.ellipse(x, y, 56, 18, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    // Warm light pools under the stalls.
    const pool = ctx.createRadialGradient(640, 640, 20, 640, 640, 560);
    pool.addColorStop(0, 'rgba(255,180,90,0.16)');
    pool.addColorStop(1, 'rgba(255,180,90,0)');
    ctx.fillStyle = pool;
    ctx.fillRect(0, 460, W, 260);
    // Fireflies drifting low.
    for (const f of fireflies) {
      const a = 0.25 + 0.55 * Math.abs(Math.sin(t * f.sp + f.ph));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffe9a0';
      ctx.beginPath(); ctx.arc(f.x + Math.sin(t * 0.5 + f.ph) * 14, f.y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /** Paint the whole backdrop for the current state. */
  function paint(ctx, t, state) {
    buildSeeded(state.seed);
    drawSky(ctx, t, state.flags.solved);
    drawLanternStrings(ctx, t, state.flags.solved);
    drawStall(ctx, 70, 300, 340, '#e25822', '#f7e7c3', state.flags.solved);
    drawStall(ctx, 470, 290, 330, '#7b2d8b', '#f7e7c3', state.flags.solved);
    drawShrine(ctx, 900, 300, state.flags.solved, t);
    drawGround(ctx, t);
  }

  return { paint, roundRect, drawLantern };
})();
