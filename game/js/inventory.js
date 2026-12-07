// inventory.js — the two-slot inventory strip: the player always carries exactly
// two objects, drawn big with names so the strip reads in the cover screenshot.
// Items are spent and replaced by the puzzle (coin -> candle), never removed
// silently: every change is announced in the dialogue bar.

const Inventory = (() => {
  const COIN = { id: 'coin', name: 'Copper Coin', kind: 'coin' };
  const EMPTY_LANTERN = { id: 'lantern', name: 'Empty Lantern', kind: 'lantern' };
  const CANDLE = { id: 'candle', name: 'Festival Candle', kind: 'candle' };
  // Sari's reward for lighting the shrine: a crescent charm, kept as proof.
  const MOON_CHARM = { id: 'charm', name: 'Moon Charm', kind: 'charm' };

  function fresh() {
    return { slots: [COIN, EMPTY_LANTERN], selected: -1 };
  }

  /** Replace one item id with another (the coin is spent, the candle is gained). */
  function replace(inv, fromId, toItem) {
    const i = inv.slots.findIndex((s) => s && s.id === fromId);
    if (i < 0) return false;
    inv.slots[i] = toItem;
    if (inv.selected === i) inv.selected = -1;
    return true;
  }

  function has(inv, id) {
    return inv.slots.some((s) => s && s.id === id);
  }

  function selectedItem(inv) {
    return inv.selected >= 0 ? inv.slots[inv.selected] : null;
  }

  function drawIcon(ctx, kind, cx, cy, lit) {
    if (kind === 'coin') {
      const g = ctx.createRadialGradient(cx - 5, cy - 5, 3, cx, cy, 18);
      g.addColorStop(0, '#ffe08a');
      g.addColorStop(1, '#c07f1a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a5a10';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#8a5a10';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('¢', cx, cy + 7);
    } else if (kind === 'candle') {
      ctx.fillStyle = '#fff3e0';
      ctx.fillRect(cx - 7, cy - 9, 14, 26);
      ctx.fillStyle = '#e25822';
      ctx.fillRect(cx - 7, cy - 9, 14, 5);
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath(); ctx.ellipse(cx, cy - 15, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(cx - 9, cy + 17, 18, 5);
    } else if (kind === 'charm') {
      // A gold crescent charm on a purple cord.
      ctx.strokeStyle = '#7b2d8b';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy - 4, 12, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(cx, cy + 6, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7c948';
      ctx.beginPath(); ctx.arc(cx + 5, cy + 2, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(cx - 2, cy + 6, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      // Empty paper lantern.
      Art.drawLantern(ctx, cx, cy, 16, lit ? ['#ffe08a', '#d4880a'] : ['#e8dcc8', '#9a8a72'], lit, 0, 0);
    }
  }

  /** The strip sits top-left so the dialogue bar stays free at the bottom. */
  function drawStrip(ctx, inv, lit) {
    const x = 24, y = 20;
    ctx.fillStyle = 'rgba(16,7,32,0.85)';
    Art.roundRect(ctx, x, y, 330, 96, 12); ctx.fill();
    ctx.strokeStyle = '#f7c948';
    ctx.lineWidth = 2;
    Art.roundRect(ctx, x, y, 330, 96, 12); ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('INVENTORY  (click to select, 1 / 2 keys)', x + 14, y + 20);
    inv.slots.forEach((item, i) => {
      const sx = x + 14 + i * 158;
      const selected = inv.selected === i;
      ctx.fillStyle = selected ? 'rgba(247,201,72,0.35)' : 'rgba(255,255,255,0.07)';
      Art.roundRect(ctx, sx, y + 30, 144, 54, 9); ctx.fill();
      ctx.strokeStyle = selected ? '#f7c948' : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = selected ? 3 : 1.5;
      Art.roundRect(ctx, sx, y + 30, 144, 54, 9); ctx.stroke();
      if (item) {
        drawIcon(ctx, item.kind, sx + 28, y + 57, lit);
        ctx.fillStyle = '#fff6dd';
        ctx.font = 'bold 16px Georgia, serif';
        ctx.fillText(item.name, sx + 56, y + 62);
        if (selected) {
          ctx.fillStyle = '#f7c948';
          ctx.font = '13px Georgia, serif';
          ctx.fillText('SELECTED', sx + 56, y + 78);
        }
      }
    });
  }

  function slotAt(inv, px, py) {
    const x = 24, y = 20;
    if (py < y + 30 || py > y + 84) return -1;
    for (let i = 0; i < 2; i++) {
      const sx = x + 14 + i * 158;
      if (px >= sx && px <= sx + 144) return i;
    }
    return -1;
  }

  return { COIN, EMPTY_LANTERN, CANDLE, MOON_CHARM, fresh, replace, has, selectedItem, drawStrip, slotAt };
})();
