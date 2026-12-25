/**
 * js/ui/procurement.js - Procurement & Multi-Screen Hangar Orchestrator
 */

class ProcurementManager {
  constructor(gameEngine) {
    this.game = gameEngine;
    this.currentTab = 'a2a';
    this.currentAirframeCategory = 'ALL';
    this.currentA2GCategory = 'ALL';
    this.searchQuery = '';
    this.activeBayIndex = 0;
    this.expandedBays = new Set([0]);
    this.targetEquipStation = null;
    this._isUpdatingUI = false;

    this.dialogModal = new DialogModal(this);
    this.specs = new ProcurementSpecs(this);
    this.shelf = new ProcurementShelf(this);
    this.roster = new ProcurementRoster(this);
    this.customLoadouts = new CustomLoadoutsManager();
    this.preconfigModal = new PreconfigModalController(this);
    this.squadronPresetsModal = new SquadronPresetsModalController(this);
    this.equipHandler = (typeof ProcurementEquipHandler !== 'undefined') ? new ProcurementEquipHandler(this) : null;

    this.router = new ScreenRouter(this);
    this.homeScreen = new HomeScreenController(this, this.router);
    this.modesScreen = new ModesScreenController(this, this.router);
    this.squadronScreen = new SquadronScreenController(this, this.router);
    this.aircraftScreen = new AircraftBuyScreenController(this, this.router);
    this.configureScreen = new ConfigureScreenController(this, this.router);
    this.acPresetsScreen = new AcPresetsScreenController(this, this.router);
    this.sqPresetsScreen = new SqPresetsScreenController(this, this.router);

    this.router.register('home', this.homeScreen);
    this.router.register('mission', this.modesScreen);
    this.router.register('squadron', this.squadronScreen);
    this.router.register('aircraft', this.aircraftScreen);
    this.router.register('configure', this.configureScreen);
    this.router.register('acpresets', this.acPresetsScreen);
    this.router.register('sqpresets', this.sqPresetsScreen);

    window.openSystemInspectModal = (t, id) => this.specs.openInspectModal(t, id);
    this.initInspectListeners();
    this.initSquadronNameEditor();
  }

  showPromptModal(t, m, d, cb) { this.dialogModal.showPrompt(t, m, d, cb); }
  showConfirmModal(t, m, cb, o) { this.dialogModal.showConfirm(t, m, cb, o); }
  showAlertModal(t, m) { this.dialogModal.showAlert(t, m); }
  openCallsignPickerModal(sIdx) { this.dialogModal.openCallsignPicker(sIdx); }

  openPreconfiguredAircraftModal() { this.router.go('acpresets'); }
  openSquadronPresetsModal() { this.router.go('sqpresets'); }

  openConfigureScreen(sIdx = null) {
    if (typeof sIdx === 'number' && sIdx >= 0 && sIdx < (this.game.procurementSquadron || []).length) {
      this.activeBayIndex = sIdx;
      this.expandOnlyBay(sIdx);
    }
    this.targetEquipStation = null;
    this.router.go('configure');
    if (typeof AudioSys !== 'undefined') AudioSys.playClick();
  }

  syncModeDropdowns() {
    if (this.router && (this.router.current === 'mission' || this.router.current === 'home')) {
      this.router.refreshCurrent();
    }
  }

  isBayExpanded(sIdx) {
    return Boolean(this.expandedBays && this.expandedBays.has(sIdx));
  }

  expandOnlyBay(sIdx) {
    this.expandedBays = new Set();
    if (typeof sIdx === 'number' && sIdx >= 0) this.expandedBays.add(sIdx);
  }

  toggleBayExpanded(sIdx) {
    if (!this.expandedBays) this.expandedBays = new Set();
    if (this.expandedBays.has(sIdx)) this.expandedBays.delete(sIdx);
    else { this.expandedBays.clear(); this.expandedBays.add(sIdx); }
  }

