/**
 * js/ui/screens/home.js - Direct game start screen with live sortie status and Theme switcher.
 */

class HomeScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-home');
    this._lastRenderKey = null;
  }

  getRenderKey() {
    const s = this.getSummary();
    const g = this.pm.game;
    const theme = document.documentElement.dataset.theme || '';
    const saveClock = s.saveSummary ? s.saveSummary.elapsedClock : '';
    return `${g.squadronName}|${g.gameMode}|${g.scenarioMode}|${g.aiDifficulty}|${g.attackDifficulty}|${g.aiDoctrine}|${g.attackDoctrine}|${g.playerBudgetId}|${g.playerMode}|${s.spent.toFixed(1)}|${s.count}|${s.storedCount}|${s.storedValue.toFixed(1)}|${saveClock}|${theme}|${Boolean(g.pendingMissionEditorSettings)}`;
  }

  onEnter() {
    const key = this.getRenderKey();
    if (this._lastRenderKey === key && this.el && this.el.firstElementChild) return false;
    this.render();
    return true;
  }

  getSummary() {
    const game = this.pm.game;
    const mode = (window.GAME_MODES || {})[game.gameMode] || { name: 'Skirmish', shortName: '1P SKIRMISH', theaterWidthKm: 150, theaterHeightKm: 100 };
    const isAttack = game.scenarioMode === 'ATTACK';
    const diffMap = isAttack ? window.ATTACK_DIFFICULTIES : window.AI_DIFFICULTIES;
    const diffKey = isAttack ? game.attackDifficulty : game.aiDifficulty;
    const diff = (diffMap || {})[diffKey] || { name: 'Contested Airspace', scoreMultiplier: 1.0 };
    const bTier = (window.BUDGET_TIERS || {})[game.playerBudgetId] || { budget: game.budgetMax, multiplier: 1.0, maxSquadronSize: game.getMaxSquadronSize() };
    const docMap = isAttack ? window.ATTACK_DOCTRINES : window.AIR_DOCTRINES;
    const docKey = isAttack ? game.attackDoctrine : game.aiDoctrine;
    const doc = (docMap || {})[docKey] || { name: 'Balanced' };
    const totalMult = game.playerMode === '2P' ? 1.0 : diff.scoreMultiplier * bTier.multiplier;
    const spent = this.pm.recomputeBudget();
    const count = (game.procurementSquadron || []).length;
    const storedCount = (typeof HangarStorage !== 'undefined') ? HangarStorage.getTotalItems(game) : 0;
    const storedValue = (typeof HangarStorage !== 'undefined') ? HangarStorage.getTotalValue(game) : 0;
    const maxUnits = bTier.maxSquadronSize;
    const editorRandom = Boolean(window.MissionEditor && window.MissionEditor.canProvideRandomSquadron(game));
    const ready = editorRandom || (count > 0 && count <= maxUnits && spent <= bTier.budget);
    const diffColor = diff.scoreMultiplier >= 2.3 ? 'var(--stat-tier-5)'
      : (diff.scoreMultiplier >= 1.75 ? 'var(--stat-tier-4)'
        : (diff.scoreMultiplier >= 1.25 ? 'var(--stat-tier-3)' : 'var(--stat-tier-2)'));
    const rawSave = (typeof SaveGameManager !== 'undefined' && typeof SaveGameManager.getSave === 'function')
      ? SaveGameManager.getSave() : null;
    const saveSummary = (rawSave && !rawSave.isCompleted && typeof SaveGameManager !== 'undefined' && typeof SaveGameManager.getSummary === 'function')
      ? SaveGameManager.getSummary(rawSave) : null;
    return {
      mode, diff, doc, bTier, totalMult, spent, count, maxUnits, storedCount, storedValue,
      ready, diffColor, hasSave: Boolean(saveSummary), saveSummary, is2P: game.playerMode === '2P'
    };
  }

  render() {
    if (!this.el) return;
    this._lastRenderKey = this.getRenderKey();
    const s = this.getSummary();
    const sqName = this.pm.game.squadronName || '7th Tactical Squadron';
    const budgetColor = s.spent > s.bTier.budget ? 'var(--stat-tier-5)'
      : (s.spent > s.bTier.budget * 0.85 ? 'var(--stat-tier-3)' : 'var(--stat-tier-2)');
    const statusChip = s.ready
      ? '<span class="m3-chip round primary">Ready</span>'
      : `<span class="m3-chip round error">${s.count === 0 ? 'No Aircraft' : (s.count > s.maxUnits ? 'Over Cap' : 'Over Budget')}</span>`;
    const themePicker = window.UiThemes ? UiThemes.renderPickerHtml(true) : '';

    this.el.innerHTML = `
      <div class="home-shell">
        <svg class="home-bg-art" viewBox="0 0 600 600" aria-hidden="true">
          <circle cx="300" cy="300" r="270" fill="none" stroke="currentColor" stroke-width="1"/>
          <circle cx="300" cy="300" r="200" fill="none" stroke="currentColor" stroke-width="1"/>
          <circle cx="300" cy="300" r="130" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="6 8"/>
          <circle cx="300" cy="300" r="60" fill="none" stroke="currentColor" stroke-width="1"/>
          <line x1="300" y1="15" x2="300" y2="585" stroke="currentColor" stroke-width="1"/>
          <line x1="15" y1="300" x2="585" y2="300" stroke="currentColor" stroke-width="1"/>
          <line x1="300" y1="300" x2="490" y2="110" stroke="currentColor" stroke-width="1.2"/>
          <circle cx="445" cy="155" r="5" fill="none" stroke="currentColor" stroke-width="1.4"/>
          <circle cx="210" cy="230" r="3.5" fill="currentColor" opacity="0.55"/>
        </svg>

        <div class="home-top-bar">
          <button type="button" class="home-unit-chip" id="home-btn-rename">
            <span class="home-unit-dot"></span>
            <span id="display-squadron-name">${sqName}</span>
          </button>
          <div class="home-top-right">
            ${themePicker}
            <div class="home-top-utils">
              <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="home-btn-leaderboard">Ranks</button>
              <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="home-btn-manual">Manual</button>
              <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="home-btn-settings">Settings</button>
              <button type="button" class="m3-btn-error m3-btn-sm" id="home-btn-exit" title="Exit App" aria-label="Exit App"><img src="icons/exit.svg" width="14" height="14" alt="" style="vertical-align:middle;"><span>Exit</span></button>
            </div>
          </div>
        </div>

        <section class="home-hero">
          <div class="home-status-line">
            ${statusChip}
            <span class="m3-chip round secondary">${s.mode.shortName}</span>
            <span class="m3-chip round">${s.mode.theaterWidthKm}&times;${s.mode.theaterHeightKm} km</span>
          </div>
          <h1 class="home-title">Airspace<span class="home-title-accent">Standoff</span></h1>
          <div class="home-cta-row">
            <button type="button" class="m3-btn-primary large home-start-cta" id="home-btn-start">Start Sortie</button>
            <button type="button" class="m3-btn-tonal amber large" id="home-btn-resume" ${s.hasSave ? '' : 'disabled'}>${s.hasSave ? `Continue (${s.saveSummary.elapsedClock})` : 'Continue'}</button>
          </div>
          <div class="home-nav-row">
            <button type="button" class="m3-btn-tonal" id="home-btn-mission">Mission Setup</button>
            <button type="button" class="m3-btn-tonal neutral" id="home-btn-squadron">Squadron</button>
            <button type="button" class="m3-btn-tonal neutral" id="home-btn-buy">Buy Aircraft</button>
            <button type="button" class="m3-btn-tonal neutral" id="home-btn-ordnance">Buy Ordnance</button>
          </div>
        </section>

        <section class="home-summary-grid" aria-label="Sortie status">
          <button type="button" class="home-stat-tile" id="home-tile-mission">
            <span class="home-stat-label">Mode</span>
            <span class="home-stat-value" style="color:var(--md-secondary);">${s.mode.shortName}</span>
            <span class="home-stat-sub">${s.mode.theaterWidthKm}&times;${s.mode.theaterHeightKm} km &middot; ${s.is2P ? 'Local 2P' : s.doc.name}</span>
          </button>

          <button type="button" class="home-stat-tile" id="home-tile-squadron">
            <span class="home-stat-label">Squadron</span>
            <span class="home-stat-value" style="color:${budgetColor};">${s.count} / ${s.maxUnits} Jets</span>
            <span class="home-stat-sub">$${s.spent.toFixed(1)}M / $${s.bTier.budget.toFixed(0)}M</span>
          </button>

          <button type="button" class="home-stat-tile" id="home-tile-storage">
            <span class="home-stat-label">Storage</span>
            <span class="home-stat-value" style="color:var(--md-primary);">${s.storedCount} Items</span>
            <span class="home-stat-sub">$${s.storedValue.toFixed(1)}M ready to equip</span>
          </button>

          <button type="button" class="home-stat-tile" id="home-tile-score">
            <span class="home-stat-label">Threat &amp; Score</span>
            <span class="home-stat-value" style="color:${s.diffColor};">${s.totalMult.toFixed(2)}x VP</span>
            <span class="home-stat-sub">${s.is2P ? 'Cloned wings' : `${s.diff.name}`}</span>
          </button>
        </section>
      </div>
    `;

    if (window.UiThemes) UiThemes.bind(this.el);

    const bind = (id, fn) => {
      const node = document.getElementById(id);
      if (node) node.onclick = () => { if (typeof AudioSys !== 'undefined') AudioSys.playClick(); fn(); };
    };
    bind('home-btn-start', () => this.pm.handleScrambleClick());
    bind('home-btn-mission', () => this.router.go('mission'));
    bind('home-btn-squadron', () => this.router.go('squadron'));
    bind('home-btn-buy', () => this.router.go('aircraft'));
    bind('home-btn-ordnance', () => this.pm.openOrdnanceScreen('a2a'));
    bind('home-tile-mission', () => this.router.go('mission'));
    bind('home-tile-squadron', () => this.router.go('squadron'));
    bind('home-tile-storage', () => this.router.go('configure'));
    bind('home-tile-score', () => this.router.go('mission'));
    bind('home-btn-rename', () => {
      this.pm.showPromptModal('RENAME SQUADRON', 'Enter a name for your squadron:', sqName, (newName) => {
        if (newName && newName.trim()) {
          this.pm.game.setSquadronName(newName.trim());
          this.render();
        }
      });
    });
    bind('home-btn-leaderboard', () => {
      if (typeof LeaderboardUI !== 'undefined' && typeof LeaderboardUI.open === 'function') LeaderboardUI.open();
    });
    bind('home-btn-manual', () => {
      if (typeof window.openFlightManual === 'function') window.openFlightManual();
    });
    bind('home-btn-settings', () => {
      if (this.pm.game && this.pm.game.settings && typeof this.pm.game.settings.open === 'function') this.pm.game.settings.open();
    });
    bind('home-btn-resume', () => {
      if (typeof SaveLoadModal !== 'undefined') SaveLoadModal.open(this.pm.game);
    });
    bind('home-btn-exit', () => {
      if (window.AppExitController) AppExitController.exit(this.pm.game);
    });
  }
}

window.HomeScreenController = HomeScreenController;
