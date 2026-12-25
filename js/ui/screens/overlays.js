/**
 * js/ui/screens/overlays.js - Full-screen mounts for Mission Editor, System Specs, and Save/Load.
 */

class EditorScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-editor');
  }

  onEnter() {
    this.mount();
    if (window.MissionEditor && typeof window.MissionEditor.openInScreen === 'function') {
      window.MissionEditor.game = this.pm.game;
      window.MissionEditor.openInScreen();
    }
  }

  mount() {
    if (!this.el || this.el.dataset.mounted === '1') return;
    this.el.dataset.mounted = '1';
    this.el.innerHTML = `
      <div class="tool-screen-shell">
        <header class="m3-screen-head" style="margin-bottom:0;">
          <div class="m3-head-text">
            <span class="m3-kicker">Custom Sortie Generator &middot; Unranked</span>
            <h1 class="m3-headline">Mission Editor</h1>
            <p class="m3-subtitle">Customize scenario rules, AI fleets, weather, IADS density, and civilian traffic. Toggle Random on any field to roll at launch.</p>
          </div>
          <div class="m3-head-actions">
            <span class="m3-chip round tertiary">UNRANKED</span>
            <button type="button" class="m3-back-btn" id="btn-close-mission-editor">&larr; Back</button>
          </div>
        </header>
        <div class="tool-screen-body mission-editor-body">
          <div class="mission-editor-inspection-setting">
            <div class="me-insp-info">
              <div class="me-insp-head">
                <strong>Inspection Suite</strong>
                <span class="me-insp-desc">Live radar physics, hit probability, event trace, and time stop</span>
              </div>
              <div class="me-insp-pills">
                <span class="me-insp-pill">Radar Spectrum</span>
                <span class="me-insp-pill">Event Trace</span>
                <span class="me-insp-pill">Hit Probability</span>
                <span class="me-insp-pill">Time Stop</span>
              </div>
            </div>
            <button type="button" id="me-inspection-mode" class="mission-editor-inspection-toggle" aria-pressed="false">OFF</button>
          </div>

          <div class="mission-editor-section">
            <h3><span>01</span> Theater Scenario &amp; Difficulty</h3>
            <div class="mission-editor-grid">
              <div class="mission-editor-field">
                <label for="cdd-me-scenario">Scenario Mode <span class="me-field-badge">Objective</span></label>
                <div id="cdd-me-scenario" class="me-dropdown-container"></div>
                <button type="button" class="mission-editor-random-toggle" data-random-for="scenario" aria-pressed="false">RANDOM</button>
              </div>
              <div class="mission-editor-field">
                <label for="cdd-me-difficulty">Difficulty <span class="me-field-badge">Multiplier</span></label>
                <div id="cdd-me-difficulty" class="me-dropdown-container"></div>
                <button type="button" class="mission-editor-random-toggle" data-random-for="difficulty" aria-pressed="false">RANDOM</button>
              </div>
              <div class="mission-editor-field" style="grid-column: 1 / -1;">
                <label for="cdd-me-doctrine">Enemy Combat Style <span class="me-field-badge">AI Doctrine</span></label>
                <div id="cdd-me-doctrine" class="me-dropdown-container"></div>
                <button type="button" class="mission-editor-random-toggle" data-random-for="doctrine" aria-pressed="false">RANDOM</button>
              </div>
            </div>
          </div>

          <div class="mission-editor-section">
            <h3><span>02</span> Force Balance &amp; Budgets</h3>
            <div class="mission-editor-grid">
              <div class="mission-editor-field">
                <label for="cdd-me-blue-fleet">Allied Fleet (Blue)</label>
                <div id="cdd-me-blue-fleet" class="me-dropdown-container"></div>
                <button type="button" class="mission-editor-random-toggle" data-random-for="blue-fleet" aria-pressed="false">RANDOM</button>
              </div>
              <div class="mission-editor-field">
                <label for="cdd-me-blue-budget">Allied Budget (Blue) <button type="button" class="me-custom-btn" data-custom-budget="blue" title="Enter custom budget">Custom</button></label>
                <div id="cdd-me-blue-budget" class="me-dropdown-container"></div>
                <button type="button" class="mission-editor-random-toggle" data-random-for="blue-budget" aria-pressed="false">RANDOM</button>
              </div>
              <div class="mission-editor-field">
                <label for="cdd-me-red-fleet">Enemy Fleet (Red)</label>
                <div id="cdd-me-red-fleet" class="me-dropdown-container"></div>
                <button type="button" class="mission-editor-random-toggle" data-random-for="red-fleet" aria-pressed="false">RANDOM</button>
              </div>
              <div class="mission-editor-field">
                <label for="cdd-me-red-budget">Enemy Budget (Red) <button type="button" class="me-custom-btn" data-custom-budget="red" title="Enter custom budget">Custom</button></label>
                <div id="cdd-me-red-budget" class="me-dropdown-container"></div>
                <button type="button" class="mission-editor-random-toggle" data-random-for="red-budget" aria-pressed="false">RANDOM</button>
              </div>
            </div>
          </div>

          <div class="mission-editor-section">
            <h3><span>03</span> Environment &amp; Defenses</h3>
            <div class="mission-editor-grid">
              <div class="mission-editor-field">
                <label for="cdd-me-clouds">Weather &amp; Clouds</label>
                <div id="cdd-me-clouds" class="me-dropdown-container"></div>
                <button type="button" class="mission-editor-random-toggle" data-random-for="clouds" aria-pressed="false">RANDOM</button>
              </div>
              <div class="mission-editor-field">
                <label for="cdd-me-defenses">Ground Air Defenses</label>
                <div id="cdd-me-defenses" class="me-dropdown-container"></div>
                <button type="button" class="mission-editor-random-toggle" data-random-for="defenses" aria-pressed="false">RANDOM</button>
              </div>
              <div class="mission-editor-field" style="grid-column: 1 / -1;">
                <label for="cdd-me-civilians">Civilian Transit Flights</label>
                <div id="cdd-me-civilians" class="me-dropdown-container"></div>
                <button type="button" class="mission-editor-random-toggle" data-random-for="civilians" aria-pressed="false">RANDOM</button>
              </div>
            </div>
          </div>

          <div class="mission-editor-preview-card">
            <div class="me-preview-head">
              <span>Configuration Summary</span>
              <span id="me-preview-status" class="me-preview-status unarmed">NOT APPLIED</span>
            </div>
            <div id="mission-editor-preview" class="me-preview-chips">Standard mission setup is unchanged until you apply an editor configuration.</div>
          </div>
        </div>
        <footer class="tool-screen-footer">
          <button type="button" id="btn-reset-mission-editor" class="m3-btn-error m3-btn-sm">Reset Defaults</button>
          <button type="button" id="btn-apply-mission-editor" class="m3-btn-primary">Arm Sortie Configuration</button>
        </footer>
      </div>`;
  }
}

class SpecsScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-specs');
  }

  onEnter() {
    this.mount();
  }

  mount() {
    if (!this.el || this.el.dataset.mounted === '1') return;
    this.el.dataset.mounted = '1';
    this.el.innerHTML = `
      <div class="tool-screen-shell">
        <header class="m3-screen-head" style="margin-bottom:0;">
          <div class="m3-head-text">
            <span class="m3-kicker">Technical Data</span>
            <h1 class="m3-headline" id="inspect-modal-title">System Specifications</h1>
          </div>
          <div class="m3-head-actions">
            <button type="button" class="m3-back-btn" id="btn-close-inspect">&larr; Back</button>
          </div>
        </header>
        <div class="tool-screen-body inspect-body" id="inspect-modal-body"></div>
        <footer class="tool-screen-footer hidden" id="inspect-modal-footer"></footer>
      </div>`;
  }
}

class SaveLoadScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-saveload');
  }

  onEnter() {
    this.mount();
    if (typeof SaveLoadModal !== 'undefined' && typeof SaveLoadModal.renderInScreen === 'function') {
      SaveLoadModal.renderInScreen(this.pm.game);
    }
  }

  mount() {
    if (!this.el || this.el.dataset.mounted === '1') return;
    this.el.dataset.mounted = '1';
    this.el.innerHTML = `
      <div class="tool-screen-shell">
        <header class="m3-screen-head" style="margin-bottom:0;">
          <div class="m3-head-text">
            <span class="m3-kicker">Single Save Slot</span>
            <h1 class="m3-headline">Saved Sortie</h1>
            <p class="m3-subtitle">Review force positions on the tactical map and resume or delete your saved sortie.</p>
          </div>
          <div class="m3-head-actions">
            <button type="button" class="m3-back-btn" id="btn-close-saveload">&larr; Back</button>
          </div>
        </header>
        <div class="tool-screen-body saveload-body" id="saveload-list"></div>
        <footer class="tool-screen-footer saveload-footer" id="saveload-footer"></footer>
      </div>`;
  }
}

window.EditorScreenController = EditorScreenController;
window.SpecsScreenController = SpecsScreenController;
window.SaveLoadScreenController = SaveLoadScreenController;