  expandAllBays() {
    const len = (this.game && Array.isArray(this.game.procurementSquadron)) ? this.game.procurementSquadron.length : 0;
    this.expandedBays = new Set();
    for (let i = 0; i < len; i++) this.expandedBays.add(i);
    if (this.configureScreen && this.router.current === 'configure') this.configureScreen.renderLoadoutOnly();
  }

  collapseAllBays() {
    this.expandedBays = new Set();
    if (this.configureScreen && this.router.current === 'configure') this.configureScreen.renderLoadoutOnly();
  }

  setLeadAirframe(sIdx) {
    if (typeof ProcurementActionDispatcher !== 'undefined') ProcurementActionDispatcher.setLeadAirframe(this, sIdx);
  }

  saveSquadronBayConfig(sIdx, callback) {
    if (typeof ProcurementActionDispatcher !== 'undefined') ProcurementActionDispatcher.saveSquadronBayConfig(this, sIdx, callback);
  }

  initSquadronNameEditor() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('#btn-edit-squadron-name');
      if (!btn) return;
      const curName = this.game.squadronName || '7th Tactical Squadron';
      this.showPromptModal('RENAME SQUADRON', 'Enter a name for your squadron:', curName, (newName) => {
        if (newName && newName.trim()) {
          this.game.setSquadronName(newName.trim());
          if (window.Persistence) window.Persistence.saveSquadronName(newName.trim());
          this.updateUI();
        }
      });
    });
  }

  initInspectListeners() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.spec-inspect-btn');
      if (btn && !btn.closest('#hud-container')) {
        e.preventDefault(); e.stopPropagation();
        const type = btn.getAttribute('data-inspect-type');
        const id = btn.getAttribute('data-inspect-id');
        if (type && id) this.specs.openInspectModal(type, id);
      }
    });

    const cBtn = document.getElementById('btn-close-inspect');
    if (cBtn) {
      cBtn.onclick = () => {
        const m = document.getElementById('system-inspect-modal');
        if (m) {
          m.classList.remove('active');
          if (this.game.controls) this.game.controls.autoUnpauseOnDialogClose();
        }
      };
    }
  }

  handleScrambleClick() {
    const editorRandomRoster = window.MissionEditor && window.MissionEditor.canProvideRandomSquadron(this.game);
    const maxUnits = this.game.getMaxSquadronSize();
    if (this.game.procurementSquadron.length === 0 && !editorRandomRoster) {
      this.showAlertModal('EMPTY SQUADRON', 'Add at least one aircraft to your squadron before launching a sortie.');
      return;
    }
    if (this.game.procurementSquadron.length > maxUnits && !editorRandomRoster) {
      this.showAlertModal('SQUADRON LIMIT EXCEEDED', `Current budget tier allows up to ${maxUnits} aircraft (${this.game.procurementSquadron.length} assigned). Remove ${this.game.procurementSquadron.length - maxUnits} aircraft or increase defense budget.`);
      return;
    }
    if (this.game.budgetRemaining < 0 && !editorRandomRoster) {
      this.showAlertModal('OVER BUDGET', `Total cost exceeds available budget ($${this.game.budgetMax.toFixed(1)}M). Adjust aircraft or weapons.`);
      return;
    }
    const isEditorSortie = Boolean(this.game.pendingMissionEditorSettings);
    const confirmText = isEditorSortie
      ? 'Launch this custom editor sortie? It will not be ranked or saved to the leaderboard.'
      : `Launch sortie with your configured ${this.game.procurementSquadron.length}-aircraft squadron?`;
    this.showConfirmModal(isEditorSortie ? 'LAUNCH UNRANKED SORTIE' : 'LAUNCH SORTIE', confirmText, () => this.game.scrambleFlight(), { confirmText: 'LAUNCH SORTIE', isAlert: false });
  }

  init() {
    if (window.ScreenShell) window.ScreenShell.mount(this.router, this);
    this.router.go('home', { instant: true, focus: false, replace: true });
    this.updateUI();
  }

  bindHeaderPresetActions() {
    if (typeof ProcurementPresets !== 'undefined' && typeof ProcurementPresets.bindHeaderButtons === 'function') {
      ProcurementPresets.bindHeaderButtons(this);
    }
  }

  renderCatalog() {
    const catalogEl = document.getElementById('armory-catalog');
    if (catalogEl && this.shelf) {
      this.shelf.render(catalogEl, this.currentTab, this.currentAirframeCategory, this.searchQuery);
    }
  }

  equipItemDirectly(itemData) { if (this.equipHandler) this.equipHandler.equipItemDirectly(itemData); }
  addAirframe(specId) { if (this.equipHandler) this.equipHandler.addAirframe(specId); }
  cloneAirframe(sIdx) { if (this.equipHandler) this.equipHandler.cloneAirframe(sIdx); }
  equipItemDataToSquadron(sIdx, itemData, targetStation = null) { if (this.equipHandler) this.equipHandler.equipItemDataToSquadron(sIdx, itemData, targetStation); }

  applyBuiltinPreset(type) { if (typeof ProcurementActionDispatcher !== 'undefined') ProcurementActionDispatcher.applyBuiltinPreset(this, type); }
  applyCustomPreset(name) { if (typeof ProcurementActionDispatcher !== 'undefined') ProcurementActionDispatcher.applyCustomPreset(this, name); }
  clearSquadron() { if (typeof ProcurementActionDispatcher !== 'undefined') ProcurementActionDispatcher.clearSquadron(this); }

  updateSquadronCard(sIdx) {
    this.recomputeBudget();
    if (this.router.current === 'configure' && this.configureScreen) {
      this.configureScreen.renderSwitcher();
      this.configureScreen.renderLoadoutOnly();
      if (this.shelf) this.shelf.syncActiveAircraft();
    } else {
      this.updateUI();
    }
    if (window.Persistence && this.game.procurementSquadron.length > 0) {
      window.Persistence.saveLastSquadron(this.game.procurementSquadron);
    }
  }

  recomputeBudget() {
    const acMap = window.AIRCRAFT_CATALOG || {};
    const wpnMap = window.WEAPONS_CATALOG || {};
    const upgMap = window.UPGRADES_CATALOG || {};
    let spent = 0;
    (this.game.procurementSquadron || []).forEach(item => {
      if (!item) return;
      if (acMap[item.specId]) spent += Number(acMap[item.specId].cost || 0);
      (item.weapons || []).forEach(w => {
        const id = typeof w === 'object' && w ? (w.id || w.specId) : w;
        if (wpnMap[id]) spent += Number(wpnMap[id].cost || 0);
      });
      (item.upgrades || []).forEach(u => {
        const id = typeof u === 'object' && u ? (u.id || u.specId) : u;
        if (upgMap[id]) spent += Number(upgMap[id].cost || 0);
      });
    });
    this.game.budgetRemaining = this.game.budgetMax - spent;
    return spent;
  }

  updateUI() {
    this._isUpdatingUI = true;
    this.recomputeBudget();
    const cleanName = this.game.squadronName || '7th Tactical Squadron';
    this.game.squadronName = cleanName;

    if (window.ScreenShell) {
      window.ScreenShell.syncBadge((this.game.procurementSquadron || []).length);
    }

    if (this.router && this.router.current) {
      const cur = this.router.current;
      if (cur === 'home' || cur === 'mission' || cur === 'squadron' || cur === 'aircraft' || cur === 'configure') {
        this.router.refreshCurrent();
      }
    }

    if (this.shelf && document.getElementById('armory-catalog')) this.shelf.syncActiveAircraft();
    if (typeof SaveGameManager !== 'undefined') SaveGameManager.updateHangarLoadButton();

    if (window.Persistence && this.game.procurementSquadron.length > 0) {
      window.Persistence.saveLastSquadron(this.game.procurementSquadron);
      window.Persistence.saveSquadronName(cleanName);
    }
    this._isUpdatingUI = false;
  }
}

window.ProcurementManager = ProcurementManager;
