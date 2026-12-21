const sass = require("sass");
const { pathToFileURL } = require("node:url");
const { EleventyServerlessBundlerPlugin } = require("@11ty/eleventy");
// This requirement is somehow not propagated from affordable-housing.11tydata.js
// so include it here to be sure it makes it into the serverless bundle.
const EleventyFetch = require("@11ty/eleventy-fetch");
const pluginToc = require('eleventy-plugin-nesting-toc');


module.exports = function(eleventyConfig) {
  // Pull in custom filters and shortcodes.
  eleventyConfig.addPlugin(require("./src/config/eleventy-base-config.js"));

  // Pass through static assets and client-side js files.
  eleventyConfig.addPassthroughCopy({ "src/assets/fonts": "/fonts" });
  eleventyConfig.addPassthroughCopy({ "src/assets/images": "/images" });
  eleventyConfig.addPassthroughCopy({ "src/assets/favicon": "/" });
  if (process.env.CONTEXT === 'dev' ) {
    // For builds that are not local development builds, the js files will
    // come from Babel instead (via babel.config.json and package.json)
    eleventyConfig.addPassthroughCopy({ "src/site/_includes/js/*.js": "/js" });
  }

  eleventyConfig.addPlugin(pluginToc);

  // Eleventy Serverless plugin
  eleventyConfig.addPlugin(EleventyServerlessBundlerPlugin, {
    name: "serverless",
    functionsDir: "./netlify/functions/",
    copy: [
      "_generated-serverless-collections.json",
      // Files/directories that start with a dot
      // are not bundled by default.
      { from: ".cache", to: "cache" },
    ],
  });

  // Sass pipeline
  eleventyConfig.addTemplateFormats("scss");
  eleventyConfig.addExtension("scss", {
    outputFileExtension: "css",
    compile: function(contents, includePath) {
      let includePaths = [this.config.dir.includes];
      return () => {
        const ret = sass.compileString(contents, {
          url: pathToFileURL(includePath),
          loadPaths: includePaths,
          style: "compressed",
        });
        return ret.css;
      }
    }
  });

  return {
    dir: {
      input: "src/site",
      output: "dist"
    }
  }
};