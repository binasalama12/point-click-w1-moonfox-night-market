// dialogue.js — every spoken line in the game. Sari the fox merchant REMEMBERS
// what the player has done: her lines change after the coin is paid, after the
// rack is examined, and after the shrine is lit. The dialogue bar always shows
// one line, large and high-contrast.

const Dialogue = (() => {
  const INTRO = {
    speaker: 'Sari the Moon Fox',
    text: 'Welcome, little lantern-bearer. One copper coin buys a festival candle — and a lit candle wakes the Moon Shrine.',
  };

  /** Pick the merchant line for the current flags. */
  function merchantLine(flags) {
    if (flags.solved) {
      return {
        speaker: 'Sari the Moon Fox',
        text: 'You did it, Raka! The shrine burns bright — and I remember: you were the honest one who paid first.',
      };
    }
    if (flags.paidCoin) {
      return {
        speaker: 'Sari the Moon Fox',
        text: 'You paid with the copper coin, and I remember honest customers. Take the candle to the Moon Shrine, east of here.',
      };
    }
    return INTRO;
  }

  function rackLine(flags) {
    if (flags.solved) {
      return {
        speaker: 'Raka',
        text: 'Every lantern on the rack is glowing now. The whole market is awake!',
      };
    }
    if (flags.seenRack) {
      return {
        speaker: 'Raka',
        text: 'The rack holds paper lanterns, waiting for a flame. My empty lantern needs a festival candle first.',
      };
    }
    return {
      speaker: 'Raka',
      text: 'Paper lanterns, all waiting for a flame. One of them is mine — but first I need a festival candle from Sari.',
    };
  }

  function shrineLine(flags) {
    if (flags.solved) {
      return {
        speaker: 'Moon Shrine',
        text: 'The shrine blazes gold. The Moon Fox smiles — the night market shines again, and Raka’s lantern leads the way home.',
      };
    }
    if (flags.paidCoin) {
      return {
        speaker: 'Moon Shrine',
        text: 'The shrine waits, dark and cold. It needs the festival candle — use it here.',
      };
    }
    return {
      speaker: 'Moon Shrine',
      text: 'The shrine is dark. It needs a festival candle — Sari sells one for a copper coin.',
    };
  }

  function paidLine() {
    return {
      speaker: 'Sari the Moon Fox',
      text: 'A copper coin, paid honest — I remember that. Here is your festival candle. Light the Moon Shrine, little one.',
    };
  }

  function solvedLine() {
    return {
      speaker: 'Moon Shrine',
      text: 'The candle catches! Gold light floods the market — every lantern wakes at once. The festival is saved!',
    };
  }

  function wrongItemLine(itemName) {
    return {
      speaker: 'Raka',
      text: 'The ' + itemName + ' does nothing here. I should use it where it belongs.',
    };
  }

  /** Draw the dialogue bar at the bottom of the screen. */
  function drawBar(ctx, line) {
    const x = 24, y = 592, w = 1232, h = 104;
    ctx.fillStyle = 'rgba(16,7,32,0.92)';
    Art.roundRect(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = '#f7c948';
    ctx.lineWidth = 3;
    Art.roundRect(ctx, x, y, w, h, 14); ctx.stroke();
    // Speaker name chip.
    ctx.fillStyle = '#f7c948';
    Art.roundRect(ctx, x + 18, y - 16, 260, 32, 8); ctx.fill();
    ctx.fillStyle = '#241a33';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(line.speaker, x + 32, y + 7);
    // Wrapped dialogue text, 26px for readability in screenshots.
    ctx.fillStyle = '#fff6dd';
    ctx.font = '26px Georgia, serif';
    const maxW = w - 56;
    const words = line.text.split(' ');
    let row = '';
    let ly = y + 46;
    for (const word of words) {
      const test = row ? row + ' ' + word : word;
      if (ctx.measureText(test).width > maxW && row) {
        ctx.fillText(row, x + 28, ly);
        row = word;
        ly += 30;
      } else {
        row = test;
      }
    }
    if (row) ctx.fillText(row, x + 28, ly);
  }

  return { INTRO, merchantLine, rackLine, shrineLine, paidLine, solvedLine, wrongItemLine, drawBar };
})();
