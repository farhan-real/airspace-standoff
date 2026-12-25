/**
 * js/ui/screens/ordnance.js - Dedicated Buy Ordnance & Systems screen (stores purchases in HangarStorage).
 */

class OrdnanceBuyScreenController {
  static SUBGROUPS = {
    a2a: [
      { id: 'ALL', label: 'All A2A' }, { id: 'WVR', label: 'WVR / Dogfight' }, { id: 'PASSIVE_IR', label: 'Silent IR' },
      { id: 'LEGACY_SARH', label: 'Legacy BVR' }, { id: 'MR_BVR', label: 'Medium BVR' }, { id: 'LR_BVR', label: 'Long-Range' },
      { id: 'RAMJET_BVR', label: 'Ramjet' }, { id: 'HOJ_A2A', label: 'HOJ' }, { id: 'ULR_BVR', label: 'Ultra-Long' },
      { id: 'SWARM_MICRO', label: 'Micro' }, { id: 'AOE_SPECIAL', label: 'Area Burst' }
    ],
    a2g: [
      { id: 'ALL', label: 'All A2G' }, { id: 'DUMB_BOMBS', label: 'Dumb Bombs' }, { id: 'CLUSTER', label: 'Cluster' },
      { id: 'GLIDE_SDB', label: 'Glide & SDB' }, { id: 'LASER_BOMBS', label: 'Laser' }, { id: 'BUNKER_RUNWAY', label: 'Bunker/Runway' },
      { id: 'ROCKETS', label: 'Rockets' }, { id: 'ATGM', label: 'ATGMs' }, { id: 'ARM', label: 'ARM (SEAD)' },
      { id: 'CRUISE', label: 'Cruise' }, { id: 'LOITERING', label: 'Loitering' }
    ],
    guns: [
      { id: 'ALL', label: 'All Gunpods' }, { id: 'A2A_POD', label: 'A2A Gunpods' }, { id: 'A2G_POD', label: 'A2G Strafe Pods' }
    ],
    utility: [
      { id: 'ALL', label: 'All Pods' }, { id: 'AIR_COMBAT', label: 'A2A Sensors' }, { id: 'ECM', label: 'ECM Jammers' },
      { id: 'TARGETING', label: 'Targeting' }, { id: 'RECON_IRST', label: 'Recon/ELINT' }, { id: 'DECOY', label: 'Decoys' }
    ],
    upgrades: [
      { id: 'ALL', label: 'All Systems' }, { id: 'STRIKE', label: 'Strike' }, { id: 'SEAD', label: 'SEAD' },
      { id: 'AVIONICS', label: 'Avionics' }, { id: 'ENGINE', label: 'Engine' }, { id: 'ARMOR', label: 'Armor' },
      { id: 'STEALTH', label: 'Stealth' }, { id: 'DATALINK', label: 'Datalink' }
    ]
  };

  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-ordnance');
    this.tab = 'a2a';
    this.sub = 'ALL';
    this.search = '';
    this.sort = 'COST_ASC';
  }

  onEnter(opts = {}) {
    if (opts && opts.tab && OrdnanceBuyScreenController.SUBGROUPS[opts.tab]) {
      this.tab = opts.tab;
      this.sub = 'ALL';
    }
    this.render();
  }

  getActiveSpec() {
    const sq = this.pm.game.procurementSquadron || [];
    const active = sq[this.pm.activeBayIndex] || sq[0];
    return active ? (window.AIRCRAFT_CATALOG || {})[active.specId] : null;
  }

  getItems() {
    const game = this.pm.game;
    const q = this.search.trim().toLowerCase();
    let list = [];
    if (this.tab === 'upgrades') {
      list = Object.values(window.UPGRADES_CATALOG || {}).filter(u => {
        if (!u) return false;
        if (this.sub !== 'ALL' && u.category !== this.sub) return false;
        if (q && !`${u.id} ${u.name} ${u.category} ${u.desc}`.toLowerCase().includes(q)) return false;
        return true;
      }).map(spec => ({ type: 'upgrade', spec }));
    } else {
      const catMap = { a2a: 'A2A', a2g: 'A2G', guns: 'GUN', utility: 'POD' };
      const groupField = { a2a: 'a2aGroup', a2g: 'a2gGroup', guns: 'gunGroup', utility: 'podGroup' }[this.tab];
      list = Object.values(window.WEAPONS_CATALOG || {}).filter(w => {
        if (!w || w.category !== catMap[this.tab]) return false;
        if (this.sub !== 'ALL' && w[groupField] !== this.sub) return false;
        if (q && !`${w.id} ${w.name} ${w.seeker || ''} ${w.traitBadge || ''} ${w.behaviorDesc || ''} ${w.desc}`.toLowerCase().includes(q)) return false;
        return true;
      }).map(spec => ({ type: 'weapon', spec }));
    }
    const val = (it, k) => Number(it.spec[k] || 0);
    const sorters = {
      COST_ASC: (a, b) => val(a, 'cost') - val(b, 'cost'),
      COST_DESC: (a, b) => val(b, 'cost') - val(a, 'cost'),
      RANGE: (a, b) => val(b, 'rangeKm') - val(a, 'rangeKm'),
      DAMAGE: (a, b) => val(b, 'damage') - val(a, 'damage'),
      OWNED: (a, b) => HangarStorage.getCount(game, b.type, b.spec.id) - HangarStorage.getCount(game, a.type, a.spec.id)
    };
    return list.sort(sorters[this.sort] || sorters.COST_ASC);
  }

  render() {
    if (!this.el) return;
    const game = this.pm.game;
    this.pm.recomputeBudget();
    const activeSpec = this.getActiveSpec();
    const items = this.getItems();
    const storedCount = HangarStorage.getTotalItems(game);
    const storedValue = HangarStorage.getTotalValue(game);
    const subs = OrdnanceBuyScreenController.SUBGROUPS[this.tab] || [];
    const backLabel = this.router.history.includes('configure') ? 'Back to Configure' : 'Back';

    const gridHtml = items.length === 0
      ? '<div class="ord-empty">No items match your filter.</div>'
      : items.map(it => it.type === 'upgrade'
          ? OrdnanceCards.buildUpgradeCard(game, it.spec, activeSpec)
          : OrdnanceCards.buildWeaponCard(game, it.spec, activeSpec)).join('');

    this.el.innerHTML = `
      <div class="ord-screen-shell">
        <header class="m3-screen-head" style="margin-bottom:0;">
          <div class="m3-head-text">
            <span class="m3-kicker">Procurement &middot; $${Math.max(0, game.budgetRemaining).toFixed(1)}M remaining</span>
            <h1 class="m3-headline">Buy Ordnance &amp; Systems</h1>
          </div>
          <div class="m3-head-actions">
            <div class="m3-connected-group" role="tablist">
              <button type="button" class="m3-seg-btn" data-ord-nav="aircraft">Aircraft</button>
              <button type="button" class="m3-seg-btn active" data-ord-nav="ordnance">Ordnance &amp; Systems</button>
            </div>
            <button type="button" class="m3-back-btn" id="ord-btn-back">&larr; ${backLabel}</button>
          </div>
        </header>

        <div class="ord-toolbar">
          <div class="ord-top-controls">
            <div class="m3-connected-group" role="tablist">
              <button type="button" class="m3-seg-btn ${this.tab === 'a2a' ? 'active' : ''}" data-ord-tab="a2a">Air-to-Air</button>
              <button type="button" class="m3-seg-btn ${this.tab === 'a2g' ? 'active' : ''}" data-ord-tab="a2g">Air-to-Ground</button>
              <button type="button" class="m3-seg-btn ${this.tab === 'guns' ? 'active' : ''}" data-ord-tab="guns">Gunpods</button>
              <button type="button" class="m3-seg-btn ${this.tab === 'utility' ? 'active' : ''}" data-ord-tab="utility">EW &amp; Pods</button>
              <button type="button" class="m3-seg-btn ${this.tab === 'upgrades' ? 'active' : ''}" data-ord-tab="upgrades">Systems</button>
            </div>
            <div class="ord-search-sort">
              <input type="text" id="ord-search" class="hud-search-input" placeholder="Search missiles, bombs, pods, systems..." value="${this.search.replace(/"/g, '&quot;')}" aria-label="Search ordnance">
              <div id="cdd-ord-sort"></div>
            </div>
          </div>
          <div class="airframe-filter-bar">
            ${subs.map(s => `<button type="button" class="cat-pill-btn ${this.sub === s.id ? 'active' : ''}" data-ord-sub="${s.id}">${s.label}</button>`).join('')}
          </div>
        </div>

        <div class="ord-grid-scroll"><div class="ord-grid">${gridHtml}</div></div>

        <footer class="ord-footer">
          <div class="ord-footer-stats">
            <span class="m3-chip round tertiary">In Storage: ${storedCount} (${storedValue.toFixed(1)}M)</span>
            <span class="m3-chip round ${game.budgetRemaining < 0 ? 'error' : 'primary'}">$${game.budgetRemaining.toFixed(1)}M left</span>
            ${activeSpec ? `<span class="modes-section-hint">Checking fit vs ${activeSpec.name}</span>` : ''}
          </div>
          <div class="ord-footer-btns">
            <button type="button" class="m3-btn-error m3-btn-sm" id="ord-btn-sell-all" ${storedCount > 0 ? '' : 'disabled'}>Sell All Unused</button>
            <button type="button" class="m3-btn-primary m3-btn-sm" id="ord-btn-done">Done &rarr; Back</button>
          </div>
        </footer>
      </div>`;

    this.bindEvents();
  }

  bindEvents() {
    const game = this.pm.game;
    const back = () => { this.router.back('configure'); if (typeof AudioSys !== 'undefined') AudioSys.playClick(); };
    document.getElementById('ord-btn-back').onclick = back;
    document.getElementById('ord-btn-done').onclick = back;

    this.el.querySelectorAll('[data-ord-nav]').forEach(b => {
      b.onclick = () => { if (b.dataset.ordNav !== 'ordnance') this.router.go(b.dataset.ordNav); };
    });
    this.el.querySelectorAll('[data-ord-tab]').forEach(b => {
      b.onclick = () => { this.tab = b.dataset.ordTab; this.sub = 'ALL'; this.render(); if (typeof AudioSys !== 'undefined') AudioSys.playClick(); };
    });
    this.el.querySelectorAll('[data-ord-sub]').forEach(b => {
      b.onclick = () => { this.sub = b.dataset.ordSub; this.render(); if (typeof AudioSys !== 'undefined') AudioSys.playClick(); };
    });

    const search = document.getElementById('ord-search');
    if (search) {
      let t = null;
      search.oninput = (e) => {
        clearTimeout(t);
        const v = e.target.value;
        t = setTimeout(() => {
          this.search = v;
          this.render();
          const n = document.getElementById('ord-search');
          if (n) { n.focus(); n.setSelectionRange(v.length, v.length); }
        }, 120);
      };
    }

    if (typeof CustomDropdown !== 'undefined') {
      CustomDropdown.setup('cdd-ord-sort', {
        label: 'SORT',
        value: this.sort,
        options: [
          { value: 'COST_ASC', text: 'Cost: Low to High' },
          { value: 'COST_DESC', text: 'Cost: High to Low' },
          { value: 'RANGE', text: 'Max Range' },
          { value: 'DAMAGE', text: 'Damage' },
          { value: 'OWNED', text: 'Stored First' }
        ],
        onChange: (v) => { this.sort = v; this.render(); }
      });
    }

    this.el.querySelectorAll('[data-ord-buy]').forEach(b => {
      b.onclick = () => {
        const [type, id, qtyStr] = b.dataset.ordBuy.split(':');
        const res = HangarStorage.buy(game, type, id, parseInt(qtyStr, 10));
        if (!res.ok) this.pm.showAlertModal('CANNOT BUY', res.reason);
        this.pm.updateUI();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
    this.el.querySelectorAll('[data-ord-sell]').forEach(b => {
      b.onclick = () => {
        const [type, id, qtyStr] = b.dataset.ordSell.split(':');
        HangarStorage.sell(game, type, id, parseInt(qtyStr, 10));
        this.pm.updateUI();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
    this.el.querySelectorAll('[data-ord-del]').forEach(b => {
      b.onclick = () => {
        const [type, id] = b.dataset.ordDel.split(':');
        HangarStorage.deleteAll(game, type, id);
        this.pm.updateUI();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });

    const sellAllBtn = document.getElementById('ord-btn-sell-all');
    if (sellAllBtn) {
      sellAllBtn.onclick = () => {
        const val = HangarStorage.getTotalValue(game);
        const cnt = HangarStorage.getTotalItems(game);
        this.pm.showConfirmModal('SELL UNUSED STORAGE', `Delete all ${cnt} unmounted items in storage and refund $${val.toFixed(1)}M?`, () => {
          HangarStorage.sellAllUnused(game);
          this.pm.updateUI();
        }, { confirmText: 'SELL ALL' });
      };
    }
  }
}

window.OrdnanceBuyScreenController = OrdnanceBuyScreenController;
