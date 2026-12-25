/**
 * js/ui/screens/aircraft.js - Buy Aircraft screen with filterable catalog left and spotlight right.
 */

class AircraftBuyScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-aircraft');
    this.category = 'ALL';
    this.sort = 'COST_ASC';
    this.search = '';
    this.selectedId = null;
    this.rightTab = 'selected';
    this.mobView = 'catalog';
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
    this.render();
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

  render() {
    if (!this.el) return;
    const cats = ['ALL', 'STEALTH', 'SUPERIORITY', 'MULTIROLE', 'STRIKE', 'EW', 'DRONES', 'EXPERIMENTAL'];
    const list = this.getFilteredList();
    const game = this.pm.game;
    const sq = game.procurementSquadron || [];

    const cardsHtml = list.length === 0
      ? '<p class="buy-spot-desc" style="grid-column:1/-1;padding:24px;">No aircraft match your filter.</p>'
      : list.map(spec => {
          const isSel = spec.id === this.selectedId;
          const rate = StatEvaluator.rate;
          const owned = sq.filter(it => it && it.specId === spec.id).length;
          const slotStr = `${spec.internalSlots ? `${spec.internalSlots}I ` : ''}${spec.externalSlots ? `${spec.externalSlots}E` : ''}${spec.hasCenterline ? ' +C' : ''}`;
          return `
            <button type="button" class="buy-card ${isSel ? 'selected' : ''}" data-pick-ac="${spec.id}">
              <div class="buy-card-top">
                <div class="buy-card-name">${spec.name}</div>
                <span class="buy-card-cost ${isSel ? '' : rate('cost_airframe', spec.cost).colorClass}">$${spec.cost.toFixed(1)}M</span>
              </div>
              <div class="buy-card-role">${spec.role}</div>
              <div class="buy-card-stats">
                <div class="buy-card-stat"><span>MACH</span><b class="${isSel ? '' : rate('speed', spec.S_0).colorClass}">${spec.S_0.toFixed(2)}</b></div>
                <div class="buy-card-stat"><span>AGI</span><b class="${isSel ? '' : rate('agility', spec.AGI_0).colorClass}">${spec.AGI_0.toFixed(2)}</b></div>
                <div class="buy-card-stat"><span>RADAR</span><b class="${isSel ? '' : rate('radar_range', spec.R_0).colorClass}">${spec.R_0}km</b></div>
                <div class="buy-card-stat"><span>RCS</span><b class="${isSel ? '' : rate('rcs', spec.sigma_0).colorClass}">${spec.sigma_0}m&sup2;</b></div>
              </div>
              <div class="buy-card-foot">
                <span class="m3-chip cat-${spec.category.toLowerCase()}">${spec.category}</span>
                <span class="modes-section-hint">${slotStr} &middot; <b class="${isSel ? '' : rate('hp', spec.hp).colorClass}">${spec.hp}HP</b>${owned > 0 ? ` &middot; ${owned} owned` : ''}</span>
              </div>
            </button>`;
        }).join('');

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

  bindEvents() {
    const search = document.getElementById('buy-search-input');
    if (search) {
      let timer = null;
      search.oninput = (e) => {
        clearTimeout(timer);
        const val = e.target.value;
        timer = setTimeout(() => {
          this.search = val;
          this.render();
          const next = document.getElementById('buy-search-input');
          if (next) { next.focus(); next.setSelectionRange(val.length, val.length); }
        }, 120);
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
        onChange: (val) => { this.sort = val; this.render(); }
      });
    }

    this.el.querySelectorAll('[data-buy-cat]').forEach(b => {
      b.onclick = () => { this.category = b.dataset.buyCat; this.render(); };
    });
    this.el.querySelectorAll('[data-buy-mob]').forEach(b => {
      b.onclick = () => { this.mobView = b.dataset.buyMob; this.render(); };
    });
    this.el.querySelectorAll('[data-right-tab]').forEach(b => {
      b.onclick = () => { this.rightTab = b.dataset.rightTab; this.render(); };
    });
    this.el.querySelectorAll('[data-pick-ac]').forEach(b => {
      b.onclick = () => {
        this.selectedId = b.dataset.pickAc;
        this.rightTab = 'selected';
        if (window.innerWidth < 900) this.mobView = 'detail';
        this.render();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
    this.el.querySelectorAll('[data-buy-open-cfg]').forEach(b => {
      b.onclick = () => this.pm.openConfigureScreen(parseInt(b.dataset.buyOpenCfg, 10));
    });

    const addBtn = document.getElementById('buy-btn-add');
    if (addBtn) {
      addBtn.onclick = () => {
        if (!this.selectedId) return;
        this.pm.addAirframe(this.selectedId);
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    }
    const specsBtn = document.getElementById('buy-btn-specs');
    if (specsBtn && this.selectedId) {
      specsBtn.onclick = () => this.pm.specs.openInspectModal('airframe', this.selectedId);
    }
    const pinBtn = document.getElementById('buy-pin-current');
    if (pinBtn) pinBtn.onclick = () => this.pm.openConfigureScreen(this.pm.activeBayIndex || 0);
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
