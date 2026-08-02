/*
 * pokemon-card.js  (Part 2 — web component backed by a remote endpoint)
 *
 * <pokemon-card name="piplup">…fallback…</pokemon-card>
 *
 * Fetches one Pokémon from the PokéAPI (keyless, public) and renders it.
 * Handles four visible states via the reflected `data-state` attribute:
 *   idle  | loading | ready | error
 *
 * Safety notes:
 *  - No secrets: PokéAPI needs no key, so nothing sensitive ships to the client.
 *  - No innerHTML of remote data: the card skeleton comes from a static
 *    <template>; remote values go in via textContent / setAttribute only, which
 *    cannot inject markup. (Concatenating API data into innerHTML would be an
 *    XSS risk if the API were ever compromised or returned hostile strings.)
 */

const ENDPOINT = "https://pokeapi.co/api/v2/pokemon/";
const TIMEOUT_MS = 8000;
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 min — polite to a free public API

// Static skeleton for the success state. Contains NO remote data.
const template = document.createElement("template");
template.innerHTML = `
  <figure class="pc-figure">
    <img class="pc-img" alt="" width="120" height="120" loading="lazy">
    <figcaption class="pc-name"></figcaption>
  </figure>
  <ul class="pc-types"></ul>
  <dl class="pc-stats"></dl>
  <p class="pc-attr"><small>Data by <a href="https://pokeapi.co/">PokéAPI</a></small></p>
`;

function cacheGet(name) {
  try {
    const raw = sessionStorage.getItem("pokemon-card:" + name);
    if (!raw) return null;
    const { ts, data } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL_MS) return null;
    return data;
  } catch {
    return null;
  }
}

function cacheSet(name, data) {
  try {
    sessionStorage.setItem(
      "pokemon-card:" + name,
      JSON.stringify({ ts: Date.now(), data })
    );
  } catch {
    // Storage full or unavailable — caching is optional, so ignore.
  }
}

class PokemonCard extends HTMLElement {
  static get observedAttributes() {
    return ["pokemon"];
  }

  constructor() {
    super();
    this.controller = null; // AbortController for the in-flight request
  }

  connectedCallback() {
    // Persistent status line, announced to assistive tech.
    this.statusEl = document.createElement("p");
    this.statusEl.className = "pc-status";
    this.statusEl.setAttribute("role", "status");
    this.statusEl.setAttribute("aria-live", "polite");

    this.contentEl = document.createElement("div");
    this.contentEl.className = "pc-content";

    // Replace the light-DOM fallback with our live UI.
    this.replaceChildren(this.statusEl, this.contentEl);

    const name = this.getAttribute("pokemon");
    if (name) {
      this.load(name);
    } else {
      this.setState("idle");
      this.statusEl.textContent = "No Pokémon selected.";
    }
  }

  disconnectedCallback() {
    // Cancel any in-flight request so a removed element doesn't keep working.
    if (this.controller) this.controller.abort();
  }

  attributeChangedCallback(attr, oldVal, newVal) {
    // Changing `name` at runtime (e.g. in DevTools) re-fetches and re-renders.
    if (attr === "pokemon" && newVal && newVal !== oldVal && this.isConnected) {
      this.load(newVal);
    }
  }

  setState(state) {
    this.dataset.state = state; // reflected so CSS can respond
  }

  async load(rawName) {
    const name = String(rawName).trim().toLowerCase();

    // Cancel a previous request before starting a new one. Keep a local
    // reference so a stale timeout can't abort a newer request.
    if (this.controller) this.controller.abort();
    const controller = new AbortController();
    this.controller = controller;

    // Serve from cache when fresh.
    const cached = cacheGet(name);
    if (cached) {
      this.renderSuccess(cached);
      return;
    }

    this.setState("loading");
    this.contentEl.replaceChildren();
    this.statusEl.textContent = `Loading ${name}…`;

    // Time out a hanging network so the widget never loads forever.
    const timer = setTimeout(() => controller.abort("timeout"), TIMEOUT_MS);

    try {
      const res = await fetch(ENDPOINT + encodeURIComponent(name), {
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) {
        // 404 for an unknown name, or a server error.
        this.renderError(
          res.status === 404
            ? `No Pokémon called "${name}".`
            : `Couldn't load data (error ${res.status}).`,
          name
        );
        return;
      }

      const data = await res.json();
      cacheSet(name, data);
      this.renderSuccess(data);
    } catch (err) {
      clearTimeout(timer);
      if (err?.name === "AbortError") {
        // Aborted by a newer request or by disconnect — nothing to show.
        // Only surface a message if it was our timeout.
        if (this.isConnected && controller.signal.reason === "timeout") {
          this.renderError("The request timed out. Check your connection.", name);
        }
        return;
      }
      this.renderError("Something went wrong reaching PokéAPI.", name);
    }
  }

  renderSuccess(data) {
    this.setState("ready");
    this.statusEl.textContent = "";

    const frag = template.content.cloneNode(true);

    const img = frag.querySelector(".pc-img");
    const sprite =
      data.sprites?.other?.["official-artwork"]?.front_default ||
      data.sprites?.front_default ||
      "";
    if (sprite) {
      img.setAttribute("src", sprite);
      img.setAttribute("alt", `Official artwork of ${data.name}`);
    } else {
      img.remove();
    }

    frag.querySelector(".pc-name").textContent = data.name;

    const typeList = frag.querySelector(".pc-types");
    for (const t of data.types || []) {
      const li = document.createElement("li");
      li.textContent = t.type.name; // textContent — safe from injection
      typeList.appendChild(li);
    }

    const stats = frag.querySelector(".pc-stats");
    for (const s of (data.stats || []).slice(0, 3)) {
      const dt = document.createElement("dt");
      dt.textContent = s.stat.name;
      const dd = document.createElement("dd");
      dd.textContent = String(s.base_stat);
      stats.append(dt, dd);
    }

    this.contentEl.replaceChildren(frag);
  }

  renderError(message, name) {
    this.setState("error");
    this.statusEl.textContent = message;

    // Retry affordance.
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = "Try again";
    retry.addEventListener("click", () => this.load(name));

    this.contentEl.replaceChildren(retry);
  }
}

if (!customElements.get("pokemon-card")) {
  customElements.define("pokemon-card", PokemonCard);
}
