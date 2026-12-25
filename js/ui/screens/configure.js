/**
 * js/ui/screens/configure.js - Dedicated Aircraft Configure workbench with schematic, modules, and armory.
 */

class ConfigureScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-configure');
    this.mobView = 'loadout';
  }

  onEnter() {
    this.render();
    if (this.pm.shelf) this.pm.renderCatalog();
    if (this.pm.equipHandler && typeof this.pm.equipHandler.initDragAndDrop === 'function') {
      this.pm.equipHandler.initDragAndDrop();
    }
  }

  ensureArmoryHost() {
    if (document.getElementById('armory-catalog')) return;
    const armoryCol = this.el.querySelector('.cfg-armory-col');
    if (!armoryCol) return;

    armoryCol.innerHTML = `
      <div class="cfg-sec-head">
        <span class="cfg-sec-title">Ordnance &amp; Systems Armory</span>
        <button type="button" class="cfg-target-pill" id="cfg-target-pill">Target: Auto</button>
      </div>
      <div class="shelf-tabs" role="tablist">
        <button type="button" class="shelf-tab-btn ${this.pm.currentTab === 'a2a' ? 'active' : ''}" data-tab="a2a">Air-to-Air</button>
        <button type="button" class="shelf-tab-btn ${this.pm.currentTab === 'a2g' ? 'active' : ''}" data-tab="a2g">Air-to-Ground</button>
        <button type="button" class="shelf-tab-btn ${this.pm.currentTab === 'guns' ? 'active' : ''}" data-tab="guns">Guns</button>
        <button type="button" class="shelf-tab-btn ${this.pm.currentTab === 'utility' ? 'active' : ''}" data-tab="utility">EW &amp; Pods</button>
        <button type="button" class="shelf-tab-btn ${this.pm.currentTab === 'upgrades' ? 'active' : ''}" data-tab="upgrades">Systems</button>
      </div>
      <search class="catalog-search-row">
        <input type="text" id="armory-search-input" class="hud-search-input" placeholder="Search missiles, bombs, pods, or systems..." aria-label="Search armory" autocomplete="off">
        <button type="button" id="btn-armory-search-clear" class="catalog-search-clear hidden" title="Clear search" aria-label="Clear search"><img src="icons/close.svg" width="10" height="10" alt=""></button>
      </search>
      <div class="shelf-helper-bar"><span id="shelf-instructions">Select an item to equip it onto this aircraft.</span></div>
      <div id="armory-catalog" class="catalog-grid"></div>
    `;

    armoryCol.querySelectorAll('.shelf-tab-btn').forEach(btn => {
      btn.onclick = () => {
        armoryCol.querySelectorAll('.shelf-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.pm.currentTab = btn.dataset.tab;
        this.pm.renderCatalog();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });

    const pill = document.getElementById('cfg-target-pill');
    if (pill) {
      pill.onclick = () => {
        this.pm.targetEquipStation = null;
        this.syncTargetPill();
        this.renderLoadoutOnly();
        if (this.pm.shelf) this.pm.shelf.syncActiveAircraft();
      };
    }
  }

  syncTargetPill() {
    const pill = document.getElementById('cfg-target-pill');
    if (!pill) return;
    const t = this.pm.targetEquipStation;
    pill.textContent = t ? `Target: ${t} (clear)` : 'Target: Auto';
  }

  buildEmptyState() {
    this.el.innerHTML = `
      <div class="cfg-empty-box">
        <h1 class="m3-headline">No aircraft selected</h1>
        <p class="m3-subtitle">Add an aircraft to your squadron before configuring weapons, guns, pods, and modular systems.</p>
        <button type="button" class="m3-btn-primary" id="cfg-empty-buy">Buy Aircraft</button>
      </div>`;
    const btn = document.getElementById('cfg-empty-buy');
    if (btn) btn.onclick = () => this.router.go('aircraft');
  }

  render() {
    if (!this.el) return;
    const sq = this.pm.game.procurementSquadron || [];
    if (sq.length === 0) {
      this.buildEmptyState();
      return;
    }

    if (this.pm.activeBayIndex >= sq.length || this.pm.activeBayIndex < 0) {
      this.pm.activeBayIndex = 0;
    }
    if (this.pm.currentTab === 'airframes') this.pm.currentTab = 'a2a';

    // Preserve the mounted armory pane across loadout refreshes so scroll position and focus stay intact.
    if (!this.el.querySelector('.cfg-workspace')) {
      this.el.innerHTML = `
        <div class="cfg-shell">
          <div class="cfg-top-strip">
            <button type="button" class="m3-back-btn" id="cfg-btn-back">&larr; Squadron</button>
            <div class="cfg-switcher-scroll" id="cfg-switcher-scroll"></div>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="cfg-btn-buy">+ Buy</button>
          </div>
          <div class="m3-connected-group cfg-mob-switch">
            <button type="button" class="m3-seg-btn ${this.mobView === 'loadout' ? 'active' : ''}" data-cfg-mob="loadout">Loadout</button>
            <button type="button" class="m3-seg-btn ${this.mobView === 'armory' ? 'active' : ''}" data-cfg-mob="armory">Armory</button>
          </div>
          <div class="cfg-workspace" data-mob="${this.mobView}">
            <section class="cfg-loadout-col" id="squadron-list"></section>
            <section class="cfg-armory-col"></section>
          </div>
        </div>`;

      document.getElementById('cfg-btn-back').onclick = () => this.router.go('squadron');
      document.getElementById('cfg-btn-buy').onclick = () => this.router.go('aircraft');
      this.el.querySelectorAll('[data-cfg-mob]').forEach(btn => {
        btn.onclick = () => {
          this.mobView = btn.dataset.cfgMob;
          this.el.querySelector('.cfg-workspace').dataset.mob = this.mobView;
          this.el.querySelectorAll('[data-cfg-mob]').forEach(b => b.classList.toggle('active', b.dataset.cfgMob === this.mobView));
        };
      });
    }

    if (this.pm.shelf && typeof this.pm.shelf.initSearchBar === 'function') {
      this.pm.shelf.initSearchBar();
    }
    this.ensureArmoryHost();
    this.syncTargetPill();
    this.renderSwitcher();
    this.renderLoadoutOnly();
  }

  renderSwitcher() {
    const strip = document.getElementById('cfg-switcher-scroll');
    if (!strip) return;
    const sq = this.pm.game.procurementSquadron || [];
    const acMap = window.AIRCRAFT_CATALOG || {};
    strip.innerHTML = sq.map((it, idx) => {
      const s = acMap[it.specId];
      if (!s) return '';
      const active = idx === this.pm.activeBayIndex;
      return `<button type="button" class="cfg-ac-pill ${active ? 'active' : ''}" data-cfg-idx="${idx}">#${idx + 1} ${it.callsign || 'Pilot'} &middot; ${s.name}${it.isLead ? ' ★' : ''}</button>`;
    }).join('');
    strip.querySelectorAll('[data-cfg-idx]').forEach(btn => {
      btn.onclick = () => {
        this.pm.activeBayIndex = parseInt(btn.dataset.cfgIdx, 10);
        this.pm.targetEquipStation = null;
        this.syncTargetPill();
        this.renderSwitcher();
        this.renderLoadoutOnly();
        if (this.pm.shelf) this.pm.shelf.syncActiveAircraft();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
  }

  renderLoadoutOnly() {
    const host = document.getElementById('squadron-list');
    if (!host) return;
    const sq = this.pm.game.procurementSquadron || [];
    const sIdx = this.pm.activeBayIndex;
    const item = sq[sIdx];
    if (!item || typeof RosterCardBuilder === 'undefined') {
      this.render();
      return;
    }
    const spec = window.AIRCRAFT_CATALOG[item.specId];
    if (!spec) return;
    const metrics = LoadoutMetrics.calculate(spec, item.weapons || [], item.upgrades || [], item.chosenGunId, item.isLead);
    const schematicHtml = window.AirframeSchematic ? window.AirframeSchematic.renderLoadoutWidget(spec, metrics, this.pm.targetEquipStation) : '';
    const card = RosterCardBuilder.build(this.pm, item, sIdx);
    if (card) {
      card.classList.remove('collapsed');
      const wrap = document.createElement('div');
      wrap.style.display = 'flex';
      wrap.style.flexDirection = 'column';
      wrap.style.gap = '12px';
      wrap.innerHTML = schematicHtml;
      wrap.querySelectorAll('[data-target-station]').forEach(btn => {
        btn.onclick = () => {
          const st = btn.getAttribute('data-target-station');
          this.pm.targetEquipStation = (this.pm.targetEquipStation === st) ? null : st;
          this.syncTargetPill();
          this.renderLoadoutOnly();
          if (this.pm.shelf) this.pm.shelf.syncActiveAircraft();
          if (this.mobView === 'loadout' && window.innerWidth < 900) {
            this.mobView = 'armory';
            this.el.querySelector('.cfg-workspace').dataset.mob = 'armory';
            this.el.querySelectorAll('[data-cfg-mob]').forEach(b => b.classList.toggle('active', b.dataset.cfgMob === 'armory'));
          }
          if (typeof AudioSys !== 'undefined') AudioSys.playClick();
        };
      });
      wrap.appendChild(card);
      host.replaceChildren(wrap);
    }
  }
}

window.ConfigureScreenController = ConfigureScreenController;
