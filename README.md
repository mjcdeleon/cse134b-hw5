# CSE 134B — HW5: Portfolio Site with JavaScript and an SSG

Macylene De Leon's portfolio, evolved from HW2. Built with the [Eleventy](https://www.11ty.dev/)
static site generator and deployed on Netlify. The only JavaScript shipped to the
browser is the code written for Part 1 (theme picker) and Part 2 (`<pokemon-card>`).

## Running locally

```bash
npm install      # install Eleventy
npm run dev      # local dev server with live reload (http://localhost:8080)
npm run build    # production build into _site/
```

The `_site/` output directory is generated and is **not** committed (see `.gitignore`).
Netlify runs `npm run build` on every push and publishes `_site/`.

## Project structure

```
src/
  _data/site.js         Global site data: title, author, nav, socials, year (defined once)
  _includes/
    base.njk            Base layout: <!DOCTYPE>, page shell, skip link, script tags
    head.njk            <head>/metadata partial
    header.njk          Site header + nav (marks the current page)
    footer.njk          Site footer (only source file containing the literal <footer>)
    project.njk         Layout for a single project page
  projects/
    projects.json       Folder data: applies layout + "project" tag to each file
    *.md                One content file per project (source of truth for the collection)
  index.njk             Home (hosts <pokemon-card>)
  projects.njk          Projects index (lists the generated collection)
  skills.njk            Skills
  interests.njk         Interests
  contact.njk           Contact form (native validation)
  404.njk               Build-generated 404 page
  sitemap.njk           Build-generated sitemap.xml
  assets/
    css/site.css        One stylesheet, CSS variables + light/dark
    js/theme-init.js    Anti-flash theme setter (render-blocking, tiny)
    js/theme.js         Part 1: theme picker control
    js/pokemon-card.js  Part 2: web component
    img/                Images
eleventy.config.js      Input/output dirs, asset passthrough, sorted projects collection
netlify.toml            Build command + publish directory
```

Set `site.url` in `src/_data/site.js` to the real deployed URL after the first
deploy so `sitemap.xml` contains absolute links.

---

## Part 1 — Progressive enhancement: theme picker (Option A)

**Baseline (no JavaScript).** The site already renders light or dark from the OS
setting via CSS `prefers-color-scheme` and `color-scheme` in `site.css`. This is a
complete experience with no script involved.

**Enhancement (`assets/js/theme.js`).** On top of that baseline the script builds a
three-state control — **System / Light / Dark** — as a real `<fieldset>` of radio
buttons with a `<legend>`, keyboard operable and labeled. The choice is applied by
setting `data-theme` on `<html>` (the same attribute the CSS reads) and persisted in
`localStorage` across pages and reloads. Choosing **System** removes the override and
lets `prefers-color-scheme` decide again.

Because the control is *created by the script*, it is simply **absent when JavaScript
is off or fails to load** — there is never a visible control that silently does
nothing. `localStorage` access is wrapped in `try/catch`, so private-mode or blocked
storage degrades to "works this page, doesn't persist" instead of breaking.

### Flash of incorrect theme

A deferred module runs after the page parses, which would let the wrong theme paint
first for a beat. To prevent that, `assets/js/theme-init.js` is a **tiny render-blocking
classic script in `<head>`** that reads the saved value and sets `data-theme` *before*
first paint. This is the one deliberate exception to "JS loaded with `type=module` or
`defer`": the anti-flash script must run before paint to do its job, so it is external
(still under `js/`) but synchronous. It only reads storage and sets one attribute.

---

## Part 2 — Web component: `<pokemon-card>`

A custom element that fetches one Pokémon from the **PokéAPI** and renders it. PokéAPI
is a keyless public API, so no secret is involved.

### Reference (drop-in)

