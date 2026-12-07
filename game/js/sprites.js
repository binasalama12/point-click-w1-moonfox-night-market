// sprites.js — draws the two characters with canvas shapes: Raka the lantern
// bearer (the player) and Sari the moon fox (the merchant NPC). Both are painted
// figures with strong silhouettes so they read clearly at screenshot scale.

const Sprites = (() => {
  /** Raka, the player: a small kid in a teal tunic holding an empty paper lantern. */
  function drawPlayer(ctx, x, y, t, lit) {
    const bob = Math.sin(t * 2.2) * 2;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(x, y + 96, 44, 9, 0, 0, Math.PI * 2); ctx.fill();
    // Legs.
    ctx.fillStyle = '#2b2b4a';
    ctx.fillRect(x - 16, y + 52, 13, 42);
    ctx.fillRect(x + 4, y + 52, 13, 42);
    // Tunic.
    const tg = ctx.createLinearGradient(x, y - 6, x, y + 58);
    tg.addColorStop(0, '#2fa8a0');
    tg.addColorStop(1, '#1d6f6a');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(x - 26, y + 56); ctx.lineTo(x - 20, y - 4); ctx.lineTo(x + 20, y - 4);
    ctx.lineTo(x + 26, y + 56); ctx.closePath(); ctx.fill();
    // Belt + sash.
    ctx.fillStyle = '#f7c948';
    ctx.fillRect(x - 24, y + 34, 48, 7);
    ctx.fillStyle = '#e25822';
    ctx.fillRect(x - 4, y + 34, 9, 22);
    // Arms reaching toward the held lantern.
    ctx.strokeStyle = '#f2c9a0';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 14, y + 8); ctx.lineTo(x - 34, y + 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 14, y + 8); ctx.lineTo(x + 30, y + 30); ctx.stroke();
    // Head.
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath(); ctx.arc(x, y - 26 + bob, 21, 0, Math.PI * 2); ctx.fill();
    // Hair: dark, swept.
    ctx.fillStyle = '#241a33';
    ctx.beginPath(); ctx.arc(x, y - 32 + bob, 21, Math.PI, 0); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 21, y - 30 + bob); ctx.quadraticCurveTo(x - 6, y - 18 + bob, x + 2, y - 32 + bob);
    ctx.quadraticCurveTo(x + 12, y - 20 + bob, x + 21, y - 30 + bob);
    ctx.closePath(); ctx.fill();
    // Eyes.
    ctx.fillStyle = '#241a33';
    ctx.beginPath(); ctx.arc(x - 8, y - 25 + bob, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 8, y - 25 + bob, 2.6, 0, Math.PI * 2); ctx.fill();
    // The empty lantern in Raka's hands (glows once lit at the end).
    Art.drawLantern(ctx, x - 42, y + 52, 15, lit ? ['#ffe08a', '#d4880a'] : ['#e8dcc8', '#9a8a72'], lit, t, 0.4);
  }

  /** Sari the moon fox, merchant of the night market, behind her stall. */
  function drawFox(ctx, x, y, t, happy) {
    const bob = Math.sin(t * 1.6) * 1.5;
    // Big tail curling out from behind the stall.
    ctx.fillStyle = '#e25822';
    ctx.beginPath();
    ctx.moveTo(x + 74, y + 84);
    ctx.quadraticCurveTo(x + 132, y + 96, x + 128, y + 34);
    ctx.quadraticCurveTo(x + 124, y + 6, x + 96, y + 18);
    ctx.quadraticCurveTo(x + 104, y + 52, x + 74, y + 60);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3e0';
    ctx.beginPath();
    ctx.moveTo(x + 128, y + 34);
    ctx.quadraticCurveTo(x + 124, y + 6, x + 96, y + 18);
    ctx.quadraticCurveTo(x + 108, y + 30, x + 112, y + 44);
    ctx.quadraticCurveTo(x + 124, y + 46, x + 128, y + 34);
    ctx.closePath(); ctx.fill();
    // Body / purple vest.
    const vg = ctx.createLinearGradient(x, y, x, y + 96);
    vg.addColorStop(0, '#7b2d8b');
    vg.addColorStop(1, '#4a1a5e');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 96); ctx.lineTo(x - 26, y + 8); ctx.lineTo(x + 26, y + 8);
    ctx.lineTo(x + 34, y + 96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7c948';
    ctx.fillRect(x - 26, y + 52, 52, 6);
    // Head.
    ctx.fillStyle = '#e25822';
    ctx.beginPath(); ctx.arc(x, y - 14 + bob, 30, 0, Math.PI * 2); ctx.fill();
    // Ears.
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 34 + bob); ctx.lineTo(x - 34, y - 66 + bob); ctx.lineTo(x - 6, y - 42 + bob);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 26, y - 34 + bob); ctx.lineTo(x + 34, y - 66 + bob); ctx.lineTo(x + 6, y - 42 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3e0';
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 38 + bob); ctx.lineTo(x - 29, y - 56 + bob); ctx.lineTo(x - 12, y - 42 + bob);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 24, y - 38 + bob); ctx.lineTo(x + 29, y - 56 + bob); ctx.lineTo(x + 12, y - 42 + bob);
    ctx.closePath(); ctx.fill();
    // Muzzle.
    ctx.fillStyle = '#fff3e0';
    ctx.beginPath(); ctx.ellipse(x, y - 2 + bob, 15, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a33';
    ctx.beginPath(); ctx.arc(x, y - 8 + bob, 3.4, 0, Math.PI * 2); ctx.fill();
    // Eyes — closed happy arcs when she is pleased, open otherwise.
    ctx.strokeStyle = '#241a33';
    ctx.lineWidth = 2.4;
    if (happy) {
      ctx.beginPath(); ctx.arc(x - 13, y - 18 + bob, 6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 13, y - 18 + bob, 6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else {
      ctx.fillStyle = '#241a33';
      ctx.beginPath(); ctx.arc(x - 13, y - 18 + bob, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 13, y - 18 + bob, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    // Gold earring.
    ctx.fillStyle = '#f7c948';
    ctx.beginPath(); ctx.arc(x - 32, y - 26 + bob, 4, 0, Math.PI * 2); ctx.fill();
  }

  return { drawPlayer, drawFox };
})();
