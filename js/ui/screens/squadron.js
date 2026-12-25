/**
 * js/ui/screens/squadron.js - Spacious Squadron Overview screen with budget, role mix, and roster cards.
 */

class SquadronScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-squadron');
    this._lastRenderKey = null;
  }

  getRenderKey() {
    const g = this.pm.game;
    const sq = g.procurementSquadron || [];
    const spent = this.pm.recomputeBudget();
    const sig = sq.map(it => it ? `${it.specId}:${it.callsign || ''}:${it.isLead ? 1 : 0}:${it.chosenGunId || ''}:${(it.weapons || []).map(w => typeof w === 'string' ? w : (w.id || w.weaponId || '')).join(',')}:${(it.upgrades || []).join(',')}` : '').join(';');
    const st = g.procurementStorage ? `${HangarStorage.getTotalItems(g)}:${HangarStorage.getTotalValue(g).toFixed(1)}` : '0';
    return `${g.squadronName}|${g.budgetMax}|${spent.toFixed(1)}|${g.getMaxSquadronSize()}|${st}|${Boolean(g.pendingMissionEditorSettings)}|${sig}`;
  }

  onEnter() {
    const key = this.getRenderKey();
    if (this._lastRenderKey === key && this.el && this.el.firstElementChild) return false;
    this.render();
    return true;
  }

  render() {
    if (!this.el) return;
    this._lastRenderKey = this.getRenderKey();
    const game = this.pm.game;
    const squadron = game.procurementSquadron || [];
    const acMap = window.AIRCRAFT_CATALOG || {};
    const spent = this.pm.recomputeBudget();
    const roleCounts = {};
    squadron.forEach(item => {
      const spec = item && acMap[item.specId];
      if (spec) roleCounts[spec.category] = (roleCounts[spec.category] || 0) + 1;
    });

    const budgetMax = game.budgetMax;
    const maxUnits = game.getMaxSquadronSize();
    const isOver = spent > budgetMax;
    const isOverCap = squadron.length > maxUnits;
    const rem = Math.abs(budgetMax - spent);
    const pct = Math.min(100, Math.round((spent / Math.max(1, budgetMax)) * 100));
    const roleColors = (window.SquadronOverviewCard && window.SquadronOverviewCard.ROLE_COLORS) || {};

    const mixEntries = Object.entries(roleCounts);
    const mixBarHtml = mixEntries.map(([cat, count]) => `<div class="role-mix-seg" style="width:${(count / squadron.length) * 100}%;background:${roleColors[cat] || 'var(--md-secondary)'};" title="${cat}: ${count}"></div>`).join('');
    const mixLegendHtml = mixEntries.length > 0
      ? mixEntries.map(([cat, count]) => `<span class="role-legend-item"><i class="role-legend-dot" style="background:${roleColors[cat] || 'var(--md-secondary)'};"></i>${cat} ${count}</span>`).join('')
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
      : squadron.map((item, sIdx) => window.SquadronOverviewCard.buildHtml(this.pm, item, sIdx)).join('');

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
            <button type="button" class="m3-btn-tonal m3-btn-sm" id="sq-btn-ordnance">Buy Ordnance</button>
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
            <div class="m3-meter"><div class="m3-meter-fill ${isOver ? 'error' : ''}" style="transform:translateX(${pct - 100}%);"></div></div>
            <span id="proc-budget-subtext" class="modes-section-hint">Allocation: $${budgetMax.toFixed(0)}M &middot; ${squadron.length}/${maxUnits} jets &middot; $${HangarStorage.getTotalValue(game).toFixed(1)}M in storage (${HangarStorage.getTotalItems(game)} items)</span>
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
      </div>`;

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
    bind('sq-btn-ordnance', () => this.pm.openOrdnanceScreen('a2a'));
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
        const [removed] = this.pm.game.procurementSquadron.splice(idx, 1);
        if (removed && typeof HangarStorage !== 'undefined') HangarStorage.returnLoadoutToStorage(this.pm.game, removed);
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
