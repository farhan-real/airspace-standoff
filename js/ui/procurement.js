/**
 * js/ui/procurement.js - Procurement Orchestrator
 */

class ProcurementManager {
  constructor(gameEngine) {
    this.game = gameEngine;
    this.currentTab = 'airframes';
    this.currentAirframeCategory = 'ALL';
    this.currentA2GCategory = 'ALL';
    this.searchQuery = '';
    this.activeBayIndex = 0;
    this.expandedBays = new Set([0]);
    this._isUpdatingUI = false;

    this.dialogModal = new DialogModal(this);
    this.specs = new ProcurementSpecs(this);
    this.shelf = new ProcurementShelf(this);
    this.roster = new ProcurementRoster(this);
    this.customLoadouts = new CustomLoadoutsManager();
    this.preconfigModal = new PreconfigModalController(this);
    this.squadronPresetsModal = new SquadronPresetsModalController(this);
    this.equipHandler = (typeof ProcurementEquipHandler !== 'undefined') ? new ProcurementEquipHandler(this) : null;

    window.openSystemInspectModal = (t, id) => this.specs.openInspectModal(t, id);
    this.initInspectListeners();
    this.initMobileProcurement();
    this.initSquadronNameEditor();
    this.initHangarCustomDropdowns();
  }

  showPromptModal(t, m, d, cb) { this.dialogModal.showPrompt(t, m, d, cb); }
  showConfirmModal(t, m, cb, o) { this.dialogModal.showConfirm(t, m, cb, o); }
  showAlertModal(t, m) { this.dialogModal.showAlert(t, m); }
  openCallsignPickerModal(sIdx) { this.dialogModal.openCallsignPicker(sIdx); }
  openPreconfiguredAircraftModal() { this.preconfigModal.open(); }
  openSquadronPresetsModal() { this.squadronPresetsModal.open(); }

  initHangarCustomDropdowns() {
    if (typeof ProcurementHeaderDropdowns === 'undefined') throw new Error('ProcurementHeaderDropdowns is not loaded.');
    ProcurementHeaderDropdowns.init(this);
  }

  syncModeDropdowns() {
    if (typeof ProcurementHeaderDropdowns === 'undefined') throw new Error('ProcurementHeaderDropdowns is not loaded.');
    ProcurementHeaderDropdowns.syncModeDropdowns(this);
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
    if (this.expandedBays.has(sIdx)) {
      this.expandedBays.delete(sIdx);
    } else {
      this.expandedBays.clear();
      this.expandedBays.add(sIdx);
    }
  }

  expandAllBays() {
    const len = (this.game && Array.isArray(this.game.procurementSquadron)) ? this.game.procurementSquadron.length : 0;
    this.expandedBays = new Set();
    for (let i = 0; i < len; i++) this.expandedBays.add(i);
    if (this.roster && typeof this.roster.syncAllExpansionStates === 'function') {
      this.roster.syncAllExpansionStates(this);
    } else {
      this.updateUI();
    }
  }

  collapseAllBays() {
    this.expandedBays = new Set();
    if (this.roster && typeof this.roster.syncAllExpansionStates === 'function') {
      this.roster.syncAllExpansionStates(this);
    } else {
      this.updateUI();
    }
  }

  setLeadAirframe(sIdx) {
    if (typeof ProcurementActionDispatcher !== 'undefined') ProcurementActionDispatcher.setLeadAirframe(this, sIdx);
  }

  saveSquadronBayConfig(sIdx, callback) {
    if (typeof ProcurementActionDispatcher !== 'undefined') ProcurementActionDispatcher.saveSquadronBayConfig(this, sIdx, callback);
  }

  initSquadronNameEditor() {
    const editBtn = document.getElementById('btn-edit-squadron-name');
    if (editBtn) {
      editBtn.onclick = () => {
        const curName = this.game.squadronName || '7th Tactical Squadron';
        this.showPromptModal('RENAME SQUADRON', 'Enter a name for your squadron:', curName, (newName) => {
          if (newName && newName.trim()) {
            this.game.setSquadronName(newName.trim());
            if (window.Persistence) window.Persistence.saveSquadronName(newName.trim());
          }
        });
      };
    }
  }

  initMobileProcurement() {
    const btnShelf = document.getElementById('btn-tab-hanger-shelf');
    const btnRoster = document.getElementById('btn-tab-flight-roster');
    const paneShelf = document.getElementById('proc-hanger-shelf');
    const paneRoster = document.getElementById('proc-flight-roster');

    if (btnShelf && btnRoster && paneShelf && paneRoster) {
      btnShelf.onclick = () => {
        btnShelf.classList.add('active'); btnRoster.classList.remove('active');
        paneShelf.classList.remove('mob-hidden'); paneRoster.classList.add('mob-hidden');
      };
      btnRoster.onclick = () => {
        btnRoster.classList.add('active'); btnShelf.classList.remove('active');
        paneRoster.classList.remove('mob-hidden'); paneShelf.classList.add('mob-hidden');
      };
    }
  }

