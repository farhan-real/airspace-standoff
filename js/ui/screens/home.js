/**
 * js/ui/screens/home.js - Calm Home / Title screen with current sortie summary and quick entry points.
 */

class HomeScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-home');
  }

  onEnter() {
    this.render();
  }

  getSummary() {
    const game = this.pm.game;
    const mode = (window.GAME_MODES || {})[game.gameMode] || { name: 'Skirmish', theaterWidthKm: 150, theaterHeightKm: 100 };
    const isAttack = game.scenarioMode === 'ATTACK';
    const diffMap = isAttack ? window.ATTACK_DIFFICULTIES : window.AI_DIFFICULTIES;
    const diffKey = isAttack ? game.attackDifficulty : game.aiDifficulty;
    const diff = (diffMap || {})[diffKey] || { name: 'Contested Airspace', scoreMultiplier: 1.0 };
    const bTier = (window.BUDGET_TIERS || {})[game.playerBudgetId] || { budget: game.budgetMax, multiplier: 1.0, maxSquadronSize: game.getMaxSquadronSize() };
    const docMap = isAttack ? window.ATTACK_DOCTRINES : window.AIR_DOCTRINES;
    const docKey = isAttack ? game.attackDoctrine : game.aiDoctrine;
    const doc = (docMap || {})[docKey] || { name: 'Balanced' };
    const totalMult = game.playerMode === '2P' ? 1.0 : diff.scoreMultiplier * bTier.multiplier;
    const spent = this.computeSpent();
    const count = (game.procurementSquadron || []).length;
    const rawSave = (typeof SaveGameManager !== 'undefined' && typeof SaveGameManager.getSave === 'function')
      ? SaveGameManager.getSave()
      : null;
    const saveSummary = (rawSave && !rawSave.isCompleted && typeof SaveGameManager !== 'undefined' && typeof SaveGameManager.getSummary === 'function')
      ? SaveGameManager.getSummary(rawSave)
      : null;
    const hasSave = Boolean(saveSummary);
    return { mode, diff, doc, bTier, totalMult, spent, count, hasSave, saveSummary, is2P: game.playerMode === '2P' };
  }

  computeSpent() {
    const acMap = window.AIRCRAFT_CATALOG || {};
    const wpnMap = window.WEAPONS_CATALOG || {};
    const upgMap = window.UPGRADES_CATALOG || {};
    let total = 0;
    (this.pm.game.procurementSquadron || []).forEach(item => {
      if (!item) return;
      if (acMap[item.specId]) total += Number(acMap[item.specId].cost || 0);
      (item.weapons || []).forEach(w => {
        const id = typeof w === 'object' && w ? (w.id || w.specId) : w;
        if (wpnMap[id]) total += Number(wpnMap[id].cost || 0);
      });
      (item.upgrades || []).forEach(u => {
        const id = typeof u === 'object' && u ? (u.id || u.specId) : u;
        if (upgMap[id]) total += Number(upgMap[id].cost || 0);
      });
    });
    return total;
  }

  render() {
    if (!this.el) return;
    const s = this.getSummary();
    const acCount = Object.keys(window.AIRCRAFT_CATALOG || {}).length;
    const wpnCount = Object.keys(window.WEAPONS_CATALOG || {}).length;
    const sqName = this.pm.game.squadronName || '7th Tactical Squadron';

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
          <div class="home-top-utils">
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="home-btn-leaderboard">Leaderboard</button>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="home-btn-manual">Manual</button>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="home-btn-settings">Settings</button>
          </div>
        </div>

        <section class="home-hero">
          <span class="m3-kicker">2D Radar Air Combat &amp; Ground Strike</span>
          <h1 class="home-title">Airspace<span class="home-title-accent">Standoff</span></h1>
          <p class="home-lead">Build a squadron across ${acCount} aircraft and ${wpnCount} weapons, tune radar geometry and weapon bays, then fly 150&times;100 km air battles or 240&times;160 km ground strikes.</p>
          <div class="home-cta-row">
            <button type="button" class="m3-btn-primary large" id="home-btn-deploy">Play / Configure Mission</button>
            <button type="button" class="m3-btn-tonal" id="home-btn-squadron">Open Squadron</button>
            <button type="button" class="m3-btn-tonal neutral" id="home-btn-buy">Buy Aircraft</button>
            <button type="button" class="m3-btn-tonal amber" id="home-btn-resume" ${s.hasSave ? '' : 'disabled'}>${s.hasSave ? `Resume (${s.saveSummary.elapsedClock})` : 'Resume Sortie'}</button>
          </div>
        </section>

        <section class="home-summary-grid" aria-label="Current mission summary">
          <button type="button" class="home-stat-tile" id="home-tile-mission">
            <span class="home-stat-label">Active Mode</span>
            <span class="home-stat-value accent">${s.mode.shortName}</span>
            <span class="home-stat-sub">${s.mode.theaterWidthKm} &times; ${s.mode.theaterHeightKm} km &middot; ${s.is2P ? 'Local hotseat versus' : `${s.diff.name} &middot; ${s.doc.name}`}</span>
          </button>

          <button type="button" class="home-stat-tile" id="home-tile-squadron">
            <span class="home-stat-label">Squadron</span>
            <span class="home-stat-value">${s.count} / ${s.bTier.maxSquadronSize} Aircraft</span>
            <span class="home-stat-sub">$${s.spent.toFixed(1)}M spent of $${s.bTier.budget.toFixed(0)}M budget</span>
          </button>

          <button type="button" class="home-stat-tile" id="home-tile-score">
            <span class="home-stat-label">Score Scale</span>
            <span class="home-stat-value amber">${s.totalMult.toFixed(2)}x VP</span>
            <span class="home-stat-sub">${s.is2P ? 'Versus match uses equal cloned wings' : `${s.diff.scoreMultiplier.toFixed(2)}x difficulty &times; ${s.bTier.multiplier.toFixed(2)}x budget`}</span>
          </button>
        </section>
      </div>
    `;

    const bind = (id, fn) => {
      const node = document.getElementById(id);
      if (node) node.onclick = () => { if (typeof AudioSys !== 'undefined') AudioSys.playClick(); fn(); };
    };

    bind('home-btn-deploy', () => this.router.go('mission'));
    bind('home-btn-squadron', () => this.router.go('squadron'));
    bind('home-btn-buy', () => this.router.go('aircraft'));
    bind('home-tile-mission', () => this.router.go('mission'));
    bind('home-tile-squadron', () => this.router.go('squadron'));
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

    const resumeSub = s.hasSave
      ? `${s.saveSummary.modeLabel} &middot; ${s.saveSummary.elapsedClock} &middot; ${s.saveSummary.vpAlly}:${s.saveSummary.vpHostile}`
      : 'No saved sortie yet';
    const scoreTile = this.el.querySelector('#home-tile-score');
    if (scoreTile && s.hasSave) {
      scoreTile.title = `Saved sortie: ${resumeSub}`;
    }

    if (typeof SaveGameManager !== 'undefined') {
      SaveGameManager.updateHangarLoadButton();
    }
  }
}

window.HomeScreenController = HomeScreenController;
