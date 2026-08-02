// Eleventy 3 config (ESM). Owns input/output dirs and copies static assets through.
export default function (eleventyConfig) {
  // Copy CSS, JS, and images straight to the built site unchanged.
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });

  // Projects, sorted by their front-matter `order`. Built once here so
  // templates don't have to sort on nested attributes.
  eleventyConfig.addCollection("projectsSorted", (api) =>
    api
      .getFilteredByTag("project")
      .sort((a, b) => (a.data.order || 0) - (b.data.order || 0))
  );

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
