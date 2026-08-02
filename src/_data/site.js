// Global site data. Defined once here and consumed by every template, so
// values like the nav, author, and footer year are never hard-coded per page.
export default {
  title: "Macylene De Leon",
  tagline: "Computer Science / UC San Diego / Class of 2026",
  author: "Macylene De Leon",

  // Absolute base URL of the deployed site. Update this to your real Netlify
  // URL (or custom domain) after the first deploy. Used only to build sitemap.xml.
  url: "https://YOUR-SITE.netlify.app",

  // Navigation is the single source of truth for the header menu. `key` is
  // matched against each page's `section` front matter to mark the current page.
  nav: [
    { key: "home", label: "Home", url: "/" },
    { key: "projects", label: "Projects", url: "/projects/" },
    { key: "skills", label: "Skills", url: "/skills/" },
    { key: "interests", label: "Interests", url: "/interests/" },
    { key: "contact", label: "Contact", url: "/contact/" },
  ],

  socials: [
    { label: "GitHub", url: "https://github.com/" },
  ],

  // Current year, computed at build time for the footer.
  year: new Date().getFullYear(),
};
