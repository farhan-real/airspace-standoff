/**
 * js/systems/simulation/debrief/report.js - Mission debrief screen renderer and sortie archiver.
 */

class DebriefReportSystem {
  static _activeGame = null;

  static downsampleFleetHistory(history, maxPoints = 120) {
    if (!history || history.length <= maxPoints) return history || [];
    const stride = Math.ceil(history.length / maxPoints);
    return history.filter((_, idx) => idx % stride === 0 || idx === history.length - 1);
  }

  static redrawPower() {
    const screen = document.getElementById('screen-debrief');
    const powerCanvas = document.getElementById('aar-fleet-power-canvas');
    if (!screen || screen.classList.contains('inactive') || !powerCanvas) return;
    if (typeof FleetPowerRenderer !== 'undefined' && this._activeGame) {
      FleetPowerRenderer.renderCanvas(powerCanvas, this._activeGame);
    }
  }

  static archiveSortie(game, blueWon, timeStr, durSec, metrics, allPilots, topThree) {
    if (game.isMissionEditorMatch || !window.Persistence || !window.Persistence.saveTopSortie) return;
    const topPilot = allPilots.find(p => p.team === 'friendly') || allPilots[0] || null;
    const archivedTopThree = topThree.map((p, idx) => ({
      rank: idx + 1,
      callsign: p.callsign || 'Pilot',
      model: p.spec ? p.spec.id : 'JET',
      team: p.team || 'friendly',
      isAce: Boolean(p.isAce),
      kills: p.kills || 0,
      evaded: p.missilesEvadedCount || 0,
      points: p.scorePoints || 0,
      survived: p.hp > 0.05
    }));
    const archivedTimeline = (typeof AfterActionReportTimeline !== 'undefined' && AfterActionReportTimeline.getMergedTimelineEvents)
      ? AfterActionReportTimeline.getMergedTimelineEvents(game, blueWon)
      : ((game.simulation && game.simulation.timelineEvents) ? [...game.simulation.timelineEvents] : []);
    const difficultyDisplayName = (window.AI_DIFFICULTIES && window.AI_DIFFICULTIES[metrics.scoreData.diffKey])
      ? window.AI_DIFFICULTIES[metrics.scoreData.diffKey].name
      : (metrics.scoreData.diffName || metrics.scoreData.diffKey);
    window.Persistence.saveTopSortie({
      id: 'SORTIE_' + Date.now(),
      date: new Date().toLocaleDateString(),
      timeStr, durationSec: durSec,
      squadronName: game.squadronName || '7th Tactical Squadron',
      outcome: blueWon ? 'VICTORY' : 'ABORTED',
      blueWon,
      rawScore: metrics.rawBlueScore,
      timeBonus: metrics.timeBonus,
      totalScore: metrics.finalSortieScore,
      difficulty: metrics.scoreData.diffKey || game.aiDifficulty || 'VETERAN',
      difficultyName: difficultyDisplayName,
      diffMult: metrics.scoreData.diffMult,
      budgetTier: metrics.scoreData.budgetCap,
      budgetMult: metrics.scoreData.budgetMult,
      totalMult: metrics.scoreData.totalMult,
      blueLosses: game.stats.blueLosses,
      redLosses: game.stats.redLosses,
      combatSummary: {
        blueImpacts: metrics.blueImpacts, redImpacts: metrics.redImpacts,
        blueKills: metrics.blueKills, redKills: metrics.redKills,
        roeIncidents: metrics.roeIncidents, blueMissilesEvaded: metrics.blueMissilesEvaded,
        defensiveIntercepts: metrics.defensiveIntercepts
      },
      topPilot: {
        callsign: topPilot ? topPilot.callsign : 'Pilot',
        model: topPilot && topPilot.spec ? topPilot.spec.id : 'JET',
        kills: topPilot ? topPilot.kills : 0,
        points: topPilot ? topPilot.scorePoints : 0
      },
      topPilots: archivedTopThree,
      timeline: archivedTimeline,
      fleetPower: this.downsampleFleetHistory((game.simulation && game.simulation.fleetStrengthHistory) || []),
      replay: window.AfterActionReplay && typeof window.AfterActionReplay.encode === 'function'
        ? window.AfterActionReplay.encode((game.simulation && game.simulation.replaySnapshots) || [])
        : null,
      pilots: allPilots.filter(p => p.team === 'friendly').map(p => ({
        callsign: p.callsign || 'Pilot',
        model: p.spec ? p.spec.id : 'JET',
        kills: p.kills || 0,
        scorePoints: p.scorePoints || 0,
        survived: p.hp > 0.05
      }))
    });
  }

