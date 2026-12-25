/**
 * js/ui/screens/modes.js - Mission Setup screen (modes, budget, manual-sourced difficulty stats, doctrines).
 */

class ModesScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-mission');
    this._lastRenderKey = null;
  }

  getRenderKey() {
    const g = this.pm.game;
    return `${g.gameMode}|${g.scenarioMode}|${g.playerMode}|${g.playerBudgetId}|${g.aiDifficulty}|${g.attackDifficulty}|${g.aiDoctrine}|${g.attackDoctrine}|${Boolean(g.pendingMissionEditorSettings)}`;
  }

  onEnter() {
    const key = this.getRenderKey();
    if (this._lastRenderKey === key && this.el && this.el.firstElementChild) return false;
    this.render();
    return true;
  }

  render() {
    if (!this.el) return;
    const prevScroll = this.el.scrollTop;
    this._lastRenderKey = this.getRenderKey();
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

    const modeCardsHtml = modes.map((m, idx) => {
      const copy = ModesCopy.MODE_COPY[m.id] || { tag: m.shortName, desc: '' };
      return `
        <button type="button" class="mode-card tone-${idx} ${game.gameMode === m.id ? 'selected' : ''}" data-mode-id="${m.id}">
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

    const diffBodyHtml = window.DifficultyInfo
      ? DifficultyInfo.render(isAttack, curDiffKey, curDiff)
      : '';

    const diffSectionHtml = is2P ? '' : `
      <section class="modes-section">
        <div class="modes-section-head">
          <h2 class="modes-section-title">${isAttack ? 'Defense Garrison Tier' : 'Enemy AI Difficulty'}</h2>
          <span class="modes-section-hint">Select tier T1 to T10</span>
        </div>
        <div class="difficulty-panel">
          <div class="diff-steps-row">
            ${diffEntries.map(([key, d], i) => {
              const tCol = window.DifficultyInfo ? DifficultyInfo.tierColor(d.scoreMultiplier) : 'var(--md-tertiary)';
              const shortLabel = d.name.split(' ')[0];
              return `
                <button type="button" class="diff-step-btn ${curDiffKey === key ? 'active' : ''}" data-diff-key="${key}" title="${d.name}" style="--step-col:${tCol};">
                  <span class="diff-step-num">T${i + 1}</span>
                  <span class="diff-step-name">${shortLabel}</span>
                  <span class="diff-step-mult">${d.scoreMultiplier.toFixed(2)}x</span>
                </button>`;
            }).join('')}
          </div>
          ${diffBodyHtml}
        </div>
      </section>

      <section class="modes-section">
        <div class="modes-section-head">
          <h2 class="modes-section-title">${isAttack ? 'Defense Doctrine' : 'Enemy Air Doctrine'}</h2>
          <span class="modes-section-hint">${docEntries.length} doctrines</span>
        </div>
        <div class="doctrine-grid">
          ${docEntries.map(doc => {
            const mods = ModesCopy.buildDoctrineMods(doc, isAttack);
            return `
              <button type="button" class="doctrine-card ${curDocKey === doc.id ? 'selected' : ''}" data-doc-id="${doc.id}">
                <div class="doctrine-card-name">${doc.name}</div>
                <p class="doctrine-card-desc">${doc.desc}</p>
                ${mods.length ? `<div class="doctrine-mods">${mods.map(m => `<span class="m3-chip round tertiary">${m}</span>`).join('')}</div>` : ''}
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
            <span class="home-stat-label">Combined Score Scale</span>
            <span class="modes-score-val">${totalMult.toFixed(2)}x VP</span>
            <span class="modes-section-hint">${is2P ? 'Two Player Skirmish uses cloned wings' : `${curDiff.scoreMultiplier.toFixed(2)}x ${curDiff.name} &times; ${curBudget.multiplier.toFixed(2)}x budget`}</span>
          </div>
          <div class="modes-footer-actions">
            <button type="button" class="m3-btn-tonal neutral" id="modes-btn-buy">Buy Aircraft</button>
            <button type="button" class="m3-btn-tonal" id="modes-btn-squadron">Squadron</button>
            <button type="button" class="m3-btn-primary" id="modes-btn-start">Start Sortie</button>
          </div>
        </footer>
      </div>`;

    this.bindEvents();
    if (prevScroll > 0) this.el.scrollTop = prevScroll;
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

    document.getElementById('modes-btn-buy').onclick = () => this.router.go('aircraft');
    document.getElementById('modes-btn-squadron').onclick = () => this.router.go('squadron');
    document.getElementById('modes-btn-start').onclick = () => this.pm.handleScrambleClick();
    const edBtn = document.getElementById('btn-open-mission-editor');
    if (edBtn && window.MissionEditor && typeof window.MissionEditor.open === 'function') {
      edBtn.onclick = () => { window.MissionEditor.game = game; window.MissionEditor.open(); if (typeof AudioSys !== 'undefined') AudioSys.playClick(); };
    }
  }
}

window.ModesScreenController = ModesScreenController;
