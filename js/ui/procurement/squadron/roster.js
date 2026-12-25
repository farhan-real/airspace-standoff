/**
 * js/ui/procurement/squadron/roster.js - Squadron Roster Display Coordinator
 * In-place card replacement, preserved scroll offsets, and budget-scaled squadron limits.
 */

class ProcurementRoster {
  constructor(procurementManager) {
    this.pm = procurementManager;
    this.lastRenderKey = '';
  }

  buildRenderKey(pm, squadron) {
    return (squadron || []).map((it, idx) => {
      if (!it) return `${idx}:EMPTY`;
      const isExp = (typeof pm.isBayExpanded === 'function') ? pm.isBayExpanded(idx) : (pm.activeBayIndex === idx);
      return `${idx}:${it.specId}:${it.chosenGunId}:${JSON.stringify(it.weapons || [])}:${JSON.stringify(it.upgrades || [])}:${it.callsign}:${Boolean(it.isLead)}:${pm.activeBayIndex === idx}:${isExp}`;
    }).join('|');
  }

  syncAllExpansionStates(pm) {
    const container = document.getElementById('squadron-list');
    if (!container) {
      pm.updateUI();
      return;
    }
    const prevScroll = container.scrollTop;
    pm._suppressHeaderScroll = true;

    container.querySelectorAll('.squad-unit-card').forEach(cardEl => {
      const cardIdx = parseInt(cardEl.dataset.sidx, 10);
      const isExpanded = (typeof pm.isBayExpanded === 'function') ? pm.isBayExpanded(cardIdx) : (cardIdx === pm.activeBayIndex);
      cardEl.classList.toggle('collapsed', !isExpanded);
      const toggleBtn = cardEl.querySelector('.btn-toggle-collapse');
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
        toggleBtn.title = isExpanded ? 'Collapse card' : 'Expand card';
      }
    });

