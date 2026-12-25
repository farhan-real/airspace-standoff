/**
 * js/ui/screens/aircraft.js - Buy Aircraft screen with filterable catalog left and spotlight right.
 */

class AircraftBuyScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-aircraft');
    this.category = 'ALL';
    const savedSort = (() => { try { return localStorage.getItem('AIRSPACE_STANDOFF_BUY_SORT'); } catch (_) { return null; } })();
    const validSorts = ['COST_ASC', 'COST_DESC', 'SPEED', 'AGILITY', 'RADAR', 'RCS', 'ARMOR', 'SLOTS'];
    this.sort = validSorts.includes(savedSort) ? savedSort : 'COST_ASC';
    this.search = '';
    this.selectedId = null;
    this.rightTab = 'selected';
    this.mobView = 'catalog';
    this._lastRenderKey = null;
  }

  getRenderKey() {
    const g = this.pm.game;
    const sq = g.procurementSquadron || [];
    const sig = sq.map(it => it ? `${it.specId}:${(it.weapons || []).length}:${(it.upgrades || []).length}:${it.isLead ? 1 : 0}` : '').join(';');
    return `${this.category}|${this.sort}|${this.search}|${this.selectedId || ''}|${this.rightTab}|${this.mobView}|${g.budgetRemaining.toFixed(1)}|${this.pm.activeBayIndex}|${sig}`;
  }

  onEnter() {
    if (!this.selectedId) {
      const sq = this.pm.game.procurementSquadron || [];
      const active = sq[this.pm.activeBayIndex] || sq[0];
      if (active && window.AIRCRAFT_CATALOG[active.specId]) {
        this.selectedId = active.specId;
      } else {
        this.selectedId = Object.keys(window.AIRCRAFT_CATALOG || {})[0] || null;
      }
    }
    const key = this.getRenderKey();
    if (this._lastRenderKey === key && this.el && this.el.firstElementChild) return false;
    this.render();
    return true;
  }

  getFilteredList() {
    const all = Object.values(window.AIRCRAFT_CATALOG || {});
    let list = this.category === 'ALL' ? all : all.filter(a => a && a.category === this.category);
    const q = this.search.trim().toLowerCase();
    if (q) {
      list = list.filter(a => a && `${a.name} ${a.role} ${a.category} ${a.id} ${a.badge || ''} ${a.radarType} ${a.desc}`.toLowerCase().includes(q));
    }
    const sorters = {
      DEFAULT: () => 0,
      COST_ASC: (a, b) => a.cost - b.cost,
      COST_DESC: (a, b) => b.cost - a.cost,
      SPEED: (a, b) => b.S_0 - a.S_0,
      AGILITY: (a, b) => b.AGI_0 - a.AGI_0,
      RADAR: (a, b) => b.R_0 - a.R_0,
      RCS: (a, b) => a.sigma_0 - b.sigma_0,
      ARMOR: (a, b) => b.hp - a.hp,
      SLOTS: (a, b) => (b.totalSlots || 0) - (a.totalSlots || 0)
    };
    return [...list].sort(sorters[this.sort] || sorters.DEFAULT);
  }

  _buildGridHtml(list) {
    return window.AircraftSpotlight ? AircraftSpotlight.buildCatalogGrid(this, list) : '';
  }

  _renderGridOnly() {
    const grid = this.el && this.el.querySelector('.buy-grid');
    if (!grid) { this.render(); return; }
    const list = this.getFilteredList();
    grid.innerHTML = this._buildGridHtml(list);
    const mobCat = this.el.querySelector('[data-buy-mob="catalog"]');
    if (mobCat) mobCat.textContent = `Catalog (${list.length})`;
    const scroll = this.el.querySelector('.buy-grid-scroll');
    if (scroll) scroll.scrollTop = 0;
    this._bindCardPicks(grid);
    this._lastRenderKey = this.getRenderKey();
  }

  _bindCardPicks(root) {
    root.querySelectorAll('[data-pick-ac]').forEach(b => {
      b.onclick = () => {
        const nextId = b.dataset.pickAc;
        const prevBtn = this.el.querySelector('.buy-card.selected');
        if (prevBtn) prevBtn.classList.remove('selected');
        b.classList.add('selected');
        this.selectedId = nextId;
        this.rightTab = 'selected';
        if (window.innerWidth < 900) this._setMobView('detail');
        this._renderSpotlightOnly();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
  }

  render() {
    if (!this.el) return;
    this._lastRenderKey = this.getRenderKey();
    const cats = ['ALL', 'STEALTH', 'SUPERIORITY', 'MULTIROLE', 'STRIKE', 'EW', 'DRONES', 'EXPERIMENTAL'];
    const list = this.getFilteredList();
    const game = this.pm.game;
    const cardsHtml = this._buildGridHtml(list);

    const rightHtml = window.AircraftSpotlight ? window.AircraftSpotlight.render(this) : '';

    this.el.innerHTML = `
      <div class="buy-screen-shell">
        <header class="m3-screen-head" style="margin-bottom:4px;">
          <div class="m3-head-text">
            <span class="m3-kicker">Procurement &middot; $${game.budgetRemaining.toFixed(1)}M remaining</span>
            <h1 class="m3-headline">Buy Aircraft</h1>
          </div>
          <div class="m3-head-actions">
            <div class="m3-connected-group" role="tablist">
              <button type="button" class="m3-seg-btn active" data-ac-nav="aircraft">Aircraft</button>
              <button type="button" class="m3-seg-btn" data-ac-nav="ordnance">Ordnance &amp; Systems</button>
            </div>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="buy-btn-acpresets">Presets</button>
            <button type="button" class="m3-back-btn" id="buy-btn-back">&larr; Back</button>
          </div>
        </header>

        <div class="m3-connected-group buy-mob-switch">
          <button type="button" class="m3-seg-btn ${this.mobView === 'catalog' ? 'active' : ''}" data-buy-mob="catalog">Catalog (${list.length})</button>
          <button type="button" class="m3-seg-btn ${this.mobView === 'detail' ? 'active' : ''}" data-buy-mob="detail">Selected &amp; Current</button>
        </div>

        <div class="buy-workspace" data-mob="${this.mobView}">
          <section class="buy-catalog-col">
            <div class="buy-controls-row">
              <div class="buy-search-wrap">
                <input type="text" id="buy-search-input" class="hud-search-input" placeholder="Search aircraft, radar, or role..." value="${this.search.replace(/"/g, '&quot;')}" aria-label="Search aircraft">
              </div>
              <div id="cdd-buy-sort"></div>
            </div>
            <div class="buy-filter-strip">
              <div class="m3-connected-group">
                ${cats.map(c => `<button type="button" class="m3-seg-btn ${this.category === c ? 'active' : ''}" data-buy-cat="${c}">${c === 'ALL' ? 'All' : c.charAt(0) + c.slice(1).toLowerCase()}</button>`).join('')}
              </div>
            </div>
            <div class="buy-grid-scroll"><div class="buy-grid">${cardsHtml}</div></div>
          </section>

          <aside class="buy-right-col" aria-label="Selected aircraft details and current squadron">
            ${rightHtml}
          </aside>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  _renderSpotlightOnly() {
    const col = this.el && this.el.querySelector('.buy-right-col');
    if (!col || !window.AircraftSpotlight) return;
    col.innerHTML = AircraftSpotlight.render(this);
    this._bindSpotlightEvents(col);
    this._lastRenderKey = this.getRenderKey();
  }

  _bindSpotlightEvents(root) {
    root.querySelectorAll('[data-right-tab]').forEach(b => {
      b.onclick = () => { this.rightTab = b.dataset.rightTab; this._renderSpotlightOnly(); };
    });
    root.querySelectorAll('[data-buy-open-cfg]').forEach(b => {
      b.onclick = () => this.pm.openConfigureScreen(parseInt(b.dataset.buyOpenCfg, 10));
    });
    const addBtn = root.querySelector('#buy-btn-add');
    if (addBtn) {
      addBtn.onclick = () => {
        if (!this.selectedId) return;
        this.pm.addAirframe(this.selectedId);
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    }
    const specsBtn = root.querySelector('#buy-btn-specs');
    if (specsBtn && this.selectedId) {
      specsBtn.onclick = () => this.pm.specs.openInspectModal('airframe', this.selectedId);
    }
  }

  _setMobView(view) {
    this.mobView = view;
    const ws = this.el && this.el.querySelector('.buy-workspace');
    if (ws) ws.dataset.mob = view;
    this.el.querySelectorAll('[data-buy-mob]').forEach(b => b.classList.toggle('active', b.dataset.buyMob === view));
    this._lastRenderKey = this.getRenderKey();
  }

  bindEvents() {
    const search = document.getElementById('buy-search-input');
    if (search) {
      let timer = null;
      search.oninput = (e) => {
        clearTimeout(timer);
        const val = e.target.value;
        timer = setTimeout(() => { this.search = val; this._renderGridOnly(); }, 120);
      };
    }

    if (typeof CustomDropdown !== 'undefined') {
      CustomDropdown.setup('cdd-buy-sort', {
        label: 'SORT',
        value: this.sort,
        options: [
          { value: 'COST_ASC', text: 'Cost: Low to High' },
          { value: 'COST_DESC', text: 'Cost: High to Low' },
          { value: 'SPEED', text: 'Speed' },
          { value: 'AGILITY', text: 'Agility' },
          { value: 'RADAR', text: 'Radar Range' },
          { value: 'RCS', text: 'Stealth (RCS)' },
          { value: 'ARMOR', text: 'Armor HP' },
          { value: 'SLOTS', text: 'Hardpoint Slots' }
        ],
        onChange: (val) => { this.sort = val; try { localStorage.setItem('AIRSPACE_STANDOFF_BUY_SORT', val); } catch (_) {} this._renderGridOnly(); }
      });
    }

    this.el.querySelectorAll('[data-buy-cat]').forEach(b => {
      b.onclick = () => {
        this.category = b.dataset.buyCat;
        this.el.querySelectorAll('[data-buy-cat]').forEach(p => p.classList.toggle('active', p === b));
        this._renderGridOnly();
      };
    });
    this.el.querySelectorAll('[data-buy-mob]').forEach(b => {
      b.onclick = () => this._setMobView(b.dataset.buyMob);
    });
    const grid = this.el.querySelector('.buy-grid');
    if (grid) this._bindCardPicks(grid);

    const rightCol = this.el.querySelector('.buy-right-col');
    if (rightCol) this._bindSpotlightEvents(rightCol);
    this.el.querySelectorAll('[data-ac-nav]').forEach(b => {
      b.onclick = () => { if (b.dataset.acNav === 'ordnance') this.pm.openOrdnanceScreen('a2a'); };
    });
    const backBtn = document.getElementById('buy-btn-back');
    if (backBtn) backBtn.onclick = () => this.router.back('squadron');
    const acpBtn = document.getElementById('buy-btn-acpresets');
    if (acpBtn) acpBtn.onclick = () => this.router.go('acpresets');
  }
}

window.AircraftBuyScreenController = AircraftBuyScreenController;
