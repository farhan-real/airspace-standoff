/* js/ui/modals/dialogs.js - Modal Templates: Dialogs, Pause & Confirmations */

class ModalDialogTemplates {
  static ensure(modalId) {
    if (document.getElementById(modalId)) return;
    let container = document.getElementById('modal-dialogs-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'modal-dialogs-container';
      document.body.appendChild(container);
    }

    if (modalId === 'pause-modal') {
      container.insertAdjacentHTML('beforeend', `
        <div id="pause-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="pause-modal-title">
          <div class="inspect-window" style="max-width: 440px; text-align: center;">
            <div class="inspect-header"><h2 id="pause-modal-title" style="color: var(--color-ice-highlight);">SIMULATION PAUSED</h2></div>
            <div class="inspect-body" style="padding: 20px; gap: 14px;">
              <p style="font-size: 0.76rem; color: var(--color-moon-mist); line-height: 1.5;">Simulation paused. Select an option to proceed.</p>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                <button id="btn-pause-settings" class="hud-btn" style="width: 100%;"><img src="icons/settings.svg" class="btn-vector-ico" width="13" height="13" alt="Settings"><span>SETTINGS</span></button>
                <button id="btn-pause-manual" class="hud-btn" style="width: 100%;"><img src="icons/manual.svg" class="btn-vector-ico" width="13" height="13" alt="Manual"><span>FLIGHT MANUAL</span></button>
                <button id="btn-pause-save" class="hud-btn highlight" style="width: 100%;">SAVE SORTIE</button>
                <button id="btn-pause-save-quit" class="hud-btn" style="width: 100%;">SAVE &amp; QUIT TO HANGAR</button>
                <button id="btn-pause-abort" class="hud-btn alert" style="width: 100%;">ABORT MISSION</button>
              </div>
            </div>
            <div class="inspect-footer">
              <button id="btn-resume-sortie" class="scramble-btn" style="width: 100%; padding: 8px;">RESUME</button>
            </div>
          </div>
        </div>`);
    } else if (modalId === 'dialog-modal' || modalId === 'tactical-dialog-modal') {
      container.insertAdjacentHTML('beforeend', `
        <div id="dialog-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="dialog-title" style="z-index: 4500 !important;">
          <div class="inspect-window" style="max-width: 500px;">
            <div class="inspect-header">
              <div class="modal-title-row"><h2 id="dialog-title">CONFIRMATION</h2></div>
              <button id="btn-dialog-close" class="hud-btn small" aria-label="Close dialog"><img src="icons/close.svg" width="10" height="10" alt=""></button>
            </div>
            <div class="inspect-body" style="padding: 16px 18px; gap: 12px;">
              <p id="dialog-msg" style="font-size: 0.80rem; color: var(--color-moon-mist); line-height: 1.5;"></p>
              <div id="dialog-field-wrap"><input type="text" id="dialog-input" class="hud-search-input" style="font-size: 0.78rem; padding: 7px 12px; width: 100%;"></div>
              <div id="dialog-options-wrap" style="display:none; flex-direction:column; gap:5px; max-height:200px; overflow-y:auto;"></div>
            </div>
            <div class="inspect-footer">
              <div class="dialog-actions">
                <button id="btn-dialog-cancel" class="hud-btn dialog-btn">CANCEL</button>
                <button id="btn-dialog-confirm" class="hud-btn dialog-btn highlight">CONFIRM</button>
              </div>
            </div>
          </div>
        </div>`);
    } else if (modalId === 'system-inspect-modal') {
      container.insertAdjacentHTML('beforeend', `
        <div id="system-inspect-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="inspect-modal-title">
          <div class="inspect-window" style="max-width: 940px;">
            <div class="inspect-header">
              <div class="modal-title-row"><h2 id="inspect-modal-title">SYSTEM SPECIFICATIONS</h2></div>
              <button id="btn-close-inspect" class="hud-btn small">CLOSE</button>
            </div>
            <div class="inspect-body" id="inspect-modal-body"></div>
            <div class="inspect-footer hidden" id="inspect-modal-footer"></div>
          </div>
        </div>`);
    } else if (modalId === 'rwr-briefing-modal') {
      container.insertAdjacentHTML('beforeend', `
        <div id="rwr-briefing-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="rwr-briefing-title">
          <div class="inspect-window" style="max-width: 660px;">
            <div class="inspect-header">
              <div class="modal-title-row"><h2 id="rwr-briefing-title">RWR THREAT REFERENCE &amp; PROCEDURES</h2></div>
              <button id="btn-close-rwr-modal" class="hud-btn small">CLOSE</button>
            </div>
            <div class="inspect-body">
              <div class="inspect-stat-grid" style="grid-template-columns: 1fr; gap: 6px;">
                <div class="inspect-stat-item"><span style="color: var(--color-green); font-weight: 600;">SEARCH CLEAR:</span><b>No hostile radar emissions detected. Safe to maintain cruise profile.</b></div>
                <div class="inspect-stat-item"><span style="color: var(--color-amber); font-weight: 600;">RADAR SWEEP:</span><b>Hostile radar sweep detected. Turn nose-on to reduce RCS or use terrain/clouds for masking.</b></div>
                <div class="inspect-stat-item"><span style="color: var(--color-red); font-weight: 600;">RADAR LOCK:</span><b>Target tracking lock detected. Beam 90 degrees (Doppler Notch) and deploy chaff.</b></div>
                <div class="inspect-stat-item"><span style="color: var(--color-red); font-weight: 600;">STEALTH MISSILE:</span><b>Low-observable missile detected. Minimum warning range; execute defensive break turn.</b></div>
                <div class="inspect-stat-item"><span style="color: var(--color-frost-glow); font-weight: 600;">CIVILIAN ROE:</span><b>Strict RoE enforced: Firing on unverified bogeys incurs -600 VP upon launch.</b></div>
                <div class="inspect-stat-item"><span style="color: var(--color-amber); font-weight: 600;">HOSTILE LEADERS:</span><b>Designated hostile flight leads active. They employ high-G breaks and coordinated volleys.</b></div>
              </div>
            </div>
          </div>
        </div>`);
    } else if (modalId === 'preset-conflict-modal') {
      container.insertAdjacentHTML('beforeend', `
        <div id="preset-conflict-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="preset-conflict-title" style="z-index: 4600 !important;">
          <div class="inspect-window conflict-window">
            <div class="inspect-header">
              <div class="modal-title-row"><h2 id="preset-conflict-title">DUPLICATE PRESET</h2></div>
              <button id="btn-close-preset-conflict" class="hud-btn small" aria-label="Close duplicate preset dialog"><img src="icons/close.svg" width="10" height="10" alt=""></button>
            </div>
            <div class="conflict-summary-bar" id="preset-conflict-summary"></div>
            <div class="inspect-body conflict-body">
              <div class="conflict-grid" id="preset-conflict-grid"></div>
            </div>
            <div class="inspect-footer">
              <div class="dialog-actions">
                <button type="button" id="btn-conflict-cancel" class="hud-btn dialog-btn">CANCEL</button>
                <button type="button" id="btn-conflict-keep-existing" class="hud-btn dialog-btn highlight">KEEP EXISTING</button>
                <button type="button" id="btn-conflict-keep-new" class="hud-btn dialog-btn alert">KEEP NEW</button>
              </div>
            </div>
          </div>
        </div>`);
    } else if (modalId === 'abort-confirm-modal') {
      container.insertAdjacentHTML('beforeend', `
        <div id="abort-confirm-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="abort-confirm-title">
          <div class="inspect-window" style="max-width: 440px; text-align: center;">
            <div class="inspect-header" style="background: rgba(242, 109, 125, 0.13); border-bottom-color: rgba(242, 109, 125, 0.28);"><h2 id="abort-confirm-title" style="color: #ffd8de;">ABORT MISSION?</h2></div>
            <div class="inspect-body" style="gap:12px; padding: 18px;">
              <p style="font-size:0.76rem; color: var(--color-moon-mist);">Abort current mission and review the debriefing report?</p>
            </div>
            <div class="inspect-footer" style="justify-content:center;">
              <button id="btn-confirm-abort" class="hud-btn alert">ABORT MISSION</button>
              <button id="btn-cancel-abort" class="hud-btn">CANCEL</button>
            </div>
          </div>
        </div>`);
    }
  }
}

window.ModalDialogTemplates = ModalDialogTemplates;
