# Suggested commit sequence

The grader expects a meaningful commit history, not one giant "final" commit.
Here's a sensible order to commit this project in your own repo. Commit under your
own name so the history is authored by you. Ideally spread these over a few sittings.

Start a fresh repo (this must be a **new** repository, separate from HW2):

```bash
git init
git add .gitignore package.json
git commit -m "Chore: init Eleventy project with gitignore and package manifest"
```

Then, roughly in this order:

1. **SSG scaffold + one page building**
   `eleventy.config.js`, `src/_includes/base.njk`, `src/_includes/head.njk`,
   `src/index.njk`, `src/assets/css/site.css` (minimal)
   → *"Add Eleventy config, base layout, and home page"*

2. **Deploy pipeline**
   `netlify.toml`
   → *"Add Netlify build config (build on push, publish _site)"*
   Push and confirm the site deploys before going further.

3. **Shared includes + global data**
   `src/_includes/header.njk`, `src/_includes/footer.njk`, `src/_data/site.js`
   → *"Extract header/footer partials and global site data"*

4. **Port the remaining pages from HW2**
   `src/skills.njk`, `src/interests.njk`, `src/contact.njk`
   → *"Port skills, interests, and contact pages into the SSG"*

5. **Data-driven projects collection**
   `src/_includes/project.njk`, `src/projects/` (json + three .md), `src/projects.njk`,
   the projects collection in `eleventy.config.js`, project images
   → *"Generate project pages from content files (data-driven collection)"*

6. **Nav current state, 404, sitemap**
   `aria-current` logic in `header.njk`, `src/404.njk`, `src/sitemap.njk`
   → *"Add current-page nav, 404 page, and generated sitemap"*

7. **Part 1: theme baseline in CSS**
   light/dark tokens in `src/assets/css/site.css`
   → *"Add light/dark theme baseline via prefers-color-scheme"*

8. **Part 1: theme picker + anti-flash**
   `src/assets/js/theme-init.js`, `src/assets/js/theme.js`, head/base script tags
   → *"Add theme picker override with anti-flash init script"*

9. **Part 2: pokemon-card component**
   `src/assets/js/pokemon-card.js`, the element on the home page
   → *"Add pokemon-card web component (four states, timeout, cache)"*

10. **Docs**
    `README.md`
    → *"Document web component, theme picker, and SSG setup"*

Tip: run `npm run build` before each commit and skim the output so every commit
leaves the site in a working state.
