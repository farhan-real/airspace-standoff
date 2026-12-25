/**
 * js/ui/screens/presets.js - Full-screen mounts for Aircraft Presets and Squadron Presets.
 */

class AcPresetsScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-acpresets');
  }

  onEnter() {
    this.mount();
    if (this.pm.preconfigModal) this.pm.preconfigModal.openInScreen();
  }

  mount() {
    if (!this.el || this.el.dataset.mounted === '1') return;
    this.el.dataset.mounted = '1';
    this.el.innerHTML = `
      <div class="presets-screen-shell">
        <header class="m3-screen-head" style="margin-bottom:0;">
          <div class="m3-head-text">
            <span class="m3-kicker">Preset Library</span>
            <h1 class="m3-headline">Aircraft Presets</h1>
            <p class="m3-subtitle">Deploy pre-built or saved custom aircraft configurations straight into your squadron.</p>
          </div>
          <div class="m3-head-actions">
            <button type="button" class="m3-back-btn" id="btn-back-acpresets">&larr; Back</button>
          </div>
        </header>
        <div class="presets-screen-toolbar">
          <div class="presets-search-line">
            <input type="text" id="preconfig-search-input" class="hud-search-input" placeholder="Filter by preset name, aircraft, weapons, or role...">
            <div id="cdd-preconfig-airframe"></div>
            <div id="cdd-preconfig-sort"></div>
            <button type="button" class="m3-btn-tonal m3-btn-sm" id="btn-save-current-to-templates">Save Current</button>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="btn-export-ac-presets">Export</button>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="btn-import-ac-presets">Import</button>
          </div>
          <div class="shelf-tabs preconfig-tabs" id="preconfig-category-tabs">
            <button type="button" class="shelf-tab-btn active" data-pcat="ALL">All</button>
            <button type="button" class="shelf-tab-btn" data-pcat="AIR DOMINANCE">Air Superiority</button>
            <button type="button" class="shelf-tab-btn" data-pcat="DOGFIGHT">WVR Combat</button>
            <button type="button" class="shelf-tab-btn" data-pcat="STRIKE">Strike &amp; CAS</button>
            <button type="button" class="shelf-tab-btn" data-pcat="SEAD & EW">SEAD &amp; EW</button>
            <button type="button" class="shelf-tab-btn" data-pcat="SWARM & DRONES">UAVs</button>
            <button type="button" class="shelf-tab-btn" data-pcat="COFFIN & FLAGSHIPS">Experimental</button>
            <button type="button" class="shelf-tab-btn" data-pcat="CUSTOM">Saved</button>
          </div>
          <div class="airframe-filter-bar preconfig-subcat-bar" id="preconfig-subcat-pills"></div>
        </div>
        <div class="presets-screen-body"><div id="preconfig-cards-grid" class="preconfig-grid"></div></div>
      </div>`;
    document.getElementById('btn-back-acpresets').onclick = () => this.router.back('squadron');
  }
}

class SqPresetsScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-sqpresets');
  }

  onEnter() {
    this.mount();
    if (this.pm.squadronPresetsModal) this.pm.squadronPresetsModal.openInScreen();
  }

  mount() {
    if (!this.el || this.el.dataset.mounted === '1') return;
    this.el.dataset.mounted = '1';
    this.el.innerHTML = `
      <div class="presets-screen-shell">
        <header class="m3-screen-head" style="margin-bottom:0;">
          <div class="m3-head-text">
            <span class="m3-kicker">Preset Library</span>
            <h1 class="m3-headline">Squadron Presets</h1>
            <p class="m3-subtitle">Load built-in doctrine wings or manage your saved custom squadrons.</p>
          </div>
          <div class="m3-head-actions">
            <button type="button" class="m3-back-btn" id="btn-back-sqpresets">&larr; Back</button>
          </div>
        </header>
        <div class="presets-screen-toolbar">
          <div class="presets-search-line">
            <input type="text" id="sq-presets-search-input" class="hud-search-input" placeholder="Filter by squadron name, aircraft, gun, or missile...">
            <button type="button" class="m3-btn-tonal m3-btn-sm" id="btn-save-current-squadron-modal">Save Current</button>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="btn-export-sq-presets">Export</button>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="btn-import-sq-presets">Import</button>
          </div>
          <div class="preconfig-pills-row" id="sq-presets-category-pills">
            <button type="button" class="cat-pill-btn active" data-sqcat="ALL">All</button>
            <button type="button" class="cat-pill-btn" data-sqcat="BUILTIN">Built-in</button>
            <button type="button" class="cat-pill-btn" data-sqcat="USER">Saved</button>
          </div>
        </div>
        <div class="presets-screen-body"><div id="squadron-presets-grid" class="sq-presets-grid"></div></div>
      </div>`;
    document.getElementById('btn-back-sqpresets').onclick = () => this.router.back('squadron');
  }
}

window.AcPresetsScreenController = AcPresetsScreenController;
window.SqPresetsScreenController = SqPresetsScreenController;
