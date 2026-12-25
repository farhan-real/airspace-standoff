/**
 * AIRSPACE STANDOFF: Procurement Action Dispatcher Submodule
 */

class ProcurementActionDispatcher {
  static setLeadAirframe(procurementManager, sIdx) {
    procurementManager.game.procurementSquadron.forEach((item, idx) => { item.isLead = (idx === sIdx); });
    procurementManager.activeBayIndex = sIdx;
    if (typeof procurementManager.expandOnlyBay === 'function') procurementManager.expandOnlyBay(sIdx);
    procurementManager.updateUI();
    if (typeof AudioSys !== 'undefined') AudioSys.playClick();
  }

  static saveSquadronBayConfig(procurementManager, sIdx, callback) {
    const item = procurementManager.game.procurementSquadron[sIdx];
    if (!item) return;
    const spec = (window.AIRCRAFT_CATALOG || {})[item.specId] || {};
    const defName = `${item.callsign || spec.name} Config`;

    procurementManager.showPromptModal('SAVE PRESET', `Save Aircraft #${sIdx + 1} configuration as a preset:`, defName, async (name) => {
      if (name && name.trim()) {
        const cleanName = name.trim();
        const candidate = {
          name: cleanName, specId: item.specId, roleCategory: 'CUSTOM', chosenGunId: item.chosenGunId || 'M61A2',
          weapons: [...(item.weapons || [])], upgrades: [...(item.upgrades || [])],
          desc: `User configuration based on ${spec.name} (${item.callsign}).`
        };
        if (typeof PresetExchange !== 'undefined' && typeof PresetConflictModal !== 'undefined') {
          const customs = procurementManager.customLoadouts.getCustomTemplates();
          const defaults = procurementManager.customLoadouts.getDefaultTemplates();
          const conflict = PresetExchange.findAircraftConflict(candidate, customs, defaults);
          if (conflict) {
            const choice = await PresetConflictModal.prompt(conflict);
            if (choice !== 'incoming') return;
            if (conflict.existing.key !== cleanName) {
              procurementManager.customLoadouts.deleteTemplate(conflict.existing.key);
            }
          }
        }
        procurementManager.customLoadouts.saveTemplate(cleanName, candidate);
        procurementManager.showAlertModal('PRESET SAVED', `Configuration "${cleanName}" saved to preset library.`);
        if (callback) callback();
      }
    });
  }

  static applyBuiltinPreset(procurementManager, type) {
    procurementManager.game.procurementSquadron = ProcurementPresets.getBuiltinPreset(type);
    if (procurementManager.game.procurementSquadron.length > 0 && !procurementManager.game.procurementSquadron.some(it => it && it.isLead)) {
      procurementManager.game.procurementSquadron[0].isLead = true;
    }
    procurementManager.activeBayIndex = 0;
    if (typeof procurementManager.expandOnlyBay === 'function') procurementManager.expandOnlyBay(0);
    const win = document.querySelector('.procurement-window');
    if (win) win.classList.remove('header-hidden');
    procurementManager.updateUI();
    procurementManager.renderCatalog();
  }

  static applyCustomPreset(procurementManager, name) {
    const data = procurementManager.customLoadouts.load(name);
    if (data) {
      procurementManager.game.procurementSquadron = data;
      if (procurementManager.game.procurementSquadron.length > 0 && !procurementManager.game.procurementSquadron.some(it => it && it.isLead)) {
        procurementManager.game.procurementSquadron[0].isLead = true;
      }
      procurementManager.activeBayIndex = 0;
      if (typeof procurementManager.expandOnlyBay === 'function') procurementManager.expandOnlyBay(0);
      const win = document.querySelector('.procurement-window');
      if (win) win.classList.remove('header-hidden');
      procurementManager.updateUI();
      procurementManager.renderCatalog();
    }
  }

  static clearSquadron(procurementManager) {
    if (typeof HangarStorage !== 'undefined') {
      (procurementManager.game.procurementSquadron || []).forEach(it => {
        HangarStorage.returnLoadoutToStorage(procurementManager.game, it);
      });
    }
    procurementManager.game.procurementSquadron = [];
    procurementManager.activeBayIndex = 0;
    if (procurementManager.expandedBays) procurementManager.expandedBays.clear();
    procurementManager.updateUI();
    procurementManager.renderCatalog();
  }
}

window.ProcurementActionDispatcher = ProcurementActionDispatcher;