/**
 * js/ui/controls/exit.js - Exits fullscreen and attempts to close the app window.
 */

class AppExitController {
  static async exit(game) {
    const fs = game && game.controls ? game.controls.fullscreen : null;
    if (fs && typeof fs.isActive === 'function' && fs.isActive()) {
      if (fs.isPseudoFullscreen && typeof fs.exitPseudoFullscreen === 'function') {
        fs.exitPseudoFullscreen();
      }
      if (typeof fs.isNativeFullscreen === 'function' && fs.isNativeFullscreen()) {
        await fs.exitNativeFullscreen();
      }
      if (typeof fs.updateUI === 'function') fs.updateUI();
    }

    try { window.close(); } catch (_) {}

    setTimeout(() => {
      if (document.visibilityState === 'hidden') return;
      const pm = game && game.procurement;
      if (pm && typeof pm.showAlertModal === 'function') {
        pm.showAlertModal('EXIT APP', 'Your browser blocked automatic closing. Close this tab or use the system Back button to leave.');
      }
    }, 180);
  }
}

window.AppExitController = AppExitController;
