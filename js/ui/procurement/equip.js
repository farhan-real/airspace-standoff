/**
 * js/ui/procurement/equip.js - Procurement Equipment Actions, Drag-and-Drop & Hardpoint Mounting
 * Station-aware equipment router enforcing budget-scaled squadron aircraft limits.
 */

class ProcurementEquipHandler {
  constructor(procurementManager) {
    this.pm = procurementManager;
    this.initDragAndDrop();
  }

  initDragAndDrop() {
    const catalogEl = document.getElementById('armory-catalog');
    const rosterEl = document.getElementById('squadron-list');
    if (!catalogEl || !rosterEl || catalogEl._dndBound) return;
    catalogEl._dndBound = true;

    catalogEl.addEventListener('dragstart', (e) => {
      const card = e.target.closest('[data-drag-type]');
      if (!card || card.getAttribute('draggable') === 'false') {
        e.preventDefault();
        return;
      }

      const type = card.dataset.dragType;
      const id = card.dataset.dragId;
      const name = card.dataset.dragName || id;

      this.pm.draggedItem = { type, id, name };

      try {
        e.dataTransfer.setData('application/json', JSON.stringify(this.pm.draggedItem));
        e.dataTransfer.setData('text/plain', id);
        e.dataTransfer.effectAllowed = 'copy';
      } catch (err) {}

      card.classList.add('dragging');
    });

    catalogEl.addEventListener('dragend', (e) => {
      const card = e.target.closest('[data-drag-type]');
      if (card) card.classList.remove('dragging');
      this.clearDropHighlights();
      this.pm.draggedItem = null;
    });

    rosterEl.addEventListener('dragover', (e) => {
      if (!this.pm.draggedItem) return;
      e.preventDefault();

      const unitCard = e.target.closest('.squad-unit-card');
      this.clearDropHighlights(unitCard);

      if (unitCard) {
        const sIdx = parseInt(unitCard.dataset.sidx, 10);
        const isValid = this.validateDrop(sIdx, this.pm.draggedItem);
        unitCard.classList.toggle('drag-target-valid', isValid);
        unitCard.classList.toggle('drag-target-invalid', !isValid);
        e.dataTransfer.dropEffect = isValid ? 'copy' : 'none';
      } else if (this.pm.draggedItem.type === 'airframe') {
        e.dataTransfer.dropEffect = 'copy';
      } else {
        e.dataTransfer.dropEffect = 'none';
      }
    });

    rosterEl.addEventListener('dragleave', (e) => {
      const related = e.relatedTarget;
      if (!related || !rosterEl.contains(related)) {
        this.clearDropHighlights();
      }
    });

    rosterEl.addEventListener('drop', (e) => {
      if (!this.pm.draggedItem) return;
      e.preventDefault();

      const itemData = this.pm.draggedItem;
      const unitCard = e.target.closest('.squad-unit-card');
      this.clearDropHighlights();
      this.pm.draggedItem = null;

      if (unitCard) {
        const sIdx = parseInt(unitCard.dataset.sidx, 10);
        if (!isNaN(sIdx)) {
          if (itemData.type === 'airframe') {
            this.addAirframe(itemData.id);
          } else {
            let dropStation = null;
            if (e.target.closest('.internal-bay-group')) dropStation = 'INTERNAL';
            else if (e.target.closest('.external-pylons-group')) dropStation = 'EXTERNAL';
            else if (e.target.closest('.centerline-station-group')) dropStation = 'CENTERLINE';
            this.equipItemDataToSquadron(sIdx, itemData, dropStation);
          }
        }
      } else if (itemData.type === 'airframe') {
        this.addAirframe(itemData.id);
      } else if (this.pm.game.procurementSquadron.length > 0) {
        this.equipItemDirectly(itemData);
      }
    });
  }

