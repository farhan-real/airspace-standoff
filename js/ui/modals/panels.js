/**
 * js/ui/modals/panels.js - Modal Templates: Presets, Squadron Presets, Leaderboard, Manual & Settings.
 */

class ModalPanelsTemplates {
  static ensure(panelId) {
    if (document.getElementById(panelId)) return;
    let container = document.getElementById('modal-panels-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'modal-panels-container';
      document.body.appendChild(container);
    }

    if (panelId === 'leaderboard-modal') {
      container.insertAdjacentHTML('beforeend', `
        <div id="leaderboard-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="leaderboard-modal-title">
          <div class="inspect-window leaderboard-window">
            <div class="inspect-header">
              <div class="modal-title-row">
                <img src="icons/leaderboard.svg" class="modal-title-ico" width="16" height="16" alt="">
                <h2 id="leaderboard-modal-title">SQUADRON LEADERBOARD</h2>
                <span class="subtext" style="color: var(--color-frost-glow); font-family: var(--font-dotdigital); font-size: 0.64rem; margin-left: 8px;">TOP 10 HISTORICAL SORTIES</span>
              </div>
              <button id="btn-close-leaderboard" class="hud-btn small">CLOSE</button>
            </div>
            <div class="leaderboard-body">
              <div class="leaderboard-table-pane"><div id="leaderboard-list-table"></div></div>
              <div class="leaderboard-detail-pane" id="leaderboard-detail-view"></div>
            </div>
          </div>
        </div>`);
    } else if (panelId === 'glossary-modal') {
      container.insertAdjacentHTML('beforeend', `
        <div id="glossary-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="glossary-modal-title">
          <div class="glossary-window">
            <div class="glossary-header">
              <div class="modal-title-row">
                <img src="icons/manual.svg" class="modal-title-ico" width="16" height="16" alt="">
                <h2 id="glossary-modal-title">FLIGHT MANUAL &amp; OPERATIONAL REFERENCE</h2>
              </div>
              <button id="btn-close-glossary" class="hud-btn small">CLOSE</button>
            </div>
            <div class="manual-toolbar">
              <search class="manual-search-row">
                <input type="text" id="manual-search-filter" class="manual-search-input" placeholder="Search manual (e.g. EMCON, Clutter, RCS, Notch, Mission Editor, Inspection)..." aria-label="Search flight manual">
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
            <div class="glossary-content" id="glossary-modal-content" role="region" aria-label="Flight manual content" tabindex="0"></div>
          </div>
        </div>`);
    } else if (panelId === 'settings-modal') {
      container.insertAdjacentHTML('beforeend', `
        <div id="settings-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title">
          <div class="settings-window">
            <div class="settings-header">
              <div class="modal-title-row">
                <img src="icons/settings.svg" class="modal-title-ico" width="16" height="16" alt="">
                <h2 id="settings-modal-title">SETTINGS &amp; CONTROLS</h2>
              </div>
              <button id="btn-close-settings" class="hud-btn small">CLOSE</button>
            </div>
            <div class="settings-nav-tabs">
              <button class="settings-tab-btn active" data-stab="keybinds">CONTROLS</button>
              <button class="settings-tab-btn" data-stab="audio">AUDIO</button>
              <button class="settings-tab-btn" data-stab="radar">DISPLAY &amp; RADAR</button>
              <button class="settings-tab-btn" data-stab="data">GAME DATA</button>
            </div>
            <div class="settings-body" id="settings-tab-content"></div>
            <div class="settings-footer">
              <button id="btn-reset-keybinds" class="hud-btn small alert">RESET</button>
              <button id="btn-save-settings" class="hud-btn">APPLY &amp; CLOSE</button>
            </div>
          </div>
        </div>`);
    }
  }
}

window.ModalPanelsTemplates = ModalPanelsTemplates;
