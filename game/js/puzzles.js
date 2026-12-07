// puzzles.js — the two-step puzzle chain, driven by the story:
//   1. Pay the copper coin to Sari -> receive the festival candle.
//   2. Use the festival candle on the Moon Shrine -> the market lights up (solved).
// Clicking a hotspot with the wrong item, or with no item, gives a hint line
// instead of failing silently.

const Puzzles = (() => {
  /** Handle a click on a hotspot. Returns the dialogue line to show. */
  function onHotspot(state, hotspotId, selected) {
    const flags = state.flags;
    if (hotspotId === 'merchant') {
      if (!flags.paidCoin) {
        if (selected && selected.id === 'coin') {
          flags.paidCoin = true;
          Inventory.replace(state.inv, 'coin', Inventory.CANDLE);
          AudioFX.chime();
          return Dialogue.paidLine();
        }
        if (selected) return Dialogue.wrongItemLine(selected.name);
        return Npc.merchantResponse(flags);
      }
      return Dialogue.merchantLine(flags);
    }
    if (hotspotId === 'rack') {
      flags.seenRack = true;
      AudioFX.blip();
      return Dialogue.rackLine(flags);
    }
    if (hotspotId === 'shrine') {
      if (flags.solved) return Dialogue.shrineLine(flags);
      if (selected && selected.id === 'candle') {
        flags.shrineLit = true;
        flags.solved = true;
        Inventory.replace(state.inv, 'candle', Inventory.MOON_CHARM);
        AudioFX.fanfare();
        return Dialogue.solvedLine();
      }
      if (selected) return Dialogue.wrongItemLine(selected.name);
      return Dialogue.shrineLine(flags);
    }
    return Dialogue.INTRO;
  }

  /** Stage a named shot deterministically (used by ?shot=). */
  function stageShot(state, shot) {
    if (shot === 'dialogue') {
      state.flags.paidCoin = true;
      Inventory.replace(state.inv, 'coin', Inventory.CANDLE);
      state.line = Dialogue.merchantLine(state.flags);
    } else if (shot === 'puzzle') {
      state.flags.paidCoin = true;
      Inventory.replace(state.inv, 'coin', Inventory.CANDLE);
      state.inv.selected = state.inv.slots.findIndex((s) => s && s.id === 'candle');
      state.hoverId = 'shrine';
      state.line = Dialogue.shrineLine(state.flags);
    } else if (shot === 'solved') {
      state.flags.paidCoin = true;
      state.flags.seenRack = true;
      state.flags.shrineLit = true;
      state.flags.solved = true;
      // The coin and candle are spent; Sari's Moon Charm is the reward.
      state.inv.slots = [Inventory.EMPTY_LANTERN, Inventory.MOON_CHARM];
      state.inv.selected = -1;
      state.line = Dialogue.solvedLine();
    } else {
      state.line = Dialogue.INTRO;
    }
  }

  /** Drive the whole chain through the real click handlers; returns PASS/FAIL. */
  function autotest(state, clickAt) {
    const step = (id, itemId) => {
      if (itemId) {
        const idx = state.inv.slots.findIndex((s) => s && s.id === itemId);
        if (idx < 0) return 'missing item ' + itemId;
        state.inv.selected = idx;
      } else {
        state.inv.selected = -1;
      }
      const h = Scenes.HOTSPOTS.find((x) => x.id === id);
      state.line = onHotspot(state, id, Inventory.selectedItem(state.inv));
      return null;
    };
    let err = step('merchant', 'coin');
    if (err) return 'FAIL: ' + err;
    if (!state.flags.paidCoin || !Inventory.has(state.inv, 'candle')) return 'FAIL: coin did not buy candle';
    err = step('rack', null);
    if (err) return 'FAIL: ' + err;
    if (!state.flags.seenRack) return 'FAIL: rack flag missing';
    err = step('shrine', 'candle');
    if (err) return 'FAIL: ' + err;
    if (!state.flags.solved) return 'FAIL: shrine did not solve';
    return 'PASS: coin->candle->shrine, solved=true, ' + Npc.memorySummary(state.flags);
  }

  return { onHotspot, stageShot, autotest };
})();
