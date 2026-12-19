export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "gk-theme";
export const THEME_CHANGE_EVENT = "gk-theme-change";

/**
 * Runs in <head> before first paint, so the page never flashes the wrong theme.
 * Kept as a plain string (no imports, no bundling) because it is inlined verbatim.
 * It also follows OS theme changes while the preference is "system", and syncs
 * changes made in other tabs.
 */
export const themeInitScript = `(function () {
  var KEY = ${JSON.stringify(THEME_STORAGE_KEY)};
  var mq = window.matchMedia("(prefers-color-scheme: light)");
  function pref() {
    try { var p = localStorage.getItem(KEY); return p === "light" || p === "dark" ? p : "system"; }
    catch (e) { return "system"; }
  }
  function apply() {
    var p = pref();
    document.documentElement.dataset.theme = p === "system" ? (mq.matches ? "light" : "dark") : p;
  }
  apply();
  mq.addEventListener("change", apply);
  window.addEventListener("storage", function (e) { if (e.key === KEY) apply(); });
  window.addEventListener(${JSON.stringify(THEME_CHANGE_EVENT)}, apply);
})();`;
