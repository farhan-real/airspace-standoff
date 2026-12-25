/**
 * js/ui/screens/storedpane.js - Compact owned inventory panel for Configure screen.
 */

class StoredInventoryPane {
  static TABS = [
    { id: 'all', label: 'All' },
    { id: 'a2a', label: 'A2A' },
    { id: 'a2g', label: 'A2G' },
    { id: 'utility', label: 'Pods' },
    { id: 'upgrades', label: 'Systems' }
  ];

  static getEntries(game, tab, query) {
    const store = HangarStorage.ensure(game);
    const wpnMap = window.WEAPONS_CATALOG || {};
    const upgMap = window.UPGRADES_CATALOG || {};
    const q = (query || '').trim().toLowerCase();
    const out = [];

    if (tab !== 'upgrades') {
      Object.entries(store.weapons).forEach(([id, qty]) => {
        const w = wpnMap[id];
        if (!w || qty <= 0) return;
        if (tab === 'a2a' && w.category !== 'A2A') return;
        if (tab === 'a2g' && w.category !== 'A2G') return;
        if (tab === 'utility' && w.category !== 'POD' && w.category !== 'GUN') return;
        if (q && !`${w.name} ${w.id} ${w.seeker || ''} ${w.category}`.toLowerCase().includes(q)) return;
        out.push({ type: 'weapon', id, qty, spec: w });
      });
    }
    if (tab === 'all' || tab === 'upgrades') {
      Object.entries(store.upgrades).forEach(([id, qty]) => {
        const u = upgMap[id];
        if (!u || qty <= 0) return;
        if (q && !`${u.name} ${u.id} ${u.category || ''}`.toLowerCase().includes(q)) return;
        out.push({ type: 'upgrade', id, qty, spec: u });
      });
    }
    return out;
  }

