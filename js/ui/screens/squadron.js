/**
 * js/ui/screens/squadron.js - Spacious Squadron Overview screen with budget, role mix, and roster cards.
 */

class SquadronScreenController {
  static ROLE_COLORS = {
    STEALTH: 'var(--md-cat-stealth)',
    SUPERIORITY: 'var(--md-cat-superiority)',
    MULTIROLE: 'var(--md-cat-multirole)',
    STRIKE: 'var(--md-cat-strike)',
    EW: 'var(--md-cat-ew)',
    DRONES: 'var(--md-cat-drones)',
    EXPERIMENTAL: 'var(--md-cat-experimental)'
  };

  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-squadron');
  }

  onEnter() {
    this.render();
  }

  render() {
    if (!this.el) return;
    const game = this.pm.game;
    const squadron = game.procurementSquadron || [];
    const acMap = window.AIRCRAFT_CATALOG || {};
    const wpnMap = window.WEAPONS_CATALOG || {};
    const upgMap = window.UPGRADES_CATALOG || {};

    let spent = 0;
    const roleCounts = {};
    squadron.forEach(item => {
      if (!item) return;
      const spec = acMap[item.specId];
      if (!spec) return;
      spent += Number(spec.cost || 0);
      roleCounts[spec.category] = (roleCounts[spec.category] || 0) + 1;
      (item.weapons || []).forEach(w => {
        const id = typeof w === 'object' && w ? (w.id || w.specId) : w;
        if (wpnMap[id]) spent += Number(wpnMap[id].cost || 0);
      });
      (item.upgrades || []).forEach(u => {
        const id = typeof u === 'object' && u ? (u.id || u.specId) : u;
        if (upgMap[id]) spent += Number(upgMap[id].cost || 0);
      });
    });

    const budgetMax = game.budgetMax;
    const maxUnits = game.getMaxSquadronSize();
    const isOver = spent > budgetMax;
    const isOverCap = squadron.length > maxUnits;
    const rem = Math.abs(budgetMax - spent);
    const pct = Math.min(100, Math.round((spent / Math.max(1, budgetMax)) * 100));
    game.budgetRemaining = budgetMax - spent;

    const mixEntries = Object.entries(roleCounts);
    const mixBarHtml = mixEntries.length > 0
      ? mixEntries.map(([cat, count]) => `<div class="role-mix-seg" style="width:${(count / squadron.length) * 100}%;background:${SquadronScreenController.ROLE_COLORS[cat] || 'var(--md-secondary)'};" title="${cat}: ${count}"></div>`).join('')
      : '';
    const mixLegendHtml = mixEntries.length > 0
      ? mixEntries.map(([cat, count]) => `<span class="role-legend-item"><i class="role-legend-dot" style="background:${SquadronScreenController.ROLE_COLORS[cat] || 'var(--md-secondary)'};"></i>${cat} ${count}</span>`).join('')
      : '<span class="role-legend-item">No aircraft assigned yet</span>';

    const editorRandom = window.MissionEditor && window.MissionEditor.canProvideRandomSquadron(game);
    const canScramble = editorRandom || (squadron.length > 0 && !isOverCap && !isOver);
    const scrambleLabel = editorRandom ? 'Launch Sortie (Editor)'
      : (canScramble ? 'Launch Sortie'
        : (squadron.length === 0 ? 'Add Aircraft First'
          : (isOverCap ? 'Squadron Limit Exceeded' : 'Budget Exceeded')));

    const cardsHtml = squadron.length === 0
      ? `<div class="squad-empty-card">
           <h2 class="modes-section-title">No aircraft in squadron</h2>
           <p class="m3-subtitle">Browse aircraft to build a custom wing or load a preset squadron.</p>
           <div class="squad-actions-group">
             <button type="button" class="m3-btn-primary" id="sq-empty-buy">Buy Aircraft</button>
             <button type="button" class="m3-btn-tonal" id="sq-empty-presets">Squadron Presets</button>
           </div>
         </div>`
      : squadron.map((item, sIdx) => {
          const spec = acMap[item.specId];
          if (!spec) return '';
          const metrics = LoadoutMetrics.calculate(spec, item.weapons || [], item.upgrades || [], item.chosenGunId, item.isLead);
          const counts = new Map();
          (item.weapons || []).forEach(w => {
            const id = typeof w === 'object' && w ? (w.id || w.specId) : w;
            const obj = wpnMap[id];
            const lbl = obj ? (obj.shortName || obj.name || id) : id;
            counts.set(lbl, (counts.get(lbl) || 0) + 1);
          });
          const wpnChips = Array.from(counts.entries()).slice(0, 6).map(([lbl, cnt]) => `<span class="sq-ov-wpn">${lbl}${cnt > 1 ? ` &times;${cnt}` : ''}</span>`).join('') || '<span class="modes-section-hint">No weapons mounted</span>';
          const catClass = `cat-${(spec.category || 'multirole').toLowerCase()}`;
          const match = (typeof PresetMatcher !== 'undefined') ? PresetMatcher.match(item.specId, item.weapons || [], item.chosenGunId, item.upgrades || [], this.pm.customLoadouts) : null;

          return `
            <article class="sq-overview-card ${item.isLead ? 'is-lead' : ''}">
              <div class="sq-ov-top">
                <div class="sq-ov-id">
                  <div class="sq-ov-kicker">
                    <span class="sq-ov-num">#${sIdx + 1}</span>
                    <span class="m3-chip ${catClass}">${spec.category}</span>
                    ${item.isLead ? '<span class="m3-chip tertiary round">Lead</span>' : ''}
                    <span class="m3-chip round">${item.callsign || `Viper ${sIdx + 1}`}</span>
                  </div>
                  <div class="sq-ov-name">${spec.name}</div>
                  ${match ? `<span class="modes-section-hint">${match.type === 'exact' ? 'Preset:' : 'Modified:'} ${match.name}</span>` : ''}
                </div>
                <span class="sq-ov-cost">$${metrics.totalCost.toFixed(1)}M</span>
              </div>
              <div class="sq-ov-stats">
                <div class="sq-ov-stat"><span>Speed</span><b>M ${metrics.loadedSpeed.toFixed(2)}</b></div>
                <div class="sq-ov-stat"><span>RCS</span><b>${metrics.formatRcs(metrics.loadedRcs)} m&sup2;</b></div>
                <div class="sq-ov-stat"><span>Hull</span><b>${metrics.loadedHp} HP</b></div>
                <div class="sq-ov-stat"><span>Load</span><b style="color:${metrics.weightColor};">${metrics.wrPercent}%</b></div>
              </div>
              <div class="sq-ov-weapons">${wpnChips}</div>
              <div class="sq-ov-actions">
                <button type="button" class="m3-btn-primary m3-btn-sm" data-sq-cfg="${sIdx}">Configure</button>
                <button type="button" class="m3-btn-tonal neutral m3-btn-sm" data-sq-lead="${sIdx}" ${item.isLead ? 'disabled' : ''}>Set Lead</button>
                <button type="button" class="m3-btn-tonal neutral m3-btn-sm" data-sq-clone="${sIdx}">Clone</button>
                <button type="button" class="m3-btn-error m3-btn-sm" data-sq-rm="${sIdx}">Remove</button>
              </div>
            </article>`;
        }).join('');

    this.el.innerHTML = `
      <div class="squadron-shell">
        <header class="m3-screen-head">
          <div class="m3-head-text">
            <span class="m3-kicker">Hangar Roster</span>
            <h1 class="m3-headline">${game.squadronName || '7th Tactical Squadron'}</h1>
            <p class="m3-subtitle">Review your wing composition, check budget limits, and open any aircraft to mount missiles, guns, pods, and systems.</p>
          </div>
          <div class="m3-head-actions">
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="sq-btn-rename">Rename Unit</button>
            <button type="button" class="m3-btn-primary" id="sq-btn-buy">Buy Aircraft</button>
          </div>
        </header>

        <section class="squad-overview-band">
          <div class="squad-metric-panel">
            <div class="squad-budget-row">
              <div class="squad-budget-big" id="budget-counter">
                <span class="spent ${isOver ? 'over' : ''}">$${spent.toFixed(1)}M</span>
                <span class="cap">/ $${budgetMax.toFixed(0)}M</span>
              </div>
              <span class="squad-rem-pill ${isOver ? 'over' : ''}">${isOver ? `$${rem.toFixed(1)}M OVER` : `$${rem.toFixed(1)}M LEFT`}</span>
            </div>
            <div class="m3-meter"><div class="m3-meter-fill ${isOver ? 'error' : ''}" style="width:${pct}%;"></div></div>
            <span id="proc-budget-subtext" class="modes-section-hint">Allocation: $${budgetMax.toFixed(0)}M credits &middot; ${squadron.length} / ${maxUnits} aircraft assigned</span>
          </div>
          <div class="squad-metric-panel">
            <div class="squad-budget-row">
              <span class="home-stat-label">Fleet Role Mix</span>
              <span class="m3-chip round ${isOverCap ? 'error' : 'secondary'}" id="fleet-count">${squadron.length} / ${maxUnits} Aircraft</span>
            </div>
            <div class="role-mix-bar">${mixBarHtml}</div>
            <div class="role-mix-legend">${mixLegendHtml}</div>
          </div>
        </section>

        <div class="squad-actions-strip">
          <div class="squad-actions-group">
            <button type="button" class="m3-btn-tonal m3-btn-sm" id="btn-open-aircraft-presets">Aircraft Presets</button>
            <button type="button" class="m3-btn-tonal m3-btn-sm" id="btn-open-squadron-presets">Squadron Presets</button>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="btn-save-squadron-preset">Save Squadron</button>
          </div>
          <div class="squad-actions-group">
            <button type="button" class="m3-btn-text" id="sq-btn-mission">Mission Setup</button>
            <button type="button" class="m3-btn-error m3-btn-sm" id="btn-clear-squadron" ${squadron.length === 0 ? 'disabled' : ''}>Clear All</button>
          </div>
        </div>

        <section class="squad-cards-grid">${cardsHtml}</section>

        <footer class="squad-launch-dock">
          <div class="squad-launch-meta">
            <span class="home-stat-label">Ready Status</span>
            <span id="roster-quick-stat" class="modes-section-hint">${squadron.length} / ${maxUnits} aircraft assigned &middot; ${isOver ? 'Over budget' : (squadron.length === 0 ? 'Add at least 1 aircraft' : 'Ready to launch')}</span>
          </div>
          <div class="squad-launch-btns">
            <button type="button" class="m3-btn-tonal amber" id="btn-proc-load" disabled>Resume Saved Sortie</button>
            <button type="button" class="m3-btn-primary large" id="btn-scramble" ${canScramble ? '' : 'disabled'}>${scrambleLabel}</button>
          </div>
        </footer>
      </div>
    `;

    this.bindEvents();
    if (typeof SaveGameManager !== 'undefined') SaveGameManager.updateHangarLoadButton();
    if (window.ScreenShell) window.ScreenShell.syncBadge(squadron.length);
  }

  bindEvents() {
    const bind = (id, fn) => {
      const node = document.getElementById(id);
      if (node) node.onclick = fn;
    };
    bind('sq-btn-buy', () => this.router.go('aircraft'));
    bind('sq-empty-buy', () => this.router.go('aircraft'));
    bind('sq-empty-presets', () => this.router.go('sqpresets'));
    bind('sq-btn-mission', () => this.router.go('mission'));
    bind('sq-btn-rename', () => {
      const cur = this.pm.game.squadronName || '7th Tactical Squadron';
      this.pm.showPromptModal('RENAME SQUADRON', 'Enter a name for your squadron:', cur, (newName) => {
        if (newName && newName.trim()) {
          this.pm.game.setSquadronName(newName.trim());
          this.render();
        }
      });
    });

    this.el.querySelectorAll('[data-sq-cfg]').forEach(btn => {
      btn.onclick = () => this.pm.openConfigureScreen(parseInt(btn.dataset.sqCfg, 10));
    });
    this.el.querySelectorAll('[data-sq-lead]').forEach(btn => {
      btn.onclick = () => this.pm.setLeadAirframe(parseInt(btn.dataset.sqLead, 10));
    });
    this.el.querySelectorAll('[data-sq-clone]').forEach(btn => {
      btn.onclick = () => this.pm.cloneAirframe(parseInt(btn.dataset.sqClone, 10));
    });
    this.el.querySelectorAll('[data-sq-rm]').forEach(btn => {
      btn.onclick = () => {
        const idx = parseInt(btn.dataset.sqRm, 10);
        this.pm.game.procurementSquadron.splice(idx, 1);
        if (this.pm.activeBayIndex >= this.pm.game.procurementSquadron.length) {
          this.pm.activeBayIndex = Math.max(0, this.pm.game.procurementSquadron.length - 1);
        }
        this.pm.updateUI();
      };
    });

    bind('btn-open-aircraft-presets', () => this.router.go('acpresets'));
    bind('btn-open-squadron-presets', () => this.router.go('sqpresets'));
    bind('btn-save-squadron-preset', () => ProcurementPresets.promptSaveSquadron(this.pm));
    bind('btn-clear-squadron', () => {
      this.pm.showConfirmModal('CLEAR SQUADRON', 'Remove all aircraft from the current squadron?', () => {
        ProcurementPresets.activePreset = '';
        this.pm.clearSquadron();
      });
    });

    const bLoad = document.getElementById('btn-proc-load');
    if (bLoad) {
      bLoad.onclick = () => {
        if (!bLoad.disabled && typeof SaveLoadModal !== 'undefined') SaveLoadModal.open(this.pm.game);
      };
    }

    const bScramble = document.getElementById('btn-scramble');
    if (bScramble) {
      bScramble.onclick = (e) => {
        e.preventDefault();
        this.pm.handleScrambleClick();
      };
    }
  }
}

window.SquadronScreenController = SquadronScreenController;
