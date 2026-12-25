/**
 * js/ui/procurement/storage.js - Hangar inventory storage for bought weapons, pods, and systems.
 */

class HangarStorage {
  static ensure(game) {
    if (!game) return { weapons: {}, upgrades: {} };
    if (!game.procurementStorage || typeof game.procurementStorage !== 'object') {
      game.procurementStorage = { weapons: {}, upgrades: {} };
    }
    if (!game.procurementStorage.weapons || typeof game.procurementStorage.weapons !== 'object') {
      game.procurementStorage.weapons = {};
    }
    if (!game.procurementStorage.upgrades || typeof game.procurementStorage.upgrades !== 'object') {
      game.procurementStorage.upgrades = {};
    }
    const wpnMap = window.WEAPONS_CATALOG || {};
    const upgMap = window.UPGRADES_CATALOG || {};
    Object.keys(game.procurementStorage.weapons).forEach(id => {
      const n = Math.floor(Number(game.procurementStorage.weapons[id] || 0));
      if (!wpnMap[id] || n <= 0) delete game.procurementStorage.weapons[id];
      else game.procurementStorage.weapons[id] = n;
    });
    Object.keys(game.procurementStorage.upgrades).forEach(id => {
      const n = Math.floor(Number(game.procurementStorage.upgrades[id] || 0));
      if (!upgMap[id] || n <= 0) delete game.procurementStorage.upgrades[id];
      else game.procurementStorage.upgrades[id] = n;
    });
    return game.procurementStorage;
  }

  static bucketKey(type) {
    return type === 'upgrade' ? 'upgrades' : 'weapons';
  }

  static getCatalog(type) {
    return type === 'upgrade' ? (window.UPGRADES_CATALOG || {}) : (window.WEAPONS_CATALOG || {});
  }

  static save(game) {
    if (window.Persistence && typeof window.Persistence.saveStorage === 'function') {
      window.Persistence.saveStorage(this.ensure(game));
    }
  }

  static getCount(game, type, id) {
    const store = this.ensure(game);
    return Number(store[this.bucketKey(type)][id] || 0);
  }

  static getMountedCount(game, type, id) {
    let total = 0;
    const key = type === 'upgrade' ? 'upgrades' : 'weapons';
    (game.procurementSquadron || []).forEach(ac => {
      if (!ac || !Array.isArray(ac[key])) return;
      ac[key].forEach(entry => {
        const eid = typeof entry === 'object' && entry !== null ? (entry.id || entry.specId) : entry;
        if (eid === id) total++;
      });
    });
    return total;
  }

  static getTotalValue(game) {
    const store = this.ensure(game);
    const wpnMap = window.WEAPONS_CATALOG || {};
    const upgMap = window.UPGRADES_CATALOG || {};
    let total = 0;
    Object.entries(store.weapons).forEach(([id, count]) => {
      if (wpnMap[id]) total += Number(wpnMap[id].cost || 0) * count;
    });
    Object.entries(store.upgrades).forEach(([id, count]) => {
      if (upgMap[id]) total += Number(upgMap[id].cost || 0) * count;
    });
    return total;
  }

  static getTotalItems(game) {
    const store = this.ensure(game);
    let total = 0;
    Object.values(store.weapons).forEach(c => { total += Number(c || 0); });
    Object.values(store.upgrades).forEach(c => { total += Number(c || 0); });
    return total;
  }

  static buy(game, type, id, qty = 1) {
    const spec = this.getCatalog(type)[id];
    if (!spec) return { ok: false, reason: 'Item not found.' };
    const n = Math.max(1, Math.floor(Number(qty || 1)));
    const cost = Number(spec.cost || 0) * n;
    if (game.budgetRemaining < cost - 1e-6) {
      return { ok: false, reason: `Buying ${n}x ${spec.name} ($${cost.toFixed(1)}M) exceeds remaining budget ($${Math.max(0, game.budgetRemaining).toFixed(1)}M).` };
    }
    const store = this.ensure(game);
    const bucket = this.bucketKey(type);
    store[bucket][id] = Number(store[bucket][id] || 0) + n;
    this.save(game);
    return { ok: true, count: store[bucket][id], cost };
  }

