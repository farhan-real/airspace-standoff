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

    if (panelId === 'preconfig-aircraft-modal') {
      container.insertAdjacentHTML('beforeend', `
        <div id="preconfig-aircraft-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="preconfig-modal-title">
          <div class="inspect-window preconfig-window">
            <div class="inspect-header">
              <div class="modal-title-row">
                <h2 id="preconfig-modal-title">AIRCRAFT LOADOUT PRESETS</h2>
                <span class="subtext" style="color: var(--color-frost-glow); font-family: var(--font-dotdigital); font-size: 0.64rem; margin-left: 8px;">STANDARD &amp; CUSTOM CONFIGURATIONS</span>
              </div>
              <button id="btn-close-preconfig" class="hud-btn small" aria-label="Close aircraft presets"><img src="icons/close.svg" width="10" height="10" alt=""></button>
            </div>
            <div class="preconfig-toolbar">
              <div class="preconfig-search-row">
                <input type="text" id="preconfig-search-input" class="hud-search-input" placeholder="Filter by preset name, aircraft, weapons, or role...">
                <div id="cdd-preconfig-airframe"></div>
                <div id="cdd-preconfig-sort"></div>
                <button type="button" class="hud-btn small highlight" id="btn-save-current-to-templates">+ SAVE CURRENT AIRCRAFT</button>
                <button type="button" class="hud-btn small sq-preset-io-btn export" id="btn-export-ac-presets">EXPORT JSON</button>
                <button type="button" class="hud-btn small sq-preset-io-btn import" id="btn-import-ac-presets">IMPORT JSON</button>
              </div>
              <div class="shelf-tabs preconfig-tabs" id="preconfig-category-tabs">
                <button type="button" class="shelf-tab-btn active" data-pcat="ALL">ALL</button>
                <button type="button" class="shelf-tab-btn" data-pcat="AIR DOMINANCE">AIR SUPERIORITY</button>
                <button type="button" class="shelf-tab-btn" data-pcat="DOGFIGHT">WVR COMBAT</button>
                <button type="button" class="shelf-tab-btn" data-pcat="STRIKE">STRIKE &amp; CAS</button>
                <button type="button" class="shelf-tab-btn" data-pcat="SEAD & EW">SEAD &amp; EW</button>
                <button type="button" class="shelf-tab-btn" data-pcat="SWARM & DRONES">UNMANNED (UAV)</button>
                <button type="button" class="shelf-tab-btn" data-pcat="COFFIN & FLAGSHIPS">EXPERIMENTAL</button>
                <button type="button" class="shelf-tab-btn" data-pcat="CUSTOM">USER PRESETS</button>
              </div>
              <div class="airframe-filter-bar preconfig-subcat-bar" id="preconfig-subcat-pills"></div>
            </div>
            <div class="preconfig-modal-body"><div id="preconfig-cards-grid" class="preconfig-grid"></div></div>
          </div>
        </div>`);
    } else if (panelId === 'squadron-presets-modal') {
      container.insertAdjacentHTML('beforeend', `
        <div id="squadron-presets-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="sq-presets-modal-title">
          <div class="inspect-window preconfig-window">
            <div class="inspect-header">
              <div class="modal-title-row">
                <h2 id="sq-presets-modal-title">SQUADRON PRESETS</h2>
                <span class="subtext" style="color: var(--color-frost-glow); font-family: var(--font-dotdigital); font-size: 0.64rem; margin-left: 8px;">DOCTRINE FLEETS &amp; SAVED SQUADRONS</span>
              </div>
              <button id="btn-close-sq-presets" class="hud-btn small" aria-label="Close squadron presets"><img src="icons/close.svg" width="10" height="10" alt=""></button>
            </div>
            <div class="preconfig-toolbar">
              <div class="preconfig-search-row">
                <input type="text" id="sq-presets-search-input" class="hud-search-input" placeholder="Filter by squadron name, aircraft, gun, or missile...">
                <button type="button" class="hud-btn small highlight" id="btn-save-current-squadron-modal">+ SAVE CURRENT SQUADRON</button>
                <button type="button" class="hud-btn small sq-preset-io-btn export" id="btn-export-sq-presets">EXPORT JSON</button>
                <button type="button" class="hud-btn small sq-preset-io-btn import" id="btn-import-sq-presets">IMPORT JSON</button>
              </div>
              <div class="preconfig-pills-row" id="sq-presets-category-pills">
                <button type="button" class="cat-pill-btn active" data-sqcat="ALL">ALL</button>
                <button type="button" class="cat-pill-btn" data-sqcat="BUILTIN">BUILTIN PRESETS</button>
                <button type="button" class="cat-pill-btn" data-sqcat="USER">USER SQUADRONS</button>
              </div>
            </div>
            <div class="preconfig-modal-body"><div id="squadron-presets-grid" class="sq-presets-grid"></div></div>
          </div>
        </div>`);
    } else if (panelId === 'leaderboard-modal') {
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