  static renderSortieSummary(game, blueWon, msg) {
    this._activeGame = game;
    if (typeof AudioSys !== 'undefined' && typeof AudioSys.stopCombat === 'function') AudioSys.stopCombat();
    const hudContainer = document.getElementById('hud-container');
    const procModal = document.getElementById('procurement-modal');
    if (hudContainer) hudContainer.classList.add('hidden');
    if (procModal) {
      procModal.classList.remove('hidden', 'overlay-from-combat');
      procModal.classList.add('active', 'debrief-mode');
    }

    const router = game.procurement && game.procurement.router;
    const debriefCtrl = game.procurement && game.procurement.debriefScreen;
    if (debriefCtrl) {
      debriefCtrl._needsEditorRestore = true;
      if (typeof debriefCtrl.mount === 'function') debriefCtrl.mount();
    }
    if (router) router.go('debrief', { instant: true, replace: true });

    const screen = document.getElementById('screen-debrief');
    if (!screen) return;

    const tEl = document.getElementById('game-over-title');
    const dEl = document.getElementById('game-over-desc');
    const sEl = document.getElementById('game-over-stats');
    const outcomeChip = document.getElementById('debrief-outcome-chip');
    const unrankedChip = document.getElementById('debrief-unranked-chip');
    const podiumEl = document.getElementById('ace-podium-cards');
    const fullRosterContainer = document.getElementById('aar-full-roster-content');

    const sortieElapsed = game.simulation && Number.isFinite(game.simulation.elapsedTimeSec)
      ? game.simulation.elapsedTimeSec
      : (performance.now() - (game.matchStartTime || performance.now())) / 1000;
    const durSec = Math.max(1, Math.round(sortieElapsed));
    const timeStr = `${String(Math.floor(durSec / 60)).padStart(2, '0')}:${String(durSec % 60).padStart(2, '0')}`;

    if (tEl) {
      tEl.textContent = blueWon ? 'Mission Successful' : 'Mission Aborted';
      tEl.style.color = blueWon ? 'var(--md-primary)' : 'var(--md-error)';
    }
    if (outcomeChip) {
      outcomeChip.textContent = blueWon ? 'VICTORY' : 'ABORTED';
      outcomeChip.className = `m3-chip round ${blueWon ? 'primary' : 'error'}`;
    }
    if (unrankedChip) {
      unrankedChip.classList.toggle('hidden', !game.isMissionEditorMatch);
    }
    if (dEl) {
      const sortieNote = game.isMissionEditorMatch ? ' (Custom editor sortie, not ranked on leaderboard)' : '';
      dEl.textContent = `${msg || 'Operational summary'}${sortieNote}`;
    }

    const allPilots = [...game.alliedAircraft, ...game.hostileAircraft];
    allPilots.sort((a, b) => (b.scorePoints || 0) - (a.scorePoints || 0));
    const topThree = allPilots.slice(0, 3);

    if (podiumEl) {
      const rankNames = ['Top Pilot', '2nd Score', '3rd Score'];
      podiumEl.innerHTML = topThree.map((p, idx) => {
        const isBlue = p.team === 'friendly';
        const teamClass = isBlue ? 'team-blue' : 'team-red';
        const badgeClass = isBlue ? 'blue' : 'red';
        const teamLabel = isBlue ? 'BLUE' : 'RED';
        const aceIcon = p.isAce ? '<img src="icons/diamond.svg" width="9" height="9" alt="Ace" style="vertical-align:middle;margin-left:2px;">' : '';
        return `
          <div class="ace-card rank-${idx + 1} ${teamClass}">
            <div class="ace-rank-title">
              <span>#${idx + 1} ${rankNames[idx]}</span>
              <span class="ace-team-badge ${badgeClass}">${p.isAce ? `${teamLabel} ACE${aceIcon}` : teamLabel}</span>
            </div>
            <div class="ace-callsign">${p.callsign || 'PILOT'}</div>
            <div class="ace-sub">${p.spec ? p.spec.name : 'AIRCRAFT'} &middot; ${p.squadronName || (isBlue ? 'Allied Wing' : 'Hostile Wing')}</div>
            <div class="ace-stats">
              <span>KILLS <b>${p.kills || 0}</b></span>
              <span>EVADED <b>${p.missilesEvadedCount || 0}</b></span>
              <span>PTS <b style="color:${isBlue ? 'var(--md-primary)' : 'var(--md-error)'};">${(p.scorePoints || 0).toLocaleString()}</b></span>
            </div>
          </div>`;
      }).join('');
    }

    if (fullRosterContainer) {
      const rowsHtml = allPilots.map((p, i) => {
        const isBlue = p.team === 'friendly';
        const col = isBlue ? 'var(--md-primary)' : 'var(--md-error)';
        const isAlive = p.hp > 0.05;
        const statusStr = isAlive
          ? `<b style="color:var(--stat-tier-2);">SURVIVED (${Math.max(1, Math.round(p.hp))} HP)</b>`
          : `<span style="color:var(--md-error);">DESTROYED</span>`;
        const aceBadge = p.isAce ? `<img src="icons/diamond.svg" width="10" height="10" alt="Ace" style="vertical-align:middle;margin-left:3px;" title="Ace Pilot">` : '';
        const rankClass = i === 0 ? 'rank-gold' : (i === 1 ? 'rank-silver' : (i === 2 ? 'rank-bronze' : 'rank-standard'));
        return `
          <tr class="${isBlue ? 'team-blue' : 'team-red'} ${i === 0 ? 'top-scoring-row' : ''}">
            <td><span class="leaderboard-rank-tag ${rankClass}">#${i + 1}</span></td>
            <td style="color:${col};font-weight:700;">${p.callsign || 'PILOT'}${aceBadge}</td>
            <td>${p.spec ? p.spec.id : 'AIRCRAFT'}</td>
            <td><b style="color:${col};">${isBlue ? 'BLUE' : 'RED'}</b></td>
            <td style="color:var(--md-on-surface);font-family:var(--font-mono);">${p.kills || 0}</td>
            <td style="font-family:var(--font-mono);">${p.missilesEvadedCount || 0}</td>
            <td style="color:${col};font-weight:700;font-family:var(--font-mono);">${(p.scorePoints || 0).toLocaleString()}</td>
            <td>${statusStr}</td>
          </tr>`;
      }).join('');
      fullRosterContainer.innerHTML = `
        <table class="debrief-table">
          <thead><tr><th>RANK</th><th>CALLSIGN</th><th>AIRCRAFT</th><th>FORCE</th><th>KILLS</th><th>EVADED</th><th>POINTS</th><th>STATUS</th></tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>`;
    }

    const metrics = AARStatsCalculator.computeSortieMetrics(game, blueWon, durSec);
    if (sEl) sEl.innerHTML = AARStatsCalculator.generateReportHtml(game, blueWon, timeStr, metrics);
    if (typeof AfterActionReportTimeline !== 'undefined') AfterActionReportTimeline.renderTimeline(game, blueWon);
    this.archiveSortie(game, blueWon, timeStr, durSec, metrics, allPilots, topThree);

    const toggleRosterBtn = document.getElementById('btn-toggle-aar-roster');
    if (toggleRosterBtn && fullRosterContainer) {
      fullRosterContainer.classList.remove('hidden');
      fullRosterContainer.style.display = 'block';
      toggleRosterBtn.textContent = 'Collapse';
      toggleRosterBtn.onclick = (e) => {
        e.preventDefault();
        const isHidden = fullRosterContainer.classList.contains('hidden') || fullRosterContainer.style.display === 'none';
        fullRosterContainer.classList.toggle('hidden', !isHidden);
        fullRosterContainer.style.display = isHidden ? 'block' : 'none';
        toggleRosterBtn.textContent = isHidden ? 'Collapse' : 'Expand';
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    }

    const goHangar = () => {
      if (debriefCtrl) debriefCtrl.cleanup();
      game.returnToHangar();
      if (typeof AudioSys !== 'undefined') AudioSys.playClick();
    };
    const restartBtn = document.getElementById('btn-restart');
    const headReturnBtn = document.getElementById('debrief-head-return');
    if (restartBtn) restartBtn.onclick = goHangar;
    if (headReturnBtn) headReturnBtn.onclick = goHangar;

    const goRanks = () => {
      if (typeof LeaderboardUI !== 'undefined' && typeof LeaderboardUI.open === 'function') {
        LeaderboardUI.open();
      }
    };
    const lbBtn = document.getElementById('btn-debrief-leaderboard');
    const lbTopBtn = document.getElementById('debrief-btn-ranks-top');
    if (lbBtn) lbBtn.onclick = goRanks;
    if (lbTopBtn) lbTopBtn.onclick = goRanks;

    const bodyEl = document.getElementById('debrief-scroll-body');
    if (bodyEl) bodyEl.scrollTop = 0;

    if (this._powerResizeHandler) window.removeEventListener('resize', this._powerResizeHandler);
    this._powerResizeHandler = () => this.redrawPower();
    window.addEventListener('resize', this._powerResizeHandler);
    requestAnimationFrame(() => this.redrawPower());

    if (window.AfterActionReplay && typeof window.AfterActionReplay.show === 'function') {
      window.AfterActionReplay.show(game);
    }
  }
}

window.DebriefReportSystem = DebriefReportSystem;