    this.lastRenderKey = this.buildRenderKey(pm, pm.game.procurementSquadron);
    this.restoreScrollIfIdle(container, prevScroll, () => { pm._suppressHeaderScroll = false; });
  }

  restoreScrollIfIdle(container, prevScroll, done) {
    container.scrollTop = prevScroll;
    let userMoved = false;
    const onMove = () => { userMoved = true; };
    container.addEventListener('touchstart', onMove, { passive: true, once: true });
    container.addEventListener('wheel', onMove, { passive: true, once: true });
    container.addEventListener('pointerdown', onMove, { passive: true, once: true });
    requestAnimationFrame(() => {
      container.removeEventListener('touchstart', onMove);
      container.removeEventListener('wheel', onMove);
      container.removeEventListener('pointerdown', onMove);
      if (!userMoved && container) container.scrollTop = prevScroll;
      if (done) done();
    });
  }

  setActiveBay(pm, sIdx, options = {}) {
    const container = document.getElementById('squadron-list');
    if (!container) {
      pm.updateUI();
      return;
    }
    const prevScroll = container.scrollTop;
    pm._suppressHeaderScroll = true;
    pm.activeBayIndex = sIdx;
    pm.targetEquipStation = null;
    if (!options.keepExpansion && typeof pm.expandOnlyBay === 'function') {
      pm.expandOnlyBay(sIdx);
    }

    container.querySelectorAll('.squad-unit-card').forEach(cardEl => {
      const cardIdx = parseInt(cardEl.dataset.sidx, 10);
      const isSelected = (cardIdx === sIdx);
      const isExpanded = (typeof pm.isBayExpanded === 'function') ? pm.isBayExpanded(cardIdx) : isSelected;
      cardEl.classList.toggle('active-bay', isSelected);
      cardEl.classList.toggle('collapsed', !isExpanded);

      const toggleBtn = cardEl.querySelector('.btn-toggle-collapse');
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
        toggleBtn.title = isExpanded ? 'Collapse card' : 'Expand card';
      }

      const titleGroup = cardEl.querySelector('.suh-title-group');
      if (titleGroup) {
        let badge = titleGroup.querySelector('.active-bay-badge');
        if (isSelected && !badge) {
          badge = document.createElement('span');
          badge.className = 'active-bay-badge';
          badge.textContent = 'SELECTED';
          const roleBadge = titleGroup.querySelector('.squad-unit-badge');
          if (roleBadge) roleBadge.insertAdjacentElement('afterend', badge);
          else titleGroup.appendChild(badge);
        } else if (!isSelected && badge) {
          badge.remove();
        }
      }
    });

    this.lastRenderKey = this.buildRenderKey(pm, pm.game.procurementSquadron);
    this.restoreScrollIfIdle(container, prevScroll, () => { pm._suppressHeaderScroll = false; });
    if (pm.shelf) pm.shelf.syncActiveAircraft();
  }

  updateCard(pm, sIdx) {
    const item = pm.game.procurementSquadron[sIdx];
    if (!item) {
      pm.updateUI();
      return;
    }
    const container = document.getElementById('squadron-list');
    if (!container) {
      pm.updateUI();
      return;
    }

    const prevScroll = container.scrollTop;
    pm._suppressHeaderScroll = true;

    const oldCard = container.querySelector(`.squad-unit-card[data-sidx="${sIdx}"]`);
    if (oldCard && typeof RosterCardBuilder !== 'undefined') {
      const newCard = RosterCardBuilder.build(pm, item, sIdx);
      if (newCard) {
        oldCard.replaceWith(newCard);
      }
    } else {
      pm._suppressHeaderScroll = false;
      pm.updateUI();
      return;
    }

    this.lastRenderKey = this.buildRenderKey(pm, pm.game.procurementSquadron);
    this.restoreScrollIfIdle(container, prevScroll, () => { pm._suppressHeaderScroll = false; });

    this.updateSummaryHeader(pm);
    if (pm.shelf) pm.shelf.syncActiveAircraft();
    if (window.Persistence && pm.game.procurementSquadron.length > 0) {
      window.Persistence.saveLastSquadron(pm.game.procurementSquadron);
    }
  }

  updateSummaryHeader(pm) {
    const budgetCounterEl = document.getElementById('budget-counter');
    const fleetCountEl = document.getElementById('fleet-count');
    const scrambleBtnEl = document.getElementById('btn-scramble');

    const aircraftMap = window.AIRCRAFT_CATALOG || {};
    const weaponsMap = window.WEAPONS_CATALOG || {};
    const upgradesMap = window.UPGRADES_CATALOG || {};

    let spent = 0;
    pm.game.procurementSquadron.forEach(item => {
      if (!item) return;
      if (aircraftMap[item.specId]) spent += Number(aircraftMap[item.specId].cost || 0);
      (item.weapons || []).forEach(wItem => {
        const wId = (typeof wItem === 'object' && wItem !== null) ? (wItem.id || wItem.specId) : wItem;
        if (weaponsMap[wId]) spent += Number(weaponsMap[wId].cost || 0);
      });
      (item.upgrades || []).forEach(uItem => {
        const uId = (typeof uItem === 'object' && uItem !== null) ? (uItem.id || uItem.specId) : uItem;
        if (upgradesMap[uId]) spent += Number(upgradesMap[uId].cost || 0);
      });
    });

    const budgetMax = pm.game.budgetMax;
    const maxUnits = pm.game.getMaxSquadronSize();
    const count = pm.game.procurementSquadron.length;
    const isOverCount = count > maxUnits;
    pm.game.budgetRemaining = budgetMax - spent;

    if (budgetCounterEl) {
      const isOver = spent > budgetMax;
      budgetCounterEl.innerHTML = `
        <span class="spent ${isOver ? 'over' : ''}">$${spent.toFixed(1)}M</span>
        <span class="cap">/ $${budgetMax.toFixed(0)}M</span>`;
      budgetCounterEl.classList.toggle('overbudget', isOver);
    }

    if (fleetCountEl) {
      fleetCountEl.textContent = `${count} / ${maxUnits} Aircraft`;
      fleetCountEl.classList.toggle('error', isOverCount);
      fleetCountEl.classList.toggle('secondary', !isOverCount);
    }
    const mobRosterCount = document.getElementById('mob-roster-count');
    if (mobRosterCount) mobRosterCount.textContent = count;
    const quickStatEl = document.getElementById('roster-quick-stat');
    if (quickStatEl) {
      quickStatEl.textContent = `${count} / ${maxUnits} aircraft assigned`;
      quickStatEl.style.color = isOverCount ? 'var(--md-error)' : '';
    }
    const collapseAllBtn = document.getElementById('btn-roster-collapse-all');
    if (collapseAllBtn) collapseAllBtn.disabled = (count === 0);
    const expandAllBtn = document.getElementById('btn-roster-expand-all');
    if (expandAllBtn) expandAllBtn.disabled = (count === 0);

    if (scrambleBtnEl) {
      const editorRandomRoster = window.MissionEditor
        && window.MissionEditor.canProvideRandomSquadron(pm.game);
      const canScramble = editorRandomRoster || (count > 0 && count <= maxUnits && spent <= budgetMax);
      scrambleBtnEl.disabled = !canScramble;
      scrambleBtnEl.textContent = editorRandomRoster ? 'LAUNCH SORTIE (EDITOR)'
        : (canScramble ? 'LAUNCH SORTIE'
          : (count === 0 ? 'ASSIGN AIRCRAFT'
            : (isOverCount ? 'SQUADRON LIMIT EXCEEDED' : 'BUDGET EXCEEDED')));
    }
  }

  render(container, squadron, budgetCounterEl, fleetCountEl, scrambleBtnEl) {
    if (!container) return;
    squadron = squadron || [];

    this.updateSummaryHeader(this.pm);

    if (squadron.length === 0) {
      this.lastRenderKey = 'EMPTY';
      container.innerHTML = `
        <div class="empty-roster-prompt" style="text-align:center;padding:32px 14px;color:#9aa0ad;font-family:var(--font-mono);font-size:0.72rem;">
          <div style="color:var(--theme-accent);font-weight:800;font-size:0.88rem;margin-bottom:6px;">NO AIRCRAFT IN SQUADRON</div>
          <p>Select aircraft from the catalog or choose a preset configuration above.</p>
        </div>`;
      return;
    }

    if (!squadron.some(it => it && it.isLead)) {
      if (squadron[0]) squadron[0].isLead = true;
    }

    if (this.pm.activeBayIndex === undefined || this.pm.activeBayIndex >= squadron.length) {
      this.pm.activeBayIndex = 0;
    }
    if (!this.pm.expandedBays) {
      this.pm.expandedBays = new Set([this.pm.activeBayIndex]);
    } else {
      Array.from(this.pm.expandedBays).forEach(idx => {
        if (idx < 0 || idx >= squadron.length) this.pm.expandedBays.delete(idx);
      });
    }

    const renderKey = this.buildRenderKey(this.pm, squadron);
    const renderableAircraftCount = squadron.filter(Boolean).length;
    if (this.lastRenderKey === renderKey && container.children.length === renderableAircraftCount) return;

    const prevScroll = container.scrollTop;
    this.lastRenderKey = renderKey;
    this.pm._suppressHeaderScroll = true;

    if (typeof RosterCardBuilder !== 'undefined') {
      const fragment = document.createDocumentFragment();
      squadron.forEach((item, sIdx) => {
        if (!item) return;
        const card = RosterCardBuilder.build(this.pm, item, sIdx);
        if (card) fragment.appendChild(card);
      });
      container.replaceChildren(fragment);
    } else {
      container.replaceChildren();
    }

    this.restoreScrollIfIdle(container, prevScroll, () => { this.pm._suppressHeaderScroll = false; });
  }
}

window.ProcurementRoster = ProcurementRoster;
