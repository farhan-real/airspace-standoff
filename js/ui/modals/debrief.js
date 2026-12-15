/* AIRSPACE STANDOFF: Modal Templates - Debriefing & Replay */

class ModalDebriefTemplate {
  static ensure() {
    if (document.getElementById('game-over-modal')) return;
    let container = document.getElementById('modal-debrief-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'modal-debrief-container';
      document.body.appendChild(container);
    }
    container.innerHTML = `
      <div id="game-over-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="game-over-title">
        <div class="game-over-dialog">
          <div class="after-action-header">
            <h2 id="game-over-title">MISSION DEBRIEF</h2>
            <span id="game-over-desc" class="after-action-subtitle">OPERATIONAL SUMMARY</span>
          </div>

          <div class="after-action-body">
            <div class="ace-podium-section">
              <div class="strip-subhead" style="color: var(--color-ice-highlight);">FLIGHT PERFORMANCE SUMMARY</div>
              <div class="ace-podium-grid" id="ace-podium-cards"></div>
            </div>

            <div id="game-over-stats"></div>

            <div class="aar-fleet-power-box">
              <div class="aar-replay-heading">
                <span class="strip-subhead" style="color: var(--color-ice-highlight); margin:0; border-bottom: none;">FLEET STRENGTH OVER TIME</span>
                <span class="aar-replay-status">NET COMBAT POWER ADVANTAGE</span>
              </div>
              <div class="inspection-graph-canvas-wrap">
                <canvas id="aar-fleet-power-canvas" class="inspection-graph-canvas" aria-label="Fleet strength over time graph"></canvas>
              </div>
            </div>

            <div class="aar-replay-container">
              <div class="aar-replay-heading">
                <span class="strip-subhead" style="color: var(--color-ice-highlight); margin:0; border-bottom: none;">SORTIE REPLAY</span>
                <span id="aar-replay-status" class="aar-replay-status">RECORDED BATTLE PLAYBACK</span>
              </div>
              <canvas id="aar-replay-canvas" class="aar-replay-canvas" aria-label="Sortie replay of the completed mission"></canvas>
              <div class="aar-replay-controls">
                <button type="button" id="btn-aar-replay-play" class="hud-btn small aar-replay-play">PLAY</button>
                <button type="button" id="btn-aar-replay-restart" class="hud-btn small aar-replay-restart">RESTART</button>
                <button type="button" id="btn-aar-replay-speed" class="hud-btn small aar-replay-speed">1x SPEED</button>
                <input type="range" id="aar-replay-slider" class="aar-replay-slider" min="0" max="1" step="0.1" value="0" aria-label="Replay position">
                <span id="aar-replay-clock" class="aar-replay-clock">00:00 / 00:00</span>
              </div>
              <div id="aar-replay-events" class="aar-replay-events" aria-label="Replay event jump points"></div>
            </div>

            <div class="aar-full-roster-box">
              <div class="aar-roster-toggle-row">
                <span class="strip-subhead" style="color: var(--color-ice-highlight); margin:0; border-bottom: none;">PARTICIPATING AIRCRAFT &bull; STATUS REPORT</span>
                <button type="button" id="btn-toggle-aar-roster" class="hud-btn small">COLLAPSE</button>
              </div>
              <div id="aar-full-roster-content" class="aar-roster-content" tabindex="0" role="region" aria-label="Participating aircraft status table"></div>
            </div>

            <div class="aar-timeline-container">
              <div class="aar-timeline-toggle-row">
                <span class="strip-subhead" style="color: var(--color-ice-highlight); margin:0; border-bottom: none;">ENGAGEMENT TIMELINE</span>
                <button type="button" id="btn-toggle-aar-timeline" class="hud-btn small">EXPAND TIMELINE</button>
              </div>
              <div id="aar-timeline-list" class="aar-timeline-content hidden"></div>
            </div>
          </div>

          <div class="after-action-footer">
            <button type="button" id="btn-restart" class="scramble-btn" style="width:100%;">RETURN TO HANGAR</button>
          </div>
        </div>
      </div>`;
  }
}

window.ModalDebriefTemplate = ModalDebriefTemplate;