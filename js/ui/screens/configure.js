/**
 * js/ui/screens/configure.js - Wide Aircraft Configure workbench + compact Stored Inventory pane.
 */

class ConfigureScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-configure');
    this.mobView = 'loadout';
    this.storedTab = 'all';
    this.storedSearch = '';
    this._lastRenderKey = null;
  }

  getRenderKey() {
    const g = this.pm.game;
    const sq = g.procurementSquadron || [];
    const sig = sq.map(it => it ? `${it.specId}:${it.callsign || ''}:${it.isLead ? 1 : 0}:${it.chosenGunId || ''}:${(it.weapons || []).map(w => typeof w === 'string' ? w : (w.id || w.weaponId || '')).join(',')}:${(it.upgrades || []).join(',')}` : '').join(';');
    const st = g.procurementStorage ? JSON.stringify(g.procurementStorage) : '';
    return `${this.pm.activeBayIndex}|${this.mobView}|${this.pm.targetEquipStation || ''}|${this.storedTab}|${this.storedSearch}|${g.budgetRemaining.toFixed(1)}|${sig}|${st}`;
  }

  onEnter() {
    const key = this.getRenderKey();
    if (this._lastRenderKey === key && this.el && this.el.firstElementChild) return false;
    this.render();
    return true;
  }

  setMobView(view) {
    this.mobView = view;
    const ws = this.el && this.el.querySelector('.cfg-workspace');
    if (ws) ws.dataset.mob = view;
    if (this.el) {
      this.el.querySelectorAll('[data-cfg-mob]').forEach(b => b.classList.toggle('active', b.dataset.cfgMob === view));
    }
  }

  syncTargetPill() {
    const pill = document.getElementById('cfg-target-pill');
    if (!pill) return;
    const t = this.pm.targetEquipStation;
    pill.textContent = t ? `Bay: ${t} (clear)` : 'Bay: Auto';
    pill.classList.toggle('targeted', Boolean(t));
  }

  buildEmptyState() {
    this.el.innerHTML = `
      <div class="cfg-empty-box">
        <h1 class="m3-headline">No aircraft selected</h1>
        <p class="m3-subtitle">Add an aircraft to your squadron before configuring weapons, guns, pods, and systems.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="m3-btn-primary" id="cfg-empty-buy">Buy Aircraft</button>
          <button type="button" class="m3-btn-tonal" id="cfg-empty-ord">Buy Ordnance</button>
        </div>
      </div>`;
    document.getElementById('cfg-empty-buy').onclick = () => this.router.go('aircraft');
    document.getElementById('cfg-empty-ord').onclick = () => this.pm.openOrdnanceScreen('a2a');
  }

  render() {
    if (!this.el) return;
    this._lastRenderKey = this.getRenderKey();
    const sq = this.pm.game.procurementSquadron || [];
    if (sq.length === 0) {
      this.buildEmptyState();
      return;
    }
    if (this.pm.activeBayIndex >= sq.length || this.pm.activeBayIndex < 0) {
      this.pm.activeBayIndex = 0;
    }

    if (!this.el.querySelector('.cfg-workspace')) {
      this.el.innerHTML = `
        <div class="cfg-shell">
          <div class="cfg-top-strip">
            <button type="button" class="m3-back-btn" id="cfg-btn-back">&larr; Squadron</button>
            <div class="cfg-switcher-scroll" id="cfg-switcher-scroll"></div>
            <button type="button" class="cfg-target-pill" id="cfg-target-pill">Bay: Auto</button>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="cfg-btn-buy-ac">+ Aircraft</button>
          </div>
          <div class="m3-connected-group cfg-mob-switch">
            <button type="button" class="m3-seg-btn ${this.mobView === 'loadout' ? 'active' : ''}" data-cfg-mob="loadout">Aircraft</button>
            <button type="button" class="m3-seg-btn ${this.mobView === 'stored' ? 'active' : ''}" data-cfg-mob="stored" id="cfg-mob-stored-btn">Stored</button>
          </div>
          <div class="cfg-workspace" data-mob="${this.mobView}">
            <section class="cfg-loadout-col" id="squadron-list"></section>
            <aside class="cfg-stored-col" id="cfg-stored-host"></aside>
          </div>
        </div>`;

      document.getElementById('cfg-btn-back').onclick = () => this.router.go('squadron');
      document.getElementById('cfg-btn-buy-ac').onclick = () => this.router.go('aircraft');
      document.getElementById('cfg-target-pill').onclick = () => {
        this.pm.targetEquipStation = null;
        this.syncTargetPill();
        this.renderLoadoutOnly();
        this.renderStoredPane();
      };
      this.el.querySelectorAll('[data-cfg-mob]').forEach(btn => {
        btn.onclick = () => this.setMobView(btn.dataset.cfgMob);
      });
    }

    this.syncTargetPill();
    this.renderSwitcher();
    this.renderLoadoutOnly();
    this.renderStoredPane();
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
        this.renderStoredPane();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
  }

  renderLoadoutOnly() {
    const host = document.getElementById('squadron-list');
    if (!host) return;
    const sq = this.pm.game.procurementSquadron || [];
    const item = sq[this.pm.activeBayIndex];
    if (!item || !window.ConfigureAircraftPanel) {
      this.render();
      return;
    }
    const panel = ConfigureAircraftPanel.build(this.pm, this, item, this.pm.activeBayIndex);
    host.replaceChildren(panel);
    if (typeof panel._initGunDropdown === 'function') panel._initGunDropdown();
  }

  renderStoredPane() {
    const host = document.getElementById('cfg-stored-host');
    const mobBtn = document.getElementById('cfg-mob-stored-btn');
    if (mobBtn) mobBtn.textContent = `Stored (${HangarStorage.getTotalItems(this.pm.game)})`;
    if (host && window.StoredInventoryPane) {
      StoredInventoryPane.render(host, this.pm, this);
    }
  }
}

window.ConfigureScreenController = ConfigureScreenController;