  validateDrop(sIdx, itemData) {
    if (!itemData) return false;
    if (itemData.type === 'airframe') {
      return (this.pm.game.procurementSquadron.length < this.pm.game.getMaxSquadronSize());
    }

    const item = this.pm.game.procurementSquadron[sIdx];
    if (!item) return false;
    const spec = (window.AIRCRAFT_CATALOG || {})[item.specId];
    if (!spec) return false;

    if (itemData.type === 'gun') {
      const gun = (window.AUTOCANNONS_CATALOG || {})[itemData.id];
      if (!gun) return false;
      return window.AircraftRegistry.isGunCompatible(spec, gun);
    }

    if (itemData.type === 'weapon') {
      const wpn = (window.WEAPONS_CATALOG || {})[itemData.id];
      if (!wpn) return false;
      const ratings = ['Type S', 'Type M', 'Type H', 'Type X'];
      if (ratings.indexOf(wpn.minRating) > ratings.indexOf(spec.maxPylonRating)) return false;
      if (wpn.allowedAirframes && !wpn.allowedAirframes.includes(spec.id)) return false;

      const metrics = LoadoutMetrics.calculate(spec, item.weapons, item.upgrades, item.chosenGunId, item.isLead);
      const wSlotType = wpn.slotType || 'EXTERNAL';

      if (wSlotType === 'CENTERLINE') {
        return Boolean(metrics && metrics.hasCenterline && (metrics.centerlineUsed + wpn.slots <= metrics.centerlineCapacity));
      }
      if (wSlotType === 'INTERNAL') {
        return Boolean(metrics && (metrics.remainingInternal >= wpn.slots || metrics.remainingExternal >= wpn.slots || (metrics.hasCenterline && metrics.centerlineCapacity - metrics.centerlineUsed >= wpn.slots)));
      }
      return Boolean(metrics && (metrics.remainingExternal >= wpn.slots || (metrics.hasCenterline && metrics.centerlineCapacity - metrics.centerlineUsed >= wpn.slots)));
    }

    if (itemData.type === 'upgrade') {
      const upg = (window.UPGRADES_CATALOG || {})[itemData.id];
      if (!upg) return false;
      if ((item.upgrades || []).length >= spec.upgradeSockets) return false;
      if ((item.upgrades || []).includes(itemData.id)) return false;
      return !upg.isAllowed || upg.isAllowed(spec);
    }

    return false;
  }

  clearDropHighlights(exceptCard = null) {
    document.querySelectorAll('.squad-unit-card').forEach(c => {
      if (c !== exceptCard) {
        c.classList.remove('drag-target-valid', 'drag-target-invalid');
      }
    });
  }

  equipItemDirectly(itemData) {
    if (this.pm.game.procurementSquadron.length === 0) {
      this.pm.showAlertModal('NO AIRCRAFT', 'Add an aircraft to your squadron before equipping weapons or systems.');
      return;
    }
    const sIdx = (this.pm.activeBayIndex !== undefined && this.pm.activeBayIndex < this.pm.game.procurementSquadron.length) ? this.pm.activeBayIndex : 0;
    this.equipItemDataToSquadron(sIdx, itemData, this.pm.targetEquipStation);
  }

  addAirframe(specId) {
    const spec = window.AIRCRAFT_CATALOG[specId];
    if (!spec) throw new Error(`Airframe "${specId}" not found in AIRCRAFT_CATALOG.`);
    if (this.pm.game.budgetRemaining < spec.cost) {
      this.pm.showAlertModal('INSUFFICIENT FUNDS', `Adding ${spec.name} ($${Number(spec.cost).toFixed(1)}M) exceeds available budget.`);
      return;
    }
    const maxUnits = this.pm.game.getMaxSquadronSize();
    if (this.pm.game.procurementSquadron.length >= maxUnits) {
      this.pm.showAlertModal('LIMIT REACHED', `Maximum squadron capacity of ${maxUnits} aircraft reached for the $${this.pm.game.budgetMax.toFixed(0)}M budget tier.`);
      return;
    }
    const isFirst = (this.pm.game.procurementSquadron.length === 0);
    this.pm.game.procurementSquadron.push({
      specId: specId, chosenGunId: spec.builtInGun, weapons: [], upgrades: [], isLead: isFirst
    });
    this.pm.activeBayIndex = this.pm.game.procurementSquadron.length - 1;
    if (typeof this.pm.expandOnlyBay === 'function') this.pm.expandOnlyBay(this.pm.activeBayIndex);
    this.pm.updateUI();
  }