  static buildCardHtml(entry, activeSpec, activeIdx) {
    const rate = StatEvaluator.rate;
    const s = entry.spec;
    let fitOk = true;
    if (activeSpec) {
      if (entry.type === 'upgrade') {
        fitOk = !s.isAllowed || s.isAllowed(activeSpec);
      } else {
        const ratings = ['Type S', 'Type M', 'Type H', 'Type X'];
        const pylonBad = ratings.indexOf(s.minRating) > ratings.indexOf(activeSpec.maxPylonRating);
        const frameBad = s.allowedAirframes && !s.allowedAirframes.includes(activeSpec.id);
        fitOk = !(pylonBad || frameBad);
      }
    }

    let metaHtml = '';
    let miniBar = '';
    if (entry.type === 'upgrade') {
      metaHtml = `
        <span class="m3-chip secondary">${s.category}</span>
        <span class="m3-chip ${rate('component_mass', s.mass).colorClass}">+${s.mass}kg</span>
        <span class="m3-chip">1 Socket</span>`;
    } else if (s.isTargetingPod) {
      metaHtml = `
        <span class="m3-chip secondary">TGP</span>
        <span class="${rate('spot_range', s.spotRangeKm).colorClass}">${s.spotRangeKm}km</span>
        <span class="${rate('a2g_pk_bonus', s.a2gPkBonus).colorClass}">+${Math.round(s.a2gPkBonus * 100)}% Pk</span>`;
    } else if (s.isJammerPod) {
      metaHtml = `
        <span class="m3-chip secondary">ECM</span>
        <span class="${rate('jam_range', s.rangeKm).colorClass}">${s.rangeKm}km</span>
        <span class="${rate('jam_efficiency', s.jamEfficiency).colorClass}">-${Math.round(s.jamEfficiency * 100)}%</span>`;
    } else if (s.isGunpod) {
      metaHtml = `
        <span class="m3-chip tertiary">Gunpod</span>
        <span class="${rate('gun_dps', s.damagePerSec || 2.8).colorClass}">${(s.damagePerSec || 2.8).toFixed(1)} HP/s</span>
        <span class="${rate('gun_ammo', s.ammoCount).colorClass}">${s.ammoCount}x</span>`;
    } else if (s.isDecoy || s.isDecoyDrone) {
      metaHtml = `
        <span class="m3-chip secondary">Decoy</span>
        <span class="${rate('ammo_count', s.ammoCount).colorClass}">${s.ammoCount}x</span>
        <span class="m3-chip">${s.slots}S</span>`;
    } else {
      const pk = s.T_0 !== undefined ? `${Math.round(s.T_0 * 100)}%` : '';
      metaHtml = `
        <span class="${rate('missile_range', s.rangeKm).colorClass}">${s.rangeKm}km</span>
        <span class="${rate('missile_speed', s.speedMach).colorClass}">M${s.speedMach}</span>
        <span class="${rate('missile_damage', s.damage).colorClass}">${s.damage}HP</span>
        <span class="${rate('ammo_count', s.ammoCount || 4).colorClass}">${s.ammoCount || 4}x</span>
        ${pk ? `<span class="stat-tier-1">Pk ${pk}</span>` : ''}
        <span class="m3-chip">${s.slots}S</span>`;
      if (s.rangeKm > 0 && s.minRangeKm !== undefined) {
        const swMin = s.sweetSpotMin !== undefined ? s.sweetSpotMin : s.minRangeKm;
        const swMax = s.sweetSpotMax !== undefined ? s.sweetSpotMax : s.rangeKm;
        const swL = Math.min(92, (swMin / s.rangeKm) * 100);
        const swW = Math.max(8, Math.min(100 - swL, ((swMax - swMin) / s.rangeKm) * 100));
        miniBar = `<div class="stored-wez"><span style="left:${swL}%;width:${swW}%;"></span></div>`;
      }
    }

    const stTag = entry.type === 'weapon'
      ? (s.slotType === 'INTERNAL' ? 'Int/Ext' : (s.slotType === 'CENTERLINE' ? 'Ctr' : 'Ext'))
      : 'Sys';

    return `
      <div class="stored-card">
        <div class="stored-card-top">
          <span class="stored-card-name">${s.name}</span>
          <span class="stored-qty">x${entry.qty}</span>
        </div>
        <div class="stored-card-meta">
          <span class="m3-chip">${stTag}</span>
          ${metaHtml}
        </div>
        ${miniBar}
        <div class="stored-card-acts">
          <button type="button" class="spec-inspect-btn small" data-inspect-type="${entry.type}" data-inspect-id="${entry.id}">Specs</button>
          ${entry.qty > 1 ? `<button type="button" class="cfgp-store-btn" data-st-sell="${entry.type}:${entry.id}" title="Sell 1 from storage and refund">-1</button>` : ''}
          <button type="button" class="cfgp-store-btn danger" data-st-del-all="${entry.type}:${entry.id}" title="Delete from storage and refund">${entry.qty > 1 ? 'Del All' : 'Delete'}</button>
          <button type="button" class="m3-btn-primary m3-btn-sm stored-equip-btn" data-st-eq="${entry.type}:${entry.id}" ${fitOk && activeSpec ? '' : 'disabled'}>${!fitOk ? 'No fit' : `Equip #${activeIdx + 1}`}</button>
        </div>
      </div>`;
  }

  static render(host, pm, controller) {
    if (!host) return;
    const game = pm.game;
    const sq = game.procurementSquadron || [];
    const activeItem = sq[pm.activeBayIndex] || sq[0];
    const activeSpec = activeItem ? (window.AIRCRAFT_CATALOG || {})[activeItem.specId] : null;
    const totalStored = HangarStorage.getTotalItems(game);
    const totalVal = HangarStorage.getTotalValue(game);
    const entries = this.getEntries(game, controller.storedTab, controller.storedSearch);
    const buyTabTarget = controller.storedTab === 'all' ? 'a2a' : controller.storedTab;

    const listHtml = entries.length === 0
      ? `<div class="stored-empty">
           <p>${totalStored === 0 ? 'No stored ordnance or systems yet.' : 'No stored items in this category.'}</p>
           <button type="button" class="m3-btn-primary m3-btn-sm" id="st-empty-buy">Buy ${buyTabTarget === 'upgrades' ? 'Systems' : buyTabTarget.toUpperCase()}</button>
         </div>`
      : entries.map(e => this.buildCardHtml(e, activeSpec, pm.activeBayIndex)).join('');

    host.innerHTML = `
      <div class="stored-head">
        <div>
          <div class="cfg-sec-title">Stored (${totalStored})</div>
          <div class="modes-section-hint">$${totalVal.toFixed(1)}M in hangar storage</div>
        </div>
        <button type="button" class="m3-btn-primary m3-btn-sm" id="st-btn-buy">+ Buy Ordnance</button>
      </div>
      <div class="m3-connected-group stored-tabs" role="tablist">
        ${this.TABS.map(t => `<button type="button" class="m3-seg-btn ${controller.storedTab === t.id ? 'active' : ''}" data-st-tab="${t.id}">${t.label}</button>`).join('')}
      </div>
      <input type="text" id="st-search" class="hud-search-input stored-search" placeholder="Filter stored items..." value="${(controller.storedSearch || '').replace(/"/g, '&quot;')}" aria-label="Filter stored items">
      <div class="stored-list">${listHtml}</div>`;

    host.querySelector('#st-btn-buy').onclick = () => pm.openOrdnanceScreen(buyTabTarget);
    const emptyBuy = host.querySelector('#st-empty-buy');
    if (emptyBuy) emptyBuy.onclick = () => pm.openOrdnanceScreen(buyTabTarget);

    host.querySelectorAll('[data-st-tab]').forEach(b => {
      b.onclick = () => { controller.storedTab = b.dataset.stTab; this.render(host, pm, controller); };
    });
    const search = host.querySelector('#st-search');
    if (search) {
      let t = null;
      search.oninput = (e) => {
        clearTimeout(t);
        const v = e.target.value;
        t = setTimeout(() => {
          controller.storedSearch = v;
          this.render(host, pm, controller);
          const n = host.querySelector('#st-search');
          if (n) { n.focus(); n.setSelectionRange(v.length, v.length); }
        }, 120);
      };
    }
    host.querySelectorAll('[data-st-eq]').forEach(b => {
      b.onclick = () => {
        const [type, id] = b.dataset.stEq.split(':');
        const cat = type === 'upgrade' ? window.UPGRADES_CATALOG : window.WEAPONS_CATALOG;
        const spec = cat && cat[id];
        if (!spec) return;
        pm.equipItemDirectly({ type, id, name: spec.name });
        this.render(host, pm, controller);
      };
    });
    host.querySelectorAll('[data-st-sell]').forEach(b => {
      b.onclick = () => {
        const [type, id] = b.dataset.stSell.split(':');
        if (HangarStorage.getCount(game, type, id) <= 0) return;
        HangarStorage.sell(game, type, id, 1);
        pm.updateUI();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
    host.querySelectorAll('[data-st-del-all]').forEach(b => {
      b.onclick = () => {
        const [type, id] = b.dataset.stDelAll.split(':');
        if (HangarStorage.getCount(game, type, id) <= 0) return;
        HangarStorage.deleteAll(game, type, id);
        pm.updateUI();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
  }
}

window.StoredInventoryPane = StoredInventoryPane;
