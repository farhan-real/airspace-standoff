/**
 * js/ui/screens/tools.js - Full-screen mounts for Settings, Flight Manual, and Leaderboard.
 */

class SettingsScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-settings');
  }

  onEnter() {
    this.mount();
    const sm = this.pm.game && this.pm.game.settings;
    if (sm && typeof sm.openInScreen === 'function') sm.openInScreen();
  }

  mount() {
    if (!this.el || this.el.dataset.mounted === '1') return;
    this.el.dataset.mounted = '1';
    this.el.innerHTML = `
      <div class="tool-screen-shell">
        <header class="m3-screen-head" style="margin-bottom:0;">
          <div class="m3-head-text">
            <span class="m3-kicker">Preferences</span>
            <h1 class="m3-headline">Settings &amp; Controls</h1>
            <p class="m3-subtitle">Configure keybinds, audio mix, frame rate limit, safe zone padding, updates, and saved game backups.</p>
          </div>
          <div class="m3-head-actions">
            <button type="button" class="m3-back-btn" id="btn-close-settings">&larr; Back</button>
          </div>
        </header>
        <div class="settings-nav-tabs tool-tabs-row" id="settings-screen-tabs">
          <button type="button" class="settings-tab-btn active" data-stab="keybinds">Controls</button>
          <button type="button" class="settings-tab-btn" data-stab="audio">Audio</button>
          <button type="button" class="settings-tab-btn" data-stab="radar">Display &amp; Radar</button>
          <button type="button" class="settings-tab-btn" data-stab="data">Game Data</button>
        </div>
        <div class="tool-screen-body settings-body" id="settings-tab-content"></div>
        <footer class="tool-screen-footer">
          <button type="button" id="btn-reset-keybinds" class="m3-btn-error m3-btn-sm">Reset Defaults</button>
          <button type="button" id="btn-save-settings" class="m3-btn-primary">Apply &amp; Back</button>
        </footer>
      </div>`;
  }
}

class ManualScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-manual');
  }

  onEnter() {
    this.mount();
    if (typeof window.openFlightManualInScreen === 'function') window.openFlightManualInScreen();
  }

  mount() {
    if (!this.el || this.el.dataset.mounted === '1') return;
    this.el.dataset.mounted = '1';
    this.el.innerHTML = `
      <div class="tool-screen-shell">
        <header class="m3-screen-head" style="margin-bottom:0;">
          <div class="m3-head-text">
            <span class="m3-kicker">Reference</span>
            <h1 class="m3-headline">Flight Manual</h1>
            <p class="m3-subtitle">Radar physics, weapon engagement envelopes, ground strike tactics, doctrines, and control reference.</p>
          </div>
          <div class="m3-head-actions">
            <button type="button" class="m3-back-btn" id="btn-close-glossary">&larr; Back</button>
          </div>
        </header>
        <div class="manual-toolbar tool-toolbar-card">
          <search class="manual-search-row">
            <input type="text" id="manual-search-filter" class="manual-search-input" placeholder="Search manual (EMCON, Clutter, RCS, Notch, Mission Editor, Inspection)..." aria-label="Search flight manual">
            <div id="manual-search-actions" class="manual-search-actions">
              <span id="manual-search-count" class="manual-search-count"></span>
              <button type="button" id="btn-manual-search-prev" class="manual-search-nav-btn" title="Previous Match" aria-label="Previous Match">&lt;</button>
              <button type="button" id="btn-manual-search-next" class="manual-search-nav-btn" title="Next Match" aria-label="Next Match">&gt;</button>
              <button type="button" id="btn-manual-search-clear" class="manual-search-clear-btn" title="Clear Search" aria-label="Clear Search">&times;</button>
            </div>
          </search>
          <div class="manual-nav-wrapper">
            <button type="button" id="btn-manual-nav-prev" class="manual-nav-scroll-btn" title="Scroll left" aria-label="Scroll chapters left"><img src="icons/arrowleft.svg" width="9" height="9" alt=""></button>
            <nav class="manual-nav-bar" id="manual-quick-nav-bar" aria-label="Manual chapters"></nav>
            <button type="button" id="btn-manual-nav-next" class="manual-nav-scroll-btn" title="Scroll right" aria-label="Scroll chapters right"><img src="icons/arrowright.svg" width="9" height="9" alt=""></button>
          </div>
        </div>
        <div class="tool-screen-body glossary-content" id="glossary-modal-content" role="region" aria-label="Flight manual content" tabindex="0"></div>
      </div>`;
  }
}

class LeaderboardScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-leaderboard');
  }

  onEnter() {
    this.mount();
    if (typeof LeaderboardUI !== 'undefined' && typeof LeaderboardUI.openInScreen === 'function') {
      LeaderboardUI.openInScreen();
    }
  }

  mount() {
    if (!this.el || this.el.dataset.mounted === '1') return;
    this.el.dataset.mounted = '1';
    this.el.innerHTML = `
      <div class="tool-screen-shell">
        <header class="m3-screen-head" style="margin-bottom:0;">
          <div class="m3-head-text">
            <span class="m3-kicker">Sortie Archive</span>
            <h1 class="m3-headline">Squadron Leaderboard</h1>
            <p class="m3-subtitle">Top 10 recorded sorties with full squadron stats, kill logs, and archived radar replays.</p>
          </div>
          <div class="m3-head-actions">
            <button type="button" class="m3-back-btn" id="btn-close-leaderboard">&larr; Back</button>
          </div>
        </header>
        <div class="leaderboard-body tool-split-body">
          <div class="leaderboard-table-pane tool-pane-card"><div id="leaderboard-list-table"></div></div>
          <div class="leaderboard-detail-pane tool-pane-card" id="leaderboard-detail-view"></div>
        </div>
      </div>`;
  }
}

window.SettingsScreenController = SettingsScreenController;
window.ManualScreenController = ManualScreenController;
window.LeaderboardScreenController = LeaderboardScreenController;
