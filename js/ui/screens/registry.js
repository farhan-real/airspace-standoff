/**
 * js/ui/screens/registry.js - Registers all 13 full-screen controllers onto the router.
 */

class ScreenRegistry {
  static registerAll(pm) {
    const r = pm.router;
    const map = {
      home: new HomeScreenController(pm, r),
      mission: new ModesScreenController(pm, r),
      squadron: new SquadronScreenController(pm, r),
      aircraft: new AircraftBuyScreenController(pm, r),
      ordnance: new OrdnanceBuyScreenController(pm, r),
      configure: new ConfigureScreenController(pm, r),
      acpresets: new AcPresetsScreenController(pm, r),
      sqpresets: new SqPresetsScreenController(pm, r),
      editor: new EditorScreenController(pm, r),
      leaderboard: new LeaderboardScreenController(pm, r),
      manual: new ManualScreenController(pm, r),
      settings: new SettingsScreenController(pm, r),
      specs: new SpecsScreenController(pm, r),
      saveload: new SaveLoadScreenController(pm, r),
      debrief: new DebriefScreenController(pm, r)
    };
    Object.entries(map).forEach(([id, ctrl]) => {
      pm[`${id}Screen`] = ctrl;
      r.register(id, ctrl);
    });
    pm.modesScreen = map.mission;
  }
}

window.ScreenRegistry = ScreenRegistry;