  cloneAirframe(sIdx) {
    const item = this.pm.game.procurementSquadron[sIdx];
    if (!item) return;
    const maxUnits = this.pm.game.getMaxSquadronSize();
    if (this.pm.game.procurementSquadron.length >= maxUnits) {
      this.pm.showAlertModal('LIMIT REACHED', `Maximum squadron capacity of ${maxUnits} aircraft reached for the $${this.pm.game.budgetMax.toFixed(0)}M budget tier.`);
      return;
    }
    const spec = (window.AIRCRAFT_CATALOG || {})[item.specId];
    const baseCost = spec ? Number(spec.cost || 0) : 0;
    const shortfall = (typeof HangarStorage !== 'undefined')
      ? HangarStorage.getLoadoutShortfallCost(this.pm.game, item.weapons || [], item.upgrades || [])
      : 0;
    if (this.pm.game.budgetRemaining < baseCost + shortfall - 1e-6) {
      this.pm.showAlertModal('INSUFFICIENT FUNDS', `Cloning this aircraft needs $${(baseCost + shortfall).toFixed(1)}M (${shortfall > 0 ? `$${shortfall.toFixed(1)}M for unstored gear` : 'airframe cost'}), exceeding remaining budget.`);
      return;
    }
    if (typeof HangarStorage !== 'undefined') {
      HangarStorage.pullLoadoutFromStorage(this.pm.game, item.weapons || [], item.upgrades || []);
    }
    const clonedWeapons = (item.weapons || []).map(w => (typeof w === 'object' && w !== null) ? { ...w } : w);
    this.pm.game.procurementSquadron.push({
      specId: item.specId, chosenGunId: item.chosenGunId, weapons: clonedWeapons, upgrades: [...(item.upgrades || [])], isLead: false
    });
    this.pm.activeBayIndex = this.pm.game.procurementSquadron.length - 1;
    if (typeof this.pm.expandOnlyBay === 'function') this.pm.expandOnlyBay(this.pm.activeBayIndex);
    this.pm.updateUI();
  }

