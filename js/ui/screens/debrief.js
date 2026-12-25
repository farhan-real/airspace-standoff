/**
 * js/ui/screens/debrief.js - Full-viewport M3 Expressive Mission Debrief screen.
 */

class DebriefScreenController {
  constructor(pm, router) {
    this.pm = pm;
    this.router = router;
    this.el = document.getElementById('screen-debrief');
    this._needsEditorRestore = false;
  }

  onEnter() {
    this.mount();
    const proc = document.getElementById('procurement-modal');
    if (proc) proc.classList.add('debrief-mode');
    if (typeof window.DebriefReportSystem !== 'undefined' && typeof window.DebriefReportSystem.redrawPower === 'function') {
      requestAnimationFrame(() => window.DebriefReportSystem.redrawPower());
    }
  }

  onLeave(nextScreenId) {
    const proc = document.getElementById('procurement-modal');
    if (proc) proc.classList.remove('debrief-mode');
    if (nextScreenId === 'leaderboard') {
      if (window.AfterActionReplay && typeof window.AfterActionReplay.instance !== 'undefined' && window.AfterActionReplay.instance) {
        window.AfterActionReplay.instance.pause();
      }
      return;
    }
    this.cleanup();
  }

  cleanup() {
    if (window.AfterActionReplay && typeof window.AfterActionReplay.stop === 'function') {
      window.AfterActionReplay.stop();
    }
    if (window.DebriefReportSystem && window.DebriefReportSystem._powerResizeHandler) {
      window.removeEventListener('resize', window.DebriefReportSystem._powerResizeHandler);
      window.DebriefReportSystem._powerResizeHandler = null;
    }
    if (this._needsEditorRestore) {
      this._needsEditorRestore = false;
      const game = this.pm && this.pm.game;
      if (game && window.MissionEditor && typeof window.MissionEditor.restoreBaseSettings === 'function') {
        window.MissionEditor.restoreBaseSettings(game);
      }
    }
  }

  mount() {
    if (!this.el || this.el.dataset.mounted === '1') return;
    this.el.dataset.mounted = '1';
    this.el.innerHTML = `
      <div class="tool-screen-shell debrief-shell">
        <header class="m3-screen-head debrief-head">
          <div class="m3-head-text">
            <div class="debrief-kicker-row">
              <span class="m3-kicker">After Action Report</span>
              <span id="debrief-outcome-chip" class="m3-chip round primary">SUMMARY</span>
              <span id="debrief-unranked-chip" class="m3-chip round tertiary hidden">CUSTOM UNRANKED</span>
            </div>
            <h1 class="m3-headline" id="game-over-title">Mission Debrief</h1>
            <p class="m3-subtitle" id="game-over-desc">Operational summary</p>
          </div>
          <div class="m3-head-actions">
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="debrief-btn-ranks-top">Leaderboard</button>
            <button type="button" class="m3-back-btn" id="debrief-head-return">&larr; Hangar</button>
          </div>
        </header>

        <div class="debrief-body" id="debrief-scroll-body">
          <div id="game-over-stats" class="debrief-stats-slot"></div>

          <section class="ace-podium-section">
            <div class="debrief-section-head">
              <span class="debrief-section-title">Top Pilots</span>
              <span class="debrief-section-meta">Highest sortie scores</span>
            </div>
            <div class="ace-podium-grid" id="ace-podium-cards"></div>
          </section>

          <div class="debrief-visuals-grid">
            <section class="aar-fleet-power-box">
              <div class="aar-replay-heading">
                <span class="debrief-section-title">Fleet Strength Over Time</span>
                <span class="aar-replay-status">Net combat value</span>
              </div>
              <div class="inspection-graph-canvas-wrap debrief-graph-wrap">
                <canvas id="aar-fleet-power-canvas" class="inspection-graph-canvas" aria-label="Fleet strength over time graph"></canvas>
              </div>
            </section>

            <section class="aar-replay-container">
              <div class="aar-replay-heading">
                <span class="debrief-section-title">Sortie Replay</span>
                <span id="aar-replay-status" class="aar-replay-status">Recorded battle playback</span>
              </div>
              <canvas id="aar-replay-canvas" class="aar-replay-canvas" aria-label="Sortie replay of the completed mission"></canvas>
              <div class="aar-replay-controls">
                <button type="button" id="btn-aar-replay-play" class="m3-btn-primary m3-btn-sm aar-replay-play">Play</button>
                <button type="button" id="btn-aar-replay-restart" class="m3-btn-tonal neutral m3-btn-sm aar-replay-restart">Restart</button>
                <button type="button" id="btn-aar-replay-speed" class="m3-btn-tonal neutral m3-btn-sm aar-replay-speed">1x</button>
                <input type="range" id="aar-replay-slider" class="aar-replay-slider" min="0" max="1" step="0.1" value="0" aria-label="Replay position">
                <span id="aar-replay-clock" class="aar-replay-clock">00:00 / 00:00</span>
              </div>
              <div id="aar-replay-events" class="aar-replay-events" aria-label="Replay event jump points"></div>
            </section>
          </div>

          <section class="aar-full-roster-box">
            <div class="aar-roster-toggle-row">
              <span class="debrief-section-title">Participating Aircraft</span>
              <button type="button" id="btn-toggle-aar-roster" class="m3-btn-tonal neutral m3-btn-sm">Collapse</button>
            </div>
            <div id="aar-full-roster-content" class="aar-roster-content" tabindex="0" role="region" aria-label="Participating aircraft status table"></div>
          </section>

          <section class="aar-timeline-container">
            <div class="aar-timeline-toggle-row">
              <span class="debrief-section-title">Engagement Timeline</span>
              <button type="button" id="btn-toggle-aar-timeline" class="m3-btn-tonal neutral m3-btn-sm">Expand Timeline</button>
            </div>
            <div id="aar-timeline-list" class="aar-timeline-content hidden"></div>
          </section>
        </div>

        <footer class="tool-screen-footer debrief-footer">
          <button type="button" id="btn-debrief-leaderboard" class="m3-btn-tonal neutral">View Leaderboard</button>
          <button type="button" id="btn-restart" class="m3-btn-primary">Return to Hangar</button>
        </footer>
      </div>`;
  }
}

window.DebriefScreenController = DebriefScreenController;
