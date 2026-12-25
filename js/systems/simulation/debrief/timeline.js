/**
 * AIRSPACE STANDOFF: After Action Report Engagement Timeline Submodule
 * Synchronized timeline events with exact mathematical point alignment.
 */

class AfterActionReportTimeline {
  static getMergedTimelineEvents(game, blueWon = false) {
    if (!game || !game.simulation) return [];
    const events = (game.simulation && game.simulation.timelineEvents) ? [...game.simulation.timelineEvents] : [];

    const scoreLog = (game.simulation && game.simulation.scoreLog) ? game.simulation.scoreLog : [];
    for (const logItem of scoreLog) {
      if (!logItem || !logItem.reason) continue;
      const isPenalty = logItem.points < 0;
      if (isPenalty) {
        const alreadyPresent = events.some(ev => ev.type === 'roe_penalty' && (ev.reason === logItem.reason || ev.points === logItem.points));
        if (!alreadyPresent) {
          events.push({
            time: logItem.time || '00:00',
            type: 'roe_penalty',
            team: logItem.team || 'friendly',
            source: game.squadronName || 'Flight',
            sourceType: 'AIRCRAFT',
            target: 'BOGEY [?]',
            targetType: 'UNVERIFIED',
            reason: logItem.reason,
            points: logItem.points
          });
        }
      }
    }

    if (blueWon) {
      const elapsed = game.simulation && Number.isFinite(game.simulation.elapsedTimeSec)
        ? game.simulation.elapsedTimeSec
        : (performance.now() - (game.matchStartTime || performance.now())) / 1000;
      const durSec = Math.max(1, Math.round(elapsed));
      const timeBonus = (game.simulation && game.simulation.scoring)
        ? game.simulation.scoring.calcTimeBonus(durSec, blueWon)
        : 0;

      const hasTimeBonus = events.some(ev => ev.type === 'time_bonus');
      if (timeBonus > 0 && !hasTimeBonus) {
        events.push({
          time: game.simulation.getElapsedTimeString ? game.simulation.getElapsedTimeString() : '00:00',
          type: 'time_bonus',
          team: 'friendly',
          source: game.squadronName || 'Blue Coalition',
          sourceType: 'SPEED BONUS',
          target: 'Mission Objective',
          targetType: 'SPEED RUN',
          points: timeBonus
        });
      }

      const hasVictory = events.some(ev => ev.type === 'victory');
      if (!hasVictory) {
        events.push({
          time: game.simulation.getElapsedTimeString ? game.simulation.getElapsedTimeString() : '00:00',
          type: 'victory',
          team: 'friendly',
          source: game.squadronName || 'Blue Coalition',
          sourceType: 'FLEET',
          target: 'Hostile Airspace',
          targetType: 'THEATER',
          weapon: 'Air Superiority',
          isSalvo: false,
          salvoCount: 1,
          salvoBreakdown: ''
        });
      }
    }

    return events;
  }