| | |
|---|---|
| **Tag name** | `<pokemon-card>` |
| **Endpoint** | `https://pokeapi.co/api/v2/pokemon/{name-or-id}` |
| **Attribution** | Data by [PokéAPI](https://pokeapi.co/) (shown in the card) |

**Attributes**

| Attribute | Default | Accepted values |
|-----------|---------|-----------------|
| `pokemon` | none (idle state) | Any Pokémon name or Pokédex id, e.g. `piplup`, `snorlax`, `25`. Observed — changing it at runtime (including in DevTools) re-fetches and re-renders. |

**Fallback content.** Put meaningful content between the tags. It shows when
JavaScript is off or the element fails to upgrade; the script replaces it once it runs.

**Usage example**

```html
<pokemon-card pokemon="piplup">
  <p>My favorite starter is Piplup. Enable JavaScript to see its live stats.</p>
</pokemon-card>
```

### States

The current state is reflected on the element as `data-state` so CSS can respond:

- `idle` — no `pokemon` attribute set
- `loading` — request in flight (a real status message, announced via `aria-live`)
- `ready` — data rendered as a figure + a list of types + a few base stats
- `error` — human-readable message plus a **Try again** button

### Lifecycle and networking

- `connectedCallback` sets up the UI; `disconnectedCallback` aborts any in-flight
  request via `AbortController` so a removed element stops working.
- `observedAttributes` / `attributeChangedCallback` handle runtime changes to `pokemon`.
- A **request timeout** (8s) aborts a hanging network so the card never loads forever.
- Responses are cached in `sessionStorage` with a 30-minute TTL, which keeps reloads
  during development from hammering a free public service.

### Injection risk (why no `innerHTML` of remote data)

The card skeleton comes from a static `<template>` that contains **no** remote data.
Every value from the API is inserted with `textContent` or `setAttribute`, which treat
the value as plain text and cannot inject markup. Building the card by concatenating
API fields into an `innerHTML` string would be an XSS vector: if the API were ever
compromised or returned a string containing `<script>` or an event-handler attribute,
that markup would execute in the page. Text nodes and attribute values can't.

---

## Part 3 — Static site generation (Eleventy)

The point of this part was to stop copying the same `<head>` and header into every
page. What changed from HW2:

- **One document shell** (`base.njk`) owns `<!DOCTYPE>`, `<head>`, the skip link, and
  the script references. Every page uses it.
- **Three shared includes**: `head.njk`, `header.njk`, `footer.njk`. The string
  `<footer>` now appears in exactly one source file.
- **Global data** lives once in `_data/site.js` (title, author, nav, year, socials).
- **A data-driven collection**: the three projects are content files in `src/projects/`
  rendered by a single `project.njk` template, generating `/projects/<slug>/` pages. The
  source of truth is the Markdown files, not three near-identical HTML pages.
- **Current-page nav**: `header.njk` compares each page's `section` to the nav key and
  emits `aria-current="page"` at build time.
- **Build-generated** `404.html` and `sitemap.xml`.
- **Per-page** `<title>` and `<meta name="description">` come from front matter.

### Requirements JavaScript rules

- All enhancement JS lives in external files under `assets/js/`, loaded as deferred
  `type="module"` (the anti-flash init script is the documented exception above).
- No inline event-handler attributes (`onclick`, `onsubmit`, etc.).
- No libraries or frameworks. No `innerHTML` of untrusted strings.

---

## Notes on secrets and third-party APIs

- **Secrets.** Nothing sensitive ships to the browser. PokéAPI needs no key. Any future
  key would go through a serverless proxy with the key in the host's environment, never
  in the client bundle — anything in the client bundle is public.
- **Third-party API.** Public endpoints go down, change shape, and rate-limit. The card
  caches responses, times out, and shows an honest `error` state with a retry, so a bad
  network never leaves a frozen box.

## Not included

- **Extra credit (Pagefind search)** is not implemented in this submission. It can be
  added later by wiring `pagefind --site _site` into the build and adding a `/search/`
  page.

## Carried-over fixes from HW2

- Fixed a broken script reference (`Hello World.js` vs `hello-world.js`) — that script
  is removed; its job is replaced by the two real scripts above.
- Replaced the missing `images/tracker.svg` with a real project image.
- Fixed invalid list markup on the Interests page (text was a direct child of `<ul>`).
- Dropped the HW2 `experiments.html` playground to keep the output lean.

All deployed pages pass the [Nu HTML Checker](https://validator.w3.org/nu/).
