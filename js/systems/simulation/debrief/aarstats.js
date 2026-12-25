/**
 * AIRSPACE STANDOFF: AAR Stats & Multiplier Calculator Submodule
 */

class AARStatsCalculator {
  static computeSortieMetrics(game, blueWon, durSec) {
    const scoreData = game.simulation.scoring.getScoreMultipliers();
    const timeBonus = game.simulation.scoring.calcTimeBonus(durSec, blueWon);

    const engagementEvents = (game.simulation && game.simulation.timelineEvents) || [];
    const blueKills = engagementEvents.filter(event => (event.type === 'kill' || event.type === 'ace-kill') && event.team === 'friendly').length;
    const redKills = engagementEvents.filter(event => (event.type === 'kill' || event.type === 'ace-kill') && event.team === 'hostile').length;
    const blueImpacts = engagementEvents.filter(event => event.type === 'hit' && event.team === 'friendly').length + blueKills;
    const redImpacts = engagementEvents.filter(event => event.type === 'hit' && event.team === 'hostile').length + redKills;
    const roeIncidents = engagementEvents.filter(event => event.type === 'roe_penalty').length;
    const blueMissilesEvaded = (game.alliedAircraft || []).reduce((sum, pilot) => sum + (pilot.missilesEvadedCount || 0), 0);
    const defensiveIntercepts = (game.stats && game.stats.defensiveIntercepts) || 0;

    const rawBlueScore = Number.isFinite(game.vpAlly) ? game.vpAlly : 0;
    const adjustedRawScore = rawBlueScore + timeBonus;
    const finalSortieScore = Math.round(adjustedRawScore * scoreData.totalMult);

    return {
      scoreData, timeBonus, rawBlueScore, adjustedRawScore, finalSortieScore,
      blueKills, redKills, blueImpacts, redImpacts, roeIncidents,
      blueMissilesEvaded, defensiveIntercepts
    };
  }

  static generateReportHtml(game, blueWon, timeStr, metrics) {
    const { scoreData, timeBonus, rawBlueScore, adjustedRawScore, finalSortieScore } = metrics;
    const diffLabel = (window.AI_DIFFICULTIES && window.AI_DIFFICULTIES[scoreData.diffKey])
      ? window.AI_DIFFICULTIES[scoreData.diffKey].name
      : (scoreData.diffName || scoreData.diffKey);
    const budgetCap = scoreData.budgetCap || 400;
    const ordnanceExpended = (game.stats && game.stats.missilesLaunched !== undefined) ? game.stats.missilesLaunched : 0;
    const blueLosses = (game.stats && game.stats.blueLosses !== undefined) ? game.stats.blueLosses : 0;
    const redLosses = (game.stats && game.stats.redLosses !== undefined) ? game.stats.redLosses : 0;

    let bannerStatus = blueWon ? 'MISSION SUCCESSFUL' : 'MISSION ABORTED';
    if (blueWon && finalSortieScore < 0) {
      bannerStatus = 'MISSION COMPLETED - ROE VIOLATIONS';
    }

    return `
      <div class="aar-report-section">
        <div class="aar-score-banner ${blueWon && finalSortieScore >= 0 ? 'victory' : 'defeat'}">
          <div class="aar-banner-lead">
            <span class="aar-banner-status">${bannerStatus}</span>
            <span class="aar-banner-sub">Final score (${adjustedRawScore.toLocaleString()} x ${scoreData.totalMult.toFixed(2)})</span>
          </div>
          <div class="aar-banner-score">
            <span class="aar-score-num" style="color:${finalSortieScore < 0 ? 'var(--md-error)' : 'var(--md-on-surface)'};">${finalSortieScore.toLocaleString()}</span>
            <span class="aar-score-unit">PTS</span>
          </div>
        </div>

        <div class="aar-report-grid">
          <div class="aar-report-card">
            <div class="aar-card-head">
              <span class="aar-card-title">Sortie Summary</span>
              <span class="aar-card-badge">LOG</span>
            </div>
            <div class="aar-metrics-table">
              <div class="aar-metric-row"><span>Duration</span><b style="color:var(--md-primary);">${timeStr}</b></div>
              <div class="aar-metric-row"><span>Speed Time Bonus</span><b style="color:var(--stat-tier-2);">+${timeBonus.toLocaleString()} VP</b></div>
              <div class="aar-metric-row"><span>Ordnance Fired</span><b>${ordnanceExpended}</b></div>
              <div class="aar-metric-row"><span>Allied Losses (Blue)</span><b style="color:${blueLosses > 0 ? 'var(--md-error)' : 'var(--md-primary)'};">${blueLosses}</b></div>
              <div class="aar-metric-row"><span>Hostile Losses (Red)</span><b style="color:${redLosses > 0 ? 'var(--md-error)' : 'var(--md-on-surface-variant)'};">${redLosses}</b></div>
            </div>
          </div>

          <div class="aar-report-card">
            <div class="aar-card-head">
              <span class="aar-card-title">Performance Evaluation</span>
              <span class="aar-card-badge highlight">SCORE</span>
            </div>
            <div class="aar-metrics-table">
              <div class="aar-metric-row"><span>Base Combat VP</span><b><span style="color:${rawBlueScore < 0 ? 'var(--md-error)' : 'var(--md-primary)'};">Blue ${rawBlueScore.toLocaleString()}</span> : <span style="color:var(--md-error);">Red ${(game.vpHostile || 0).toLocaleString()}</span></b></div>
              <div class="aar-metric-row"><span>Adjusted Base VP</span><b style="color:${adjustedRawScore < 0 ? 'var(--md-error)' : 'var(--stat-tier-2)'};">${adjustedRawScore.toLocaleString()} VP</b></div>
              <div class="aar-metric-row"><span>Difficulty (${diffLabel})</span><b style="color:var(--md-primary);">x${scoreData.diffMult.toFixed(2)}</b></div>
              <div class="aar-metric-row"><span>Budget Tier (${budgetCap}M)</span><b style="color:var(--md-tertiary);">x${scoreData.budgetMult.toFixed(2)}</b></div>
              <div class="aar-metric-row"><span>Final Multiplier</span><b style="color:var(--stat-tier-2);">x${scoreData.totalMult.toFixed(2)}</b></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

window.AARStatsCalculator = AARStatsCalculator;