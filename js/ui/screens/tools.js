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
    this._onResize = null;
    this._onKeyDown = null;
  }

  isCompactViewport() {
    if (typeof window.matchMedia === 'function') {
      return window.matchMedia('(max-width: 899px), (max-height: 540px) and (max-width: 1024px)').matches;
    }
    return window.innerWidth <= 899;
  }

  syncSidebarAria() {
    const ws = document.getElementById('manual-workspace');
    const toggleBtn = document.getElementById('btn-manual-index-toggle');
    const backdrop = document.getElementById('manual-sidebar-backdrop');
    if (!ws || !toggleBtn) return;
    const isCompact = this.isCompactViewport();
    const isOpen = isCompact
      ? ws.classList.contains('sidebar-open')
      : !ws.classList.contains('sidebar-collapsed');
    toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    toggleBtn.classList.toggle('active', isOpen);
    if (backdrop) backdrop.setAttribute('aria-hidden', (isCompact && isOpen) ? 'false' : 'true');
  }

  closeMobileSidebar() {
    const ws = document.getElementById('manual-workspace');
    if (!ws) return;
    ws.classList.remove('sidebar-open');
    this.syncSidebarAria();
  }

  onEnter() {
    this.mount();
    if (typeof window.openFlightManualInScreen === 'function') window.openFlightManualInScreen();
    this.syncSidebarAria();
  }

  mount() {
    if (!this.el || this.el.dataset.mounted === '1') return;
    this.el.dataset.mounted = '1';
    this.el.innerHTML = `
      <div class="tool-screen-shell manual-screen-shell">
        <header class="m3-screen-head manual-screen-head">
          <div class="m3-head-text">
            <span class="m3-kicker">Reference</span>
            <h1 class="m3-headline">Flight Manual</h1>
            <p class="m3-subtitle">Radar physics, weapon engagement envelopes, ground strike tactics, doctrines, and control reference.</p>
          </div>
          <div class="m3-head-actions">
            <button type="button" class="m3-back-btn" id="btn-close-glossary">&larr; Back</button>
          </div>
        </header>
        <div class="manual-control-bar">
          <button type="button" class="m3-btn-tonal m3-btn-sm manual-index-toggle" id="btn-manual-index-toggle" aria-expanded="false" aria-controls="manual-index-sidebar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="4" y1="7" x2="20" y2="7"></line>
              <line x1="4" y1="12" x2="16" y2="12"></line>
              <line x1="4" y1="17" x2="18" y2="17"></line>
            </svg>
            <span>Index</span>
          </button>
          <search class="manual-search-row">
            <input type="text" id="manual-search-filter" class="manual-search-input" placeholder="Search manual (EMCON, Clutter, RCS, Notch, Controls)..." aria-label="Search flight manual">
            <div id="manual-search-actions" class="manual-search-actions">
              <span id="manual-search-count" class="manual-search-count"></span>
              <button type="button" id="btn-manual-search-prev" class="manual-search-nav-btn" title="Previous Match" aria-label="Previous Match">&lt;</button>
              <button type="button" id="btn-manual-search-next" class="manual-search-nav-btn" title="Next Match" aria-label="Next Match">&gt;</button>
              <button type="button" id="btn-manual-search-clear" class="manual-search-clear-btn" title="Clear Search" aria-label="Clear Search">&times;</button>
            </div>
          </search>
        </div>
        <div class="manual-workspace" id="manual-workspace">
          <div class="manual-sidebar-backdrop" id="manual-sidebar-backdrop" aria-hidden="true"></div>
          <aside class="manual-toolbar manual-index-sidebar" id="manual-index-sidebar" aria-label="Manual chapter index">
            <div class="manual-sidebar-head">
              <span>Chapters</span>
              <button type="button" class="manual-sidebar-close" id="btn-manual-index-close" aria-label="Close index">&times;</button>
            </div>
            <div class="manual-nav-wrapper">
              <button type="button" id="btn-manual-nav-prev" class="manual-nav-scroll-btn" title="Scroll left" aria-label="Scroll chapters left"><img src="icons/arrowleft.svg" width="9" height="9" alt=""></button>
              <nav class="manual-nav-bar" id="manual-quick-nav-bar" aria-label="Manual chapters"></nav>
              <button type="button" id="btn-manual-nav-next" class="manual-nav-scroll-btn" title="Scroll right" aria-label="Scroll chapters right"><img src="icons/arrowright.svg" width="9" height="9" alt=""></button>
            </div>
          </aside>
          <div class="tool-screen-body glossary-content manual-content-pane" id="glossary-modal-content" role="region" aria-label="Flight manual content" tabindex="0"></div>
        </div>
      </div>`;

    const ws = document.getElementById('manual-workspace');
    const toggleBtn = document.getElementById('btn-manual-index-toggle');
    const closeBtn = document.getElementById('btn-manual-index-close');
    const backdrop = document.getElementById('manual-sidebar-backdrop');
    const navBar = document.getElementById('manual-quick-nav-bar');

    if (toggleBtn && ws) {
      toggleBtn.onclick = () => {
        if (this.isCompactViewport()) ws.classList.toggle('sidebar-open');
        else ws.classList.toggle('sidebar-collapsed');
        this.syncSidebarAria();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    }
    if (closeBtn) closeBtn.onclick = () => this.closeMobileSidebar();
    if (backdrop) backdrop.onclick = () => this.closeMobileSidebar();
    if (navBar) {
      navBar.addEventListener('click', (e) => {
        if (e.target && e.target.closest('.manual-nav-btn') && this.isCompactViewport()) {
          this.closeMobileSidebar();
        }
      });
    }
    if (!this._onResize) {
      this._onResize = () => {
        if (!this.isCompactViewport() && ws) ws.classList.remove('sidebar-open');
        this.syncSidebarAria();
      };
      window.addEventListener('resize', this._onResize, { passive: true });
    }
    if (!this._onKeyDown) {
      this._onKeyDown = (e) => {
        if (e.key === 'Escape' && this.router && this.router.current === 'manual' && this.isCompactViewport()) {
          if (ws && ws.classList.contains('sidebar-open')) {
            e.preventDefault();
            this.closeMobileSidebar();
          }
        }
      };
      document.addEventListener('keydown', this._onKeyDown);
    }
    this.syncSidebarAria();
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
