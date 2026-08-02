/*
 * theme.js  (Part 1 — progressive enhancement)
 *
 * Baseline without this script: the site already shows light or dark based on
 * the OS via CSS prefers-color-scheme. That baseline is complete on its own.
 *
 * This script ADDS a user override on top of it: a three-state control
 * (System / Light / Dark) that persists across pages using localStorage and is
 * applied by setting data-theme on <html> — the same attribute the CSS reads.
 *
 * Because the control is created here, it is simply absent when JS is off or
 * fails to load, so there is never a dead control that silently does nothing.
 */

const STORAGE_KEY = "theme";
const STATES = ["system", "light", "dark"];

function readSaved() {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return STATES.includes(v) ? v : "system";
  } catch {
    return "system"; // storage unavailable — treat as system, keep working
  }
}

function save(value) {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Ignore: user can still change theme for this page, it just won't persist.
  }
}

function applyTheme(value) {
  const root = document.documentElement;
  if (value === "light" || value === "dark") {
    root.setAttribute("data-theme", value);
  } else {
    // "system": remove the override and let prefers-color-scheme decide.
    root.removeAttribute("data-theme");
  }
}

function buildControl(current) {
  const fieldset = document.createElement("fieldset");
  fieldset.className = "theme-picker";

  const legend = document.createElement("legend");
  legend.textContent = "Theme";
  fieldset.appendChild(legend);

  for (const state of STATES) {
    const id = `theme-${state}`;
    const label = document.createElement("label");
    label.setAttribute("for", id);

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "theme";
    input.id = id;
    input.value = state;
    input.checked = state === current;

    input.addEventListener("change", () => {
      applyTheme(state);
      save(state);
    });

    label.append(input, " ", state[0].toUpperCase() + state.slice(1));
    fieldset.appendChild(label);
  }

  return fieldset;
}

function init() {
  const mount = document.querySelector(".site-footer");
  if (!mount) return;

  const current = readSaved();
  applyTheme(current); // keep DOM + storage in sync on load
  mount.prepend(buildControl(current));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
