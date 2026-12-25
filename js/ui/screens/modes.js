/**
 * js/ui/screens/modes.js - Full Mission Setup screen (modes, budget tier, difficulty stats, doctrines).
 */

class ModesScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-mission');
  }

  onEnter() {
    this.render();
  }

  render() {
    if (!this.el) return;
    const game = this.pm.game;
    const isAttack = game.scenarioMode === 'ATTACK';
    const is2P = game.playerMode === '2P';
    const modes = Object.values(window.GAME_MODES || {});
    const budgetEntries = Object.entries(window.BUDGET_TIERS || {});
    const curBudget = (window.BUDGET_TIERS || {})[game.playerBudgetId] || budgetEntries[0][1];
    const diffEntries = Object.entries((isAttack ? window.ATTACK_DIFFICULTIES : window.AI_DIFFICULTIES) || {});
    const curDiffKey = isAttack ? game.attackDifficulty : game.aiDifficulty;
    const curDiff = ((isAttack ? window.ATTACK_DIFFICULTIES : window.AI_DIFFICULTIES) || {})[curDiffKey] || diffEntries[0][1];
    const docEntries = Object.values((isAttack ? window.ATTACK_DOCTRINES : window.AIR_DOCTRINES) || {});
    const curDocKey = isAttack ? game.attackDoctrine : game.aiDoctrine;
    const totalMult = is2P ? 1.0 : curDiff.scoreMultiplier * curBudget.multiplier;

    const modeCardsHtml = modes.map(m => {
      const copy = ModesCopy.MODE_COPY[m.id] || { tag: m.shortName, desc: '' };
      return `
        <button type="button" class="mode-card ${game.gameMode === m.id ? 'selected' : ''}" data-mode-id="${m.id}">
          <div class="mode-card-top">
            <span class="mode-card-tag">${copy.tag}</span>
            <span class="modes-section-hint">${m.theaterWidthKm}&times;${m.theaterHeightKm} km</span>
          </div>
          <div class="mode-card-name">${m.name}</div>
          <p class="mode-card-desc">${copy.desc}</p>
        </button>`;
    }).join('');

    const budgetBtnsHtml = budgetEntries.map(([key, tier]) => `
      <button type="button" class="m3-seg-btn ${game.playerBudgetId === key ? 'active' : ''}" data-budget-id="${key}">
        $${tier.budget.toFixed(0)}M
      </button>`).join('');

    const diffSectionHtml = is2P ? '' : `
      <section class="modes-section">
        <div class="modes-section-head">
          <h2 class="modes-section-title">${isAttack ? 'Defense Garrison Tier' : 'Enemy AI Difficulty'}</h2>
          <span class="modes-section-hint">${curDiff.name} &middot; ${curDiff.scoreMultiplier.toFixed(2)}x VP</span>
        </div>
        <div class="difficulty-panel">
          <div class="diff-steps-row">
            ${diffEntries.map(([key, d], i) => `
              <button type="button" class="diff-step-btn ${curDiffKey === key ? 'active' : ''}" data-diff-key="${key}" title="${d.name}">
                <span class="diff-step-num">T${i + 1}</span>
                <span class="diff-step-mult">${d.scoreMultiplier.toFixed(2)}x</span>
              </button>`).join('')}
          </div>
          <div class="diff-stats-grid">
            ${isAttack ? `
              <div class="diff-stat-cell"><span class="diff-stat-label">Primary Objectives</span><b class="diff-stat-val">${curDiff.primaryObjectiveCount}</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">SAM Batteries</span><b class="diff-stat-val">${curDiff.lrSamCount} LR / ${curDiff.mrSamCount} MR / ${curDiff.srSamCount} SR</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">CIWS &amp; AAA</span><b class="diff-stat-val">${curDiff.ciwsCount} CIWS / ${curDiff.aaaCount} AAA</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">EMCON Shutdown</span><b class="diff-stat-val">${Math.round((curDiff.emconChance || 0) * 100)}%</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">EW Radars</span><b class="diff-stat-val">${curDiff.ewRadarCount} sites</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">SAM Reaction</span><b class="diff-stat-val">${curDiff.samReactionDelaySec.toFixed(1)}s</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">QRA Fleet</span><b class="diff-stat-val">${curDiff.qraInitialCount} air + ${curDiff.airbaseAircraftCount} base</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">Scramble Timer</span><b class="diff-stat-val">${curDiff.takeoffIntervalSec}s</b></div>
            ` : `
              <div class="diff-stat-cell"><span class="diff-stat-label">Enemy Budget</span><b class="diff-stat-val">$${curDiff.budgetCap.toFixed(0)}M</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">Reaction Delay</span><b class="diff-stat-val">${curDiff.reactionCooldown.toFixed(1)}s</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">Focus Slots</span><b class="diff-stat-val">${curDiff.attentionSlots} jets</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">Maneuver Rate</span><b class="diff-stat-val">${Math.round(curDiff.maneuverChance * 100)}%</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">Notch Accuracy</span><b class="diff-stat-val">${Math.round(curDiff.notchChance * 100)}% (&plusmn;${curDiff.notchToleranceDeg}&deg;)</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">Salvo Size</span><b class="diff-stat-val">Up to ${curDiff.salvoMaxMissiles}x</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">Decoy Filter</span><b class="diff-stat-val">${Math.round(curDiff.decoyDiscrimination * 100)}%</b></div>
              <div class="diff-stat-cell"><span class="diff-stat-label">Ace Pilots</span><b class="diff-stat-val">${curDiff.aceCount}</b></div>
            `}
          </div>
        </div>
      </section>

      <section class="modes-section">
        <div class="modes-section-head">
          <h2 class="modes-section-title">${isAttack ? 'Defense Doctrine' : 'Enemy Air Doctrine'}</h2>
          <span class="modes-section-hint">${docEntries.length} doctrines available</span>
        </div>
        <div class="doctrine-grid">
          ${docEntries.map(doc => {
            const mods = ModesCopy.buildDoctrineMods(doc, isAttack);
            return `
              <button type="button" class="doctrine-card ${curDocKey === doc.id ? 'selected' : ''}" data-doc-id="${doc.id}">
                <div class="doctrine-card-name">${doc.name}</div>
                <p class="doctrine-card-desc">${doc.desc}</p>
                ${mods.length ? `<div class="doctrine-mods">${mods.map(m => `<span class="m3-chip round">${m}</span>`).join('')}</div>` : ''}
              </button>`;
          }).join('')}
        </div>
      </section>`;

    const isEditor = Boolean(game.pendingMissionEditorSettings);
    this.el.innerHTML = `
      <div class="modes-layout">
        <header class="m3-screen-head">
          <div class="m3-head-text">
            <span class="m3-kicker">Mission Setup</span>
            <h1 class="m3-headline">Theater &amp; Rules</h1>
            <p class="m3-subtitle">Choose a game mode, set your squadron funding cap, and review enemy AI or defense strength before building your flight.</p>
          </div>
          <div class="m3-head-actions">
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="btn-open-mission-editor">Mission Editor</button>
            <span id="mission-editor-state" class="m3-chip round ${isEditor ? 'tertiary' : 'primary'}">${isEditor ? 'CUSTOM UNRANKED' : 'STANDARD MISSION'}</span>
          </div>
        </header>

        <section class="modes-section">
          <div class="modes-section-head"><h2 class="modes-section-title">Game Mode</h2><span class="modes-section-hint">4 modes</span></div>
          <div class="mode-cards-grid">${modeCardsHtml}</div>
        </section>

        <section class="modes-section">
          <div class="modes-section-head"><h2 class="modes-section-title">Squadron Budget</h2><span class="modes-section-hint">Controls max aircraft count &amp; VP multiplier</span></div>
          <div class="budget-panel">
            <div class="budget-panel-top">
              <div class="budget-big-val">$${curBudget.budget.toFixed(0)}M CR</div>
              <div class="budget-metrics-inline">
                <span class="m3-chip round primary">Up to ${curBudget.maxSquadronSize} Aircraft</span>
                <span class="m3-chip round tertiary">${curBudget.multiplier.toFixed(2)}x VP Scale</span>
              </div>
            </div>
            <div class="m3-connected-group" role="group" aria-label="Budget tiers">${budgetBtnsHtml}</div>
            <p class="budget-tier-desc">${curBudget.desc}</p>
          </div>
        </section>

        ${diffSectionHtml}

        <footer class="modes-footer-bar">
          <div class="modes-score-summary">
            <span class="home-stat-label">Combined Score Multiplier</span>
            <span class="modes-score-val">${totalMult.toFixed(2)}x VP</span>
            <span class="modes-section-hint">${is2P ? 'Two Player Skirmish uses balanced cloned wings' : `${curDiff.scoreMultiplier.toFixed(2)}x ${curDiff.name} &times; ${curBudget.multiplier.toFixed(2)}x budget`}</span>
          </div>
          <div class="modes-footer-actions">
            <button type="button" class="m3-btn-tonal neutral" id="modes-btn-buy">Buy Aircraft</button>
            <button type="button" class="m3-btn-primary" id="modes-btn-squadron">Continue to Squadron</button>
          </div>
        </footer>
      </div>`;

    this.bindEvents();
  }

  bindEvents() {
    const game = this.pm.game;
    this.el.querySelectorAll('[data-mode-id]').forEach(btn => {
      btn.onclick = () => { game.setGameMode(btn.getAttribute('data-mode-id')); if (typeof AudioSys !== 'undefined') AudioSys.playClick(); this.render(); };
    });
    this.el.querySelectorAll('[data-budget-id]').forEach(btn => {
      btn.onclick = () => { game.setPlayerBudgetTier(btn.getAttribute('data-budget-id')); if (typeof AudioSys !== 'undefined') AudioSys.playClick(); this.render(); };
    });
    this.el.querySelectorAll('[data-diff-key]').forEach(btn => {
      btn.onclick = () => {
        const key = btn.getAttribute('data-diff-key');
        if (game.scenarioMode === 'ATTACK') game.attackDifficulty = key;
        else game.aiDifficulty = key;
        game.updateModeIndicator(); game.saveGameplaySettings();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
        this.render();
      };
    });
    this.el.querySelectorAll('[data-doc-id]').forEach(btn => {
      btn.onclick = () => {
        const key = btn.getAttribute('data-doc-id');
        if (game.scenarioMode === 'ATTACK') game.attackDoctrine = key;
        else game.aiDoctrine = key;
        game.updateModeIndicator(); game.saveGameplaySettings();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
        this.render();
      };
    });

    const buyBtn = document.getElementById('modes-btn-buy');
    if (buyBtn) buyBtn.onclick = () => this.router.go('aircraft');
    const sqBtn = document.getElementById('modes-btn-squadron');
    if (sqBtn) sqBtn.onclick = () => this.router.go('squadron');
    const edBtn = document.getElementById('btn-open-mission-editor');
    if (edBtn && window.MissionEditor && typeof window.MissionEditor.open === 'function') {
      edBtn.onclick = () => { window.MissionEditor.game = game; window.MissionEditor.open(); if (typeof AudioSys !== 'undefined') AudioSys.playClick(); };
    }
  }
}

window.ModesScreenController = ModesScreenController;
