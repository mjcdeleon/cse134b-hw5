/*
 * theme-init.js
 * Runs render-blocking in <head> so the saved theme is applied BEFORE the page
 * paints, preventing a flash of the wrong theme. It only reads storage and sets
 * one attribute, so it is intentionally tiny and synchronous.
 *
 * Stored value is one of: "light", "dark", or "system" (or absent).
 * "system" / absent -> no attribute, so CSS prefers-color-scheme decides.
 */
(function () {
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.setAttribute("data-theme", saved);
    }
  } catch (e) {
    // localStorage can throw (private mode, blocked cookies). Fall back to the
    // CSS prefers-color-scheme baseline by doing nothing.
  }
})();