  static sell(game, type, id, qty = 1) {
    const store = this.ensure(game);
    const bucket = this.bucketKey(type);
    const have = Number(store[bucket][id] || 0);
    if (have <= 0) return { ok: false, removed: 0, refund: 0 };
    const n = Math.min(have, Math.max(1, Math.floor(Number(qty || 1))));
    const next = have - n;
    if (next <= 0) delete store[bucket][id];
    else store[bucket][id] = next;
    const spec = this.getCatalog(type)[id];
    const refund = spec ? Number(spec.cost || 0) * n : 0;
    this.save(game);
    return { ok: true, removed: n, remaining: next, refund };
  }

  static deleteAll(game, type, id) {
    const have = this.getCount(game, type, id);
    if (have <= 0) return { ok: false, removed: 0, refund: 0 };
    return this.sell(game, type, id, have);
  }

  static sellAllUnused(game) {
    const refund = this.getTotalValue(game);
    const removed = this.getTotalItems(game);
    game.procurementStorage = { weapons: {}, upgrades: {} };
    this.save(game);
    return { removed, refund };
  }

  static takeFromStorage(game, type, id) {
    const store = this.ensure(game);
    const bucket = this.bucketKey(type);
    const have = Number(store[bucket][id] || 0);
    if (have <= 0) return false;
    if (have === 1) delete store[bucket][id];
    else store[bucket][id] = have - 1;
    this.save(game);
    return true;
  }

  static addToStorage(game, type, id, qty = 1) {
    if (!this.getCatalog(type)[id]) return false;
    const store = this.ensure(game);
    const bucket = this.bucketKey(type);
    store[bucket][id] = Number(store[bucket][id] || 0) + Math.max(1, Math.floor(Number(qty || 1)));
    this.save(game);
    return true;
  }

  static returnLoadoutToStorage(game, item) {
    if (!item) return 0;
    let returned = 0;
    (item.weapons || []).forEach(w => {
      const id = typeof w === 'object' && w !== null ? (w.id || w.specId) : w;
      if (id && this.addToStorage(game, 'weapon', id, 1)) returned++;
    });
    (item.upgrades || []).forEach(u => {
      const id = typeof u === 'object' && u !== null ? (u.id || u.specId) : u;
      if (id && this.addToStorage(game, 'upgrade', id, 1)) returned++;
    });
    return returned;
  }

  static getLoadoutShortfallCost(game, weaponsList, upgradesList) {
    const wpnMap = window.WEAPONS_CATALOG || {};
    const upgMap = window.UPGRADES_CATALOG || {};
    const store = this.ensure(game);
    const availW = { ...store.weapons };
    const availU = { ...store.upgrades };
    let shortfall = 0;
    (weaponsList || []).forEach(w => {
      const id = typeof w === 'object' && w !== null ? (w.id || w.specId) : w;
      if (!wpnMap[id]) return;
      if (availW[id] > 0) availW[id]--;
      else shortfall += Number(wpnMap[id].cost || 0);
    });
    (upgradesList || []).forEach(u => {
      const id = typeof u === 'object' && u !== null ? (u.id || u.specId) : u;
      if (!upgMap[id]) return;
      if (availU[id] > 0) availU[id]--;
      else shortfall += Number(upgMap[id].cost || 0);
    });
    return shortfall;
  }

  static pullLoadoutFromStorage(game, weaponsList, upgradesList) {
    (weaponsList || []).forEach(w => {
      const id = typeof w === 'object' && w !== null ? (w.id || w.specId) : w;
      this.takeFromStorage(game, 'weapon', id);
    });
    (upgradesList || []).forEach(u => {
      const id = typeof u === 'object' && u !== null ? (u.id || u.specId) : u;
      this.takeFromStorage(game, 'upgrade', id);
    });
  }
}

window.HangarStorage = HangarStorage;