  initInspectListeners() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.gun-inspect-btn, .spec-inspect-btn, .pylon-inspect-btn, .micro-spec-btn');
      if (btn) {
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

  init() {
    const tabs = document.querySelectorAll('.shelf-tab-btn');
    tabs.forEach(btn => {
      btn.onclick = () => {
        tabs.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentTab = btn.dataset.tab;
        this.renderCatalog();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });

    const bLoad = document.getElementById('btn-proc-load');
    if (bLoad) {
      bLoad.onclick = () => {
        if (bLoad.disabled) return;
        if (typeof SaveLoadModal === 'undefined') throw new Error('SaveLoadModal is not loaded.');
        SaveLoadModal.open(this.game);
      };
    }

    const bScramble = document.getElementById('btn-scramble');
    if (bScramble) {
      bScramble.onclick = (e) => {
        e.preventDefault();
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
      };
    }

    if (typeof ProcurementActionDispatcher !== 'undefined' && ProcurementActionDispatcher.initCollapsibleHeader) {
      ProcurementActionDispatcher.initCollapsibleHeader(this);
    }

    const btnCollapseAll = document.getElementById('btn-roster-collapse-all');
    if (btnCollapseAll) {
      btnCollapseAll.onclick = () => {
        this.collapseAllBays();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    }

    const btnExpandAll = document.getElementById('btn-roster-expand-all');
    if (btnExpandAll) {
      btnExpandAll.onclick = () => {
        this.expandAllBays();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    }

    this.bindHeaderPresetActions();
    this.renderCatalog();
  }

  bindHeaderPresetActions() {
    ProcurementPresets.bindHeaderButtons(this);
  }

  renderCatalog() {
    const catalogEl = document.getElementById('armory-catalog');
    this.shelf.render(catalogEl, this.currentTab, this.currentAirframeCategory, this.searchQuery);
  }

  equipItemDirectly(itemData) { if (this.equipHandler) this.equipHandler.equipItemDirectly(itemData); }
  addAirframe(specId) { if (this.equipHandler) this.equipHandler.addAirframe(specId); }
  cloneAirframe(sIdx) { if (this.equipHandler) this.equipHandler.cloneAirframe(sIdx); }
  equipItemDataToSquadron(sIdx, itemData, targetStation = null) { if (this.equipHandler) this.equipHandler.equipItemDataToSquadron(sIdx, itemData, targetStation); }

  applyBuiltinPreset(type) { if (typeof ProcurementActionDispatcher !== 'undefined') ProcurementActionDispatcher.applyBuiltinPreset(this, type); }
  applyCustomPreset(name) { if (typeof ProcurementActionDispatcher !== 'undefined') ProcurementActionDispatcher.applyCustomPreset(this, name); }
  clearSquadron() { if (typeof ProcurementActionDispatcher !== 'undefined') ProcurementActionDispatcher.clearSquadron(this); }
  updateSquadronCard(sIdx) {
    if (this.roster && typeof this.roster.updateCard === 'function') this.roster.updateCard(this, sIdx);
    else this.updateUI();
  }

  updateUI() {
    this._isUpdatingUI = true;
    const rosterEl = document.getElementById('squadron-list');
    const budgetEl = document.getElementById('budget-counter');
    const fleetEl = document.getElementById('fleet-count');
    const scrambleBtn = document.getElementById('btn-scramble');

    this.bindHeaderPresetActions();
    this.roster.render(rosterEl, this.game.procurementSquadron, budgetEl, fleetEl, scrambleBtn);

    const mobCount = document.getElementById('mob-roster-count');
    if (mobCount) mobCount.textContent = this.game.procurementSquadron.length;

    const cleanName = this.game.squadronName || '7th Tactical Squadron';
    this.game.squadronName = cleanName;

    const dispSqName = document.getElementById('display-squadron-name');
    if (dispSqName) dispSqName.textContent = cleanName;

    if (this.shelf) this.shelf.syncActiveAircraft();
    if (typeof SaveGameManager !== 'undefined') SaveGameManager.updateHangarLoadButton();

    if (window.Persistence && this.game.procurementSquadron.length > 0) {
      window.Persistence.saveLastSquadron(this.game.procurementSquadron);
      window.Persistence.saveSquadronName(cleanName);
    }
    this._isUpdatingUI = false;
  }
}

window.ProcurementManager = ProcurementManager;
