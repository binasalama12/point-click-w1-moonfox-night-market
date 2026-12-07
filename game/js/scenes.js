// scenes.js — the one scene of the game: its three hotspots, the goods on the
// stalls, and the per-frame scene render (backdrop + characters + hotspot labels).

const Scenes = (() => {
  // Hotspot rects in canvas space. Each has an id, a label, and a short verb.
  const HOTSPOTS = [
    { id: 'merchant', label: 'Fox Merchant', verb: 'Talk', x: 70, y: 300, w: 340, h: 220 },
    { id: 'rack', label: 'Lantern Rack', verb: 'Look', x: 470, y: 290, w: 330, h: 210 },
    { id: 'shrine', label: 'Moon Shrine', verb: 'Offer', x: 830, y: 300, w: 380, h: 220 },
  ];

  function hotspotAt(px, py) {
    for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
      const h = HOTSPOTS[i];
      if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h;
    }
    return null;
  }

  function drawStallGoods(ctx, t, state) {
    // Merchant stall: jars, coins and a little candle box on the counter.
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(120, 400, 240, 20);
    const jarColors = ['#c2185b', '#2fa8a0', '#d4880a'];
    for (let i = 0; i < 3; i++) {
      const jx = 140 + i * 78;
      ctx.fillStyle = jarColors[i];
      Art.roundRect(ctx, jx, 368, 44, 34, 8); ctx.fill();
      ctx.fillStyle = '#f7e7c3';
      ctx.fillRect(jx + 8, 360, 28, 8);
    }
    // Candle box — empty once the candle is bought.
    ctx.fillStyle = '#3a2110';
    ctx.fillRect(300, 372, 52, 30);
    if (!state.flags.paidCoin) {
      ctx.fillStyle = '#ffe08a';
      ctx.fillRect(306, 352, 10, 22);
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(311, 348, 5, 0, Math.PI * 2); ctx.fill();
    }
    // Lantern rack: rows of small paper lanterns hanging from the middle stall.
    const rackHues = [['#ff8fb0', '#c2185b'], ['#ffe08a', '#d4880a'], ['#c9a7ff', '#6a3fb5']];
    for (let i = 0; i < 5; i++) {
      const lx = 510 + i * 62;
      const sway = Math.sin(t * 1.1 + i * 1.7) * 3;
      ctx.strokeStyle = '#2a1608';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lx, 330); ctx.lineTo(lx + sway, 352); ctx.stroke();
      Art.drawLantern(ctx, lx, 372, 17, rackHues[i % 3], state.flags.solved, t, i * 1.1);
    }
    // A small "free lantern" sign under the rack.
    ctx.fillStyle = '#f7e7c3';
    Art.roundRect(ctx, 560, 452, 150, 34, 8); ctx.fill();
    ctx.fillStyle = '#4a1a5e';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREE LANTERNS', 635, 475);
  }

  function drawHotspotOverlays(ctx, hoverId, selectedItem) {
    for (const h of HOTSPOTS) {
      const hovered = h.id === hoverId;
      const cx = h.x + h.w / 2;
      const labelY = h.y + h.h + 26;
      // Glow ring when hovered.
      if (hovered) {
        ctx.strokeStyle = 'rgba(247,201,72,0.9)';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        Art.roundRect(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 14);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(247,201,72,0.16)';
        Art.roundRect(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 14);
        ctx.fill();
      }
      // Label chip: always visible, bigger when hovered.
      const chipW = hovered ? 218 : 196;
      const chipH = hovered ? 40 : 34;
      ctx.fillStyle = hovered ? 'rgba(20,8,36,0.92)' : 'rgba(20,8,36,0.75)';
      Art.roundRect(ctx, cx - chipW / 2, labelY - chipH + 8, chipW, chipH, 10); ctx.fill();
      ctx.strokeStyle = hovered ? '#f7c948' : 'rgba(247,201,72,0.55)';
      ctx.lineWidth = hovered ? 2.5 : 1.5;
      Art.roundRect(ctx, cx - chipW / 2, labelY - chipH + 8, chipW, chipH, 10); ctx.stroke();
      ctx.fillStyle = '#ffe9b0';
      ctx.font = (hovered ? 'bold 21px' : 'bold 18px') + ' Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(h.label, cx, labelY + 2);
      if (hovered) {
        ctx.fillStyle = '#f7c948';
        ctx.font = '16px Georgia, serif';
        ctx.fillText(selectedItem ? 'Use ' + selectedItem.name + ' here' : 'Click: ' + h.verb, cx, labelY + 22);
      }
    }
  }

  /** Full scene render: backdrop, goods, characters, hotspot overlays. */
  function render(ctx, t, state, hoverId, selectedItem) {
    Art.paint(ctx, t, state);
    drawStallGoods(ctx, t, state);
    Sprites.drawFox(ctx, 240, 330, t, state.flags.paidCoin || state.flags.solved);
    Sprites.drawPlayer(ctx, 445, 490, t, state.flags.solved);
    drawHotspotOverlays(ctx, hoverId, selectedItem);
  }

  return { HOTSPOTS, hotspotAt, render };
})();