  static renderTimeline(game, blueWon = false) {
    const timelineListEl = document.getElementById('aar-timeline-list');
    const toggleTimelineBtn = document.getElementById('btn-toggle-aar-timeline');
    if (!timelineListEl || !game || !game.simulation) return;

    const recordedEvents = AfterActionReportTimeline.getMergedTimelineEvents(game, blueWon);

    if (recordedEvents.length === 0) {
      timelineListEl.innerHTML = `
        <div class="timeline-entry">
          <div class="timeline-main-info">
            <span class="timeline-time">[00:00]</span>
            <span style="color:#8494ab;font-style:italic;">No combat engagements logged for this sortie.</span>
          </div>
          <b style="color:#8494ab;">0 VP</b>
        </div>
      `;
    } else {
      timelineListEl.innerHTML = recordedEvents.map(ev => {
        const isKill = ev.type === 'kill' || ev.type === 'ace-kill';
        const isRoe = ev.type === 'roe_penalty';
        const isHit = ev.type === 'hit';
        const isTimeBonus = ev.type === 'time_bonus';
        const isVictory = ev.type === 'victory';
        const isBlue = (ev.team === 'friendly');
        const teamClass = isBlue ? 'team-blue' : 'team-red';
        const col = isVictory ? 'var(--stat-tier-2)' : (ev.type === 'ace-kill' ? (isBlue ? 'var(--md-secondary)' : 'var(--md-error)') : (isTimeBonus ? 'var(--md-tertiary)' : (isKill ? (isBlue ? 'var(--md-primary)' : 'var(--md-error)') : (isRoe ? 'var(--md-error)' : (isHit ? (isBlue ? 'var(--md-primary)' : 'var(--md-error)') : 'var(--md-on-surface-variant)')))));
        const teamStr = isVictory ? 'VICTORY' : (isTimeBonus ? 'TIME BONUS' : (ev.type === 'ace-kill' ? 'LEADER DOWN' : (ev.team ? (isBlue ? 'BLUE' : 'RED') : '')));

        if (isVictory) {
          return `
            <div class="timeline-entry victory-entry">
              <div class="timeline-main-info">
                <span class="timeline-time">[${ev.time}]</span>
                <b style="color:var(--stat-tier-2);">[MISSION COMPLETE]</b>
                <span class="timeline-combatant"><b>${ev.source}</b> secured theater air dominance</span>
              </div>
              <b style="color:var(--stat-tier-2);white-space:nowrap;">AIR DOMINANCE</b>
            </div>
          `;
        } else if (isTimeBonus) {
          return `
            <div class="timeline-entry time-bonus-entry">
              <div class="timeline-main-info">
                <span class="timeline-time">[${ev.time}]</span>
                <b style="color:var(--md-tertiary);">[SPEED BONUS]</b>
                <span>Rapid air neutralization speed bonus</span>
              </div>
              <b style="color:var(--md-tertiary);white-space:nowrap;">+${ev.points} VP</b>
            </div>
          `;
        } else if (isKill) {
          const salvoBadge = ev.isSalvo ? `<span class="timeline-salvo-badge" style="color:${isBlue ? 'var(--md-primary)' : 'var(--md-error)'};font-size:0.56rem;margin-left:4px;">[Salvo: ${ev.salvoBreakdown || ('x' + ev.salvoCount)}]</span>` : '';
          return `
            <div class="timeline-entry ${ev.type === 'ace-kill' ? 'ace-kill' : 'kill'} ${teamClass}">
              <div class="timeline-main-info">
                <span class="timeline-time">[${ev.time}]</span>
                <b style="color:${col};">[${teamStr}]</b>
                <span class="timeline-combatant"><b>${ev.source}</b> (${ev.sourceType || 'AIRCRAFT'})</span>
                <span>destroyed</span>
                <span class="timeline-combatant"><b>${ev.target}</b> (${ev.targetType || 'TARGET'})</span>
                <span class="timeline-weapon-tag">using <b>${ev.weapon || 'Missile'}</b></span>
                ${salvoBadge}
              </div>
              <b style="color:${col};white-space:nowrap;">+${ev.points} VP</b>
            </div>
          `;
        } else if (isHit) {
          const salvoBadge = ev.isSalvo ? `<span class="timeline-salvo-badge" style="color:${isBlue ? 'var(--md-primary)' : 'var(--md-error)'};font-size:0.56rem;margin-left:4px;">[Salvo: ${ev.salvoBreakdown || ('x' + ev.salvoCount)}]</span>` : '';
          const dmg = (typeof ev.damage === 'number' && Number.isFinite(ev.damage)) ? Number(ev.damage.toFixed(1)) : (ev.damage || 2);
          return `
            <div class="timeline-entry hit ${teamClass}">
              <div class="timeline-main-info">
                <span class="timeline-time">[${ev.time}]</span>
                <b style="color:${col};">[${teamStr}]</b>
                <span class="timeline-combatant"><b>${ev.source}</b> (${ev.sourceType || 'AIRCRAFT'})</span>
                <span>struck</span>
                <span class="timeline-combatant"><b>${ev.target}</b> (${ev.targetType || 'TARGET'})</span>
                <span class="timeline-weapon-tag">with <b>${ev.weapon || 'Missile'}</b> (-${dmg} HP)</span>
                ${salvoBadge}
              </div>
              <b style="color:${isBlue ? 'var(--md-on-surface-variant)' : 'var(--md-error)'};white-space:nowrap;">STRIKE</b>
            </div>
          `;
        } else if (isRoe) {
          const reasonText = ev.reason ? ev.reason : `Civilian aircraft <b>${ev.target}</b> destroyed`;
          return `
            <div class="timeline-entry roe">
              <div class="timeline-main-info">
                <span class="timeline-time">[${ev.time}]</span>
                <b style="color:var(--md-error);">[ROE PENALTY]</b>
                <span>${ev.source ? `<b>${ev.source}</b>: ` : ''}${reasonText}</span>
              </div>
              <b style="color:var(--md-error);white-space:nowrap;">${ev.points} VP</b>
            </div>
          `;
        } else {
          return `
            <div class="timeline-entry">
              <div class="timeline-main-info">
                <span class="timeline-time">[${ev.time}]</span>
                <span>${ev.target || ev.reason || 'Combat Event'}</span>
              </div>
              <b>${ev.points || 0} VP</b>
            </div>
          `;
        }
      }).join('');
    }

    if (blueWon) {
      timelineListEl.classList.remove('hidden');
      timelineListEl.style.display = 'flex';
      if (toggleTimelineBtn) toggleTimelineBtn.textContent = 'COLLAPSE TIMELINE';
    } else {
      timelineListEl.classList.add('hidden');
      timelineListEl.style.display = 'none';
      if (toggleTimelineBtn) toggleTimelineBtn.textContent = 'EXPAND TIMELINE';
    }

    if (toggleTimelineBtn) {
      toggleTimelineBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const isHidden = timelineListEl.classList.contains('hidden') || timelineListEl.style.display === 'none';
        if (isHidden) {
          timelineListEl.classList.remove('hidden');
          timelineListEl.style.display = 'flex';
          toggleTimelineBtn.textContent = 'COLLAPSE TIMELINE';
          try {
            timelineListEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          } catch (err) {}
        } else {
          timelineListEl.classList.add('hidden');
          timelineListEl.style.display = 'none';
          toggleTimelineBtn.textContent = 'EXPAND TIMELINE';
        }
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    }
  }
}

window.AfterActionReportTimeline = AfterActionReportTimeline;