  equipItemDataToSquadron(sIdx, itemData, targetStation = null) {
    const item = this.pm.game.procurementSquadron[sIdx];
    if (!item) return;

    if (itemData.type === 'gun') {
      const spec = window.AIRCRAFT_CATALOG[item.specId];
      const gun = window.AUTOCANNONS_CATALOG[itemData.id];
      if (!window.AircraftRegistry.isGunCompatible(spec, gun)) {
        this.pm.showAlertModal('INCOMPATIBLE', `${itemData.name} is not compatible with this aircraft.`);
        return;
      }
      item.chosenGunId = itemData.id;
    } else if (itemData.type === 'weapon') {
      const wpn = window.WEAPONS_CATALOG[itemData.id];
      const spec = window.AIRCRAFT_CATALOG[item.specId];
      if (!wpn || !spec) return;

      const ratings = ['Type S', 'Type M', 'Type H', 'Type X'];
      if (ratings.indexOf(wpn.minRating) > ratings.indexOf(spec.maxPylonRating)) {
        this.pm.showAlertModal('RATING MISMATCH', `${wpn.name} requires ${wpn.minRating} pylons, but ${spec.name} only supports up to ${spec.maxPylonRating}.`);
        return;
      }

      if (wpn.allowedAirframes && !wpn.allowedAirframes.includes(spec.id)) {
        this.pm.showAlertModal('RESTRICTED ORDNANCE', `${wpn.name} cannot be mounted on this airframe.`);
        return;
      }

      const metrics = LoadoutMetrics.calculate(spec, item.weapons, item.upgrades, item.chosenGunId, item.isLead);
      const wSlotType = wpn.slotType || 'EXTERNAL';
      let assignedStation = targetStation || this.pm.targetEquipStation;

      if (wSlotType === 'CENTERLINE') {
        if (!metrics.hasCenterline || (metrics.centerlineUsed + wpn.slots > metrics.centerlineCapacity)) {
          this.pm.showAlertModal('CENTERLINE CAPACITY EXCEEDED', `${wpn.name} (${wpn.slots} slots) exceeds centerline capacity (${metrics.centerlineCapacity} max slots).`);
          return;
        }
        assignedStation = 'CENTERLINE';
      } else if (!assignedStation) {
        if (wSlotType === 'INTERNAL' && (metrics.remainingInternal >= wpn.slots)) {
          assignedStation = 'INTERNAL';
        } else if (metrics.remainingExternal >= wpn.slots) {
          assignedStation = 'EXTERNAL';
        } else if (metrics.hasCenterline && (metrics.centerlineCapacity - metrics.centerlineUsed >= wpn.slots)) {
          assignedStation = 'CENTERLINE';
        } else {
          this.pm.showAlertModal('HARDPOINTS FULL', `Mounting ${wpn.name} (${wpn.slots} slots) exceeds available capacity on Aircraft #${sIdx + 1}.`);
          return;
        }
      } else {
        if (assignedStation === 'INTERNAL') {
          if (wSlotType !== 'INTERNAL') {
            this.pm.showAlertModal('SLOT INCOMPATIBLE', `${wpn.name} is an external munition and cannot be mounted inside the internal weapon bay.`);
            return;
          }
          if (metrics.remainingInternal < wpn.slots) {
            this.pm.showAlertModal('INTERNAL BAY FULL', `Internal weapons bay only has ${metrics.remainingInternal} slots remaining (${wpn.slots} required).`);
            return;
          }
        } else if (assignedStation === 'EXTERNAL') {
          if (wSlotType === 'CENTERLINE') {
            this.pm.showAlertModal('CENTERLINE ONLY', `${wpn.name} can only be mounted on the centerline fuselage station.`);
            return;
          }
          if (metrics.remainingExternal < wpn.slots) {
            this.pm.showAlertModal('EXTERNAL PYLONS FULL', `External pylons only have ${metrics.remainingExternal} slots remaining (${wpn.slots} required).`);
            return;
          }
        } else if (assignedStation === 'CENTERLINE') {
          if (!metrics.hasCenterline || (metrics.centerlineUsed + wpn.slots > metrics.centerlineCapacity)) {
            this.pm.showAlertModal('CENTERLINE FULL', `Centerline station only has ${metrics.centerlineCapacity - metrics.centerlineUsed} slots remaining (${wpn.slots} required).`);
            return;
          }
        }
      }

      if (typeof HangarStorage !== 'undefined' && !itemData.skipStorage) {
        if (!HangarStorage.takeFromStorage(this.pm.game, 'weapon', itemData.id)) {
          this.pm.showAlertModal('NOT IN STORAGE', `${wpn.name} is not in hangar storage. Open Buy Ordnance to purchase it first.`);
          return;
        }
      }
      item.weapons.push({ id: itemData.id, station: assignedStation });

      const updatedMetrics = LoadoutMetrics.calculate(spec, item.weapons, item.upgrades, item.chosenGunId, item.isLead);
      if (this.pm.targetEquipStation === 'EXTERNAL' && updatedMetrics.remainingExternal <= 0) {
        this.pm.targetEquipStation = null;
      } else if (this.pm.targetEquipStation === 'INTERNAL' && updatedMetrics.remainingInternal <= 0) {
        this.pm.targetEquipStation = null;
      } else if (this.pm.targetEquipStation === 'CENTERLINE' && (!updatedMetrics.hasCenterline || updatedMetrics.centerlineUsed >= updatedMetrics.centerlineCapacity)) {
        this.pm.targetEquipStation = null;
      }
    } else if (itemData.type === 'upgrade') {
      const specU = window.AIRCRAFT_CATALOG[item.specId];
      if (item.upgrades.length >= specU.upgradeSockets) {
        this.pm.showAlertModal('SLOTS FULL', `All component sockets on Aircraft #${sIdx + 1} are occupied.`);
        return;
      }
      if (item.upgrades.includes(itemData.id)) {
        this.pm.showAlertModal('ALREADY INSTALLED', 'This component is already installed on this aircraft.');
        return;
      }
      const upg = window.UPGRADES_CATALOG[itemData.id];
      if (upg && upg.isAllowed && !upg.isAllowed(specU)) {
        this.pm.showAlertModal('RESTRICTED SYSTEM', `${upg.name} is not compatible with this airframe class.`);
        return;
      }
      if (typeof HangarStorage !== 'undefined' && !itemData.skipStorage) {
        if (!HangarStorage.takeFromStorage(this.pm.game, 'upgrade', itemData.id)) {
          this.pm.showAlertModal('NOT IN STORAGE', `${upg ? upg.name : itemData.id} is not in hangar storage. Open Buy Ordnance & Systems to purchase it first.`);
          return;
        }
      }
      item.upgrades.push(itemData.id);
    }
    this.pm.activeBayIndex = sIdx;
    if (typeof this.pm.expandOnlyBay === 'function') this.pm.expandOnlyBay(sIdx);
    if (typeof AudioSys !== 'undefined') AudioSys.playClick();
    this.pm.updateSquadronCard(sIdx);
    if (this.pm.roster && typeof this.pm.roster.syncAllExpansionStates === 'function') {
      this.pm.roster.syncAllExpansionStates(this.pm);
    }
  }
}

window.ProcurementEquipHandler = ProcurementEquipHandler;
